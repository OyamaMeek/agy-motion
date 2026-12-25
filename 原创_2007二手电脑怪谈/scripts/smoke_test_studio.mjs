import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const chromeBin = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

function parseArgs(argv) {
  let episode = "ep01";
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--episode" && argv[i + 1]) {
      episode = argv[++i];
    }
  }
  return { episode };
}

const { episode } = parseArgs(process.argv);
const outDir = path.join(projectRoot, ".tmp", episode === "ep01" ? "smoke" : `smoke_${episode}`);
const chromeDir = path.join(projectRoot, ".tmp", `chrome-smoke-${episode}-${process.pid}`);
const timelineRel = `../story/${episode}_timeline.json`;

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

const SHOTS_EP01 = [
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

const SHOTS_EP02 = [
  { name: "01_0m02s_cold_open_dual_cursor.png", t: 2.2 },
  { name: "02_0m06s_recovery_dialog.png", t: 6.8 },
  { name: "03_0m19s_shot_2331_viewer.png", t: 19.0 },
  { name: "04_0m37s_oo_laochen_blocked.png", t: 37.5 },
  { name: "05_1m30s_word_second_cursor.png", t: 90.0 },
  { name: "06_2m15s_mascot_awake_recycle.png", t: 134.0 },
  { name: "07_2m28s_word_auto_save.png", t: 148.0 },
  { name: "08_3m02s_future_2151_pip.png", t: 182.0 },
  { name: "09_3m54s_live_2151_crawl.png", t: 234.0 },
];

const SHOTS_EP03 = [
  { name: "01_0m01s_cold_open_shutter.png", t: 1.2 },
  { name: "02_0m09s_offline_muted_tray.png", t: 9.2 },
  { name: "03_0m39s_cmd_dir_z_users.png", t: 39.0 },
  { name: "04_1m13s_zhouyan_cam_note.png", t: 73.0 },
  { name: "05_1m50s_four_owners_gallery.png", t: 110.0 },
  { name: "06_2m19s_empty_05_and_devmgr.png", t: 139.0 },
  { name: "07_2m46s_ghost_virtual_cam.png", t: 166.0 },
  { name: "08_2m58s_live_scan_reveal.png", t: 178.4 },
  { name: "09_3m53s_empty_chair_finale.png", t: 233.0 },
];

const SHOTS_EP04 = [
  { name: "01_0m02s_cold_open_frozen.png", t: 2.2 },
  { name: "02_0m23s_tieba_b209_search.png", t: 23.0 },
  { name: "03_0m33s_laochen_phone_dead.png", t: 33.5 },
  { name: "04_0m50s_tieba_azhe_reply.png", t: 50.0 },
  { name: "05_1m34s_dual_zdrive_compare.png", t: 94.0 },
  { name: "06_2m24s_oo_video_live.png", t: 144.0 },
  { name: "07_2m54s_video_frozen_shock.png", t: 174.0 },
  { name: "08_3m22s_frozen_still_typing.png", t: 202.0 },
  { name: "09_3m53s_cool_inside_finale.png", t: 233.0 },
];

const SHOTS_EP05 = [
  { name: "01_0m02s_cold_open_wav_splice.png", t: 2.2 },
  { name: "02_0m28s_pwd_hint_notepad.png", t: 28.0 },
  { name: "03_0m59s_minesweeper_scores.png", t: 59.0 },
  { name: "04_1m15s_winrar_password.png", t: 75.0 },
  { name: "05_1m36s_lab404_photo.png", t: 96.0 },
  { name: "06_2m16s_lab_diary_escape.png", t: 136.0 },
  { name: "07_2m52s_wav_zhouyan_keys.png", t: 172.0 },
  { name: "08_3m06s_wav_linshu_hum_splice.png", t: 186.0 },
  { name: "09_3m52s_loop_lock_finale.png", t: 232.0 },
];

const SHOTS_EP06 = [
  { name: "01_0m02s_cold_open_purge_mother.png", t: 2.2 },
  { name: "02_0m26s_diary_escape_rule.png", t: 26.0 },
  { name: "03_0m52s_start_menu_2330.png", t: 52.0 },
  { name: "04_1m04s_shutdown_hijack_block.png", t: 64.5 },
  { name: "05_1m30s_bsod_purge_threats.png", t: 90.0 },
  { name: "06_2m08s_bsod_mother_plea.png", t: 128.0 },
  { name: "07_2m44s_clean_desktop_no_mascot.png", t: 164.0 },
  { name: "08_2m54s_my_computer_no_z.png", t: 174.0 },
  { name: "09_3m52s_xiaonei_resale_650_twist.png", t: 232.0 },
];

const SHOTS =
  episode === "ep06"
    ? SHOTS_EP06
    : episode === "ep05"
      ? SHOTS_EP05
      : episode === "ep04"
        ? SHOTS_EP04
        : episode === "ep03"
          ? SHOTS_EP03
          : episode === "ep02"
            ? SHOTS_EP02
            : SHOTS_EP01;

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
      { url: `http://127.0.0.1:${port}/studio/index.html?render=1&timeline=${encodeURIComponent(timelineRel)}` },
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
