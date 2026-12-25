# 开发记录

## [2026-12-25 22:45] 交付原创《2007 · 650 块二手电脑与桌面“小满”》第 06 集大结局与全季收官

- **需求/问题描述**：
  > 延续《2007 · 650 块二手电脑与桌面“小满”》系列圣经与前五集生产工程，本地自主完成最终章第 06 集《23:30 不拔电源》的剧本编写、2007 旧主机实拍配图制作、XP 桌面模拟器向后兼容扩展、时间轴编排、高动态音轨合成、MP4 管道渲染及全季第 01–06 集收官验收。

- **实际实现的功能与改动**：
  - **剧本与时间轴**：编写 `千禧年/261210/plan/ep06_script.md` 六幕分镜剧本与 `原创_2007二手电脑怪谈/story/ep06_timeline.json`（顶层 JSON 数组，175 条事件，覆盖 `0.0s–245.0s` / `7350` 帧全部六幕，承接第 05 集 `2007-08-23 23:30` 自检窗口伏笔，完成 23:30 主动关机、0%–100% 蓝屏威胁与母亲口吻求饶硬扛、黑屏重启后桌面与小满及 `Z:\` 彻底消失，以及次日清晨校内网昨夜 23:31 二手转让帖署名 `林舒` 与 `650 元自提` 终局反转）；扩展 `scripts/validate_timeline.py` 同时校验第 01–06 集全季结构、单调性、核心剧情节点与 PNG 资源完整性。
  - **第 06 集视觉素材**：调用内置 `image-generator` 生成 2007 年廉价拍照手机视角的大学城单间旧白色联想台式主机与 CRT 显示器实拍底图，编写 `scripts/generate_ep06_assets.mjs` 完成 4:3 无穿帮裁切、1.3MP CMOS 暗光调色颗粒与橙红日期戳 `2007 08 23` 压印，输出 `assets/images/ep06_resale_pc_photo.png`。
  - **XP 桌面模拟器扩展**：向后兼容扩展 `studio/index.html`、`apps.js`、`engine.js`、`xp.css`，新增 `ep06_pre` 与重启清爽桌面 `ep06_clean`、经典 Windows XP 双栏开始菜单、桌面淡化与三按钮 `关闭计算机` 对话框、XP 正在关机/黑底 BIOS 清除验证/经典蓝块滚动开机启动层、专用 `Z_KERNEL_PURGE_ACTIVE` 0%–100% 清除蓝屏（字符块进度条、双色动态威胁与内核清除日志、小满像素撕裂褪色及 `妈妈 · 语音模拟 (99.4%)` 母亲口吻求饶气泡）、`mascot_state: "gone"` 同步隐藏桌宠与托盘小猫图标、`我的电脑` `Z:\` 清除校验态，以及校内网 `home_ep06` 未读提醒与 `resale_post` 昨夜二手转让帖详情页（红框高亮真名 `林舒`、`650 元自提`、2007 实拍配图与自动刷新 2 楼楼主回复）。
  - **离线高动态声景与管道渲染**：扩展纯 Python 标准库脚本 `scripts/build_audio.py`（新增冷开场蓝屏求饶冲击、7200RPM 机械硬盘密集校验寻道声、99% 阶段耳鸣、100% 电源继电器断电重启咔哒与 BIOS 单声短蜂鸣、温暖明亮的 2007 风格大调开机和弦、点开转让帖冰冷坠落音），合成 `assets/audio/ep06_audio.wav`；扩展 `scripts/smoke_test_studio.mjs` 支持 `--episode ep06`，运行 `scripts/render_video.mjs --episode ep06` 导出 `output/ep06_final.mp4`（`26.06 MB`）与高清晰 4×3 验收拼图 `output/ep06_qa_sheet.jpg`（`1920×1080`）。
  - **测试/验证**：
    - `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py`（第 01–06 集全季）：退出码均为 `0`（192 / 195 / 198 / 185 / 185 / 175 条事件，全部引用 PNG 合法）。
    - `node 原创_2007二手电脑怪谈/scripts/smoke_test_studio.mjs`（`ep01`–`ep06` 全季）：退出码均为 `0`（各 9 帧、0 `console.error`、0 未捕获异常、0 破图）；第 06 集只读视觉质检首轮定位 BSOD 镜头过近、关机拦截窗重叠、干净桌面取景偏右下及 2 处光标压字，全部修正后二次复检 9/9 全部 PASS。
    - `assets/audio/ep06_audio.wav`：`ffprobe` 验证 `pcm_s16le`、`44100 Hz`、双声道、`245.000s`；`volumedetect` 验证全片 `mean_volume = -25.0 dB`、`max_volume = -1.2 dB`、结尾 4 秒 `-91.0 dB`。
    - `output/ep06_final.mp4`：`ffprobe` 验证 `h264`、`yuv420p`、`960×720`（4:3）、`30 fps` + `aac`、`44100 Hz`、双声道、音画时长均为 `245.000s`（时长差 `0.000s`）；`volumedetect` 验证全片 `mean_volume = -25.0 dB`、`max_volume = -1.0 dB`、尾段 `241.0s+` 平均 `-74.2 dB`（`241.1s+` 纯静默 `-91.0 dB`）；`output/ep06_qa_sheet.jpg` 12 帧最终成片只读复核 12/12 全部 PASS；全季 `ep01_final.mp4` 至 `ep06_final.mp4` 及 6 张 `*_qa_sheet.jpg` 流规格全部齐备一致。

- **涉及文件**：
  - `memory/plan.md`、`memory/progress.md`、`memory/verify.md`
  - `千禧年/261210/plan/ep06_script.md`、`千禧年/261210/plan/progress.md`
  - `docs/CHANGELOG.md`
  - `原创_2007二手电脑怪谈/story/ep06_timeline.json`
  - `原创_2007二手电脑怪谈/assets/images/ep06_resale_pc_photo.png`
  - `原创_2007二手电脑怪谈/assets/audio/ep06_audio.wav`
  - `原创_2007二手电脑怪谈/studio/index.html`、`apps.js`、`engine.js`、`xp.css`
  - `原创_2007二手电脑怪谈/scripts/generate_ep06_assets.mjs`、`validate_timeline.py`、`smoke_test_studio.mjs`、`build_audio.py`
  - `原创_2007二手电脑怪谈/output/ep06_final.mp4`、`output/ep06_qa_sheet.jpg`

- **Git 提交**：`48ed4d6 feat: build 2007 XiaoMan ep06 purge finale studio and render ep06`

---

## [2026-12-25 22:18] 交付原创《2007 · 650 块二手电脑与桌面“小满”》第 05 集全流程工程与成片

- **需求/问题描述**：
  > 延续《2007 · 650 块二手电脑与桌面“小满”》系列大纲与前四集生产工程，本地自主完成第 05 集《扫雷存档里的 2005 录音》的剧本编写、2003 机房原型档案照生成与后处理、XP 桌面模拟器向后兼容扩展、时间轴编排、高动态音轨合成、MP4 管道渲染与全量验收。

- **实际实现的功能与改动**：
  - **剧本与时间轴**：编写 `千禧年/261210/plan/ep05_script.md` 六幕分镜剧本与 `原创_2007二手电脑怪谈/story/ep05_timeline.json`（顶层 JSON 数组，185 条事件，覆盖 `0.0s–245.0s` / `7350` 帧全部六幕，承接第 04 集 `02_周砚` 扫雷高分加密归档伏笔，完整揭晓高校废弃“桌面行为克隆插件”起源并埋入第 06 集 `2007-08-23 23:30` 不拔电源自检倒计时）；扩展 `scripts/validate_timeline.py` 同时校验第 01–05 集结构、单调性、核心剧情节点与 PNG 资源完整性。
  - **第 05 集视觉素材**：调用内置 `image-generator` 生成 2003 年北江大学 404 计算机机房夜间旧式 CRT 显示器与像素橘猫原型界面底图，编写 `scripts/generate_ep05_assets.mjs` 完成 4:3 裁切、2003 2MP CCD 质感调校、橙红日期戳 `2003 11 04` 与褪色红色档案销毁印章压印，输出 `assets/images/ep05_lab404_photo.png`。
  - **XP 桌面模拟器扩展**：向后兼容扩展 `studio/apps.js`、`engine.js`、`xp.css`，新增 `ep05` 桌面布局（含 `B209_NO07_Z盘截图.jpg` 与经典 XP `扫雷` 图标）、`folder_explorer` 支持 RAR/WAV 文件图标、经典 Windows XP `扫雷`（9×9 立体雷区、数码管计时与《扫雷英雄榜》弹窗及 `05`/`06`/`14`/`2330` 密码线索高亮）、2007 风格 `WinRAR 3.70`（加密归档列表、`输入密码` 弹窗逐位明文输入 `0506142330` 与绿色解压进度条）、支持 `notepad_scroll` 平滑滚动与重点红框高亮的 `2005_实验室完整日记.txt`、托盘取消静音蓝色提示横幅，以及 Windows XP `录音机 (声纹波形检视)`（确定性 SVG 实时双段波形：前半段亮绿 2005 急促键盘波在 `00:13.0` 红色覆写接缝无缝切换为暗红平滑哼唱波形、实时声纹比对日志与 `强制单曲循环 / 100% 音量锁定` 状态）。
  - **离线高动态声景与管道渲染**：扩展纯 Python 标准库脚本 `scripts/build_audio.py`（新增冷开场波形剪接哼唱、WinRAR 密码敲击与读盘解压、2005 周砚急促键盘与呼吸录音、`00:13.0` 数字磁带覆写撕裂声以及纯 Python 共振峰合成的第 01 集《仲夏夜微风》女生哼唱与降调循环畸变），合成 `assets/audio/ep05_audio.wav`；扩展 `scripts/smoke_test_studio.mjs` 支持 `--episode ep05`，运行 `scripts/render_video.mjs --episode ep05` 导出 `output/ep05_final.mp4`（`40.39 MB`）与 4×3 验收拼图 `output/ep05_qa_sheet.jpg`。
  - **测试/验证**：
    - `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py`（Ep 01–04 回归及 Ep 05）：退出码均为 `0`（192 / 195 / 198 / 185 / 185 条事件，全部引用 PNG 合法）。
    - `node 原创_2007二手电脑怪谈/scripts/smoke_test_studio.mjs`（`ep01`、`ep02`、`ep03`、`ep04`、`ep05`）：退出码均为 `0`（各 9 帧、0 `console.error`、0 未捕获异常、0 破图）；只读视觉质检首轮定位记事本顶部多余留白与滚动裁底、`08` 帧镜头裁边、`09` 帧弹窗遮挡日志及 2 处细节，全部修复后复检 10/10 及第 03 集回归全部 PASS。
    - `assets/audio/ep05_audio.wav`：`ffprobe` 验证 `pcm_s16le`、`44100 Hz`、双声道、`245.000s`；`volumedetect` 验证全片 `mean_volume = -24.9 dB`、`max_volume = -1.2 dB`、结尾 4 秒 `-91.0 dB`。
    - `output/ep05_final.mp4`：`ffprobe` 验证 `h264`、`yuv420p`、`960×720`（4:3）、`30 fps` + `aac`、`44100 Hz`、双声道、音画时长均为 `245.000s`（时长差 `0.000s`）；`volumedetect` 验证全片 `mean_volume = -25.0 dB`、`max_volume = -1.1 dB`、尾段 `241.0s+` 平均 `-74.7 dB`（`241.1s+` 纯静默 `-91.0 dB`）；`output/ep05_qa_sheet.jpg` 12 帧最终成片只读复核 12/12 全部 PASS。

- **涉及文件**：
  - `memory/plan.md`、`memory/progress.md`、`memory/verify.md`
  - `千禧年/261210/plan/ep05_script.md`、`千禧年/261210/plan/progress.md`
  - `docs/CHANGELOG.md`
  - `原创_2007二手电脑怪谈/story/ep05_timeline.json`
  - `原创_2007二手电脑怪谈/assets/images/ep05_lab404_photo.png`
  - `原创_2007二手电脑怪谈/assets/audio/ep05_audio.wav`
  - `原创_2007二手电脑怪谈/studio/apps.js`、`engine.js`、`xp.css`
  - `原创_2007二手电脑怪谈/scripts/generate_ep05_assets.mjs`、`validate_timeline.py`、`smoke_test_studio.mjs`、`build_audio.py`
  - `原创_2007二手电脑怪谈/output/ep05_final.mp4`、`output/ep05_qa_sheet.jpg`

- **Git 提交**：`d3c3420 feat: build 2007 XiaoMan ep05 minesweeper wav studio and render ep05`

---

## [2026-12-25 21:56] 交付原创《2007 · 650 块二手电脑与桌面“小满”》第 04 集全流程工程与成片

- **需求/问题描述**：
  > 延续《2007 · 650 块二手电脑与桌面“小满”》系列大纲与前三集生产工程，本地自主完成第 04 集《B209 摊位卖出的第七台机》的剧本编写、摄像头直播/冻结帧与远程截屏素材制作、XP 桌面模拟器向后兼容扩展、时间轴编排、高动态音轨合成、MP4 管道渲染与全量验收。

- **实际实现的功能与改动**：
  - **剧本与时间轴**：编写 `千禧年/261210/plan/ep04_script.md` 六幕分镜剧本与 `原创_2007二手电脑怪谈/story/ep04_timeline.json`（顶层 JSON 数组，185 条事件，覆盖 `0.0s–245.0s` / `7350` 帧全部六幕，承接第 03 集 `周砚_自检备注.txt` 与 `B209_NO.07` 线索，并埋入第 05 集 `02_周砚` 扫雷高分记录加密归档伏笔）；扩展 `scripts/validate_timeline.py` 同时校验第 01–04 集结构、单调性、核心剧情里程碑与 PNG 资源完整性。
  - **第 04 集视觉素材**：调用内置 `image-generator` 生成阿哲 2007 夏夜 30 万像素 USB 摄像头直播底图与同场景同人物惊恐回望门框黑影冻结底图，编写 `scripts/generate_ep04_assets.mjs` 完成 320×240 CMOS 暗光降采样、CRT 偏冷色温调校与冻结帧水平宏块撕裂后处理，并程序化渲染阿哲主机 `B209_NO.07` 的真实 Windows XP 桌面与 `Z:\users` 截屏，输出 `azhe_cam_live.png`、`azhe_cam_freeze.png` 与 `ep04_azhe_zdrive_shot.png`。
  - **XP 桌面模拟器扩展**：向后兼容扩展 `studio/index.html`、`xp.css`、`apps.js`、`engine.js`，新增 `ep04` 桌面布局、托盘已连接绿色状态横幅、IE6 2007 本地电脑城 `赛博数码城吧`（吧内搜索、撤摊避雷、发帖框与实时楼层回复）与北方移动 `本地号码状态查验台`（老陈手机号 `139-0471-2098` 停机销户实证）、OO2008 实时/撕裂/冻结视频通话窗格（15fps 帧动感、实时时间码、电平表与 `21:15:08 [已冻结]`）、`✎ 极速漂移07 正在输入...` 状态条、文件传输完成卡片及 OO 聊天区弹性布局底部锚定修复。
  - **离线高动态声景与管道渲染**：扩展纯 Python 标准库脚本 `scripts/build_audio.py`（新增冷开场视频冻结撕裂、2007 空号三音提示、OO 文件接收提示、OO 视频振铃、UDP 信号撕裂卡死爆音与失谐回声 OO 滴滴），合成 `assets/audio/ep04_audio.wav`；扩展 `scripts/smoke_test_studio.mjs` 支持 `--episode ep04`，运行 `scripts/render_video.mjs --episode ep04` 导出 `output/ep04_final.mp4`（`28.11 MB`）与 4×3 验收拼图 `output/ep04_qa_sheet.jpg`。
  - **测试/验证**：
    - `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py`（Ep 01–03 回归及 Ep 04）：退出码均为 `0`（192 / 195 / 198 / 185 条事件，全部引用 PNG 合法）。
    - `node 原创_2007二手电脑怪谈/scripts/smoke_test_studio.mjs`（`ep01`、`ep02`、`ep03`、`ep04`）：退出码均为 `0`（各 9 帧、0 `console.error`、0 未捕获异常、0 破图）；首轮只读视觉核验定位 OO 弹性布局溢出、7 处镜头特写裁切与终局弹窗遮挡，全部修复后二次复检 12/12 全部 PASS。
    - `assets/audio/ep04_audio.wav`：`ffprobe` 验证 `pcm_s16le`、`44100 Hz`、双声道、`245.000s`；`volumedetect` 验证全片 `mean_volume = -24.8 dB`、`max_volume = -1.2 dB`、结尾 4 秒 `-91.0 dB`。
    - `output/ep04_final.mp4`：`ffprobe` 验证 `h264`、`yuv420p`、`960×720`（4:3）、`30 fps` + `aac`、`44100 Hz`、双声道、音画时长均为 `245.000s`（时长差 `0.000s`）；`volumedetect` 验证全片 `mean_volume = -24.8 dB`、`max_volume = -1.1 dB`、尾段 `241.0s+` 平均 `-76.0 dB`（`241.1s+` 纯静默 `-91.0 dB`）；`output/ep04_qa_sheet.jpg` 12 帧最终成片只读复核 12/12 全部 PASS。

- **涉及文件**：
  - `千禧年/261210/plan/ep04_script.md`、`千禧年/261210/plan/progress.md`
  - `docs/CHANGELOG.md`
  - `原创_2007二手电脑怪谈/story/ep04_timeline.json`
  - `原创_2007二手电脑怪谈/assets/images/azhe_cam_live.png`、`azhe_cam_freeze.png`、`ep04_azhe_zdrive_shot.png`
  - `原创_2007二手电脑怪谈/assets/audio/ep04_audio.wav`
  - `原创_2007二手电脑怪谈/studio/index.html`、`xp.css`、`apps.js`、`engine.js`
  - `原创_2007二手电脑怪谈/scripts/generate_ep04_assets.mjs`、`validate_timeline.py`、`smoke_test_studio.mjs`、`build_audio.py`
  - `原创_2007二手电脑怪谈/output/ep04_final.mp4`、`output/ep04_qa_sheet.jpg`

- **Git 提交**：`8c82f9d feat: build 2007 XiaoMan ep04 tieba video studio and render ep04`

---

## [2026-12-25 21:28] 交付原创《2007 · 650 块二手电脑与桌面“小满”》第 03 集全流程工程与成片

- **需求/问题描述**：
  > 延续《2007 · 650 块二手电脑与桌面“小满”》系列大纲与前两集生产工程，本地自主完成第 03 集《30 万像素摄像头相册》的剧本编写、30 万像素弱光抓拍素材生成与后处理、XP 桌面模拟器向后兼容扩展、时间轴编排、高动态音轨合成、MP4 管道渲染与全量验收。

- **实际实现的功能与改动**：
  - **剧本与时间轴**：编写 `千禧年/261210/plan/ep03_script.md` 六幕分镜剧本与 `原创_2007二手电脑怪谈/story/ep03_timeline.json`（顶层 JSON 数组，198 条事件，覆盖 `0.0s–245.0s` / `7350` 帧全部六幕，无缝承接第 02 集强存文档与 USB 总线伏笔，并埋入第 04 集 `赛博二楼 B209` / `B209_NO.07（极速漂移07）` 线索）；扩展 `scripts/validate_timeline.py` 同时校验第 01/02/03 集结构、单调性、核心剧情节点与 PNG 资源完整性。
  - **30 万像素弱光抓拍素材**：调用内置 `image-generator` 生成前任机主陈浩（2004）、刘梅（2006）、孙磊（2007）及林舒空椅背单间（2007）4 张底图，并编写 `scripts/postprocess_ep03_cams.mjs` 完成 4:3 无穿帮裁切、左桌现代杂物局部木纹融补、`320×240` 低清 CMOS 暗部颗粒降采样与精准日期时间戳压印，输出 `owner01_chenhao_cam.png`、`owner03_liumei_cam.png`、`owner04_sunlei_cam.png` 与 `owner05_linshu_empty_chair.png`（复用第 01 集 `owner02_webcam.png`）。
  - **XP 桌面模拟器扩展**：向后兼容扩展 `studio/index.html`、`xp.css`、`apps.js`、`engine.js`，新增 `ep03` 桌面布局、系统托盘断网红叉与新硬件气泡、`我的电脑`（隐藏 `Z:` 盘）、XP 黑框 `CMD` 命令行逐字输入与目录回显、`Z:\users` 隐藏卷资源管理器（支持文件夹、4 任前任 2×2 完整 4:3 缩略图对照、`05_林舒` 空文件夹突变高亮）、`周砚_自检备注.txt` 通用记事本、`设备管理器`（0 物理摄像头突变为红字 `USB 30万像素摄像头 (Z_VIRTUAL_CAM)`）、舞台级 `shutter_flash` 冷白快门闪光与红色四角取景框，以及弱光抓拍由上至下逐行扫描显影。
  - **离线高动态声景与管道渲染**：扩展纯 Python 标准库脚本 `scripts/build_audio.py`（新增 XP 硬件接入叮咚、双层复古快门咔嚓、冷开场电磁啸叫、切换脉冲与逐行扫描静电），合成 `assets/audio/ep03_audio.wav`；扩展 `scripts/smoke_test_studio.mjs` 与通用化 `scripts/render_video.mjs` 支持 `--episode ep03`，导出 `output/ep03_final.mp4`（`42.27 MB`）与 4×3 验收拼图 `output/ep03_qa_sheet.jpg`。
  - **测试/验证**：
    - `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py`（Ep 01/02 回归及 Ep 03）：退出码均为 `0`（192 / 195 / 198 条事件，全部引用 PNG 合法）。
    - `node 原创_2007二手电脑怪谈/scripts/smoke_test_studio.mjs`（`ep01`、`ep02`、`ep03`）：退出码均为 `0`（各 9 帧、0 `console.error`、0 未捕获异常、0 破图）；首轮只读视觉核验定位 7 项细节（`#shutter-flash-layer` 随镜头缩放移出画面、托盘气泡与小满重叠、CMD 空行、缩略图裁剪头顶反光、`owner05` 左桌暗斑及 5 处特写景别），全部修复后二次复检 13/13 全部 PASS。
    - `assets/audio/ep03_audio.wav`：`ffprobe` 验证 `pcm_s16le`、`44100 Hz`、双声道、`245.000s`；`volumedetect` 验证全片 `mean_volume = -26.2 dB`、`max_volume = -1.2 dB`、结尾 4 秒 `-91.0 dB`。
    - `output/ep03_final.mp4`：`ffprobe` 验证 `h264`、`yuv420p`、`960×720`（4:3）、`30 fps` + `aac`、`44100 Hz`、双声道、音画时长均为 `245.000s`（时长差 `0.000s`）；`volumedetect` 验证全片 `mean_volume = -26.2 dB`、`max_volume = -1.1 dB`、尾段 `241.0s+` 平均 `-72.5 dB`（`241.1s+` 纯静默 `-91.0 dB`）；`output/ep03_qa_sheet.jpg` 12 帧最终成片只读复核 12/12 全部 PASS。

