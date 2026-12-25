# 任务进度清单

## 第 01 集《650 块的联想旧主机》（已交付）
- [x] 切片 1–5 全部完成并通过全量验收，已交付 `output/ep01_final.mp4` 与 `output/ep01_qa_sheet.jpg`（提交 `6c4ddc2` / `19bebc3`）

## 第 02 集《Word 里的第二个光标》（已交付）
- [x] 切片 1–6 全部完成并通过全量验收，已交付 `output/ep02_final.mp4` 与 `output/ep02_qa_sheet.jpg`（提交 `77a7949` / `aa02361`）

## 第 03 集《30 万像素摄像头相册》（已交付）
- [x] 切片 1–6 全部完成并通过全量验收，已交付 `output/ep03_final.mp4` 与 `output/ep03_qa_sheet.jpg`（提交 `c565ae9` / `c14029e`）

## 第 04 集《B209 摊位卖出的第七台机》（已交付）
- [x] 切片 1–6 全部完成并通过全量验收，已交付 `output/ep04_final.mp4` 与 `output/ep04_qa_sheet.jpg`（提交 `8c82f9d` / `f94e668`）

## 第 05 集《扫雷存档里的 2005 录音》（已交付）
- [x] 切片 1：编写 `千禧年/261210/plan/ep05_script.md` 六幕分镜剧本并更新 `memory/` 计划与验收文档
- [x] 切片 2：生成并后处理 2003 年北江大学 404 机房原型测试档案照 `assets/images/ep05_lab404_photo.png` 并通过只读像素级核验
- [x] 切片 3：向后兼容扩展 `studio/`（`ep05` 桌面、经典 XP《扫雷》与扫雷英雄榜、2007 `WinRAR 3.70` 密码解压、XP `录音机` 波形突变与声纹比对日志、可滚动 2005 实验室完整日记）
- [x] 切片 4：编写 `story/ep05_timeline.json`（185 条单调事件、`0.0s–245.0s` / `7350` 帧）并扩展 `scripts/validate_timeline.py` 通过第 01–05 集全量校验
- [x] 切片 5：扩展 `scripts/build_audio.py` 生成并校验 `assets/audio/ep05_audio.wav`（`-24.9 dB` 均值、`-1.2 dB` 峰值、末尾 4 秒 `-91.0 dB`）；运行 `smoke_test_studio.mjs` 完成第 01–05 集零报错回归与只读视觉复核 10/10 全部 PASS
- [x] 切片 6：运行 `scripts/render_video.mjs --episode ep05` 导出 `output/ep05_final.mp4`（`40.39 MB`）与 `output/ep05_qa_sheet.jpg`（12/12 全部 PASS），完成全量验收与 `docs/CHANGELOG.md` 更新
