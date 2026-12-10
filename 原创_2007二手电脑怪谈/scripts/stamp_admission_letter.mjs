import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const targetPng = path.join(projectRoot, "assets", "images", "admission_letter.png");
const rawBackup = path.join(projectRoot, ".tmp", "admission_letter_raw.png");
const chromeBin = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

fs.mkdirSync(path.dirname(rawBackup), { recursive: true });
if (!fs.existsSync(rawBackup)) {
  fs.copyFileSync(targetPng, rawBackup);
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
  const b64Input = fs.readFileSync(rawBackup).toString("base64");
  const chromeDir = path.join(projectRoot, ".tmp", `chrome-stamp-${process.pid}`);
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

    const expr = `(async () => {
      const img = new Image();
      img.src = "data:image/png;base64,${b64Input}";
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });

      const W = img.width;
      const H = img.height;
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);

      // Gently mask the old AI stamp at lower-right with sampled warm cream paper tone so our crisp vector seal replaces pseudo-chars cleanly
      const sample = ctx.getImageData(Math.round(W * 0.45), Math.round(H * 0.76), 1, 1).data;
      const paperRgb = \`rgb(\${sample[0]}, \${sample[1]}, \${sample[2]})\`;
      ctx.save();
      ctx.fillStyle = paperRgb;
      ctx.beginPath();
      ctx.arc(W * 0.703, H * 0.782, W * 0.122, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtitle right below "录取通知书"
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "#7D1E18";
      ctx.font = "bold 24px 'Songti SC', 'STSong', serif";
      ctx.fillText("北 江 大 学 · 二〇〇七年普通本科", W * 0.50, H * 0.402);
      ctx.restore();

      // Printed body text aligned cleanly with the 5 horizontal guide lines (45.1%, 50.0%, 54.9%, 59.8%, 64.7%)
      ctx.save();
      ctx.fillStyle = "#1E1B18";
      ctx.font = "bold 27px 'Kaiti SC', 'STKaiti', 'Songti SC', serif";
      ctx.fillText("林 舒", W * 0.255, H * 0.444);
      ctx.font = "23px 'Songti SC', 'STSong', serif";
      ctx.fillText("同学：", W * 0.365, H * 0.444);

      const lines = [
        { x: W * 0.305, y: H * 0.493, t: "经教育部及本省招生委员会批准，录取你入" },
        { x: W * 0.238, y: H * 0.542, t: "我校 计算机科学与技术 学院（四年制本科）学习。" },
        { x: W * 0.238, y: H * 0.591, t: "请凭本通知书及身份证于二〇〇七年九月一日来校" },
        { x: W * 0.238, y: H * 0.640, t: "报到注册（新生档案编号：BJ2007-08185）。" }
      ];
      for (const ln of lines) {
        ctx.fillText(ln.t, ln.x, ln.y);
      }

      // Lower-left metadata & date
      ctx.font = "19px 'Songti SC', 'STSong', serif";
      ctx.fillStyle = "#332B24";
      ctx.fillText("考生号：07370108185", W * 0.238, H * 0.745);
      ctx.fillText("北江大学招生办公室", W * 0.238, H * 0.785);
      ctx.fillText("二〇〇七年八月二日", W * 0.238, H * 0.822);
      ctx.restore();

      // Authentic circular red ink official stamp ("北江大学招生专用章")
      const cx = W * 0.695;
      const cy = H * 0.778;
      const R = W * 0.098;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.08);
      ctx.globalAlpha = 0.84;
      ctx.strokeStyle = "#C81E1E";
      ctx.fillStyle = "#C81E1E";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, R - 6, 0, Math.PI * 2);
      ctx.stroke();

      // 5-pointed star in center
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        const a2 = a1 + Math.PI / 5;
        const rOut = 21;
        const rIn = 8.5;
        if (i === 0) ctx.moveTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
        else ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
        ctx.lineTo(Math.cos(a2) * rIn, Math.sin(a2) * rIn);
      }
      ctx.closePath();
      ctx.fill();

      // Top arc characters: "北江大学普通本科招生委员会"
      const arcChars = "北江大学普通本科招生委员会".split("");
      const span = Math.PI * 1.24;
      const startAng = -Math.PI / 2 - span / 2;
      ctx.font = "bold 16px 'Songti SC', 'STSong', serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      arcChars.forEach((ch, idx) => {
        const ang = startAng + (idx / (arcChars.length - 1)) * span;
        ctx.save();
        ctx.rotate(ang + Math.PI / 2);
        ctx.fillText(ch, 0, -(R - 22));
        ctx.restore();
      });

      // Bottom horizontal label: "录取专用章"
      ctx.font = "bold 17px 'Songti SC', 'STSong', serif";
      ctx.fillText("录取专用章", 0, R * 0.50);
      ctx.restore();

      return c.toDataURL("image/png").replace(/^data:image\\/png;base64,/, "");
    })()`;

    const res = await cdp.send(
      "Runtime.evaluate",
      { expression: expr, awaitPromise: true, returnByValue: true },
      sessionId
    );
    if (res.exceptionDetails) {
      throw new Error(JSON.stringify(res.exceptionDetails));
    }
    fs.writeFileSync(targetPng, Buffer.from(res.result.value, "base64"));
    console.log("Stamped crisp Chinese typography and official seal onto admission_letter.png.");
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