- **涉及文件**：
  - `memory/plan.md`、`memory/progress.md`、`memory/verify.md`
  - `千禧年/261210/plan/ep03_script.md`、`千禧年/261210/plan/progress.md`
  - `docs/CHANGELOG.md`
  - `原创_2007二手电脑怪谈/story/ep03_timeline.json`
  - `原创_2007二手电脑怪谈/assets/images/owner01_chenhao_cam.png`、`owner03_liumei_cam.png`、`owner04_sunlei_cam.png`、`owner05_linshu_empty_chair.png`
  - `原创_2007二手电脑怪谈/assets/audio/ep03_audio.wav`
  - `原创_2007二手电脑怪谈/studio/index.html`、`xp.css`、`engine.js`
  - `原创_2007二手电脑怪谈/scripts/postprocess_ep03_cams.mjs`、`validate_timeline.py`、`smoke_test_studio.mjs`、`build_audio.py`、`render_video.mjs`
  - `原创_2007二手电脑怪谈/output/ep03_final.mp4`、`output/ep03_qa_sheet.jpg`

- **Git 提交**：`c565ae9 feat: build 2007 XiaoMan ep03 webcam gallery studio and render ep03`

---

## [2026-12-25 21:08] 交付原创《2007 · 650 块二手电脑与桌面“小满”》第 02 集全流程工程与成片

