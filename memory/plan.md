# 总体设计与纵向功能切片

对应上游计划：[千禧年/261210/plan/plan.md](../千禧年/261210/plan/plan.md)
系列圣经：[千禧年/261210/plan/story_bible.md](../千禧年/261210/plan/story_bible.md)
分镜剧本：[ep01_script.md](../千禧年/261210/plan/ep01_script.md) ｜ [ep02_script.md](../千禧年/261210/plan/ep02_script.md) ｜ [ep03_script.md](../千禧年/261210/plan/ep03_script.md)

## 当前目标项目（第 03 集）
在复用并完全向后兼容 `原创_2007二手电脑怪谈/` 第 01、02 集生产工程的基础上，端到端交付《2007 · 650 块二手电脑与桌面“小满”》**第 03 集《30 万像素摄像头相册》**（总时长 `245.0` 秒，`960×720` / `30 fps` / H.264 + AAC），同时确保第 01、02 集脚本、时间轴与成片不受破坏。

## 统一时间轴契约（向后兼容 Ep 01 / Ep 02 + 扩展 Ep 03）
`story/ep03_timeline.json` 为顶层 JSON 数组，每条事件携带单调非递减时间戳 `t`（秒）与 `type`：
- 全局与镜头：`meta`（含 `episode: "ep03"`）、`desktop_profile`、`wallpaper_set`、`clock_set`、`camera`、`bsod_set`、`shutter_flash`、`blackout`、`end`
- 鼠标、托盘与桌面图标：`cursor_move`、`cursor_click`、`cursor_hijack`、`desktop_icon_select`、`desktop_add_icon`、`desktop_rename_icon`、`recycle_icon_state`、`tray_record`、`tray_mute`、`tray_net`、`tray_hw_balloon`
- 桌宠“小满”：`mascot_state`、`mascot_bubble`
- 窗口管理与弹窗：`win_open`、`win_focus`、`win_minimize`、`win_minimize_all`、`win_close`、`win_rename`、`recovery_dialog`、`word_save_dialog`、`error_popup`
- 应用交互：
  - 既有（Ep 01 / Ep 02）：`notepad_scroll`、`notepad_autotype`、`oo_msg`、`ime_type`、`ie_address_type`、`ie_navigate`、`recycle_set_files`、`recycle_select`、`recycle_context`、`recycle_restore`、`ttplayer_state`、`word_select_all`、`word_doc_init`、`word_human_type`、`word_caret1_move`、`word_human_replace`、`word_ghost_cursor`、`word_ghost_edit`、`word_ghost_append`、`audio_cue`
  - Ep 03 新增：`cmd_exec`（XP 命令行逐字输入与输出回显）、`explorer_set`（`Z:\users` 文件夹、4 任前任缩略图对照与 `05_林舒` 空文件夹突变）、`devmgr_set`（XP 设备管理器零摄像头态与幽灵虚拟摄像头 `Z_VIRTUAL_CAM` 凭空插入）、`img_reveal`（弱光抓拍逐行扫描显影）

## 第 03 集纵向切片
1. 切片 1：编写 `千禧年/261210/plan/ep03_script.md` 六幕分镜剧本，更新 `memory/` 计划、进度与验收文档。
2. 切片 2：调用 `image-generator` 生成 `owner01_chenhao_cam.png`、`owner03_liumei_cam.png`、`owner04_sunlei_cam.png` 与 `owner05_linshu_empty_chair.png`（复用第 01 集 `owner02_webcam.png`），并通过 `scripts/postprocess_ep03_cams.mjs` 统一施加 2004–2007 30 万像素 CMOS 暗部噪点与精确日期时间戳。
3. 切片 3：向后兼容扩展 `studio/index.html`、`xp.css`、`apps.js`、`engine.js`，新增 `desktop_profile: "ep03"`、断网托盘红叉与新硬件气泡、`my_computer`、`cmd_prompt`、`folder_explorer`、`device_manager`、`notepad_note`、快门曝光闪光层 `shutter_flash` 及图片逐行扫描显影。
4. 切片 4：按 `ep03_script.md` 编排 `story/ep03_timeline.json`（`0.0s–245.0s`），扩展 `scripts/validate_timeline.py` 校验第 01/02/03 集结构、单调性与关键剧情节点。
5. 切片 5：扩展纯 Python 标准库声景合成器 `scripts/build_audio.py`（新增 XP 硬件接入叮咚、快门咔嚓、冷开场电磁啸叫、切换脉冲与逐行扫描静电），生成 `assets/audio/ep03_audio.wav` 并通过 `ffprobe`/`volumedetect` 验收；扩展 `scripts/smoke_test_studio.mjs` 抓取第 03 集 9 个关键时间点截图并交由只读子代理视觉核验。
6. 切片 6：通用化 `scripts/render_video.mjs` 支持 `--episode ep03`，导出 `output/ep03_final.mp4` 并生成 4×3 验收拼图 `output/ep03_qa_sheet.jpg`，完成全量验收、回归校验、更新 `docs/CHANGELOG.md` 并执行 Git 提交与推送。
