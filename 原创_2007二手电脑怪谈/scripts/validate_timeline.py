import argparse
import json
import sys
from pathlib import Path

ALLOWED_TYPES = {
    "meta",
    "desktop_profile",
    "desktop_add_icon",
    "desktop_rename_icon",
    "recycle_icon_state",
    "wallpaper_set",
    "clock_set",
    "camera",
    "bsod_set",
    "blackout",
    "mascot_state",
    "mascot_bubble",
    "tray_record",
    "tray_mute",
    "tray_net",
    "tray_hw_balloon",
    "shutter_flash",
    "cmd_exec",
    "explorer_set",
    "devmgr_set",
    "img_reveal",
    "recovery_dialog",
    "word_save_dialog",
    "cursor_move",
    "cursor_click",
    "cursor_hijack",
    "desktop_icon_select",
    "win_open",
    "win_focus",
    "win_minimize",
    "win_minimize_all",
    "win_close",
    "win_rename",
    "notepad_scroll",
    "notepad_autotype",
    "ime_type",
    "oo_msg",
    "ie_address_type",
    "ie_navigate",
    "tieba_set",
    "oo_video_set",
    "oo_typing_set",
    "minesweeper_set",
    "winrar_set",
    "wav_player_set",
    "start_menu_set",
    "shutdown_dialog_set",
    "xp_boot_set",
    "bsod_purge_set",
    "my_computer_set",
    "xiaonei_set",
    "recycle_set_files",
    "recycle_select",
    "recycle_context",
    "recycle_restore",
    "ttplayer_state",
    "word_select_all",
    "word_doc_init",
    "word_human_type",
    "word_caret1_move",
    "word_human_replace",
    "word_ghost_cursor",
    "word_ghost_edit",
    "word_ghost_append",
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

    episode = meta.get("episode")
    if not episode:
        if "ep06" in timeline_path.name:
            episode = "ep06"
        elif "ep05" in timeline_path.name:
            episode = "ep05"
        elif "ep04" in timeline_path.name:
            episode = "ep04"
        elif "ep03" in timeline_path.name:
            episode = "ep03"
        elif "ep02" in timeline_path.name:
            episode = "ep02"
        else:
            episode = "ep01"

    last_t = -1.0
    referenced_images = set(meta.get("assets", []))
    seen_types = set()

    # Ep 01 milestone flags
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

    # Ep 02 milestone flags
    ep2_cold_open_ghost = False
    ep2_recovery_and_mute = False
    ep2_shot_2331 = False
    ep2_oo_blocked = False
    ep2_word_ghost_two = False
    ep2_word_human_retry = False
    ep2_word_auto_save = False
    ep2_recycle_future_2151 = False
    ep2_viewer_future_2151 = False
    ep2_mascot_half_screen_crawl = False
    ep2_mascot_2151_bubble = False

    # Ep 03 milestone flags
    ep3_cold_open_shutter = False
    ep3_net_disconnected = False
    ep3_my_computer = False
    ep3_cmd_dir_z = False
    ep3_prev_owners_seen = set()
    ep3_zhouyan_note = False
    ep3_four_thumbs = False
    ep3_empty_05 = False
    ep3_devmgr_zero = False
    ep3_devmgr_ghost = False
    ep3_shutter_live = False
    ep3_live_05_viewer = False
    ep3_mascot_empty_chair_bubble = False
    ep3_b209_foreshadow = False

    # Ep 04 milestone flags
    ep4_cold_open_frozen = False
    ep4_net_connected_muted = False
    ep4_tieba_search = False
    ep4_phone_cancelled = False
    ep4_tieba_azhe_reply = False
    ep4_oo_file_transfer = False
    ep4_dual_zdrive_compare = False
    ep4_oo_video_live = False
    ep4_oo_video_frozen = False
    ep4_frozen_typing = False
    ep4_cool_inside_msg = False
    ep4_mascot_finale_bubble = False
    ep4_ep05_minesweeper_hook = False

    # Ep 05 milestone flags
    ep5_cold_open_wav = False
    ep5_offline_muted = False
    ep5_pwd_hint = False
    ep5_minesweeper_scores = False
    ep5_winrar_decrypt = False
    ep5_lab404_photo = False
    ep5_lab_diary_scroll = False
    ep5_unmute_audio = False
    ep5_wav_splice_play = False
    ep5_wav_loop_lock = False
    ep5_mascot_finale_bubble = False
    ep5_ep06_2330_hook = False

    # Ep 06 milestone flags
    ep6_cold_open_purge = False
    ep6_diary_escape = False
    ep6_start_menu = False
    ep6_shutdown_dialog = False
    ep6_bsod_mother_plea = False
    ep6_bsod_100 = False
    ep6_reboot_sequence = False
    ep6_clean_desktop = False
    ep6_mascot_gone = False
    ep6_my_computer_no_z = False
    ep6_xiaonei_resale_view = False
    ep6_xiaonei_replies_2 = False

    has_recovery_dlg = False
    has_tray_muted = False
    has_net_connected = False
    has_local_cmd_z = False
    has_azhe_zdrive_viewer = False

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

        for key in ("src", "mascotSrc", "altSrc"):
            val = ev.get(key)
            if isinstance(val, str) and val.startswith("assets/"):
                referenced_images.add(val)
        if ev_type == "explorer_set":
            for it in ev.get("items", []) or []:
                s = it.get("src")
                if isinstance(s, str) and s.startswith("assets/"):
                    referenced_images.add(s)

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
        elif ev_type == "win_open" and ev.get("id") == "img_2331":
            ep2_shot_2331 = True
        elif ev_type == "win_open" and ev.get("id") == "img_future_2151":
            ep2_viewer_future_2151 = True
        elif ev_type == "win_open":
            wid = ev.get("id")
            if wid == "my_computer":
                ep3_my_computer = True
            elif wid == "note_zhouyan":
                ep3_zhouyan_note = True
            elif wid == "img_live_05":
                ep3_live_05_viewer = True
            elif wid == "img_azhe_zdrive":
                has_azhe_zdrive_viewer = True
            elif wid == "note_pwd_hint":
                ep5_pwd_hint = True
            elif wid == "img_lab404":
                ep5_lab404_photo = True
            elif wid == "note_lab_diary":
                ep6_diary_escape = True
            elif wid in ("img_01", "img_03", "img_04"):
                ep3_prev_owners_seen.add(wid)
        elif ev_type == "desktop_profile":
            if ev.get("profile") == "ep06_clean":
                ep6_clean_desktop = True
        elif ev_type == "start_menu_set":
            if ev.get("visible"):
                ep6_start_menu = True
        elif ev_type == "shutdown_dialog_set":
            if ev.get("visible") and ev.get("pressedBtn") == "shutdown":
                ep6_shutdown_dialog = True
        elif ev_type == "bsod_purge_set":
            if ev.get("visible") and t < 4.0 and ev.get("bubbleMode") == "mother":
                ep6_cold_open_purge = True
            if ev.get("visible") is not False and t >= 70.0 and ev.get("bubbleMode") == "mother" and ("妈妈" in str(ev.get("bubbleText", "")) or "舒舒" in str(ev.get("bubbleText", ""))):
                ep6_bsod_mother_plea = True
            if ev.get("visible") is not False and t >= 130.0 and (int(ev.get("progress", 0)) >= 100 or int(ev.get("targetProgress", 0)) >= 100):
                ep6_bsod_100 = True
        elif ev_type == "xp_boot_set":
            if ev.get("visible") and ev.get("mode") == "xp_boot":
                ep6_reboot_sequence = True
        elif ev_type == "my_computer_set":
            if ev.get("hideZDrive") is True:
                ep6_my_computer_no_z = True
        elif ev_type == "xiaonei_set":
            if ev.get("view") == "resale_post":
                ep6_xiaonei_resale_view = True
            if int(ev.get("repliesVisible", 0)) >= 2:
                ep6_xiaonei_replies_2 = True
        elif ev_type == "tray_net":
            if ev.get("disconnected"):
                ep3_net_disconnected = True
            elif ev.get("connectedStyle"):
                has_net_connected = True
        elif ev_type == "cmd_exec" and "Z:\\users" in str(ev.get("cmd", "")):
            ep3_cmd_dir_z = True
            has_local_cmd_z = True
        elif ev_type == "tieba_set":
            if "B209" in str(ev.get("searchQuery", "")):
                ep4_tieba_search = True
            if ev.get("view") == "phone_check" and ev.get("phoneChecked"):
                ep4_phone_cancelled = True
            if ev.get("view") == "thread":
                posts = ev.get("posts") or []
                if any("极速漂移07" in str(p.get("author", "")) for p in posts):
                    ep4_tieba_azhe_reply = True
        elif ev_type == "oo_video_set":
            mode = ev.get("mode")
            if mode == "frozen" and t < 4.0:
                ep4_cold_open_frozen = True
            elif mode == "live" and t >= 120.0:
                ep4_oo_video_live = True
            elif mode == "frozen" and t >= 155.0:
                ep4_oo_video_frozen = True
        elif ev_type == "oo_typing_set" and ev.get("visible") and t >= 170.0:
            ep4_frozen_typing = True
        elif ev_type == "shutter_flash":
            if t < 4.0:
                ep3_cold_open_shutter = True
            elif t >= 165.0:
                ep3_shutter_live = True
        elif ev_type == "explorer_set":
            items = ev.get("items")
            path_str = str(ev.get("path", ""))
            if ev.get("viewMode") == "thumbs" and isinstance(items, list) and len(items) == 4:
                ep3_four_thumbs = True
                for it in items:
                    if "owner02_webcam" in str(it.get("src", "")):
                        ep3_prev_owners_seen.add("img_02")
            if "05_林舒" in path_str and ev.get("viewMode") == "empty_or_live" and isinstance(items, list) and len(items) == 0:
                ep3_empty_05 = True
        elif ev_type == "devmgr_set":
            if ev.get("ghostCam") is False:
                ep3_devmgr_zero = True
            elif ev.get("ghostCam") is True:
                ep3_devmgr_ghost = True
        elif ev_type == "error_popup":
            if "B209" in str(ev.get("text", "")):
                ep3_b209_foreshadow = True
            if "扫雷" in str(ev.get("text", "")):
                ep4_ep05_minesweeper_hook = True
            if "23:30" in str(ev.get("text", "")) and "切断电源" in str(ev.get("text", "")):
                ep5_ep06_2330_hook = True
        elif ev_type == "minesweeper_set":
            if ev.get("scoresOpen") or int(ev.get("highlightStep", 0)) >= 3:
                ep5_minesweeper_scores = True
        elif ev_type == "winrar_set":
            if ev.get("decrypted"):
                ep5_winrar_decrypt = True
        elif ev_type == "notepad_scroll":
            if ev.get("id") == "note_lab_diary" and float(ev.get("scrollTop", 0)) >= 350:
                ep5_lab_diary_scroll = True
        elif ev_type == "wav_player_set":
            if ev.get("playing") and t < 4.0:
                ep5_cold_open_wav = True
            if ev.get("playing") and t >= 160.0:
                ep5_wav_splice_play = True
            if ev.get("loopLocked"):
                ep5_wav_loop_lock = True
        elif ev_type == "mascot_state":
            if ev.get("state") == "awake_still":
                has_mascot_stop_zzz = True
            elif ev.get("state") == "stare":
                has_mascot_stare = True
            elif ev.get("state") == "gone":
                ep6_mascot_gone = True
            if "mascot_crawl" in str(ev.get("src", "")) and float(ev.get("scale", 1.0)) >= 4.0:
                ep2_mascot_half_screen_crawl = True
        elif ev_type == "recycle_restore":
            has_recycle_restore = True
        elif ev_type == "recycle_set_files":
            if any("21:51" in str(f.get("deletedAt", "")) for f in ev.get("files", [])):
                ep2_recycle_future_2151 = True
        elif ev_type == "tray_record" and ev.get("visible"):
            has_tray_record = True
        elif ev_type == "tray_mute":
            if ev.get("muted"):
                has_tray_muted = True
            elif ev.get("bannerVisible") and t >= 140.0:
                ep5_unmute_audio = True
        elif ev_type == "recovery_dialog" and ev.get("visible"):
            has_recovery_dlg = True
        elif ev_type == "oo_msg":
            if ev.get("role") == "sys_error":
                ep2_oo_blocked = True
            elif ev.get("role") == "file_card":
                ep4_oo_file_transfer = True
            if "其实里面挺凉快的" in str(ev.get("text", "")) and t >= 200.0:
                ep4_cool_inside_msg = True
        elif ev_type == "word_select_all" and ev.get("selected"):
            has_word_ctrl_a = True
        elif ev_type == "word_ghost_edit" and ev.get("insertText") == "两个人":
            if t < 4.0:
                ep2_cold_open_ghost = True
            else:
                ep2_word_ghost_two = True
        elif ev_type == "word_human_replace" and ev.get("insertText") == "一个人":
            ep2_word_human_retry = True
        elif ev_type == "word_save_dialog" and ev.get("pressedBtn") == "yes":
            ep2_word_auto_save = True
        elif ev_type == "cursor_hijack":
            has_cursor_hijack = True
        elif ev_type == "notepad_autotype":
            has_autotype = True
        elif ev_type == "mascot_bubble":
            txt = ev.get("text", "")
            if "林舒" in txt and t >= 228.0:
                has_mascot_realname = True
            if "21:51" in txt and t >= 228.0:
                ep2_mascot_2151_bubble = True
            if "椅子" in txt and "林舒" in txt and t >= 228.0:
                ep3_mascot_empty_chair_bubble = True
            if "凉快" in txt and "林舒" in txt and t >= 225.0:
                ep4_mascot_finale_bubble = True
            if "23:30" in txt and "电源" in txt and t >= 225.0:
                ep5_mascot_finale_bubble = True
        elif ev_type == "blackout" and ev.get("visible") and 240.5 <= t <= 241.5:
            has_blackout_cut = True

    ep2_recovery_and_mute = has_recovery_dlg and has_tray_muted
    ep4_net_connected_muted = has_net_connected and has_tray_muted
    ep4_dual_zdrive_compare = has_local_cmd_z and has_azhe_zdrive_viewer
    ep5_offline_muted = ep3_net_disconnected and has_tray_muted

    if events[-1].get("type") != "end" or abs(events[-1]["t"] - duration) > 1e-6:
        fail("末条事件必须为 type='end' 且时间戳等于 meta.duration。")

    if episode == "ep06":
        required_checks = [
            (ep6_cold_open_purge, "缺少第 06 集第一幕 0–4s 蓝屏 87% 与母亲口吻求饶冷开场"),
            (ep5_offline_muted, "缺少第二幕 23:25 断网与静音物理准备状态"),
            (ep6_diary_escape, "缺少第二幕重读 2005 实验室日记第 4 条逃生法"),
            (ep6_start_menu, "缺少第三幕 23:30 打开 XP 开始菜单事件"),
            (ep6_shutdown_dialog and has_cursor_hijack, "缺少第三幕 XP 关机对话框与突破鼠标劫持强点关闭"),
            (ep6_bsod_mother_plea, "缺少第四幕蓝屏硬扛期间小满以母亲口吻求饶气泡"),
            (ep6_bsod_100, "缺少第四幕蓝屏磁盘校验进度走到 100% 事件"),
            (ep6_reboot_sequence, "缺少第五幕 100% 重启与经典 Windows XP 开机启动序列"),
            (ep6_clean_desktop and ep6_mascot_gone, "缺少第五幕重启后桌面恢复干净与小满彻底消失状态"),
            (ep6_my_computer_no_z, "缺少第五幕打开我的电脑验证隐藏分区 Z:\\ 消失"),
            (has_net_connected and ep6_xiaonei_resale_view and ep6_xiaonei_replies_2, "缺少第六幕重连网络打开校内网昨夜 650 元自提转让帖与自动回复"),
            (has_blackout_cut, "缺少第六幕 241.0s 硬切黑屏死寂事件"),
        ]
    elif episode == "ep05":
        required_checks = [
            (ep5_cold_open_wav, "缺少第 05 集第一幕 0–4s 录音机波形剪接冷开场"),
            (ep5_offline_muted, "缺少第二幕断网与静音开机状态"),
            (ep5_pwd_hint, "缺少第二幕 Z:\\users\\02_周砚_2005 密码提示记事本线索"),
            (ep5_minesweeper_scores, "缺少第三幕打开 XP《扫雷》与《扫雷英雄榜》破译密码"),
            (ep5_winrar_decrypt, "缺少第三幕通过 WinRAR 输入密码解压 2005_周砚_加密.rar"),
            (has_mascot_stop_zzz, "缺少第三幕解压瞬间小满 Zzz 骤停暗线事件"),
            (ep5_lab404_photo, "缺少第四幕查看 2003 北江 404 机房原型档案照"),
            (ep5_lab_diary_scroll, "缺少第四幕完整滚动阅读 2005 实验室实验日记"),
            (ep5_unmute_audio, "缺少第五幕被迫取消静音以播放录音事件"),
            (ep5_wav_splice_play, "缺少第五幕播放 2005_0614_最后备份.wav 触发中段声纹覆写"),
            (has_mascot_stare, "缺少第五幕小满睁眼盯屏幕事件"),
            (ep5_wav_loop_lock, "缺少第六幕录音机强制单曲循环锁定事件"),
            (has_cursor_hijack, "缺少第六幕鼠标劫持弹回事件"),
            (ep5_mascot_finale_bubble, "缺少第六幕小满明晚 23:30 终局气泡"),
            (ep5_ep06_2330_hook, "缺少第六幕衔接第 06 集 23:30 不拔电源倒计时弹窗"),
            (has_blackout_cut, "缺少第六幕 241.0s 硬切黑屏死寂事件"),
        ]
    elif episode == "ep04":
        required_checks = [
            (ep4_cold_open_frozen, "缺少第 04 集第一幕 0–4s OO 冻结视频冷开场"),
            (ep4_net_connected_muted, "缺少第二幕重新联网与托盘静音开机状态"),
            (ep4_tieba_search, "缺少第二幕 2007 赛博数码城吧搜索赛博二楼 B209"),
            (ep4_phone_cancelled, "缺少第二幕老陈手机号 139-0471-2098 停机销户查验实证"),
            (ep4_tieba_azhe_reply, "缺少第二幕发帖求救并收到极速漂移07 2楼回复"),
            (has_oo_ime, "缺少 2007 拼音五候选输入法交互事件"),
            (ep4_oo_file_transfer and ep4_dual_zdrive_compare, "缺少第三幕文件传输与两台物理主机 Z:\\users 并排比对"),
            (has_mascot_stop_zzz, "缺少第三幕小满 Zzz 骤停暗线事件"),
            (ep4_oo_video_live, "缺少第四幕阿哲开启 OO 视频直播清空回收站"),
            (ep4_oo_video_frozen, "缺少第五幕视频信号撕裂并彻底卡死冻结于 21:15:08"),
            (ep4_frozen_typing, "缺少第五幕视频卡死状态下“正在输入...”诡异提示"),
            (ep4_cool_inside_msg, "缺少第六幕极速漂移07发来“其实里面挺凉快的，你也进来吧”"),
            (has_cursor_hijack, "缺少第六幕鼠标劫持弹回事件"),
            (ep4_mascot_finale_bubble, "缺少第六幕小满终局口癖气泡"),
            (ep4_ep05_minesweeper_hook, "缺少第六幕衔接第 05 集周砚扫雷加密归档伏笔弹窗"),
            (has_blackout_cut, "缺少第六幕 241.0s 硬切黑屏死寂事件"),
        ]
    elif episode == "ep03":
        required_checks = [
            (ep3_cold_open_shutter, "缺少第 03 集第一幕 0–4s 弱光抓拍冷开场与快门闪光"),
            (ep3_net_disconnected and has_tray_muted, "缺少第二幕断网红叉与静音开机状态"),
            (ep3_my_computer and ep3_cmd_dir_z, "缺少第二幕我的电脑排查与 CMD 访问 Z:\\users 命令"),
            (len(ep3_prev_owners_seen) >= 4, f"缺少 4 位前任机主摄像头照（当前仅覆盖 {sorted(ep3_prev_owners_seen)}）"),
            (ep3_zhouyan_note, "缺少第三幕周砚自检备注记事本线索"),
            (ep3_four_thumbs, "缺少第三幕 4 张前任照片缩略图并排对照"),
            (ep3_empty_05, "缺少第四幕 Z:\\users\\05_林舒 空文件夹展示"),
            (ep3_devmgr_zero, "缺少第四幕设备管理器确认物理摄像头数量为 0"),
            (ep3_devmgr_ghost, "缺少第五幕设备管理器凭空注入虚拟摄像头 Z_VIRTUAL_CAM"),
            (ep3_shutter_live, "缺少第五幕凭空快门曝光闪光事件"),
            (ep3_live_05_viewer, "缺少第五幕自行弹开弱光空椅背抓拍查看器"),
            (has_cursor_hijack, "缺少第六幕鼠标劫持弹回事件"),
            (ep3_mascot_empty_chair_bubble, "缺少第六幕小满“椅子怎么空了”终局气泡"),
            (ep3_b209_foreshadow, "缺少第六幕 B209 同批次主机伏笔弹窗"),
            (has_blackout_cut, "缺少第六幕 241.0s 硬切黑屏死寂事件"),
        ]
    elif episode == "ep02":
        required_checks = [
            (ep2_cold_open_ghost, "缺少第 02 集第一幕 0–4s 双光标冷开场"),
            (ep2_recovery_and_mute, "缺少第二幕异常断电恢复窗或托盘静音校验"),
            (ep2_shot_2331, "缺少第二幕《05_2331_桌面.jpg》昨日截图查看事件"),
            (ep2_oo_blocked, "缺少第二幕 OO2008 老陈拉黑发送失败事件"),
            (has_oo_ime, "缺少 2007 拼音五候选输入法事件"),
            (ep2_word_ghost_two, "缺少第三幕 Word 第二个光标改写“两个人”事件"),
            (ep2_word_human_retry, "缺少第三幕林舒手动改回“一个人”事件"),
            (ep2_word_auto_save, "缺少第四幕 Word 保存框自动按下“是(Y)”事件"),
            (ep2_recycle_future_2151, "缺少第五幕回收站 21:51 未来截图条目"),
            (ep2_viewer_future_2151, "缺少第五幕点开 21:51 画中画未来截图查看器"),
            (has_cursor_hijack, "缺少第六幕鼠标劫持事件"),
            (ep2_mascot_half_screen_crawl, "缺少第六幕小满爬出任务栏放大占满半屏事件"),
            (ep2_mascot_2151_bubble, "缺少第六幕巨型小满 21:51 终局气泡事件"),
            (has_blackout_cut, "缺少第六幕 241.0s 硬切黑屏死寂事件"),
        ]
    else:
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
