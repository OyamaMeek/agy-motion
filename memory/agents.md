# 代理、MCP、技术与工具记录

- **执行环境**：macOS，`node`（`/opt/homebrew/bin/node`）、`python3`（`/usr/bin/python3`）、`ffmpeg` / `ffprobe`（`/opt/homebrew/bin/ffmpeg`）、`/Applications/Google Chrome.app`（支持 `--headless=new` 与原生 CDP WebSocket）。
- **内置子代理**：
  - `image-generator`：生成 2007 XP 夏日桌面壁纸、2007 北江大学录取通知书扫描件、2005 年 30 万像素 USB 摄像头前任机主宿舍自拍。
  - `research`：只读核验与批量截图质量抽查（返回纯文本核验结论）。
- **MCP 服务**：`agy-fast_fast`（文件批量检索与原子多文件编辑）。遵照用户要求，全部开发任务在当前代理本地完成，不外包给 GPT / Codex。
- **关键约束**：
  - 本机无 Windows 原生点阵宋体 `simsun.ttc`，正文采用 `"SimSun", "Songti SC", "STSong", serif` 并保留抗锯齿以避免细横笔画断裂，小字号 UI 采用清晰无衬线黑体回退。
  - 所有临时目录与 Chrome `--user-data-dir` 统一置于项目内 `原创_2007二手电脑怪谈/.tmp/`（已加入 `.gitignore`），不读写 `/tmp`。
