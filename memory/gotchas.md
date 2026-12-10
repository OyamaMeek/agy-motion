# 可复用注意事项

- `ep01_timeline.json` 必须保持顶层 JSON 数组格式，满足 `verify.md` 结构校验。
- 避免读写 `/tmp`，Chrome 无头模式的临时用户目录与中间截图放入 `原创_2007二手电脑怪谈/.tmp/`，并使用进程 PID 隔离目录避免 `SingletonLock` 冲突。
- 批量图片和截帧质量检查委托给只读子代理输出纯文本结论，保持主会话上下文清洁。
- 用户明确要求本地自主完成实现，不向 GPT / Codex 外包任务，并清理上一版旧项目文件。
- macOS 无原生点阵宋体时，禁用 `-webkit-font-smoothing: none` 会导致 `Songti SC` 细横笔画缺失，应保留抗锯齿渲染并在小字号 UI 使用清晰黑体回退。
- `ffmpeg` 从 MJPEG `image2pipe` 编码 H.264 时需显式加入 `-vf scale=in_range=full:out_range=tv,format=yuv420p -pix_fmt yuv420p -color_range tv`，确保输出标准 `yuv420p` 而非 `yuvj420p`。
