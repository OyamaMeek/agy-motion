# 任务进度清单（原创《2007 · 650 块二手电脑与桌面“小满”》）

> 对应计划：[plan.md](plan.md) ｜ 系列圣经：[story_bible.md](story_bible.md) ｜ 第 01 集剧本：[ep01_script.md](ep01_script.md) ｜ 验收标准：[verify.md](verify.md) ｜ 工具与环境：[agents.md](agents.md)

## 当前状态

- 阶段：全季 6 集——第 01 集《650 块的联想旧主机》、第 02 集《Word 里的第二个光标》、第 03 集《30 万像素摄像头相册》、第 04 集《B209 摊位卖出的第七台机》、第 05 集《扫雷存档里的 2005 录音》与第 06 集大结局《23:30 不拔电源》——已全部执行完毕并通过结构、视觉、响度与 MP4 流规格全量验收，成片 `ep01_final.mp4` 至 `ep06_final.mp4` 及对应 12 帧验收拼图已全部交付收官。

## 第 06 集《23:30 不拔电源》（全季大结局）执行清单

- [x] **剧本与时间轴**：编写 [ep06_script.md](ep06_script.md) 与 `原创_2007二手电脑怪谈/story/ep06_timeline.json`（175 条单调事件、`245.0s` / `7350` 帧），扩展 `scripts/validate_timeline.py` 通过第 01–06 集全季校验（退出码 `0`）
- [x] **视觉素材与模拟器扩展**：调用 `image-generator` 生成 2007 年廉价拍照手机实拍大学城单间白色联想旧主机与 CRT 显示器底图，编写 `scripts/generate_ep06_assets.mjs` 完成 4:3 裁切、1.3MP CMOS 暗光颗粒子调色与橙红日期戳 `2007 08 23` 压印，输出 `assets/images/ep06_resale_pc_photo.png`（5/5 PASS）；向后兼容扩展 `studio/` 支持 `ep06_pre`/`ep06_clean` 双桌面、经典 Windows XP 开始菜单与三按钮关机对话框、XP 正在关机/BIOS 清除/经典开机滚动条层、`Z_KERNEL_PURGE_ACTIVE` 0%–100% 清除蓝屏（双色动态威胁与内核日志、小满像素撕裂褪色及 `妈妈 · 语音模拟 (99.4%)` 母亲口吻求饶气泡）、`mascot_state: "gone"` 隐藏桌宠与托盘小猫图标、`我的电脑` Z 盘清除态及校内网昨夜 23:31 二手转让帖（真名 `林舒`、`650 元自提` 与自动发送 2 楼楼主回复），经无头 Chrome 冒烟测试（第 01–06 集均 0 报错、0 破图）及两轮只读视觉复核 9/9 全部 PASS
- [x] **离线声景合成**：扩展 `scripts/build_audio.py`（新增冷开场蓝屏求饶冲击、7200RPM 机械硬盘密集寻道校验声、`99%` 阶段耳鸣、`100%` 电源继电器断电重启声、BIOS 单声短蜂鸣、2007 温暖大调开机和弦与点开二手帖冰冷坠落音），合成 `assets/audio/ep06_audio.wav`（`pcm_s16le`、`44100 Hz` 双声道、`245.000s`，全片 `mean_volume = -25.0 dB`、`max_volume = -1.2 dB`、结尾 4 秒 `-91.0 dB`）
- [x] **管道渲染与全季收官验收**：运行 `scripts/render_video.mjs --episode ep06` 导出 `output/ep06_final.mp4`（`26.06 MB`，`h264`/`yuv420p`/`960×720`/`30 fps` + `aac`/`44100 Hz`/双声道，音画时长均为 `245.000s`，全片 `mean_volume = -25.0 dB`、`max_volume = -1.0 dB`、尾段 `241.0s+` 平均 `-74.2 dB` / `241.1s+` 纯静默 `-91.0 dB`），抽取 12 帧高清晰拼图 `output/ep06_qa_sheet.jpg`（`1920×1080`，`440 KB`）经只读复核 12/12 全部 PASS，全季 6 集交付闭环完成

## 第 05 集《扫雷存档里的 2005 录音》执行清单

