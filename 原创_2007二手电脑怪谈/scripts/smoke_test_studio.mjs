import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const outDir = path.join(projectRoot, ".tmp", "smoke");
const chromeDir = path.join(projectRoot, ".tmp", `chrome-smoke-${process.pid}`);
const chromeBin = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(chromeDir, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

// Covers all 6 required verify.md timestamps (0:02, 0:35, 1:15, 2:05, 3:05, 3:59) + 3 extra mechanism checks
const SHOTS = [
  { name: "01_0m02s_cold_open_bsod.png", t: 2.0 },
  { name: "02_0m14s_notepad_rules.png", t: 14.0 },
  { name: "03_0m35s_oo_chat_ime.png", t: 35.0 },
  { name: "04_1m15s_xiaonei_admission.png", t: 75.0 },
  { name: "05_2m05s_recycle_mascot_stare.png", t: 125.0 },
  { name: "06_2m26s_tray_recording.png", t: 146.0 },
  { name: "07_3m05s_word_ctrla_dual.png", t: 185.0 },
  { name: "08_3m54s_hijack_errors_linshu.png", t: 235.2 },
  { name: "09_3m59s_finale_bsod.png", t: 239.0 },
];

function createStaticServer(rootDir) {
  return http.createServer((req, res) => {
    const cleanPath = decodeURIComponent((req.url || "/").split("?")[0]);
    const filePath = path.resolve(rootDir, "." + cleanPath);
    if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end("Not Found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });
}

function waitForWsUrl(proc) {
  return new Promise((resolve, reject) => {
    let buf = "";
    const timer = setTimeout(() => reject(new Error("Chrome CDP timeout: " + buf)), 15000);
    proc.stderr.on("data", (d) => {
      buf += d.toString("utf8");
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}): ${buf}`));
    });
  });
}

async function createCdp(wsUrl, onEvent) {
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  let seq = 0;
  const pending = new Map();
  ws.addEventListener("message", (evt) => {
    const msg = JSON.parse(evt.data.toString());
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method && onEvent) {
      onEvent(msg);
    }
  });
  return {
    send(method, params = {}, sessionId) {
      return new Promise((resolve, reject) => {
        const id = ++seq;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
      });
    },
    close() {
      ws.close();
    },
  };
}

async function main() {
  const server = createStaticServer(projectRoot);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  const consoleErrors = [];
  const exceptions = [];

  const chrome = spawn(
    chromeBin,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--window-size=960,720",
      "--force-device-scale-factor=1",
      `--user-data-dir=${chromeDir}`,
      "--remote-debugging-port=0",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  try {
    const wsUrl = await waitForWsUrl(chrome);
    let resolveLoad;
    const loadPromise = new Promise((r) => { resolveLoad = r; });

    const cdp = await createCdp(wsUrl, (msg) => {
      if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error") {
        consoleErrors.push(JSON.stringify(msg.params.args));
      } else if (msg.method === "Runtime.exceptionThrown") {
        exceptions.push(JSON.stringify(msg.params.exceptionDetails));
      } else if (msg.method === "Page.loadEventFired" && resolveLoad) {
        resolveLoad();
      }
    });

    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });

    await cdp.send("Page.enable", {}, sessionId);
    await cdp.send("Runtime.enable", {}, sessionId);
    await cdp.send(
      "Emulation.setDeviceMetricsOverride",
      { width: 960, height: 720, deviceScaleFactor: 1, mobile: false },
      sessionId
    );
    await cdp.send(
      "Page.navigate",
      { url: `http://127.0.0.1:${port}/studio/index.html?render=1` },
      sessionId
    );
    await loadPromise;

    const readyRes = await cdp.send(
      "Runtime.evaluate",
      { expression: "window.__isReady", awaitPromise: true, returnByValue: true },
      sessionId
    );
    if (readyRes.exceptionDetails) {
      exceptions.push(JSON.stringify(readyRes.exceptionDetails));
    }

    const brokenImgs = [];
    for (const shot of SHOTS) {
      const evalRes = await cdp.send(
        "Runtime.evaluate",
        {
          expression: `(async () => {
            window.__seekTo(${shot.t});
            await window.__waitImages();
            const imgs = Array.from(document.querySelectorAll("#stage img")).filter(el => el.offsetParent !== null);
            const bad = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src);
            return { bad, count: imgs.length };
          })()`,
          awaitPromise: true,
          returnByValue: true,
        },
        sessionId
      );
      if (evalRes.exceptionDetails) {
        exceptions.push(JSON.stringify(evalRes.exceptionDetails));
      } else if (evalRes.result?.value?.bad?.length > 0) {
        brokenImgs.push({ shot: shot.name, bad: evalRes.result.value.bad });
      }

      const { data } = await cdp.send(
        "Page.captureScreenshot",
        { format: "png", clip: { x: 0, y: 0, width: 960, height: 720, scale: 1 } },
        sessionId
      );
      fs.writeFileSync(path.join(outDir, shot.name), Buffer.from(data, "base64"));
    }

    cdp.close();

    if (consoleErrors.length || exceptions.length || brokenImgs.length) {
      console.error(JSON.stringify({
        status: "error",
        type: "SmokeTestError",
        consoleErrors,
        exceptions,
        brokenImgs,
      }, null, 2));
      process.exit(1);
    }

    console.log(JSON.stringify({
      status: "ok",
      captured: SHOTS.length,
      outDir,
      consoleErrors: 0,
      exceptions: 0,
      brokenImages: 0,
    }));
  } finally {
    const exited = new Promise((res) => chrome.once("exit", res));
    chrome.kill("SIGTERM");
    await Promise.race([exited, new Promise((res) => setTimeout(res, 2000))]);
    server.close();
    try {
      fs.rmSync(chromeDir, { recursive: true, force: true });
    } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
