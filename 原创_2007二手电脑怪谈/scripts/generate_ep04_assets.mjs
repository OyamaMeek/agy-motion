import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const imgDir = path.join(projectRoot, "assets", "images");
const rawDir = path.join(projectRoot, ".tmp", "raw_ep04");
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

function buildAzheDesktopHtml() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 960px; height: 720px; overflow: hidden;
    font-family: "Tahoma", "PingFang SC", "Hiragino Sans GB", sans-serif;
    background: #1B3F6B;
  }
  .desk {
    position: relative; width: 960px; height: 686px;
    background: radial-gradient(circle at 75% 24%, #4D88C4 0%, #26598F 44%, #153459 100%);
    overflow: hidden;
  }
  .desk::after {
    content: ""; position: absolute; inset: 0;
    background: repeating-linear-gradient(to bottom, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, rgba(0,0,0,0.04) 2px, rgba(0,0,0,0.04) 3px);
    pointer-events: none;
  }
  .icons {
    position: absolute; left: 16px; top: 18px;
    display: flex; flex-direction: column; gap: 18px; width: 90px;
  }
  .ic {
    display: flex; flex-direction: column; align-items: center; gap: 4px;
    color: #FFFFFF; font-size: 13px; text-align: center;
    text-shadow: 1px 1px 2px #000000;
  }
  .ic-box {
    width: 40px; height: 40px; border-radius: 5px;
    display: flex; align-items: center; justify-content: center;
    font-size: 23px; background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.3);
  }
  .xp-win {
    position: absolute; left: 122px; top: 34px; width: 790px; height: 594px;
    border: 3px solid #2C67D6; border-top-width: 0; border-radius: 7px 7px 2px 2px;
    background: #000000; box-shadow: 4px 8px 20px rgba(0,0,0,0.55);
    display: flex; flex-direction: column; overflow: hidden;
  }
  .xp-tb {
    height: 32px; background: linear-gradient(180deg, #1E9BFF 0%, #0055EA 55%, #003EC7 100%);
    color: #FFFFFF; display: flex; align-items: center; justify-content: space-between;
    padding: 0 8px 0 10px; font-size: 14px; font-weight: 700;
    text-shadow: 1px 1px 1px rgba(0,0,0,0.7);
  }
  .xp-btns { display: flex; gap: 4px; }
  .xp-btn {
    width: 24px; height: 22px; border: 1px solid #FFFFFF; border-radius: 3px;
    display: flex; align-items: center; justify-content: center; font-size: 13px;
    background: linear-gradient(180deg, #4B97FA 0%, #1559E0 100%);
  }
  .xp-btn.close { background: linear-gradient(180deg, #F37E66 0%, #C72C12 100%); }
  .cmd {
    flex: 1; background: #000000; color: #E2E6EC;
    font-family: "Courier New", "Menlo", "PingFang SC", monospace;
    font-size: 18px; line-height: 1.48; padding: 14px 18px;
  }
  .ln { white-space: pre; }
  .ln.cyan { color: #7EE7FF; font-weight: 700; }
  .ln.yellow { color: #FFE57A; font-weight: 700; }
  .ln.red {
    color: #FF8E8E; font-weight: 800;
    background: rgba(185, 22, 22, 0.34); padding: 1px 5px; display: inline-block;
  }
  .ln.dim { color: #9BA7B4; }
  .mascot {
    position: absolute; right: 20px; bottom: 0px; width: 98px; height: 98px; z-index: 20;
  }
  .mascot img { width: 100%; height: 100%; image-rendering: pixelated; }
  .mascot-eye {
    position: absolute; width: 8px; height: 8px; border-radius: 50%; background: #0B0B0B;
    top: 39%; transform: translate(-50%, -50%);
  }
  .mascot-eye.l { left: 28%; }
  .mascot-eye.r { left: 66%; }
  .host-badge {
    position: absolute; right: 16px; top: 10px; z-index: 25;
    padding: 3px 9px; background: rgba(12, 22, 36, 0.84);
    border: 1px solid #6BA8E8; color: #D7ECFF; font-size: 12px; font-weight: 700;
  }
  .taskbar {
    height: 34px; width: 960px;
    background: linear-gradient(180deg, #3583F5 0%, #245DDB 14%, #1C51C9 88%, #163EA0 100%);
    display: flex; align-items: center; justify-content: space-between;
    color: #FFFFFF; font-size: 13px;
  }
  .start {
    height: 100%; padding: 0 18px 0 12px;
    background: linear-gradient(180deg, #4EB551 0%, #379A3B 55%, #267B2B 100%);
    border-radius: 0 12px 12px 0; display: flex; align-items: center; gap: 6px;
    font-weight: 800; font-style: italic; font-size: 15px;
    text-shadow: 1px 1px 2px rgba(0,0,0,0.6);
  }
  .tb-mid { flex: 1; padding: 0 10px; display: flex; gap: 6px; }
  .tb-tab {
    padding: 3px 12px; background: #1944B3; border: 1px solid #598DF5;
    border-radius: 3px; font-size: 12px; font-weight: 700;
  }
  .tray {
    height: 100%; padding: 0 12px; background: linear-gradient(180deg, #1697EC 0%, #0D7AD1 100%);
    border-left: 1px solid #50B7FA; display: flex; align-items: center; gap: 8px;
    font-size: 13px; font-weight: 700;
  }
</style>
</head>
<body>
  <div class="desk">
    <div class="host-badge">截屏来源：极速漂移07（主机编号 B209_NO.07）</div>
    <div class="icons">
      <div class="ic"><div class="ic-box">💻</div><span>我的电脑</span></div>
      <div class="ic"><div class="ic-box">🗑</div><span>回收站</span></div>
      <div class="ic"><div class="ic-box">🐧</div><span>OO2008</span></div>
      <div class="ic"><div class="ic-box">📝</div><span>卖机叮嘱.txt</span></div>
      <div class="ic"><div class="ic-box">🏎</div><span>跑跑卡丁车</span></div>
      <div class="ic"><div class="ic-box">⚔</div><span>魔兽争霸III</span></div>
    </div>

    <div class="xp-win">
      <div class="xp-tb">
        <span>⌨ C:\\WINDOWS\\system32\\cmd.exe - 主机 B209_NO.07</span>
        <div class="xp-btns"><span class="xp-btn">_</span><span class="xp-btn">□</span><span class="xp-btn close">×</span></div>
      </div>
      <div class="cmd">
        <div class="ln dim">Microsoft Windows XP [版本 5.1.2600]</div>
        <div class="ln">C:\\Documents and Settings\\ZhaoZhe&gt;hostname</div>
        <div class="ln cyan">B209-NO07-PC</div>
        <div class="ln">&nbsp;</div>
        <div class="ln">C:\\Documents and Settings\\ZhaoZhe&gt;dir /a Z:\\users</div>
        <div class="ln"> 驱动器 Z 中的卷是 Z_RESERVE</div>
        <div class="ln yellow"> 卷的序列号是 2007-B209</div>
        <div class="ln">&nbsp;</div>
        <div class="ln">2004-11-09  23:29   &lt;DIR&gt;   01_陈浩_2004</div>
        <div class="ln">2005-06-14  23:28   &lt;DIR&gt;   02_周砚_2005  [扫雷_高分.sav]</div>
        <div class="ln">2006-09-02  23:30   &lt;DIR&gt;   03_刘梅_2006</div>
        <div class="ln">2007-05-19  23:30   &lt;DIR&gt;   04_孙磊_2007</div>
        <div class="ln red">2007-08-18  23:21   &lt;DIR&gt;   05_林舒</div>
        <div class="ln red">2007-08-19  23:14   &lt;DIR&gt;   07_赵哲</div>
        <div class="ln dim">              6 个目录   4,194,304 可用字节</div>
        <div class="ln">&nbsp;</div>
        <div class="ln">C:\\Documents and Settings\\ZhaoZhe&gt;_</div>
      </div>
    </div>

    <div class="mascot">
      <img src="/assets/mascot_stare.png" alt="小满" />
      <div class="mascot-eye l"></div>
      <div class="mascot-eye r"></div>
    </div>
  </div>
  <div class="taskbar">
    <div class="start">❖ 开始</div>
    <div class="tb-mid">
      <div class="tb-tab">⌨ C:\\WINDOWS\\system32\\cmd.exe</div>
      <div class="tb-tab">🐧 与 柠檬味汽水 聊天中</div>
    </div>
    <div class="tray">
      <span>🐱</span><span>🐧</span><span>🔊</span><span>21:10</span>
    </div>
  </div>
</body>
</html>`;
}

function buildCamProcessorHtml() {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8" /></head>
<body style="margin:0;background:#000;">
<canvas id="c" width="640" height="480"></canvas>
<script>
window.__processCam = async function(job) {
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error("Failed to load " + job.raw));
    img.src = "/raw/" + job.raw;
  });

  const lo = document.createElement("canvas");
  lo.width = 320;
  lo.height = 240;
  const lctx = lo.getContext("2d");
  const crop = job.crop || { x: 0, y: 0, w: 1, h: 1 };
  const sx = Math.round(crop.x * img.naturalWidth);
  const sy = Math.round(crop.y * img.naturalHeight);
  const sw = Math.round(crop.w * img.naturalWidth);
  const sh = Math.round(crop.h * img.naturalHeight);
  lctx.imageSmoothingEnabled = true;
  lctx.imageSmoothingQuality = "medium";
  lctx.drawImage(img, sx, sy, sw, sh, 0, 0, 320, 240);

  const c = document.getElementById("c");
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(lo, 0, 0, 640, 480);

  // Authentic 2007 0.3MP USB webcam CMOS grain + cool-green low-light shadow floor
  const imgData = ctx.getImageData(0, 0, 640, 480);
  const d = imgData.data;
  let s = (job.seed || 20070821) >>> 0;
  function rand() {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s / 4294967296) - 0.5;
  }
  const noiseAmt = job.noiseAmt || 15;
  for (let y = 0; y < 480; y++) {
    const scanFactor = (y % 2 === 0) ? 0.985 : 1.015;
    for (let x = 0; x < 640; x++) {
      const idx = (y * 640 + x) * 4;
      const r = d[idx], g = d[idx + 1], b = d[idx + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const darkBoost = 1.42 - 0.80 * lum;
      const nL = rand() * noiseAmt * darkBoost;
      const nC = rand() * (noiseAmt * 0.45) * darkBoost;
      let nr = (r * 0.90 + g * 0.04 + b * 0.02 + nL - nC * 0.35) * scanFactor;
      let ng = (g * 0.96 + r * 0.01 + b * 0.03 + 2.5 + nL + nC * 0.50) * scanFactor;
      let nb = (b * 1.02 + g * 0.04 + 4.0 + nL - nC * 0.20) * scanFactor;
      if (job.freezeGlitch) {
        nr = nr * 0.84 + 3;
        ng = ng * 0.95 + 10;
        nb = nb * 0.98 + 10;
      } else {
        nr = nr * 0.94 + 4;
        ng = ng * 0.96 + 6;
        nb = nb * 0.97 + 7;
      }
      d[idx] = Math.max(0, Math.min(255, Math.round(nr)));
      d[idx + 1] = Math.max(0, Math.min(255, Math.round(ng)));
      d[idx + 2] = Math.max(0, Math.min(255, Math.round(nb)));
    }
  }
  ctx.putImageData(imgData, 0, 0);

  if (job.freezeGlitch) {
    // Subtle authentic frozen MPEG/H.263 macroblock horizontal tear line
    const strip = ctx.getImageData(0, 292, 640, 22);
    ctx.putImageData(strip, 14, 292);
    ctx.fillStyle = "rgba(30, 255, 140, 0.16)";
    ctx.fillRect(0, 292, 640, 10);
    ctx.fillStyle = "rgba(255, 24, 128, 0.14)";
    ctx.fillRect(0, 304, 640, 6);
  }

  const vg = ctx.createRadialGradient(320, 240, 160, 320, 240, 395);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.32)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 640, 480);

  return c.toDataURL("image/png").split(",")[1];
};
</script></body></html>`;
}

function createServer() {
  return http.createServer((req, res) => {
    const clean = decodeURIComponent((req.url || "/").split("?")[0]);
    if (clean === "/azhe_desktop.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(buildAzheDesktopHtml());
      return;
    }
    if (clean === "/cam_processor.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(buildCamProcessorHtml());
      return;
    }
    if (clean.startsWith("/assets/")) {
      const fp = path.join(imgDir, path.basename(clean));
      if (!fs.existsSync(fp)) { res.writeHead(404); res.end("Not Found"); return; }
      res.writeHead(200, { "Content-Type": "image/png" });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    if (clean.startsWith("/raw/")) {
      const fp = path.join(rawDir, path.basename(clean));
      if (!fs.existsSync(fp)) { res.writeHead(404); res.end("Not Found"); return; }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, { "Content-Type": ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : "image/png" });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    res.writeHead(404);
    res.end("Not Found");
  });
}

async function main() {
  const mode = process.argv.includes("--cams-only")
    ? "cams"
    : process.argv.includes("--zdrive-only")
      ? "zdrive"
      : "all";

  fs.mkdirSync(imgDir, { recursive: true });
  const chromeDir = path.join(projectRoot, ".tmp", `chrome-ep04-assets-${process.pid}`);
  fs.mkdirSync(chromeDir, { recursive: true });

  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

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
    const cdp = await createCdp(wsUrl);
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    await cdp.send("Page.enable", {}, sessionId);
    await cdp.send("Runtime.enable", {}, sessionId);

    const outputs = [];

    if (mode === "all" || mode === "zdrive") {
      await cdp.send(
        "Emulation.setDeviceMetricsOverride",
        { width: 960, height: 720, deviceScaleFactor: 1, mobile: false },
        sessionId
      );
      await cdp.send("Page.navigate", { url: `http://127.0.0.1:${port}/azhe_desktop.html` }, sessionId);
      await new Promise((r) => setTimeout(r, 450));
      await cdp.send(
        "Runtime.evaluate",
        {
          expression: `Promise.all(Array.from(document.images).map(i => i.complete ? Promise.resolve() : new Promise(r => { i.onload = r; i.onerror = r; })))`,
          awaitPromise: true,
        },
        sessionId
      );
      const { data } = await cdp.send(
        "Page.captureScreenshot",
        { format: "png", clip: { x: 0, y: 0, width: 960, height: 720, scale: 1 } },
        sessionId
      );
      const outPath = path.join(imgDir, "ep04_azhe_zdrive_shot.png");
      fs.writeFileSync(outPath, Buffer.from(data, "base64"));
      outputs.push({ file: "ep04_azhe_zdrive_shot.png", bytes: fs.statSync(outPath).size });
    }

    if (mode === "all" || mode === "cams") {
      const camJobs = [
        { raw: "raw_azhe_live.jpg", out: "azhe_cam_live.png", noiseAmt: 14, seed: 20070821, freezeGlitch: false },
        { raw: "raw_azhe_freeze.jpg", out: "azhe_cam_freeze.png", noiseAmt: 19, seed: 20072115, freezeGlitch: true },
      ];
      const available = camJobs.filter((j) => fs.existsSync(path.join(rawDir, j.raw)));
      if (available.length > 0) {
        await cdp.send(
          "Emulation.setDeviceMetricsOverride",
          { width: 640, height: 480, deviceScaleFactor: 1, mobile: false },
          sessionId
        );
        await cdp.send("Page.navigate", { url: `http://127.0.0.1:${port}/cam_processor.html` }, sessionId);
        await new Promise((r) => setTimeout(r, 300));
        for (const job of available) {
          const res = await cdp.send(
            "Runtime.evaluate",
            {
              expression: `window.__processCam(${JSON.stringify(job)})`,
              awaitPromise: true,
              returnByValue: true,
            },
            sessionId
          );
          if (res.exceptionDetails) {
            throw new Error(JSON.stringify(res.exceptionDetails));
          }
          const outPath = path.join(imgDir, job.out);
          fs.writeFileSync(outPath, Buffer.from(res.result.value, "base64"));
          outputs.push({ file: job.out, bytes: fs.statSync(outPath).size });
        }
      }
    }

    cdp.close();
    console.log(JSON.stringify({ status: "ok", outputs }, null, 2));
  } finally {
    const exited = new Promise((res) => chrome.once("exit", res));
    chrome.kill("SIGTERM");
    await Promise.race([exited, new Promise((res) => setTimeout(res, 2000))]);
    server.close();
    try { fs.rmSync(chromeDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
