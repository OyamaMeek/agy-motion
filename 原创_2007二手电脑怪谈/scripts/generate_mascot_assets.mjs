import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const imgDir = path.join(projectRoot, "assets", "images");
const chromeBin = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

fs.mkdirSync(imgDir, { recursive: true });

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

const BROWSER_DRAW_SCRIPT = `(() => {
  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    return { c, ctx };
  }

  // Pixel grid helper (32x32 logical pixels scaled 4x -> 128x128 crisp RGBA PNG)
  function drawPixelGrid(grid, palette, scale = 4) {
    const h = grid.length;
    const w = grid[0].length;
    const { c, ctx } = makeCanvas(w * scale, h * scale);
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === "." || !palette[ch]) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    return c.toDataURL("image/png").replace(/^data:image\\/png;base64,/, "");
  }

  const PAL = {
    "K": "#2B180A", // dark pixel outline
    "O": "#F59322", // main orange fur
    "L": "#FFB84D", // highlight orange-gold fur
    "D": "#C96A10", // deep orange stripe/mane
    "C": "#FFF2D6", // cream muzzle / belly / inner ear
    "P": "#E87A90", // pink nose / inner ear
    "W": "#FFFFFF", // eye sclera white
    "S": "rgba(0,0,0,0.24)", // drop shadow on taskbar
    "B": "#4A2A10"  // closed eye line / whisker dark
  };

  // 1) mascot_sleep.png: 32x32 curled-up 2005 Rising-lion/orange-cat sleeping desktop assistant
  const SLEEP_GRID = [
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    ".......KKK..........KKK.........",
    "......KOOOK........KOOOK........",
    ".....KOPOPOKKKKKKKKOPOPOK.......",
    ".....KOOOOOOOOOOOOOOOOOOK.......",
    "....KOOODDOOOOOOOODDOOOOOK......",
    "....KOLLLLOOOOOOOOOOLLLLOK......",
    "...KOOOOLLLLOOOOOOLLLLOOOOK.....",
    "...KOOOOOOOOOOOOOOOOOOOOOOK.....",
    "...KOOOBBBBOOOOOOOOBBBBOOOK.....",
    "...KOOCCCCCCOOOOOOCCCCCCCOK.....",
    "...KOCCCCCCCCCPPPCCCCCCCCOK.....",
    "..KKOOCCCCCCCCCCCCCCCCCCOOOKK...",
    ".KDDDOOOCCCCCCCCCCCCCCOOODDDDK..",
    ".KDOOOOOOCCCCCCCCCCCCOOOOOODDK..",
    "KDOOOOOOOOOCCCCCCCCOOOOOOOOODDK.",
    "KDOODDDOOOOOOOOOOOOOOOODDDDOODK.",
    "KDOOOOOOOOOOOOOOOOOOOOOOOOOOODK.",
    "KDOOOLLLLOOOOOOOOOOOOLLLLOOOODKK",
    ".KDOOLLLLLLOOOOOOOOLLLLLLOOODKOO",
    ".KKOOOOOOOOOOOOOOOOOOOOOOOOOKKDO",
    "..KKKCCCCCOOOOOOOOOOCCCCCKKK.KK.",
    "...SSSSSSSSSSSSSSSSSSSSSSSSSS...",
    "....SSSSSSSSSSSSSSSSSSSSSSSS....",
    "................................",
    "................................",
    "................................"
  ];

  // 2) mascot_stare.png: 32x32 alert upright orange cat/lion-cub with large round white scleras
  // Left eye center at logical (10.5, 14.5) -> px (42, 58) in 128x128
  // Right eye center at logical (21.5, 14.5) -> px (86, 58) in 128x128
  const STARE_GRID = [
    "................................",
    "................................",
    ".....KKKK............KKKK.......",
    "....KOOOOK..........KOOOOK......",
    "...KOPPPPOKKKKKKKKKKOPPPPOK.....",
    "...KOOOOOOODDDDDDDDOOOOOOOK.....",
    "..KOOLLLLOOOOOOOOOOOOLLLLook....".replace("ook", "OOK...."),
    "..KOLLLLLLOOOOOOOOOOLLLLLLOK....",
    ".KDOOOOOOOOOOOOOOOOOOOOOOOODK...",
    ".KDOOOOKKKKKOOOOOOKKKKKOOOODK...",
    "KDOOOOKWWWWWKOOOOKWWWWWKOOOODK..",
    "KDOOOKWWWWWWWKOOOKWWWWWWWKOOODK.",
    "KDOOOKWWWWWWWKOOOKWWWWWWWKOOODK.",
    "KDOOOKWWWWWWWKOOOKWWWWWWWKOOODK.",
    "KDOOOOKWWWWWKOOOOOKWWWWWKOOOODK.",
    ".KDOOOOKKKKKOOOOOOOKKKKKOOOODK..",
    ".KDOOOOOOOOCCCCCCCCOOOOOOOOODK..",
    "..KDOOOOOOCCCCCCCCCCOOOOOOODK...",
    "..KKOOOOOOCCCCPPPCCCCOOOOOOKK...",
    "...KKDDDOOCCCCCKCCCCCOODDDKK....",
    "....KDOOOOOCCCCCCCCCOOOOODK.....",
    "....KDOOOOOOOCCCCCOOOOOOODK.....",
    "...KDOOOLLLLOOOOOOOLLLLOOODK....",
    "...KDOOOLLLLOOOOOOOLLLLOOODK..KK",
    "...KDOOOOOOOOOOOOOOOOOOOOODK.KOK",
    "...KDOOOCCCCOOOOOOOCCCOOOODKKOOK",
    "....KKKCCCCCKKKKKKKCCCCCKKKKKKK.",
    "....SSSSSSSSSSSSSSSSSSSSSSSS....",
    ".....SSSSSSSSSSSSSSSSSSSSSS.....",
    "................................",
    "................................",
    "................................"
  ];

  return {
    mascot_sleep: drawPixelGrid(SLEEP_GRID, PAL, 4),
    mascot_stare: drawPixelGrid(STARE_GRID, PAL, 4)
  };
})()`;

async function main() {
  const chromeDir = path.join(projectRoot, ".tmp", `chrome-mascot-${process.pid}`);
  fs.mkdirSync(chromeDir, { recursive: true });

  const chrome = spawn(
    chromeBin,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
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
    await cdp.send("Runtime.enable", {}, sessionId);

    const res = await cdp.send(
      "Runtime.evaluate",
      { expression: BROWSER_DRAW_SCRIPT, returnByValue: true },
      sessionId
    );
    if (res.exceptionDetails) {
      throw new Error(JSON.stringify(res.exceptionDetails));
    }
    const { mascot_sleep, mascot_stare } = res.result.value;
    fs.writeFileSync(path.join(imgDir, "mascot_sleep.png"), Buffer.from(mascot_sleep, "base64"));
    fs.writeFileSync(path.join(imgDir, "mascot_stare.png"), Buffer.from(mascot_stare, "base64"));
    console.log("Generated mascot_sleep.png and mascot_stare.png (128x128 RGBA).");
    cdp.close();
  } finally {
    const exited = new Promise((res) => chrome.once("exit", res));
    chrome.kill("SIGTERM");
    await Promise.race([exited, new Promise((res) => setTimeout(res, 2000))]);
    try {
      fs.rmSync(chromeDir, { recursive: true, force: true });
    } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
