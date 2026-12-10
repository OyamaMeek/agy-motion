# 完成标准与验证清单（原创《2007 · 650 块二手电脑与桌面“小满”》）

## 1. 结构与数据校验（切片 1）
- 运行 `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py`，退出码为 `0`：
  - `ep01_timeline.json` 为合法 JSON 数组，总时长约 `245 秒`；
  - 所有事件时间戳 `t` 非负且单调非递减；
  - 所有引用的图片路径在 `assets/images/` 下实际存在；
  - 完整覆盖六幕关键节点：0–4s 蓝屏冷开场、`卖机叮嘱.txt`、OO 聊天与拼音选词、`校内网`与录取通知书泄密、小满停呼噜与睁眼盯鼠标、回收站 `23:31` 未来文件与“还原”、托盘录音标志、Word `Ctrl+A` 白字反规则现形、鼠标劫持与记事本自动打字、自定义中文 BSOD `99%` 硬切死寂。

## 2. 视觉素材与模拟器冒烟校验（切片 2–3）
- `assets/images/` 下核心图片均非空、可正常解码，年代质感真实且无穿帮现代元素。
- 通过本机 `Google Chrome` 无头模式加载 `studio/index.html`，控制台零 `console.error` / 未捕获异常；调用 `window.__seekTo(t)` 抓取 6 个关键时间点截图（0:02 蓝屏冷开场、0:35 OO 聊天拼音浮窗、1:15 校内网与通知书、2:05 回收站与小满睁眼气泡、3:05 Word `Ctrl+A` 白字现形+2005 摄像头照、3:59 中文 BSOD 蓝屏）检查排版完整、无截断或破图。

## 3. 音频合成校验（切片 4）
- `ffprobe` 验证 `assets/audio/ep01_audio.wav` 为 `44100 Hz` 立体声 PCM WAV，时长与 `ep01_timeline.json` 声明的总时长误差不超过 `0.1 秒`。
- `ffmpeg -i assets/audio/ep01_audio.wav -af volumedetect -f null -` 验证：
  - 整体 `mean_volume` 处于 `-24 dB` 至 `-35 dB` 区间；
  - 高潮峰值 `max_volume` 处于 `-5 dB` 至 `-0.3 dB` 区间且无严重削波破音；
  - 结尾最后 3–4 秒平均音量低于 `-60 dB`（确认在 `99%` 处实现零尾音硬切绝对静默）。

## 4. 最终 MP4 成片验收（切片 5）
- `ffprobe` 验证 `原创_2007二手电脑怪谈/output/ep01_final.mp4`：
  - 视频流：`h264`、`yuv420p`、`960×720`（4:3）、`30 fps`；
  - 音频流：`aac`、`44100 Hz`、双声道；
  - 音视频时长差小于 `0.2 秒`，文件可正常播放。
- 使用 `ffmpeg` 从 `output/ep01_final.mp4` 均匀抽取 12 帧拼成 `output/ep01_qa_sheet.jpg`，核对全片六幕起承转合、小满眼珠追踪、Word 白字蓝底现形、鼠标劫持与中文 BSOD 蓝屏均按剧本准确呈现。
