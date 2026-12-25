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
    trayMascotIcon: document.getElementById("tray-mascot-icon"),
    trayMuteBanner: document.getElementById("tray-mute-banner"),
    trayMuteText: document.getElementById("tray-mute-text"),
    trayNetX: document.getElementById("tray-net-x"),
    trayNetDot: document.getElementById("tray-net-dot"),
    trayNetBanner: document.getElementById("tray-net-banner"),
    trayNetText: document.getElementById("tray-net-text"),
    trayHwBalloon: document.getElementById("tray-hw-balloon"),
    trayHwTitle: document.getElementById("tray-hw-title"),
    trayHwText: document.getElementById("tray-hw-text"),
    trayVolIcon: document.getElementById("tray-vol-icon"),
    trayClock: document.getElementById("tray-clock"),
    recoveryDialog: document.getElementById("recovery-dialog"),
    wordSaveDialog: document.getElementById("word-save-dialog"),
    wordSaveMsg: document.getElementById("word-save-msg"),
    bsodLayer: document.getElementById("bsod-layer"),
    bsodCore: document.getElementById("bsod-core"),
    bsodPct: document.getElementById("bsod-pct"),
    bsodMascot: document.getElementById("bsod-mascot"),
    bsodMascotImg: document.getElementById("bsod-mascot-img"),
    bsodBubbleText: document.getElementById("bsod-bubble-text"),
    bsodPurgeCore: document.getElementById("bsod-purge-core"),
    bpStatusLine: document.getElementById("bp-status-line"),
    bpPctText: document.getElementById("bp-pct-text"),
    bpBarTrack: document.getElementById("bp-bar-track"),
    bpDoneLine: document.getElementById("bp-done-line"),
    bpLogList: document.getElementById("bp-log-list"),
    bpMascotCol: document.getElementById("bp-mascot-col"),
    bpBubble: document.getElementById("bp-bubble"),
    bpBubbleHdr: document.getElementById("bp-bubble-hdr"),
    bpBubbleTitle: document.getElementById("bp-bubble-title"),
    bpBubbleText: document.getElementById("bp-bubble-text"),
    bpCatBox: document.getElementById("bp-cat-box"),
    bpMascotImg: document.getElementById("bp-mascot-img"),
    startMenu: document.getElementById("start-menu"),
    startBtn: document.getElementById("start-btn"),
    shutdownDim: document.getElementById("shutdown-dim"),
    shutdownDialog: document.getElementById("shutdown-dialog"),
    xpBootLayer: document.getElementById("xp-boot-layer"),
    xpShutdownScreen: document.getElementById("xp-shutdown-screen"),
    xpsCaption: document.getElementById("xps-caption"),
    xpsSubtext: document.getElementById("xps-subtext"),
    xpBiosScreen: document.getElementById("xp-bios-screen"),
    xpBootScreen: document.getElementById("xp-boot-screen"),
    xpbBlocks: document.getElementById("xpb-blocks"),
    shutterLayer: document.getElementById("shutter-flash-layer"),
    shutterWhite: document.getElementById("shutter-flash-white"),
    shutterVfLabel: document.getElementById("shutter-vf-label"),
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
      desktopProfile: "ep01",
      extraIcons: [],
      recycleFull: true,
      recycleFlashUntil: -1,
      wallpaper: "assets/images/bg_summer_xp.png",
      clock: "23:18",
      cam: { zoom: 1.0, cx: 480, cy: 360 },
      cursor: { x: 480, y: 360, rippleScale: 0, rippleAlpha: 0 },
      hijackFx: { active: false, x1: 0, y1: 0, x2: 0, y2: 0 },
      selectedIconId: null,
      windows: [],
      activeWinId: null,
      ooMessages: [],
      ooMessagesByWin: {},
      ime: { visible: false, pinyin: "", cands: [], active: 1, x: 232, y: 498 },
      imeCommitted: "",
      imeTarget: "",
      ieAddress: "about:blank",
      ieLoaded: false,
      ieMode: "xiaonei",
      tieba: {
        view: "board",
        searchQuery: "",
        searchActive: false,
        rows: [],
        highlightRowId: null,
        composerOpen: false,
        draftTitle: "",
        draftBody: "",
        phoneNumber: "",
        phoneChecked: false,
        threadTitle: "",
        posts: [],
        replyFlashUntil: -1,
      },
      ooVideo: {},
      ooTyping: {},
      minesweeper: {
        menuOpen: false,
        menuHover: "",
        scoresOpen: false,
        highlightStep: 0,
        smiley: "normal",
        minesLeft: "010",
        timer: "000",
      },
      winrar: {
        decrypted: false,
        selectedId: null,
        extractHover: false,
        pwdDialogOpen: false,
        pwdText: "",
        pwdTyped: "",
        pwdStartT: 0,
        pwdTypeDur: 0,
        pwdPressedOk: false,
        extractOpen: false,
        extractStartT: 0,
        extractDur: 0,
        extractPct: 0,
        extractFile: "",
      },
      wavPlayer: {
        playing: false,
        playStartT: 0,
        startPos: 0,
        rate: 1.0,
        autoLoop: false,
        loopStart: 13.0,
        loopEnd: 25.0,
        pos: 0,
        duration: 26.0,
        spliceAt: 13.0,
        loopLocked: false,
        stopHover: false,
        playHover: false,
      },
      recycleFiles: null,
      recycleSelectedId: null,
      restoredIds: new Set(),
      contextMenu: { visible: false, x: 0, y: 0, hover: "" },
      ttpPlaying: false,
      ttpTrack: "01. 仲夏夜微风 (纯音乐).mp3",
      ttpStartT: 0,
      trayRec: { visible: false, label: "正在录音 (Wave Out Mix)..." },
      trayMute: { muted: false, bannerVisible: false, label: "音量：已静音（麦克风已关闭）" },
      trayNet: { disconnected: false, bannerVisible: false, connectedStyle: false, label: "本地连接：网络电缆被拔出" },
      trayHwBalloon: { visible: false, title: "发现新硬件", text: "", urgent: false },
      shutter: { active: false, whiteAlpha: 0, label: "● REC · 320×240 · Z_VIRTUAL_CAM" },
      cmd: { lines: [], activeInput: "", showPrompt: true },
      explorer: {
        path: "Z:\\users",
        viewMode: "folders",
        sideTitle: "保留隐藏分区 (Z:)",
        sideLines: ["系统只读保留卷", "共 5 个用户槽位"],
        statusLeft: "5 个对象",
        statusRight: "Z:\\users",
        items: [],
        selectedId: null,
        highlightId: null,
        flashUntil: -1,
      },
      devMgr: { ghostCam: false, scanFlashUntil: -1, selectedGhost: false },
      imgReveal: {},
      recoveryDialog: { visible: false, hoverBtn: "", pressedBtn: "" },
      wordSaveDialog: { visible: false, filename: "求助记录_0819.doc", hoverBtn: "", pressedBtn: "" },
      wordAllSelected: false,
      wordDoc: {
        paragraphs: [""],
        caret1: { visible: true, p: 0, col: 0 },
        caret2: { visible: false, p: 0, col: 0 },
        flashRanges: [],
        humanActive: false,
        ghostActive: false,
      },
      mascot: {
        state: "sleep",
        scale: 1.0,
        offsetX: 0,
        offsetY: 0,
        lookMode: "cursor",
        pupilScale: 1.0,
        glitch: 0,
        src: "assets/images/mascot_sleep.png",
        bubbleVisible: false,
        bubbleText: "",
        bubbleUrgent: false,
        bubbleGiant: false,
      },
      errors: [],
      bsod: { visible: false, mode: "cold_open", progress: 14, showMascot: false, mascotSrc: "assets/images/mascot_stare.png", bubble: "" },
      bsodPurge: {
        visible: false,
        startProgress: 0,
        targetProgress: 0,
        progress: 0,
        t0: 0,
        dur: 0,
        statusLine: "正在执行 23:30 隐藏分区完整性自检与内存强制清除（请勿切断电源）",
        doneLine: "",
        logs: [],
        threatLevel: 0,
        mascotVisible: true,
        mascotGlitch: 0,
        mascotOpacity: 1.0,
        bubbleVisible: false,
        bubbleTitle: "桌面助手 · 小满",
        bubbleText: "",
        bubbleMode: "normal",
      },
      startMenu: { visible: false, hoverItem: "", pressedItem: "" },
      shutdownDialog: { visible: false, hoverBtn: "", pressedBtn: "" },
      xpBoot: { visible: false, mode: "shutting_down", caption: "Windows 正在关机...", subtext: "正在保存您的设置..." },
      myComputer: { hideZDrive: false },
      xiaonei: { view: "default", hoverNotice: false, highlightSeller: false, repliesVisible: 0, photoGlitch: false },
      blackout: false,
    };

    let camFrom = { zoom: 1.0, cx: 480, cy: 360 };
    let camAnim = null;

    let mascotFrom = { scale: 1.0, offsetX: 0, offsetY: 0 };
    let mascotAnim = null;

    let curPos = { x: 480, y: 360 };
    let curAnim = null;
    let lastClickT = -10;

    const winMap = new Map();
    const extraIconMap = new Map();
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
        case "desktop_profile":
          state.desktopProfile = ev.profile || "ep01";
          if (ev.recycleFull !== undefined) state.recycleFull = Boolean(ev.recycleFull);
          break;
        case "recycle_icon_state":
          state.recycleFull = Boolean(ev.full);
          if (ev.flashDur) state.recycleFlashUntil = ev.t + Number(ev.flashDur);
          break;
        case "desktop_add_icon":
          extraIconMap.set(ev.id, {
            id: ev.id,
            col: ev.col,
            row: ev.row,
            label: ev.label,
            kind: ev.kind || "word",
          });
          break;
        case "desktop_rename_icon": {
          const ex = extraIconMap.get(ev.id);
          if (ex) ex.label = ev.label;
          break;
        }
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
        case "mascot_state": {
          if (mascotAnim) {
            mascotFrom = evalMascot(mascotAnim, ev.t);
          }
          state.mascot.state = ev.state;
          if (ev.src) state.mascot.src = ev.src;
          if (ev.lookMode) state.mascot.lookMode = ev.lookMode;
          if (ev.pupilScale !== undefined) state.mascot.pupilScale = Number(ev.pupilScale);
          if (ev.glitch !== undefined) state.mascot.glitch = Number(ev.glitch);
          const targetScale = ev.scale !== undefined ? Number(ev.scale) : mascotFrom.scale;
          const targetOx = ev.offsetX !== undefined ? Number(ev.offsetX) : mascotFrom.offsetX;
          const targetOy = ev.offsetY !== undefined ? Number(ev.offsetY) : mascotFrom.offsetY;
          if (!ev.dur || ev.dur <= 0 || ev.ease === "instant") {
            mascotFrom = { scale: targetScale, offsetX: targetOx, offsetY: targetOy };
            mascotAnim = null;
          } else {
            mascotAnim = {
              t0: ev.t,
              dur: Number(ev.dur),
              ease: ev.ease || "inOutQuad",
              from: { ...mascotFrom },
              to: { scale: targetScale, offsetX: targetOx, offsetY: targetOy },
            };
          }
          break;
        }
        case "mascot_bubble":
          state.mascot.bubbleVisible = Boolean(ev.visible);
          if (ev.text !== undefined) state.mascot.bubbleText = ev.text;
          state.mascot.bubbleUrgent = Boolean(ev.urgent);
          state.mascot.bubbleGiant = Boolean(ev.giant);
          break;
        case "tray_record":
          state.trayRec.visible = Boolean(ev.visible);
          if (ev.label) state.trayRec.label = ev.label;
          break;
        case "tray_mute":
          state.trayMute.muted = Boolean(ev.muted);
          state.trayMute.bannerVisible = Boolean(ev.bannerVisible);
          if (ev.label) state.trayMute.label = ev.label;
          break;
        case "tray_net":
          state.trayNet.disconnected = Boolean(ev.disconnected);
          state.trayNet.bannerVisible = Boolean(ev.bannerVisible);
          state.trayNet.connectedStyle = Boolean(ev.connectedStyle);
          if (ev.label) state.trayNet.label = ev.label;
          break;
        case "tray_hw_balloon":
          state.trayHwBalloon = {
            visible: Boolean(ev.visible),
            title: ev.title || "发现新硬件",
            text: ev.text || "",
            urgent: Boolean(ev.urgent),
          };
          break;
        case "shutter_flash": {
          const dur = Math.max(0.05, Number(ev.dur || 0.7));
          const dt = t - ev.t;
          if (dt >= 0 && dt <= dur) {
            const whitePeak = ev.whiteDur !== undefined ? Number(ev.whiteDur) : 0.28;
            let wa = 0;
            if (dt <= 0.05) wa = (dt / 0.05) * 0.92;
            else if (dt <= whitePeak) wa = 0.92 * (1 - (dt - 0.05) / Math.max(0.02, whitePeak - 0.05));
            state.shutter = {
              active: true,
              whiteAlpha: Math.max(0, Math.min(1, wa)),
              label: ev.label || "● REC · 320×240 · Z_VIRTUAL_CAM",
            };
          }
          break;
        }
        case "cmd_exec": {
          if (ev.reset) {
            state.cmd.lines = [];
            state.cmd.activeInput = "";
          }
          const cmdStr = String(ev.cmd || "");
          const typeDur = Math.max(0.05, Number(ev.typeDur || 1.1));
          const outDelay = Math.max(0.0, Number(ev.outputDelay !== undefined ? ev.outputDelay : 0.16));
          const dt = t - ev.t;
          if (dt < typeDur) {
            const count = Math.max(0, Math.min(cmdStr.length, Math.floor((dt / typeDur) * cmdStr.length) + 1));
            state.cmd.activeInput = cmdStr.slice(0, count);
            state.cmd.showPrompt = true;
          } else {
            state.cmd.lines.push("C:\\Documents and Settings\\Administrator>" + cmdStr);
            state.cmd.activeInput = "";
            if (dt >= typeDur + outDelay && Array.isArray(ev.output)) {
              for (const ln of ev.output) {
                state.cmd.lines.push(ln);
              }
            }
            state.cmd.showPrompt = ev.hidePrompt ? false : true;
          }
          break;
        }
        case "explorer_set": {
          if (ev.path !== undefined) state.explorer.path = ev.path;
          if (ev.viewMode !== undefined) state.explorer.viewMode = ev.viewMode;
          if (ev.sideTitle !== undefined) state.explorer.sideTitle = ev.sideTitle;
          if (ev.sideLines !== undefined) state.explorer.sideLines = ev.sideLines.slice();
          if (ev.statusLeft !== undefined) state.explorer.statusLeft = ev.statusLeft;
          if (ev.statusRight !== undefined) state.explorer.statusRight = ev.statusRight;
          if (ev.items !== undefined) state.explorer.items = ev.items.slice();
          if (ev.selectedId !== undefined) state.explorer.selectedId = ev.selectedId;
          if (ev.highlightId !== undefined) state.explorer.highlightId = ev.highlightId;
          if (ev.flashDur) state.explorer.flashUntil = ev.t + Number(ev.flashDur);
          break;
        }
        case "devmgr_set": {
          if (ev.ghostCam !== undefined) state.devMgr.ghostCam = Boolean(ev.ghostCam);
          if (ev.selectedGhost !== undefined) state.devMgr.selectedGhost = Boolean(ev.selectedGhost);
          if (ev.scanFlashDur) state.devMgr.scanFlashUntil = ev.t + Number(ev.scanFlashDur);
          break;
        }
        case "img_reveal": {
          const dur = Math.max(0.05, Number(ev.dur || 1.0));
          const dt = t - ev.t;
          if (dt >= 0 && dt < dur) {
            state.imgReveal[ev.id] = { active: true, progress: Math.max(0, Math.min(1, dt / dur)) };
          } else if (dt >= dur) {
            state.imgReveal[ev.id] = { active: false, progress: 1 };
          }
          break;
        }
        case "recovery_dialog":
          state.recoveryDialog = {
            visible: Boolean(ev.visible),
            hoverBtn: ev.hoverBtn || "",
            pressedBtn: ev.pressedBtn || "",
          };
          break;
        case "word_save_dialog":
          state.wordSaveDialog = {
            visible: Boolean(ev.visible),
            filename: ev.filename || state.wordSaveDialog.filename,
            hoverBtn: ev.hoverBtn || "",
            pressedBtn: ev.pressedBtn || "",
          };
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
            camMeta: ev.camMeta || "",
            noteText: ev.noteText || "",
            noteLines: ev.noteLines || null,
            maxScroll: ev.maxScroll || 420,
            peerName: ev.peerName,
            peerId: ev.peerId,
            peerSig: ev.peerSig,
            peerAvatar: ev.peerAvatar,
            peerOffline: Boolean(ev.peerOffline),
            peerShow: ev.peerShow,
            peerFig: ev.peerFig,
            autoScroll: Boolean(ev.autoScroll),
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
        case "win_rename": {
          const w = winMap.get(ev.id);
          if (w && ev.title) w.title = ev.title;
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
        case "oo_msg": {
          const msgObj = {
            sender: ev.sender,
            role: ev.role,
            time: ev.time,
            text: ev.text,
            creepy: Boolean(ev.creepy),
          };
          const wid = ev.winId || "oo_chat";
          if (!state.ooMessagesByWin[wid]) state.ooMessagesByWin[wid] = [];
          state.ooMessagesByWin[wid].push(msgObj);
          if (wid === "oo_chat") state.ooMessages.push(msgObj);
          break;
        }
        case "oo_video_set": {
          const wid = ev.winId || "oo_azhe";
          const prev = state.ooVideo[wid] || { visible: false, mode: "live", src: "", altSrc: "", clockBase: "21:14:18", clockStartT: ev.t, freezeClock: "21:15:08", statusText: "", banner: "" };
          const next = { ...prev };
          if (ev.visible !== undefined) next.visible = Boolean(ev.visible);
          if (ev.mode !== undefined) next.mode = ev.mode;
          if (ev.src !== undefined) next.src = ev.src;
          if (ev.altSrc !== undefined) next.altSrc = ev.altSrc;
          if (ev.clockBase !== undefined) {
            next.clockBase = ev.clockBase;
            next.clockStartT = ev.clockStartT !== undefined ? Number(ev.clockStartT) : ev.t;
          }
          if (ev.freezeClock !== undefined) next.freezeClock = ev.freezeClock;
          if (ev.statusText !== undefined) next.statusText = ev.statusText;
          if (ev.banner !== undefined) next.banner = ev.banner;
          state.ooVideo[wid] = next;
          break;
        }
        case "oo_typing_set": {
          const wid = ev.winId || "oo_azhe";
          state.ooTyping[wid] = {
            visible: Boolean(ev.visible),
            text: ev.text || "",
          };
          break;
        }
        case "tieba_set": {
          state.ieMode = "tieba";
          if (ev.view !== undefined) state.tieba.view = ev.view;
          if (ev.searchQuery !== undefined) state.tieba.searchQuery = ev.searchQuery;
          if (ev.searchActive !== undefined) state.tieba.searchActive = Boolean(ev.searchActive);
          if (ev.rows !== undefined) state.tieba.rows = ev.rows.slice();
          if (ev.highlightRowId !== undefined) state.tieba.highlightRowId = ev.highlightRowId;
          if (ev.composerOpen !== undefined) state.tieba.composerOpen = Boolean(ev.composerOpen);
          if (ev.draftTitle !== undefined) state.tieba.draftTitle = ev.draftTitle;
          if (ev.draftBody !== undefined) state.tieba.draftBody = ev.draftBody;
          if (ev.phoneNumber !== undefined) state.tieba.phoneNumber = ev.phoneNumber;
          if (ev.phoneChecked !== undefined) state.tieba.phoneChecked = Boolean(ev.phoneChecked);
          if (ev.threadTitle !== undefined) state.tieba.threadTitle = ev.threadTitle;
          if (ev.posts !== undefined) state.tieba.posts = ev.posts.slice();
          if (ev.replyFlashDur) state.tieba.replyFlashUntil = ev.t + Number(ev.replyFlashDur);
          break;
        }
        case "minesweeper_set": {
          if (ev.menuOpen !== undefined) state.minesweeper.menuOpen = Boolean(ev.menuOpen);
          if (ev.menuHover !== undefined) state.minesweeper.menuHover = ev.menuHover;
          if (ev.scoresOpen !== undefined) state.minesweeper.scoresOpen = Boolean(ev.scoresOpen);
          if (ev.highlightStep !== undefined) state.minesweeper.highlightStep = Number(ev.highlightStep);
          if (ev.smiley !== undefined) state.minesweeper.smiley = ev.smiley;
          if (ev.minesLeft !== undefined) state.minesweeper.minesLeft = String(ev.minesLeft);
          if (ev.timer !== undefined) state.minesweeper.timer = String(ev.timer);
          break;
        }
        case "winrar_set": {
          if (ev.decrypted !== undefined) state.winrar.decrypted = Boolean(ev.decrypted);
          if (ev.selectedId !== undefined) state.winrar.selectedId = ev.selectedId;
          if (ev.extractHover !== undefined) state.winrar.extractHover = Boolean(ev.extractHover);
          if (ev.pwdDialogOpen !== undefined) state.winrar.pwdDialogOpen = Boolean(ev.pwdDialogOpen);
          if (ev.pwdPressedOk !== undefined) state.winrar.pwdPressedOk = Boolean(ev.pwdPressedOk);
          if (ev.pwdText !== undefined) {
            state.winrar.pwdText = String(ev.pwdText);
            state.winrar.pwdStartT = ev.t;
            state.winrar.pwdTypeDur = Number(ev.pwdTypeDur || 0);
          }
          if (ev.extractOpen !== undefined) state.winrar.extractOpen = Boolean(ev.extractOpen);
          if (ev.extractDur !== undefined) {
            state.winrar.extractStartT = ev.t;
            state.winrar.extractDur = Math.max(0.05, Number(ev.extractDur));
          } else if (ev.extractPct !== undefined) {
            state.winrar.extractDur = 0;
            state.winrar.extractPct = Number(ev.extractPct);
          }
          if (ev.extractFile !== undefined) state.winrar.extractFile = String(ev.extractFile);
          break;
        }
        case "wav_player_set": {
          if (ev.duration !== undefined) state.wavPlayer.duration = Number(ev.duration);
          if (ev.spliceAt !== undefined) state.wavPlayer.spliceAt = Number(ev.spliceAt);
          if (ev.loopLocked !== undefined) state.wavPlayer.loopLocked = Boolean(ev.loopLocked);
          if (ev.stopHover !== undefined) state.wavPlayer.stopHover = Boolean(ev.stopHover);
          if (ev.playHover !== undefined) state.wavPlayer.playHover = Boolean(ev.playHover);
          if (ev.rate !== undefined) state.wavPlayer.rate = Number(ev.rate);
          if (ev.autoLoop !== undefined) state.wavPlayer.autoLoop = Boolean(ev.autoLoop);
          if (ev.loopStart !== undefined) state.wavPlayer.loopStart = Number(ev.loopStart);
          if (ev.loopEnd !== undefined) state.wavPlayer.loopEnd = Number(ev.loopEnd);
          if (ev.startPos !== undefined) {
            state.wavPlayer.startPos = Number(ev.startPos);
            state.wavPlayer.playStartT = ev.t;
          }
          if (ev.playing !== undefined) {
            const wantPlay = Boolean(ev.playing);
            if (!wantPlay && state.wavPlayer.playing) {
              state.wavPlayer.startPos = evalWavPos(state.wavPlayer, ev.t);
              state.wavPlayer.playStartT = ev.t;
            }
            state.wavPlayer.playing = wantPlay;
          }
          break;
        }
        case "recycle_set_files":
          state.recycleFiles = Array.isArray(ev.files) ? ev.files.slice() : [];
          break;
        case "word_doc_init":
          state.wordDoc.paragraphs = Array.isArray(ev.paragraphs) ? ev.paragraphs.slice() : [""];
          state.wordDoc.caret1 = ev.caret1 ? { ...ev.caret1 } : { visible: true, p: 0, col: 0 };
          state.wordDoc.caret2 = ev.caret2 ? { ...ev.caret2 } : { visible: false, p: 0, col: 0 };
          state.wordDoc.flashRanges = [];
          break;
        case "word_human_type": {
          const pIdx = Number(ev.p || 0);
          const txt = String(ev.text || "");
          const dur = Math.max(0.01, Number(ev.dur || 1.0));
          while (state.wordDoc.paragraphs.length <= pIdx) state.wordDoc.paragraphs.push("");
          const dt = t - ev.t;
          let count = txt.length;
          if (dt < dur) {
            count = Math.max(0, Math.min(txt.length, Math.floor((dt / dur) * txt.length)));
            state.wordDoc.humanActive = true;
          }
          state.wordDoc.paragraphs[pIdx] += txt.slice(0, count);
          state.wordDoc.caret1 = { visible: true, p: pIdx, col: state.wordDoc.paragraphs[pIdx].length };
          break;
        }
        case "word_caret1_move": {
          const pIdx = Number(ev.p || 0);
          while (state.wordDoc.paragraphs.length <= pIdx) state.wordDoc.paragraphs.push("");
          state.wordDoc.caret1 = {
            visible: ev.visible !== undefined ? Boolean(ev.visible) : true,
            p: pIdx,
            col: Math.max(0, Math.min(state.wordDoc.paragraphs[pIdx].length, Number(ev.col || 0))),
          };
          break;
        }
        case "word_human_replace": {
          const pIdx = Number(ev.p || 0);
          while (state.wordDoc.paragraphs.length <= pIdx) state.wordDoc.paragraphs.push("");
          const curStr = state.wordDoc.paragraphs[pIdx];
          const col = Math.max(0, Math.min(curStr.length, Number(ev.col || 0)));
          const delCount = Math.max(0, Math.min(col, Number(ev.delCount || 0)));
          const insTxt = String(ev.insertText || "");
          const delDur = Math.max(0.01, Number(ev.delDur || 0.6));
          const pauseDur = Math.max(0.0, Number(ev.pauseDur || 0.25));
          const insDur = Math.max(0.01, Number(ev.insDur || 0.8));
          const totalDur = delDur + pauseDur + insDur;
          const dt = t - ev.t;

          const head = curStr.slice(0, col);
          const tail = curStr.slice(col);
          let keptHead = head;
          let added = "";
          if (dt >= totalDur) {
            keptHead = head.slice(0, col - delCount);
            added = insTxt;
          } else if (dt < delDur) {
            const k = Math.min(delCount, Math.floor((dt / delDur) * delCount) + 1);
            keptHead = head.slice(0, col - k);
            state.wordDoc.humanActive = true;
          } else if (dt < delDur + pauseDur) {
            keptHead = head.slice(0, col - delCount);
          } else {
            keptHead = head.slice(0, col - delCount);
            const m = Math.min(insTxt.length, Math.floor(((dt - delDur - pauseDur) / insDur) * insTxt.length) + 1);
            added = insTxt.slice(0, m);
            state.wordDoc.humanActive = true;
          }
          state.wordDoc.paragraphs[pIdx] = keptHead + added + tail;
          state.wordDoc.caret1 = { visible: true, p: pIdx, col: keptHead.length + added.length };
          break;
        }
        case "word_ghost_cursor": {
          const pIdx = Number(ev.p || 0);
          while (state.wordDoc.paragraphs.length <= pIdx) state.wordDoc.paragraphs.push("");
          state.wordDoc.caret2 = {
            visible: Boolean(ev.visible),
            p: pIdx,
            col: Math.max(0, Math.min(state.wordDoc.paragraphs[pIdx].length, Number(ev.col || 0))),
          };
          break;
        }
        case "word_ghost_edit": {
          const pIdx = Number(ev.p || 0);
          while (state.wordDoc.paragraphs.length <= pIdx) state.wordDoc.paragraphs.push("");
          const curStr = state.wordDoc.paragraphs[pIdx];
          const col = Math.max(0, Math.min(curStr.length, Number(ev.col || 0)));
          const delCount = Math.max(0, Math.min(col, Number(ev.delCount || 0)));
          const insTxt = String(ev.insertText || "");
          const delDur = Math.max(0.01, Number(ev.delDur || 0.7));
          const pauseDur = Math.max(0.0, Number(ev.pauseDur || 0.2));
          const insDur = Math.max(0.01, Number(ev.insDur || 0.8));
          const flashDur = Number(ev.flashDur || 1.4);
          const totalDur = delDur + pauseDur + insDur;
          const dt = t - ev.t;

          const head = curStr.slice(0, col);
          const tail = curStr.slice(col);
          let keptHead = head;
          let added = "";
          if (dt >= totalDur) {
            keptHead = head.slice(0, col - delCount);
            added = insTxt;
          } else if (dt < delDur) {
            const k = Math.min(delCount, Math.floor((dt / delDur) * delCount) + 1);
            keptHead = head.slice(0, col - k);
            state.wordDoc.ghostActive = true;
          } else if (dt < delDur + pauseDur) {
            keptHead = head.slice(0, col - delCount);
            state.wordDoc.ghostActive = true;
          } else {
            keptHead = head.slice(0, col - delCount);
            const m = Math.min(insTxt.length, Math.floor(((dt - delDur - pauseDur) / insDur) * insTxt.length) + 1);
            added = insTxt.slice(0, m);
            state.wordDoc.ghostActive = true;
          }

          const newStr = keptHead + added + tail;
          const delta = newStr.length - curStr.length;
          state.wordDoc.paragraphs[pIdx] = newStr;
          state.wordDoc.caret2 = { visible: true, p: pIdx, col: keptHead.length + added.length };
          if (state.wordDoc.caret1.p === pIdx && state.wordDoc.caret1.col >= col) {
            state.wordDoc.caret1.col = Math.max(0, state.wordDoc.caret1.col + delta);
          }
          if (added.length > 0 && dt <= totalDur + flashDur) {
            state.wordDoc.flashRanges.push({ p: pIdx, start: keptHead.length, end: keptHead.length + added.length });
          }
          break;
        }
        case "word_ghost_append": {
          const pIdx = Number(ev.p || 0);
          const txt = String(ev.text || "");
          const dur = Math.max(0.01, Number(ev.dur || 1.2));
          const flashDur = Number(ev.flashDur || 1.1);
          while (state.wordDoc.paragraphs.length <= pIdx) state.wordDoc.paragraphs.push("");
          const dt = t - ev.t;
          const startCol = state.wordDoc.paragraphs[pIdx].length;
          let count = txt.length;
          if (dt < dur) {
            count = Math.max(0, Math.min(txt.length, Math.floor((dt / dur) * txt.length) + 1));
            state.wordDoc.ghostActive = true;
          }
          state.wordDoc.paragraphs[pIdx] += txt.slice(0, count);
          state.wordDoc.caret2 = { visible: true, p: pIdx, col: state.wordDoc.paragraphs[pIdx].length };
          if (count > 0 && dt <= dur + flashDur) {
            state.wordDoc.flashRanges.push({ p: pIdx, start: startCol, end: startCol + count });
          }
          break;
        }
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
          if (ev.mode) state.ieMode = ev.mode;
          const w = winMap.get(ev.winId || "ie_xiaonei");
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
          if (ev.clear) {
            state.errors = [];
            break;
          }
          state.errors.push({
            id: ev.id,
            x: ev.x,
            y: ev.y,
            title: ev.title,
            text: ev.text,
          });
          break;
        case "start_menu_set":
          if (ev.visible !== undefined) state.startMenu.visible = Boolean(ev.visible);
          if (ev.hoverItem !== undefined) state.startMenu.hoverItem = ev.hoverItem || "";
          if (ev.pressedItem !== undefined) state.startMenu.pressedItem = ev.pressedItem || "";
          break;
        case "shutdown_dialog_set":
          if (ev.visible !== undefined) state.shutdownDialog.visible = Boolean(ev.visible);
          if (ev.hoverBtn !== undefined) state.shutdownDialog.hoverBtn = ev.hoverBtn || "";
          if (ev.pressedBtn !== undefined) state.shutdownDialog.pressedBtn = ev.pressedBtn || "";
          break;
        case "xp_boot_set":
          if (ev.visible !== undefined) state.xpBoot.visible = Boolean(ev.visible);
          if (ev.mode !== undefined) state.xpBoot.mode = ev.mode;
          if (ev.caption !== undefined) state.xpBoot.caption = ev.caption;
          if (ev.subtext !== undefined) state.xpBoot.subtext = ev.subtext;
          break;
        case "my_computer_set":
          if (ev.hideZDrive !== undefined) state.myComputer.hideZDrive = Boolean(ev.hideZDrive);
          break;
        case "xiaonei_set":
          if (ev.view !== undefined) state.xiaonei.view = ev.view;
          if (ev.hoverNotice !== undefined) state.xiaonei.hoverNotice = Boolean(ev.hoverNotice);
          if (ev.highlightSeller !== undefined) state.xiaonei.highlightSeller = Boolean(ev.highlightSeller);
          if (ev.repliesVisible !== undefined) state.xiaonei.repliesVisible = Number(ev.repliesVisible);
          if (ev.photoGlitch !== undefined) state.xiaonei.photoGlitch = Boolean(ev.photoGlitch);
          break;
        case "bsod_purge_set": {
          const bp = state.bsodPurge;
          if (bp.dur > 0 && bp.targetProgress !== bp.startProgress) {
            const prevU = Math.max(0, Math.min(1, (ev.t - bp.t0) / bp.dur));
            bp.progress = Math.round(bp.startProgress + (bp.targetProgress - bp.startProgress) * prevU);
            bp.startProgress = bp.progress;
            bp.targetProgress = bp.progress;
            bp.dur = 0;
          }
          if (ev.visible !== undefined) bp.visible = Boolean(ev.visible);
          if (ev.progress !== undefined) {
            bp.startProgress = Number(ev.progress);
            bp.progress = Number(ev.progress);
            if (ev.targetProgress === undefined) {
              bp.targetProgress = bp.startProgress;
              bp.dur = 0;
            }
          }
          if (ev.targetProgress !== undefined) {
            bp.targetProgress = Number(ev.targetProgress);
            bp.t0 = ev.t;
            bp.dur = Number(ev.dur || 0);
            if (bp.dur <= 0) {
              bp.progress = bp.targetProgress;
              bp.startProgress = bp.targetProgress;
            }
          }
          if (ev.statusLine !== undefined) bp.statusLine = ev.statusLine;
          if (ev.doneLine !== undefined) bp.doneLine = ev.doneLine;
          if (Array.isArray(ev.logs)) bp.logs = ev.logs;
          if (ev.threatLevel !== undefined) bp.threatLevel = Number(ev.threatLevel);
          if (ev.mascotVisible !== undefined) bp.mascotVisible = Boolean(ev.mascotVisible);
          if (ev.mascotGlitch !== undefined) bp.mascotGlitch = Number(ev.mascotGlitch);
          if (ev.mascotOpacity !== undefined) bp.mascotOpacity = Number(ev.mascotOpacity);
          if (ev.bubbleVisible !== undefined) bp.bubbleVisible = Boolean(ev.bubbleVisible);
          if (ev.bubbleTitle !== undefined) bp.bubbleTitle = ev.bubbleTitle;
          if (ev.bubbleText !== undefined) bp.bubbleText = ev.bubbleText;
          if (ev.bubbleMode !== undefined) bp.bubbleMode = ev.bubbleMode;
          break;
        }
        default:
          break;
      }
    }

    if (state.bsodPurge.visible && state.bsodPurge.dur > 0 && state.bsodPurge.targetProgress !== state.bsodPurge.startProgress) {
      const u = Math.max(0, Math.min(1, (t - state.bsodPurge.t0) / state.bsodPurge.dur));
      state.bsodPurge.progress = Math.round(
        state.bsodPurge.startProgress + (state.bsodPurge.targetProgress - state.bsodPurge.startProgress) * u
      );
    }

    // Finalize camera & mascot animations at t
    state.cam = camAnim ? evalCam(camAnim, t) : camFrom;
    const mPose = mascotAnim ? evalMascot(mascotAnim, t) : mascotFrom;
    state.mascot.scale = mPose.scale;
    state.mascot.offsetX = mPose.offsetX;
    state.mascot.offsetY = mPose.offsetY;
    state.extraIcons = Array.from(extraIconMap.values());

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
      state.imeTarget = activeImeEvent.target || "";
      const imeX = activeImeEvent.x !== undefined ? Number(activeImeEvent.x) : 232;
      const imeY = activeImeEvent.y !== undefined ? Number(activeImeEvent.y) : 498;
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
          x: imeX,
          y: imeY,
        };
      } else {
        state.ime = { visible: false, pinyin: "", cands: [], active: 1, x: imeX, y: imeY };
      }
    }

    // Finalize WinRAR typing / extraction & WAV player playhead deterministically at t
    if (state.winrar.pwdTypeDur > 0 && state.winrar.pwdText.length > 0) {
      const dt = Math.max(0, t - state.winrar.pwdStartT);
      const n = Math.max(
        0,
        Math.min(
          state.winrar.pwdText.length,
          Math.floor((dt / state.winrar.pwdTypeDur) * state.winrar.pwdText.length) + (dt > 0.02 ? 1 : 0)
        )
      );
      state.winrar.pwdTyped = state.winrar.pwdText.slice(0, n);
    } else {
      state.winrar.pwdTyped = state.winrar.pwdText;
    }
    if (state.winrar.extractDur > 0) {
      state.winrar.extractPct = Math.max(0, Math.min(100, ((t - state.winrar.extractStartT) / state.winrar.extractDur) * 100));
    }
    state.wavPlayer.pos = state.wavPlayer.playing ? evalWavPos(state.wavPlayer, t) : Math.min(state.wavPlayer.duration, state.wavPlayer.startPos);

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

  function evalMascot(anim, t) {
    const p = easeValue((t - anim.t0) / anim.dur, anim.ease);
    return {
      scale: anim.from.scale + (anim.to.scale - anim.from.scale) * p,
      offsetX: anim.from.offsetX + (anim.to.offsetX - anim.from.offsetX) * p,
      offsetY: anim.from.offsetY + (anim.to.offsetY - anim.from.offsetY) * p,
    };
  }

  function evalScroll(anim, t) {
    const p = easeValue((t - anim.t0) / anim.dur, "inOutQuad");
    return anim.from + (anim.to - anim.from) * p;
  }

  function evalWavPos(wp, t) {
    const dur = wp.duration || 26.0;
    const rawPos = wp.startPos + Math.max(0, t - wp.playStartT) * (wp.rate || 1.0);
    if (!wp.autoLoop || rawPos <= wp.loopEnd) {
      return Math.min(dur, rawPos);
    }
    const span = Math.max(0.5, wp.loopEnd - wp.loopStart);
    return wp.loopStart + ((rawPos - wp.loopStart) % span);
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
    const recycleFlash = tSec <= state.recycleFlashUntil && Math.floor(tSec * 10) % 2 === 0;
    const extraSig = state.extraIcons.map((e) => `${e.id}:${e.label}`).join(",");
    const iconsKey = `${state.desktopProfile}|${state.selectedIconId || ""}|${hasRestoredOwner02}|${state.recycleFull}|${recycleFlash}|${extraSig}`;
    if (iconsKey !== lastIconsHtml) {
      lastIconsHtml = iconsKey;
      window.StudioApps.renderDesktopIcons(dom.desktopIcons, state.selectedIconId, hasRestoredOwner02, {
        profile: state.desktopProfile,
        extraIcons: state.extraIcons,
        recycleFull: state.recycleFull,
        recycleFlash,
      });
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
      dom.imeBar.style.left = `${state.ime.x}px`;
      dom.imeBar.style.top = `${state.ime.y}px`;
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

    // 8. System Tray Hidden Recording & Mute Indicator + XP Modal Dialogs
    dom.trayRecIcon.classList.toggle("hidden", !state.trayRec.visible);
    dom.trayRecBanner.classList.toggle("hidden", !state.trayRec.visible);
    if (state.trayRec.visible) {
      dom.trayRecText.textContent = state.trayRec.label;
      const pulse = 0.55 + 0.45 * Math.sin(tSec * 8.0);
      dom.trayRecBanner.querySelector(".rec-dot").style.opacity = pulse.toFixed(2);
    }

    dom.trayVolIcon.textContent = state.trayMute.muted ? "🔇" : "🔊";
    dom.trayVolIcon.classList.toggle("muted-ico", state.trayMute.muted);
    dom.trayMuteBanner.classList.toggle("hidden", !state.trayMute.bannerVisible);
    dom.trayMuteBanner.classList.toggle("unmuted-banner", !state.trayMute.muted);
    const muteDot = dom.trayMuteBanner.querySelector(".mute-dot");
    if (muteDot) {
      muteDot.textContent = state.trayMute.muted ? "🔇" : "🔊";
    }
    if (state.trayMute.bannerVisible) {
      dom.trayMuteText.textContent = state.trayMute.label;
    }

    dom.trayNetX.classList.toggle("hidden", !state.trayNet.disconnected);
    dom.trayNetBanner.classList.toggle("hidden", !state.trayNet.bannerVisible);
    if (dom.trayNetDot) {
      dom.trayNetDot.className = state.trayNet.connectedStyle ? "net-ok-dot" : "net-err-dot";
      dom.trayNetDot.textContent = state.trayNet.connectedStyle ? "✓" : "×";
    }
    if (state.trayNet.bannerVisible) {
      dom.trayNetText.textContent = state.trayNet.label;
    }

    dom.trayHwBalloon.classList.toggle("hidden", !state.trayHwBalloon.visible);
    if (state.trayHwBalloon.visible) {
      dom.trayHwBalloon.classList.toggle("urgent", state.trayHwBalloon.urgent);
      dom.trayHwTitle.textContent = state.trayHwBalloon.title;
      dom.trayHwText.innerHTML = window.StudioApps.escapeHtml(state.trayHwBalloon.text).replace(/\n/g, "<br/>");
    }

    dom.shutterLayer.classList.toggle("hidden", !state.shutter.active);
    if (state.shutter.active) {
      dom.shutterWhite.style.opacity = state.shutter.whiteAlpha.toFixed(3);
      dom.shutterVfLabel.textContent = state.shutter.label;
    }

    dom.recoveryDialog.classList.toggle("hidden", !state.recoveryDialog.visible);
    if (state.recoveryDialog.visible) {
      dom.recoveryDialog.querySelectorAll(".xp-dlg-btn").forEach((b) => {
        b.classList.toggle("hover-target", b.dataset.btn === state.recoveryDialog.hoverBtn);
        b.classList.toggle("auto-pressed", b.dataset.btn === state.recoveryDialog.pressedBtn);
      });
    }

    dom.wordSaveDialog.classList.toggle("hidden", !state.wordSaveDialog.visible);
    if (state.wordSaveDialog.visible) {
      dom.wordSaveMsg.textContent = `是否保存对“${state.wordSaveDialog.filename}”的更改？`;
      dom.wordSaveDialog.querySelectorAll(".xp-dlg-btn").forEach((b) => {
        b.classList.toggle("hover-target", b.dataset.btn === state.wordSaveDialog.hoverBtn);
        b.classList.toggle("auto-pressed", b.dataset.btn === state.wordSaveDialog.pressedBtn);
      });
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

    // 10. Desktop Mascot "Xiao Man" (Sleep Zzz / Awake-Still / Real-time Pupil Tracking / Half-Screen Crawl / Gone + Balloon)
    const m = state.mascot;
    const mascotGone = m.state === "gone";
    dom.mascotLayer.classList.toggle("hidden", mascotGone);
    if (dom.trayMascotIcon) {
      dom.trayMascotIcon.classList.toggle("hidden", mascotGone);
    }
    if (!mascotGone) {
      const jitterX = m.glitch > 0 ? Math.sin(tSec * 73.0) * 4.5 * m.glitch : 0;
      const jitterY = m.glitch > 0 ? Math.cos(tSec * 59.0) * 3.0 * m.glitch : 0;
      dom.mascotLayer.style.right = `${(22 - m.offsetX + jitterX).toFixed(1)}px`;
      dom.mascotLayer.style.bottom = `${(30 + m.offsetY + jitterY).toFixed(1)}px`;
      dom.mascotLayer.style.transform = "none";

      const wantMascotSrc = "../" + m.src;
      if (dom.mascotImg.getAttribute("src") !== wantMascotSrc) {
        dom.mascotImg.setAttribute("src", wantMascotSrc);
      }

      const isCrawlSprite = m.src.includes("mascot_crawl");
      const baseLeftX = isCrawlSprite ? 32.29 : 29.7;
      const baseRightX = isCrawlSprite ? 69.79 : 67.2;
      const baseEyeY = isCrawlSprite ? 39.0 : 39.1;

      if (m.state === "sleep") {
        const breath = 1 + 0.025 * Math.sin(tSec * 2.5);
        dom.mascotWrap.style.transform = `scale(${m.scale.toFixed(3)}, ${(m.scale * breath).toFixed(4)})`;
        dom.mascotWrap.style.transformOrigin = "bottom right";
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
        dom.mascotWrap.style.transform = `scale(${m.scale.toFixed(3)})`;
        dom.mascotWrap.style.transformOrigin = "bottom right";
        dom.mascotZzz.classList.add("hidden");
        dom.mascotEyes.classList.add("hidden");
      } else {
        dom.mascotWrap.style.transform = `scale(${m.scale.toFixed(3)})`;
        dom.mascotWrap.style.transformOrigin = "bottom right";
        dom.mascotZzz.classList.add("hidden");
        dom.mascotEyes.classList.remove("hidden");

        let offX = 0;
        let offY = 0;
        if (m.lookMode !== "viewer") {
          const targetX = m.lookMode === "word" ? 310 : state.cursor.x;
          const targetY = m.lookMode === "word" ? 275 : state.cursor.y;
          const faceX = 960 - (22 - m.offsetX) - 43 * m.scale;
          const faceY = 720 - (30 + m.offsetY) - 50 * m.scale;
          const dx = targetX - faceX;
          const dy = targetY - faceY;
          const dist = Math.hypot(dx, dy) || 1;
          const k = Math.min(1, dist / 140);
          offX = (dx / dist) * k * 4.2;
          offY = (dy / dist) * k * 2.6;
        }

        const ps = m.pupilScale || 1.0;
        dom.pupilLeft.style.left = `${(baseLeftX + offX).toFixed(2)}%`;
        dom.pupilLeft.style.top = `${(baseEyeY + offY).toFixed(2)}%`;
        dom.pupilLeft.style.transform = `translate(-50%, -50%) scale(${ps.toFixed(2)})`;
        dom.pupilRight.style.left = `${(baseRightX + offX).toFixed(2)}%`;
        dom.pupilRight.style.top = `${(baseEyeY + offY).toFixed(2)}%`;
        dom.pupilRight.style.transform = `translate(-50%, -50%) scale(${ps.toFixed(2)})`;
      }

      if (m.bubbleVisible) {
        dom.mascotBubble.classList.remove("hidden");
        dom.mascotBubble.classList.toggle("urgent", m.bubbleUrgent);
        dom.mascotBubble.classList.toggle("giant", m.bubbleGiant);
        const bubbleBottom = Math.min(485, Math.round(86 * m.scale + 10));
        dom.mascotBubble.style.bottom = `${bubbleBottom}px`;
        dom.mascotBubbleText.innerHTML = window.StudioApps.escapeHtml(m.bubbleText).replace(/\n/g, "<br/>");
      } else {
        dom.mascotBubble.classList.add("hidden");
      }
    }

    // 10b. XP Start Menu & Shutdown Dialog (Ep 06)
    dom.startMenu.classList.toggle("hidden", !state.startMenu.visible);
    if (dom.startBtn) {
      dom.startBtn.classList.toggle("pressed", state.startMenu.visible);
    }
    if (state.startMenu.visible) {
      dom.startMenu.querySelectorAll(".sm-foot-btn").forEach((el) => {
        el.classList.toggle("hover", el.dataset.sm === state.startMenu.hoverItem);
        el.classList.toggle("pressed", el.dataset.sm === state.startMenu.pressedItem);
      });
    }

    dom.shutdownDim.classList.toggle("hidden", !state.shutdownDialog.visible);
    dom.shutdownDialog.classList.toggle("hidden", !state.shutdownDialog.visible);
    if (state.shutdownDialog.visible) {
      dom.shutdownDialog.querySelectorAll(".sd-btn-col").forEach((col) => {
        col.classList.toggle("hover", col.dataset.sd === state.shutdownDialog.hoverBtn);
        col.classList.toggle("pressed", col.dataset.sd === state.shutdownDialog.pressedBtn);
      });
    }

    // 11. Custom Chinese Windows XP BSOD (Ep 01/02 standard + Ep 06 Z-kernel purge)
    const bp = state.bsodPurge;
    if (bp.visible) {
      dom.bsodLayer.classList.remove("hidden");
      dom.bsodLayer.classList.remove("ep02-capture");
      dom.bsodLayer.classList.add("ep06-purge");
      dom.bsodCore.classList.add("hidden");
      dom.bsodPurgeCore.classList.remove("hidden");

      dom.bpStatusLine.textContent = bp.statusLine;
      const pct = Math.max(0, Math.min(100, Math.round(bp.progress)));
      dom.bpPctText.textContent = `${pct}%`;
      dom.bpPctText.classList.toggle("done", pct >= 100);

      const totalSegs = 28;
      const filledSegs = Math.round((pct / 100) * totalSegs);
      let segHtml = "";
      for (let si = 0; si < totalSegs; si++) {
        const cls = si < filledSegs ? (pct >= 100 ? "bp-seg done" : "bp-seg filled") : "bp-seg";
        segHtml += `<span class="${cls}"></span>`;
      }
      dom.bpBarTrack.innerHTML = segHtml;

      if (bp.doneLine) {
        dom.bpDoneLine.classList.remove("hidden");
        dom.bpDoneLine.textContent = bp.doneLine;
      } else {
        dom.bpDoneLine.classList.add("hidden");
      }

      dom.bpLogList.innerHTML = (bp.logs || [])
        .map((ln) => {
          const cls = ln.kind === "threat" ? "threat" : ln.kind === "chkdsk" ? "chkdsk" : ln.kind === "done" ? "done" : "warn";
          return `<div class="bp-log-item ${cls}">${window.StudioApps.escapeHtml(ln.text)}</div>`;
        })
        .join("");

      dom.bpMascotCol.classList.toggle("hidden", !bp.mascotVisible);
      if (bp.mascotVisible) {
        const gx = bp.mascotGlitch > 0 ? Math.sin(tSec * 89.0) * 6.5 * bp.mascotGlitch : 0;
        const gy = bp.mascotGlitch > 0 ? Math.cos(tSec * 67.0) * 3.5 * bp.mascotGlitch : 0;
        dom.bpCatBox.style.transform = `translate(${gx.toFixed(1)}px, ${gy.toFixed(1)}px)`;
        dom.bpCatBox.style.opacity = String(Math.max(0, Math.min(1, bp.mascotOpacity)).toFixed(2));
        dom.bpCatBox.classList.toggle("glitching", bp.mascotGlitch >= 0.45);

        dom.bpBubble.classList.toggle("hidden", !bp.bubbleVisible);
        if (bp.bubbleVisible) {
          dom.bpBubble.classList.toggle("mother-mode", bp.bubbleMode === "mother");
          dom.bpBubble.classList.toggle("corrupt-mode", bp.bubbleMode === "corrupt");
          dom.bpBubbleTitle.textContent = bp.bubbleTitle || "桌面助手 · 小满";
          dom.bpBubbleText.innerHTML = window.StudioApps.escapeHtml(bp.bubbleText || "").replace(/\n/g, "<br/>");
        }
      }
    } else if (state.bsod.visible) {
      dom.bsodLayer.classList.remove("hidden");
      dom.bsodLayer.classList.remove("ep06-purge");
      dom.bsodCore.classList.remove("hidden");
      dom.bsodPurgeCore.classList.add("hidden");
      dom.bsodLayer.classList.toggle("ep02-capture", state.bsod.mode === "ep02_2331");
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
      dom.bsodLayer.classList.remove("ep02-capture");
      dom.bsodLayer.classList.remove("ep06-purge");
    }

    // 11b. XP Shutdown / BIOS Purge / Classic Boot Screen (Ep 06)
    dom.xpBootLayer.classList.toggle("hidden", !state.xpBoot.visible);
    if (state.xpBoot.visible) {
      dom.xpShutdownScreen.classList.toggle("hidden", state.xpBoot.mode !== "shutting_down");
      dom.xpBiosScreen.classList.toggle("hidden", state.xpBoot.mode !== "bios_purge");
      dom.xpBootScreen.classList.toggle("hidden", state.xpBoot.mode !== "xp_boot");
      if (state.xpBoot.mode === "shutting_down") {
        dom.xpsCaption.textContent = state.xpBoot.caption || "Windows 正在关机...";
        dom.xpsSubtext.textContent = state.xpBoot.subtext || "正在保存您的设置...";
      } else if (state.xpBoot.mode === "xp_boot") {
        const cycle = (tSec * 1.15) % 1.0;
        const leftPx = -42 + cycle * 212;
        dom.xpbBlocks.style.transform = `translateX(${leftPx.toFixed(1)}px)`;
      }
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

    const hideCursor = state.bsod.visible || state.bsodPurge.visible || state.xpBoot.visible || state.blackout;
    dom.cursorLayer.style.display = hideCursor ? "none" : "block";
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
    const timelineUrl = params.get("timeline") || "../story/ep01_timeline.json";
    const resp = await fetch(timelineUrl);
    if (!resp.ok) {
      throw new Error(`加载时间轴失败: HTTP ${resp.status} (${timelineUrl})`);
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
