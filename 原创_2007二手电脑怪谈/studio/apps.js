(() => {
  const DESKTOP_ICONS_EP01 = [
    { id: "my_computer", col: 0, row: 0, label: "我的电脑", svg: iconComputer() },
    { id: "recycle_bin", col: 0, row: 1, label: "回收站", svg: iconRecycleFull() },
    { id: "oo2008", col: 0, row: 2, label: "OO2008", svg: iconOO() },
    { id: "ie6", col: 0, row: 3, label: "Macrosoft IE", svg: iconIE() },
    { id: "ttplayer", col: 0, row: 4, label: "千千聆听", svg: iconTTPlayer() },
    { id: "kart", col: 0, row: 5, label: "跑跑卡丁车", svg: iconKart() },
    { id: "audition", col: 0, row: 6, label: "劲舞团", svg: iconAudition() },

    { id: "xiaonei_url", col: 1, row: 0, label: "校内网.url", svg: iconIE() },
    { id: "rules_txt", col: 1, row: 1, label: "卖机叮嘱.txt", svg: iconNotepad() },
    { id: "admission_jpg", col: 1, row: 2, label: "大学录取通知书.jpg", svg: iconImageFile() },
    { id: "diary_doc", col: 1, row: 3, label: "日记_2005.doc", svg: iconWordDoc() },
    { id: "restored_owner02", col: 1, row: 4, label: "02_2005_周砚_自检.jpg", svg: iconImageFile(), restoredOnly: true },
  ];

  const DESKTOP_ICONS_EP02 = [
    { id: "my_computer", col: 0, row: 0, label: "我的电脑", svg: iconComputer() },
    { id: "recycle_bin", col: 0, row: 1, label: "回收站", dynamicRecycle: true },
    { id: "oo2008", col: 0, row: 2, label: "OO2008", svg: iconOO() },
    { id: "ie6", col: 0, row: 3, label: "Macrosoft IE", svg: iconIE() },
    { id: "ttplayer", col: 0, row: 4, label: "千千聆听", svg: iconTTPlayer() },
    { id: "kart", col: 0, row: 5, label: "跑跑卡丁车", svg: iconKart() },
    { id: "audition", col: 0, row: 6, label: "劲舞团", svg: iconAudition() },

    { id: "xiaonei_url", col: 1, row: 0, label: "校内网.url", svg: iconIE() },
    { id: "rules_txt", col: 1, row: 1, label: "卖机叮嘱.txt", svg: iconNotepad() },
    { id: "admission_jpg", col: 1, row: 2, label: "大学录取通知书.jpg", svg: iconImageFile() },
    { id: "diary_doc", col: 1, row: 3, label: "日记_2005.doc", svg: iconWordDoc() },
    { id: "restored_owner02", col: 1, row: 4, label: "02_2005_周砚_自检.jpg", svg: iconImageFile() },
    { id: "shot_2331_jpg", col: 1, row: 5, label: "05_2331_桌面.jpg", svg: iconImageFile() },
  ];

  const DESKTOP_ICONS_EP03 = [
    { id: "my_computer", col: 0, row: 0, label: "我的电脑", svg: iconComputer() },
    { id: "recycle_bin", col: 0, row: 1, label: "回收站", dynamicRecycle: true },
    { id: "oo2008", col: 0, row: 2, label: "OO2008", svg: iconOO() },
    { id: "ie6", col: 0, row: 3, label: "Macrosoft IE", svg: iconIE() },
    { id: "ttplayer", col: 0, row: 4, label: "千千聆听", svg: iconTTPlayer() },
    { id: "kart", col: 0, row: 5, label: "跑跑卡丁车", svg: iconKart() },
    { id: "audition", col: 0, row: 6, label: "劲舞团", svg: iconAudition() },

    { id: "xiaonei_url", col: 1, row: 0, label: "校内网.url", svg: iconIE() },
    { id: "rules_txt", col: 1, row: 1, label: "卖机叮嘱.txt", svg: iconNotepad() },
    { id: "admission_jpg", col: 1, row: 2, label: "大学录取通知书.jpg", svg: iconImageFile() },
    { id: "diary_doc", col: 1, row: 3, label: "日记_2005.doc", svg: iconWordDoc() },
    { id: "restored_owner02", col: 1, row: 4, label: "02_2005_周砚_自检.jpg", svg: iconImageFile() },
    { id: "shot_2331_jpg", col: 1, row: 5, label: "05_2331_桌面.jpg", svg: iconImageFile() },
    { id: "help_doc_two", col: 1, row: 6, label: "求助记录_0819_两个人.doc", svg: iconWordDoc() },
  ];

  const DESKTOP_ICONS_EP04 = [
    { id: "my_computer", col: 0, row: 0, label: "我的电脑", svg: iconComputer() },
    { id: "recycle_bin", col: 0, row: 1, label: "回收站", dynamicRecycle: true },
    { id: "oo2008", col: 0, row: 2, label: "OO2008", svg: iconOO() },
    { id: "ie6", col: 0, row: 3, label: "Macrosoft IE", svg: iconIE() },
    { id: "ttplayer", col: 0, row: 4, label: "千千聆听", svg: iconTTPlayer() },
    { id: "kart", col: 0, row: 5, label: "跑跑卡丁车", svg: iconKart() },
    { id: "audition", col: 0, row: 6, label: "劲舞团", svg: iconAudition() },

    { id: "xiaonei_url", col: 1, row: 0, label: "校内网.url", svg: iconIE() },
    { id: "rules_txt", col: 1, row: 1, label: "卖机叮嘱.txt", svg: iconNotepad() },
    { id: "admission_jpg", col: 1, row: 2, label: "大学录取通知书.jpg", svg: iconImageFile() },
    { id: "diary_doc", col: 1, row: 3, label: "日记_2005.doc", svg: iconWordDoc() },
    { id: "restored_owner02", col: 1, row: 4, label: "02_2005_周砚_自检.jpg", svg: iconImageFile() },
    { id: "shot_2331_jpg", col: 1, row: 5, label: "05_2331_桌面.jpg", svg: iconImageFile() },
    { id: "help_doc_two", col: 1, row: 6, label: "求助记录_0819_两个人.doc", svg: iconWordDoc() },

    { id: "cam_empty_chair_jpg", col: 2, row: 0, label: "05_20070820_2020_此刻.jpg", svg: iconImageFile() },
    { id: "note_zhouyan_txt", col: 2, row: 1, label: "周砚_自检备注.txt", svg: iconNotepad() },
  ];

  const DESKTOP_ICONS_EP05 = [
    ...DESKTOP_ICONS_EP04,
    { id: "azhe_zdrive_jpg", col: 2, row: 2, label: "B209_NO07_Z盘截图.jpg", svg: iconImageFile() },
    { id: "minesweeper_exe", col: 2, row: 3, label: "扫雷", svg: iconMinesweeper() },
  ];

  const DESKTOP_ICONS_EP06_PRE = [
    ...DESKTOP_ICONS_EP05,
    { id: "lab_diary_txt", col: 2, row: 4, label: "2005_实验室完整日记.txt", svg: iconNotepad() },
  ];

  const DESKTOP_ICONS_EP06_CLEAN = [
    { id: "my_computer", col: 0, row: 0, label: "我的电脑", svg: iconComputer() },
    { id: "recycle_bin", col: 0, row: 1, label: "回收站", dynamicRecycle: true },
    { id: "oo2008", col: 0, row: 2, label: "OO2008", svg: iconOO() },
    { id: "ie6", col: 0, row: 3, label: "Macrosoft IE", svg: iconIE() },
    { id: "ttplayer", col: 0, row: 4, label: "千千聆听", svg: iconTTPlayer() },
    { id: "kart", col: 0, row: 5, label: "跑跑卡丁车", svg: iconKart() },
    { id: "audition", col: 0, row: 6, label: "劲舞团", svg: iconAudition() },

    { id: "xiaonei_url", col: 1, row: 0, label: "校内网.url", svg: iconIE() },
    { id: "admission_jpg", col: 1, row: 1, label: "大学录取通知书.jpg", svg: iconImageFile() },
  ];

  const RECYCLE_FILES = [
    {
      id: "file_01",
      name: "01_2004_陈浩_照片.jpg",
      origin: "C:\\Documents and Settings\\User01\\桌面",
      deletedAt: "2004-11-09 23:29",
      size: "148 KB",
      future: false,
    },
    {
      id: "file_02",
      name: "02_2005_周砚_自检.jpg",
      origin: "C:\\Documents and Settings\\User02\\桌面",
      deletedAt: "2005-06-14 23:28",
      size: "162 KB",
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
      id: "file_05",
      name: "05_2331_桌面.jpg",
      origin: "C:\\Documents and Settings\\Administrator\\桌面",
      deletedAt: "2007-08-18 23:31",
      size: "312 KB",
      future: true,
    },
  ];

  const RULES_TXT_HTML = [
    "丫头，这机子 650 卖你真没挣钱，旧板子娇气，照下面几条用能再撑三年：",
    "",
    "<span class='rule-num'>1. 千万别重装系统，也别格式化 D 盘。</span>（主板上过网吧还原卡锁，一重装彻底点不亮）",
    "",
    "<span class='rule-num'>2. 每天晚上 23:30 之前必须关机。</span>要是点完关机屏幕还亮着蓝屏，直接拔插头，千万别盯着蓝屏上的字看。",
    "",
    "<span class='rule-num'>3. 右下角那个老版桌面助手“小满”不要右键退出，也别给它改名。</span>要是它半夜突然不打呼噜了、眼珠子跟着你鼠标转，别慌，把窗口都最小化，打开音乐播放器听两首歌它就睡回去。",
    "",
    "<span class='rule-num'>4. 要是回收站里莫名其妙多出你没删过的文件，或者桌面多出你没拍过的图，千万别点“清空回收站”</span>——右键点“还原”，系统自检完自己就收走了。",
    "",
    "<span class='rule-num'>5. 不管谁在 OO 里问你“这电脑现在谁在用”，别打真名</span>，随便编个网名糊弄过去就行。",
    "",
    "—— 赛博数码城二楼 B209 老陈（二手主机 质保七天 概不退换）"
  ].join("\n");

  function iconComputer() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <rect x="4" y="4" width="24" height="17" rx="2" fill="#BFD9FF" stroke="#1E4B9B" stroke-width="1.8"/>
      <rect x="7" y="7" width="18" height="11" fill="#2A73D9"/>
      <rect x="12" y="21" width="8" height="4" fill="#A6ADBA"/>
      <rect x="7" y="25" width="18" height="3" rx="1" fill="#D5D8E0" stroke="#5A6373" stroke-width="1"/>
    </svg>`;
  }

  function iconRecycleEmpty() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <polygon points="7,9 25,9 22,28 10,28" fill="rgba(218,238,255,0.72)" stroke="#2E63A6" stroke-width="1.6"/>
      <line x1="12" y1="12" x2="13" y2="25" stroke="#5B8AC7" stroke-width="1.2"/>
      <line x1="16" y1="12" x2="16" y2="25" stroke="#5B8AC7" stroke-width="1.2"/>
      <line x1="20" y1="12" x2="19" y2="25" stroke="#5B8AC7" stroke-width="1.2"/>
      <path d="M13 18 L19 18 L17 22 Z" fill="#279B48"/>
    </svg>`;
  }

  function iconRecycleFull() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <polygon points="9,6 15,3 19,8 12,10" fill="#FFFFFF" stroke="#6E7B8B" stroke-width="1"/>
      <polygon points="16,4 23,6 21,11 15,9" fill="#FFF9D9" stroke="#6E7B8B" stroke-width="1"/>
      <polygon points="7,9 25,9 22,28 10,28" fill="rgba(210,235,255,0.85)" stroke="#2E63A6" stroke-width="1.6"/>
      <line x1="12" y1="13" x2="13" y2="25" stroke="#5B8AC7" stroke-width="1.2"/>
      <line x1="16" y1="13" x2="16" y2="25" stroke="#5B8AC7" stroke-width="1.2"/>
      <line x1="20" y1="13" x2="19" y2="25" stroke="#5B8AC7" stroke-width="1.2"/>
      <path d="M13 18 L19 18 L17 22 Z" fill="#279B48"/>
    </svg>`;
  }

  function iconOO() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <ellipse cx="16" cy="17" rx="9" ry="11" fill="#1C222B"/>
      <ellipse cx="16" cy="19" rx="6" ry="7.5" fill="#FFFFFF"/>
      <circle cx="13.2" cy="11.5" r="1.8" fill="#FFFFFF"/>
      <circle cx="18.8" cy="11.5" r="1.8" fill="#FFFFFF"/>
      <circle cx="13.5" cy="11.7" r="0.9" fill="#000000"/>
      <circle cx="18.5" cy="11.7" r="0.9" fill="#000000"/>
      <polygon points="13,14.5 19,14.5 16,17" fill="#FF9E1B"/>
      <rect x="9" y="16" width="14" height="3" rx="1" fill="#E02424"/>
      <rect x="18" y="18" width="3.5" height="6" rx="1" fill="#E02424"/>
    </svg>`;
  }

  function iconIE() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="11" fill="#2884F4" stroke="#0B4BA8" stroke-width="1.5"/>
      <ellipse cx="16" cy="16" rx="14" ry="5.5" transform="rotate(-28 16 16)" fill="none" stroke="#FFD75E" stroke-width="2.1"/>
      <text x="16" y="21" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="18" fill="#FFFFFF">e</text>
    </svg>`;
  }

  function iconTTPlayer() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <rect x="4" y="4" width="24" height="24" rx="5" fill="#189B62" stroke="#0D5C38" stroke-width="1.5"/>
      <path d="M12 22 V10 L22 8 V20" fill="none" stroke="#FFFFFF" stroke-width="2.3"/>
      <circle cx="10.5" cy="22" r="2.6" fill="#FFFFFF"/>
      <circle cx="20.5" cy="20" r="2.6" fill="#FFFFFF"/>
    </svg>`;
  }

  function iconKart() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="12" fill="#E53935" stroke="#8E1515" stroke-width="1.5"/>
      <circle cx="16" cy="16" r="6" fill="#FFF59D"/>
      <text x="16" y="19.5" text-anchor="middle" font-size="9" font-weight="bold" fill="#B71C1C">KART</text>
    </svg>`;
  }

  function iconAudition() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <rect x="4" y="4" width="24" height="24" rx="5" fill="#AB47BC" stroke="#6A1B9A" stroke-width="1.5"/>
      <text x="16" y="21" text-anchor="middle" font-size="14" font-weight="bold" fill="#FFF176">AU</text>
    </svg>`;
  }

  function iconNotepad() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <rect x="6" y="4" width="20" height="25" rx="1.5" fill="#FFFFFF" stroke="#3665A6" stroke-width="1.5"/>
      <rect x="6" y="4" width="20" height="5" fill="#4BA3E3"/>
      <line x1="9" y1="13" x2="23" y2="13" stroke="#7B8FA8" stroke-width="1.3"/>
      <line x1="9" y1="17" x2="23" y2="17" stroke="#7B8FA8" stroke-width="1.3"/>
      <line x1="9" y1="21" x2="19" y2="21" stroke="#7B8FA8" stroke-width="1.3"/>
    </svg>`;
  }

  function iconImageFile() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <rect x="5" y="4" width="22" height="24" fill="#FFFFFF" stroke="#5D7496" stroke-width="1.4"/>
      <rect x="8" y="7" width="16" height="14" fill="#9ED3FF"/>
      <circle cx="12" cy="11" r="2" fill="#FFE066"/>
      <polygon points="8,21 14,14 18,18 21,15 24,21" fill="#3B9E54"/>
    </svg>`;
  }

  function iconWordDoc() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <rect x="6" y="3" width="20" height="26" fill="#FFFFFF" stroke="#1E4E9C" stroke-width="1.5"/>
      <rect x="4" y="9" width="14" height="14" rx="1.5" fill="#1E57B8"/>
      <text x="11" y="20" text-anchor="middle" font-size="12" font-weight="bold" fill="#FFFFFF">W</text>
      <line x1="19" y1="12" x2="23" y2="12" stroke="#6E89B5" stroke-width="1.3"/>
      <line x1="19" y1="16" x2="23" y2="16" stroke="#6E89B5" stroke-width="1.3"/>
      <line x1="9" y1="25" x2="23" y2="25" stroke="#6E89B5" stroke-width="1.3"/>
    </svg>`;
  }

  function iconMinesweeper() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <rect x="3" y="3" width="26" height="26" fill="#C6C6C6" stroke="#7A7A7A" stroke-width="1.5"/>
      <polyline points="4,28 4,4 28,4" fill="none" stroke="#FFFFFF" stroke-width="2"/>
      <line x1="16" y1="6" x2="16" y2="26" stroke="#111111" stroke-width="2.2"/>
      <line x1="6" y1="16" x2="26" y2="16" stroke="#111111" stroke-width="2.2"/>
      <line x1="9" y1="9" x2="23" y2="23" stroke="#111111" stroke-width="2"/>
      <line x1="23" y1="9" x2="9" y2="23" stroke="#111111" stroke-width="2"/>
      <circle cx="16" cy="16" r="7" fill="#161616"/>
      <rect x="12.5" y="12.5" width="3" height="3" fill="#FFFFFF"/>
    </svg>`;
  }

  function iconWinRAR() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <rect x="5" y="4" width="22" height="7" rx="1.5" fill="#9E2A8B" stroke="#4D1143" stroke-width="1.2"/>
      <rect x="5" y="12" width="22" height="7" rx="1.5" fill="#1E6FD9" stroke="#0F3A75" stroke-width="1.2"/>
      <rect x="5" y="20" width="22" height="7" rx="1.5" fill="#2A9D49" stroke="#145626" stroke-width="1.2"/>
      <rect x="13" y="3" width="6" height="26" fill="#C7962E" stroke="#6E4E0B" stroke-width="1"/>
      <rect x="14.2" y="13.5" width="3.6" height="4" fill="#FFF3B0" stroke="#6E4E0B" stroke-width="0.8"/>
    </svg>`;
  }

  function iconWavFile() {
    return `<svg width="32" height="32" viewBox="0 0 32 32">
      <rect x="5" y="3" width="22" height="26" rx="1.5" fill="#FFFFFF" stroke="#4B6C94" stroke-width="1.5"/>
      <polygon points="9,14 13,14 17,10 17,22 13,18 9,18" fill="#1B6EC2"/>
      <path d="M19.5 12.5 Q22.5 16 19.5 19.5" fill="none" stroke="#1EA84B" stroke-width="1.8"/>
      <path d="M22 10 Q26 16 22 22" fill="none" stroke="#1EA84B" stroke-width="1.6"/>
    </svg>`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function iconByKind(kind) {
    switch (kind) {
      case "word":
        return iconWordDoc();
      case "image":
        return iconImageFile();
      case "notepad":
        return iconNotepad();
      case "rar":
        return iconWinRAR();
      case "wav":
        return iconWavFile();
      case "minesweeper":
        return iconMinesweeper();
      default:
        return iconWordDoc();
    }
  }

  function iconFolder(danger) {
    const fill = danger ? "#FFCE5C" : "#F8D56B";
    const stroke = danger ? "#A8201A" : "#B8841D";
    return `<svg width="38" height="34" viewBox="0 0 38 34">
      <path d="M3 8 C3 6 4.5 5 6.5 5 H15 L18 9 H33 C34.5 9 35.5 10 35.5 11.5 V28.5 C35.5 30 34.5 31 33 31 H5.5 C4 31 3 30 3 28.5 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
      <path d="M3 13 H35.5" stroke="${stroke}" stroke-width="1.1" opacity="0.6"/>
    </svg>`;
  }

  function iconDrive(isCd) {
    if (isCd) {
      return `<svg width="36" height="32" viewBox="0 0 36 32">
        <rect x="4" y="13" width="28" height="14" rx="2" fill="#E3E8F0" stroke="#4D5F78" stroke-width="1.5"/>
        <circle cx="18" cy="12" r="9" fill="#C7E4FF" stroke="#3670B8" stroke-width="1.4"/>
        <circle cx="18" cy="12" r="2.8" fill="#FFFFFF" stroke="#3670B8" stroke-width="1.2"/>
      </svg>`;
    }
    return `<svg width="36" height="32" viewBox="0 0 36 32">
      <rect x="4" y="9" width="28" height="17" rx="2.5" fill="#DFE6EF" stroke="#465872" stroke-width="1.6"/>
      <rect x="7" y="12" width="22" height="7" fill="#F8FAFC" stroke="#8A9BB3" stroke-width="1"/>
      <circle cx="26" cy="22" r="1.8" fill="#2CB546"/>
    </svg>`;
  }

  function renderDesktopIcons(container, selectedId, hasRestoredOwner02, opts) {
    const o = opts || {};
    const profile = o.profile || "ep01";
    const baseList =
      profile === "ep06_clean"
        ? DESKTOP_ICONS_EP06_CLEAN
        : profile === "ep06_pre"
          ? DESKTOP_ICONS_EP06_PRE
          : profile === "ep05"
            ? DESKTOP_ICONS_EP05
            : profile === "ep04"
              ? DESKTOP_ICONS_EP04
              : profile === "ep03"
                ? DESKTOP_ICONS_EP03
                : profile === "ep02"
                  ? DESKTOP_ICONS_EP02
                  : DESKTOP_ICONS_EP01;
    const extras = Array.isArray(o.extraIcons) ? o.extraIcons : [];
    const recycleFull = o.recycleFull !== undefined ? o.recycleFull : true;
    const recycleFlash = Boolean(o.recycleFlash);

    let html = "";
    for (const ic of baseList) {
      if (ic.restoredOnly && !hasRestoredOwner02) continue;
      const left = 10 + ic.col * 88;
      const top = 16 + ic.row * 88;
      const sel = ic.id === selectedId ? " selected" : "";
      const flash = ic.id === "recycle_bin" && recycleFlash ? " recycle-flash" : "";
      const art = ic.dynamicRecycle ? (recycleFull ? iconRecycleFull() : iconRecycleEmpty()) : ic.svg;
      html += `<div class="desk-icon${sel}${flash}" style="left:${left}px;top:${top}px;">
        <div class="ico-art">${art}</div>
        <div class="ico-label">${escapeHtml(ic.label)}</div>
      </div>`;
    }
    for (const ex of extras) {
      const left = 10 + ex.col * 88;
      const top = 16 + ex.row * 88;
      const sel = ex.id === selectedId ? " selected" : "";
      html += `<div class="desk-icon${sel}" style="left:${left}px;top:${top}px;">
        <div class="ico-art">${iconByKind(ex.kind)}</div>
        <div class="ico-label">${escapeHtml(ex.label)}</div>
      </div>`;
    }
    container.innerHTML = html;
  }

  function renderNotepadRulesBody(winState) {
    const scrollTop = Number(winState.scrollTop || 0);
    const maxScroll = 260;
    const ratio = Math.max(0, Math.min(1, scrollTop / maxScroll));
    const thumbTop = Math.round(ratio * 190);
    return `
      <div class="xp-menubar">
        <span>文件(F)</span><span>编辑(E)</span><span>格式(O)</span><span>查看(V)</span><span>帮助(H)</span>
      </div>
      <div class="notepad-wrap">
        <div class="notepad-content">
          <div style="transform: translateY(-${scrollTop.toFixed(1)}px);">${RULES_TXT_HTML}</div>
        </div>
        <div class="xp-vscroll">
          <div class="xp-scroll-btn">▲</div>
          <div class="xp-scroll-track">
            <div class="xp-scroll-thumb" style="top:${thumbTop}px;height:74px;"></div>
          </div>
          <div class="xp-scroll-btn">▼</div>
        </div>
      </div>`;
  }

  function renderNotepadHijackBody(winState) {
    const typed = escapeHtml(winState.autoText || "").replace(/\n/g, "<br/>");
    return `
      <div class="xp-menubar">
        <span>文件(F)</span><span>编辑(E)</span><span>格式(O)</span><span>查看(V)</span><span>帮助(H)</span>
      </div>
      <div class="notepad-wrap">
        <div class="notepad-content notepad-hijack-text">${typed}<span class="typing-caret"></span></div>
        <div class="xp-vscroll">
          <div class="xp-scroll-btn">▲</div>
          <div class="xp-scroll-track">
            <div class="xp-scroll-thumb" style="top:2px;height:140px;"></div>
          </div>
          <div class="xp-scroll-btn">▼</div>
        </div>
      </div>`;
  }

  function formatVideoClock(baseClock, elapsedSec) {
    const parts = String(baseClock || "21:14:18").split(":").map((n) => parseInt(n, 10) || 0);
    const total = parts[0] * 3600 + parts[1] * 60 + parts[2] + Math.max(0, Math.floor(elapsedSec || 0));
    const hh = String(Math.floor(total / 3600) % 24).padStart(2, "0");
    const mm = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
    const ss = String(total % 60).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }

  function renderOOVideoPane(vid, peerName, tSec) {
    const mode = vid.mode || "live";
    const src = vid.src ? "../" + vid.src : "";
    const altSrc = vid.altSrc ? "../" + vid.altSrc : src;
    let screenInner = "";
    let statusLine = "连接状态：正常 (42 ms)";
    let meterHtml = "";

    if (mode === "connecting") {
      const dots = ".".repeat((Math.floor(tSec * 3) % 3) + 1);
      screenInner = `
        <div class="oo-vid-connecting">
          <div class="oo-vid-conn-ico">🎥</div>
          <div>正在接通 ${escapeHtml(peerName)} 的视频${dots}</div>
          <div class="oo-vid-conn-sub">USB 30万像素 · 320×240</div>
        </div>`;
      statusLine = "正在协商 UDP 视频通道...";
    } else if (mode === "live") {
      const step = Math.floor(tSec * 15);
      const dx = (Math.sin(step * 0.73) * 0.85).toFixed(2);
      const dy = (Math.cos(step * 0.51) * 0.65).toFixed(2);
      const clk = formatVideoClock(vid.clockBase || "21:14:18", tSec - (vid.clockStartT || 0));
      const dotOn = Math.floor(tSec * 2) % 2 === 0;
      const bars = [];
      for (let i = 0; i < 8; i++) {
        const h = Math.round(3 + 9 * Math.abs(Math.sin(tSec * 9.5 + i * 0.8)));
        bars.push(`<span class="oo-vu-bar" style="height:${h}px;"></span>`);
      }
      meterHtml = `<div class="oo-vu-meter" title="对方麦克风电平">${bars.join("")}</div>`;
      screenInner = `
        <img class="oo-vid-img" src="${src}" alt="video" style="transform:translate(${dx}px,${dy}px) scale(1.02);" />
        <div class="oo-vid-scan"></div>
        <div class="oo-vid-badge live"><span class="oo-live-dot${dotOn ? "" : " dim"}"></span>LIVE · 15 fps</div>
        <div class="oo-vid-osd">${clk} · 320×240</div>`;
      statusLine = vid.statusText || "视频通话中 · B209_NO.07 · 42 ms";
    } else if (mode === "glitch") {
      const flashAlt = Math.floor(tSec * 18) % 2 === 0;
      const useSrc = flashAlt ? altSrc : src;
      const gx = (Math.sin(tSec * 91.0) * 6.0).toFixed(1);
      const clk = vid.freezeClock || "21:15:08";
      screenInner = `
        <img class="oo-vid-img glitch-img" src="${useSrc}" alt="video-glitch" style="transform:translateX(${gx}px) scale(1.04);" />
        <div class="oo-vid-tear-band b1"></div>
        <div class="oo-vid-tear-band b2"></div>
        <div class="oo-vid-tear-band b3"></div>
        <div class="oo-vid-badge frozen">⚠ 信号撕裂 · 丢包 98%</div>
        <div class="oo-vid-osd frozen-osd">${clk} · SYNC ERR</div>`;
      statusLine = "警告：对方回收站隔离异常，视频帧丢包！";
    } else {
      // frozen
      const clk = vid.freezeClock || "21:15:08";
      screenInner = `
        <img class="oo-vid-img frozen-img" src="${src}" alt="video-frozen" />
        <div class="oo-vid-tear-static t1"></div>
        <div class="oo-vid-tear-static t2"></div>
        <div class="oo-vid-badge frozen">■ 0 fps · 画面已静止</div>
        <div class="oo-vid-osd frozen-osd">${clk} [已冻结]</div>`;
      statusLine = vid.statusText || "视频画面已卡死 (0 fps · 无音频输入)";
      meterHtml = `<div class="oo-vu-meter flat"><span class="oo-vu-bar" style="height:2px;"></span><span class="oo-vu-bar" style="height:2px;"></span><span class="oo-vu-bar" style="height:2px;"></span><span class="oo-vu-bar" style="height:2px;"></span><span class="oo-vu-bar" style="height:2px;"></span></div>`;
    }

    const extraNote = vid.banner
      ? `<div class="oo-vid-alert">${escapeHtml(vid.banner)}</div>`
      : "";

    return `
      <div class="oo-video-col">
        <div class="oo-vid-card">
          <div class="oo-vid-hdr">
            <span>🎥 对方视频 · ${escapeHtml(peerName)}</span>
            ${meterHtml}
          </div>
          <div class="oo-vid-screen ${mode}">
            ${screenInner}
          </div>
          <div class="oo-vid-status ${mode === "frozen" || mode === "glitch" ? "danger" : ""}">${escapeHtml(statusLine)}</div>
          ${extraNote}
        </div>
        <div class="oo-vid-local">
          <div class="oo-vid-local-title">本地视频（柠檬味汽水）</div>
          <div class="oo-vid-local-body">物理 USB 摄像头：未连接<br/>麦克风输入：已拔除</div>
        </div>
        <div class="oo-vid-actions">
          <span class="oo-btn">拍照</span>
          <span class="oo-btn">静音</span>
          <span class="oo-btn">挂断</span>
        </div>
      </div>`;
  }

  function renderOOChatBody(winState, appData, tSec) {
    const msgs =
      (appData.ooMessagesByWin && appData.ooMessagesByWin[winState.id]) ||
      (winState.id === "oo_chat" ? appData.ooMessages : []) ||
      [];
    const peerName = winState.peerName || "小丸子";
    const peerId = winState.peerId || "372910482";
    const peerSig = winState.peerSig || "签名：暑假快结束了呜呜呜，不想军训！！";
    const peerAvatar = winState.peerAvatar || "🍒";
    const peerOffline = Boolean(winState.peerOffline);
    const peerShow = winState.peerShow || "OO秀 · 夏日甜心";
    const peerFig = winState.peerFig || "👧✨";

    const msgsHtml = msgs
      .map((m) => {
        if (m.role === "sys_error") {
          return `<div class="oo-msg-item sys_error">
            <span class="oo-sys-ico">!</span>
            <span>${escapeHtml(m.text)}</span>
          </div>`;
        }
        if (m.role === "sys_info") {
          return `<div class="oo-msg-item sys_info">
            <span>🎥 ${escapeHtml(m.text)}</span>
          </div>`;
        }
        if (m.role === "file_card") {
          return `<div class="oo-file-card">
            <div class="oo-file-ico">🖼</div>
            <div class="oo-file-meta">
              <div class="oo-file-name">${escapeHtml(m.text)}</div>
              <div class="oo-file-sub">${escapeHtml(m.sender || "传输完成 · 已保存至桌面")}</div>
            </div>
            <span class="oo-file-open">打开</span>
          </div>`;
        }
        const cls = ["oo-msg-item", m.role, m.creepy ? "creepy-msg" : ""].filter(Boolean).join(" ");
        return `<div class="${cls}">
          <div class="oo-msg-hdr">${escapeHtml(m.sender)} ${escapeHtml(m.time)}</div>
          <div class="oo-msg-txt">${escapeHtml(m.text)}</div>
        </div>`;
      })
      .join("");

    const typing = appData.ooTyping && appData.ooTyping[winState.id];
    const typingDots = ".".repeat((Math.floor((tSec || 0) * 3) % 3) + 1);
    const typingHtml =
      typing && typing.visible
        ? `<div class="oo-typing-bar"><span class="oo-typing-ico">✎</span><span>${escapeHtml(typing.text || `${peerName} 正在输入`)}${typingDots}</span></div>`
        : "";

    const showDraft = !appData.imeTarget || appData.imeTarget === winState.id;
    const draft = showDraft ? escapeHtml(appData.imeCommitted || "") : "";
    const vid = appData.ooVideo && appData.ooVideo[winState.id];
    const rightColHtml =
      vid && vid.visible
        ? renderOOVideoPane(vid, peerName, tSec || 0)
        : `<div class="oo-show-col">
            <div class="oo-show-card">
              <div class="oo-show-figure">${peerFig}</div>
              <div><b>${escapeHtml(peerName)}</b></div>
              <div>${escapeHtml(peerShow)}</div>
            </div>
            <div class="oo-show-card">
              <div class="oo-show-figure">🍋🥤</div>
              <div><b>柠檬味汽水</b></div>
              <div>等级：☀🌙⭐</div>
            </div>
          </div>`;

    const historyCls = winState.autoScroll ? "oo-history oo-history-bottom" : "oo-history";
    const historyInner = winState.autoScroll ? `<div class="oo-history-inner">${msgsHtml}</div>` : msgsHtml;
    return `
      <div class="oo-root">
        <div class="oo-banner">
          <div class="oo-avatar${peerOffline ? " offline" : ""}">${peerAvatar}</div>
          <div class="oo-peer-meta">
            <div class="oo-peer-name">${escapeHtml(peerName)} (${escapeHtml(peerId)})${peerOffline ? `<span class="oo-offline-tag">离线</span>` : ""}</div>
            <div class="oo-peer-sig">${escapeHtml(peerSig)}</div>
          </div>
        </div>
        <div class="oo-main">
          <div class="oo-chat-col">
            <div class="${historyCls}">${historyInner}</div>
            ${typingHtml}
            <div class="oo-toolbar">
              <span><b>A</b> 字体</span><span>😊 表情</span><span>⚡ 闪屏振动</span><span>🎥 视频</span><span>📁 传文件</span>
            </div>
            <div class="oo-input-box">${draft}<span class="typing-caret"></span></div>
            <div class="oo-footer">
              <span>当前登录：柠檬味汽水（倒计时12天，去新城市！）</span>
              <div>
                <span class="oo-btn">关闭(C)</span>
                <span class="oo-btn"><b>发送(S)</b></span>
              </div>
            </div>
          </div>
          ${rightColHtml}
        </div>
      </div>`;
  }

  function renderIETiebaBody(appData, tSec) {
    const addr = escapeHtml(appData.ieAddress || "http://tieba.beijiang.net/f?kw=赛博数码城");
    const tb = appData.tieba || { view: "board", searchQuery: "", rows: [], highlightRowId: null, composerOpen: false, draftTitle: "", draftBody: "", phoneNumber: "", phoneChecked: false, threadTitle: "", posts: [] };

    if (!appData.ieLoaded) {
      return `
        <div class="xp-menubar"><span>文件(F)</span><span>编辑(E)</span><span>查看(V)</span><span>收藏(A)</span><span>工具(T)</span><span>帮助(H)</span></div>
        <div class="ie-toolbar">
          <div class="ie-nav-btns"><span>⬅ 后退</span><span>➡ 前进</span><span>✖ 停止</span><span>⟳ 刷新</span><span>🏠 主页</span></div>
          <div class="ie-addr-row">
            <span>地址(D)</span>
            <div class="ie-addr-input">${addr}<span class="typing-caret"></span></div>
            <span class="ie-go-btn">转到</span>
          </div>
        </div>
        <div class="ie-viewport" style="background:#FFFFFF;padding:18px;color:#666;">正在打开网页 ${addr} ...</div>`;
    }

    let pageHtml = "";
    if (tb.view === "phone_check") {
      const resultHtml = tb.phoneChecked
        ? `<div class="tel-res-card danger">
            <div class="tel-res-hdr">查询结果：号码状态异常（已停机销户）</div>
            <div class="tel-res-grid">
              <div><b>查询号码：</b><span class="tel-num-hi">${escapeHtml(tb.phoneNumber || "139-0471-2098")}</span></div>
              <div><b>归属地：</b>北方省城 · 全球通</div>
              <div><b>当前状态：</b><span class="tel-status-dead">空号 / 已注销</span></div>
              <div><b>销户时间：</b><span class="tel-status-dead">2007-08-19 14:22:09</span></div>
            </div>
            <div class="tel-res-note">系统提示：该号码已由原机主在赛博数码城营业厅办理销户手续，无法呼入、呼出或接收短信。</div>
          </div>`
        : `<div class="tel-res-card">请输入 11 位本省手机号码点击“立即查验”。</div>`;

      pageHtml = `
        <div class="tel-topbar">
          <div class="tel-logo">北方移动 · 本地号码状态查验台</div>
          <div class="tel-sub">2007 在线营业厅 | 服务热线 10086</div>
        </div>
        <div class="tel-wrap">
          <div class="tel-box">
            <div class="tel-box-title">手机号码在网状态 / 空号注销实时查询</div>
            <div class="tel-form-row">
              <span>手机号码：</span>
              <div class="tel-input">${escapeHtml(tb.phoneNumber || "")}<span class="typing-caret"></span></div>
              <span class="tel-btn">立即查验</span>
            </div>
            ${resultHtml}
          </div>
          <div class="tel-back-tip">关联来源：赛博数码城二楼 B209 摊主老陈收据预留手机（2007-08-18 手写）</div>
        </div>`;
    } else if (tb.view === "thread") {
      const postsHtml = (tb.posts || [])
        .map((p, idx) => {
          const isNew = Boolean(p.isNew);
          const flash = isNew && tSec <= (tb.replyFlashUntil || -1) && Math.floor(tSec * 8) % 2 === 0;
          return `<div class="tb-post${isNew ? " new-reply" : ""}${flash ? " reply-flash" : ""}">
            <div class="tb-post-author">
              <div class="tb-author-ico">${p.avatar || "🙂"}</div>
              <div class="tb-author-name">${escapeHtml(p.author)}</div>
              <div class="tb-author-tag">${idx === 0 ? "楼主" : `${idx + 1}楼`}</div>
            </div>
            <div class="tb-post-main">
              <div class="tb-post-body">${escapeHtml(p.body).replace(/\n/g, "<br/>")}</div>
              <div class="tb-post-foot"><span>发表于 ${escapeHtml(p.time)}</span><span>回复此楼 | 引用</span></div>
            </div>
          </div>`;
        })
        .join("");

      pageHtml = `
        <div class="tb-topbar">
          <div class="tb-brand"><span class="tb-logo">本地贴吧</span><span class="tb-bar-name">赛博数码城吧</span></div>
          <div class="tb-stats">主题数: 4,822 ｜ 贴子数: 39,106 ｜ <span>返回赛博数码城吧</span></div>
        </div>
        <div class="tb-thread-hdr">
          <span class="tb-thread-title">${escapeHtml(tb.threadTitle || "")}</span>
          <span class="tb-thread-cnt">共 ${(tb.posts || []).length} 楼</span>
        </div>
        <div class="tb-thread-body">${postsHtml}</div>`;
    } else {
      const rowsHtml = (tb.rows || [])
        .map((r) => {
          const cls = [
            "tb-row",
            r.danger ? "danger-row" : "",
            r.id === tb.highlightRowId ? "hi-row" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return `<div class="${cls}">
            <span class="tb-col-rep">${escapeHtml(r.replies)}</span>
            <span class="tb-col-title">${r.tag ? `<span class="tb-tag${r.danger ? " danger" : ""}">${escapeHtml(r.tag)}</span>` : ""}${escapeHtml(r.title)}</span>
            <span class="tb-col-author">${escapeHtml(r.author)}</span>
            <span class="tb-col-time">${escapeHtml(r.time)}</span>
          </div>`;
        })
        .join("");

      const draftTitleText =
        appData.imeTarget === "tieba_title" ? appData.imeCommitted || tb.draftTitle || "" : tb.draftTitle || "";
      const composerHtml = tb.composerOpen
        ? `<div class="tb-composer">
            <div class="tb-comp-hdr">发表新贴 · 当前用户：<b>柠檬味汽水</b></div>
            <div class="tb-comp-row">
              <span>标 题：</span>
              <div class="tb-comp-input">${escapeHtml(draftTitleText)}<span class="typing-caret"></span></div>
              <span class="tb-submit-btn">发表贴子</span>
            </div>
          </div>`
        : "";

      pageHtml = `
        <div class="tb-topbar">
          <div class="tb-brand"><span class="tb-logo">本地贴吧</span><span class="tb-bar-name">赛博数码城吧</span></div>
          <div class="tb-stats">主题数: 4,821 ｜ 贴子数: 39,104 ｜ 吧主: 硬件老张</div>
        </div>
        <div class="tb-search-strip">
          <span>吧内搜索：</span>
          <div class="tb-search-input">${escapeHtml(tb.searchQuery || "")}${tb.searchActive ? `<span class="typing-caret"></span>` : ""}</div>
          <span class="tb-sbtn">吧内搜索</span>
          <span class="tb-sbtn secondary">查老陈手机状态</span>
          <span class="tb-sbtn primary">＋发表新贴</span>
        </div>
        <div class="tb-table">
          <div class="tb-table-hdr">
            <span class="tb-col-rep">回复</span>
            <span class="tb-col-title">标题（搜索关键字：${escapeHtml(tb.searchQuery || "全部")}）</span>
            <span class="tb-col-author">作者</span>
            <span class="tb-col-time">最后回复</span>
          </div>
          ${rowsHtml}
        </div>
        ${composerHtml}`;
    }

    return `
      <div class="xp-menubar"><span>文件(F)</span><span>编辑(E)</span><span>查看(V)</span><span>收藏(A)</span><span>工具(T)</span><span>帮助(H)</span></div>
      <div class="ie-toolbar">
        <div class="ie-nav-btns"><span>⬅ 后退</span><span>➡ 前进</span><span>✖ 停止</span><span>⟳ 刷新</span><span>🏠 主页</span></div>
        <div class="ie-addr-row">
          <span>地址(D)</span>
          <div class="ie-addr-input">${addr}</div>
          <span class="ie-go-btn">转到</span>
        </div>
      </div>
      <div class="ie-viewport tb-viewport">${pageHtml}</div>`;
  }

  function renderIEXiaoneiBody(appData, tSec) {
    if (appData.ieMode === "tieba") {
      return renderIETiebaBody(appData, tSec || 0);
    }
    const addr = escapeHtml(appData.ieAddress || "about:blank");
    if (!appData.ieLoaded) {
      return `
        <div class="xp-menubar"><span>文件(F)</span><span>编辑(E)</span><span>查看(V)</span><span>收藏(A)</span><span>工具(T)</span><span>帮助(H)</span></div>
        <div class="ie-toolbar">
          <div class="ie-nav-btns"><span>⬅ 后退</span><span>➡ 前进</span><span>✖ 停止</span><span>⟳ 刷新</span><span>🏠 主页</span></div>
          <div class="ie-addr-row">
            <span>地址(D)</span>
            <div class="ie-addr-input">${addr}<span class="typing-caret"></span></div>
            <span class="ie-go-btn">转到</span>
          </div>
        </div>
        <div class="ie-viewport" style="background:#FFFFFF;padding:18px;color:#666;">正在打开网页...</div>`;
    }

    const xn = appData.xiaonei || {};
    if (xn.view === "home_ep06") {
      const hoverNotice = xn.hoverNotice ? " hover" : "";
      return `
        <div class="xp-menubar"><span>文件(F)</span><span>编辑(E)</span><span>查看(V)</span><span>收藏(A)</span><span>工具(T)</span><span>帮助(H)</span></div>
        <div class="ie-toolbar">
          <div class="ie-nav-btns"><span>⬅ 后退</span><span>➡ 前进</span><span>✖ 停止</span><span>⟳ 刷新</span><span>🏠 主页</span></div>
          <div class="ie-addr-row">
            <span>地址(D)</span>
            <div class="ie-addr-input">${addr}</div>
            <span class="ie-go-btn">转到</span>
          </div>
        </div>
        <div class="ie-viewport">
          <div class="xn-topbar">
            <div class="xn-brand">
              <span class="xn-logo">校内网 xiaonei.com</span>
            </div>
            <div class="xn-nav">
              <span>首页</span>
              <span>个人主页</span>
              <span>同系新生</span>
              <span class="xn-nav-alert">二手交易 <b class="xn-badge">1</b></span>
              <span>相册</span>
              <span>退出</span>
            </div>
          </div>
          <div class="xn-layout">
            <div class="xn-sidebar">
              <div class="xn-realname-box">
                <div class="xn-realname">林舒 <span style="font-size:11px;color:#1D7A32;">[实名认证]</span></div>
                <div class="xn-univ-badge">北江大学 · 2007级新生</div>
              </div>
              <div class="xn-meta-list">
                <div><b>院系：</b>计算机科学与技术</div>
                <div><b>生源地：</b>北方省城 · 实验中学</div>
                <div><b>生日：</b>1989 年 07 月 12 日</div>
                <div><b>当前状态：</b>准大一待报到</div>
                <div><b>今日来访：</b>陆沉、小丸子</div>
              </div>
            </div>
            <div class="xn-main">
              <div class="xn-alert-banner${hoverNotice}">
                <div class="xn-alert-title">🔔 新交易提醒（1 条未读）</div>
                <div class="xn-alert-body">
                  你于 <b>昨天 23:31</b> 在【北江大学 · 校园二手交易版】发布的转让帖
                  <span class="xn-alert-link">《【低价急转】九成新联想白色台式主机，650 元自提》</span>
                  收到 <b>1 条新预约回复</b>（来自：陆沉 · 08:16）
                </div>
                <div class="xn-alert-cta">点击查看该转让帖详情 »</div>
              </div>
              <div class="xn-status-card">
                <div class="xn-status-title">林舒 · 个人新鲜事</div>
                <div class="xn-feed-item">
                  <span class="xn-time">昨天 23:31</span>
                  <b>林舒</b> 在校园二手交易版发布了转让帖：<b>《九成新联想白色台式主机，650 元自提》</b>
                </div>
                <div class="xn-feed-item">
                  <span class="xn-time">08-18 23:20</span>
                  <b>林舒</b> 更新状态：“终于有自己的电脑啦，赛博二楼 650 块淘的旧主机，下周报道！”
                </div>
              </div>
              <div class="xn-feed-card">
                <div><b>【北江大学 2007 级计算机系迎新公告】</b></div>
                <div>报到倒计时 8 天！新生群已开放宿舍分配查询，请同学们保管好录取通知书与个人物品。</div>
              </div>
            </div>
          </div>
        </div>`;
    }

    if (xn.view === "resale_post") {
      const shockCls = xn.highlightSeller ? " shock" : "";
      const repCount = Number(xn.repliesVisible || 0);
      const glitchOn = Boolean(xn.photoGlitch);
      const pulse = glitchOn ? (0.45 + 0.55 * Math.abs(Math.sin((tSec || 0) * 18.0))).toFixed(2) : "0";
      return `
        <div class="xp-menubar"><span>文件(F)</span><span>编辑(E)</span><span>查看(V)</span><span>收藏(A)</span><span>工具(T)</span><span>帮助(H)</span></div>
        <div class="ie-toolbar">
          <div class="ie-nav-btns"><span>⬅ 后退</span><span>➡ 前进</span><span>✖ 停止</span><span>⟳ 刷新</span><span>🏠 主页</span></div>
          <div class="ie-addr-row">
            <span>地址(D)</span>
            <div class="ie-addr-input">${addr}</div>
            <span class="ie-go-btn">转到</span>
          </div>
        </div>
        <div class="ie-viewport xn-resale-vp">
          <div class="xn-topbar">
            <div class="xn-brand">
              <span class="xn-logo">校内网 xiaonei.com</span>
            </div>
            <div class="xn-nav">
              <span>首页</span>
              <span>个人主页</span>
              <span class="xn-nav-active">校园二手交易版</span>
              <span>同系新生</span>
              <span>退出</span>
            </div>
          </div>
          <div class="xn-crumb">校内网 &gt; 北江大学 &gt; 校园二手交易版 &gt; 帖子详情（发帖编号 #20070823-0650）</div>
          <div class="xn-post-wrap">
            <div class="xn-post-hdr">
              <span class="xn-post-tag">二手电脑</span>
              <span class="xn-post-title">【低价急转】九成新联想白色台式主机（附经典桌面助手小满），650 元自提</span>
              <span class="xn-post-time">发布于：2007-08-23 23:31</span>
            </div>
            <div class="xn-post-grid">
              <div class="xn-post-left">
                <div class="xn-seller-box${shockCls}">
                  <div class="xn-seller-row">
                    <span class="xn-seller-k">卖家署名：</span>
                    <span class="xn-seller-name">林舒</span>
                    <span class="xn-seller-cert">北江大学 2007 级计算机系 · 实名认证</span>
                  </div>
                  <div class="xn-seller-row">
                    <span class="xn-seller-k">转让价格：</span>
                    <span class="xn-seller-price">650 元自提</span>
                    <span class="xn-seller-cond">（仅限独居大一新生 · 现金交易不开票）</span>
                  </div>
                </div>
                <div class="xn-post-copy">
                  <div>旧板子娇气，650 卖你真没挣钱，按桌面《卖机叮嘱.txt》五条用能再撑三年：</div>
                  <div>1. 千万别重装系统，也别格式化 D 盘；</div>
                  <div>2. 每晚 23:30 之前必须关机，要是看见蓝屏直接拔插头，千万别盯着字看；</div>
                  <div>3. 右下角桌面助手“小满”半夜醒了别慌，开音乐听两首歌它就睡回去；</div>
                  <div>4. 大学城老式单间当面交机，今晚随时可来看机自提。</div>
                </div>
              </div>
              <div class="xn-post-photo-col">
                <div class="xn-photo-frame">
                  <img class="xn-resale-img" src="../assets/images/ep06_resale_pc_photo.png" alt="650元自提二手电脑实拍" />
                  ${glitchOn ? `<span class="xn-crt-glint" style="opacity:${pulse};"></span>` : ""}
                </div>
                <div class="xn-photo-cap">卖家实拍上传 · 2007-08-23 23:31</div>
              </div>
            </div>
            <div class="xn-replies">
              <div class="xn-replies-hdr">最新留言回复（共 ${repCount} 条）</div>
              ${repCount >= 1 ? `
                <div class="xn-reply-item">
                  <div class="xn-reply-meta"><b>1楼 · 陆沉</b> <span class="xn-reply-dept">北江大学 2007 级新生</span> <span class="xn-reply-t">今天 08:16</span></div>
                  <div class="xn-reply-txt">学姐你好！650 块太划算了，我刚好一个人租了单间，今晚就去自提！对了，你桌面上那只小橘猫助手还在吗？</div>
                </div>` : ""}
              ${repCount >= 2 ? `
                <div class="xn-reply-item self-auto">
                  <div class="xn-reply-meta"><b>2楼 · 林舒</b> <span class="xn-author-badge">楼主 · 实名认证</span> <span class="xn-reply-t auto-now">刚刚 (08:17) · 自动发送</span></div>
                  <div class="xn-reply-txt">在的呀，按《卖机叮嘱》用就好，<b>650 元自提</b>，今晚等你来接它～</div>
                </div>` : ""}
            </div>
          </div>
        </div>`;
    }

    return `
      <div class="xp-menubar"><span>文件(F)</span><span>编辑(E)</span><span>查看(V)</span><span>收藏(A)</span><span>工具(T)</span><span>帮助(H)</span></div>
      <div class="ie-toolbar">
        <div class="ie-nav-btns"><span>⬅ 后退</span><span>➡ 前进</span><span>✖ 停止</span><span>⟳ 刷新</span><span>🏠 主页</span></div>
        <div class="ie-addr-row">
          <span>地址(D)</span>
          <div class="ie-addr-input">${addr}</div>
          <span class="ie-go-btn">转到</span>
        </div>
      </div>
      <div class="ie-viewport">
        <div class="xn-topbar">
          <div class="xn-brand">
            <span class="xn-logo">校内网 xiaonei.com</span>
            <span class="xn-sub">因为真实，所以精彩（2007 高校实名制社区）</span>
          </div>
          <div class="xn-nav"><span>首页</span><span>个人主页</span><span>同系新生</span><span>相册</span><span>退出</span></div>
        </div>
        <div class="xn-layout">
          <div class="xn-sidebar">
            <div class="xn-realname-box">
              <div class="xn-realname">林舒 <span style="font-size:11px;color:#1D7A32;">[实名认证]</span></div>
              <div class="xn-univ-badge">北江大学 · 2007级新生</div>
            </div>
            <div class="xn-meta-list">
              <div><b>院系：</b>计算机科学与技术</div>
              <div><b>生源地：</b>北方省城 · 实验中学</div>
              <div><b>生日：</b>1989 年 07 月 12 日</div>
              <div><b>状态：</b>准大一待报到</div>
              <div><b>最近来访：</b>小丸子、张嘉宇</div>
            </div>
          </div>
          <div class="xn-main">
            <div class="xn-status-card">
              <div class="xn-status-title">林舒 · 北江大学 2007级新生（最新状态 23:20）</div>
              <div class="xn-status-bubble">
                “终于有自己的电脑啦，赛博二楼 650 块淘的旧主机，下周报道！北江大学的同班同学快加我～”
              </div>
            </div>
            <div class="xn-feed-card">
              <div><b>【北江大学 2007 新生报到群公告】</b></div>
              <div>1. 请 2007 级本科新生核对录取通知书编号与实名档案；</div>
              <div>2. 报到日期：2007 年 9 月 1 日，凭《录取通知书》原件办理住宿。</div>
            </div>
            <div class="xn-feed-card">
              <div><b>新鲜事：</b><b>林舒</b> 刚刚更新了个人档案《北江大学 2007 级计算机系 · 林舒》</div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderImageViewerBody(winState, appData) {
    const src = "../" + String(winState.src || "");
    const caption = escapeHtml(winState.caption || winState.title || "");
    const revealMap = (appData && appData.imgReveal) || {};
    const rev = revealMap[winState.id];
    let scanHtml = "";
    if (rev && rev.active && rev.progress < 0.999) {
      const pct = Math.max(0, Math.min(100, rev.progress * 100));
      const coverTop = pct.toFixed(2);
      scanHtml = `
        <div class="img-scan-mask" style="top:${coverTop}%;"></div>
        <div class="img-scan-line" style="top:${coverTop}%;"></div>
        <div class="img-scan-tag">正在从 Z_VIRTUAL_CAM 读取弱光帧... ${Math.round(pct)}%</div>`;
    }
    const camMetaHtml = winState.camMeta
      ? `<div class="imgview-meta-strip">${escapeHtml(winState.camMeta)}</div>`
      : "";
    return `
      <div class="imgview-root">
        <div class="imgview-canvas">
          <img src="${src}" alt="${caption}" />
          ${scanHtml}
        </div>
        ${camMetaHtml}
        <div class="imgview-bar">
          <span>${caption}</span>
          <div class="imgview-tools"><span>◀</span><span>▶</span><span>🔍+</span><span>🔍-</span><span>🖨</span></div>
        </div>
      </div>`;
  }

  function renderRecycleBinBody(appData, cursor) {
    const hoverEmpty = cursor.x >= 72 && cursor.x <= 228 && cursor.y >= 160 && cursor.y <= 186;
    const files = Array.isArray(appData.recycleFiles) && appData.recycleFiles.length > 0 ? appData.recycleFiles : RECYCLE_FILES;
    const visibleFiles = files.filter((f) => !appData.restoredIds.has(f.id));
    const rowsHtml = visibleFiles
      .map((f) => {
        const cls = [
          "rb-row",
          f.future ? "future-row" : "",
          appData.recycleSelectedId === f.id ? "selected" : "",
        ]
          .filter(Boolean)
          .join(" ");
        return `<div class="${cls}">
          <span>🖼 ${escapeHtml(f.name)}</span>
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(f.origin)}</span>
          <span class="rb-date">${escapeHtml(f.deletedAt)}</span>
          <span>${escapeHtml(f.size)}</span>
        </div>`;
      })
      .join("");

    return `
      <div class="xp-menubar"><span>文件(F)</span><span>编辑(E)</span><span>查看(V)</span><span>收藏(A)</span><span>工具(T)</span><span>帮助(H)</span></div>
      <div class="ie-toolbar">
        <div class="ie-addr-row">
          <span>地址(D)</span>
          <div class="ie-addr-input">🗑 回收站</div>
        </div>
      </div>
      <div class="rb-body">
        <div class="rb-tasks">
          <div class="rb-task-box">
            <div class="rb-task-hdr">回收站任务</div>
            <div class="rb-task-list">
              <div class="rb-task-link${hoverEmpty ? " danger-hover" : ""}">🗑 清空回收站</div>
              <div class="rb-task-link">↩ 还原所有项目</div>
            </div>
          </div>
          <div class="rb-task-box">
            <div class="rb-task-hdr">详细信息</div>
            <div class="rb-task-list" style="color:#1E325C;">
              <div><b>回收站</b></div>
              <div>系统隔离区</div>
              <div>共 ${visibleFiles.length} 个对象</div>
            </div>
          </div>
        </div>
        <div class="rb-files">
          <div class="rb-table-hdr">
            <span>名称</span><span>原位置</span><span>删除日期 ▲</span><span>大小</span>
          </div>
          ${rowsHtml}
        </div>
      </div>`;
  }

  function renderTTPlayerBody(appData, tSec) {
    const playing = appData.ttpPlaying;
    const bars = [];
    for (let i = 0; i < 20; i++) {
      const h = playing
        ? Math.round(7 + 25 * Math.abs(Math.sin(tSec * 7.5 + i * 0.65) * Math.cos(tSec * 3.1 - i * 0.4)))
        : 3;
      bars.push(`<div class="ttp-bar" style="height:${h}px;"></div>`);
    }
    const elapsedSec = playing ? Math.max(0, Math.floor(tSec - appData.ttpStartT)) : 0;
    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
    const ss = String(elapsedSec % 60).padStart(2, "0");
    return `
      <div class="ttp-root">
        <div class="ttp-lcd">
          <div class="ttp-track">${playing ? "▶ 正在播放：" : "■ 已停止："}${escapeHtml(appData.ttpTrack)}</div>
          <div class="ttp-sub">
            <span>128 kbps · 44.1 kHz · 立体声混音</span>
            <span>${mm}:${ss} / 03:28</span>
          </div>
          <div class="ttp-bars">${bars.join("")}</div>
        </div>
        <div class="ttp-controls">
          <span class="ttp-btn${playing ? " playing" : ""}">▶ 播放</span>
          <span class="ttp-btn">❚❚ 暂停</span>
          <span class="ttp-btn">■ 停止</span>
          <span style="margin-left:auto;font-size:11px;color:#8CC4FF;">音量 85%</span>
        </div>
        <div class="ttp-playlist">
          <div class="active-song">01. 仲夏夜微风 (纯音乐).mp3  [03:28]</div>
          <div>02. 校园民谣_木吉他伴奏.mp3  [04:02]</div>
          <div>03. 晴朗午后_钢琴练习曲.mp3  [02:56]</div>
          <div style="color:#6D8299;margin-top:4px;">[声卡输入源：Realtek AC'97 Wave Out Mix]</div>
        </div>
      </div>`;
  }

  function renderWordDiaryBody(appData) {
    const sel = appData.wordAllSelected;
    return `
      <div class="xp-menubar"><span>文件(F)</span><span>编辑(E)</span><span>视图(V)</span><span>插入(I)</span><span>格式(O)</span><span>工具(T)</span><span>帮助(H)</span></div>
      <div class="word-toolbar">
        <span>📄 宋体 · 五号 (10.5pt) · 颜色：${sel ? "反选高亮" : "白色隐藏"}</span>
        ${sel ? `<span class="word-select-badge">已全选 (Ctrl+A) · 发现隐藏白字批注</span>` : `<span>100%</span>`}
      </div>
      <div class="word-stage">
        <div class="word-page${sel ? " all-selected" : ""}">
          <div class="word-visible-line">2005年6月14日  天气晴  电脑修好了。</div>
          <div class="word-hidden-block">
            <div class="wh-title">后面买到这台机子的人！老板写的《卖机叮嘱.txt》全是反的！！</div>
            <div class="wh-item">1. “小满醒来就开音乐”是个大坑！它调用声卡 Wave Out Mix 混音通道，你一开播放器它就悄悄开启录音采你的声纹！快关掉播放器！</div>
            <div class="wh-item">2. 绝对不要对回收站里的文件点“还原”！回收站是隔离箱，每点一次“还原”，前任残留和系统底层权限就被放进内存一分！</div>
            <div class="wh-item">3. 23:30 千万别拔电源！它最怕 23:30 之后的蓝屏自检——老板让你拔插头，是怕你走完 100% 磁盘校验把它从内存踢出去！</div>
            <div class="wh-item">4. 别以为没在 OO 打真名就安全！只要你在这台电脑打开过带真名的网页（校内网）或照片（通知书），它就已经在 Z:\\users\\ 给你建好 05 号文件夹了！！</div>
            <div class="wh-sign">看见这页字立刻拔掉麦克风和音箱！23:30 撑过 100%！！ —— 第 2 任机主 周砚</div>
          </div>
        </div>
        <div class="xp-vscroll">
          <div class="xp-scroll-btn">▲</div>
          <div class="xp-scroll-track">
            <div class="xp-scroll-thumb" style="top:4px;height:34px;"></div>
          </div>
          <div class="xp-scroll-btn">▼</div>
        </div>
      </div>
      <div class="word-statusbar">
        <span>第 1 页   共 1 页     1 行 / 28 行</span>
        <span>${sel ? "全选：412 字（含隐藏白色字体 394 字）" : "中文(中国)"}</span>
      </div>`;
  }

  function renderParaWithCarets(text, pIdx, doc, c1On, c2On) {
    const str = String(text || "");
    const c1 = doc.caret1 && doc.caret1.visible && doc.caret1.p === pIdx ? Math.max(0, Math.min(str.length, doc.caret1.col)) : -1;
    const c2 = doc.caret2 && doc.caret2.visible && doc.caret2.p === pIdx ? Math.max(0, Math.min(str.length, doc.caret2.col)) : -1;
    const flash = (doc.flashRanges || []).find((r) => r.p === pIdx && r.end > r.start);

    const cuts = new Set([0, str.length]);
    if (c1 >= 0) cuts.add(c1);
    if (c2 >= 0) cuts.add(c2);
    if (flash) {
      cuts.add(Math.max(0, Math.min(str.length, flash.start)));
      cuts.add(Math.max(0, Math.min(str.length, flash.end)));
    }
    const pts = Array.from(cuts).sort((a, b) => a - b);

    const c1Html = `<span class="word-caret1${c1On ? "" : " blink-off"}"></span>`;
    const c2Html = `<span class="word-caret2${c2On ? "" : " blink-off"}"></span>`;

    let out = "";
    for (let i = 0; i < pts.length; i++) {
      const pos = pts[i];
      if (c1 === pos) out += c1Html;
      if (c2 === pos) out += c2Html;
      if (i + 1 < pts.length) {
        const nextPos = pts[i + 1];
        const seg = escapeHtml(str.slice(pos, nextPos));
        if (flash && pos >= flash.start && nextPos <= flash.end) {
          out += `<span class="ghost-edit-flash">${seg}</span>`;
        } else {
          out += seg;
        }
      }
    }
    if (!out) out = "&nbsp;";
    return out;
  }

  function renderWordEditorBody(winState, appData, tSec) {
    const doc = appData.wordDoc || { paragraphs: [""], caret1: { visible: true, p: 0, col: 0 }, caret2: { visible: false, p: 0, col: 0 }, flashRanges: [] };
    const c1On = doc.humanActive || Math.floor(tSec * 2.0) % 2 === 0;
    const c2On = doc.ghostActive || Math.floor((tSec + 0.25) * 2.4) % 2 === 0;

    const parasHtml = doc.paragraphs
      .map((line, idx) => {
        const cls = idx === 0 ? "word-para word-para-title" : "word-para";
        return `<div class="${cls}">${renderParaWithCarets(line, idx, doc, c1On, c2On)}</div>`;
      })
      .join("");

    const totalChars = doc.paragraphs.reduce((acc, s) => acc + s.length, 0);
    const activeLine = (doc.caret1 && doc.caret1.visible ? doc.caret1.p : 0) + 1;
    const activeCol = (doc.caret1 && doc.caret1.visible ? doc.caret1.col : 0) + 1;

    return `
      <div class="xp-menubar"><span>文件(F)</span><span>编辑(E)</span><span>视图(V)</span><span>插入(I)</span><span>格式(O)</span><span>工具(T)</span><span>表格(A)</span><span>窗口(W)</span><span>帮助(H)</span></div>
      <div class="word-fmt-bar">
        <span class="word-combo">正文</span>
        <span class="word-combo">宋体</span>
        <span class="word-combo">五号</span>
        <span class="word-tool-btn">B</span>
        <span class="word-tool-btn" style="font-style:italic;">I</span>
        <span class="word-tool-btn" style="text-decoration:underline;">U</span>
        <span style="margin-left:auto;color:#555555;">100%</span>
      </div>
      <div class="word-ruler">
        <div class="word-ruler-inner">
          <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>10</span><span>11</span><span>12</span><span>13</span><span>14</span>
        </div>
      </div>
      <div class="word-stage">
        <div class="word-editor-page">${parasHtml}</div>
        <div class="xp-vscroll">
          <div class="xp-scroll-btn">▲</div>
          <div class="xp-scroll-track">
            <div class="xp-scroll-thumb" style="top:4px;height:68px;"></div>
          </div>
          <div class="xp-scroll-btn">▼</div>
        </div>
      </div>
      <div class="word-statusbar">
        <span>第 1 页   1 节   1/1     第 ${activeLine} 行   第 ${activeCol} 列</span>
        <span>字数：${totalChars}   中文(中国)</span>
      </div>`;
  }

  function renderNotepadNoteBody(winState) {
    const scrollTop = Number(winState.scrollTop || 0);
    const maxScroll = Number(winState.maxScroll || 420);
    const ratio = Math.max(0, Math.min(1, scrollTop / Math.max(1, maxScroll)));
    const thumbTop = Math.round(ratio * 240);
    const lines = Array.isArray(winState.noteLines)
      ? winState.noteLines
      : String(winState.noteText || "").split("\n");
    const html = lines
      .map((ln) => {
        const s = String(ln || "");
        if (s.startsWith("!!")) {
          return `<div class="note-danger-line">${escapeHtml(s.slice(2))}</div>`;
        }
        if (s.startsWith("【")) {
          return `<div class="note-section-hdr">${escapeHtml(s)}</div>`;
        }
        if (!s.trim()) {
          return `<div class="note-gap">&nbsp;</div>`;
        }
        return `<div class="note-line">${escapeHtml(s)}</div>`;
      })
      .join("");
    return `
      <div class="xp-menubar">
        <span>文件(F)</span><span>编辑(E)</span><span>格式(O)</span><span>查看(V)</span><span>帮助(H)</span>
      </div>
      <div class="notepad-wrap">
        <div class="notepad-content notepad-note-body">
          <div style="transform: translateY(-${scrollTop.toFixed(1)}px);">${html}</div>
        </div>
        <div class="xp-vscroll">
          <div class="xp-scroll-btn">▲</div>
          <div class="xp-scroll-track">
            <div class="xp-scroll-thumb" style="top:${thumbTop}px;height:78px;"></div>
          </div>
          <div class="xp-scroll-btn">▼</div>
        </div>
      </div>`;
  }

  function renderMyComputerBody(appData) {
    const cleanMode = Boolean(appData && appData.myComputer && appData.myComputer.hideZDrive);
    const volLine = cleanMode
      ? `<div style="color:#1D7A32;font-weight:700;">隐藏保留卷：未检测到（已清除）</div>`
      : `<div style="color:#8B1D1D;">可见卷：C: / D: / E:</div>`;
    const bottomHint = cleanMode
      ? `<div class="mc-hidden-hint mc-clean-hint">✓ 磁盘卷表自检正常：仅存在本地磁盘 C: / D: 与光驱 E:，原隐藏保留卷（Z:）已彻底清除。</div>`
      : `<div class="mc-hidden-hint">提示：常规视图中未列出隐藏保留卷（Z:），需通过命令行访问。</div>`;
    return `
      <div class="xp-menubar"><span>文件(F)</span><span>编辑(E)</span><span>查看(V)</span><span>收藏(A)</span><span>工具(T)</span><span>帮助(H)</span></div>
      <div class="ie-toolbar">
        <div class="ie-nav-btns"><span>⬅ 后退</span><span>➡ 前进</span><span>⬆ 向上</span><span>🔍 搜索</span><span>📁 文件夹</span></div>
        <div class="ie-addr-row">
          <span>地址(D)</span>
          <div class="ie-addr-input">💻 我的电脑</div>
          <span class="ie-go-btn">转到</span>
        </div>
      </div>
      <div class="rb-body">
        <div class="rb-tasks">
          <div class="rb-task-box">
            <div class="rb-task-hdr">系统任务</div>
            <div class="rb-task-list">
              <div class="rb-task-link">ℹ 查看系统信息</div>
              <div class="rb-task-link">⚙ 添加或删除程序</div>
              <div class="rb-task-link">🛠 更改一个设置</div>
            </div>
          </div>
          <div class="rb-task-box">
            <div class="rb-task-hdr">详细信息</div>
            <div class="rb-task-list" style="color:#1E325C;">
              <div><b>我的电脑</b></div>
              <div>系统文件夹</div>
              <div>物理磁盘：80 GB IDE</div>
              ${volLine}
            </div>
          </div>
        </div>
        <div class="mc-content">
          <div class="mc-section-hdr">硬盘驱动器</div>
          <div class="mc-grid">
            <div class="mc-item">
              <div class="mc-ico">${iconDrive(false)}</div>
              <div class="mc-meta">
                <div class="mc-name">本地磁盘 (C:)</div>
                <div class="mc-sub">可用 6.42 GB / 共 19.5 GB</div>
              </div>
            </div>
            <div class="mc-item">
              <div class="mc-ico">${iconDrive(false)}</div>
              <div class="mc-meta">
                <div class="mc-name">本地磁盘 (D:)</div>
                <div class="mc-sub">可用 28.1 GB / 共 54.9 GB</div>
              </div>
            </div>
          </div>
          <div class="mc-section-hdr">有可移动存储的设备</div>
          <div class="mc-grid">
            <div class="mc-item">
              <div class="mc-ico">${iconDrive(true)}</div>
              <div class="mc-meta">
                <div class="mc-name">CD 驱动器 (E:)</div>
                <div class="mc-sub">未插入光盘</div>
              </div>
            </div>
          </div>
          ${bottomHint}
        </div>
      </div>`;
  }

  function renderCmdPromptBody(appData, tSec) {
    const lines = (appData.cmd && appData.cmd.lines) || [];
    const curCmd = (appData.cmd && appData.cmd.activeInput) || "";
    const showPrompt = appData.cmd && appData.cmd.showPrompt !== false;
    const blink = Math.floor(tSec * 2.4) % 2 === 0;
    const bodyLines = lines
      .map((ln) => {
        if (typeof ln === "object" && ln !== null) {
          const cls = ln.highlight
            ? "cmd-line cmd-hi"
            : ln.cyan
              ? "cmd-line cmd-cyan"
              : ln.dim
                ? "cmd-line cmd-dim"
                : "cmd-line";
          return `<div class="${cls}">${escapeHtml(ln.text)}</div>`;
        }
        return `<div class="cmd-line">${escapeHtml(ln)}</div>`;
      })
      .join("");
    const activeHtml = showPrompt
      ? `<div class="cmd-line">C:\\Documents and Settings\\Administrator&gt;${escapeHtml(curCmd)}<span class="cmd-caret${blink ? "" : " off"}">_</span></div>`
      : "";
    return `
      <div class="cmd-root">
        <div class="cmd-line">Microsoft Windows XP [版本 5.1.2600]</div>
        <div class="cmd-line">(C) 版权所有 1985-2001 Microsoft Corp.</div>
        <div class="cmd-line">&nbsp;</div>
        ${bodyLines}
        ${activeHtml}
      </div>`;
  }

  function renderFolderExplorerBody(appData, tSec) {
    const ex = appData.explorer || {
      path: "Z:\\users",
      viewMode: "folders",
      sideTitle: "隐藏保留分区 (Z:)",
      sideLines: ["系统只读保留卷", "共 5 个用户槽位"],
      statusLeft: "5 个对象",
      statusRight: "Z:\\users",
      items: [],
      selectedId: null,
      highlightId: null,
      flashUntil: -1,
    };
    const isFlashing = tSec <= (ex.flashUntil || -1) && Math.floor(tSec * 12) % 2 === 0;
    const sideLinesHtml = (ex.sideLines || [])
      .map((s) => `<div class="${s.startsWith("!") ? "exp-side-warn" : ""}">${escapeHtml(s.replace(/^!/, ""))}</div>`)
      .join("");

    let rightHtml = "";
    if (ex.viewMode === "folders") {
      const cards = (ex.items || [])
        .map((it) => {
          const cls = [
            "exp-folder-card",
            it.id === ex.selectedId ? "selected" : "",
            it.id === ex.highlightId || it.danger ? "danger-card" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return `<div class="${cls}">
            <div class="exp-folder-ico">${iconFolder(Boolean(it.danger || it.id === ex.highlightId))}</div>
            <div class="exp-folder-name">${escapeHtml(it.name)}</div>
            <div class="exp-folder-meta">${escapeHtml(it.meta || "")}</div>
          </div>`;
        })
        .join("");
      rightHtml = `<div class="exp-folders-grid">${cards}</div>`;
    } else if (ex.viewMode === "thumbs") {
      const cards = (ex.items || [])
        .map((it) => {
          const cls = [
            "exp-thumb-card",
            it.id === ex.selectedId ? "selected" : "",
            it.danger || it.id === ex.highlightId ? "danger-card" : "",
          ]
            .filter(Boolean)
            .join(" ");
          const media =
            it.kind === "txt"
              ? `<div class="exp-thumb-txt">${iconNotepad()}<span>TXT 文档</span></div>`
              : it.kind === "rar"
                ? `<div class="exp-thumb-txt exp-thumb-rar">${iconWinRAR()}<span>WinRAR 加密归档</span></div>`
                : it.kind === "wav"
                  ? `<div class="exp-thumb-txt exp-thumb-wav">${iconWavFile()}<span>WAV 录音</span></div>`
                  : `<img src="../${escapeHtml(it.src)}" alt="${escapeHtml(it.name)}" />`;
          return `<div class="${cls}">
            <div class="exp-thumb-frame">${media}</div>
            <div class="exp-thumb-name">${escapeHtml(it.name)}</div>
            <div class="exp-thumb-sub">${escapeHtml(it.meta || "")}</div>
          </div>`;
        })
        .join("");
      rightHtml = `<div class="exp-thumbs-grid${ex.items && ex.items.length === 4 ? " grid-4" : ""}">${cards}</div>`;
    } else {
      // empty_or_live
      if (!ex.items || ex.items.length === 0) {
        rightHtml = `
          <div class="exp-empty-box">
            <div class="exp-empty-title">此文件夹为空（0 个对象）</div>
            <div class="exp-empty-sub">目录：${escapeHtml(ex.path)} ｜ 槽位状态：等待首次图像采集</div>
          </div>`;
      } else {
        const cards = ex.items
          .map((it) => {
            const cls = [
              "exp-live-item",
              it.id === ex.selectedId ? "selected" : "",
              isFlashing ? "live-flash" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return `<div class="${cls}">
              <div class="exp-live-thumb"><img src="../${escapeHtml(it.src)}" alt="${escapeHtml(it.name)}" /></div>
              <div class="exp-live-info">
                <div class="exp-live-name">${escapeHtml(it.name)}</div>
                <div class="exp-live-meta">${escapeHtml(it.meta || "")}</div>
                <div class="exp-live-badge">${escapeHtml(it.badge || "NEW · 实时写入")}</div>
              </div>
            </div>`;
          })
          .join("");
        rightHtml = `<div class="exp-live-wrap">${cards}</div>`;
      }
    }

    return `
      <div class="xp-menubar"><span>文件(F)</span><span>编辑(E)</span><span>查看(V)</span><span>收藏(A)</span><span>工具(T)</span><span>帮助(H)</span></div>
      <div class="ie-toolbar">
        <div class="ie-nav-btns"><span>⬅ 后退</span><span>➡ 前进</span><span>⬆ 向上</span><span>🖼 缩略图</span></div>
        <div class="ie-addr-row">
          <span>地址(D)</span>
          <div class="ie-addr-input">📁 ${escapeHtml(ex.path)}</div>
          <span class="ie-go-btn">转到</span>
        </div>
      </div>
      <div class="rb-body">
        <div class="rb-tasks">
          <div class="rb-task-box">
            <div class="rb-task-hdr">${escapeHtml(ex.sideTitle || "文件夹任务")}</div>
            <div class="rb-task-list" style="color:#1E325C;">${sideLinesHtml}</div>
          </div>
          <div class="rb-task-box">
            <div class="rb-task-hdr">隐藏卷属性</div>
            <div class="rb-task-list" style="color:#1E325C;">
              <div>卷标：<b>Z_RESERVE</b></div>
              <div>文件系统：RAW / 锁定</div>
              <div>权限：SYSTEM 独占</div>
            </div>
          </div>
        </div>
        <div class="exp-right-pane">
          ${rightHtml}
        </div>
      </div>
      <div class="word-statusbar">
        <span>${escapeHtml(ex.statusLeft || "")}</span>
        <span>${escapeHtml(ex.statusRight || "")}</span>
      </div>`;
  }

  function renderDeviceManagerBody(appData, tSec) {
    const dm = appData.devMgr || { ghostCam: false, scanFlashUntil: -1, selectedGhost: false };
    const flash = tSec <= (dm.scanFlashUntil || -1) && Math.floor(tSec * 14) % 2 === 0;
    const ghostHtml = dm.ghostCam
      ? `<div class="dm-node dm-cat dm-ghost-cat${flash ? " dm-flash" : ""}">⊟ 📷 图像处理设备</div>
         <div class="dm-node dm-leaf dm-ghost-leaf${dm.selectedGhost ? " selected" : ""}${flash ? " dm-flash" : ""}">
           <span class="dm-warn-badge">!</span> USB 30万像素摄像头 (Z_VIRTUAL_CAM · 端口：显示器内部)
         </div>`
      : "";
    const bannerHtml = dm.ghostCam
      ? `<div class="dm-footer-banner danger">⚠ 检测到 1 台异常图像采集设备（机箱物理 USB 摄像头接口：空）</div>`
      : `<div class="dm-footer-banner safe">✓ 图像处理设备：无（当前物理 USB 摄像头数量：0）</div>`;
    return `
      <div class="xp-menubar"><span>操作(A)</span><span>查看(V)</span><span>帮助(H)</span></div>
      <div class="dm-toolbar">
        <span>⬅</span><span>➡</span><span>📄 属性</span><span>🔍 扫描检测硬件改动</span>
      </div>
      <div class="dm-tree">
        <div class="dm-node dm-root">💻 LENOVO-2007 (本地计算机)</div>
        <div class="dm-node dm-cat">⊟ 🖥 计算机</div>
        <div class="dm-node dm-leaf">ACPI Uniprocessor PC</div>
        <div class="dm-node dm-cat">⊟ 💾 磁盘驱动器</div>
        <div class="dm-node dm-leaf">ST380011A (80GB IDE)</div>
        <div class="dm-node dm-cat">⊟ 🎞 显示卡</div>
        <div class="dm-node dm-leaf">NVIDIA GeForce FX 5200 (128MB)</div>
        ${ghostHtml}
        <div class="dm-node dm-cat">⊟ 🔊 声音、视频和游戏控制器</div>
        <div class="dm-node dm-leaf">Realtek AC'97 Audio（已静音）</div>
        <div class="dm-node dm-cat">⊟ 🔌 通用串行总线控制器</div>
        <div class="dm-node dm-leaf">USB Root Hub（已用 2 / 空闲 4）</div>
        <div class="dm-node dm-leaf">标准 PS/2 键盘 · USB 光电鼠标</div>
        <div class="dm-node dm-cat">⊟ 🌐 网络适配器</div>
        <div class="dm-node dm-leaf">Realtek RTL8139（网络电缆已拔出）</div>
      </div>
      ${bannerHtml}`;
  }

  function renderMinesweeperBody(appData) {
    const ms = appData.minesweeper || {
      menuOpen: false,
      menuHover: "",
      scoresOpen: false,
      highlightStep: 0,
      smiley: "normal",
      minesLeft: "010",
      timer: "000",
    };

    const boardLayout = [
      ["0", "0", "1", "F", "1", "0", "0", "1", "U"],
      ["0", "0", "1", "1", "1", "0", "1", "2", "U"],
      ["0", "1", "1", "1", "0", "0", "1", "F", "U"],
      ["1", "2", "F", "1", "0", "1", "2", "2", "U"],
      ["U", "2", "1", "1", "0", "1", "F", "1", "0"],
      ["U", "2", "1", "1", "1", "1", "1", "1", "0"],
      ["U", "U", "F", "2", "F", "1", "0", "0", "0"],
      ["U", "U", "3", "U", "2", "1", "0", "0", "0"],
      ["U", "U", "U", "U", "U", "1", "0", "0", "0"],
    ];

    let cellsHtml = "";
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const v = boardLayout[r][c];
        if (v === "U") {
          cellsHtml += `<div class="ms-cell closed"></div>`;
        } else if (v === "F") {
          cellsHtml += `<div class="ms-cell closed flag">🚩</div>`;
        } else if (v === "0") {
          cellsHtml += `<div class="ms-cell open"></div>`;
        } else {
          cellsHtml += `<div class="ms-cell open n${v}">${v}</div>`;
        }
      }
    }

    const menuHtml = ms.menuOpen
      ? `<div class="ms-dropdown">
          <div class="ms-dd-item">开局(<u>N</u>)<span>F2</span></div>
          <div class="ms-dd-sep"></div>
          <div class="ms-dd-item">✓ 初级(<u>B</u>)</div>
          <div class="ms-dd-item">中级(<u>I</u>)</div>
          <div class="ms-dd-item">高级(<u>E</u>)</div>
          <div class="ms-dd-sep"></div>
          <div class="ms-dd-item${ms.menuHover === "scores" ? " active" : ""}">扫雷英雄榜(<u>T</u>)...</div>
          <div class="ms-dd-sep"></div>
          <div class="ms-dd-item">退出(<u>X</u>)</div>
        </div>`
      : "";

    const hi = Number(ms.highlightStep || 0);
    const scoresModalHtml = ms.scoresOpen
      ? `<div class="ms-scores-backdrop">
          <div class="ms-scores-modal">
            <div class="xp-titlebar ms-sub-tb">
              <div class="xp-title-left"><span class="xp-title-text">扫雷英雄榜</span></div>
              <div class="xp-win-btns"><span class="xp-ctl xp-close">×</span></div>
            </div>
            <div class="ms-scores-body">
              <div class="ms-score-row${hi >= 1 ? " hi-row" : ""}">
                <span class="ms-lvl">初级：</span>
                <span class="ms-sec${hi >= 1 ? " hi-digit" : ""}">05 秒</span>
                <span class="ms-player">02_周砚</span>
              </div>
              <div class="ms-score-row${hi >= 2 ? " hi-row" : ""}">
                <span class="ms-lvl">中级：</span>
                <span class="ms-sec${hi >= 2 ? " hi-digit" : ""}">06 秒</span>
                <span class="ms-player">北江404机房</span>
              </div>
              <div class="ms-score-row${hi >= 3 ? " hi-row" : ""}">
                <span class="ms-lvl">高级：</span>
                <span class="ms-sec${hi >= 3 ? " hi-digit" : ""}">14 秒</span>
                <span class="ms-player"><span class="${hi >= 4 ? "hi-time" : ""}">2330</span>别拔电</span>
              </div>
              <div class="ms-scores-foot">
                <span class="xp-dlg-btn">重新计分(<u>R</u>)</span>
                <span class="xp-dlg-btn hover-target">确定</span>
              </div>
            </div>
          </div>
        </div>`
      : "";

    const faceChar = ms.smiley === "stare" ? "😐" : "🙂";

    return `
      <div class="xp-menubar ms-menubar">
        <span class="${ms.menuOpen ? "ms-menu-active" : ""}">游戏(<u>G</u>)</span>
        <span>帮助(<u>H</u>)</span>
      </div>
      <div class="ms-root">
        ${menuHtml}
        <div class="ms-bevel-outer">
          <div class="ms-hud">
            <div class="ms-led">${escapeHtml(ms.minesLeft || "010")}</div>
            <div class="ms-face">${faceChar}</div>
            <div class="ms-led">${escapeHtml(ms.timer || "000")}</div>
          </div>
          <div class="ms-grid">${cellsHtml}</div>
        </div>
        ${scoresModalHtml}
      </div>`;
  }

  function renderWinRarBody(appData, tSec) {
    const wr = appData.winrar || {
      decrypted: false,
      selectedId: null,
      extractHover: false,
      pwdDialogOpen: false,
      pwdText: "",
      pwdTyped: "",
      pwdPressedOk: false,
      extractOpen: false,
      extractPct: 0,
      extractFile: "",
    };

    const lockMark = wr.decrypted ? "" : " *";
    const statusBadge = wr.decrypted ? "已解密" : "已加密";
    const rows = [
      { id: "parent", ico: "📁", name: "..", size: "", packed: "", kind: "上级目录", date: "" },
      { id: "diary", ico: "📝", name: `2005_实验室完整日记.txt${lockMark}`, size: "18,420", packed: "7,112", kind: `文本文档 (${statusBadge})`, date: "2005-06-14 23:24" },
      { id: "photo", ico: "🖼", name: `2003_北江404机房原型.jpg${lockMark}`, size: "252,190", packed: "246,018", kind: `JPEG 图像 (${statusBadge})`, date: "2003-11-04 16:40" },
      { id: "wav", ico: "🔊", name: `2005_0614_最后备份.wav${lockMark}`, size: "1,212,416", packed: "984,320", kind: `波形声音 (${statusBadge})`, date: "2005-06-14 23:28" },
    ];

    const rowsHtml = rows
      .map((r) => {
        const sel = r.id === wr.selectedId ? " selected" : "";
        const hiWav = wr.decrypted && r.id === "wav" ? " wav-ready" : "";
        return `<div class="wr-row${sel}${hiWav}">
          <span class="wr-col-name">${r.ico} ${escapeHtml(r.name)}</span>
          <span class="wr-col-num">${escapeHtml(r.size)}</span>
          <span class="wr-col-num">${escapeHtml(r.packed)}</span>
          <span class="wr-col-type">${escapeHtml(r.kind)}</span>
          <span class="wr-col-date">${escapeHtml(r.date)}</span>
        </div>`;
      })
      .join("");

    let modalHtml = "";
    if (wr.pwdDialogOpen) {
      modalHtml = `<div class="wr-modal-wrap">
        <div class="wr-modal">
          <div class="xp-titlebar ms-sub-tb">
            <div class="xp-title-left"><span class="xp-title-text">输入密码</span></div>
            <div class="xp-win-btns"><span class="xp-ctl xp-close">×</span></div>
          </div>
          <div class="wr-modal-body">
            <div class="wr-pwd-top">
              <div class="wr-key-ico">🔑</div>
              <div class="wr-pwd-prompt">为加密文件 <b>2005_周砚_加密.rar</b> 输入密码：</div>
            </div>
            <div class="wr-pwd-input">${escapeHtml(wr.pwdTyped || "")}<span class="typing-caret"></span></div>
            <div class="wr-pwd-opts">
              <span>☑ 显示密码(<u>S</u>)</span>
              <span style="color:#5B6E84;">算法：AES-128</span>
            </div>
            <div class="wr-modal-foot">
              <span class="xp-dlg-btn${wr.pwdPressedOk ? " auto-pressed" : " hover-target"}">确定</span>
              <span class="xp-dlg-btn">取消</span>
              <span class="xp-dlg-btn">帮助</span>
            </div>
          </div>
        </div>
      </div>`;
    } else if (wr.extractOpen) {
      const pct = Math.max(0, Math.min(100, Math.round(wr.extractPct || 0)));
      const curFile = wr.extractFile || (pct < 34 ? "2005_实验室完整日记.txt" : pct < 68 ? "2003_北江404机房原型.jpg" : "2005_0614_最后备份.wav");
      modalHtml = `<div class="wr-modal-wrap">
        <div class="wr-modal">
          <div class="xp-titlebar ms-sub-tb">
            <div class="xp-title-left"><span class="xp-title-text">正在从 2005_周砚_加密.rar 解压</span></div>
            <div class="xp-win-btns"><span class="xp-ctl xp-close">×</span></div>
          </div>
          <div class="wr-modal-body">
            <div class="wr-ext-line"><b>密码校验通过</b> · 目标目录：Z:\\users\\02_周砚_2005\\已解压\\</div>
            <div class="wr-ext-line">正在提取：<b>${escapeHtml(curFile)}</b></div>
            <div class="wr-prog-track"><div class="wr-prog-fill" style="width:${pct}%;"></div></div>
            <div class="wr-ext-meta"><span>总进度：${pct}%</span><span>${pct >= 100 ? "CRC32 校验全部通过 ✓" : "正在解密数据块..."}</span></div>
          </div>
        </div>
      </div>`;
    }

    const statusLeft = wr.decrypted
      ? "已解密：共 3 个文件（1,448 KB）· 全部可读取"
      : "已加密归档（* 表示需要密码）· 共 3 个文件";

    return `
      <div class="xp-menubar">
        <span>文件(F)</span><span>命令(C)</span><span>工具(T)</span><span>收藏夹(S)</span><span>选项(O)</span><span>帮助(H)</span>
      </div>
      <div class="wr-toolbar">
        <span class="wr-tbtn"><b>＋</b><span>添加</span></span>
        <span class="wr-tbtn${wr.extractHover ? " hover" : ""}"><b>📂</b><span>解压到</span></span>
        <span class="wr-tbtn"><b>✓</b><span>测试</span></span>
        <span class="wr-tbtn"><b>👁</b><span>查看</span></span>
        <span class="wr-tbtn"><b>✖</b><span>删除</span></span>
        <span class="wr-tbtn"><b>🔍</b><span>查找</span></span>
        <span class="wr-tbtn"><b>ℹ</b><span>信息</span></span>
      </div>
      <div class="wr-pathbar">
        <span class="wr-path-ico">${iconWinRAR()}</span>
        <div class="wr-path-input">Z:\\users\\02_周砚_2005\\2005_周砚_加密.rar${wr.decrypted ? "\\已解压" : ""}</div>
      </div>
      <div class="wr-table-wrap">
        <div class="wr-table-hdr">
          <span class="wr-col-name">名称</span>
          <span class="wr-col-num">大小</span>
          <span class="wr-col-num">压缩后</span>
          <span class="wr-col-type">类型</span>
          <span class="wr-col-date">修改时间</span>
        </div>
        <div class="wr-rows">${rowsHtml}</div>
        ${modalHtml}
      </div>
      <div class="word-statusbar">
        <span>${escapeHtml(statusLeft)}</span>
        <span>WinRAR 3.70</span>
      </div>`;
  }

  function renderWavPlayerBody(appData, tSec) {
    const wp = appData.wavPlayer || {
      playing: false,
      pos: 0,
      duration: 26.0,
      spliceAt: 13.0,
      loopLocked: false,
      stopHover: false,
      playHover: false,
    };

    const dur = Math.max(1, Number(wp.duration || 26.0));
    const spliceAt = Number(wp.spliceAt || 13.0);
    const pos = Math.max(0, Math.min(dur, Number(wp.pos || 0)));
    const pastSplice = pos >= spliceAt - 0.05 || wp.loopLocked;

    const W = 540;
    const H = 148;
    const midY = H / 2;
    const spliceX = (spliceAt / dur) * W;
    const playX = (pos / dur) * W;

    // Deterministic live oscilloscope waveform:
    // [0..spliceAt]: sharp spiky 2005 mechanical keyboard bursts (bright green)
    // [spliceAt..dur]: smooth eerie undulating female humming curve tracing C5-E5-G5-E5-D5-B4-C5 (crimson)
    const greenPts = [];
    const redPts = [];
    const redPts2 = [];
    const samples = 216;

    for (let i = 0; i <= samples; i++) {
      const frac = i / samples;
      const sec = frac * dur;
      const x = frac * W;
      if (x > playX + 1.5 && !wp.loopLocked) break;

      if (sec < spliceAt) {
        // Spiky irregular typing transients
        const burst = Math.sin(sec * 2.15) > -0.35 ? 1.0 : 0.25;
        const spike = Math.pow(Math.abs(Math.sin(sec * 27.3 + Math.sin(sec * 7.1))), 4.5);
        const chatter = Math.sin(sec * 64.0) * 0.45 + Math.cos(sec * 103.0) * 0.35;
        const amp = (4.5 + 48.0 * spike * burst + 9.0 * Math.abs(chatter) * burst) * (sec > 10.5 ? 1.18 : 1.0);
        const sign = i % 2 === 0 ? 1 : -1;
        const y = midY + sign * Math.min(62, amp);
        greenPts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      } else {
        // Smooth melodic vocal humming envelope tracing the 7 notes of 仲夏夜微风
        const rel = sec - spliceAt;
        const notePhase = (rel % 9.5) / 9.5;
        const contour =
          0.55 +
          0.35 * Math.sin(notePhase * Math.PI * 2.0) +
          0.18 * Math.sin(notePhase * Math.PI * 6.0);
        const vib = Math.sin(rel * 11.5 + tSec * (wp.loopLocked ? 7.0 : 3.2)) * 22.0 * contour;
        const carrier = Math.sin(rel * 28.0 + tSec * 4.5) * 16.0 * contour;
        const boost = wp.loopLocked ? 1.28 : 1.0;
        const y1 = midY + (vib + carrier) * boost;
        const y2 = midY - (vib * 0.78 - carrier * 0.65) * boost;
        redPts.push(`${x.toFixed(1)},${Math.max(10, Math.min(H - 10, y1)).toFixed(1)}`);
        redPts2.push(`${x.toFixed(1)},${Math.max(10, Math.min(H - 10, y2)).toFixed(1)}`);
      }
    }

    const mm = String(Math.floor(pos / 60)).padStart(2, "0");
    const ss = (pos % 60).toFixed(1).padStart(4, "0");
    const pctSlider = ((pos / dur) * 100).toFixed(2);

    const badgeCls = wp.loopLocked ? "wp-badge locked" : pastSplice ? "wp-badge danger" : "wp-badge ok";
    const badgeText = wp.loopLocked
      ? "🔁 强制单曲循环 · 音量锁定 100%"
      : pastSplice
        ? "⚠ 段 02 · 声纹覆写拼接"
        : "● 段 01 · 2005 原始录音";

    const logs = [];
    if (pos >= 0.4 || wp.loopLocked) {
      logs.push({ cls: "ok", txt: "[00:01] 原始音轨确认：2005-06-14 23:28:41 · 录制人：02_周砚" });
    }
    if (pos >= 4.2 || wp.loopLocked) {
      logs.push({ cls: "ok", txt: "[00:05] 声学特征：急促机械键盘敲击（9.2 次/秒）· 呼吸紊乱" });
    }
    if (pos >= 9.6 || wp.loopLocked) {
      logs.push({ cls: "warn", txt: "[00:10] 异常：23:28:52 声卡 Wave Out Mix 混音通道被强行接管" });
    }
    if (pos >= 12.9 || wp.loopLocked) {
      logs.push({ cls: "danger", txt: "[00:13] ⚠ 致命异常：检测到无缝声纹覆写拼接！2005 尾段录音已替换" });
    }
    if (pos >= 14.8 || wp.loopLocked) {
      logs.push({ cls: "danger", txt: "[00:15] 旋律匹配：《仲夏夜微风》(C5-E5-G5-E5-D5-B4-C5)" });
    }
    if (pos >= 16.0 || wp.loopLocked) {
      logs.push({ cls: "critical", txt: "[00:18] 声纹比对 99.4% 匹配：05_林舒（听歌时轻声哼唱样本）" });
    }
    if (pos >= 20.5 || wp.loopLocked) {
      logs.push({ cls: "critical", txt: "[00:22] 行为克隆度 100%：实名 ✓ ｜ 笔迹 ✓ ｜ 影像 ✓ ｜ 声纹 ✓" });
    }
    if (wp.loopLocked) {
      logs.push({ cls: "locked", txt: "[锁定] 停止指令已被 Z:\\xiao_man.sys 拦截 · 强制循环哼唱样本（100% 音量）" });
    }

    const visibleLogs = logs.slice(-5);
    const logsHtml = visibleLogs
      .map((l) => `<div class="wp-log-ln ${l.cls}">${escapeHtml(l.txt)}</div>`)
      .join("");

    const spliceLineSvg = pastSplice
      ? `<line x1="${spliceX.toFixed(1)}" y1="0" x2="${spliceX.toFixed(1)}" y2="${H}" stroke="#FF2A2A" stroke-width="2.2" stroke-dasharray="4,2" />`
      : "";
    const spliceBadgeSvg = pastSplice
      ? `<rect x="${(spliceX - 48).toFixed(1)}" y="5" width="96" height="17" rx="2" fill="rgba(168,12,12,0.92)" stroke="#FF8585" stroke-width="1"/>
         <text x="${spliceX.toFixed(1)}" y="17" text-anchor="middle" font-size="10" font-weight="bold" fill="#FFF3C4">⚠ 覆写点 00:13.0</text>`
      : "";

    const redGlowBg = pastSplice
      ? `<rect x="${spliceX.toFixed(1)}" y="0" width="${(W - spliceX).toFixed(1)}" height="${H}" fill="rgba(145,10,18,${wp.loopLocked ? "0.26" : "0.16"})" />`
      : "";

    const playheadColor = pastSplice ? "#FF6E6E" : "#D6FF6E";

    return `
      <div class="xp-menubar">
        <span>文件(F)</span><span>编辑(E)</span><span>效果(S)</span><span>声纹分析(V)</span><span>帮助(H)</span>
      </div>
      <div class="wp-root${wp.loopLocked ? " loop-locked" : ""}">
        <div class="wp-topmeta">
          <div class="wp-file-info"><b>2005_0614_最后备份.wav</b> ｜ 44.1kHz 16-bit 立体声</div>
          <div class="${badgeCls}">${badgeText}</div>
        </div>
        <div class="wp-scope-box${pastSplice ? " danger" : ""}">
          <svg class="wp-scope-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
            <rect x="0" y="0" width="${W}" height="${H}" fill="#070C09" />
            <line x1="0" y1="${midY}" x2="${W}" y2="${midY}" stroke="#173824" stroke-width="1" />
            <line x1="0" y1="${midY - 36}" x2="${W}" y2="${midY - 36}" stroke="#0F2618" stroke-width="1" />
            <line x1="0" y1="${midY + 36}" x2="${W}" y2="${midY + 36}" stroke="#0F2618" stroke-width="1" />
            <line x1="135" y1="0" x2="135" y2="${H}" stroke="#0F2618" stroke-width="1" />
            <line x1="270" y1="0" x2="270" y2="${H}" stroke="#1A3525" stroke-width="1" />
            <line x1="405" y1="0" x2="405" y2="${H}" stroke="#0F2618" stroke-width="1" />
            ${redGlowBg}
            ${greenPts.length > 1 ? `<polyline points="${greenPts.join(" ")}" fill="none" stroke="#2DFF78" stroke-width="1.65" />` : ""}
            ${redPts2.length > 1 ? `<polyline points="${redPts2.join(" ")}" fill="none" stroke="rgba(255,130,90,0.58)" stroke-width="1.5" />` : ""}
            ${redPts.length > 1 ? `<polyline points="${redPts.join(" ")}" fill="none" stroke="#FF3B4E" stroke-width="2.2" />` : ""}
            ${spliceLineSvg}
            <line x1="${playX.toFixed(1)}" y1="0" x2="${playX.toFixed(1)}" y2="${H}" stroke="${playheadColor}" stroke-width="1.8" />
            <circle cx="${playX.toFixed(1)}" cy="${midY}" r="3.5" fill="${playheadColor}" />
            ${spliceBadgeSvg}
          </svg>
          <div class="wp-scope-lbl left">00:00.0 · 2005 键盘原始音轨</div>
          <div class="wp-scope-lbl right${pastSplice ? " danger" : ""}">${pastSplice ? "00:13.0 → 00:26.0 · 05_林舒 哼唱覆写" : "00:26.0"}</div>
        </div>
        <div class="wp-timeline-row">
          <span class="wp-time-box">位置：${mm}:${ss}</span>
          <div class="wp-slider-track">
            <div class="wp-slider-fill${pastSplice ? " danger" : ""}" style="width:${pctSlider}%;"></div>
            <div class="wp-slider-thumb" style="left:${pctSlider}%;"></div>
          </div>
          <span class="wp-time-box">长度：00:26.0</span>
        </div>
        <div class="wp-controls">
          <span class="wp-ctl-btn">|◀</span>
          <span class="wp-ctl-btn${wp.playing ? " active" : ""}${wp.playHover ? " hover" : ""}">▶ 播放</span>
          <span class="wp-ctl-btn${wp.stopHover ? " hover" : ""}${wp.loopLocked ? " disabled-lock" : ""}">■ 停止</span>
          <span class="wp-ctl-btn">▶|</span>
          <span class="wp-ctl-btn${wp.loopLocked ? " loop-on" : ""}">🔁 ${wp.loopLocked ? "循环已锁定" : "循环"}</span>
          <span class="wp-vol-tag${wp.loopLocked ? " danger" : ""}">🔊 ${wp.loopLocked ? "100% [已锁定]" : "75%"}</span>
        </div>
        <div class="wp-log-box">
          <div class="wp-log-hdr">实时声纹检视日志（Realtek AC'97 · 44.1kHz）</div>
          <div class="wp-log-body">${logsHtml || `<div class="wp-log-ln ok">等待播放音频流...</div>`}</div>
        </div>
      </div>`;
  }
  function renderWindowBody(winState, appData, cursor, tSec) {
    switch (winState.app) {
      case "notepad_rules":
        return renderNotepadRulesBody(winState);
      case "notepad_hijack":
        return renderNotepadHijackBody(winState);
      case "notepad_note":
        return renderNotepadNoteBody(winState);
      case "oo_chat":
        return renderOOChatBody(winState, appData, tSec);
      case "ie_xiaonei":
        return renderIEXiaoneiBody(appData, tSec);
      case "image_viewer":
        return renderImageViewerBody(winState, appData);
      case "recycle_bin":
        return renderRecycleBinBody(appData, cursor);
      case "ttplayer":
        return renderTTPlayerBody(appData, tSec);
      case "word_diary":
        return renderWordDiaryBody(appData);
      case "word_editor":
        return renderWordEditorBody(winState, appData, tSec);
      case "my_computer":
        return renderMyComputerBody(appData);
      case "cmd_prompt":
        return renderCmdPromptBody(appData, tSec);
      case "folder_explorer":
        return renderFolderExplorerBody(appData, tSec);
      case "device_manager":
        return renderDeviceManagerBody(appData, tSec);
      case "minesweeper":
        return renderMinesweeperBody(appData);
      case "winrar":
        return renderWinRarBody(appData, tSec);
      case "wav_player":
        return renderWavPlayerBody(appData, tSec);
      default:
        return `<div style="padding:12px;">${escapeHtml(winState.title)}</div>`;
    }
  }

  function appIconChar(app) {
    switch (app) {
      case "notepad_rules":
      case "notepad_hijack":
      case "notepad_note":
        return "📝";
      case "oo_chat":
        return "🐧";
      case "ie_xiaonei":
        return "🌐";
      case "image_viewer":
        return "🖼";
      case "recycle_bin":
        return "🗑";
      case "ttplayer":
        return "🎵";
      case "word_diary":
      case "word_editor":
        return "📘";
      case "my_computer":
        return "💻";
      case "cmd_prompt":
        return "⌨";
      case "folder_explorer":
        return "📁";
      case "device_manager":
        return "⚙";
      case "minesweeper":
        return "💣";
      case "winrar":
        return "📚";
      case "wav_player":
        return "🔊";
      default:
        return "🗔";
    }
  }

  window.StudioApps = {
    renderDesktopIcons,
    renderWindowBody,
    appIconChar,
    escapeHtml,
  };
})();