- [x] **剧本与时间轴**：编写 [ep05_script.md](ep05_script.md) 与 `原创_2007二手电脑怪谈/story/ep05_timeline.json`（185 条单调事件、`245.0s` / `7350` 帧），扩展 `scripts/validate_timeline.py` 通过第 01–05 集全量校验（退出码 `0`）
- [x] **视觉素材与模拟器扩展**：调用 `image-generator` 生成 2003 年北江大学 404 机房夜间旧式 CRT 原型测试底图，编写 `scripts/generate_ep05_assets.mjs` 完成 2MP CCD 暗光色调、橙红日期戳 `2003 11 04` 与褪色红色档案销毁章压印，输出 `assets/images/ep05_lab404_photo.png`；向后兼容扩展 `studio/` 支持 `ep05` 桌面、经典 XP《扫雷》与《扫雷英雄榜》（`05` / `06` / `14` + `2330` 密码线索高亮）、2007 `WinRAR 3.70` 明文输入密码 `0506142330` 解压、可滚动高亮 `2005_实验室完整日记.txt`、托盘取消静音提示条及 Windows XP `录音机 (声纹波形检视)`（前半段亮绿 2005 急促键盘波在 `00:13.0` 红色覆写接缝无缝切换为暗红林舒哼唱波形并锁定循环），经无头 Chrome 冒烟测试（第 01–05 集均 0 报错、0 破图）及只读视觉复核 10/10 全部 PASS
- [x] **离线声景合成**：扩展 `scripts/build_audio.py`（新增冷开场波形剪接哼唱、WinRAR 解压机械读盘、2005 周砚急促键盘与呼吸录音、`00:13.0` 数字磁带覆写撕裂声以及纯 Python 共振峰合成的《仲夏夜微风》女生哼唱与降调循环畸变），合成 `assets/audio/ep05_audio.wav`（`pcm_s16le`、`44100 Hz` 双声道、`245.000s`，全片 `mean_volume = -24.9 dB`、`max_volume = -1.2 dB`、结尾 4 秒 `-91.0 dB`）
- [x] **管道渲染与成片验收**：运行 `scripts/render_video.mjs --episode ep05` 导出 `output/ep05_final.mp4`（`40.39 MB`，`h264`/`yuv420p`/`960×720`/`30 fps` + `aac`/`44100 Hz`/双声道，音画时长均为 `245.000s`，全片 `mean_volume = -25.0 dB`、`max_volume = -1.1 dB`、尾段 `241.0s+` 平均 `-74.7 dB` / `241.1s+` 纯静默 `-91.0 dB`），抽取 12 帧拼图 `output/ep05_qa_sheet.jpg` 经只读复核 12/12 全部 PASS

## 第 04 集《B209 摊位卖出的第七台机》执行清单

- [x] **剧本与时间轴**：编写 [ep04_script.md](ep04_script.md) 与 `原创_2007二手电脑怪谈/story/ep04_timeline.json`（185 条单调事件、`245.0s` / `7350` 帧），扩展 `scripts/validate_timeline.py` 通过第 01–04 集全量校验（退出码 `0`）
- [x] **视觉素材与模拟器扩展**：调用 `image-generator` 生成阿哲 2007 弱光 USB 摄像头直播底图与同场景惊恐回望门框黑影冻结底图，编写 `scripts/generate_ep04_assets.mjs` 完成 320×240 CMOS 降采样与冻结信号撕裂后处理并渲染阿哲 `B209_NO.07` `Z:\users` 桌面截屏，输出 `azhe_cam_live.png`、`azhe_cam_freeze.png` 与 `ep04_azhe_zdrive_shot.png`；向后兼容扩展 `studio/` 支持 `ep04` 桌面、IE6 2007 `赛博数码城吧` 与北方移动号码销户查验页面、OO2008 实时/撕裂/冻结视频通话窗格、`正在输入...` 状态条、文件传输卡片与弹性布局底部锚定，经无头 Chrome 冒烟测试（第 01–04 集均 0 报错、0 破图）及两轮只读视觉复核 12/12 全部 PASS
- [x] **离线声景合成**：扩展 `scripts/build_audio.py`（新增冷开场视频冻结撕裂、2007 空号三音提示、OO 文件接收、OO 视频振铃、UDP 信号撕裂卡死爆音与失谐回声 OO 滴滴），合成 `assets/audio/ep04_audio.wav`（`pcm_s16le`、`44100 Hz` 双声道、`245.000s`，全片 `mean_volume = -24.8 dB`、`max_volume = -1.2 dB`、结尾 4 秒 `-91.0 dB`）
- [x] **管道渲染与成片验收**：运行 `scripts/render_video.mjs --episode ep04` 导出 `output/ep04_final.mp4`（`28.11 MB`，`h264`/`yuv420p`/`960×720`/`30 fps` + `aac`/`44100 Hz`/双声道，音画时长均为 `245.000s`，全片 `mean_volume = -24.8 dB`、`max_volume = -1.1 dB`、尾段 `241.0s+` 平均 `-76.0 dB` / `241.1s+` 纯静默 `-91.0 dB`），抽取 12 帧拼图 `output/ep04_qa_sheet.jpg` 经只读复核 12/12 全部 PASS

