# 原创《2007 · 650 块二手电脑与桌面“小满”》自动生成与渲染执行计划

本计划用于在独立新项目中端到端完成一部全新原创 2007 年 Windows XP 桌面伪录屏（Screenlife）规则怪谈试片的创作、素材生成、桌面模拟器构建、声景合成与 MP4 视频成片导出。

> **同目录完整剧本与参考文档（执行前直接读取）**
> - 原创系列圣经与 6 集大纲：[story_bible.md](story_bible.md)
> - 第 01 集完整逐幕分镜剧本：[ep01_script.md](ep01_script.md)
> - 15 集参考素材方法论与通用提示词：[千禧年规则怪谈_复刻分析与提示词全案.md](../千禧年规则怪谈_复刻分析与提示词全案.md)

---

## 一、核心目标与最终交付物

在项目输出目录 `原创_2007二手电脑怪谈/` 下交付一套**可复用的 2007 XP 桌面电影生产工程**及 **第 01 集《650 块的联想旧主机》完整 MP4 成片**（约 `4 分 05 秒`，`960×720` 4:3，`30 fps`，H.264 + AAC）：

1. **演播时间轴数据**：`story/ep01_timeline.json`（严格按 `plan/ep01_script.md` 六幕分镜编排，零旁白、零画外字幕）。
2. **内嵌 2007 视觉素材**：`assets/images/` 下由内置图像生成能力产出的桌面壁纸、2007 大学录取通知书扫描件、2005 年 30 万像素 USB 摄像头前任机主宿舍自拍（玻璃暗处带诡异反光）、以及像素桌宠“小满”闭眼打呼噜与睁眼紧盯双态立绘。
3. **Windows XP 2007 桌面模拟器与确定性引擎**：`studio/` 下零外部前端框架依赖的原生 HTML/CSS/JS 应用，固定 `960×720` 舞台，内置桌面助手“小满”（瞳孔追踪鼠标 + 明黄气泡）、`OO2008` 与 2007 拼音选词浮窗、`Macrosoft IE6`（2007 实名制 `校内网`）、`回收站`（含未来日期文件与“还原”交互）、`千千聆听` 与隐蔽托盘录音图标、`Word 2003`（支持 `Ctrl+A` 蓝底扫出白纸白字隐藏警告）、`Windows 图片和传真查看器`、`记事本` 自动抢占打字、鼠标失控劫持、XP 红叉错误窗与全屏自定义中文 BSOD 蓝屏死机。
4. **JSON 驱动的离线高动态声景合成器**：`scripts/build_audio.py`，仅用 Python 标准库按 `ep01_timeline.json` 精准合成 `44.1kHz` 立体声 `assets/audio/ep01_audio.wav`。
5. **Chrome CDP 管道渲染与封装脚本**：`scripts/render_video.mjs`，驱动本机无头 Chrome 按 `30 fps` 调用 `window.__seekTo(tSec)` 截帧直传 `ffmpeg`，合成输出 `output/ep01_final.mp4`。

---

## 二、技术架构与防踩坑设计

```mermaid
flowchart LR
    S0["plan/story_bible.md & ep01_script.md"] --> T["story/ep01_timeline.json<br/>统一单一时间源"]
    I["assets/images/<br/>AI 生成 2007 照片与桌宠素材"] --> S["studio/ XP 桌面模拟器<br/>暴露 window.__seekTo(tSec)"]
    T --> S
    T --> A["scripts/build_audio.py<br/>按事件毫秒时间戳合成 WAV"]
    S --> R["scripts/render_video.mjs<br/>Chrome CDP 30fps 截帧管道"]
    R --> F["ffmpeg 封装编码"]
    A --> F
    F --> O["output/ep01_final.mp4<br/>960×720 / 30fps / H.264+AAC"]
```

