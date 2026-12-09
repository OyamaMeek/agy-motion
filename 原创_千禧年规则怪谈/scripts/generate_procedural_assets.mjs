import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const imagesDir = path.join(projectRoot, "assets", "images");
const tmpDir = path.join(projectRoot, ".tmp", "chrome-assets");
const chromeBin = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

fs.mkdirSync(imagesDir, { recursive: true });
fs.mkdirSync(tmpDir, { recursive: true });

const generatorHtml = `<!doctype html>
<html>
<head><meta charset="utf-8"><style>body{margin:0;background:#000;}</style></head>
<body>
<canvas id="c"></canvas>
<script>
function hash2(ix, iy) {
  let n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}
function smoothNoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function fbm(x, y, octaves = 6) {
  let val = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * smoothNoise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

window.renderBliss = function() {
  const W = 1280, H = 960;
  const c = document.getElementById("c");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(W, H);
  const d = img.data;

  function midSmoothY(u) {
    return 0.594 - 0.045 * Math.sin(u * 3.1 - 0.35) + 0.018 * Math.cos(u * 6.8 + 0.4);
  }
  function frontSmoothY(u) {
    return 0.634 - 0.072 * Math.exp(-Math.pow((u - 0.28) / 0.42, 2))
      + 0.055 * Math.exp(-Math.pow((u - 0.86) / 0.32, 2))
      + 0.008 * Math.sin(u * 12.0);
  }
  function farRidgeY(u) {
    return 0.562 + 0.032 * Math.sin(u * 4.2 + 0.6) + 0.015 * Math.sin(u * 9.5 + 1.8) + 0.014 * u
      + (fbm(u * 26, 1.3, 4) - 0.5) * 0.008;
  }
  function midRidgeY(u) {
    return midSmoothY(u) + (fbm(u * 34, 4.7, 4) - 0.5) * 0.006;
  }
  function frontRidgeY(u) {
    return frontSmoothY(u) + (fbm(u * 52, 9.2, 4) - 0.5) * 0.004;
  }

  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const idx = (y * W + x) * 4;

      const yFar = farRidgeY(u);
      const yMid = midRidgeY(u);
      const yFront = frontRidgeY(u);

      const skyT = Math.min(1, Math.max(0, v / 0.66));
      const skyPow = Math.pow(skyT, 1.35);
      let r = 30 + (158 - 30) * skyPow;
      let g = 96 + (206 - 96) * skyPow;
      let b = 214 + (248 - 214) * skyPow;

      if (v < 0.68) {
        const persp = 1.0 / (0.20 + Math.max(0.02, 0.66 - v) * 1.48);
        const cx = (u - 0.5) * persp * 1.55 + 4.4;
        const cy = persp * 0.98 + 2.3;
        const n1 = fbm(cx * 1.15, cy * 1.15, 6);
        const n2 = fbm(cx * 2.6 + 5.7, cy * 2.6 + 1.3, 5);
        const puff = fbm(cx * 1.65 + n1 * 0.85, cy * 1.65 + n2 * 0.65, 6);
        const horizonBand = Math.exp(-Math.pow((v - 0.35) / 0.22, 2));
        const highBand = Math.exp(-Math.pow((v - 0.14) / 0.13, 2)) * 0.52;
        const densityRaw = (puff * 0.68 + n2 * 0.32) * (0.46 + 0.66 * (horizonBand + highBand));
        const cloud = Math.max(0, Math.min(1, (densityRaw - 0.515) * 4.2));
        if (cloud > 0.001) {
          const nTop = fbm(cx * 1.65 + 0.04, cy * 1.65 - 0.11, 4);
          const billow = Math.max(0, Math.min(1, 0.56 + (puff - nTop) * 3.1 - (v - 0.18) * 0.42));
          const cr = 204 + 51 * billow;
          const cg = 214 + 41 * billow;
          const cb = 230 + 25 * billow;
          const alpha = Math.pow(cloud, 0.78) * 0.95;
          r = r * (1 - alpha) + cr * alpha;
          g = g * (1 - alpha) + cg * alpha;
          b = b * (1 - alpha) + cb * alpha;
        }
      }

      if (v >= yFar && v < yMid + 0.01) {
        const hT = Math.min(1, (v - yFar) / 0.12);
        const tex = fbm(u * 28, v * 46, 5);
        const fr = 78 + tex * 26;
        const fg = 144 + tex * 30;
        const fb = 108 + (1 - hT) * 38;
        const edge = Math.min(1, (v - yFar) * 200);
        r = r * (1 - edge) + fr * edge;
        g = g * (1 - edge) + fg * edge;
        b = b * (1 - edge) + fb * edge;
      }

      if (v >= yMid && v < yFront + 0.008) {
        const slope = (midSmoothY(u + 0.006) - midSmoothY(u - 0.006)) / 0.012;
        const sun = Math.max(0.55, Math.min(1.22, 0.90 - slope * 1.15));
        const cloudShadow = 0.80 + 0.26 * fbm(u * 5.8 + 1.2, v * 6.5 + 3.1, 5);
        const clump = (fbm(u * 42, v * 78, 5) - 0.5) * 24;
        const micro = (fbm(u * 120, v * 190, 4) - 0.5) * 16;
        const mr = (66 * sun * cloudShadow) + (clump + micro) * 0.48;
        const mg = (146 * sun * cloudShadow) + (clump + micro) * 0.88;
        const mb = (36 * sun * cloudShadow) + (clump + micro) * 0.22;
        const edge = Math.min(1, (v - yMid) * 240);
        r = r * (1 - edge) + mr * edge;
        g = g * (1 - edge) + mg * edge;
        b = b * (1 - edge) + mb * edge;
      }

      if (v >= yFront) {
        const depth = Math.min(1, (v - yFront) / (1.0 - yFront));
        const slope = (frontSmoothY(u + 0.006) - frontSmoothY(u - 0.006)) / 0.012;
        const sunDir = Math.max(0.64, Math.min(1.24, 0.98 - slope * 1.15 - depth * 0.18));
        const dapple = 0.80 + 0.30 * fbm(u * 4.2 + 7.1, v * 6.0 + 2.4, 5);
        const clump = (fbm(u * 36, v * 58, 5) - 0.5) * (16 + depth * 18);
        const tuft = (fbm(u * 145, v * 170, 4) - 0.5) * (12 + depth * 14);
        const blade = (hash2(Math.floor(x * 0.85), Math.floor(y * 0.65)) - 0.5) * (6 + depth * 9);

        const baseR = 88 + (1 - depth) * 26;
        const baseG = 166 + (1 - depth) * 24;
        const baseB = 26 + (1 - depth) * 14;

        let gr = baseR * sunDir * dapple + (clump + tuft) * 0.55 + blade * 0.4;
        let gg = baseG * sunDir * dapple + (clump + tuft) * 0.92 + blade * 0.75;
        let gb = baseB * sunDir * dapple + (clump + tuft) * 0.22 + blade * 0.2;

        const rim = Math.exp(-Math.max(0, v - yFront) * 44) * 16;
        gr += rim * 1.1;
        gg += rim * 1.0;

        const edge = Math.min(1, (v - yFront) * 280);
        r = r * (1 - edge) + gr * edge;
        g = g * (1 - edge) + gg * edge;
        b = b * (1 - edge) + gb * edge;
      }

      // Subtle 2000s film grain
      const grain = (hash2(x * 0.73, y * 0.73) - 0.5) * 3.8;
      d[idx] = Math.max(0, Math.min(255, Math.round(r + grain)));
      d[idx + 1] = Math.max(0, Math.min(255, Math.round(g + grain)));
      d[idx + 2] = Math.max(0, Math.min(255, Math.round(b + grain)));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL("image/png");
};

window.renderUncannyId = async function(imgUrl) {
  const srcImg = await new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = imgUrl;
  });

  const W = srcImg.naturalWidth;
  const H = srcImg.naturalHeight;
  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = W; srcCanvas.height = H;
  const sctx = srcCanvas.getContext("2d");
  sctx.drawImage(srcImg, 0, 0);
  const srcData = sctx.getImageData(0, 0, W, H).data;

  function sampleBilinear(sx, sy, out) {
    const x = Math.max(0, Math.min(W - 1.001, sx));
    const y = Math.max(0, Math.min(H - 1.001, sy));
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = x0 + 1, y1 = y0 + 1;
    const fx = x - x0, fy = y - y0;
    const i00 = (y0 * W + x0) * 4;
    const i10 = (y0 * W + x1) * 4;
    const i01 = (y1 * W + x0) * 4;
    const i11 = (y1 * W + x1) * 4;
    const w00 = (1 - fx) * (1 - fy);
    const w10 = fx * (1 - fy);
    const w01 = (1 - fx) * fy;
    const w11 = fx * fy;
    out[0] = srcData[i00]*w00 + srcData[i10]*w10 + srcData[i01]*w01 + srcData[i11]*w11;
    out[1] = srcData[i00+1]*w00 + srcData[i10+1]*w10 + srcData[i01+1]*w01 + srcData[i11+1]*w11;
    out[2] = srcData[i00+2]*w00 + srcData[i10+2]*w10 + srcData[i01+2]*w01 + srcData[i11+2]*w11;
  }

  function gauss2(u, v, cx, cy, sx, sy) {
    const du = (u - cx) / sx;
    const dv = (v - cy) / sy;
    return Math.exp(-0.5 * (du * du + dv * dv));
  }

  const c = document.getElementById("c");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const outImg = ctx.createImageData(W, H);
  const out = outImg.data;
  const px = [0, 0, 0];
  const pxTmp = [0, 0, 0];

  // Landmarks from QA inspection of id_normal.png:
  // Left eye: [0.399, 0.389], Right eye: [0.595, 0.390]
  // Nose tip: [0.494, 0.472], Mouth: [0.494, 0.545], Chin: [0.495, 0.635]
  // Exposed facial skin: [0.285, 0.220, 0.710, 0.635]
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const idx = (y * W + x) * 4;

      // Smooth face envelope mask — fades cleanly to 0 before ears, hair outer silhouette, and collar
      const faceMask = gauss2(u, v, 0.496, 0.465, 0.165, 0.165);
      const lowerFaceMask = gauss2(u, v, 0.495, 0.555, 0.145, 0.115);

      let du = 0;
      let dv = 0;

      // 1. Mid-face & jaw subtle eerie vertical downward elongation
      const stretchZone = gauss2(u, v, 0.495, 0.530, 0.145, 0.138);
      dv -= 0.034 * stretchZone;

      // 2. Chin gently elongated without sharp V-tapering
      const chinZone = gauss2(u, v, 0.495, 0.618, 0.112, 0.078);
      dv -= 0.018 * chinZone;
      du += (u - 0.495) * 0.04 * chinZone;

      // 3. Eyes: restrained uncanny hollowing + slight wider separation (no big-eye filter look)
      const eyeL = gauss2(u, v, 0.399, 0.389, 0.064, 0.044);
      const eyeR = gauss2(u, v, 0.595, 0.390, 0.064, 0.044);
      du -= (u - 0.399) * 0.12 * eyeL;
      dv -= (v - 0.389) * 0.14 * eyeL;
      du -= (u - 0.595) * 0.12 * eyeR;
      dv -= (v - 0.390) * 0.14 * eyeR;
      du += 0.007 * eyeL - 0.007 * eyeR;

      // 4. Mouth: slightly wider & flatter blank expression
      const mouthZone = gauss2(u, v, 0.494, 0.562, 0.090, 0.042);
      du -= (u - 0.494) * 0.14 * mouthZone;
      dv -= 0.008 * mouthZone;
      const cornerL = gauss2(u, v, 0.428, 0.566, 0.042, 0.030);
      const cornerR = gauss2(u, v, 0.560, 0.566, 0.042, 0.030);
      dv -= 0.009 * (cornerL + cornerR);

      // 5. Nose bridge subtly elongated
      const noseZone = gauss2(u, v, 0.494, 0.460, 0.048, 0.068);
      du += (u - 0.494) * 0.11 * noseZone;

      const sx = (u + du) * W;
      const sy = (v + dv) * H;

      // Soft vertical emulsion smear strictly localized inside eyes/nose/mouth core (keeps backdrop & shirt razor sharp!)
      const smearWeight = Math.min(1,
        gauss2(u, v, 0.399, 0.392, 0.056, 0.038) * 0.92 +
        gauss2(u, v, 0.595, 0.393, 0.056, 0.038) * 0.92 +
        gauss2(u, v, 0.494, 0.478, 0.045, 0.055) * 0.65 +
        gauss2(u, v, 0.494, 0.560, 0.068, 0.036) * 0.85
      );

      if (smearWeight > 0.05) {
        const radius = smearWeight * 10.5;
        const taps = 9;
        let accR = 0, accG = 0, accB = 0, wSum = 0;
        for (let t = -4; t <= 4; t++) {
          const wt = Math.exp(-0.5 * (t / 2.2) * (t / 2.2));
          const ox = (t % 2) * smearWeight * 1.4;
          const oy = (t / 4) * radius;
          sampleBilinear(sx + ox, sy + oy, pxTmp);
          accR += pxTmp[0] * wt;
          accG += pxTmp[1] * wt;
          accB += pxTmp[2] * wt;
          wSum += wt;
        }
        sampleBilinear(sx, sy, px);
        const blend = smearWeight * 0.78;
        px[0] = px[0] * (1 - blend) + (accR / wSum) * blend;
        px[1] = px[1] * (1 - blend) + (accG / wSum) * blend;
        px[2] = px[2] * (1 - blend) + (accB / wSum) * blend;
      } else {
        sampleBilinear(sx, sy, px);
      }

      // Subtle uncanny color shift ONLY on facial skin: slight pale desaturation + faint cold eye-socket hollowing
      const skinTint = Math.min(1, faceMask * 0.85 + lowerFaceMask * 0.35);
      if (skinTint > 0.02) {
        const luma = 0.299 * px[0] + 0.587 * px[1] + 0.114 * px[2];
        const desat = 0.24 * skinTint;
        px[0] = px[0] * (1 - desat) + (luma * 0.96) * desat;
        px[1] = px[1] * (1 - desat) + (luma * 0.99) * desat;
        px[2] = px[2] * (1 - desat) + (luma * 1.03) * desat;

        // Deeper hollow shadow around eye sockets & dim pupil catchlight
        const socket = (eyeL + eyeR) * 0.32;
        const pupilCore = gauss2(u, v, 0.396, 0.389, 0.024, 0.018) + gauss2(u, v, 0.598, 0.390, 0.024, 0.018);
        const dim = Math.min(0.62, socket + pupilCore * 0.35);
        px[0] *= (1 - dim * 0.94);
        px[1] *= (1 - dim * 0.90);
        px[2] *= (1 - dim * 0.80);
      }

      // Faint aged 2008 cache scanline grain across face region only
      const scanNoise = (hash2(x * 0.5, y * 1.1) - 0.5) * 4.5 * skinTint;

      out[idx] = Math.max(0, Math.min(255, Math.round(px[0] + scanNoise)));
      out[idx + 1] = Math.max(0, Math.min(255, Math.round(px[1] + scanNoise)));
      out[idx + 2] = Math.max(0, Math.min(255, Math.round(px[2] + scanNoise)));
      out[idx + 3] = 255;
    }
  }
  ctx.putImageData(outImg, 0, 0);
  return c.toDataURL("image/png");
};
</script>
</body>
</html>`;

