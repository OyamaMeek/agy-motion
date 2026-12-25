# 完成标准与验收清单

对应上游验收文档：[千禧年/261210/plan/verify.md](../千禧年/261210/plan/verify.md)

## 第 01 / 02 集回归校验
- `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py`（默认校验 `ep01_timeline.json`）退出码 `0`。
- `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py --timeline 原创_2007二手电脑怪谈/story/ep02_timeline.json` 退出码 `0`。

## 第 03 集《30 万像素摄像头相册》验收标准
1. **时间轴校验**：`python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py --timeline 原创_2007二手电脑怪谈/story/ep03_timeline.json` 退出码 `0`：
   - 顶层 JSON 数组、总时长 `245.0s`（`960×720 @ 30fps`）、时间戳非负单调非递减；
   - 引用 PNG 均存在且格式合法；
   - 完整覆盖第 03 集六幕核心节点：冷开场弱光抓拍与快门闪光、断网红叉与静音开机、`我的电脑` 无 `Z:` 盘与 `CMD` `dir /a Z:\users` 列出 5 个槽位文件夹、`Z:\users` 依次浏览 4 个前任机主 30 万像素自拍（`01_陈浩`、`02_周砚`+备注、`03_刘梅`、`04_孙磊`）及四图缩略图对照、`05_林舒` 空文件夹与 `设备管理器` 确认物理摄像头数量为 0、凭空注入虚拟摄像头 `Z_VIRTUAL_CAM` + 快门闪光在 `05_林舒` 生成 `05_20070820_2020_此刻.jpg`、自行弹开弱光空椅背抓拍与鼠标劫持、小满终局气泡与 B209 伏笔错误弹窗、`241.0s` 零尾音硬切黑屏死寂。
2. **视觉素材与模拟器冒烟校验**：
   - `assets/images/owner01_chenhao_cam.png`、`owner03_liumei_cam.png`、`owner04_sunlei_cam.png`、`owner05_linshu_empty_chair.png` 均非空、合法 PNG、具备真实 2004–2007 30 万像素弱光 CMOS 质感与玻璃反光人影，且无现代穿帮元素；
   - 无头 Chrome 运行 `scripts/smoke_test_studio.mjs --episode ep03` 零 `console.error` / 未捕获异常 / 破图，抓取 9 个关键时间点截图并经只读子代理视觉核验全部通过。
3. **音频合成校验**：
   - `ffprobe` 验证 `assets/audio/ep03_audio.wav` 为 `44100 Hz` 立体声 PCM WAV，时长误差 `<= 0.1s`；
   - `ffmpeg -af volumedetect` 验证全片 `mean_volume ∈ [-35, -24] dB`、峰值 `max_volume ∈ [-5, -0.3] dB`、末尾 4 秒（`241.0s–245.0s`）平均音量 `< -60 dB`。
4. **最终 MP4 成片验收**：
   - `ffprobe` 验证 `output/ep03_final.mp4` 为 `h264`、`yuv420p`、`960×720`（4:3）、`30 fps` + `aac`、`44100 Hz`、双声道，音画时长差 `< 0.2s`；
   - 均匀抽取 12 帧生成 `output/ep03_qa_sheet.jpg` 并经只读子代理核验 12/12 画面完整、无穿帮或排版溢出。

## 第 02 集《Word 里的第二个光标》验收标准
1. **时间轴校验**：`python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py --timeline 原创_2007二手电脑怪谈/story/ep02_timeline.json` 退出码 `0`：
   - 顶层 JSON 数组、总时长 `245.0s`（`960×720 @ 30fps`）、时间戳非负单调非递减；
   - 引用 PNG 均存在且格式合法；
   - 完整覆盖第 02 集六幕核心节点：冷开场双光标改字、异常断电恢复窗与托盘静音、`05_2331_桌面.jpg` 昨日截图、OO2008 老陈拉黑失败提示、Word 2003 双光标把“一个人”改为“两个人”并接管对话、回收站满纸闪烁与 `21:51` 两分钟后未来截图、图片查看器画中画展示小满占满半屏、真实桌面 `21:51` 小满爬出任务栏放大占满半屏、`241.0s` 零尾音硬切黑屏死寂。
2. **视觉素材与模拟器冒烟校验**：
   - `assets/images/mascot_crawl.png`、`ep02_shot_2331.png`、`ep02_shot_2151_future.png` 均非空、合法 PNG、与实时 XP 桌面风格和排版 100% 吻合；
   - 无头 Chrome 运行 `scripts/smoke_test_studio.mjs --episode ep02` 零 `console.error` / 未捕获异常 / 破图，抓取 9 个关键时间点截图并经只读子代理视觉核验全部通过。
3. **音频合成校验**：
   - `ffprobe` 验证 `assets/audio/ep02_audio.wav` 为 `44100 Hz` 立体声 PCM WAV，时长误差 `<= 0.1s`；
   - `ffmpeg -af volumedetect` 验证全片 `mean_volume ∈ [-35, -24] dB`、峰值 `max_volume ∈ [-5, -0.3] dB`、末尾 4 秒（`241.0s–245.0s`）平均音量 `< -60 dB`。
4. **最终 MP4 成片验收**：
   - `ffprobe` 验证 `output/ep02_final.mp4` 为 `h264`、`yuv420p`、`960×720`（4:3）、`30 fps` + `aac`、`44100 Hz`、双声道，音画时长差 `< 0.2s`；
   - 均匀抽取 12 帧生成 `output/ep02_qa_sheet.jpg` 并经只读子代理核验 12/12 画面完整、无穿帮或排版溢出。
