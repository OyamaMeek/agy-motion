# 完成标准与验收清单

对应上游验收文档：[千禧年/plan/verify.md](../千禧年/plan/verify.md)

1. 切片 1：`python3 原创_千禧年规则怪谈/scripts/validate_timeline.py` 退出码 `0`（注：切片 2 生成图片后再次复检图片存在性）。
2. 切片 2：`assets/images/` 下 4 张 PNG 非空、可解码、尺寸比例正确、无现代穿帮元素。
3. 切片 3：无头 Chrome 加载 `studio/index.html` 控制台零 `console.error`/未捕获异常，6 个关键时间点截图排版完整、无截断破图。
4. 切片 4：`ffprobe` 校验 `ep01_audio.wav` 为 `44100 Hz` 立体声 PCM，时长误差 `<= 0.1s`；`volumedetect` 满足 `mean_volume ∈ [-35, -24] dB`、`max_volume ∈ [-5, -0.3] dB`、结尾 4 秒平均音量 `< -60 dB`。
5. 切片 5：`ffprobe` 校验 `output/ep01_final.mp4` 为 `h264`/`yuv420p`/`960×720`/`30 fps` + `aac`/`44100 Hz`/双声道、音画时长差 `< 0.2s`；生成 `output/ep01_qa_sheet.jpg`（4×3 拼图）核查视觉呈现。
