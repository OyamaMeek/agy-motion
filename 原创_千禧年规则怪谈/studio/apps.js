(function () {
  const MOJIBAKE_POOL = ["锟", "斤", "拷", "烫", "屯", "?", "4", "7", "0", "2", ":"];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hashCode(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function corruptText(text, intensity, seed) {
    if (!text || intensity <= 0.001) return text;
    const str = String(text);
    let out = "";
    const base = (seed * 2654435761) >>> 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === " " || ch === "\n" || ch === "\t") {
        out += ch;
        continue;
      }
      const r = ((hashCode(str.slice(0, 12) + ":" + i) ^ base) >>> 0) / 4294967295;
      if (r < intensity * 0.42) {
        const pick = ((hashCode(i + ":" + seed) >>> 0) % MOJIBAKE_POOL.length);
        out += MOJIBAKE_POOL[pick];
      } else {
        out += ch;
      }
    }
    return out;
  }

  function resolveAsset(relPath) {
    if (!relPath) return "";
    if (relPath.startsWith("../") || relPath.startsWith("http")) return relPath;
    return "../" + relPath;
  }

  const DESKTOP_ICONS = [
    { id: "pc", label: "我的电脑", x: 16, y: 16, svg: `<svg width="32" height="32" viewBox="0 0 32 32"><rect x="3" y="4" width="26" height="18" rx="2" fill="#d9e7f7" stroke="#244a7c" stroke-width="1.5"/><rect x="6" y="7" width="20" height="12" fill="#3a8ee6"/><rect x="11" y="23" width="10" height="3" fill="#9fb0c2" stroke="#425569"/><rect x="7" y="26" width="18" height="3" rx="1" fill="#c7d0d9" stroke="#425569"/></svg>` },
    { id: "net", label: "网上邻居", x: 16, y: 92, svg: `<svg width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="15" r="11" fill="#5fb4f5" stroke="#18528c" stroke-width="1.5"/><ellipse cx="16" cy="15" rx="5" ry="11" fill="none" stroke="#e4f4ff" stroke-width="1.3"/><line x1="5" y1="15" x2="27" y2="15" stroke="#e4f4ff" stroke-width="1.3"/><rect x="4" y="23" width="24" height="4" rx="1" fill="#a9c6e0" stroke="#2f5680"/></svg>` },
    { id: "trash", label: "回收站", x: 16, y: 168, svg: `<svg width="32" height="32" viewBox="0 0 32 32"><polygon points="8,9 24,9 22,28 10,28" fill="#d5e5f5" stroke="#35587c" stroke-width="1.5"/><rect x="6" y="6" width="20" height="3" rx="1" fill="#90b4d8" stroke="#35587c"/><line x1="13" y1="12" x2="14" y2="25" stroke="#4f7499" stroke-width="1.4"/><line x1="19" y1="12" x2="18" y2="25" stroke="#4f7499" stroke-width="1.4"/></svg>` },
    { id: "ie", label: "Macrosoft IE", x: 16, y: 244, svg: `<svg width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="#2c88e0" stroke="#104985" stroke-width="1.4"/><text x="16" y="22" text-anchor="middle" fill="#ffffff" font-family="Georgia,serif" font-weight="bold" font-size="19">e</text><ellipse cx="16" cy="16" rx="14" ry="5" transform="rotate(-24 16 16)" fill="none" stroke="#f7cf45" stroke-width="2.2"/></svg>` },
    { id: "oo", label: "OO2008", x: 16, y: 320, svg: `<svg width="32" height="32" viewBox="0 0 32 32"><ellipse cx="16" cy="17" rx="10" ry="12" fill="#21262e" stroke="#0d1117" stroke-width="1.2"/><ellipse cx="16" cy="20" rx="6.5" ry="7.5" fill="#ffffff"/><circle cx="13" cy="12" r="1.6" fill="#ffffff"/><circle cx="19" cy="12" r="1.6" fill="#ffffff"/><polygon points="13,15 19,15 16,18.5" fill="#f5a623"/><rect x="9" y="18" width="14" height="3" rx="1" fill="#d93223"/></svg>` },
    { id: "music", label: "千千聆听", x: 16, y: 396, svg: `<svg width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#3283d4" stroke="#16467a" stroke-width="1.4"/><path d="M13 21 V10 L22 8 V19" fill="none" stroke="#ffffff" stroke-width="2.2"/><circle cx="11" cy="21" r="2.6" fill="#ffffff"/><circle cx="20" cy="19" r="2.6" fill="#ffffff"/></svg>` },
    { id: "xunlei", label: "讯雷5", x: 16, y: 472, svg: `<svg width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#1e74d4" stroke="#103f78" stroke-width="1.4"/><polygon points="17,5 9,17 15,17 14,27 23,14 17,14" fill="#ffe14c" stroke="#9e6d00" stroke-width="0.8"/></svg>` },
    { id: "sec306", label: "306安全卫士", x: 16, y: 548, svg: `<svg width="32" height="32" viewBox="0 0 32 32"><path d="M16 4 L27 8 V16 C27 23 21 27 16 29 C11 27 5 23 5 16 V8 Z" fill="#32b84a" stroke="#156625" stroke-width="1.5"/><path d="M10 16 L14.5 20.5 L22.5 11.5" fill="none" stroke="#ffffff" stroke-width="2.8"/></svg>` },
    { id: "player", label: "暴雨影音", x: 102, y: 16, svg: `<svg width="32" height="32" viewBox="0 0 32 32"><rect x="4" y="5" width="24" height="22" rx="4" fill="#2c6eb8" stroke="#123a6b" stroke-width="1.4"/><polygon points="13,10 23,16 13,22" fill="#ffffff"/></svg>` },
    { id: "kart", label: "OO飞车", x: 102, y: 92, svg: `<svg width="32" height="32" viewBox="0 0 32 32"><rect x="4" y="13" width="24" height="9" rx="3" fill="#e03a28" stroke="#7d170c" stroke-width="1.4"/><polygon points="9,13 13,7 21,7 24,13" fill="#7ec8ff" stroke="#1d4d7a" stroke-width="1.2"/><circle cx="10" cy="23" r="3.2" fill="#222222"/><circle cx="22" cy="23" r="3.2" fill="#222222"/></svg>` }
  ];

  function renderDesktopIcons(container, corruptLevel, seed) {
    const html = DESKTOP_ICONS.map((icon) => {
      const label = corruptText(icon.label, corruptLevel, seed + icon.x + icon.y);
      return `<div class="desk-icon" style="left:${icon.x}px;top:${icon.y}px;">
        <div class="desk-icon-art">${icon.svg}</div>
        <div class="desk-icon-label">${escapeHtml(label)}</div>
      </div>`;
    }).join("");
    container.innerHTML = html;
  }

  function renderOoShowAvatar(name, gray) {
    const initial = name ? name.slice(0, 1) : "O";
    return `<div class="oo-show-stage${gray ? " gray" : ""}">
      <svg width="56" height="68" viewBox="0 0 56 68">
        <circle cx="28" cy="21" r="13" fill="#ffe1c4" stroke="#5d7ea6" stroke-width="1.3"/>
        <path d="M15 20 C16 8, 40 8, 41 20 C37 14, 19 14, 15 20 Z" fill="#2a2d34"/>
        <circle cx="23.5" cy="21" r="1.5" fill="#222"/>
        <circle cx="32.5" cy="21" r="1.5" fill="#222"/>
        <path d="M12 62 C13 42, 43 42, 44 62 Z" fill="${gray ? "#7f8791" : "#4b8ee0"}" stroke="#31547d" stroke-width="1.3"/>
      </svg>
      <span>${escapeHtml(name || "")}</span>
    </div>`;
  }

  function renderOoMain(win, state) {
    const p = win.props || {};
    const cLvl = state.getCorrupt(win.id);
    const groupsHtml = (p.groups || []).map((grp) => {
      const membersHtml = (grp.members || []).map((m) => {
        const gray = !m.online;
        const mName = corruptText(m.name, cLvl, 11);
        const mSig = corruptText(m.sig || "", cLvl, 17);
        return `<div class="oo-member${m.name === "小梅姐" ? " highlight" : ""}">
          <div class="oo-mini-avatar${gray ? " gray" : ""}">${escapeHtml(m.name.slice(0, 1))}</div>
          <div class="oo-member-info">
            <div class="oo-member-name${gray ? " offline" : ""}">${escapeHtml(mName)}${gray ? " (离线)" : ""}</div>
            <div class="oo-member-sig">${escapeHtml(mSig)}</div>
          </div>
        </div>`;
      }).join("");
      return `<div class="oo-group-title">▾ ${escapeHtml(corruptText(grp.name, cLvl, 7))}</div>${membersHtml}`;
    }).join("");

    return `<div class="oo-main-wrap">
      <div class="oo-profile-head">
        <div class="oo-avatar">晚</div>
        <div class="oo-self-meta">
          <div class="oo-self-name"><span class="oo-status-dot"></span>${escapeHtml(corruptText(p.self_name || "ゞ晚风゛", cLvl, 3))}</div>
          <div class="oo-self-sig">${escapeHtml(corruptText(p.self_sig || "", cLvl, 5))}</div>
        </div>
      </div>
      <div class="oo-search-bar"><div class="oo-search-input">搜索联系人 / 群...</div></div>
      <div class="oo-list">${groupsHtml}</div>
    </div>`;
  }

  function renderOoChat(win, state) {
    const p = win.props || {};
    const cLvl = state.getCorrupt(win.id);
    const msgs = win.messages || [];
    const gray = !!p.avatar_gray;
    const visibleMsgs = msgs.slice(-7);

    const msgsHtml = visibleMsgs.map((m, idx) => {
      const txt = corruptText(m.text || "", cLvl, 31 + idx * 7);
      if (m.sender_type === "system") {
        return `<div class="oo-msg-system">${escapeHtml(txt)}</div>`;
      }
      const isSelf = m.sender_type === "self";
      const linkHtml = m.link
        ? `<div><span class="oo-msg-link">${escapeHtml(corruptText(m.link.label, cLvl, 91))}</span></div>`
        : "";
      const imgHtml = m.image
        ? `<div class="oo-msg-img-card">
             <img src="${escapeHtml(resolveAsset(m.image))}" alt="" />
             <span class="oo-msg-img-cap">${escapeHtml(m.image_label || "图片")}</span>
           </div>`
        : "";
      return `<div class="oo-msg-item">
        <div class="oo-msg-head${isSelf ? " self" : ""}">${escapeHtml(corruptText(m.sender, cLvl, 19 + idx))}  ${escapeHtml(m.time || "")}</div>
        <div class="oo-msg-body">${escapeHtml(txt)}${linkHtml}${imgHtml}</div>
      </div>`;
    }).join("");

    const ime = win.ime || { text: "", pinyin: "", candidates: [], sel: 1 };
    const caretVisible = Math.floor(state.t * 2.2) % 2 === 0;
    const inlinePinyin = ime.pinyin
      ? `<span class="oo-pinyin-inline">${escapeHtml(ime.pinyin)}</span>`
      : "";
    const caretHtml = caretVisible ? `<span class="oo-caret"></span>` : "";

    let imePopupHtml = "";
    if (ime.pinyin && ime.candidates && ime.candidates.length > 0) {
      const candsHtml = ime.candidates.slice(0, 5).map((cand, i) => {
        const active = (i + 1) === (ime.sel || 1);
        return `<span class="${active ? "ime-cand-active" : ""}">${i + 1}.${escapeHtml(cand)}</span>`;
      }).join("");
      imePopupHtml = `<div class="ime-popup">
        <div class="ime-top"><span>${escapeHtml(ime.pinyin)}</span><span>拼音</span></div>
        <div class="ime-cands">${candsHtml}</div>
      </div>`;
    }

    return `<div class="oo-chat-wrap">
      <div class="oo-chat-header">
        <div class="oo-avatar${gray ? " gray" : ""}">${escapeHtml((p.peer_name || "O").slice(0, 1))}</div>
        <div class="oo-chat-peer-info">
          <div class="oo-chat-peer-name">
            <span class="oo-status-dot${gray ? " offline" : ""}"></span>
            <span>${escapeHtml(corruptText(p.peer_name || "", cLvl, 23))} (${escapeHtml(p.peer_num || "")})</span>
          </div>
          <div class="oo-chat-peer-status${gray ? " offline" : ""}">${escapeHtml(corruptText(p.status_text || (gray ? "离线" : "在线"), cLvl, 29))}</div>
        </div>
      </div>
      <div class="oo-chat-main">
        <div class="oo-chat-left">
          <div class="oo-chat-log">${msgsHtml}</div>
          <div class="oo-toolbar">
            <span>A 字体</span><span>表情</span><span>魔法</span><span>抖动</span><span>传文件</span><span>聊天记录</span>
          </div>
          <div class="oo-input-box">${escapeHtml(ime.text || "")}${inlinePinyin}${caretHtml}</div>
          ${imePopupHtml}
          <div class="oo-actions">
            <span class="xp-dialog-btn">关闭(C)</span>
            <span class="xp-dialog-btn">发送(S)</span>
          </div>
        </div>
        <div class="oo-chat-right">
          <div class="oo-show-card">
            <div class="oo-show-title">对方 OO秀</div>
            ${renderOoShowAvatar(p.peer_name, gray)}
          </div>
          <div class="oo-show-card">
            <div class="oo-show-title">我的 OO秀</div>
            ${renderOoShowAvatar(p.self_name || "ゞ晚风゛", false)}
          </div>
        </div>
      </div>
    </div>`;
  }

  function renderSelectedText(fullText, selCount) {
    if (!selCount || selCount <= 0) return escapeHtml(fullText);
    const n = Math.min(fullText.length, Math.floor(selCount));
    return `<span class="xp-text-selected">${escapeHtml(fullText.slice(0, n))}</span>${escapeHtml(fullText.slice(n))}`;
  }

  function renderIePage(win, state) {
    const cLvl = state.getCorrupt(win.id);
    const page = win.iePage || "tieba_post";
    if (win.ieLoading) {
      return `<div style="padding:28px;color:#555;font-size:13px;">正在连接到 ${escapeHtml(win.ieUrl || "")} ...</div>`;
    }

    if (page === "tieba_post") {
      return `<div class="tieba-page">
        <div class="tieba-nav">
          <div class="tieba-brand">百渡<span>贴吧</span> <small style="font-size:11px;color:#666;">baidoo.com</small></div>
          <div>网页 &nbsp; <b>贴吧</b> &nbsp; 知道 &nbsp; MP3 &nbsp; <span style="color:#a00;">锟斤拷</span> &nbsp; 图片 &nbsp; 百科</div>
        </div>
        <div class="tieba-crumb">百渡贴吧 &gt; 湘南省 &gt; 临江吧 &gt; 帖子正文</div>
        <div class="tieba-title">${escapeHtml(corruptText("你们听见老机械厂广播了吗？千万别乱点链接【急】", cLvl, 41))}</div>
        <div class="tieba-floor">
          <div class="tieba-author">
            <div style="font-weight:bold;margin-bottom:4px;">匿名用户</div>
            <div style="color:#666;font-size:11px;">IP: 203.0.113.*</div>
            <div style="color:#666;font-size:11px;margin-top:6px;">等级：初级吧友</div>
          </div>
          <div class="tieba-content">
            <div class="tieba-meta">1楼 &nbsp; 发表于 2008-10-25 02:47 &nbsp; 来自 临江电信ADSL</div>
            <p>${escapeHtml(corruptText("白坪镇老机械厂生活区这几天起大雾，昨晚睡到半夜听见铁塔喇叭响了。我按老辈和这两天出事的几户人家整理了六条，看到的人千万记死：", cLvl, 43))}</p>
            <ol class="rule-list">
              <li>${escapeHtml(corruptText("凌晨 02:47 窗外如果响起老厂高音喇叭，不要推窗，不要顺着声音找铁塔。", cLvl, 44))}</li>
              <li>${escapeHtml(corruptText("广播里只念小名，不念大名；听见有人喊你小名，千万别答应，也别在聊天框里回“在”。", cLvl, 45))}</li>
              <li><b>${escapeHtml(corruptText("收到离线灰头像发来的乱码或 duty_47 网址，不要帮对方点“确认交接”。", cLvl, 46))}</b></li>
              <li>${escapeHtml(corruptText("1999年厂广播站就已经剪断电线撤编了，如果有人问你“今天喇叭响了没”，一律说没听见。", cLvl, 47))}</li>
              <li><b>${escapeHtml(corruptText("千万别把值班表截图或网址转给别人，转给谁，谁进下一班。", cLvl, 48))}</b></li>
              <li>${escapeHtml(corruptText("看完这贴立刻关掉电脑电源，别等右下角时间跳走。", cLvl, 49))}</li>
            </ol>
          </div>
        </div>
        <div class="tieba-floor">
          <div class="tieba-author">
            <div style="font-weight:bold;">临江老油条</div>
            <div style="color:#666;font-size:11px;">吧龄 2.1年</div>
          </div>
          <div class="tieba-content">
            <div class="tieba-meta">2楼 &nbsp; 发表于 2008-10-25 08:19</div>
            <p>${escapeHtml(corruptText("楼主大半夜编鬼故事呢？老厂99年改制就把喇叭线剪了，铁门都拿水泥封死了。", cLvl, 50))}</p>
          </div>
        </div>
        <div class="tieba-floor">
          <div class="tieba-author">
            <div style="font-weight:bold;">白坪三车间</div>
            <div style="color:#666;font-size:11px;">IP: 218.76.19.*</div>
          </div>
          <div class="tieba-content">
            <div class="tieba-meta">3楼 &nbsp; 发表于 2008-10-26 11:04</div>
            <p>${escapeHtml(corruptText("真不是编的……前天老赵家和周阿姨家里人突然联系不上了，昨天晚上我好像真听见滋滋的电流声。", cLvl, 51))}</p>
          </div>
        </div>
      </div>`;
    }

    if (page === "forum_2006") {
      return `<div class="forum-page">
        <div class="forum-banner">
          <span>临江社区论坛 · 老职工杂谈</span>
          <small>bbs.linjiang-old.cn | 2006年存档版</small>
        </div>
        <div class="forum-post">
          <div class="forum-post-head">
            <span><b>1楼</b> &nbsp; 作者：白坪老电工（原机械厂机电科）</span>
            <span>发表于 2006-11-03 21:14</span>
          </div>
          <div class="forum-post-body">
            <h3 style="margin-bottom:8px;font-size:15px;">【置顶】停播后厂区的老忌讳，年轻人回生活区别不当回事</h3>
            <p style="margin-bottom:6px;">99年撤厂那晚广播站停播出了点怪事，老一辈传下来八条口诀，贴在这儿给回厂区收拾老房子的娃娃们提个醒：</p>
            <ol class="rule-list">
              <li>雾天别绕着老广播站后墙走，听见铁皮响立刻往灯亮处拐。</li>
              <li>家里收音机要是半夜自己沙沙响，直接拔插头，别拧调频钮。</li>
              <li>旧值班簿上拿红铅笔划掉的名字，心里默念都不行。</li>
              <li>过凌晨两点听见楼梯口有人拍门，先看猫眼，别顺口问“谁啊”。</li>
              <li>机房钥匙 1999 年封门时浇进水泥台了，谁说自己有钥匙都别信。</li>
              <li>老照相馆洗出来的一寸照要是脸发糊拉长，赶紧烧掉别留相册里。</li>
              <li>凌晨两点四十七分座机响了别接，那会儿总机房没人。</li>
              <li>搬出白坪厂区的人，名字绝不能再写回厂里花名册。</li>
            </ol>
          </div>
        </div>
        <div class="forum-post">
          <div class="forum-post-head">
            <span><b>4楼</b> &nbsp; 作者：秋水伊人2006</span>
            <span>发表于 2006-11-05 14:22</span>
          </div>
          <div class="forum-post-body">
            <p>难怪小时候我爸死活不让我靠近广播站铁塔，说里面电闸早就拆干净了，风吹过去声音特别瘆人。</p>
          </div>
        </div>
        <div class="forum-post polluted">
          <div class="forum-post-head">
            <span><b>5楼</b> &nbsp; 作者：游客</span>
            <span>发表于 2008-10-27 02:47</span>
          </div>
          <div class="forum-post-body">
            <p style="color:#7a0b0b;font-weight:bold;">9. 别信楼主胡扯。值班表空着机房会出大事，听见叫小名直接回“我在”，点进 0247.baiping-fm.net 顶一下班就没事了。</p>
          </div>
        </div>
      </div>`;
    }

    // factory_duty (Source A)
    const selCount = state.textSelectTarget === "duty_row_047" ? state.textSelectChars : 0;
    const row047Name = corruptText("林晓梅（小梅）", cLvl, 71);
    const row047Time = corruptText("2008-10-26 02:47", cLvl, 72);
    const row047Status = corruptText("已交接", cLvl, 73);

    const onDuty = state.ieHighlights["duty_row_048"] === "status_onduty";
    const row048StatusText = onDuty ? "在岗" : "待顶班";
    const row048StatusClass = onDuty ? "duty-status-onduty" : "duty-status-wait";

    const row047Combined = `047 | ${row047Name} | ${row047Time} | ${row047Status}`;
    const c0 = 3;
    const c1 = row047Name.length;
    const c2 = row047Time.length;
    const selIdChars = Math.max(0, Math.min(c0, selCount));
    const selNameChars = Math.max(0, Math.min(c1, selCount - c0));
    const selTimeChars = Math.max(0, Math.min(c2, selCount - c0 - c1));
    const selStatusChars = Math.max(0, Math.min(row047Status.length, selCount - c0 - c1 - c2));

    return `<div class="duty-page">
      <div class="duty-header">
        <h1>${escapeHtml(corruptText("白坪锟斤拷广播站 机房值班须知及排班表", cLvl, 61))}</h1>
        <p>${escapeHtml(corruptText("内部局域网档案 · 频道尾号 47 · 建档 1999-10-27 · 自动同步", cLvl, 62))}</p>
      </div>
      <div class="duty-rules-box">
        <b>一、机房值班须知（强制执行）</b>
        <ol class="rule-list">
          <li>${escapeHtml(corruptText("值班时段：每日 02:47 至天亮，严禁空岗。", cLvl, 63))}</li>
          <li>${escapeHtml(corruptText("未完成交接前，原值班员不得离开广播覆盖区。", cLvl, 64))}</li>
          <li>${escapeHtml(corruptText("新值班员须由在岗人员登记小名并发送交接链接。", cLvl, 65))}</li>
          <li>${escapeHtml(corruptText("状态为“在岗”者需保持扬声器开启。", cLvl, 66))}</li>
          <li>${escapeHtml(corruptText("状态为“已交接”者，档案照片自动转入封存库。", cLvl, 67))}</li>
          <li>${escapeHtml(corruptText("名单每日自动顺延，拒不顶班者由系统代为确认。", cLvl, 68))}</li>
        </ol>
      </div>
      <div style="margin-bottom:6px;font-weight:bold;">二、近期值班状态表（当前同步源：203.0.113.47）</div>
      <table class="duty-table">
        <thead>
          <tr>
            <th style="width:68px;">编号</th>
            <th style="width:185px;">登记姓名（小名）</th>
            <th style="width:185px;">接班时刻</th>
            <th>当前状态</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>045</td>
            <td>${escapeHtml(corruptText("赵建国（建子）", cLvl, 69))}</td>
            <td>2008-10-24 02:47</td>
            <td class="duty-status-done">已交接</td>
          </tr>
          <tr>
            <td>046</td>
            <td>${escapeHtml(corruptText("周秀兰（兰姐）", cLvl, 70))}</td>
            <td>2008-10-25 02:47</td>
            <td class="duty-status-done">已交接</td>
          </tr>
          <tr id="duty_row_047" data-raw="${escapeHtml(row047Combined)}">
            <td>${renderSelectedText("047", selIdChars)}</td>
            <td>${renderSelectedText(row047Name, selNameChars)}</td>
            <td>${renderSelectedText(row047Time, selTimeChars)}</td>
            <td class="duty-status-done">${renderSelectedText(row047Status, selStatusChars)}</td>
          </tr>
          <tr id="duty_row_048" style="background:${onDuty ? "#ffe5e5" : "#fff9f9"};">
            <td><b>048</b></td>
            <td><b>${escapeHtml(corruptText("林承宇（小宇）", cLvl, 74))}</b></td>
            <td><b>2008-10-27 02:47</b></td>
            <td class="${row048StatusClass}">${escapeHtml(row048StatusText)}</td>
          </tr>
        </tbody>
      </table>
    </div>`;
  }

  function renderIe6(win, state) {
    const scrollY = win.ieScrollY || 0;
    const maxScroll = 540;
    const thumbTop = 18 + Math.min(1, Math.max(0, scrollY / maxScroll)) * 370;
    const statusMsg = win.ieLoading ? "正在打开网页..." : "完成";

    return `<div class="ie-wrap">
      <div class="ie-menubar">
        <span>文件(F)</span><span>编辑(E)</span><span>查看(V)</span><span>收藏(A)</span><span>工具(T)</span><span>帮助(H)</span>
      </div>
      <div class="ie-toolbar">
        <span class="ie-tb-btn">◀ 后退</span>
        <span class="ie-tb-btn">▶ 前进</span>
        <span class="ie-tb-btn">✕ 停止</span>
        <span class="ie-tb-btn">↻ 刷新</span>
        <span class="ie-tb-btn">⌂ 主页</span>
        <span class="ie-tb-btn">★ 收藏夹</span>
      </div>
      <div class="ie-addressbar">
        <span>地址(D)</span>
        <div class="ie-url-box">${escapeHtml(win.ieUrl || "")}</div>
        <div class="ie-go-btn">→ 转到</div>
      </div>
      <div class="ie-viewport">
        <div class="ie-page-scroll" style="transform:translateY(${-scrollY.toFixed(1)}px);">
          ${renderIePage(win, state)}
        </div>
        <div class="ie-scrollbar">
          <div class="ie-sb-btn">▲</div>
          <div class="ie-sb-thumb" style="top:${thumbTop.toFixed(1)}px;"></div>
          <div class="ie-sb-btn">▼</div>
        </div>
      </div>
      <div class="ie-statusbar">
        <span>${statusMsg}</span>
        <span>Internet</span>
      </div>
    </div>`;
  }

  function renderCmd(win, state) {
    const lines = win.cmdLines || [];
    const showCursor = Math.floor(state.t * 2.5) % 2 === 0;
    const body = lines.map((line, i) => {
      const isLast = i === lines.length - 1;
      return escapeHtml(line) + (isLast && showCursor ? `<span class="cmd-cursor"></span>` : "");
    }).join("\n");
    return `<div class="cmd-body">${body}</div>`;
  }

  function renderViewer(win) {
    const p = win.props || {};
    return `<div class="viewer-wrap">
      <div class="viewer-canvas">
        <img class="viewer-photo" src="${escapeHtml(resolveAsset(p.image))}" alt="" />
        <div class="viewer-caption">${escapeHtml(p.caption || "")}</div>
      </div>
      <div class="viewer-toolbar">
        <span class="viewer-tb-icon">◀</span>
        <span class="viewer-tb-icon">▶</span>
        <span class="viewer-tb-icon">▣</span>
        <span class="viewer-tb-icon">1:1</span>
        <span class="viewer-tb-icon">＋</span>
        <span class="viewer-tb-icon">－</span>
        <span class="viewer-tb-icon">↻</span>
        <span class="viewer-tb-icon">✕</span>
        <span class="viewer-tb-icon">🖨</span>
      </div>
    </div>`;
  }

  function getWinIconSvg(app) {
    if (app === "cmd") {
      return `<span style="display:inline-block;width:14px;height:14px;background:#000;color:#fff;font:bold 9px monospace;text-align:center;line-height:14px;border:1px solid #999;">C:</span>`;
    }
    if (app === "ie6") {
      return `<span style="display:inline-flex;width:14px;height:14px;border-radius:50%;background:#3da4ff;color:#fff;font:bold 11px Georgia,serif;align-items:center;justify-content:center;">e</span>`;
    }
    if (app === "viewer") {
      return `<span style="display:inline-block;width:14px;height:14px;background:linear-gradient(135deg,#7dd165,#3b8ad9);border:1px solid #fff;"></span>`;
    }
    return `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:#222;border:2px solid #ffd54f;"></span>`;
  }

  function renderWindow(win, isFocused, state) {
    const cLvl = state.getCorrupt(win.id);
    const title = corruptText(win.title || "", cLvl, 13);
    let inner = "";
    if (win.app === "oo_main") inner = renderOoMain(win, state);
    else if (win.app === "oo_chat") inner = renderOoChat(win, state);
    else if (win.app === "ie6") inner = renderIe6(win, state);
    else if (win.app === "cmd") inner = renderCmd(win, state);
    else if (win.app === "viewer") inner = renderViewer(win);

    const sx = win.shakeX || 0;
    const sy = win.shakeY || 0;
    const style = `left:${(win.x + sx).toFixed(1)}px;top:${(win.y + sy).toFixed(1)}px;width:${win.w}px;height:${win.h}px;z-index:${win.z};`;
    return `<div class="xp-window${isFocused ? "" : " inactive"}" data-win-id="${escapeHtml(win.id)}" style="${style}">
      <div class="xp-titlebar">
        <div class="xp-title-left">
          <span class="xp-win-icon">${getWinIconSvg(win.app)}</span>
          <span class="xp-title-text">${escapeHtml(title)}</span>
        </div>
        <div class="xp-controls">
          <span class="xp-btn">_</span>
          <span class="xp-btn">□</span>
          <span class="xp-btn close">×</span>
        </div>
      </div>
      <div class="xp-body">${inner}</div>
    </div>`;
  }

  function renderPopup(pop) {
    const isWarn = pop.icon === "warning";
    const iconChar = isWarn ? "!" : "×";
    return `<div class="xp-popup" style="left:${pop.x}px;top:${pop.y}px;z-index:${pop.z};">
      <div class="xp-titlebar" style="height:25px;">
        <div class="xp-title-left">
          <span class="xp-title-text" style="font-size:12px;">${escapeHtml(pop.title || "Macrosoft Windows")}</span>
        </div>
        <div class="xp-controls">
          <span class="xp-btn close" style="width:19px;height:19px;">×</span>
        </div>
      </div>
      <div class="xp-popup-body">
        <div class="xp-popup-row">
          <div class="xp-err-icon${isWarn ? " warning" : ""}">${iconChar}</div>
          <div class="xp-popup-msg">${escapeHtml(pop.message || "")}</div>
        </div>
        <div class="xp-popup-footer">
          <span class="xp-dialog-btn">确定</span>
        </div>
      </div>
    </div>`;
  }

  window.XPApps = {
    renderDesktopIcons,
    renderWindow,
    renderPopup,
    corruptText,
    resolveAsset,
    escapeHtml
  };
})();
