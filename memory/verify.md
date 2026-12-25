# 完成标准与验收清单

对应上游验收文档：[千禧年/261210/plan/verify.md](../千禧年/261210/plan/verify.md)

## 第 01 / 02 / 03 / 04 / 05 集回归校验
- `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py --timeline 原创_2007二手电脑怪谈/story/ep01..05_timeline.json` 全部退出码 `0`。
- `node 原创_2007二手电脑怪谈/scripts/smoke_test_studio.mjs --episode ep01..ep05` 全部退出码 `0` 且 0 报错 0 破图。

## 第 06 集《23:30 不拔电源》验收标准
1. **时间轴校验**：`python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py --timeline 原创_2007二手电脑怪谈/story/ep06_timeline.json` 退出码 `0`：
   - 顶层 JSON 数组、总时长 `245.0s`（`960×720 @ 30fps`）、时间戳非负单调非递减；
   - 引用 PNG 均存在且格式合法；
   - 完整覆盖第 06 集六幕核心节点：冷开场蓝屏 87% 与母亲口吻求饶暴击、23:25 断网静音准备与重读周砚 2005 日记第 4 条逃生法、23:30 打开 XP 开始菜单与三按钮关机对话框、突破小满阻拦与一次鼠标劫持反扑后强点关闭、全屏 `Z_KERNEL_PURGE_ACTIVE` 蓝屏校验从 `0%` 熬至 `100%`（含满屏中文恐吓日志、小满像素撕裂与母亲口吻求饶气泡）、`100%` 瞬间黑屏重启与 BIOS/XP 开机动画、次日 `08:15` 清爽干净桌面与小满及托盘图标彻底消失、`我的电脑` 确认隐藏分区 `Z:\` 消失、重连网线打开 `校内网` 点进昨夜 23:31 发出的二手转让帖（卖家署名 `林舒` 与 `650 元自提`、1 楼新生预约及 2 楼楼主自动回复）、`241.0s` 零尾音硬切黑屏死寂。
2. **视觉素材与模拟器冒烟校验**：
   - `assets/images/ep06_resale_pc_photo.png` 非空、合法 PNG，具备 2007 年代廉价拍照手机拍摄老式白色台式机与 CRT 显示器的真实质感，无现代穿帮元素；
   - 无头 Chrome 运行 `scripts/smoke_test_studio.mjs --episode ep06` 零 `console.error` / 未捕获异常 / 破图，抓取 9 个关键时间点截图并经只读子代理视觉核验全部通过。
3. **音频合成校验**：
   - `ffprobe` 验证 `assets/audio/ep06_audio.wav` 为 `44100 Hz` 立体声 PCM WAV，时长误差 `<= 0.1s`；
   - `ffmpeg -af volumedetect` 验证全片 `mean_volume ∈ [-35, -24] dB`、峰值 `max_volume ∈ [-5, -0.3] dB`、末尾 4 秒（`241.0s–245.0s`）平均音量 `< -60 dB`。
4. **最终 MP4 成片与全季交付验收**：
   - `ffprobe` 验证 `output/ep06_final.mp4` 为 `h264`、`yuv420p`、`960×720`（4:3）、`30 fps` + `aac`、`44100 Hz`、双声道，音画时长差 `< 0.2s`；
   - 均匀抽取 12 帧生成 `output/ep06_qa_sheet.jpg` 并经只读子代理核验 12/12 画面完整、无穿帮或排版溢出；
   - 确认 `output/ep01_final.mp4` 至 `output/ep06_final.mp4` 与 `output/ep01_qa_sheet.jpg` 至 `output/ep06_qa_sheet.jpg` 全季 6 集完整齐备。
