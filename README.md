# Antigravity Auto-Heal (反重力无感自愈汉化体系)

> **告别“官方一更新，汉化就失效，到处找包手动覆盖”**。  
> 专为 Google Antigravity（Windows）设计的**零第三方依赖、开机 50 毫秒无感自愈、语法熔断零事故、可一键还原**的自动化汉化工具。

🎬 **42 秒看懂本项目**：[docs/intro.mp4](docs/intro.mp4)（视频源码在 [`video/`](video/)，基于 Remotion，可自行修改重渲染）

---

## 🚀 小白 30 秒上手（二选一）

**前置要求**：电脑已安装 **Google Antigravity** 和 **[Node.js (18 及以上版本)](https://nodejs.org/)**（无需 `npm install`，零第三方依赖；Python 3.8+ 为可选项，仅后台采掘使用）。

### 方式 A：直接交给你的 AI 自动部署（最省心，推荐）
如果你正在使用 **Antigravity / Cursor / Claude Code** 等 AI 助手，什么都不用自己点，直接复制下面这段话发给 AI：

```text
请帮我部署这个 Antigravity 自动自愈汉化项目：
https://github.com/Liu8Can/antigravity-auto-heal

请按以下步骤自动完成：
1. 把仓库 git clone 到我电脑上一个固定目录（不要放临时文件夹）。
2. 运行 `node tool/setup.js` 自动检查环境、完成首次汉化，并在桌面和开始菜单创建原生图标快捷方式。
3. 运行 `node tool/auto-heal.js --status` 告诉我当前状态、以及如果软件正在运行需要怎么重启生效。
```

### 方式 B：手动 3 步搞定（纯鼠标操作）
1. **下载代码**：点击页面右上角绿色 **`Code` -> `Download ZIP`** 并解压到一个固定文件夹（或执行 `git clone https://github.com/Liu8Can/antigravity-auto-heal.git`）。
2. **双击配置**：双击根目录下的 **`一键安装与配置.bat`**。它会自动：
   - 检查 Node.js 环境并自动定位本机 Antigravity 安装位置；
   - 备份官方原版 `app.asar.bak`，在内存中完成汉化注入与语法校验；
   - 在**桌面**和**开始菜单**生成带 Antigravity 原生图标、无黑框闪烁的 **`Antigravity (自动汉化)`** 快捷方式。
3. **日常使用**：以后直接双击桌面的 **`Antigravity (自动汉化)`** 启动即可。官方静默升级后，下次启动会在约 50 毫秒内自动恢复汉化。

---

## ❓ 常见问题 (FAQ)

<details>
<summary><b>1. 想卸载汉化、恢复官方原版英文怎么办？</b></summary>

在项目目录打开终端执行一条命令即可无损还原（不会影响你的聊天记录和配置）：
```bash
node tool/auto-heal.js --restore
```
也可以直接运行 `npm run restore`。还原后删掉桌面的 `Antigravity (自动汉化)` 快捷方式即可。
</details>

<details>
<summary><b>2. 我平时开着代理软件（Clash / v2ray / Verge 等），需要改端口吗？</b></summary>

**一般不需要。** 启动器会自动读取 Windows 系统代理设置并提取当前真实端口；未开启系统代理时则保持纯净直连。  
如果你使用的是 TUN 模式或想手动固定某个端口，右键编辑 `启动Antigravity(带自动自愈).bat`，取消第 12 行 `CUSTOM_PROXY` 的注释并填入端口即可。
</details>

<details>
<summary><b>3. 官方更新完重启后，怎么看到还是英文？</b></summary>

官方安装器更新完成后会自动强行拉起一个英文进程。你只需关闭 Antigravity，然后通过桌面的 **`Antigravity (自动汉化)`** 快捷方式重新启动即可（启动器会自动清理系统托盘里残留的后台进程，并立刻完成新版汉化注入）。  
随时可以运行 `node tool/auto-heal.js --status` 查看当前状态。
</details>

<details>
<summary><b>4. 词库在哪里？不希望任何界面文本外发机翻怎么关？</b></summary>

- **内置词典**（`tool/runtime/engine.js`）为人工校对词条，随本仓库更新，采掘器不会改写它。以后想获取最新词典，只需在仓库目录执行 `git pull`，下次启动会自动检测版本戳并重建。
- **外部增量词库**位于 `%APPDATA%\Antigravity\i18n\custom_dict.json`，放在用户数据目录而非软件安装目录，官方更新不会清空它。
- 在线机翻兜底只处理界面上的**多词英文短语**，文件树、路径面包屑、PDF 文本、AI 回复正文、对话标题与项目名一律不采集、不翻译。
- 如需**彻底关闭在线机翻外发**，设置环境变量 `ANTIGRAVITY_I18N_NO_MT=1`，或在 `%APPDATA%\Antigravity\i18n\` 下新建一个名为 `no_mt` 的空文件即可。
</details>

<details>
<summary><b>5. Antigravity 装在自定义目录，脚本找不到怎么办？</b></summary>

默认会自动探测 `%LOCALAPPDATA%\Programs\antigravity`、`Program Files` 以及 Windows 卸载注册表。如果仍未找到，设置环境变量 `ANTIGRAVITY_ASAR` 指向你的 `app.asar` 完整路径即可。
</details>

---

## 💡 为什么需要这套架构？

传统 Electron 汉化方案是**“作者手工解包 -> 改代码 -> 重新打包上传网盘 -> 用户每次更新都手动覆盖”**，面对 Antigravity 每 3~5 天一次的静默更新几乎不可维护。

本项目的破局思路是**三位一体自动化闭环**：
1. **运行时解耦**：不改写混淆后的前端业务代码，通过 `preload.js` 在渲染进程使用微任务批量 `MutationObserver` 替换 DOM，主进程 Hook 原生菜单（`Menu`）与系统弹窗（`dialog`）。
2. **零依赖内存自愈**：内置纯 Node.js 的 ASAR 读取与内存重打包器（`tool/lib/asar.js`），不依赖 `npx` 和联网，50 毫秒完成注入与校验。
3. **四重安全防线**：
   - **纯净母本原则**：永远只从官方原版备份 `app.asar.bak` 注入，绝不在已修改的包上“叠罗汉”二次追加。
   - **幂等性指纹查重**：重复执行绝不重复注入。
   - **内存语法熔断门禁**：写入磁盘前对所有修改过的 `.js` 文件做进程内编译检查（等价于 `node --check`），任何报错立即熔断，绝不写坏主程序；写入采用临时文件原子改名。
   - **单字兜底收敛防线**：多词短语必须整句命中，避免出现半中半英夹杂的机翻乱码。

```mermaid
flowchart TD
    A["双击「Antigravity (自动汉化)」"] --> B{"检测 app.asar 与构建版本戳"}
    B -->|"已是最新汉化"| C["直接拉起主程序 (~0.2s)"]
    B -->|"官方已更新 / 词典已升级"| D["同步或读取纯净母本 app.asar.bak"]
    D --> E["纯内存幂等注入 engine.js + main-hook.js"]
    E --> F{"进程内语法门禁校验"}
    F -->|"校验失败"| G["🚨 立即熔断，不改动主程序"]
    F -->|"100% 通过"| H["原子写入 app.asar (~50ms) 并拉起主程序"]
```

---

## 📁 目录结构与常用命令

```text
antigravity-auto-heal/
├── 一键安装与配置.bat                # 👈 小白首次使用双击这里（自动检查环境+汉化+建快捷方式）
├── 启动Antigravity(带自动自愈).bat    # 日常自愈启动器（快捷方式实际调用它，自动感知系统代理）
├── 一键汉化新版.bat / .ps1           # 高级手动模式：离线生成独立的已汉化 .asar 文件
├── tool/
│   ├── setup.js                     # 一键安装与快捷方式生成向导
│   ├── auto-heal.js                 # 无感静默自愈核心（支持 --status / --force / --restore）
│   ├── builder.js                   # 手动离线构建入口
│   ├── harvester.py                 # 后台采掘器（只写外部 custom_dict.json，绝不改动源码）
│   ├── lib/
│   │   ├── asar.js                  # 100% 通用、零依赖的 ASAR 读取与内存重打包器
│   │   ├── locate.js                # Windows 安装目录自动探测器
│   │   └── patcher.js               # 注入 + 语法门禁 + 构建版本戳（自愈与构建共用）
│   └── runtime/
│       ├── engine.js                # 渲染进程 DOM 汉化引擎 + 人工校对词库
│       └── main-hook.js             # 主进程原生菜单与弹窗 Hook + 在线机翻 IPC 桥接
├── docs/intro.mp4                   # 42 秒项目介绍视频
└── video/                           # Remotion 视频源码
```

常用命令行速查：
```bash
npm run setup     # 一键安装配置与创建快捷方式
npm run status    # 查看当前安装路径、汉化状态与版本戳
npm run heal      # 手动触发一次自愈检查
npm run restore   # 一键还原官方原版英文界面
npm run check     # 对仓库内所有 JS 脚本执行语法检查
```

---

## 🌐 高度可复用：迁移到其他 Electron 软件

本项目底层核心模块（尤其是 [`tool/lib/asar.js`](tool/lib/asar.js) 零依赖 ASAR 引擎、构建版本戳、语法门禁与原子写入机制）与具体软件完全解耦，适用于市面上绝大多数 Electron 桌面应用（如 **Cursor**、**Claude Desktop**、**Postman**、**Notion**、**Slack** 等）。

如果你想把这套自愈汉化架构迁移到另一款 Electron 软件，**直接把下面这段话发给你的 AI 即可**：

```text
请参考这个仓库的自愈汉化架构：
https://github.com/Liu8Can/antigravity-auto-heal

帮我把它适配到【这里填目标软件名称，例如 Claude Desktop】：
1. 直接复用 `tool/lib/asar.js`（零依赖纯内存 ASAR 重打包）以及 `patcher.js` 中的母本原则、语法门禁和版本戳机制。
2. 修改 `tool/lib/locate.js` 中的默认安装路径与进程名检测逻辑。
3. 检查目标软件 `app.asar` 中的 `preload` 和主进程菜单入口路径，调整 `tool/lib/patcher.js` 的注入点。
4. 调整 `tool/runtime/engine.js` 中的安全区黑名单（保护代码编辑器与用户输入区）并替换专属术语词典。
```

---

## 📄 授权协议

本项目采用 [MIT License](LICENSE) 开源协议。
