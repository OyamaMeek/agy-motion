(() => {
  const params = new URLSearchParams(window.location.search);
  if (params.get("render") === "1") {
    document.body.classList.add("render-mode");
  }

  const dom = {
    cameraRig: document.getElementById("camera-rig"),
    wallpaperImg: document.getElementById("wallpaper-img"),
    desktopIcons: document.getElementById("desktop-icons"),
    windowsLayer: document.getElementById("windows-layer"),
    imeBar: document.getElementById("ime-bar"),
    imePinyin: document.getElementById("ime-pinyin"),
    imeCands: document.getElementById("ime-cands"),
    contextMenu: document.getElementById("context-menu"),
    errorLayer: document.getElementById("error-layer"),
    mascotLayer: document.getElementById("mascot-layer"),
    mascotWrap: document.getElementById("mascot-sprite-wrap"),
    mascotImg: document.getElementById("mascot-img"),
    mascotEyes: document.getElementById("mascot-eyes"),
    pupilLeft: document.getElementById("pupil-left"),
    pupilRight: document.getElementById("pupil-right"),
    mascotZzz: document.getElementById("mascot-zzz"),
    mascotBubble: document.getElementById("mascot-bubble"),
    mascotBubbleText: document.getElementById("mascot-bubble-text"),
    taskbarTabs: document.getElementById("taskbar-tabs"),
    trayRecBanner: document.getElementById("tray-rec-banner"),
    trayRecText: document.getElementById("tray-rec-text"),
    trayRecIcon: document.getElementById("tray-rec-icon"),
    trayClock: document.getElementById("tray-clock"),
    bsodLayer: document.getElementById("bsod-layer"),
    bsodPct: document.getElementById("bsod-pct"),
    bsodMascot: document.getElementById("bsod-mascot"),
    bsodMascotImg: document.getElementById("bsod-mascot-img"),
    bsodBubbleText: document.getElementById("bsod-bubble-text"),
    hijackLine: document.getElementById("hijack-line"),
    hijackRing: document.getElementById("hijack-ring"),
    cursorLayer: document.getElementById("cursor-layer"),
    clickRipple: document.getElementById("click-ripple"),
    blackoutLayer: document.getElementById("blackout-layer"),
    btnPlay: document.getElementById("btn-play"),
    timeSlider: document.getElementById("time-slider"),
    timeLabel: document.getElementById("time-label"),
  };

  let timeline = [];
  let meta = { width: 960, height: 720, fps: 30, duration: 245.0, title: "" };
  const winDomCache = new Map();
  let lastIconsHtml = "";
  let lastTabsHtml = "";
  let lastErrorsHtml = "";

  function easeValue(p, mode) {
    const u = Math.max(0, Math.min(1, p));
    if (mode === "outCubic") {
      return 1 - Math.pow(1 - u, 3);
    }
    if (mode === "inOutQuad") {
      return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    }
    return u;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = (sec % 60).toFixed(1).padStart(4, "0");
    return `${String(m).padStart(2, "0")}:${s}`;
  }

  function computeState(tSec) {
    const t = Math.max(0, Math.min(meta.duration, Number(tSec) || 0));

    const state = {
      wallpaper: "assets/images/bg_summer_xp.png",
      clock: "23:18",
      cam: { zoom: 1.0, cx: 480, cy: 360 },
      cursor: { x: 480, y: 360, rippleScale: 0, rippleAlpha: 0 },
      hijackFx: { active: false, x1: 0, y1: 0, x2: 0, y2: 0 },
      selectedIconId: null,
      windows: [],
      activeWinId: null,
      ooMessages: [],
      ime: { visible: false, pinyin: "", cands: [], active: 1 },
      imeCommitted: "",
      ieAddress: "about:blank",
      ieLoaded: false,
      recycleSelectedId: null,
      restoredIds: new Set(),
      contextMenu: { visible: false, x: 0, y: 0, hover: "" },
      ttpPlaying: false,
      ttpTrack: "01. 仲夏夜微风 (纯音乐).mp3",
      ttpStartT: 0,
      trayRec: { visible: false, label: "正在录音 (Wave Out Mix)..." },
      wordAllSelected: false,
      mascot: {
        state: "sleep",
        scale: 1.0,
        src: "assets/images/mascot_sleep.png",
        bubbleVisible: false,
        bubbleText: "",
        bubbleUrgent: false,
      },
      errors: [],
      bsod: { visible: false, mode: "cold_open", progress: 14, showMascot: false, mascotSrc: "assets/images/mascot_stare.png", bubble: "" },
      blackout: false,
    };

    let camFrom = { zoom: 1.0, cx: 480, cy: 360 };
    let camAnim = null;

    let curPos = { x: 480, y: 360 };
    let curAnim = null;
    let lastClickT = -10;

    const winMap = new Map();
    let zCounter = 1;

    let activeImeEvent = null;

    for (let i = 0; i < timeline.length; i++) {
      const ev = timeline[i];
      if (ev.t > t + 1e-7) break;

      // Advance ongoing camera animation up to ev.t when a new camera keyframe starts
      if (ev.type === "camera") {
        if (camAnim) {
          camFrom = evalCam(camAnim, ev.t);
        }
        if (!ev.dur || ev.dur <= 0 || ev.ease === "instant") {
          camFrom = { zoom: ev.zoom, cx: ev.cx, cy: ev.cy };
          camAnim = null;
        } else {
          camAnim = {
            t0: ev.t,
            dur: ev.dur,
            ease: ev.ease || "inOutQuad",
            from: { ...camFrom },
            to: { zoom: ev.zoom, cx: ev.cx, cy: ev.cy },
          };
        }
        continue;
      }

      if (ev.type === "cursor_move") {
        if (curAnim) {
          curPos = evalCursor(curAnim, ev.t).pos;
        }
        if (!ev.dur || ev.dur <= 0 || ev.ease === "instant") {
          curPos = { x: ev.x, y: ev.y };
          curAnim = null;
        } else {
          curAnim = {
            kind: "move",
            t0: ev.t,
            dur: ev.dur,
            ease: ev.ease || "inOutQuad",
            from: { ...curPos },
            to: { x: ev.x, y: ev.y },
          };
        }
        continue;
      }

      if (ev.type === "cursor_hijack") {
        if (curAnim) {
          curPos = evalCursor(curAnim, ev.t).pos;
        }
        curAnim = {
          kind: "hijack",
          t0: ev.t,
          tryDur: ev.tryDur || 0.45,
          snapDur: ev.snapDur || 0.15,
          from: { ...curPos },
          tryPos: { x: ev.tryX, y: ev.tryY },
          snapPos: { x: ev.snapX, y: ev.snapY },
        };
        continue;
      }

      switch (ev.type) {
        case "wallpaper_set":
          state.wallpaper = ev.src;
          break;
        case "clock_set":
          state.clock = ev.time;
          break;
        case "bsod_set":
          state.bsod = {
            visible: Boolean(ev.visible),
            mode: ev.mode || state.bsod.mode,
            progress: ev.progress !== undefined ? ev.progress : state.bsod.progress,
            showMascot: Boolean(ev.showMascot),
            mascotSrc: ev.mascotSrc || "assets/images/mascot_stare.png",
            bubble: ev.bubble || "",
          };
          break;
        case "blackout":
          state.blackout = Boolean(ev.visible);
          break;
        case "mascot_state":
          state.mascot.state = ev.state;
          if (ev.scale !== undefined) state.mascot.scale = ev.scale;
          if (ev.src) state.mascot.src = ev.src;
          break;
        case "mascot_bubble":
          state.mascot.bubbleVisible = Boolean(ev.visible);
          if (ev.text !== undefined) state.mascot.bubbleText = ev.text;
          state.mascot.bubbleUrgent = Boolean(ev.urgent);
          break;
        case "tray_record":
          state.trayRec.visible = Boolean(ev.visible);
          if (ev.label) state.trayRec.label = ev.label;
          break;
        case "cursor_click":
          lastClickT = ev.t;
          break;
        case "desktop_icon_select":
          state.selectedIconId = ev.id;
          break;
        case "win_open": {
          const wObj = {
            id: ev.id,
            app: ev.app,
            title: ev.title,
            x: ev.x,
            y: ev.y,
            w: ev.w,
            h: ev.h,
            src: ev.src || "",
            caption: ev.caption || "",
            minimized: false,
            z: ++zCounter,
            scrollTop: 0,
            scrollAnim: null,
            autoText: "",
            autoAnim: null,
          };
          winMap.set(ev.id, wObj);
          state.activeWinId = ev.id;
          state.selectedIconId = null;
          break;
        }
        case "win_focus": {
          const w = winMap.get(ev.id);
          if (w) {
            w.minimized = false;
            w.z = ++zCounter;
            state.activeWinId = ev.id;
          }
          break;
        }
        case "win_minimize": {
          const w = winMap.get(ev.id);
          if (w) {
            w.minimized = true;
            if (state.activeWinId === ev.id) state.activeWinId = null;
          }
          break;
        }
        case "win_minimize_all": {
          for (const w of winMap.values()) {
            w.minimized = true;
          }
          state.activeWinId = null;
          break;
        }
        case "win_close": {
          winMap.delete(ev.id);
          if (state.activeWinId === ev.id) {
            let topW = null;
            for (const cand of winMap.values()) {
              if (!cand.minimized && (!topW || cand.z > topW.z)) topW = cand;
            }
            state.activeWinId = topW ? topW.id : null;
          }
          break;
        }
        case "notepad_scroll": {
          const w = winMap.get(ev.id);
          if (w) {
            const curScroll = w.scrollAnim ? evalScroll(w.scrollAnim, ev.t) : w.scrollTop;
            w.scrollTop = curScroll;
            w.scrollAnim = {
              t0: ev.t,
              dur: ev.dur || 1.0,
              from: curScroll,
              to: ev.scrollTop,
            };
          }
          break;
        }
        case "notepad_autotype": {
          const w = winMap.get(ev.id);
          if (w) {
            w.autoAnim = {
              t0: ev.t,
              text: ev.text || "",
              cps: ev.cps || 10.0,
            };
          }
          break;
        }
        case "ime_type":
          activeImeEvent = ev;
          break;
        case "oo_msg":
          state.ooMessages.push({
            sender: ev.sender,
            role: ev.role,
            time: ev.time,
            text: ev.text,
          });
          break;
        case "ie_address_type": {
          const full = ev.text || "";
          const dur = Math.max(0.05, ev.dur || 1.5);
          const p = Math.max(0, Math.min(1, (t - ev.t) / dur));
          const chars = Math.max(1, Math.round(p * full.length));
          state.ieAddress = full.slice(0, chars);
          state.ieLoaded = false;
          break;
        }
        case "ie_navigate": {
          state.ieAddress = ev.url;
          state.ieLoaded = Boolean(ev.loaded);
          const w = winMap.get("ie_xiaonei");
          if (w && ev.title) w.title = ev.title;
          break;
        }
        case "recycle_select":
          state.recycleSelectedId = ev.fileId;
          break;
        case "recycle_context":
          state.contextMenu = {
            visible: Boolean(ev.visible),
            x: ev.x !== undefined ? ev.x : state.contextMenu.x,
            y: ev.y !== undefined ? ev.y : state.contextMenu.y,
            hover: ev.hover || "",
          };
          break;
        case "recycle_restore":
          state.restoredIds.add(ev.fileId);
          if (state.recycleSelectedId === ev.fileId) state.recycleSelectedId = null;
          break;
        case "ttplayer_state":
          state.ttpPlaying = Boolean(ev.playing);
          if (ev.track) state.ttpTrack = ev.track;
          if (ev.playing) state.ttpStartT = ev.t;
          break;
        case "word_select_all":
          state.wordAllSelected = Boolean(ev.selected);
          break;
        case "error_popup":
          state.errors.push({
            id: ev.id,
            x: ev.x,
            y: ev.y,
            title: ev.title,
            text: ev.text,
          });
          break;
        default:
          break;
      }
    }

    // Finalize camera at t
    state.cam = camAnim ? evalCam(camAnim, t) : camFrom;

    // Finalize cursor & hijack effect at t
    if (curAnim) {
      const res = evalCursor(curAnim, t);
      state.cursor.x = res.pos.x;
      state.cursor.y = res.pos.y;
      state.hijackFx = res.hijackFx;
    } else {
      state.cursor.x = curPos.x;
      state.cursor.y = curPos.y;
    }

    const dtClick = t - lastClickT;
    if (dtClick >= 0 && dtClick <= 0.28) {
      const p = dtClick / 0.28;
      state.cursor.rippleScale = 0.45 + p * 0.95;
      state.cursor.rippleAlpha = 1.0 - p;
    }

    // Finalize active IME step at t
    if (activeImeEvent && Array.isArray(activeImeEvent.steps)) {
      const steps = activeImeEvent.steps;
      let chosenIdx = 0;
      for (let s = 0; s < steps.length; s++) {
        if (activeImeEvent.t + steps[s].dt <= t + 1e-7) {
          chosenIdx = s;
        }
      }
      const step = steps[chosenIdx];
      state.imeCommitted = step.committed || "";
      if (step.pinyin && step.pinyin.length > 0) {
        const stepStart = activeImeEvent.t + step.dt;
        const nextDt = chosenIdx + 1 < steps.length ? steps[chosenIdx + 1].dt : step.dt + 1.1;
        const span = Math.max(0.15, nextDt - step.dt);
        const sameAsPrev = chosenIdx > 0 && steps[chosenIdx - 1].pinyin === step.pinyin;
        const typeFrac = sameAsPrev ? 1 : Math.min(1, (t - stepStart) / (span * 0.62));
        const nChars = Math.max(2, Math.round(typeFrac * step.pinyin.length));
        state.ime = {
          visible: true,
          pinyin: step.pinyin.slice(0, nChars),
          cands: step.cands || [],
          active: step.active || 1,
        };
      } else {
        state.ime = { visible: false, pinyin: "", cands: [], active: 1 };
      }
    }

    // Finalize per-window scroll / autotype animations
    const openWins = Array.from(winMap.values()).sort((a, b) => a.z - b.z);
    for (const w of openWins) {
      if (w.scrollAnim) {
        w.scrollTop = evalScroll(w.scrollAnim, t);
      }
      if (w.autoAnim) {
        const elapsed = Math.max(0, t - w.autoAnim.t0);
        const chars = Math.min(w.autoAnim.text.length, Math.floor(elapsed * w.autoAnim.cps));
        w.autoText = w.autoAnim.text.slice(0, chars);
      }
    }
    state.windows = openWins;

    return state;
  }

  function evalCam(anim, t) {
    const p = easeValue((t - anim.t0) / anim.dur, anim.ease);
    return {
      zoom: anim.from.zoom + (anim.to.zoom - anim.from.zoom) * p,
      cx: anim.from.cx + (anim.to.cx - anim.from.cx) * p,
      cy: anim.from.cy + (anim.to.cy - anim.from.cy) * p,
    };
  }

  function evalScroll(anim, t) {
    const p = easeValue((t - anim.t0) / anim.dur, "inOutQuad");
    return anim.from + (anim.to - anim.from) * p;
  }

  function evalCursor(anim, t) {
    if (anim.kind === "move") {
      const p = easeValue((t - anim.t0) / anim.dur, anim.ease);
      return {
        pos: {
          x: anim.from.x + (anim.to.x - anim.from.x) * p,
          y: anim.from.y + (anim.to.y - anim.from.y) * p,
        },
        hijackFx: { active: false, x1: 0, y1: 0, x2: 0, y2: 0 },
      };
    }

    const dt = t - anim.t0;
    if (dt <= anim.tryDur) {
      const p = easeValue(dt / anim.tryDur, "inOutQuad");
      return {
        pos: {
          x: anim.from.x + (anim.tryPos.x - anim.from.x) * p,
          y: anim.from.y + (anim.tryPos.y - anim.from.y) * p,
        },
        hijackFx: { active: false, x1: 0, y1: 0, x2: 0, y2: 0 },
      };
    }

    const snapDt = dt - anim.tryDur;
    if (snapDt <= anim.snapDur + 0.14) {
      const p = easeValue(Math.min(1, snapDt / anim.snapDur), "outCubic");
      const x = anim.tryPos.x + (anim.snapPos.x - anim.tryPos.x) * p;
      const y = anim.tryPos.y + (anim.snapPos.y - anim.tryPos.y) * p;
      return {
        pos: { x, y },
        hijackFx: {
          active: true,
          x1: anim.tryPos.x,
          y1: anim.tryPos.y,
          x2: x,
          y2: y,
        },
      };
    }

    return {
      pos: { ...anim.snapPos },
      hijackFx: { active: false, x1: 0, y1: 0, x2: 0, y2: 0 },
    };
  }

  function applyStateToDom(state, tSec) {
    // 1. Camera 2D transform with strict 960x720 edge clamping
    const W = meta.width;
    const H = meta.height;
    const z = Math.max(1.0, state.cam.zoom);
    let tx = W / 2 - state.cam.cx * z;
    let ty = H / 2 - state.cam.cy * z;
    const minTx = W * (1 - z);
    const minTy = H * (1 - z);
    tx = Math.max(minTx, Math.min(0, tx));
    ty = Math.max(minTy, Math.min(0, ty));
    dom.cameraRig.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${z.toFixed(4)})`;

    // 2. Wallpaper & Clock
    const wpSrc = "../" + state.wallpaper;
    if (dom.wallpaperImg.getAttribute("src") !== wpSrc) {
      dom.wallpaperImg.setAttribute("src", wpSrc);
    }
    if (dom.trayClock.textContent !== state.clock) {
      dom.trayClock.textContent = state.clock;
    }

    // 3. Desktop Icons (update only on key change)
    const hasRestoredOwner02 = state.restoredIds.has("file_02");
    const iconsKey = `${state.selectedIconId || ""}|${hasRestoredOwner02}`;
    if (iconsKey !== lastIconsHtml) {
      lastIconsHtml = iconsKey;
      window.StudioApps.renderDesktopIcons(dom.desktopIcons, state.selectedIconId, hasRestoredOwner02);
    }

    // 4. Windows Layer (preserve existing DOM nodes & <img> elements across frames)
    const liveIds = new Set(state.windows.map((w) => w.id));
    for (const [id, node] of winDomCache.entries()) {
      if (!liveIds.has(id)) {
        node.remove();
        winDomCache.delete(id);
      }
    }

    for (const w of state.windows) {
      let winEl = winDomCache.get(w.id);
      if (!winEl) {
        winEl = document.createElement("div");
        winEl.className = "xp-win";
        winEl.innerHTML = `
          <div class="xp-titlebar">
            <div class="xp-title-left">
              <span class="xp-title-ico">${window.StudioApps.appIconChar(w.app)}</span>
              <span class="xp-title-text"></span>
            </div>
            <div class="xp-win-btns">
              <span class="xp-ctl">_</span>
              <span class="xp-ctl">□</span>
              <span class="xp-ctl xp-close">×</span>
            </div>
          </div>
          <div class="xp-body"></div>`;
        dom.windowsLayer.appendChild(winEl);
        winDomCache.set(w.id, winEl);
      }

      winEl.style.display = w.minimized ? "none" : "flex";
      winEl.style.left = `${w.x}px`;
      winEl.style.top = `${w.y}px`;
      winEl.style.width = `${w.w}px`;
      winEl.style.height = `${w.h}px`;
      winEl.style.zIndex = String(20 + w.z);
      winEl.classList.toggle("inactive", w.id !== state.activeWinId);

      const titleNode = winEl.querySelector(".xp-title-text");
      if (titleNode.textContent !== w.title) {
        titleNode.textContent = w.title;
      }

      if (!w.minimized) {
        const bodyHtml = window.StudioApps.renderWindowBody(w, state, state.cursor, tSec);
        if (winEl._lastBodyHtml !== bodyHtml) {
          winEl._lastBodyHtml = bodyHtml;
          winEl.querySelector(".xp-body").innerHTML = bodyHtml;
        }
      }
    }

    // 5. Taskbar Window Tabs
    const tabsHtml = state.windows
      .map((w) => {
        const cls = !w.minimized && w.id === state.activeWinId ? "tb-tab active" : "tb-tab";
        return `<div class="${cls}">${window.StudioApps.appIconChar(w.app)} ${window.StudioApps.escapeHtml(w.title)}</div>`;
      })
      .join("");
    if (tabsHtml !== lastTabsHtml) {
      lastTabsHtml = tabsHtml;
      dom.taskbarTabs.innerHTML = tabsHtml;
    }

    // 6. 2007 Pinyin IME Floating Candidate Bar
    if (state.ime.visible) {
      dom.imeBar.classList.remove("hidden");
      dom.imePinyin.textContent = state.ime.pinyin;
      dom.imeCands.innerHTML = state.ime.cands
        .map((c, idx) => `<span class="ime-cand${idx + 1 === state.ime.active ? " active" : ""}">${window.StudioApps.escapeHtml(c)}</span>`)
        .join("");
    } else {
      dom.imeBar.classList.add("hidden");
    }

    // 7. Recycle Bin Right-Click Context Menu
    if (state.contextMenu.visible) {
      dom.contextMenu.classList.remove("hidden");
      dom.contextMenu.style.left = `${state.contextMenu.x}px`;
      dom.contextMenu.style.top = `${state.contextMenu.y}px`;
      const items = dom.contextMenu.querySelectorAll(".ctx-item");
      items.forEach((it) => {
        it.classList.toggle("active", it.dataset.action === state.contextMenu.hover);
      });
    } else {
      dom.contextMenu.classList.add("hidden");
    }

    // 8. System Tray Hidden Recording Indicator
    dom.trayRecIcon.classList.toggle("hidden", !state.trayRec.visible);
    dom.trayRecBanner.classList.toggle("hidden", !state.trayRec.visible);
    if (state.trayRec.visible) {
      dom.trayRecText.textContent = state.trayRec.label;
      const pulse = 0.55 + 0.45 * Math.sin(tSec * 8.0);
      dom.trayRecBanner.querySelector(".rec-dot").style.opacity = pulse.toFixed(2);
    }

    // 9. Error Popups
    const errsHtml = state.errors
      .map(
        (er) => `<div class="xp-err-box" style="left:${er.x}px;top:${er.y}px;">
          <div class="xp-titlebar">
            <div class="xp-title-left"><span class="xp-title-text">${window.StudioApps.escapeHtml(er.title)}</span></div>
            <div class="xp-win-btns"><span class="xp-ctl xp-close">×</span></div>
          </div>
          <div class="xp-err-body">
            <div class="xp-err-ico">×</div>
            <div class="xp-err-msg">${window.StudioApps.escapeHtml(er.text)}</div>
          </div>
          <div class="xp-err-foot"><span class="xp-err-ok">确定</span></div>
        </div>`
      )
      .join("");
    if (errsHtml !== lastErrorsHtml) {
      lastErrorsHtml = errsHtml;
      dom.errorLayer.innerHTML = errsHtml;
    }

    // 10. Desktop Mascot "Xiao Man" (Sleep Zzz / Awake-Still / Real-time Pupil Tracking + Balloon)
    const m = state.mascot;
    dom.mascotLayer.style.transform = `scale(${m.scale.toFixed(3)})`;
    const wantMascotSrc = "../" + m.src;
    if (dom.mascotImg.getAttribute("src") !== wantMascotSrc) {
      dom.mascotImg.setAttribute("src", wantMascotSrc);
    }

    if (m.state === "sleep") {
      const breath = 1 + 0.025 * Math.sin(tSec * 2.5);
      dom.mascotWrap.style.transform = `scaleY(${breath.toFixed(4)})`;
      dom.mascotWrap.style.transformOrigin = "bottom center";
      dom.mascotZzz.classList.remove("hidden");
      dom.mascotEyes.classList.add("hidden");

      const zNodes = dom.mascotZzz.querySelectorAll(".zzz");
      zNodes.forEach((zn, idx) => {
        const ph = (tSec * 0.65 + idx * 0.33) % 1;
        const x = 6 + idx * 11 + Math.sin(ph * Math.PI * 2) * 3;
        const y = 22 - ph * 26;
        const op = ph < 0.2 ? ph / 0.2 : ph > 0.8 ? (1 - ph) / 0.2 : 1;
        zn.style.left = `${x.toFixed(1)}px`;
        zn.style.top = `${y.toFixed(1)}px`;
        zn.style.fontSize = `${10 + idx * 2}px`;
        zn.style.opacity = op.toFixed(2);
      });
    } else if (m.state === "awake_still") {
      dom.mascotWrap.style.transform = "scaleY(1)";
      dom.mascotZzz.classList.add("hidden");
      dom.mascotEyes.classList.add("hidden");
    } else {
      // "stare": eyes snapped wide open, pitch-black pupils locked onto virtual cursor
      dom.mascotWrap.style.transform = "scaleY(1)";
      dom.mascotZzz.classList.add("hidden");
      dom.mascotEyes.classList.remove("hidden");

      const faceX = 960 - 22 - 43 * m.scale;
      const faceY = 690 - 50 * m.scale;
      const dx = state.cursor.x - faceX;
      const dy = state.cursor.y - faceY;
      const dist = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, dist / 140);
      const offX = (dx / dist) * k * 4.2;
      const offY = (dy / dist) * k * 2.6;

      dom.pupilLeft.style.left = `${(29.7 + offX).toFixed(2)}%`;
      dom.pupilLeft.style.top = `${(39.1 + offY).toFixed(2)}%`;
      dom.pupilRight.style.left = `${(67.2 + offX).toFixed(2)}%`;
      dom.pupilRight.style.top = `${(39.1 + offY).toFixed(2)}%`;
    }

    if (m.bubbleVisible) {
      dom.mascotBubble.classList.remove("hidden");
      dom.mascotBubble.classList.toggle("urgent", m.bubbleUrgent);
      dom.mascotBubbleText.textContent = m.bubbleText;
    } else {
      dom.mascotBubble.classList.add("hidden");
    }

    // 11. Custom Chinese Windows XP BSOD
    if (state.bsod.visible) {
      dom.bsodLayer.classList.remove("hidden");
      dom.bsodPct.textContent = String(state.bsod.progress);
      if (state.bsod.showMascot) {
        dom.bsodMascot.classList.remove("hidden");
        const bSrc = "../" + state.bsod.mascotSrc;
        if (dom.bsodMascotImg.getAttribute("src") !== bSrc) {
          dom.bsodMascotImg.setAttribute("src", bSrc);
        }
        dom.bsodBubbleText.textContent = state.bsod.bubble;
      } else {
        dom.bsodMascot.classList.add("hidden");
      }
    } else {
      dom.bsodLayer.classList.add("hidden");
    }

    // 12. Hijack Snap Vector & Virtual Cursor
    if (state.hijackFx.active) {
      dom.hijackLine.classList.remove("hidden");
      dom.hijackRing.classList.remove("hidden");
      dom.hijackLine.setAttribute("x1", state.hijackFx.x1.toFixed(1));
      dom.hijackLine.setAttribute("y1", state.hijackFx.y1.toFixed(1));
      dom.hijackLine.setAttribute("x2", state.hijackFx.x2.toFixed(1));
      dom.hijackLine.setAttribute("y2", state.hijackFx.y2.toFixed(1));
      dom.hijackRing.setAttribute("cx", state.hijackFx.x2.toFixed(1));
      dom.hijackRing.setAttribute("cy", state.hijackFx.y2.toFixed(1));
    } else {
      dom.hijackLine.classList.add("hidden");
      dom.hijackRing.classList.add("hidden");
    }

    dom.cursorLayer.style.display = state.bsod.visible ? "none" : "block";
    dom.cursorLayer.style.left = `${state.cursor.x.toFixed(1)}px`;
    dom.cursorLayer.style.top = `${state.cursor.y.toFixed(1)}px`;

    if (state.cursor.rippleAlpha > 0.01) {
      dom.clickRipple.classList.remove("hidden");
      dom.clickRipple.style.transform = `scale(${state.cursor.rippleScale.toFixed(2)})`;
      dom.clickRipple.style.opacity = state.cursor.rippleAlpha.toFixed(2);
    } else {
      dom.clickRipple.classList.add("hidden");
    }

    // 13. Blackout Cut
    dom.blackoutLayer.classList.toggle("hidden", !state.blackout);

    // 14. Preview Slider Readout
    if (!document.body.classList.contains("render-mode")) {
      dom.timeSlider.value = String(tSec);
      dom.timeLabel.textContent = `${formatTime(tSec)} / ${formatTime(meta.duration)}`;
    }
  }

  let currentT = 0;
  let playing = false;
  let rafId = 0;
  let lastFrameMs = 0;

  window.__seekTo = function __seekTo(tSec) {
    currentT = Math.max(0, Math.min(meta.duration, Number(tSec) || 0));
    const st = computeState(currentT);
    applyStateToDom(st, currentT);
    return currentT;
  };

  window.__getTimelineMeta = function __getTimelineMeta() {
    return { ...meta };
  };

  window.__waitImages = async function __waitImages() {
    const imgs = Array.from(document.querySelectorAll("#stage img"));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise((res) => {
          img.addEventListener("load", res, { once: true });
          img.addEventListener("error", res, { once: true });
        });
      })
    );
  };

  function preloadAssets(assetList) {
    return Promise.all(
      (assetList || []).map(
        (rel) =>
          new Promise((resolve, reject) => {
            const im = new Image();
            im.onload = () => resolve(rel);
            im.onerror = () => reject(new Error("Failed to preload image: " + rel));
            im.src = "../" + rel;
          })
      )
    );
  }

  function tick(nowMs) {
    if (!playing) return;
    const dt = Math.min(0.1, (nowMs - lastFrameMs) / 1000);
    lastFrameMs = nowMs;
    const next = currentT + dt;
    if (next >= meta.duration) {
      window.__seekTo(meta.duration);
      playing = false;
      return;
    }
    window.__seekTo(next);
    rafId = requestAnimationFrame(tick);
  }

  dom.btnPlay.addEventListener("click", () => {
    playing = !playing;
    if (playing) {
      if (currentT >= meta.duration) currentT = 0;
      lastFrameMs = performance.now();
      rafId = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(rafId);
    }
  });

  dom.timeSlider.addEventListener("input", (e) => {
    playing = false;
    cancelAnimationFrame(rafId);
    window.__seekTo(Number(e.target.value));
  });

  window.__isReady = (async () => {
    const resp = await fetch("../story/ep01_timeline.json");
    if (!resp.ok) {
      throw new Error(`加载时间轴失败: HTTP ${resp.status}`);
    }
    timeline = await resp.json();
    const first = timeline[0] || {};
    if (first.type === "meta") {
      meta = {
        width: first.width || 960,
        height: first.height || 720,
        fps: first.fps || 30,
        duration: first.duration || 245.0,
        title: first.title || "",
      };
      dom.timeSlider.max = String(meta.duration);
      await preloadAssets(first.assets || []);
    }
    window.__seekTo(0);
    await window.__waitImages();
    return true;
  })();
})();
