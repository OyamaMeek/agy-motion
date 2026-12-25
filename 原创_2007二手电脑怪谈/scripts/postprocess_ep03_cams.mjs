import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const imgDir = path.join(projectRoot, "assets", "images");
const rawDir = path.join(projectRoot, ".tmp", "raw_cams");
const chromeBin = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const JOBS = [
  {
    raw: "raw_owner01_chenhao.jpg",
    out: "owner01_chenhao_cam.png",
    crop: { x: 0.0, y: 0.0, w: 1.0, h: 1.0 },
    glassLift: { x: 0.70, y: 0.08, w: 0.16, h: 0.56, lift: 1.24 },
    stamp: "2004-11-09  23:29:14",
    topTag: "USB_CAM01 · 320x240",
    stampColor: "rgba(235, 224, 186, 0.88)",
    noiseAmt: 14,
    seed: 20041109,
  },
  {
    raw: "raw_owner03_liumei.jpg",
    out: "owner03_liumei_cam.png",
    crop: { x: 0.28, y: 0.17, w: 0.64, h: 0.64 },
    stamp: "2006-09-02  23:30:02",
    topTag: "USB_CAM03 · 320x240",
    stampColor: "rgba(235, 224, 186, 0.88)",
    noiseAmt: 15,
    seed: 20060902,
  },
  {
    raw: "raw_owner04_sunlei.jpg",
    out: "owner04_sunlei_cam.png",
    crop: { x: 0.09, y: 0.0, w: 0.83, h: 0.83 },
    stamp: "2007-05-19  23:30:05",
    topTag: "USB_CAM04 · 320x240",
    stampColor: "rgba(235, 224, 186, 0.88)",
    noiseAmt: 16,
    seed: 20070519,
  },
  {
    raw: "raw_owner05_linshu_empty.jpg",
    out: "owner05_linshu_empty_chair.png",
    crop: { x: 0.06, y: 0.0, w: 0.89, h: 0.89 },
    // Cleanly sample clean dark-wood desk pixels immediately below (y=0.77..0.84) to seamlessly replace the small phone+cable without touching the lamp shade
    patchDeskStrips: [
      { x: 0.178, y: 0.642, w: 0.140, h: 0.062, srcX: 0.182, srcY: 0.778 },
      { x: 0.172, y: 0.692, w: 0.148, h: 0.072, srcX: 0.176, srcY: 0.785 },
    ],
    stamp: "2007-08-20  20:20:18",
    topTag: "Z_VIRTUAL_CAM · 320x240",
    stampColor: "rgba(176, 245, 188, 0.90)",
    noiseAmt: 18,
    seed: 20070820,
  },
];