async function waitForWsUrl(proc) {
  return new Promise((resolve, reject) => {
    let stderrBuf = "";
    const timer = setTimeout(() => reject(new Error("Chrome CDP timeout: " + stderrBuf)), 15000);
    proc.stderr.on("data", (chunk) => {
      stderrBuf += chunk.toString("utf8");
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}): ${stderrBuf}`));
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
        const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
        ws.send(JSON.stringify(payload));
      });
    },
    close() {
      ws.close();
    },
  };
}

function saveDataUrl(dataUrl, destPath) {
  const base64 = dataUrl.replace(/^data:image\/png;base64,/, "");
  fs.writeFileSync(destPath, Buffer.from(base64, "base64"));
}

async function main() {
  const server = http.createServer((req, res) => {
    if (req.url === "/gen.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(generatorHtml);
      return;
    }
    if (req.url === "/id_normal.png") {
      res.writeHead(200, { "Content-Type": "image/png" });
      fs.createReadStream(path.join(imagesDir, "id_normal.png")).pipe(res);
      return;
    }
    res.writeHead(404);
    res.end("Not found");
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
      `--user-data-dir=${tmpDir}`,
      "--remote-debugging-port=0",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  try {
    const browserWsUrl = await waitForWsUrl(chrome);
    const cdp = await createCdp(browserWsUrl);
    const { targetId } = await cdp.send("Target.createTarget", {
      url: `http://127.0.0.1:${port}/gen.html`,
    });
    const { sessionId } = await cdp.send("Target.attachToTarget", {
      targetId,
      flatten: true,
    });
    await cdp.send("Page.enable", {}, sessionId);
    await cdp.send("Runtime.enable", {}, sessionId);
    await new Promise((r) => setTimeout(r, 400));

    const blissRes = await cdp.send(
      "Runtime.evaluate",
      { expression: "window.renderBliss()", returnByValue: true },
      sessionId
    );
    saveDataUrl(blissRes.result.value, path.join(imagesDir, "bg_bliss.png"));

    const uncannyRes = await cdp.send(
      "Runtime.evaluate",
      {
        expression: `window.renderUncannyId("http://127.0.0.1:${port}/id_normal.png")`,
        awaitPromise: true,
        returnByValue: true,
      },
      sessionId
    );
    saveDataUrl(uncannyRes.result.value, path.join(imagesDir, "id_uncanny.png"));

    cdp.close();
    console.log("Generated bg_bliss.png and id_uncanny.png successfully.");
  } finally {
    chrome.kill("SIGTERM");
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