- **需求/问题描述**：
  > 延续《2007 · 650 块二手电脑与桌面“小满”》系列大纲与第 01 集生产工程，本地自主完成第 02 集《Word 里的第二个光标》的剧本编写、桌面模拟器向后兼容扩展、时间轴编排、素材生成、高动态音轨合成、MP4 管道渲染与全量验收。

- **实际实现的功能与改动**：
  - **剧本与时间轴**：编写 `千禧年/261210/plan/ep02_script.md` 六幕分镜剧本与 `原创_2007二手电脑怪谈/story/ep02_timeline.json`（顶层 JSON 数组，195 条事件，覆盖 `0.0s–245.0s` / `7350` 帧全部六幕），并扩展 `scripts/validate_timeline.py` 同时支持第 01/02 集结构、单调性、核心剧情里程碑与 PNG 资源完整性校验。
  - **XP 桌面模拟器扩展**：向后兼容扩展 `studio/index.html`、`xp.css`、`apps.js`、`engine.js`，新增 `?timeline=` 剧集切换、Word 2003 双光标实时编辑（林舒黑色主光标与暗红幽灵第二光标同屏并行删改“一个人”→“两个人”并实时隔屏对话）、Word 保存弹窗自动按下“是(Y)”并改名、XP 异常断电恢复窗、托盘静音提示、OO2008 多联系人拉黑失败/离线灰头像、动态回收站满纸闪烁及 `21:51` 两分钟后未来截图，以及像素桌宠“小满”双爪扒住任务栏向上攀爬并平滑放大至 `4.65×` 占满右半屏（含瞳孔由追踪鼠标切为正视观众）。
  - **专属视觉素材**：编写 `scripts/generate_ep02_assets.mjs`，程序化生成对称 48×48 逻辑像素 6 倍无损放大的真透明 RGBA 攀爬立绘 `mascot_crawl.png`（288×288），并通过本机无头 Chrome 直接从真实 XP 舞台渲染 100% 像素一致的画内截图 `ep02_shot_2331.png`（960×720）与 `ep02_shot_2151_future.png`（960×720）。
  - **离线高动态声景与管道渲染**：扩展纯 Python 标准库脚本 `scripts/build_audio.py`（新增冷开场双光标电流嗡鸣、空腔金属音色第二键盘退格与敲击、OO 发送失败提示音、回收站纸团落桶声、分钟跳动低频重击及小满攀爬撕裂低频嗡鸣），合成 `assets/audio/ep02_audio.wav`；扩展 `scripts/render_video.mjs` 与 `scripts/smoke_test_studio.mjs` 支持 `--episode ep02`，导出 `output/ep02_final.mp4`（`25.75 MB`）与 4×3 验收拼图 `output/ep02_qa_sheet.jpg`。
  - **测试/验证**：
    - `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py`（Ep 01 回归）与 `--timeline story/ep02_timeline.json`（Ep 02）：退出码均为 `0`（192 条 / 195 条事件、6 张 PNG 全部通过）。
    - `node 原创_2007二手电脑怪谈/scripts/smoke_test_studio.mjs --episode ep02` 与 `--episode ep01`：退出码均为 `0`（9 帧截屏、0 `console.error`、0 未捕获异常、0 破图）；首轮只读视觉审查发现 5 项根因（`mascot_crawl.png` 底部灰条/耳尖对称、瞳孔半像素中心、`AUTO_CAPTURE` 红框宽度、任务栏标签一致性与 3 处特写镜头裁切），全部修复重生成后二次复检 12/12 全部 PASS。
    - `assets/audio/ep02_audio.wav`：`ffprobe` 验证 `pcm_s16le`、`44100 Hz`、双声道、`245.000s`；`volumedetect` 验证全片 `mean_volume = -24.6 dB`、`max_volume = -1.2 dB`、结尾 4 秒 `-91.0 dB`。
    - `output/ep02_final.mp4`：`ffprobe` 验证 `h264`、`yuv420p`、`960×720`（4:3）、`30 fps` + `aac`、`44100 Hz`、双声道、音画时长均为 `245.000s`（时长差 `0.000s`）；`volumedetect` 验证全片 `mean_volume = -24.6 dB`、`max_volume = -1.2 dB`、尾段 `241.0s+` 平均 `-69.8 dB`（`241.1s+` 纯静默 `-91.0 dB`）；`output/ep02_qa_sheet.jpg` 12 帧最终成片复核 12/12 全部 PASS。

