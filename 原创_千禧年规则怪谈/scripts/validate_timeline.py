import argparse
import json
import sys
from pathlib import Path


def collect_image_refs(events):
    refs = []
    for idx, ev in enumerate(events):
        for key in ("wallpaper", "image"):
            val = ev.get(key)
            if isinstance(val, str) and val.strip():
                refs.append((idx, key, val.strip()))
        props = ev.get("props")
        if isinstance(props, dict):
            img = props.get("image")
            if isinstance(img, str) and img.strip():
                refs.append((idx, "props.image", img.strip()))
    return refs


def validate_timeline(timeline_path, project_root, allow_missing_images=False):
    errors = []
    if not timeline_path.exists():
        return [f"时间轴文件不存在: {timeline_path}"]

    try:
        raw = json.loads(timeline_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        return [f"JSON 解析失败: {exc}"]

    if not isinstance(raw, list) or len(raw) == 0:
        return ["ep01_timeline.json 必须为非空 JSON 数组"]

    prev_t = -1.0
    meta_event = None
    end_event = None

    has_cold_open = False
    has_ime_backspace_pause = False
    has_web_rules = False
    has_cmd_ping = False
    has_visual_uncanny = False
    has_popup_storm = False
    has_hard_cut_silence = False

    for idx, ev in enumerate(raw):
        if not isinstance(ev, dict):
            errors.append(f"事件 #{idx} 不是对象")
            continue
        if "t" not in ev or "type" not in ev:
            errors.append(f"事件 #{idx} 缺少必需字段 t 或 type")
            continue

        t = ev["t"]
        if not isinstance(t, (int, float)) or isinstance(t, bool) or t < 0:
            errors.append(f"事件 #{idx} 的时间戳 t 非法: {t!r}")
            continue

        if t < prev_t:
            errors.append(f"事件 #{idx} 时间戳倒退: {t} < {prev_t}")
        prev_t = float(t)

        ev_type = ev["type"]
        if not isinstance(ev_type, str) or not ev_type:
            errors.append(f"事件 #{idx} 的 type 非法: {ev_type!r}")
            continue

        if ev_type == "meta":
            meta_event = ev
            for field in ("duration", "fps", "width", "height"):
                if field not in ev:
                    errors.append(f"meta 事件缺少字段: {field}")
        elif ev_type == "end":
            end_event = ev

        if ev_type == "popup_spawn" and t < 4.0:
            has_cold_open = True

        if ev_type == "ime_type":
            steps = ev.get("steps")
            if not isinstance(steps, list) or len(steps) == 0:
                errors.append(f"事件 #{idx} ime_type 缺少有效 steps 列表")
            else:
                prev_dt = -1.0
                actions = set()
                for s_idx, step in enumerate(steps):
                    dt = step.get("dt")
                    if not isinstance(dt, (int, float)) or dt < 0 or dt < prev_dt:
                        errors.append(f"事件 #{idx} step #{s_idx} dt 非法或倒退: {dt!r}")
                    else:
                        prev_dt = float(dt)
                    actions.add(step.get("action"))
                if {"pinyin", "backspace", "pause"}.issubset(actions):
                    has_ime_backspace_pause = True

        if ev_type in ("win_open", "ie_navigate"):
            page = ev.get("page") or (ev.get("props") or {}).get("page")
            if page in ("tieba_post", "factory_duty", "forum_2006"):
                has_web_rules = True

        if ev_type == "cmd_type":
            if "ping" in str(ev.get("text", "")).lower():
                has_cmd_ping = True

        if ev_type == "win_open" and ev.get("app") == "viewer":
            img = (ev.get("props") or {}).get("image", "")
            if "id_uncanny" in img:
                has_visual_uncanny = True

        if ev_type == "popup_storm":
            has_popup_storm = True
            for field in ("duration", "count"):
                if field not in ev or ev[field] <= 0:
                    errors.append(f"事件 #{idx} popup_storm 缺少有效字段 {field}")

        if ev_type == "audio_cue" and ev.get("kind") == "hard_cut_silence" and t >= 200.0:
            has_hard_cut_silence = True

    if meta_event is None:
        errors.append("缺少 meta 事件")
    if end_event is None:
        errors.append("缺少 end 事件")
    if meta_event is not None and end_event is not None:
        declared = float(meta_event.get("duration", 0))
        actual_end = float(end_event["t"])
        if abs(declared - actual_end) > 0.01:
            errors.append(f"meta.duration ({declared}) 与 end.t ({actual_end}) 不一致")
        if declared < 180.0 or declared > 600.0:
            errors.append(f"总时长超出合理区间: {declared}s")

    stage_checks = [
        (has_cold_open, "缺少冷开场弹窗事件 (t < 4.0)"),
        (has_ime_backspace_pause, "缺少含拼音候选、退格删改与停顿的 ime_type 事件"),
        (has_web_rules, "缺少贴吧/论坛/值班表网页查证事件"),
        (has_cmd_ping, "缺少 CMD ping 技术排查事件"),
        (has_visual_uncanny, "缺少恐怖谷证件照查看事件"),
        (has_popup_storm, "缺少高潮 popup_storm 事件"),
        (has_hard_cut_silence, "缺少结尾高潮硬切死寂事件"),
    ]
    for ok, msg in stage_checks:
        if not ok:
            errors.append(msg)

    image_refs = collect_image_refs(raw)
    missing_images = []
    for idx, field, rel_path in image_refs:
        full_path = project_root / rel_path
        if not full_path.exists():
            missing_images.append(f"事件 #{idx} ({field}) 引用图片不存在: {rel_path}")
        elif full_path.stat().st_size == 0:
            errors.append(f"事件 #{idx} ({field}) 引用图片为空文件: {rel_path}")

    if missing_images and not allow_missing_images:
        errors.extend(missing_images)

    return errors


def main():
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent
    default_timeline = project_root / "story" / "ep01_timeline.json"

    parser = argparse.ArgumentParser(description="校验第 01 集演播时间轴 JSON")
    parser.add_argument("--timeline", type=Path, default=default_timeline)
    parser.add_argument("--allow-missing-images", action="store_true")
    args = parser.parse_args()

    errors = validate_timeline(args.timeline, project_root, args.allow_missing_images)
    if errors:
        print("时间轴校验失败:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        sys.exit(1)

    data = json.loads(args.timeline.read_text(encoding="utf-8"))
    meta = next(ev for ev in data if ev.get("type") == "meta")
    refs = sorted({ref for _, _, ref in collect_image_refs(data)})
    print(
        f"时间轴校验通过: 共 {len(data)} 条事件, 总时长 {meta['duration']}s "
        f"({int(meta['duration'] * meta['fps'])} 帧 @ {meta['fps']}fps), "
        f"引用图片 {len(refs)} 张: {', '.join(refs)}"
    )


if __name__ == "__main__":
    main()
