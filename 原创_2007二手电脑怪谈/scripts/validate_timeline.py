import argparse
import json
import sys
from pathlib import Path

ALLOWED_TYPES = {
    "meta",
    "wallpaper_set",
    "clock_set",
    "camera",
    "bsod_set",
    "blackout",
    "mascot_state",
    "mascot_bubble",
    "tray_record",
    "cursor_move",
    "cursor_click",
    "cursor_hijack",
    "desktop_icon_select",
    "win_open",
    "win_focus",
    "win_minimize",
    "win_minimize_all",
    "win_close",
    "notepad_scroll",
    "notepad_autotype",
    "ime_type",
    "oo_msg",
    "ie_address_type",
    "ie_navigate",
    "recycle_select",
    "recycle_context",
    "recycle_restore",
    "ttplayer_state",
    "word_select_all",
    "error_popup",
    "audio_cue",
    "end",
}


def fail(msg):
    print(json.dumps({
        "status": "error",
        "type": "TimelineValidationError",
        "message": msg,
        "suggestion": "检查 story/ep01_timeline.json 的事件顺序、必需字段与 assets/images 资源路径。",
    }, ensure_ascii=False))
    sys.exit(1)


def main():
    parser = argparse.ArgumentParser(description="校验 ep01_timeline.json 结构、单调性与资源引用")
    parser.add_argument(
        "--timeline",
        default=None,
        help="时间轴 JSON 路径（默认指向项目 story/ep01_timeline.json）",
    )
    parser.add_argument(
        "--structure-only",
        action="store_true",
        help="仅校验 JSON 结构与六幕关键事件，跳过尚未生成的图片存在性检查",
    )
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent.parent
    timeline_path = Path(args.timeline).resolve() if args.timeline else project_root / "story" / "ep01_timeline.json"

    if not timeline_path.is_file():
        fail(f"时间轴文件不存在: {timeline_path}")

    raw = timeline_path.read_text(encoding="utf-8")
    try:
        events = json.loads(raw)
    except json.JSONDecodeError as exc:
        fail(f"JSON 解析失败: {exc}")

    if not isinstance(events, list) or len(events) < 30:
        fail("顶层结构必须是非空 JSON 数组，且包含完整六幕事件。")

    meta = events[0]
    if meta.get("type") != "meta":
        fail("首条事件必须为 type='meta'。")

    duration = float(meta.get("duration", 0.0))
    if not (240.0 <= duration <= 250.0):
        fail(f"总时长偏离目标 245 秒: {duration}")

    if meta.get("width") != 960 or meta.get("height") != 720 or meta.get("fps") != 30:
        fail("画幅与帧率元数据必须为 960x720 @ 30fps。")

    last_t = -1.0
    referenced_images = set(meta.get("assets", []))
    seen_types = set()

    has_cold_open_bsod = False
    has_rules_txt = False
    has_oo_ime = False
    has_xiaonei = False
    has_admission = False
    has_mascot_stop_zzz = False
    has_mascot_stare = False
    has_recycle_restore = False
    has_tray_record = False
    has_word_ctrl_a = False
    has_cursor_hijack = False
    has_autotype = False
    has_mascot_realname = False
    has_bsod_99 = False
    has_blackout_cut = False

    for idx, ev in enumerate(events):
        if not isinstance(ev, dict):
            fail(f"第 {idx} 条事件不是对象。")
        if "t" not in ev or "type" not in ev:
            fail(f"第 {idx} 条事件缺少 t 或 type 字段。")

        t = ev["t"]
        if not isinstance(t, (int, float)) or t < 0.0:
            fail(f"第 {idx} 条事件时间戳非法: {t}")
        if t < last_t - 1e-9:
            fail(f"第 {idx} 条事件时间戳非单调递增: {t} < {last_t}")
        if t > duration + 1e-6:
            fail(f"第 {idx} 条事件时间戳超出总时长 {duration}: {t}")
        last_t = float(t)

        ev_type = ev["type"]
        if ev_type not in ALLOWED_TYPES:
            fail(f"第 {idx} 条事件包含未知类型: {ev_type}")
        seen_types.add(ev_type)

        for key in ("src", "mascotSrc"):
            val = ev.get(key)
            if isinstance(val, str) and val.startswith("assets/"):
                referenced_images.add(val)

        if ev_type == "bsod_set" and ev.get("visible"):
            if ev.get("mode") == "cold_open" and t < 4.0:
                has_cold_open_bsod = True
            if ev.get("mode") == "finale" and ev.get("progress") == 99:
                has_bsod_99 = True
        elif ev_type == "win_open" and ev.get("id") == "notepad_rules":
            has_rules_txt = True
        elif ev_type == "ime_type" and ev.get("steps"):
            if any(step.get("cands") for step in ev["steps"]):
                has_oo_ime = True
        elif ev_type == "ie_navigate" and "xiaonei.com" in ev.get("url", ""):
            has_xiaonei = True
        elif ev_type == "win_open" and ev.get("id") == "img_admission":
            has_admission = True
        elif ev_type == "mascot_state":
            if ev.get("state") == "awake_still":
                has_mascot_stop_zzz = True
            elif ev.get("state") == "stare":
                has_mascot_stare = True
        elif ev_type == "recycle_restore":
            has_recycle_restore = True
        elif ev_type == "tray_record" and ev.get("visible"):
            has_tray_record = True
        elif ev_type == "word_select_all" and ev.get("selected"):
            has_word_ctrl_a = True
        elif ev_type == "cursor_hijack":
            has_cursor_hijack = True
        elif ev_type == "notepad_autotype":
            has_autotype = True
        elif ev_type == "mascot_bubble" and "林舒" in ev.get("text", "") and t >= 228.0:
            has_mascot_realname = True
        elif ev_type == "blackout" and ev.get("visible") and 240.5 <= t <= 241.5:
            has_blackout_cut = True

    if events[-1].get("type") != "end" or abs(events[-1]["t"] - duration) > 1e-6:
        fail("末条事件必须为 type='end' 且时间戳等于 meta.duration。")

    required_checks = [
        (has_cold_open_bsod, "缺少第一幕 0–4s 蓝屏冷开场"),
        (has_rules_txt, "缺少第二幕《卖机叮嘱.txt》记事本事件"),
        (has_oo_ime, "缺少第二幕 OO2008 聊天与 5 候选拼音输入法事件"),
        (has_xiaonei, "缺少第三幕实名制校内网登录事件"),
        (has_admission, "缺少第三幕大学录取通知书查看事件"),
        (has_mascot_stop_zzz, "缺少第三幕小满停呼噜暗线事件"),
        (has_mascot_stare, "缺少第四幕小满睁眼盯鼠标事件"),
        (has_recycle_restore, "缺少第四幕回收站文件还原事件"),
        (has_tray_record, "缺少第四幕托盘麦克风隐蔽录音事件"),
        (has_word_ctrl_a, "缺少第五幕 Word Ctrl+A 白字反规则现形事件"),
        (has_cursor_hijack, "缺少第六幕鼠标劫持弹回事件"),
        (has_autotype, "缺少第六幕记事本模仿口癖自动打字事件"),
        (has_mascot_realname, "缺少第六幕小满气泡叫出真名“林舒”事件"),
        (has_bsod_99, "缺少第六幕中文 BSOD 99% 进度事件"),
        (has_blackout_cut, "缺少第六幕 99% 硬切黑屏死寂事件"),
    ]
    for ok, err_msg in required_checks:
        if not ok:
            fail(err_msg)

    if not referenced_images:
        fail("时间轴未声明任何 assets/images 图片引用。")

    missing_images = []
    if not args.structure_only:
        for rel_path in sorted(referenced_images):
            full_path = project_root / rel_path
            if not full_path.is_file() or full_path.stat().st_size == 0:
                missing_images.append(rel_path)
            else:
                header = full_path.read_bytes()[:8]
                if header != b"\x89PNG\r\n\x1a\n":
                    fail(f"图片文件不是合法 PNG 格式: {rel_path}")
        if missing_images:
            fail(f"以下引用图片尚未生成或为空文件: {', '.join(missing_images)}")

    print(json.dumps({
        "status": "ok",
        "events": len(events),
        "duration_sec": duration,
        "frames_at_30fps": int(round(duration * 30)),
        "checked_images": len(referenced_images),
        "structure_only": bool(args.structure_only),
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