- **涉及文件**：
  - `千禧年/261210/plan/ep02_script.md`、`千禧年/261210/plan/progress.md`
  - `docs/CHANGELOG.md`
  - `原创_2007二手电脑怪谈/story/ep02_timeline.json`
  - `原创_2007二手电脑怪谈/assets/images/mascot_crawl.png`、`ep02_shot_2331.png`、`ep02_shot_2151_future.png`
  - `原创_2007二手电脑怪谈/assets/audio/ep02_audio.wav`
  - `原创_2007二手电脑怪谈/studio/index.html`、`xp.css`、`apps.js`、`engine.js`
  - `原创_2007二手电脑怪谈/scripts/generate_ep02_assets.mjs`、`validate_timeline.py`、`smoke_test_studio.mjs`、`build_audio.py`、`render_video.mjs`
  - `原创_2007二手电脑怪谈/output/ep02_final.mp4`、`output/ep02_qa_sheet.jpg`

- **Git 提交**：`77a7949 feat: build 2007 XiaoMan ep02 dual-cursor studio and render ep02`

---

## [2026-12-10 10:57] 交付原创《2007 · 650 块二手电脑与桌面“小满”》第 01 集全流程工程与成片

- **需求/问题描述**：
  > 读取 `千禧年/261210/plan/` 下系列圣经、第 01 集剧本、执行计划、进度、验收与环境文档，清理前一版旧项目残留，不外包给 GPT，按切片 1 至切片 5 依次完成《2007 · 650 块二手电脑与桌面“小满”》第 01 集《650 块的联想旧主机》的时间轴生成、素材制作、XP 桌面模拟器构建、音轨合成与 MP4 成片导出。

