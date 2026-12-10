# 完成标准与验收清单

对应上游验收文档：[千禧年/261210/plan/verify.md](../千禧年/261210/plan/verify.md)

1. 切片 1：`python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py` 退出码 `0`（顶层 JSON 数组、总时长约 `245 秒`、时间戳非负单调非递减、图片引用存在、完整覆盖六幕关键节点）。
2. 切片 2：`assets/images/` 下核心图片非空、可正常解码、尺寸比例正确、年代质感真实且无现代穿帮元素。
3. 切片 3：无头 Chrome 加载 `studio/index.html` 零 `console.error` / 未捕获异常；`window.__seekTo(t)` 抓取 6 个关键时间点截图（`0:02`、`0:35`、`1:15`、`2:05`、`3:05`、`3:59`）排版完整、无截断或破图。
4. 切片 4：`ffprobe` 验证 `ep01_audio.wav` 为 `44100 Hz` 立体声 PCM WAV，时长误差 `<= 0.1s`；`volumedetect` 满足 `mean_volume ∈ [-35, -24] dB`、`max_volume ∈ [-5, -0.3] dB`、结尾最后 3–4 秒平均音量 `< -60 dB`。
5. 切片 5：`ffprobe` 验证 `output/ep01_final.mp4` 为 `h264`/`yuv420p`/`960×720`/`30 fps` + `aac`/`44100 Hz`/双声道、音画时长差 `< 0.2s`；抽取 12 帧生成 `output/ep01_qa_sheet.jpg` 核对全片六幕视觉呈现。
