# 完成标准与验收清单

对应上游验收文档：[千禧年/261210/plan/verify.md](../千禧年/261210/plan/verify.md)

## 第 01 / 02 / 03 / 04 集回归校验
- `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py`（Ep 01）退出码 `0`。
- `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py --timeline 原创_2007二手电脑怪谈/story/ep02_timeline.json`（Ep 02）退出码 `0`。
- `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py --timeline 原创_2007二手电脑怪谈/story/ep03_timeline.json`（Ep 03）退出码 `0`。
- `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py --timeline 原创_2007二手电脑怪谈/story/ep04_timeline.json`（Ep 04）退出码 `0`。
- `node 原创_2007二手电脑怪谈/scripts/smoke_test_studio.mjs --episode ep01/ep02/ep03/ep04` 均退出码 `0` 且 0 报错 0 破图。

## 第 05 集《扫雷存档里的 2005 录音》验收标准
1. **时间轴校验**：`python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py --timeline 原创_2007二手电脑怪谈/story/ep05_timeline.json` 退出码 `0`：
   - 顶层 JSON 数组、总时长 `245.0s`（`960×720 @ 30fps`）、时间戳非负单调非递减；
   - 引用 PNG 均存在且格式合法；
   - 完整覆盖第 05 集六幕核心节点：冷开场 `.wav` 波形突变与《仲夏夜微风》哼唱剪接暴击、断网静音重启与排查 `Z:\users\02_周砚_2005` 读出 `密码提示.txt`、打开经典 XP《扫雷》与《扫雷英雄榜》破译 `05` / `06` / `14` + `2330` 密码、通过 2007 `WinRAR` 输入 `0506142330` 解压 `2005_周砚_加密.rar` 并触发小满停呼噜、并排查看 `2003_北江404机房原型.jpg` 与完整滚动阅读 `2005_实验室完整日记.txt`（揭晓高校废弃“桌面行为克隆插件”与 23:30 蓝屏自检逃生法）、被迫取消静音打开 `2005_0614_最后备份.wav` 听到前半段周砚急促键盘声在 `00:13.0` 无缝切入林舒哼唱《仲夏夜微风》与 `99.4%` 声纹匹配告警、小满睁眼盯屏幕、鼠标劫持强制循环、小满终局气泡与第 06 集 `23:30` 不拔电源倒计时伏笔弹窗、`241.0s` 零尾音硬切黑屏死寂。
2. **视觉素材与模拟器冒烟校验**：
   - `assets/images/ep05_lab404_photo.png` 非空、合法 PNG，具备 2003 年代高校老机房 CRT 显示器与红章档案质感，无现代穿帮元素；
   - 无头 Chrome 运行 `scripts/smoke_test_studio.mjs --episode ep05` 零 `console.error` / 未捕获异常 / 破图，抓取 9 个关键时间点截图并经只读子代理视觉核验全部通过。
3. **音频合成校验**：
   - `ffprobe` 验证 `assets/audio/ep05_audio.wav` 为 `44100 Hz` 立体声 PCM WAV，时长误差 `<= 0.1s`；
   - `ffmpeg -af volumedetect` 验证全片 `mean_volume ∈ [-35, -24] dB`、峰值 `max_volume ∈ [-5, -0.3] dB`、末尾 4 秒（`241.0s–245.0s`）平均音量 `< -60 dB`。
4. **最终 MP4 成片验收**：
   - `ffprobe` 验证 `output/ep05_final.mp4` 为 `h264`、`yuv420p`、`960×720`（4:3）、`30 fps` + `aac`、`44100 Hz`、双声道，音画时长差 `< 0.2s`；
   - 均匀抽取 12 帧生成 `output/ep05_qa_sheet.jpg` 并经只读子代理核验 12/12 画面完整、无穿帮或排版溢出。