- **实际实现的功能与改动**：
  - **旧项目清理与记录初始化**：删除旧版 `千禧年261209/`、`千禧年/plan/` 与旧项目跟踪目录，更新 `.gitignore` 与 `memory/` 持久记录。
  - **切片 1（六幕演播时间轴）**：依据 `ep01_script.md` 编排 `原创_2007二手电脑怪谈/story/ep01_timeline.json`（顶层 JSON 数组，192 条事件，覆盖 `0.0s–245.0s` / `7350` 帧全部六幕），并实现结构、单调性、关键剧情节点与 PNG 资源完整性校验脚本 `scripts/validate_timeline.py`。
  - **切片 2（2007 专属视觉素材）**：调用内置 `image-generator` 生成 `bg_summer_xp.png`（1152×864）、`owner02_webcam.png`（1152×864，含暗处窗玻璃小满巨大反光）与 `admission_letter.png`（864×1152）；通过 `scripts/stamp_admission_letter.mjs` 在通知书纸面精确排印“北江大学 · 林舒”正文与公章，并通过 `scripts/generate_mascot_assets.mjs` 生成 32×32 逻辑像素 4 倍无损放大的真透明 RGBA 立绘 `mascot_sleep.png` 与 `mascot_stare.png`（128×128）。
  - **切片 3（`960×720` XP 桌面模拟器与五大恐怖机制）**：编写零外部框架依赖的 `studio/index.html`、`xp.css`、`apps.js`、`engine.js`，实现 `window.__seekTo(tSec)` 确定性虚拟时钟、边界钳制 2D 镜头、桌宠“小满”（打呼噜冒 `Zzz`、`Zzz` 骤停、双目圆睁且独立 DOM 瞳孔实时锁定虚拟鼠标坐标 + 明黄 XP 气泡）、OO2008 与横排五候选拼音输入法、IE6 2007 实名制校内网与录取通知书查看器、回收站 `2007-08-18 23:31` 未来文件与右键“还原”、千千聆听与托盘 `Wave Out Mix` 隐蔽录音横幅、Word 2003 `Ctrl+A` 一键蓝底现形白字反规则、鼠标拖拽劫持弹回、记事本模仿口癖自动打字、4 连 XP 严重错误弹窗及自定义中文 BSOD（`99%` 硬切黑屏）。
  - **切片 4（离线高动态声景合成）**：使用纯 Python 标准库实现 `scripts/build_audio.py`，合成冷开场 CRT 消磁嗡鸣与高频蜂鸣硬切、日常薄膜键鼠与 OO 滴滴音、`Zzz` 骤停底噪下沉、低频暗黑嗡鸣、小满气泡提示音、纸张还原声、千千聆听复古旋律转电流声、`Ctrl+A` 冲击音、鼠标劫持电弧声、机械匀速打字声、4 连 XP 临界错误“咚”声、`5.2kHz` 穿透耳鸣与 `241.0s`（`99%`）零尾音硬切 4 秒绝对静默，输出 `assets/audio/ep01_audio.wav`。
  - **切片 5（Chrome CDP 管道渲染与验收）**：实现 `scripts/render_video.mjs`，以 `30 fps` 逐帧截取 `960×720` 画面经 `image2pipe` 直传 `ffmpeg` 合成 `output/ep01_final.mp4`（`22.41 MB`），并均匀抽取 12 帧生成 `output/ep01_qa_sheet.jpg`。
  - **测试/验证**：
    - `python3 原创_2007二手电脑怪谈/scripts/validate_timeline.py`：退出码 `0`（192 条事件、`245.0s`、5 张 PNG 校验全部通过）。
    - `node 原创_2007二手电脑怪谈/scripts/smoke_test_studio.mjs`：退出码 `0`（9 张关键时间点截图、0 `console.error`、0 未捕获异常、0 破图；经首轮排查修正与二次视觉复检 9/9 全部 PASS）。
    - `assets/audio/ep01_audio.wav`：`ffprobe` 验证 `pcm_s16le`、`44100 Hz`、双声道、`245.000s`；`volumedetect` 验证全片 `mean_volume = -25.8 dB`、`max_volume = -1.2 dB`、末尾 4 秒 `-91.0 dB`。
    - `output/ep01_final.mp4`：`ffprobe` 验证 `h264`、`yuv420p`、`960×720`（4:3）、`30 fps` + `aac`、`44100 Hz`、双声道、音画时长均为 `245.000s`（时长差 `0.000s`）；`volumedetect` 验证 `mean_volume = -25.8 dB`、`max_volume = -1.1 dB`、末尾 4 秒 `-91.0 dB`；`output/ep01_qa_sheet.jpg` 12 帧视觉核验 12/12 全部 PASS。

