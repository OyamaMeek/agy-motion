# 项目代理、工具链与运行环境记录

## 本机已核实运行环境（2026-12-09）
- **操作系统**：macOS
- **已安装命令行与浏览器工具**：
  - `node`：`/opt/homebrew/bin/node`
  - `npx`：`/opt/homebrew/bin/npx`
  - `python3`：`/usr/bin/python3`
  - `ffmpeg` / `ffprobe`：`/opt/homebrew/bin/ffmpeg`、`/opt/homebrew/bin/ffprobe`
  - `Google Chrome`：`/Applications/Google Chrome.app`（支持 `--headless=new` 与 CDP WebSocket 逐帧截图）
- **可用内置子代理**：
  - `image-generator`：用于生成 2008 CCD 实拍风照片、照相馆一寸证件照与恐怖谷图生图改图、角色桌面壁纸。
  - `research`：用于只读素材核查与长文档整理。

## 已知环境约束
1. 本机未默认安装 Windows 原生点阵宋体 `simsun.ttc`，默认使用 `"SimSun", "Songti SC", "STSong", serif` 并关闭抗锯齿逼近 2008 像素感；如后续补充 `simsun.ttc` 可直接通过 `@font-face` 挂载。
2. 原版 Windows XP 开机和弦、原版 QQ 音效与版权流行歌默认采用程序化合成替代，若后续提供本地 `.wav`/`.mp3` 素材可直接挂接替换。
3. 本套 `plan/` 文档与同级分析文档均采用相对路径，随 `千禧年规则怪谈/` 目录整体迁入新项目后可直接执行。
