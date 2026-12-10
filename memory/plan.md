# 总体设计与纵向功能切片

对应上游计划：[千禧年/261210/plan/plan.md](../千禧年/261210/plan/plan.md)
系列圣经：[千禧年/261210/plan/story_bible.md](../千禧年/261210/plan/story_bible.md)
分镜剧本：[千禧年/261210/plan/ep01_script.md](../千禧年/261210/plan/ep01_script.md)

## 目标项目
在 `原创_2007二手电脑怪谈/` 下端到端交付原创 2007 Windows XP 桌面伪录屏规则怪谈《2007 · 650 块二手电脑与桌面“小满”》第 01 集《650 块的联想旧主机》（总时长 `245.0` 秒，`960×720` / `30 fps` / H.264 + AAC），并清理前一项目的旧目录。

## 统一时间轴契约
`story/ep01_timeline.json` 为顶层 JSON 数组，每条事件携带单调非递减时间戳 `t`（秒）与 `type`：
- 全局与镜头：`meta`、`clock_set`、`camera`、`bsod_set`、`blackout`、`end`
- 鼠标与劫持：`cursor_move`、`cursor_click`、`cursor_hijack`
- 桌宠“小满”与托盘：`mascot_state`、`mascot_bubble`、`tray_record`
- 窗口管理：`win_open`、`win_focus`、`win_minimize`、`win_minimize_all`、`win_close`
- 应用交互：`notepad_scroll`、`notepad_autotype`、`oo_msg`、`ime_type`、`ie_navigate`、`ie_scroll`、`recycle_select`、`recycle_context`、`recycle_restore`、`ttplayer_play`、`word_select_all`、`error_popup`、`audio_cue`

## 纵向切片
1. 切片 1：严格按 `ep01_script.md` 编排六幕 `story/ep01_timeline.json`（`0.0s–245.0s`），编写并运行 `scripts/validate_timeline.py`。
2. 切片 2：通过 `image-generator` 及高精像素合成生成 `assets/images/` 下的 5 张视觉素材（`bg_summer_xp.png`、`admission_letter.png`、`owner02_webcam.png`、`mascot_sleep.png`、`mascot_stare.png`）。
3. 切片 3：构建零外部依赖 `960×720` Windows XP 桌面模拟器（`studio/`）与五大核心机制，暴露确定性 `window.__seekTo(tSec)` 并在无头 Chrome 抓取 6 个关键时间点冒烟校验。
4. 切片 4：编写纯 Python 标准库高动态声景合成器 `scripts/build_audio.py`，输出 `assets/audio/ep01_audio.wav` 并通过 `ffprobe` 与 `volumedetect` 验收。
5. 切片 5：编写 `scripts/render_video.mjs` 通过 Chrome CDP 管道直传 `ffmpeg` 导出 `output/ep01_final.mp4`，生成 4×3 验收拼图 `output/ep01_qa_sheet.jpg` 并完成全量验收。
