# 任务进度清单（原创千禧年规则怪谈生成项目）

> 对应计划：[plan.md](plan.md) ｜ 验收标准：[verify.md](verify.md) ｜ 工具与环境：[agents.md](agents.md)

## 当前状态

- 阶段：切片 1 至切片 5 已全部执行完成并通过验收（2026-12-10）。
- 最终交付成片：[原创_千禧年规则怪谈/output/ep01_final.mp4](../../原创_千禧年规则怪谈/output/ep01_final.mp4)（`960×720` / `30 fps` / `h264 yuv420p` + `aac 44.1kHz stereo` / `244.00s` / `25 MB`）与 12 帧验收拼图 [原创_千禧年规则怪谈/output/ep01_qa_sheet.jpg](../../原创_千禧年规则怪谈/output/ep01_qa_sheet.jpg)。
- 同目录已有前置参考文档：
  - [千禧年规则怪谈_复刻分析与提示词全案.md](../千禧年规则怪谈_复刻分析与提示词全案.md)（15 集逆向分析与四套通用提示词）
  - [千禧年规则怪谈_15集逐集复刻详细提示词.md](../千禧年规则怪谈_15集逐集复刻详细提示词.md)（15 集逐集详细提示词）

## 纵向切片执行清单

- [x] **切片 1：原创世界观、三源规则与第 01 集时间轴**
  - 编写 `原创_千禧年规则怪谈/story/worldview.md`、`ep01_script.md`、`ep01_timeline.json`（139 条事件、`244.0s` / `7320` 帧）
  - 编写并运行 `scripts/validate_timeline.py` 验证通过（退出码 `0`）
- [x] **切片 2：生成内嵌 2008 年代视觉素材**
  - `photo_station_fog.png`（1152×864）与 `id_normal.png`（864×1152）由 `image-generator` 生成；因图像生成模型触发约 5 小时限额，`bg_bliss.png`（1280×960）与基于 `id_normal.png` 面部微变形的 `id_uncanny.png`（864×1152）由本地脚本 `scripts/generate_procedural_assets.mjs` 确定性合成
  - 全部 4 张素材经 `ffprobe`、只读视觉核验与 `validate_timeline.py` 复检通过
- [x] **切片 3：构建 `960×720` Windows XP 桌面模拟器与确定性引擎**
  - 编写 `studio/index.html`、`xp.css`、`engine.js`、`apps.js`
  - 通过 `scripts/smoke_test_studio.mjs` 在无头 Chrome 抓取 8 个关键时间点截图，零控制台错误、零未捕获异常、零破图，10 项画面排版核验全部通过
- [x] **切片 4：构建 JSON 驱动离线高动态声景合成器**
  - 编写并运行纯 Python 标准库脚本 `scripts/build_audio.py` 生成 `assets/audio/ep01_audio.wav`
  - `ffprobe` 核实 `44100 Hz` 立体声 PCM、`244.000s`；`volumedetect` 核实全片 `mean_volume = -25.2 dB`、`max_volume = -3.0 dB`、结尾 4 秒 `-91.0 dB`
- [x] **切片 5：Chrome CDP 管道渲染、MP4 封装与端到端验收**
  - 编写并运行 `scripts/render_video.mjs` 导出 `output/ep01_final.mp4`（已规范化为 `yuv420p`）
  - 完成 `ffprobe` 规格核查、`volumedetect` 响度核查（`mean_volume = -25.2 dB`、`max_volume = -2.9 dB`）与 `output/ep01_qa_sheet.jpg` 12 帧全量抽检通过
  - 同步更新本文件与开发日志并完成交付
