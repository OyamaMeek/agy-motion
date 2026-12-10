# 任务进度清单（原创《2007 · 650 块二手电脑与桌面“小满”》）

> 对应计划：[plan.md](plan.md) ｜ 系列圣经：[story_bible.md](story_bible.md) ｜ 第 01 集剧本：[ep01_script.md](ep01_script.md) ｜ 验收标准：[verify.md](verify.md) ｜ 工具与环境：[agents.md](agents.md)

## 当前状态

- 阶段：切片 1 至切片 5 已全部执行完毕并通过结构、视觉、响度与 MP4 流规格全量验收，成片 `原创_2007二手电脑怪谈/output/ep01_final.mp4` 与 12 帧验收拼图 `ep01_qa_sheet.jpg` 已交付。

## 纵向切片执行清单

- [x] **切片 1：将第 01 集六幕分镜转为精确 JSON 时间轴**
  - 按 [ep01_script.md](ep01_script.md) 编写 `原创_2007二手电脑怪谈/story/ep01_timeline.json`（顶层 JSON 数组，192 条事件，总时长 `245.0s` / `7350` 帧）
  - 编写并运行 `scripts/validate_timeline.py` 验证通过（退出码 `0`）
- [x] **切片 2：生成本集内嵌 2007 视觉素材**
  - 调用 `image-generator` 生成夏日 XP 壁纸 `bg_summer_xp.png`（1152×864）、2005 30 万像素 USB 摄像头前任机主自拍 `owner02_webcam.png`（1152×864，暗处玻璃带小满巨大倒影）、2007 北江大学录取通知书扫描件 `admission_letter.png`（864×1152，叠印清晰“北江大学 · 林舒”正文与公章），并绘制真透明 RGBA 像素桌宠 `mascot_sleep.png` 与 `mascot_stare.png`（128×128）
  - 全部 5 张 PNG 经只读子代理像素级质检与 `validate_timeline.py` 校验通过
- [x] **切片 3：构建 `960×720` XP 桌面模拟器与五大核心机制**
  - 编写 `studio/index.html`、`xp.css`、`engine.js`、`apps.js`（实现桌宠“小满”`Zzz` 骤停、双目圆睁瞳孔实时追踪鼠标与明黄气泡、2007 实名制校内网与录取通知书查看器、回收站 `2007-08-18 23:31` 未来文件与右键“还原”、千千聆听与托盘 `Wave Out Mix` 录音横幅、Word 2003 `Ctrl+A` 蓝底扫出周砚白字反规则、鼠标劫持弹回与记事本自动打字、4 连红叉严重错误弹窗及自定义中文 XP BSOD）
  - 通过 `scripts/smoke_test_studio.mjs` 在无头 Chrome 抓取 9 个关键时间点截图，零 JS 报错、零破图，经两轮视觉核验 9/9 全部 PASS
- [x] **切片 4：构建 JSON 驱动离线高动态声景合成器**
  - 编写并运行纯 Python 标准库脚本 `scripts/build_audio.py` 生成 `assets/audio/ep01_audio.wav`（`44100 Hz` 立体声 PCM，`245.000s`）
  - `ffprobe` 与 `ffmpeg volumedetect` 验证通过：全片 `mean_volume = -25.8 dB`、高潮峰值 `max_volume = -1.2 dB`、结尾 4 秒零尾音硬切 `-91.0 dB`
- [x] **切片 5：Chrome CDP 管道渲染、MP4 封装与端到端验收**
  - 编写并运行 `scripts/render_video.mjs` 导出 `output/ep01_final.mp4`（`22.41 MB`）
  - `ffprobe` 验证 `h264`/`yuv420p`/`960×720`（4:3）/`30 fps` + `aac`/`44100 Hz`/双声道，音画时长均为 `245.000s`（误差 `0.000s`）；`volumedetect` 验证 `mean_volume = -25.8 dB`、`max_volume = -1.1 dB`、结尾 4 秒 `-91.0 dB`
  - 抽取 12 帧生成 4×3 验收拼图 `output/ep01_qa_sheet.jpg`，经视觉核验 12/12 格全部 PASS