## 第 03 集《30 万像素摄像头相册》执行清单

- [x] **剧本与时间轴**：编写 [ep03_script.md](ep03_script.md) 与 `原创_2007二手电脑怪谈/story/ep03_timeline.json`（198 条单调事件、`245.0s` / `7350` 帧），扩展 `scripts/validate_timeline.py` 通过第 01/02/03 集全量校验（退出码 `0`）
- [x] **视觉素材与模拟器扩展**：调用 `image-generator` 生成 4 张 2004–2007 弱光摄像头底图并通过 `scripts/postprocess_ep03_cams.mjs` 完成 4:3 无穿帮裁切、桌面杂物修补、320×240 CMOS 暗光降采样与日期时间戳压印，输出 `owner01_chenhao_cam.png`、`owner03_liumei_cam.png`、`owner04_sunlei_cam.png` 与 `owner05_linshu_empty_chair.png`（复用第 01 集 `owner02_webcam.png`）；向后兼容扩展 `studio/` 支持 `ep03` 桌面、断网红叉与新硬件气泡、`我的电脑`、`CMD` 命令行、`Z:\users` 隐藏卷资源管理器与 4 任前任 2×2 缩略图对照、`设备管理器` 零摄像头/虚拟摄像头突变、全屏快门取景框闪光与弱光图片逐行扫描显影，经无头 Chrome 冒烟测试（第 01/02/03 集均 0 报错、0 破图）及两轮只读视觉核验 13/13 全部 PASS
- [x] **离线声景合成**：扩展 `scripts/build_audio.py`（新增 XP 硬件插入叮咚、复古快门咔嚓、冷开场电磁啸叫、切换脉冲与逐行扫描静电），合成 `assets/audio/ep03_audio.wav`（`pcm_s16le`、`44100 Hz` 双声道、`245.000s`，全片 `mean_volume = -26.2 dB`、`max_volume = -1.2 dB`、结尾 4 秒 `-91.0 dB`）
- [x] **管道渲染与成片验收**：通用化 `scripts/render_video.mjs` 支持 `--episode ep03`，导出 `output/ep03_final.mp4`（`42.27 MB`，`h264`/`yuv420p`/`960×720`/`30 fps` + `aac`/`44100 Hz`/双声道，音画时长均为 `245.000s`，全片 `mean_volume = -26.2 dB`、`max_volume = -1.1 dB`、尾段 `241.0s+` 平均 `-72.5 dB` / `241.1s+` 纯静默 `-91.0 dB`），抽取 12 帧拼图 `output/ep03_qa_sheet.jpg` 经只读复核 12/12 全部 PASS

## 第 02 集《Word 里的第二个光标》执行清单

- [x] **剧本与时间轴**：编写 [ep02_script.md](ep02_script.md) 与 `原创_2007二手电脑怪谈/story/ep02_timeline.json`（195 条单调事件、`245.0s` / `7350` 帧），扩展 `scripts/validate_timeline.py` 校验通过（退出码 `0`）
- [x] **视觉素材与模拟器扩展**：向后兼容扩展 `studio/` 支持 `?timeline=` 切集、Word 2003 双光标实时改字与强行保存弹窗、OO2008 多联系人拉黑/离线、异常断电恢复窗、托盘静音、动态回收站与小满攀爬放大占满半屏；通过 `scripts/generate_ep02_assets.mjs` 生成 `mascot_crawl.png`（288×288 RGBA）、`ep02_shot_2331.png`（960×720）与 `ep02_shot_2151_future.png`（960×720），经无头 Chrome 冒烟测试（0 报错、0 破图）及两轮视觉复检 12/12 全部 PASS
- [x] **离线声景合成**：扩展 `scripts/build_audio.py` 合成 `assets/audio/ep02_audio.wav`（`pcm_s16le`、`44100 Hz` 双声道、`245.000s`，全片 `mean_volume = -24.6 dB`、`max_volume = -1.2 dB`、结尾 4 秒 `-91.0 dB`）
- [x] **管道渲染与成片验收**：扩展 `scripts/render_video.mjs` 导出 `output/ep02_final.mp4`（`25.75 MB`，`h264`/`yuv420p`/`960×720`/`30 fps` + `aac`/`44100 Hz`/双声道，音画时长均为 `245.000s`，全片 `mean_volume = -24.6 dB`、`max_volume = -1.2 dB`、尾段 `-69.8 dB` / `241.1s+` 为 `-91.0 dB`），抽取 12 帧拼图 `output/ep02_qa_sheet.jpg` 复核 12/12 全部 PASS

## 第 01 集纵向切片执行清单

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