- **涉及文件**：
  - `.gitignore`
  - `memory/agents.md`、`memory/plan.md`、`memory/progress.md`、`memory/verify.md`、`memory/gotchas.md`
  - `千禧年/261210/plan/progress.md`、`千禧年/261210/plan/plan.md`、`story_bible.md`、`ep01_script.md`、`verify.md`、`agents.md`
  - `docs/CHANGELOG.md`
  - `原创_2007二手电脑怪谈/story/ep01_timeline.json`
  - `原创_2007二手电脑怪谈/assets/images/bg_summer_xp.png`、`admission_letter.png`、`owner02_webcam.png`、`mascot_sleep.png`、`mascot_stare.png`
  - `原创_2007二手电脑怪谈/assets/audio/ep01_audio.wav`
  - `原创_2007二手电脑怪谈/studio/index.html`、`xp.css`、`apps.js`、`engine.js`
  - `原创_2007二手电脑怪谈/scripts/validate_timeline.py`、`generate_mascot_assets.mjs`、`stamp_admission_letter.mjs`、`smoke_test_studio.mjs`、`build_audio.py`、`render_video.mjs`
  - `原创_2007二手电脑怪谈/output/ep01_final.mp4`、`output/ep01_qa_sheet.jpg`

- **Git 提交**：`6c4ddc2 feat: build 2007 XiaoMan XP screenlife studio and render ep01`

