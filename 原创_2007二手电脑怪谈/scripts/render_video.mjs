import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const chromeBin = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const defaultAudio = path.join(projectRoot, "assets", "audio", "ep01_audio.wav");
const defaultOutput = path.join(projectRoot, "output", "ep01_final.mp4");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

function parseArgs(argv) {
  const opts = {
    episode: "ep01",
    timeline: "",
    audio: "",
    output: "",
    fps: 0,
    maxFrames: 0,
    quality: 92,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--episode" && argv[i + 1]) opts.episode = argv[++i];
    else if (k === "--timeline" && argv[i + 1]) opts.timeline = argv[++i];
    else if (k === "--audio" && argv[i + 1]) opts.audio = path.resolve(argv[++i]);
    else if (k === "--output" && argv[i + 1]) opts.output = path.resolve(argv[++i]);
    else if (k === "--fps" && argv[i + 1]) opts.fps = Number(argv[++i]);
    else if (k === "--max-frames" && argv[i + 1]) opts.maxFrames = Number(argv[++i]);
    else if (k === "--quality" && argv[i + 1]) opts.quality = Number(argv[++i]);
  }
  if (!opts.timeline) {
    opts.timeline = opts.episode === "ep02" ? "../story/ep02_timeline.json" : "../story/ep01_timeline.json";
  }
  if (!opts.audio) {
    opts.audio = opts.episode === "ep02"
      ? path.join(projectRoot, "assets", "audio", "ep02_audio.wav")
      : defaultAudio;
  }
  if (!opts.output) {
    opts.output = opts.episode === "ep02"
      ? path.join(projectRoot, "output", "ep02_final.mp4")
      : defaultOutput;
  }
  return opts;
}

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
    const timer = setTimeout(() => reject(new Error("Chrome CDP timeout: " + buf)), 20000);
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
  const opts = parseArgs(process.argv);
  if (!fs.existsSync(opts.audio)) {
    throw new Error(`音轨文件不存在: ${opts.audio}`);
  }
  fs.mkdirSync(path.dirname(opts.output), { recursive: true });

  const chromeDir = path.join(projectRoot, ".tmp", `chrome-render-${process.pid}`);
  fs.mkdirSync(chromeDir, { recursive: true });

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

  let ffmpeg = null;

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
      { url: `http://127.0.0.1:${port}/studio/index.html?render=1&timeline=${encodeURIComponent(opts.timeline)}` },
      sessionId
    );
    await loadPromise;

    await cdp.send(
      "Runtime.evaluate",
      { expression: "window.__isReady", awaitPromise: true, returnByValue: true },
      sessionId
    );

    const metaEval = await cdp.send(
      "Runtime.evaluate",
      { expression: "window.__getTimelineMeta()", returnByValue: true },
      sessionId
    );
    const meta = metaEval.result.value;
    const fps = opts.fps > 0 ? opts.fps : Number(meta.fps || 30);
    const width = Number(meta.width || 960);
    const height = Number(meta.height || 720);
    const duration = Number(meta.duration || 245.0);
    const totalFrames = opts.maxFrames > 0 ? opts.maxFrames : Math.round(duration * fps);

    console.log(`开始渲染: ${width}x${height} @ ${fps}fps, 共 ${totalFrames} 帧 (${duration.toFixed(2)}s)`);

    const ffmpegArgs = [
      "-y",
      "-loglevel", "warning",
      "-f", "image2pipe",
      "-vcodec", "mjpeg",
      "-framerate", String(fps),
      "-i", "pipe:0",
      "-i", opts.audio,
      "-map", "0:v:0",
      "-map", "1:a:0",
      "-c:v", "libx264",
      "-preset", "medium",
      "-crf", "18",
      "-vf", "scale=in_range=full:out_range=tv,format=yuv420p,setsar=1",
      "-pix_fmt", "yuv420p",
      "-color_range", "tv",
      "-aspect", "4:3",
      "-r", String(fps),
      "-c:a", "aac",
      "-b:a", "128k",
      "-ar", "44100",
      "-ac", "2",
      "-movflags", "+faststart",
      "-shortest",
      opts.output,
    ];

    ffmpeg = spawn("ffmpeg", ffmpegArgs, { stdio: ["pipe", "inherit", "pipe"] });
    let ffmpegErr = "";
    ffmpeg.stderr.on("data", (d) => { ffmpegErr += d.toString("utf8"); });
    const ffmpegDone = new Promise((resolve, reject) => {
      ffmpeg.on("error", reject);
      ffmpeg.on("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`ffmpeg exited with code ${code}: ${ffmpegErr}`));
      });
    });

    const startTime = Date.now();
    for (let f = 0; f < totalFrames; f++) {
      const t = f / fps;
      await cdp.send(
        "Runtime.evaluate",
        {
          expression: `(async () => { window.__seekTo(${t.toFixed(6)}); await window.__waitImages(); })()`,
          awaitPromise: true,
          returnByValue: false,
        },
        sessionId
      );

      const { data } = await cdp.send(
        "Page.captureScreenshot",
        {
          format: "jpeg",
          quality: opts.quality,
          clip: { x: 0, y: 0, width, height, scale: 1 },
        },
        sessionId
      );

      const jpgBuf = Buffer.from(data, "base64");
      if (!ffmpeg.stdin.write(jpgBuf)) {
        await once(ffmpeg.stdin, "drain");
      }

      if ((f + 1) % 450 === 0 || f + 1 === totalFrames) {
        const elapsedSec = (Date.now() - startTime) / 1000;
        const rate = (f + 1) / Math.max(0.01, elapsedSec);
        const remSec = (totalFrames - f - 1) / Math.max(0.01, rate);
        console.log(
          `进度: ${f + 1}/${totalFrames} (${(((f + 1) / totalFrames) * 100).toFixed(1)}%) | ` +
          `${rate.toFixed(1)} fps | 已用 ${elapsedSec.toFixed(1)}s | 预计剩余 ${remSec.toFixed(1)}s`
        );
      }
    }

    ffmpeg.stdin.end();
    await ffmpegDone;
    cdp.close();

    if (consoleErrors.length || exceptions.length) {
      throw new Error(`渲染期间检测到控制台异常: errors=${consoleErrors.length}, exceptions=${exceptions.length}`);
    }

    const totalSec = (Date.now() - startTime) / 1000;
    const sizeMB = (fs.statSync(opts.output).size / (1024 * 1024)).toFixed(2);
    console.log(`成片导出成功: ${opts.output} (${sizeMB} MB, 耗时 ${totalSec.toFixed(1)}s)`);
  } finally {
    if (ffmpeg && !ffmpeg.killed && ffmpeg.exitCode === null) {
      try { ffmpeg.stdin.end(); } catch {}
    }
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
