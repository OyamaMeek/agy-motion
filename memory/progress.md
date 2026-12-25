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
- [x] 切片 1–6 全部完成并通过全量验收，已交付 `output/ep05_final.mp4` 与 `output/ep05_qa_sheet.jpg`（提交 `d3c3420` / `a9aa2b5`）

## 第 06 集《23:30 不拔电源》（全季大结局 · 已交付）
- [x] 切片 1：编写 `千禧年/261210/plan/ep06_script.md` 六幕分镜剧本并更新 `memory/` 计划与验收文档
- [x] 切片 2：生成并后处理 2007 廉价手机实拍大学城单间旧白色台式机配图 `assets/images/ep06_resale_pc_photo.png` 并通过只读像素级核验（5/5 PASS）
- [x] 切片 3：向后兼容扩展 `studio/`（`ep06_pre`/`ep06_clean` 桌面、XP 开始菜单与三按钮关机弹窗、XP 关机/BIOS/开机启动层、`bsod_purge` 0%–100% 清除蓝屏与母亲口吻求饶气泡、小满彻底消失、`我的电脑` Z 盘消失、校内网昨夜二手转让帖详情页）
- [x] 切片 4：编写 `story/ep06_timeline.json`（175 条单调事件、`0.0s–245.0s` / `7350` 帧）并扩展 `scripts/validate_timeline.py` 通过第 01–06 集全季校验
- [x] 切片 5：扩展 `scripts/build_audio.py` 生成并校验 `assets/audio/ep06_audio.wav`（`-25.0 dB` 均值、`-1.2 dB` 峰值、末尾 4 秒 `-91.0 dB`）；运行 `smoke_test_studio.mjs` 完成第 01–06 集零报错回归与第 06 集 9 帧只读视觉复核 9/9 全部 PASS
- [x] 切片 6：运行 `scripts/render_video.mjs --episode ep06` 导出 `output/ep06_final.mp4`（`26.06 MB`）与 `output/ep06_qa_sheet.jpg`（12/12 全部 PASS），完成全季 6 集收官验收与 `docs/CHANGELOG.md` 更新（主交付提交 `48ed4d6`）