### 关键架构决策
1. **确定性虚拟时钟代替实时录屏**：所有视觉状态（鼠标移动、拼音选词、小满瞳孔朝向鼠标坐标的实时旋转、Word `Ctrl+A` 蓝底现形、鼠标拖拽劫持弹回、BSOD 百分比跳动、2D 推拉镜头）全部由纯函数 `window.__seekTo(tSec)` 决定，零掉帧且每次渲染 100% 可复现。
2. **管道流直传 `ffmpeg`**：`render_video.mjs` 通过 `/Applications/Google Chrome.app` 启动无头实例并连接原生 CDP WebSocket，逐帧截取 `960×720` JPEG 直接喂入 `ffmpeg -f image2pipe`，避免写入磁盘数千张临时图片。
3. **单一时间轴驱动高动态声景**：`build_audio.py` 读取同一份 `ep01_timeline.json` 合成键鼠敲击、OO `滴滴`、回收站展开声、简短复古画内旋律、暗黑低频嗡鸣、XP 临界错误“咚”声与 `5.2kHz` 高频耳鸣；日常段平均响度控制在 `-27` 至 `-34 dB`，高潮峰值冲至 `-4` 至 `-1 dB`，并在蓝屏 `99%` 瞬间零尾音硬切为 4 秒绝对死寂。
4. **字体与 macOS 环境适配**：CSS 声明 `"SimSun", "Songti SC", "STSong", serif` 并关闭抗锯齿（`-webkit-font-smoothing: none`），如后续补充 `simsun.ttc` 可直接通过 `@font-face` 加载。

---

## 三、项目目录规划

| 目录 / 文件路径 | 职责说明 |
| :--- | :--- |
| `原创_2007二手电脑怪谈/story/ep01_timeline.json` | 对应 `ep01_script.md` 六幕的精确演播时间轴 |
| `原创_2007二手电脑怪谈/assets/images/bg_summer_xp.png` | 2007 XP 浅蓝夏日云海/草地桌面壁纸（4:3） |
| `原创_2007二手电脑怪谈/assets/images/admission_letter.png` | 2007 年北江大学林舒录取通知书扫描件（3:4） |
| `原创_2007二手电脑怪谈/assets/images/owner02_webcam.png` | 2005 年 30 万像素 USB 摄像头抓拍前任机主宿舍照（玻璃暗处藏异常反光，4:3） |
| `原创_2007二手电脑怪谈/assets/images/mascot_sleep.png` | 像素桌宠“小满”闭眼蜷缩打呼噜透明/抠底图（或纯 SVG/Canvas 像素绘制） |
| `原创_2007二手电脑怪谈/assets/images/mascot_stare.png` | 像素桌宠“小满”双目圆睁直视状态（眼珠独立 DOM 层随鼠标追踪） |
| `原创_2007二手电脑怪谈/assets/audio/ep01_audio.wav` | Python 离线合成 `44.1kHz` 立体声音轨 |
| `原创_2007二手电脑怪谈/studio/index.html` | `960×720` 舞台与可隐藏导播预览栏 |
| `原创_2007二手电脑怪谈/studio/xp.css` | XP Luna 蓝主题、OO2008、校内网、Word 2003、回收站与 BSOD 样式 |
| `原创_2007二手电脑怪谈/studio/engine.js` | 虚拟时钟 `window.__seekTo(t)`、2D 镜头、鼠标劫持、小满瞳孔追踪与拼音输入法引擎 |
| `原创_2007二手电脑怪谈/studio/apps.js` | OO2008、IE6 校内网、回收站、千千聆听与托盘录音标志、Word 白字 `Ctrl+A` 现形、记事本与 BSOD |
| `原创_2007二手电脑怪谈/scripts/validate_timeline.py` | JSON 时间轴结构、单调性与资源引用校验脚本 |
| `原创_2007二手电脑怪谈/scripts/build_audio.py` | JSON 驱动离线高动态声景合成脚本 |
| `原创_2007二手电脑怪谈/scripts/render_video.mjs` | 本地静态服务、Chrome CDP 逐帧截屏管道与 `ffmpeg` 封装脚本 |
| `原创_2007二手电脑怪谈/output/ep01_final.mp4` | 最终 `960×720`、`30 fps` MP4 成片 |
| `原创_2007二手电脑怪谈/output/ep01_qa_sheet.jpg` | 4×3 验收关键帧拼图 |

