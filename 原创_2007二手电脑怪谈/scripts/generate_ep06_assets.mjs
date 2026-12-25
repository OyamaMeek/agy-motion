import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const imgDir = path.join(projectRoot, "assets", "images");
const rawSrc = path.join(projectRoot, ".tmp", "raw_ep06", "resale_pc_raw.jpg");
const chromeBin = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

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

async function createCdp(wsUrl) {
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

function buildProcessorHtml() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="utf-8" /></head>
<body style="margin:0;background:#000;">
<canvas id="c" width="800" height="600"></canvas>
<script>
window.__renderResalePhoto = async function() {
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error("Failed to load raw resale photo"));
    img.src = "/raw/resale_pc_raw.jpg";
  });

  const targetW = 800;
  const targetH = 600;
  const srcRatio = img.naturalWidth / img.naturalHeight;
  const dstRatio = targetW / targetH;
  let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
  if (srcRatio > dstRatio) {
    sw = Math.round(img.naturalHeight * dstRatio);
    sx = Math.round((img.naturalWidth - sw) * 0.5);
  } else if (srcRatio < dstRatio) {
    sh = Math.round(img.naturalWidth / dstRatio);
    sy = Math.round((img.naturalHeight - sh) * 0.5);
  }

  // 2007 1.3MP camera phone optical softness via 480x360 intermediate pass
  const lo = document.createElement("canvas");
  lo.width = 480;
  lo.height = 360;
  const lctx = lo.getContext("2d");
  lctx.imageSmoothingEnabled = true;
  lctx.imageSmoothingQuality = "medium";
  lctx.drawImage(img, sx, sy, sw, sh, 0, 0, 480, 360);

  const c = document.getElementById("c");
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(lo, 0, 0, targetW, targetH);

  // Authentic 2007 low-light camera-phone CMOS slight greenish cast, mild vignette & grain
  const imgData = ctx.getImageData(0, 0, targetW, targetH);
  const d = imgData.data;
  let s = 20070823 >>> 0;
  function rand() {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s / 4294967296) - 0.5;
  }
  for (let y = 0; y < targetH; y++) {
    const ny = (y / targetH - 0.5) * 2;
    for (let x = 0; x < targetW; x++) {
      const nx = (x / targetW - 0.5) * 2;
      const dist2 = nx * nx + ny * ny;
      const vig = 1.0 - 0.13 * Math.min(1.25, dist2);
      const idx = (y * targetW + x) * 4;
      const r = d[idx], g = d[idx + 1], b = d[idx + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const noise = rand() * (13.0 * (1.35 - 0.65 * lum));
      const nr = (r * 0.96 + g * 0.02 + 2 + noise) * vig;
      const ng = (g * 0.99 + b * 0.01 + 3 + noise * 0.95) * vig;
      const nb = (b * 0.93 + g * 0.02 + 2 + noise * 1.1) * vig;
      d[idx] = Math.max(0, Math.min(255, Math.round(nr)));
      d[idx + 1] = Math.max(0, Math.min(255, Math.round(ng)));
      d[idx + 2] = Math.max(0, Math.min(255, Math.round(nb)));
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Classic 2007 quartz orange-red date stamp at bottom-right
  ctx.save();
  ctx.font = "bold 25px 'Courier New', monospace";
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  ctx.shadowColor = "rgba(255, 68, 12, 0.72)";
  ctx.shadowBlur = 5;
  ctx.fillStyle = "rgba(255, 120, 34, 0.92)";
  ctx.fillText("2007 08 23", targetW - 20, targetH - 16);
  ctx.restore();

  return c.toDataURL("image/png");
};
</script>
</body>
</html>`;
}

async function main() {
  if (!fs.existsSync(rawSrc)) {
    throw new Error(`未找到原始底图: ${rawSrc}`);
  }
  fs.mkdirSync(imgDir, { recursive: true });
  const chromeDir = path.join(projectRoot, ".tmp", `chrome-ep06-assets-${process.pid}`);
  fs.mkdirSync(chromeDir, { recursive: true });

  const server = http.createServer((req, res) => {
    const clean = decodeURIComponent((req.url || "/").split("?")[0]);
    if (clean === "/processor.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(buildProcessorHtml());
      return;
    }
    if (clean === "/raw/resale_pc_raw.jpg") {
      res.writeHead(200, { "Content-Type": "image/jpeg" });
      fs.createReadStream(rawSrc).pipe(res);
      return;
    }
    res.writeHead(404);
    res.end("Not Found");
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  const chrome = spawn(
    chromeBin,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--window-size=800,600",
      "--force-device-scale-factor=1",
      `--user-data-dir=${chromeDir}`,
      "--remote-debugging-port=0",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  try {
    const wsUrl = await waitForWsUrl(chrome);
    const cdp = await createCdp(wsUrl);
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    await cdp.send("Page.enable", {}, sessionId);
    await cdp.send("Runtime.enable", {}, sessionId);
    await cdp.send("Page.navigate", { url: `http://127.0.0.1:${port}/processor.html` }, sessionId);
    await new Promise((r) => setTimeout(r, 400));

    const evalRes = await cdp.send(
      "Runtime.evaluate",
      { expression: "window.__renderResalePhoto()", awaitPromise: true, returnByValue: true },
      sessionId
    );
    if (evalRes.exceptionDetails) {
      throw new Error(JSON.stringify(evalRes.exceptionDetails));
    }
    const dataUrl = String(evalRes.result.value || "");
    const b64 = dataUrl.replace(/^data:image\/png;base64,/, "");
    const outPath = path.join(imgDir, "ep06_resale_pc_photo.png");
    fs.writeFileSync(outPath, Buffer.from(b64, "base64"));
    cdp.close();

    console.log(JSON.stringify({
      status: "ok",
      output: outPath,
      bytes: fs.statSync(outPath).size,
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
