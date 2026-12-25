import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const imgDir = path.join(projectRoot, "assets", "images");
const rawDir = path.join(projectRoot, ".tmp", "raw_ep05");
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

function buildLabProcessorHtml() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="utf-8" /></head>
<body style="margin:0;background:#000;">
<canvas id="c" width="800" height="600"></canvas>
<script>
window.__renderLabPhoto = async function() {
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error("Failed to load raw lab photo"));
    img.src = "/raw/lab404_raw.jpg";
  });

  // Step 1: Downsample slightly to 2003 consumer CCD softness then scale cleanly to 800x600 (4:3)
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

  const lo = document.createElement("canvas");
  lo.width = 560;
  lo.height = 420;
  const lctx = lo.getContext("2d");
  lctx.imageSmoothingEnabled = true;
  lctx.imageSmoothingQuality = "medium";
  lctx.drawImage(img, sx, sy, sw, sh, 0, 0, 560, 420);

  const c = document.getElementById("c");
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(lo, 0, 0, targetW, targetH);

  // Step 2: Authentic 2003 2MP CCD subtle archival cast, flash edge vignette & micro-grain
  const imgData = ctx.getImageData(0, 0, targetW, targetH);
  const d = imgData.data;
  let s = 20031104 >>> 0;
  function rand() {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s / 4294967296) - 0.5;
  }
  for (let y = 0; y < targetH; y++) {
    const ny = (y / targetH - 0.5) * 2;
    for (let x = 0; x < targetW; x++) {
      const nx = (x / targetW - 0.5) * 2;
      const dist2 = nx * nx + ny * ny;
      const vig = 1.0 - 0.14 * Math.min(1.3, dist2);
      const idx = (y * targetW + x) * 4;
      const r = d[idx], g = d[idx + 1], b = d[idx + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const noise = rand() * (11.5 * (1.35 - 0.65 * lum));
      const nr = (r * 0.96 + g * 0.03 + 3 + noise) * vig;
      const ng = (g * 0.97 + b * 0.02 + 2 + noise * 0.9) * vig;
      const nb = (b * 0.90 + g * 0.03 + 1 + noise * 1.1) * vig;
      d[idx] = Math.max(0, Math.min(255, Math.round(nr)));
      d[idx + 1] = Math.max(0, Math.min(255, Math.round(ng)));
      d[idx + 2] = Math.max(0, Math.min(255, Math.round(nb)));
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Step 3: Classic 2003 orange-red quartz digital camera date stamp (bottom-right)
  ctx.save();
  ctx.font = "bold 26px 'Courier New', monospace";
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  ctx.shadowColor = "rgba(255, 72, 18, 0.72)";
  ctx.shadowBlur = 5;
  ctx.fillStyle = "rgba(255, 118, 36, 0.92)";
  ctx.fillText("2003 11 04", targetW - 22, targetH - 18);
  ctx.restore();

  // Step 4: Faded red university lab archival termination seal (top-right, clear of left-foreground CRT)
  ctx.save();
  ctx.translate(targetW - 182, 74);
  ctx.rotate(-0.085);
  ctx.fillStyle = "rgba(255, 245, 242, 0.78)";
  ctx.fillRect(-156, -42, 312, 84);
  ctx.strokeStyle = "rgba(176, 22, 22, 0.86)";
  ctx.lineWidth = 3.2;
  ctx.strokeRect(-156, -42, 312, 84);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-150, -36, 300, 72);

  ctx.fillStyle = "rgba(170, 18, 18, 0.92)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 17px 'Songti SC', 'STSong', 'PingFang SC', serif";
  ctx.fillText("北江大学计算机系 · 404 机房归档", 0, -16);
  ctx.font = "bold 20px 'Songti SC', 'STSong', 'PingFang SC', serif";
  ctx.fillText("课题紧急叫停 / 硬件销毁", 0, 11);
  ctx.font = "bold 11.5px 'Courier New', monospace";
  ctx.fillText("PROJECT XIAOMAN v0.9  [TERMINATED 2004.02]", 0, 30);
  ctx.restore();

  return c.toDataURL("image/png");
};
</script>
</body>
</html>`;
}

async function main() {
  const rawSrc = path.join(rawDir, "lab404_raw.jpg");
  if (!fs.existsSync(rawSrc)) {
    throw new Error(`未找到原始底图: ${rawSrc}`);
  }
  fs.mkdirSync(imgDir, { recursive: true });
  const chromeDir = path.join(projectRoot, ".tmp", `chrome-ep05-assets-${process.pid}`);
  fs.mkdirSync(chromeDir, { recursive: true });

  const server = http.createServer((req, res) => {
    const clean = decodeURIComponent((req.url || "/").split("?")[0]);
    if (clean === "/processor.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(buildLabProcessorHtml());
      return;
    }
    if (clean === "/raw/lab404_raw.jpg") {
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
      { expression: "window.__renderLabPhoto()", awaitPromise: true, returnByValue: true },
      sessionId
    );
    if (evalRes.exceptionDetails) {
      throw new Error(JSON.stringify(evalRes.exceptionDetails));
    }
    const dataUrl = String(evalRes.result.value || "");
    const b64 = dataUrl.replace(/^data:image\/png;base64,/, "");
    const outPath = path.join(imgDir, "ep05_lab404_photo.png");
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
