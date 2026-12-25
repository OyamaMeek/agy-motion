# 总体设计与纵向功能切片

对应上游计划：[千禧年/261210/plan/plan.md](../千禧年/261210/plan/plan.md)
系列圣经：[千禧年/261210/plan/story_bible.md](../千禧年/261210/plan/story_bible.md)
分镜剧本：[ep01_script.md](../千禧年/261210/plan/ep01_script.md) ｜ [ep02_script.md](../千禧年/261210/plan/ep02_script.md) ｜ [ep03_script.md](../千禧年/261210/plan/ep03_script.md) ｜ [ep04_script.md](../千禧年/261210/plan/ep04_script.md) ｜ [ep05_script.md](../千禧年/261210/plan/ep05_script.md) ｜ [ep06_script.md](../千禧年/261210/plan/ep06_script.md)

## 当前目标项目（第 06 集大结局与全季收官）
在复用并完全向后兼容 `原创_2007二手电脑怪谈/` 第 01–05 集生产工程的基础上，端到端交付《2007 · 650 块二手电脑与桌面“小满”》**第 06 集大结局《23:30 不拔电源》**（总时长 `245.0` 秒，`960×720` / `30 fps` / H.264 + AAC），同时验证第 01–06 集全部时间轴、模拟器冒烟测试与成片输出零回归。

## 统一时间轴契约（向后兼容 Ep 01–05 + 扩展 Ep 06）
`story/ep06_timeline.json` 为顶层 JSON 数组，每条事件携带单调非递减时间戳 `t`（秒）与 `type`：
- 全局与镜头：`meta`（含 `episode: "ep06"`）、`desktop_profile`（新增 `ep06_pre` 与 `ep06_clean`）、`wallpaper_set`、`clock_set`、`camera`、`bsod_set`、`shutter_flash`、`blackout`、`end`
- 鼠标、托盘与桌面图标：`cursor_move`、`cursor_click`、`cursor_hijack`、`desktop_icon_select`、`desktop_add_icon`、`desktop_rename_icon`、`recycle_icon_state`、`tray_record`、`tray_mute`、`tray_net`、`tray_hw_balloon`
- 桌宠“小满”：`mascot_state`（新增 `state: "gone"` 同步隐藏桌宠与托盘小猫图标）、`mascot_bubble`
- 窗口管理与弹窗：`win_open`、`win_focus`、`win_minimize`、`win_minimize_all`、`win_close`、`win_rename`、`recovery_dialog`、`word_save_dialog`、`error_popup`
- 应用交互：
  - 既有（Ep 01–05）：`notepad_scroll`、`notepad_autotype`、`oo_msg`、`ime_type`、`ie_address_type`、`ie_navigate`、`tieba_set`、`oo_video_set`、`oo_typing_set`、`recycle_set_files`、`recycle_select`、`recycle_context`、`recycle_restore`、`ttplayer_state`、`word_select_all`、`word_doc_init`、`word_human_type`、`word_caret1_move`、`word_human_replace`、`word_ghost_cursor`、`word_ghost_edit`、`word_ghost_append`、`cmd_exec`、`explorer_set`、`devmgr_set`、`img_reveal`、`minesweeper_set`、`winrar_set`、`wav_player_set`、`audio_cue`
  - Ep 06 新增：
    - `start_menu_set`：驱动经典 Windows XP 双栏开始菜单（弹出、`关闭计算机(U)` 高亮与按下态）
    - `shutdown_dialog_set`：驱动经典 XP 桌面淡化与三按钮“关闭计算机”弹窗（`待机` / `关闭` / `重新启动`）
    - `xp_boot_set`：驱动 XP 正在关机深蓝过渡屏、黑底 BIOS `Z:\ NOT FOUND` 自检屏与经典黑底 XP 蓝块滚动开机画面
    - `bsod_purge_set`：驱动第 06 集专用 `Z_KERNEL_PURGE_ACTIVE` 清除蓝屏（确定性 `0% → 100%` 进度条与 `99%` 卡顿、双色动态滚动威胁/内核日志、小满像素撕裂褪色与母亲口吻求饶气泡）
    - `my_computer_set`：控制重启后 `我的电脑` 中隐藏分区 `Z:\` 彻底消失
    - `xiaonei_set`：扩展校内网视图支持 `home_ep06` 新预约红点提醒与 `resale_post` 昨夜二手转让帖详情页（真名 `林舒`、`650 元自提`、2007 手机实拍旧机配图与自动刷新楼主回复）

## 第 06 集纵向切片
1. 切片 1：编写 `千禧年/261210/plan/ep06_script.md` 六幕分镜剧本，更新 `memory/` 计划、进度与验收文档。
2. 切片 2：调用 `image-generator` 生成 2007 年廉价手机实拍大学城单间旧白色联想台式机底图，并编写 `scripts/generate_ep06_assets.mjs` 后处理压印 `2007 08 23` 数码日期戳，输出 `assets/images/ep06_resale_pc_photo.png` 并交由只读子代理像素级核验。
3. 切片 3：向后兼容扩展 `studio/index.html`、`apps.js`、`engine.js`、`xp.css`，新增 `ep06_pre`/`ep06_clean` 桌面、XP 开始菜单、XP 关机对话框、XP 关机/BIOS/开机启动层、`bsod_purge` 蓝屏清除与母亲口吻求饶气泡、`mascot_state: "gone"`、`my_computer` 隐藏 `Z:` 盘及校内网二手转让帖视图，确保 Ep 01–05 零回归。
4. 切片 4：按 `ep06_script.md` 编排 `story/ep06_timeline.json`（`0.0s–245.0s` / `7350` 帧），扩展 `scripts/validate_timeline.py` 校验第 01–06 集全季结构、单调性与关键剧情节点。
5. 切片 5：扩展纯 Python 标准库声景合成器 `scripts/build_audio.py`（新增冷开场蓝屏求饶冲击、机械硬盘密集校验声、`100%` 电源继电器重启咔哒与 BIOS 单声蜂鸣、2007 温暖大调开机和弦、点开二手帖低频坠落音与终局高潮耳鸣），生成 `assets/audio/ep06_audio.wav` 并通过 `ffprobe`/`volumedetect` 验收；扩展 `scripts/smoke_test_studio.mjs` 运行第 01–06 集全季冒烟测试并对第 06 集 9 张关键帧进行只读视觉复核。
6. 切片 6：运行 `scripts/render_video.mjs --episode ep06` 导出 `output/ep06_final.mp4` 并生成 4×3 验收拼图 `output/ep06_qa_sheet.jpg`，完成全季 6 集收官验收、更新 `docs/CHANGELOG.md` 与进度记录并执行 Git 提交与推送。
