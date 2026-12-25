# 总体设计与纵向功能切片

对应上游计划：[千禧年/261210/plan/plan.md](../千禧年/261210/plan/plan.md)
系列圣经：[千禧年/261210/plan/story_bible.md](../千禧年/261210/plan/story_bible.md)
分镜剧本：[ep01_script.md](../千禧年/261210/plan/ep01_script.md) ｜ [ep02_script.md](../千禧年/261210/plan/ep02_script.md) ｜ [ep03_script.md](../千禧年/261210/plan/ep03_script.md) ｜ [ep04_script.md](../千禧年/261210/plan/ep04_script.md) ｜ [ep05_script.md](../千禧年/261210/plan/ep05_script.md)

## 当前目标项目（第 05 集）
在复用并完全向后兼容 `原创_2007二手电脑怪谈/` 第 01–04 集生产工程的基础上，端到端交付《2007 · 650 块二手电脑与桌面“小满”》**第 05 集《扫雷存档里的 2005 录音》**（总时长 `245.0` 秒，`960×720` / `30 fps` / H.264 + AAC），同时确保第 01、02、03、04 集脚本、时间轴与成片不受破坏。

## 统一时间轴契约（向后兼容 Ep 01–04 + 扩展 Ep 05）
`story/ep05_timeline.json` 为顶层 JSON 数组，每条事件携带单调非递减时间戳 `t`（秒）与 `type`：
- 全局与镜头：`meta`（含 `episode: "ep05"`）、`desktop_profile`、`wallpaper_set`、`clock_set`、`camera`、`bsod_set`、`shutter_flash`、`blackout`、`end`
- 鼠标、托盘与桌面图标：`cursor_move`、`cursor_click`、`cursor_hijack`、`desktop_icon_select`、`desktop_add_icon`、`desktop_rename_icon`、`recycle_icon_state`、`tray_record`、`tray_mute`、`tray_net`、`tray_hw_balloon`
- 桌宠“小满”：`mascot_state`、`mascot_bubble`
- 窗口管理与弹窗：`win_open`、`win_focus`、`win_minimize`、`win_minimize_all`、`win_close`、`win_rename`、`recovery_dialog`、`word_save_dialog`、`error_popup`
- 应用交互：
  - 既有（Ep 01–04）：`notepad_scroll`、`notepad_autotype`、`oo_msg`、`ime_type`、`ie_address_type`、`ie_navigate`、`tieba_set`、`oo_video_set`、`oo_typing_set`、`recycle_set_files`、`recycle_select`、`recycle_context`、`recycle_restore`、`ttplayer_state`、`word_select_all`、`word_doc_init`、`word_human_type`、`word_caret1_move`、`word_human_replace`、`word_ghost_cursor`、`word_ghost_edit`、`word_ghost_append`、`cmd_exec`、`explorer_set`、`devmgr_set`、`img_reveal`、`audio_cue`
  - Ep 05 新增：
    - `minesweeper_set`：驱动经典 Windows XP《扫雷》（菜单展开、9×9 立体雷区、数码管计数、经典《扫雷英雄榜》弹窗及三档秒数 `05` / `06` / `14` + `2330` 密码线索高亮）
    - `winrar_set`：驱动 2007 风格 `WinRAR 3.70`（加密文件列表 `2005_周砚_加密.rar`、选中项、经典“输入密码”弹窗逐位明文输入 `0506142330`、解压进度 `0% → 100%` 及解锁后文件列表）
    - `wav_player_set`：驱动 Windows XP `录音机 (声纹波形检视)` 播放 `2005_0614_最后备份.wav`（确定性 SVG 实时波形与播放头、前半段亮绿 2005 急促键盘波形 → `00:13.0` 红色纵向覆写接缝无缝切换为暗红平滑哼唱波形、实时声纹比对日志、`强制单曲循环 (100% 音量)` 状态锁定）
    - 扩展 `notepad_note`：支持 `notepad_scroll` 平滑滚动与重点段落高亮，用于完整呈现 `2005_实验室完整日记.txt`

## 第 05 集纵向切片
1. 切片 1：编写 `千禧年/261210/plan/ep05_script.md` 六幕分镜剧本，更新 `memory/` 计划、进度与验收文档。
2. 切片 2：调用 `image-generator` 生成 2003 年北江大学 404 计算机机房旧式 CRT 显示器原型测试档案照，并编写 `scripts/generate_ep05_assets.mjs` 后处理压印 `2003-11-04` 数码日期戳与褪色红色档案销毁章，输出 `assets/images/ep05_lab404_photo.png` 并交由只读子代理像素级核验。
3. 切片 3：向后兼容扩展 `studio/apps.js`、`engine.js`、`xp.css`，新增 `desktop_profile: "ep05"`、`minesweeper`（含经典英雄榜弹窗）、`winrar`（含密码输入与解压进度）、`wav_player`（含确定性双段突变波形与实时声纹日志）以及可滚动 `notepad_note`，确保 Ep 01–04 零回归。
4. 切片 4：按 `ep05_script.md` 编排 `story/ep05_timeline.json`（`0.0s–245.0s` / `7350` 帧），扩展 `scripts/validate_timeline.py` 校验第 01–05 集结构、单调性与关键剧情节点。
5. 切片 5：扩展纯 Python 标准库声景合成器 `scripts/build_audio.py`（新增冷开场剪接哼唱暴击、扫雷与 WinRAR 解压交互音、2005 急促键盘录音前段、`00:13.0` 数字磁带覆写撕裂声以及精准复现第 01 集《仲夏夜微风》旋律的共振峰人声哼唱与降调循环畸变），生成 `assets/audio/ep05_audio.wav` 并通过 `ffprobe`/`volumedetect` 验收；扩展 `scripts/smoke_test_studio.mjs` 抓取第 05 集 9 个关键时间点截图并交由只读子代理视觉复核。
6. 切片 6：运行 `scripts/render_video.mjs --episode ep05` 导出 `output/ep05_final.mp4` 并生成 4×3 验收拼图 `output/ep05_qa_sheet.jpg`，完成全量验收、Ep 01–04 回归校验、更新 `docs/CHANGELOG.md` 并执行 Git 提交与推送。
