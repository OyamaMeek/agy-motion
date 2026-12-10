# 任务进度清单

- [x] 准备阶段：清理旧版 261209 目录残留，初始化 `原创_2007二手电脑怪谈/` 目录与 `memory/` 持久记录
- [x] 切片 1：编写 `原创_2007二手电脑怪谈/story/ep01_timeline.json` 与 `scripts/validate_timeline.py` 并通过结构与单调性校验
- [x] 切片 2：生成 `bg_summer_xp.png`、`admission_letter.png`、`owner02_webcam.png`、`mascot_sleep.png`、`mascot_stare.png` 并核验尺寸与年代质感
- [x] 切片 3：构建 `studio/index.html`、`xp.css`、`apps.js`、`engine.js` 并在无头 Chrome 冒烟验证 9 个关键时间点（两轮视觉质检 9/9 全部通过）
- [x] 切片 4：编写并运行 `scripts/build_audio.py`，验证 `assets/audio/ep01_audio.wav` 时长与动态响度指标（`44100 Hz` 立体声 `245.000s`，`mean_volume = -25.8 dB`，`max_volume = -1.2 dB`，末尾 4 秒 `-91.0 dB`）
- [x] 切片 5：编写并运行 `scripts/render_video.mjs` 导出 `output/ep01_final.mp4` 与 `output/ep01_qa_sheet.jpg` 并完成端到端验收（12/12 抽帧全部通过）
- [x] 文档与提交：更新 `千禧年/261210/plan/progress.md`、`docs/CHANGELOG.md` 并执行 Git 提交与推送
