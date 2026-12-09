(function () {
  const STAGE_W = 960;
  const STAGE_H = 720;

  let timeline = [];
  let meta = { duration: 244.0, fps: 30, width: 960, height: 720, clock: "16:42", wallpaper: "assets/images/bg_bliss.png" };

  const elStage = document.getElementById("stage");
  const elRig = document.getElementById("camera-rig");
  const elWallpaper = document.getElementById("wallpaper-img");
  const elDesktopTint = document.getElementById("desktop-tint");
  const elIcons = document.getElementById("desktop-icons");
  const elWindows = document.getElementById("windows-layer");
  const elPopups = document.getElementById("popups-layer");
  const elTaskbarTasks = document.getElementById("taskbar-tasks");
  const elClock = document.getElementById("tray-clock");
  const elCursor = document.getElementById("xp-cursor");
  const elClickRing = document.getElementById("cursor-click-ring");
  const elBlackout = document.getElementById("blackout-layer");

  const elScrubber = document.getElementById("scrubber");
  const elReadout = document.getElementById("time-readout");
  const btnPlay = document.getElementById("btn-play");
  const btnPause = document.getElementById("btn-pause");

  const params = new URLSearchParams(window.location.search);
  if (params.get("render") === "1") {
    document.body.classList.add("render-mode");
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function applyEasing(u, mode) {
    const x = clamp(u, 0, 1);
    if (mode === "cut") return x >= 1 ? 1 : 0;
    if (mode === "easeOut") return 1 - Math.pow(1 - x, 3);
    if (mode === "easeIn") return x * x * x;
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec - m * 60;
    return String(m).padStart(2, "0") + ":" + s.toFixed(2).padStart(5, "0");
  }

  function computeStormSchedule(ev) {
    const count = ev.count || 40;
    const dur = ev.duration || 12.0;
    const curve = ev.curve || 2.4;
    const rng = mulberry32(ev.seed || 20080247);
    const titles = ev.titles || ["Macrosoft Windows"];
    const messages = ev.messages || ["错误 0x00000247"];
    const items = [];
    for (let i = 0; i < count; i++) {
      const frac = count > 1 ? i / (count - 1) : 1;
      const spawnT = ev.t + dur * (1.0 - Math.pow(1.0 - frac, curve));
      let x, y;
      if (i < 10) {
        x = Math.round(130 + i * 32 + (rng() - 0.5) * 22);
        y = Math.round(52 + i * 26 + (rng() - 0.5) * 16);
      } else {
        x = Math.round(12 + rng() * (STAGE_W - 356));
        y = Math.round(14 + rng() * (STAGE_H - 220));
      }
      items.push({
        t: spawnT,
        id: `storm_${ev.t}_${i}`,
        title: titles[Math.floor(rng() * titles.length)],
        message: messages[Math.floor(rng() * messages.length)],
        icon: rng() < 0.88 ? "error" : "warning",
        x,
        y
      });
    }
    return items;
  }

  let precomputedStorms = new Map();

  function evaluateState(tSec) {
    const t = clamp(tSec, 0, meta.duration || 244.0);
    let wallpaper = meta.wallpaper || "assets/images/bg_bliss.png";
    let clockText = meta.clock || "16:42";
    let blackout = false;

    let cam = { scale: 1.0, x: 0.5, y: 0.5 };
    let cursor = { x: 480, y: 360 };
    let clickPulse = null;

    const windows = new Map();
    const winOrder = [];
    let zCounter = 10;
    let focusedWinId = null;

    const popups = [];
    let popupZ = 100;

    let textSelectTarget = null;
    let textSelectChars = 0;
    const ieHighlights = {};
    const corruptTargets = {};

    function bringToFront(id) {
      const w = windows.get(id);
      if (!w) return;
      zCounter += 2;
      w.z = zCounter;
      focusedWinId = id;
    }

    for (let i = 0; i < timeline.length; i++) {
      const ev = timeline[i];
      if (ev.t > t) break;

      switch (ev.type) {
        case "meta": {
          if (ev.wallpaper) wallpaper = ev.wallpaper;
          if (ev.clock) clockText = ev.clock;
          break;
        }
        case "wallpaper_set": {
          if (ev.image) wallpaper = ev.image;
          break;
        }
        case "clock_set": {
          clockText = ev.text || clockText;
          break;
        }
        case "blackout": {
          blackout = !!ev.active;
          break;
        }
        case "camera": {
          const dur = ev.duration || 0;
          if (dur <= 0 || t >= ev.t + dur) {
            cam = { scale: ev.scale, x: ev.x, y: ev.y };
          } else {
            const p = applyEasing((t - ev.t) / dur, ev.easing || "easeInOut");
            cam = {
              scale: cam.scale + (ev.scale - cam.scale) * p,
              x: cam.x + (ev.x - cam.x) * p,
              y: cam.y + (ev.y - cam.y) * p
            };
          }
          break;
        }
        case "cursor_move": {
          const dur = ev.duration || 0;
          const sx = cursor.x;
          const sy = cursor.y;
          const ex = ev.x;
          const ey = ev.y;
          if (dur <= 0 || t >= ev.t + dur) {
            cursor = { x: ex, y: ey };
          } else {
            const u = applyEasing((t - ev.t) / dur, "easeInOut");
            const mx = (sx + ex) * 0.5 + (ev.curve || 0);
            const my = (sy + ey) * 0.5 - Math.abs(ev.curve || 0) * 0.4;
            const omt = 1 - u;
            cursor = {
              x: omt * omt * sx + 2 * omt * u * mx + u * u * ex,
              y: omt * omt * sy + 2 * omt * u * my + u * u * ey
            };
          }
          break;
        }
        case "cursor_click": {
          if (typeof ev.x === "number" && typeof ev.y === "number") {
            cursor = { x: ev.x, y: ev.y };
          }
          const age = t - ev.t;
          if (age >= 0 && age <= 0.28) {
            clickPulse = { x: cursor.x, y: cursor.y, progress: age / 0.28 };
          }
          break;
        }
        case "win_open": {
          const props = Object.assign({}, ev.props || {});
          const win = {
            id: ev.id,
            app: ev.app,
            title: ev.title || "",
            x: ev.x,
            y: ev.y,
            w: ev.w,
            h: ev.h,
            z: ++zCounter,
            props,
            shakeX: 0,
            shakeY: 0,
            messages: Array.isArray(props.initial_msgs) ? props.initial_msgs.slice() : [],
            ime: { text: "", pinyin: "", candidates: [], sel: 1 },
            ieUrl: props.url || "",
            iePage: props.page || "tieba_post",
            ieScrollY: 0,
            ieLoading: false,
            cmdLines: Array.isArray(props.header) ? props.header.slice() : []
          };
          windows.set(ev.id, win);
          if (!winOrder.includes(ev.id)) winOrder.push(ev.id);
          bringToFront(ev.id);
          break;
        }
        case "win_focus": {
          bringToFront(ev.id);
          break;
        }
        case "win_close": {
          windows.delete(ev.id);
          const idx = winOrder.indexOf(ev.id);
          if (idx >= 0) winOrder.splice(idx, 1);
          if (focusedWinId === ev.id) {
            let bestId = null;
            let bestZ = -1;
            windows.forEach((w, wid) => {
              if (w.z > bestZ) {
                bestZ = w.z;
                bestId = wid;
              }
            });
            focusedWinId = bestId;
          }
          break;
        }
        case "win_move": {
          const w = windows.get(ev.id);
          if (w) {
            const dur = ev.duration || 0;
            if (dur <= 0 || t >= ev.t + dur) {
              w.x = ev.x;
              w.y = ev.y;
            } else {
              const p = applyEasing((t - ev.t) / dur, "easeInOut");
              w.x = w.x + (ev.x - w.x) * p;
              w.y = w.y + (ev.y - w.y) * p;
            }
          }
          break;
        }
        case "win_shake": {
          const w = windows.get(ev.id);
          const dur = ev.duration || 0.5;
          if (w && t >= ev.t && t <= ev.t + dur) {
            const dt = t - ev.t;
            const env = 1 - dt / dur;
            w.shakeX = Math.sin(dt * 82) * 11 * env;
            w.shakeY = Math.cos(dt * 68) * 7 * env;
          }
          break;
        }
        case "oo_status": {
          const w = windows.get(ev.win_id);
          if (w) {
            if (typeof ev.online === "boolean") w.props.online = ev.online;
            if (typeof ev.avatar_gray === "boolean") w.props.avatar_gray = ev.avatar_gray;
            if (typeof ev.status_text === "string") w.props.status_text = ev.status_text;
          }
          break;
        }
        case "oo_msg": {
          const w = windows.get(ev.win_id);
          if (w) {
            w.messages.push({
              sender: ev.sender,
              sender_type: ev.sender_type || "peer",
              time: ev.time || "",
              text: ev.text || "",
              link: ev.link || null,
              image: ev.image || null,
              image_label: ev.image_label || ""
            });
          }
          break;
        }
        case "ime_type": {
          const w = windows.get(ev.win_id);
          if (w && Array.isArray(ev.steps)) {
            let text = w.ime.text || "";
            let pinyin = "";
            let candidates = [];
            let sel = 1;
            for (let s = 0; s < ev.steps.length; s++) {
              const st = ev.steps[s];
              const stepT = ev.t + (st.dt || 0);
              if (stepT > t) break;
              if (st.action === "pinyin") {
                const nextStep = ev.steps[s + 1];
                const nextT = nextStep ? ev.t + (nextStep.dt || 0) : stepT + 0.5;
                const raw = st.raw || "";
                const span = Math.max(0.18, Math.min(0.65, (nextT - stepT) * 0.78));
                const frac = clamp((t - stepT) / span, 0, 1);
                const chars = Math.max(1, Math.ceil(frac * raw.length));
                pinyin = raw.slice(0, chars);
                candidates = st.candidates || [];
                sel = st.sel || 1;
              } else if (st.action === "commit") {
                text += st.text || "";
                pinyin = "";
                candidates = [];
              } else if (st.action === "backspace") {
                const cnt = st.count || 1;
                text = text.slice(0, Math.max(0, text.length - cnt));
                pinyin = "";
                candidates = [];
              } else if (st.action === "pause") {
                pinyin = "";
                candidates = [];
              } else if (st.action === "enter") {
                const sendAs = st.send_as || { sender: "ゞ晚风゛", time: clockText };
                if (text.length > 0) {
                  w.messages.push({
                    sender: sendAs.sender || "ゞ晚风゛",
                    sender_type: "self",
                    time: sendAs.time || clockText,
                    text
                  });
                }
                text = "";
                pinyin = "";
                candidates = [];
              }
            }
            w.ime = { text, pinyin, candidates, sel };
          }
          break;
        }
        case "ie_navigate": {
          const w = windows.get(ev.win_id);
          if (w) {
            const loadDur = ev.load_duration || 0.4;
            w.ieUrl = ev.url || w.ieUrl;
            w.title = ev.title || w.title;
            w.iePage = ev.page || w.iePage;
            w.ieScrollY = 0;
            w.ieLoading = t < ev.t + loadDur;
          }
          break;
        }
        case "ie_scroll": {
          const w = windows.get(ev.win_id);
          if (w) {
            const dur = ev.duration || 0;
            const target = ev.to_y || 0;
            if (dur <= 0 || t >= ev.t + dur) {
              w.ieScrollY = target;
            } else {
              const p = applyEasing((t - ev.t) / dur, "easeInOut");
              w.ieScrollY = w.ieScrollY + (target - w.ieScrollY) * p;
            }
          }
          break;
        }
        case "ie_highlight": {
          const dur = ev.duration || 999;
          if (t >= ev.t && t <= ev.t + dur) {
            ieHighlights[ev.selector_id] = ev.mode || "pulse_red";
          }
          break;
        }
        case "text_select": {
          if (!ev.active) {
            textSelectTarget = null;
            textSelectChars = 0;
          } else {
            textSelectTarget = ev.target;
            const dur = ev.duration || 0.8;
            const p = clamp((t - ev.t) / dur, 0, 1);
            const startC = ev.start_char || 0;
            const endC = ev.end_char || 20;
            textSelectChars = startC + (endC - startC) * p;
          }
          break;
        }
        case "cmd_type": {
          const w = windows.get(ev.win_id);
          if (w) {
            const prompt = ev.prompt || "C:\\>";
            const cmdText = ev.text || "";
            const ci = ev.char_interval || 0.08;
            const elapsed = t - ev.t;
            const typedCount = clamp(Math.floor(elapsed / ci) + 1, 0, cmdText.length);
            w.cmdLines.push(prompt + cmdText.slice(0, typedCount));
          }
          break;
        }
        case "cmd_output": {
          const w = windows.get(ev.win_id);
          if (w && Array.isArray(ev.lines)) {
            for (let k = 0; k < ev.lines.length; k++) {
              const ln = ev.lines[k];
              if (ev.t + (ln.dt || 0) <= t) {
                w.cmdLines.push(ln.text || "");
              }
            }
          }
          break;
        }
        case "mojibake_corrupt": {
          const dur = ev.duration || 10.0;
          if (t >= ev.t && t <= ev.t + dur) {
            const prog = clamp((t - ev.t) / dur, 0, 1);
            const level = (ev.intensity || 0.8) * Math.pow(prog, 0.72);
            const targets = ev.targets || [];
            for (let k = 0; k < targets.length; k++) {
              const key = targets[k];
              corruptTargets[key] = Math.max(corruptTargets[key] || 0, level);
            }
          }
          break;
        }
        case "popup_spawn": {
          popups.push({
            id: ev.id,
            title: ev.title,
            message: ev.message,
            icon: ev.icon || "error",
            x: ev.x,
            y: ev.y,
            z: ++popupZ
          });
          break;
        }
        case "popup_clear": {
          popups.length = 0;
          break;
        }
        case "popup_storm": {
          const schedule = precomputedStorms.get(i);
          if (schedule) {
            for (let k = 0; k < schedule.length; k++) {
              if (schedule[k].t <= t) {
                popups.push(Object.assign({}, schedule[k], { z: ++popupZ }));
              }
            }
          }
          break;
        }
        default:
          break;
      }
    }

    return {
      t,
      wallpaper,
      clockText,
      blackout,
      cam,
      cursor,
      clickPulse,
      windows,
      winOrder,
      focusedWinId,
      popups,
      textSelectTarget,
      textSelectChars,
      ieHighlights,
      getCorrupt(key) {
        return corruptTargets[key] || 0;
      }
    };
  }

  let lastIconsHtml = "";
  let lastWindowsHtml = "";
  let lastTaskbarHtml = "";
  let lastPopupsHtml = "";

  function renderState(state) {
    const wpSrc = window.XPApps.resolveAsset(state.wallpaper);
    if (elWallpaper.getAttribute("data-src") !== wpSrc) {
      elWallpaper.setAttribute("data-src", wpSrc);
      elWallpaper.src = wpSrc;
    }

    // Subtle atmospheric darkening during cold open and final storm
    let tintAlpha = 0;
    if (state.t < 4.0) {
      tintAlpha = 0.56;
    } else if (state.t > 205.0 && !state.blackout) {
      tintAlpha = clamp((state.t - 205.0) / 35.0, 0, 1) * 0.42;
    }
    elDesktopTint.style.background = `rgba(8, 12, 20, ${tintAlpha.toFixed(3)})`;

    // Camera transform with viewport boundary clamping (zero empty black void on zoom)
    const s = Math.max(1.0, state.cam.scale);
    const tx = clamp(STAGE_W * 0.5 - state.cam.x * STAGE_W * s, STAGE_W * (1 - s), 0);
    const ty = clamp(STAGE_H * 0.5 - state.cam.y * STAGE_H * s, STAGE_H * (1 - s), 0);
    elRig.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(4)})`;

    // Desktop icons (diff-guarded)
    const nextIconsKey = `${state.getCorrupt("desktop_icons").toFixed(3)}`;
    if (nextIconsKey !== lastIconsHtml) {
      lastIconsHtml = nextIconsKey;
      window.XPApps.renderDesktopIcons(elIcons, state.getCorrupt("desktop_icons"), 47);
    }

    // Windows (diff-guarded so open images never flicker or re-decode)
    const winsSorted = Array.from(state.windows.values()).sort((a, b) => a.z - b.z);
    const nextWindowsHtml = winsSorted
      .map((w) => window.XPApps.renderWindow(w, w.id === state.focusedWinId, state))
      .join("");
    if (nextWindowsHtml !== lastWindowsHtml) {
      lastWindowsHtml = nextWindowsHtml;
      elWindows.innerHTML = nextWindowsHtml;
    }

    // Taskbar tabs
    const nextTaskbarHtml = state.winOrder
      .map((id) => {
        const w = state.windows.get(id);
        if (!w) return "";
        const active = id === state.focusedWinId;
        const dotClass =
          w.app === "ie6" ? "ie" : w.app === "cmd" ? "cmd" : w.app === "viewer" ? "viewer" : "oo";
        const label = window.XPApps.corruptText(w.title, state.getCorrupt("taskbar"), 99);
        return `<div class="task-item${active ? " active" : ""}">
          <span class="task-dot ${dotClass}"></span>
          <span style="overflow:hidden;text-overflow:ellipsis;">${window.XPApps.escapeHtml(label)}</span>
        </div>`;
      })
      .join("");
    if (nextTaskbarHtml !== lastTaskbarHtml) {
      lastTaskbarHtml = nextTaskbarHtml;
      elTaskbarTasks.innerHTML = nextTaskbarHtml;
    }

    // Taskbar clock
    elClock.textContent = state.clockText;
    const isEerieClock = state.clockText === "02:47" || state.clockText === "天黑了" || state.clockText === "广播响了";
    elClock.className = isEerieClock ? "eerie" : "";

    // Popups
    const nextPopupsHtml = state.popups.map((p) => window.XPApps.renderPopup(p)).join("");
    if (nextPopupsHtml !== lastPopupsHtml) {
      lastPopupsHtml = nextPopupsHtml;
      elPopups.innerHTML = nextPopupsHtml;
    }

    // Cursor & click ring
    elCursor.style.transform = `translate(${state.cursor.x.toFixed(1)}px, ${state.cursor.y.toFixed(1)}px)`;
    if (state.clickPulse) {
      const p = state.clickPulse.progress;
      elClickRing.style.opacity = String((1 - p) * 0.85);
      elClickRing.style.transform = `translate(${state.clickPulse.x.toFixed(1)}px, ${state.clickPulse.y.toFixed(1)}px) scale(${(0.5 + p * 1.1).toFixed(2)})`;
    } else {
      elClickRing.style.opacity = "0";
    }

    // Blackout hard cut
    elBlackout.style.opacity = state.blackout ? "1" : "0";

    if (elScrubber && elReadout) {
      elScrubber.value = state.t.toFixed(3);
      elReadout.textContent = `${formatTime(state.t)} / ${formatTime(meta.duration)}`;
    }
  }

  function seekTo(tSec) {
    const state = evaluateState(Number(tSec) || 0);
    renderState(state);
    return state.t;
  }

  async function preloadImages(events) {
    const urls = new Set();
    for (const ev of events) {
      if (ev.wallpaper) urls.add(window.XPApps.resolveAsset(ev.wallpaper));
      if (ev.image) urls.add(window.XPApps.resolveAsset(ev.image));
      if (ev.props && ev.props.image) urls.add(window.XPApps.resolveAsset(ev.props.image));
    }
    const cacheHost = document.createElement("div");
    cacheHost.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;overflow:hidden;pointer-events:none;";
    document.body.appendChild(cacheHost);
    const jobs = Array.from(urls).map(
      (url) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.decoding = "sync";
          img.onload = () => {
            cacheHost.appendChild(img);
            if (typeof img.decode === "function") {
              img.decode().then(resolve, resolve);
            } else {
              resolve();
            }
          };
          img.onerror = () => reject(new Error("Failed to load image: " + url));
          img.src = url;
        })
    );
    await Promise.all(jobs);
  }

  window.__seekTo = seekTo;
  window.__waitImages = async function () {
    const imgs = Array.from(document.querySelectorAll("#stage img"));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        if (typeof img.decode === "function") return img.decode().catch(() => {});
        return new Promise((res) => {
          img.addEventListener("load", res, { once: true });
          img.addEventListener("error", res, { once: true });
        });
      })
    );
  };
  window.__getTimelineMeta = function () {
    return Object.assign({}, meta);
  };

  window.__isReady = (async function init() {
    const resp = await fetch("../story/ep01_timeline.json");
    if (!resp.ok) throw new Error("Failed to load ep01_timeline.json: " + resp.status);
    timeline = await resp.json();
    const metaEv = timeline.find((e) => e.type === "meta");
    if (metaEv) {
      meta = Object.assign(meta, metaEv);
    }
    precomputedStorms = new Map();
    timeline.forEach((ev, idx) => {
      if (ev.type === "popup_storm") {
        precomputedStorms.set(idx, computeStormSchedule(ev));
      }
    });
    if (elScrubber) {
      elScrubber.max = String(meta.duration);
    }
    await preloadImages(timeline);
    seekTo(0);
    return true;
  })();

  // Interactive browser playback controls (disabled during ?render=1 offline frame capture)
  let playing = false;
  let playStartReal = 0;
  let playStartMedia = 0;
  let currentT = 0;

  function rafTick(now) {
    if (!playing) return;
    currentT = playStartMedia + (now - playStartReal) / 1000;
    if (currentT >= meta.duration) {
      currentT = meta.duration;
      seekTo(currentT);
      playing = false;
      return;
    }
    seekTo(currentT);
    requestAnimationFrame(rafTick);
  }

  if (btnPlay && btnPause && elScrubber) {
    btnPlay.addEventListener("click", () => {
      if (playing) return;
      playing = true;
      playStartReal = performance.now();
      playStartMedia = currentT >= meta.duration ? 0 : currentT;
      requestAnimationFrame(rafTick);
    });
    btnPause.addEventListener("click", () => {
      playing = false;
    });
    elScrubber.addEventListener("input", () => {
      playing = false;
      currentT = Number(elScrubber.value);
      seekTo(currentT);
    });
  }
})();
