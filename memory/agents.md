# 代理、MCP、技术与工具记录

- **执行环境**：macOS，`node v26.13.0`、`python3 3.9.6`、`ffmpeg 9.0.2`、`/Applications/Google Chrome.app`（支持 `--headless=new` 与原生 CDP WebSocket）。
- **内置子代理**：
  - `image-generator`：生成 2008 桌面壁纸、CCD 实拍图与蓝底一寸证件照及恐怖谷对照图。
  - `research`：只读核验与批量截图质量抽查（返回纯文本发现）。
- **MCP 服务**：`agy-fast_fast`、`codex-orchestrator_bridge`。
- **关键约束**：
  - 本机无 `simsun.ttc`，CSS 字体回退顺序为 `"SimSun", "Songti SC", "STSong", serif` 并关闭抗锯齿。
  - 所有临时目录与 Chrome `--user-data-dir` 统一置于项目内 `原创_千禧年规则怪谈/.tmp/`（已加入 `.gitignore`），不读写 `/tmp`。
