# 总体设计与纵向功能切片

对应上游计划：[千禧年/plan/plan.md](../千禧年/plan/plan.md)

## 目标项目
在 `原创_千禧年规则怪谈/` 下端到端交付原创 2008 Windows XP 桌面伪录屏规则怪谈《2008 · 02:47 停播表》第 01 集《顶班名单》（总时长 `244.0` 秒，`960×720` / `30 fps` / H.264 + AAC）。

## 统一时间轴契约
`story/ep01_timeline.json` 为顶层 JSON 数组，每条事件携带单调非递减时间戳 `t`（秒）与 `type`：
- 环境与镜头：`meta`、`wallpaper_set`、`clock_set`、`blackout`、`camera`
- 光标与选区：`cursor_move`、`cursor_click`、`text_select`
- 窗口管理：`win_open`、`win_focus`、`win_close`、`win_move`、`win_shake`
- OO2008 与拼音输入法：`oo_msg`、`oo_status`、`ime_type`
- IE6 与 CMD：`ie_navigate`、`ie_scroll`、`ie_highlight`、`cmd_type`、`cmd_output`
- 异常与音频：`mojibake_corrupt`、`popup_spawn`、`popup_clear`、`popup_storm`、`audio_cue`、`end`

## 纵向切片
1. 切片 1：世界观、三源规则、第 01 集剧本与 `ep01_timeline.json` + `scripts/validate_timeline.py`。
2. 切片 2：通过 `image-generator` 生成 4 张 2008 风格视觉素材至 `assets/images/`。
3. 切片 3：构建零依赖 `960×720` Windows XP 桌面模拟器（`studio/`）及确定性 `window.__seekTo(tSec)` 引擎并冒烟截图 6 个关键时间点。
4. 切片 4：编写 Python 标准库音频合成脚本 `scripts/build_audio.py` 生成 `assets/audio/ep01_audio.wav` 并做 `ffprobe`/`volumedetect` 验收。
5. 切片 5：编写 `scripts/render_video.mjs` 通过 Chrome CDP 管道直传 `ffmpeg` 渲染 `output/ep01_final.mp4` 并生成 `output/ep01_qa_sheet.jpg` 完成全量验收。
