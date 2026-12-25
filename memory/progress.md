# 任务进度清单

## 第 01 集《650 块的联想旧主机》（已交付）
- [x] 切片 1–5 全部完成并通过全量验收，已交付 `output/ep01_final.mp4` 与 `output/ep01_qa_sheet.jpg`（提交 `6c4ddc2` / `19bebc3`）

## 第 02 集《Word 里的第二个光标》（已交付）
- [x] 切片 1–6 全部完成并通过全量验收（12/12 冒烟复检 + 12/12 最终拼图复核 + WAV/MP4 响度与流规格通过），已交付 `output/ep02_final.mp4` 与 `output/ep02_qa_sheet.jpg`

## 第 03 集《30 万像素摄像头相册》（已交付）
- [x] 切片 1：编写 `千禧年/261210/plan/ep03_script.md` 六幕分镜剧本并更新 `memory/` 计划与验收文档
- [x] 切片 2：生成并后处理 4 张 30 万像素摄像头抓拍素材（`owner01_chenhao_cam.png`、`owner03_liumei_cam.png`、`owner04_sunlei_cam.png`、`owner05_linshu_empty_chair.png`）
- [x] 切片 3：向后兼容扩展 `studio/`（`ep03` 桌面、断网红叉/新硬件气泡、我的电脑、CMD、隐藏卷资源管理器与缩略图相册、设备管理器、快门闪光与逐行扫描显影）
- [x] 切片 4：编写 `story/ep03_timeline.json`（198 条事件、`245.0s` / `7350` 帧）并扩展 `scripts/validate_timeline.py` 通过第 01/02/03 集校验
- [x] 切片 5：扩展 `scripts/build_audio.py` 生成并校验 `assets/audio/ep03_audio.wav`；运行 `smoke_test_studio.mjs` 完成第 01/02/03 集零报错回归与两轮视觉复检（13/13 PASS）
- [x] 切片 6：通用化 `scripts/render_video.mjs` 导出 `output/ep03_final.mp4`（`42.27 MB`）与 `output/ep03_qa_sheet.jpg`（12/12 PASS）、全量验收、更新 `docs/CHANGELOG.md` 并提交推送