---

## [2026-12-10 00:52] 交付原创《2008 · 02:47 停播表》第 01 集全流程工程与成片

- **需求/问题描述**：
  > 读取 `千禧年/plan/` 下计划与验收文档，按切片 1 至切片 5 依次执行，完成原创 2008 Windows XP 桌面规则怪谈《2008 · 02:47 停播表》第 01 集的创作、素材生成、XP 桌面模拟器构建、高动态音轨合成与 MP4 成片导出（全部实现由当前代理直接完成）。

- **实际实现的功能与改动**：
  - **切片 1（故事与时间轴）**：编写 `原创_千禧年规则怪谈/story/worldview.md`、`ep01_script.md` 与 `ep01_timeline.json`（顶层 JSON 数组，139 条事件，总时长 `244.0s` / `7320` 帧），以及 `scripts/validate_timeline.py` 结构与资源校验脚本。
  - **切片 2（2008 视觉素材）**：使用 `image-generator` 生成 `photo_station_fog.png`（1152×864，带 `'08 10 27` 日期戳）与 `id_normal.png`（864×1152）；在图像生成模型触发约 5 小时配额上限后，编写确定性脚本 `scripts/generate_procedural_assets.mjs` 合成 `bg_bliss.png`（1280×960）及基于 `id_normal.png` 面部比例微变形的 `id_uncanny.png`（864×1152）。
  - **切片 3（XP 桌面模拟器）**：实现零前端框架依赖的 `studio/index.html`、`xp.css`、`apps.js`、`engine.js`，支持 `960×720` 固定舞台、`window.__seekTo(tSec)` 确定性虚拟时钟、边界钳制 2D 推拉镜头、OO2008（含灰头像与 5 候选拼音输入法浮窗）、IE6 三源规则网页（含鼠标蓝底反选与状态突变）、CMD `ping` 终端、双窗图片查看器、渐进乱码引擎与指数加速红叉弹窗风暴；编写 `scripts/smoke_test_studio.mjs` 在无头 Chrome 中完成 8 帧冒烟与两轮视觉核验（10/10 项通过）。
  - **切片 4（离线高动态声景合成）**：使用纯 Python 标准库实现 `scripts/build_audio.py`，按 `ep01_timeline.json` 毫秒时间戳合成并混音环境底噪、薄膜键盘敲击与回车重击、鼠标单击/双击、OO 滴滴音、窗口抖动音、指数加速 XP 临界错误“咚”声、暗黑低频嗡鸣、广播电流底噪、高频耳鸣以及高潮最高点零尾音硬切死寂，输出 `assets/audio/ep01_audio.wav`。
  - **切片 5（管道渲染与全量验收）**：实现 `scripts/render_video.mjs`，通过本机 Chrome CDP 逐帧截屏并经 `image2pipe` 直传 `ffmpeg` 封装 `output/ep01_final.mp4`（规范化为 `yuv420p`），同步生成 4×3 验收拼图 `output/ep01_qa_sheet.jpg`。
  - **测试/验证**：
    - `python3 原创_千禧年规则怪谈/scripts/validate_timeline.py`：通过（139 条事件、`244.0s`、4 张图片全部存在）。
    - `node 原创_千禧年规则怪谈/scripts/smoke_test_studio.mjs`：通过（8 张关键帧、0 `console.error`、0 未捕获异常、0 破图；只读子代理 10/10 视觉核验通过）。
    - `assets/audio/ep01_audio.wav`：`ffprobe` 验证 `pcm_s16le`、`44100 Hz`、双声道、`244.000s`；`volumedetect` 验证全片 `mean_volume = -25.2 dB`、`max_volume = -3.0 dB`、结尾 4 秒 `-91.0 dB`。
    - `output/ep01_final.mp4`：`ffprobe` 验证 `h264`、`yuv420p`、`960×720`、`30 fps` + `aac`、`44100 Hz`、双声道、音画时长均为 `244.000s`；`volumedetect` 验证 `mean_volume = -25.2 dB`、`max_volume = -2.9 dB`；`output/ep01_qa_sheet.jpg` 12 帧均匀抽检全部通过。

- **涉及文件**：
  - `.gitignore`
  - `memory/agents.md`、`memory/plan.md`、`memory/progress.md`、`memory/verify.md`、`memory/gotchas.md`
  - `千禧年/plan/progress.md`
  - `docs/CHANGELOG.md`
  - `原创_千禧年规则怪谈/story/worldview.md`、`ep01_script.md`、`ep01_timeline.json`
  - `原创_千禧年规则怪谈/assets/images/bg_bliss.png`、`photo_station_fog.png`、`id_normal.png`、`id_uncanny.png`
  - `原创_千禧年规则怪谈/assets/audio/ep01_audio.wav`
  - `原创_千禧年规则怪谈/studio/index.html`、`xp.css`、`apps.js`、`engine.js`
  - `原创_千禧年规则怪谈/scripts/validate_timeline.py`、`generate_procedural_assets.mjs`、`smoke_test_studio.mjs`、`build_audio.py`、`render_video.mjs`
  - `原创_千禧年规则怪谈/output/ep01_final.mp4`、`output/ep01_qa_sheet.jpg`

- **Git 提交**：`39fa518 feat: build 2008 02:47 XP screenlife studio and render ep01`

---