function createServer() {
  return http.createServer((req, res) => {
    const clean = decodeURIComponent((req.url || "/").split("?")[0]);
    if (clean === "/processor.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(`<!DOCTYPE html>
<html><head><meta charset="utf-8" /></head>
<body style="margin:0;background:#000;">
<canvas id="c" width="640" height="480"></canvas>
<script>
window.__processCam = async function(job) {
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error("Failed to load " + job.raw));
    img.src = "/img/" + job.raw;
  });

  // Step 1: Crop to exact 4:3 target box & downsample to authentic 2004-2007 0.3MP (320x240) buffer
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

  if (Array.isArray(job.patchDeskStrips)) {
    for (const p of job.patchDeskStrips) {
      const dx = Math.round(p.x * 320);
      const dy = Math.round(p.y * 240);
      const dw = Math.round(p.w * 320);
      const dh = Math.round(p.h * 240);
      const sdx = Math.round(p.srcX * 320);
      const sdy = Math.round(p.srcY * 240);
      const patch = document.createElement("canvas");
      patch.width = dw;
      patch.height = dh;
      const pctx = patch.getContext("2d");
      pctx.drawImage(lo, sdx, sdy, Math.min(dw, 320 - sdx), Math.min(dh, 240 - sdy), 0, 0, dw, dh);
      // Softly match shadowed wooden desk tone (no crude blackening) and feather edges
      pctx.fillStyle = "rgba(44, 34, 24, 0.18)";
      pctx.fillRect(0, 0, dw, dh);
      pctx.globalCompositeOperation = "destination-in";
      const mg = pctx.createRadialGradient(dw * 0.5, dh * 0.5, Math.min(dw, dh) * 0.25, dw * 0.5, dh * 0.5, Math.max(dw, dh) * 0.62);
      mg.addColorStop(0, "rgba(0,0,0,1)");
      mg.addColorStop(0.76, "rgba(0,0,0,0.95)");
      mg.addColorStop(1, "rgba(0,0,0,0)");
      pctx.fillStyle = mg;
      pctx.fillRect(0, 0, dw, dh);
      lctx.drawImage(patch, dx, dy);
    }
  }

  if (job.glassLift) {
    const gl = job.glassLift;
    const gx0 = Math.round(gl.x * 320);
    const gy0 = Math.round(gl.y * 240);
    const gw = Math.round(gl.w * 320);
    const gh = Math.round(gl.h * 240);
    const gdata = lctx.getImageData(gx0, gy0, gw, gh);
    const gd = gdata.data;
    for (let y = 0; y < gh; y++) {
      const fy = Math.min(1, y / 12, (gh - 1 - y) / 12);
      for (let x = 0; x < gw; x++) {
        const fx = Math.min(1, x / 10, (gw - 1 - x) / 10);
        const w = fx * fy;
        const mult = 1 + (gl.lift - 1) * w;
        const k = (y * gw + x) * 4;
        gd[k] = Math.min(255, Math.round(gd[k] * mult));
        gd[k + 1] = Math.min(255, Math.round(gd[k + 1] * mult));
        gd[k + 2] = Math.min(255, Math.round(gd[k + 2] * mult));
      }
    }
    lctx.putImageData(gdata, gx0, gy0);
  }

  // Step 2: Upscale to 640x480 with soft 2007 webcam interpolation + subtle gray-green CMOS dark tint
  const c = document.getElementById("c");
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(lo, 0, 0, 640, 480);

  const imgData = ctx.getImageData(0, 0, 640, 480);
  const d = imgData.data;
  let s = job.seed >>> 0;
  function rand() {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s / 4294967296) - 0.5;
  }
  const noiseAmt = job.noiseAmt || 15;
  for (let y = 0; y < 480; y++) {
    const scanFactor = (y % 2 === 0) ? 0.985 : 1.015;
    for (let x = 0; x < 640; x++) {
      const idx = (y * 640 + x) * 4;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      // Stronger CMOS chroma/luma grain in dark regions
      const darkBoost = 1.45 - 0.85 * lum;
      const nL = rand() * noiseAmt * darkBoost;
      const nC = rand() * (noiseAmt * 0.45) * darkBoost;
      // Slight desaturated cool-green low-light CMOS cast
      let nr = (r * 0.94 + g * 0.04 + b * 0.02 + nL - nC * 0.4) * scanFactor;
      let ng = (g * 0.98 + r * 0.01 + b * 0.02 + 2.5 + nL + nC * 0.6) * scanFactor;
      let nb = (b * 0.95 + g * 0.04 + 1.5 + nL - nC * 0.3) * scanFactor;
      // Subtle lifted murky black floor typical of cheap 2005 webcams
      nr = nr * 0.95 + 6;
      ng = ng * 0.96 + 8;
      nb = nb * 0.95 + 7;
      d[idx] = Math.max(0, Math.min(255, Math.round(nr)));
      d[idx + 1] = Math.max(0, Math.min(255, Math.round(ng)));
      d[idx + 2] = Math.max(0, Math.min(255, Math.round(nb)));
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Step 3: Subtle lens vignette
  const vg = ctx.createRadialGradient(320, 240, 150, 320, 240, 390);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.34)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 640, 480);

  // Step 4: Authentic 2004-2007 USB webcam OSD timestamp (bottom-left) & dim sensor tag (top-left)
  ctx.font = "bold 17px 'Courier New', monospace";
  ctx.textBaseline = "bottom";
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = "rgba(0, 0, 0, 0.82)";
  ctx.strokeText(job.stamp, 18, 462);
  ctx.fillStyle = job.stampColor;
  ctx.fillText(job.stamp, 18, 462);

  ctx.font = "bold 12px 'Courier New', monospace";
  ctx.textBaseline = "top";
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "rgba(0, 0, 0, 0.72)";
  ctx.strokeText(job.topTag, 16, 14);
  ctx.fillStyle = "rgba(215, 232, 220, 0.62)";
  ctx.fillText(job.topTag, 16, 14);

  return c.toDataURL("image/png").split(",")[1];
};
</script></body></html>`);
      return;
    }
    if (clean.startsWith("/img/")) {
      const fp = path.join(rawDir, path.basename(clean));
      if (!fs.existsSync(fp)) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, { "Content-Type": ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : "image/png" });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    res.writeHead(404);
    res.end("Not Found");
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

async function main() {
  for (const job of JOBS) {
    const rawPath = path.join(rawDir, job.raw);
    if (!fs.existsSync(rawPath)) {
      throw new Error(`缺少原始底图: ${rawPath}`);
    }
  }

  const chromeDir = path.join(projectRoot, ".tmp", `chrome-cam-post-${process.pid}`);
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
      "--window-size=640,480",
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

    const results = [];
    for (const job of JOBS) {
      const ev = await cdp.send(
        "Runtime.evaluate",
        {
          expression: `window.__processCam(${JSON.stringify(job)})`,
          awaitPromise: true,
          returnByValue: true,
        },
        sessionId
      );
      if (ev.exceptionDetails) {
        throw new Error(`处理失败 (${job.raw}): ${JSON.stringify(ev.exceptionDetails)}`);
      }
      const b64 = ev.result.value;
      const outPath = path.join(imgDir, job.out);
      fs.writeFileSync(outPath, Buffer.from(b64, "base64"));
      results.push({ out: job.out, bytes: fs.statSync(outPath).size });
    }
    cdp.close();
    console.log(JSON.stringify({ status: "ok", processed: results }, null, 2));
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
