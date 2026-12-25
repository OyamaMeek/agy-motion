import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const imgDir = path.join(projectRoot, "assets", "images");
const tmpDir = path.join(projectRoot, ".tmp");
const chromeBin = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

fs.mkdirSync(imgDir, { recursive: true });
fs.mkdirSync(tmpDir, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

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

// 48x48 logical pixel grid scaled 6x -> 288x288 crisp RGBA PNG
// Left sclera center: (15, 18) -> 31.25%, 37.5%
// Right sclera center: (33, 18) -> 68.75%, 37.5%
const DRAW_MASCOT_CRAWL_SCRIPT = `(() => {
  const N = 48;
  const SCALE = 6;
  const grid = Array.from({ length: N }, () => Array(N).fill("."));

  const PAL = {
    K: "#2B180A",
    O: "#F59322",
    L: "#FFB84D",
    D: "#C96A10",
    C: "#FFF2D6",
    P: "#E87A90",
    W: "#FFFFFF",
    U: "#D8E4F0",
    R: "#7A2008",
    S: "rgba(0,0,0,0.34)"
  };

  function setPx(x, y, ch) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix >= 0 && ix < N && iy >= 0 && iy < N) grid[iy][ix] = ch;
  }

  function fillEllipse(cx, cy, rx, ry, ch, outline) {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) {
          if (outline && d >= 0.78) grid[y][x] = outline;
          else grid[y][x] = ch;
        }
      }
    }
  }

  function fillTri(x1, y1, x2, y2, x3, y3, ch) {
    const minX = Math.max(0, Math.floor(Math.min(x1, x2, x3)));
    const maxX = Math.min(N - 1, Math.ceil(Math.max(x1, x2, x3)));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2, y3)));
    const maxY = Math.min(N - 1, Math.ceil(Math.max(y1, y2, y3)));
    const sign = (px, py, ax, ay, bx, by) => (px - bx) * (ay - by) - (ax - bx) * (py - by);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d1 = sign(x, y, x1, y1, x2, y2);
        const d2 = sign(x, y, x2, y2, x3, y3);
        const d3 = sign(x, y, x3, y3, x1, y1);
        const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
        const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
        if (!(hasNeg && hasPos)) grid[y][x] = ch;
      }
    }
  }

  // Hunched upper torso rising from behind the taskbar (clean flat base at y=45, no protruding bottom grey bar)
  fillEllipse(24, 38, 17, 9.5, "O", "K");
  fillEllipse(24, 39, 9.5, 5.4, "C", null);
  for (let y = 32; y <= 43; y++) {
    for (let x = 9; x <= 39; x++) {
      if (grid[y][x] === "O" && ((x < 14 || x > 34) && y % 3 === 0)) {
        grid[y][x] = "D";
      }
    }
  }
  // Clear stray rows below y=45 before drawing gripping paws so taskbar stays crisp outside claws
  for (let y = 46; y < N; y++) {
    for (let x = 0; x < N; x++) grid[y][x] = ".";
  }

  // Pointed ears mirrored symmetrically around cx=24 (7+41=48, 10+38=48, 19+29=48)
  fillTri(7, 15, 10, 2, 19, 9, "K");
  fillTri(9, 14, 11, 4, 17, 10, "O");
  fillTri(10, 13, 11, 6, 15, 10, "P");

  fillTri(41, 15, 38, 2, 29, 9, "K");
  fillTri(39, 14, 37, 4, 31, 10, "O");
  fillTri(38, 13, 37, 6, 33, 10, "P");

  // Large looming cat head
  fillEllipse(24, 20, 18.5, 14.5, "O", "K");
  // Cheek fur highlights
  fillEllipse(11, 23, 4.5, 3.2, "L", null);
  fillEllipse(37, 23, 4.5, 3.2, "L", null);
  // Forehead tiger/tabby stripes
  for (let y = 7; y <= 12; y++) {
    setPx(23, y, "D"); setPx(24, y, "D");
    if (y >= 8 && y <= 11) {
      setPx(19, y, "D"); setPx(20, y, "D");
      setPx(27, y, "D"); setPx(28, y, "D");
    }
  }

  // Huge round staring white eye scleras (centers at (15,18) and (33,18))
  for (const cx of [15, 33]) {
    const cy = 18;
    for (let y = cy - 6; y <= cy + 6; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 5.6 && d > 4.6) {
          setPx(x, y, "K");
        } else if (d <= 4.6) {
          // Subtle icy shadow on top rim of sclera for uncanny stare
          setPx(x, y, y <= cy - 3.6 ? "U" : "W");
        } else if (d <= 6.3 && y > cy + 2) {
          // Dark tired under-eye ridge
          setPx(x, y, "D");
        }
      }
    }
  }

  // Cream muzzle + pink nose + unsettling wide cat grin
  fillEllipse(24, 27, 8.2, 4.6, "C", null);
  for (let x = 22; x <= 26; x++) setPx(x, 25, "P");
  for (let x = 23; x <= 25; x++) setPx(x, 26, "P");
  setPx(24, 27, "K");
  // Wide calm uncanny smile
  const mouthPts = [
    [17, 28], [18, 29], [19, 29], [20, 29], [21, 29], [22, 28], [23, 28],
    [24, 28], [25, 28], [26, 28], [27, 29], [28, 29], [29, 29], [30, 29], [31, 28]
  ];
  for (const [mx, my] of mouthPts) setPx(mx, my, "K");

  // Whiskers
  for (let x = 3; x <= 8; x++) {
    setPx(x, 24, "K");
    setPx(x, 27, "K");
  }
  for (let x = 39; x <= 44; x++) {
    setPx(x, 24, "K");
    setPx(x, 27, "K");
  }

  // Two chunky crawling paws gripping OVER the bottom taskbar edge (y=36..47)
  function drawGrippingPaw(baseX) {
    // Paw pad silhouette
    fillEllipse(baseX, 41, 6.2, 4.8, "O", "K");
    fillEllipse(baseX, 42, 4.5, 3.0, "C", null);
    // Highlight knuckle
    for (let dx = -3; dx <= 3; dx++) setPx(baseX + dx, 38, "L");
    // Four gripping fingers with sharp dark pixel claws reaching y=47
    for (const dx of [-4, -1, 2, 4]) {
      setPx(baseX + dx, 43, "C");
      setPx(baseX + dx, 44, "K");
      setPx(baseX + dx, 45, "K");
      setPx(baseX + dx, 46, "R");
      setPx(baseX + dx, 47, "K");
    }
  }
  drawGrippingPaw(10);
  drawGrippingPaw(38);

  const c = document.createElement("canvas");
  c.width = N * SCALE;
  c.height = N * SCALE;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const ch = grid[y][x];
      if (ch === "." || !PAL[ch]) continue;
      ctx.fillStyle = PAL[ch];
      ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
    }
  }
  return c.toDataURL("image/png").replace(/^data:image\\/png;base64,/, "");
})()`;

const FINAL_WORD_PARAS = [
  "2007年8月19日 二手电脑异常记录（求助）",
  "昨晚在赛博B209花650买了台二手主机，23:30蓝屏到99%我强拔了插头。",
  "今早开机桌面多出23:31截图，老陈OO已把我拉黑；我已把音箱静音也没碰回收站。",
  "我两个人住在大学城租的单间里，屋里没插摄像头，不知道它怎么知道我叫林舒。",
  "别再改了，你数错了。",
  "昨晚 99% 就差最后 1%，我已经进房间一半了。",
  "门后有点热，把风扇往这边转一点。",
  "你是谁？你到底在哪？",
  "我就在右下角呀。不对，现在不只在右下角了。",
  "你刚才有没有听到回收站响了一声？",
];

const CAPTURE_2331_TIMELINE = [
  {
    t: 0.0,
    type: "meta",
    title: "capture_2331",
    width: 960,
    height: 720,
    fps: 30,
    duration: 1.0,
    assets: ["assets/images/bg_summer_xp.png", "assets/images/mascot_crawl.png"],
  },
  { t: 0.0, type: "desktop_profile", profile: "ep01", recycleFull: true },
  { t: 0.0, type: "wallpaper_set", src: "assets/images/bg_summer_xp.png" },
  { t: 0.0, type: "clock_set", time: "23:31" },
  { t: 0.0, type: "camera", zoom: 1.0, cx: 480, cy: 360, dur: 0.0, ease: "instant" },
  {
    t: 0.0,
    type: "bsod_set",
    visible: true,
    mode: "ep02_2331",
    progress: 99,
    showMascot: false,
  },
  {
    t: 0.0,
    type: "mascot_state",
    state: "stare",
    src: "assets/images/mascot_crawl.png",
    scale: 2.35,
    offsetX: 0,
    offsetY: -7,
    lookMode: "viewer",
    pupilScale: 1.12,
  },
  {
    t: 0.0,
    type: "mascot_bubble",
    visible: true,
    text: "拔得真快呀，明天开机接着写。",
    urgent: true,
    giant: true,
  },
  { t: 1.0, type: "end" },
];

const CAPTURE_2151_TIMELINE = [
  {
    t: 0.0,
    type: "meta",
    title: "capture_2151",
    width: 960,
    height: 720,
    fps: 30,
    duration: 1.0,
    assets: ["assets/images/bg_summer_xp.png", "assets/images/mascot_crawl.png"],
  },
  { t: 0.0, type: "desktop_profile", profile: "ep02", recycleFull: true },
  { t: 0.0, type: "desktop_add_icon", id: "help_doc", col: 1, row: 6, label: "求助记录_0819_两个人.doc", kind: "word" },
  { t: 0.0, type: "wallpaper_set", src: "assets/images/bg_summer_xp.png" },
  { t: 0.0, type: "clock_set", time: "21:51" },
  { t: 0.0, type: "tray_mute", muted: true, bannerVisible: false },
  { t: 0.0, type: "camera", zoom: 1.0, cx: 480, cy: 360, dur: 0.0, ease: "instant" },
  {
    t: 0.0,
    type: "win_open",
    id: "oo_xiaowanzi",
    app: "oo_chat",
    title: "与 小丸子 (离线) 聊天中 - OO2008",
    peerName: "小丸子",
    peerId: "372910482",
    peerSig: "签名：买车票去学校啦 晚上不上网有事发短信",
    peerAvatar: "🍒",
    peerOffline: true,
    peerFig: "👧🧳",
    peerShow: "当前离线",
    x: 204,
    y: 80,
    w: 552,
    h: 506,
  },
  { t: 0.0, type: "win_minimize", id: "oo_xiaowanzi" },
  {
    t: 0.0,
    type: "win_open",
    id: "word_editor",
    app: "word_editor",
    title: "求助记录_0819_两个人.doc - Macrosoft Word",
    x: 108,
    y: 24,
    w: 520,
    h: 564,
  },
  {
    t: 0.0,
    type: "word_doc_init",
    paragraphs: FINAL_WORD_PARAS,
    caret1: { visible: true, p: 7, col: 10 },
    caret2: { visible: true, p: 9, col: 16 },
  },
  {
    t: 0.0,
    type: "recycle_set_files",
    files: [
      {
        id: "file_05_2151",
        name: "05_2151_此刻桌面.jpg",
        origin: "C:\\Z_CACHE\\live_capture\\",
        deletedAt: "2007-08-19 21:51",
        size: "486 KB",
        future: true,
      },
      {
        id: "file_04",
        name: "04_2007_孙磊.jpg",
        origin: "C:\\Documents and Settings\\User04\\桌面",
        deletedAt: "2007-04-11 23:29",
        size: "171 KB",
        future: false,
      },
      {
        id: "file_03",
        name: "03_2006_刘梅.jpg",
        origin: "C:\\Documents and Settings\\User03\\桌面",
        deletedAt: "2006-09-02 23:30",
        size: "154 KB",
        future: false,
      },
      {
        id: "file_01",
        name: "01_2004_陈浩_照片.jpg",
        origin: "C:\\Documents and Settings\\User01\\桌面",
        deletedAt: "2004-11-09 23:29",
        size: "148 KB",
        future: false,
      },
    ],
  },
  {
    t: 0.0,
    type: "win_open",
    id: "recycle_bin",
    app: "recycle_bin",
    title: "回收站",
    x: 236,
    y: 78,
    w: 704,
    h: 416,
  },
  { t: 0.0, type: "recycle_select", fileId: "file_05_2151" },
  { t: 0.0, type: "cursor_move", x: 588, y: 199, dur: 0.0, ease: "instant" },
  {
    t: 0.0,
    type: "mascot_state",
    state: "stare",
    src: "assets/images/mascot_crawl.png",
    scale: 4.65,
    offsetX: 0,
    offsetY: -10,
    lookMode: "viewer",
    pupilScale: 1.18,
  },
  { t: 1.0, type: "end" },
];

async function captureStudioFrame(cdp, sessionId, port, timelineRelUrl, overlayStamp) {
  let resolveLoad;
  const loadPromise = new Promise((r) => { resolveLoad = r; });
  cdp.setLoadHandler(resolveLoad);

  await cdp.send(
    "Page.navigate",
    { url: `http://127.0.0.1:${port}/studio/index.html?render=1&timeline=${encodeURIComponent(timelineRelUrl)}` },
    sessionId
  );
  await loadPromise;

  await cdp.send(
    "Runtime.evaluate",
    { expression: "window.__isReady", awaitPromise: true, returnByValue: true },
    sessionId
  );

  // Raise mascot above BSOD only for 23:31 capture so crawling cat sits cleanly over frozen 23:31 BSOD
  await cdp.send(
    "Runtime.evaluate",
    {
      expression: `(async () => {
        window.__seekTo(0.2);
        await window.__waitImages();
        const ml = document.getElementById("mascot-layer");
        const bsod = document.getElementById("bsod-layer");
        if (bsod && !bsod.classList.contains("hidden") && ml) {
          ml.style.zIndex = "205";
        }
      })()`,
      awaitPromise: true,
      returnByValue: false,
    },
    sessionId
  );

  const { data } = await cdp.send(
    "Page.captureScreenshot",
    { format: "png", clip: { x: 0, y: 0, width: 960, height: 720, scale: 1 } },
    sessionId
  );

  // Post-process on canvas inside Chrome for authentic subtle CRT capture vignette & optional timestamp stamp
  const postExpr = `(async () => {
    const img = new Image();
    img.src = "data:image/png;base64,${data}";
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
    const c = document.createElement("canvas");
    c.width = 960;
    c.height = 720;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0);

    // Subtle CRT scanline & cool-dark vignette
    ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
    for (let y = 0; y < 720; y += 3) {
      ctx.fillRect(0, y, 960, 1);
    }
    const grad = ctx.createRadialGradient(480, 360, 260, 480, 360, 620);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(4,8,18,0.28)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 720);

    const stamp = ${JSON.stringify(overlayStamp || "")};
    if (stamp) {
      ctx.font = "bold 13px Menlo, Monaco, monospace";
      const boxW = Math.ceil(ctx.measureText(stamp).width) + 22;
      ctx.fillStyle = "rgba(12, 16, 28, 0.82)";
      ctx.fillRect(16, 14, boxW, 26);
      ctx.strokeStyle = "rgba(255, 112, 92, 0.88)";
      ctx.strokeRect(16, 14, boxW, 26);
      ctx.fillStyle = "#FF8D75";
      ctx.fillText(stamp, 27, 32);
    }
    return c.toDataURL("image/png").replace(/^data:image\\/png;base64,/, "");
  })()`;

  const postRes = await cdp.send(
    "Runtime.evaluate",
    { expression: postExpr, awaitPromise: true, returnByValue: true },
    sessionId
  );
  if (postRes.exceptionDetails) {
    throw new Error(JSON.stringify(postRes.exceptionDetails));
  }
  return Buffer.from(postRes.result.value, "base64");
}

async function main() {
  const chromeDir = path.join(tmpDir, `chrome-ep02-assets-${process.pid}`);
  fs.mkdirSync(chromeDir, { recursive: true });

  const cap2331Path = path.join(tmpDir, `capture_2331_${process.pid}.json`);
  const cap2151Path = path.join(tmpDir, `capture_2151_${process.pid}.json`);
  fs.writeFileSync(cap2331Path, JSON.stringify(CAPTURE_2331_TIMELINE, null, 2));
  fs.writeFileSync(cap2151Path, JSON.stringify(CAPTURE_2151_TIMELINE, null, 2));

  const server = createStaticServer(projectRoot);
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
    let currentLoadHandler = null;
    const cdp = await createCdp(wsUrl, (msg) => {
      if (msg.method === "Page.loadEventFired" && currentLoadHandler) {
        const fn = currentLoadHandler;
        currentLoadHandler = null;
        fn();
      }
    });
    cdp.setLoadHandler = (fn) => { currentLoadHandler = fn; };

    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    await cdp.send("Page.enable", {}, sessionId);
    await cdp.send("Runtime.enable", {}, sessionId);
    await cdp.send(
      "Emulation.setDeviceMetricsOverride",
      { width: 960, height: 720, deviceScaleFactor: 1, mobile: false },
      sessionId
    );

    // 1. Generate mascot_crawl.png (288x288 RGBA)
    const crawlRes = await cdp.send(
      "Runtime.evaluate",
      { expression: DRAW_MASCOT_CRAWL_SCRIPT, returnByValue: true },
      sessionId
    );
    if (crawlRes.exceptionDetails) {
      throw new Error(JSON.stringify(crawlRes.exceptionDetails));
    }
    fs.writeFileSync(path.join(imgDir, "mascot_crawl.png"), Buffer.from(crawlRes.result.value, "base64"));
    console.log("Generated mascot_crawl.png (288x288 RGBA)");

    // 2. Capture ep02_shot_2331.png (960x720)
    const shot2331Buf = await captureStudioFrame(
      cdp,
      sessionId,
      port,
      `../.tmp/${path.basename(cap2331Path)}`,
      "AUTO_CAPTURE  2007-08-18 23:31:02  [POWER_LOSS]"
    );
    fs.writeFileSync(path.join(imgDir, "ep02_shot_2331.png"), shot2331Buf);
    console.log("Generated ep02_shot_2331.png (960x720)");

    // 3. Capture ep02_shot_2151_future.png (960x720)
    const shot2151Buf = await captureStudioFrame(
      cdp,
      sessionId,
      port,
      `../.tmp/${path.basename(cap2151Path)}`,
      ""
    );
    fs.writeFileSync(path.join(imgDir, "ep02_shot_2151_future.png"), shot2151Buf);
    console.log("Generated ep02_shot_2151_future.png (960x720)");

    cdp.close();
  } finally {
    const exited = new Promise((res) => chrome.once("exit", res));
    chrome.kill("SIGTERM");
    await Promise.race([exited, new Promise((res) => setTimeout(res, 2000))]);
    server.close();
    for (const p of [chromeDir, cap2331Path, cap2151Path]) {
      try { fs.rmSync(p, { recursive: true, force: true }); } catch {}
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