---

## 四、五个可独立验证的纵向功能切片

### 切片 1：将六幕分镜转为精确 JSON 演播时间轴
- 严格依据 [ep01_script.md](ep01_script.md) 编排 `story/ep01_timeline.json`（覆盖 `0.0s` 至 `245.0s` 全部六幕：0–4s 蓝屏冷开场 → 读《卖机叮嘱.txt》与 OO 吐槽 → 登实名制校内网与开录取通知书导致小满停呼噜 → 回收站发现 `23:31` 未来文件、小满睁眼盯鼠标、误点“还原”与开音乐触发托盘录音 → 打开 2005 摄像头照与 Word `Ctrl+A` 扫出白字反规则 → `23:30` 鼠标劫持、记事本模仿口癖打字、小满叫出真名 `林舒` 与定制中文 BSOD `99%` 硬切死寂）。
- 编写并运行 `scripts/validate_timeline.py`，确保 JSON 合法、时间单调、所有事件与资源引用无误。

### 切片 2：生成本集专属 2007 视觉素材
- 调用内置 `image-generator` 生成 `bg_summer_xp.png`、`admission_letter.png`、`owner02_webcam.png`（桌宠“小满”可选高精像素 SVG/Canvas 绘制以确保眼珠独立追踪无锯齿，或配合生图抠底）。
- 核查每张图片尺寸比例、年代质感（30 万像素 USB 摄像头噪点与发灰暗光、2007 纸质扫描红章感）且无穿帮现代元素。

### 切片 3：构建 `960×720` XP 桌面模拟器与核心恐怖机制
- 构建 `studio/` 原生 HTML/CSS/JS 应用，重点实现本 IP 独有的五大视觉机制：
  1. **桌面助手“小满”**：闭眼打呼噜冒 `Zzz` → 停呼噜 → 双眼圆睁且瞳孔随虚拟鼠标坐标实时转动 + 弹出明黄色 XP 气泡；
  2. **2007 实名制校内网 + 录取通知书查看器**：自然完成真名 `林舒` 泄露暗线；
  3. **回收站未来文件 + 还原动作 + 托盘红点录音提示**：可视化呈现主角亲手踩中全部陷阱；
  4. **Word 2003 白纸白字 `Ctrl+A` 一键蓝底现形**：按下 `Ctrl+A` 瞬间整页爆出前任机主周砚的反转警告；
  5. **鼠标劫持弹回 + 记事本自主打字 + 自定义中文 XP BSOD 蓝屏**（进度跳动至 `99%` 硬切黑屏）。
- 用无头 Chrome 冒烟抓取 6 个关键时间点截图，确认零 JS 报错、无排版溢界与破图。

### 切片 4：JSON 驱动离线高动态声景合成
- 编写并运行 `scripts/build_audio.py` 生成 `assets/audio/ep01_audio.wav`（仅依赖 Python 标准库），实现冷开场 0–4s 嗡鸣蜂鸣硬切、日常干脆键鼠与 OO `滴滴`、小满提示音、回收站纸张还原音、简短千千聆听复古画内旋律、暗黑低频嗡鸣、4 声 XP 临界错误音、`5.2kHz` 蓝屏穿透性耳鸣及结尾 4 秒零尾音硬切死寂。
- 通过 `ffprobe` 与 `ffmpeg volumedetect` 验证音轨时长与动态响度指标。

### 切片 5：Chrome CDP 管道渲染、MP4 封装与端到端验收
- 编写并运行 `scripts/render_video.mjs` 导出 `output/ep01_final.mp4`（`960×720`、`30 fps`、`h264` + `aac`）。
- 逐项执行 [verify.md](verify.md) 中的 `ffprobe` 流检查、`volumedetect` 响度检查与 `output/ep01_qa_sheet.jpg` 12 帧拼图校验，更新 [progress.md](progress.md) 并交付成片。
