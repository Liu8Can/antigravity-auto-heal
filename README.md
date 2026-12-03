<div align="center">

# Antigravity Auto-Heal

**Google Antigravity 零依赖、无感自愈汉化体系**

官方每 3~5 天静默更新一次，汉化总失效？装一次它，以后每次启动 **50 毫秒自动自愈**，再也不用找包覆盖。

<p>
  <img src="https://img.shields.io/badge/Platform-Windows-0078D6?style=flat-square&logo=windows&logoColor=white" alt="Platform: Windows" />
  <img src="https://img.shields.io/badge/Node.js-%3E%3D18-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js >= 18" />
  <img src="https://img.shields.io/badge/Dependencies-Zero-brightgreen?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/Rebuild-~50ms-blue?style=flat-square" alt="Rebuild ~50ms" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" alt="License: MIT" /></a>
</p>

<p>
  <a href="#快速开始">快速开始</a> ·
  <a href="#为什么选它">为什么选它</a> ·
  <a href="#工作原理">工作原理</a> ·
  <a href="#常用命令">常用命令</a> ·
  <a href="#常见问题">常见问题</a> ·
  <a href="#复用到其他-electron-软件">跨软件复用</a>
</p>

> **42 秒演示视频**：[查看 `docs/intro.mp4`](docs/intro.mp4)（基于 Remotion 制作，源码在 [`video/`](video/)）

</div>

---

## 为什么选它

| 对比项 | 传统网盘手动替换 `app.asar` | Antigravity Auto-Heal |
| :--- | :--- | :--- |
| **官方更新后** | 汉化直接失效，必须等作者发新包 | 下次启动 **~50ms 自动从新版原包自愈** |
| **安全性** | 旧包强行覆盖新版本易导致白屏/缺功能 | **纯净母本 + 进程内语法门禁**，出错自动熔断不改动主程序 |
| **依赖安装** | 往往需要配置环境、装 npm 包或联网下载解包器 | **零第三方依赖**，内置纯 Node.js 内存 ASAR 重打包器 |
| **代理适配** | 写死端口号，换代理软件就连不上 | 自动读取 Windows 系统代理真实端口，无代理则纯净直连 |
| **卸载还原** | 忘记备份就得重装整个软件 | 一条命令 `node tool/auto-heal.js --restore` 无损恢复英文原版 |

---

## 快速开始

> [!NOTE]
> **仅需一项前置环境**：[Node.js 18+](https://nodejs.org/)（无需运行 `npm install`，零第三方包；Python 3.8+ 仅用于可选的后台词条采掘）。

### 方式一：交给你的 AI 自动部署（最省心）

如果你正在使用 **Antigravity / Cursor / Claude Code** 等 AI 助手，直接把下面这段话发给它即可：

```text
请帮我部署这个 Antigravity 自动自愈汉化项目：
https://github.com/Liu8Can/antigravity-auto-heal

请按以下步骤自动完成：
1. 把仓库 git clone 到我电脑上一个固定目录（不要放临时文件夹）。
2. 运行 `node tool/setup.js` 检查环境、完成首次汉化，并在桌面和开始菜单创建原生图标快捷方式。
3. 运行 `node tool/auto-heal.js --status` 告诉我当前状态，以及如果软件正在运行应如何重启生效。
```

### 方式二：纯手动 3 步搞定

1. **获取代码**：点击右上角 **`Code` → `Download ZIP`** 解压到固定目录，或执行：
   ```bash
   git clone https://github.com/Liu8Can/antigravity-auto-heal.git
   ```
2. **双击配置**：双击根目录下的 **`一键安装与配置.bat`**。向导会自动：
   - 检查 Node.js 版本并自动探测本机 Antigravity 安装目录；
   - 备份官方原版 `app.asar.bak`，在内存中完成汉化注入与语法校验；
   - 在**桌面**和**开始菜单**创建带原生图标、无黑框闪烁的 **`Antigravity (自动汉化)`** 快捷方式。
3. **日常启动**：以后直接双击桌面的 **`Antigravity (自动汉化)`** 图标即可。

---

## 核心特性

- **四重安全防线**
  - **纯净母本唯一源**：永远只从官方原版备份 `app.asar.bak` 注入，绝不在已修改的包上二次叠加。
  - **幂等指纹查重**：重复执行不重复注入，避免变量重复声明报错。
  - **内存语法熔断门禁**：写入前对所有修改过的 `.js` 在进程内执行编译检查（等价于 `node --check`），任一失败立即中止，绝不破坏主程序；落盘采用临时文件原子改名。
  - **严格单字兜底**：多词短语必须整句命中词典，未收录则保持英文原样，杜绝半中半英机翻乱码。
- **内置词库 + 外部增量词库解耦**
  - 人工校对词库位于 [`tool/runtime/engine.js`](tool/runtime/engine.js)，执行 `git pull` 获取最新词典后，下次启动会自动比对版本戳（`toolHash`）并重建。
  - 外部增量词库位于 `%APPDATA%\Antigravity\i18n\custom_dict.json`，存放在用户数据目录，官方更新不会清空。
- **隐私可控**
  - 在线机翻兜底仅处理界面上的多词英文短语；文件树、路径、PDF 文本、AI 回复正文、代码区与用户输入区严格排除。
  - 如不希望任何界面文本外发，设置环境变量 `ANTIGRAVITY_I18N_NO_MT=1`，或在 `%APPDATA%\Antigravity\i18n\` 下新建名为 `no_mt` 的空文件即可彻底关闭。

---

## 工作原理

```mermaid
flowchart LR
    A["双击「Antigravity (自动汉化)」"] --> B{"比对 app.asar 与版本戳"}
    B -->|"已是最新"| C["直接拉起主程序 (~0.2s)"]
    B -->|"官方更新 / 词库更新"| D["读取纯净母本 app.asar.bak"]
    D --> E["纯内存注入 engine.js + main-hook.js"]
    E --> F{"进程内语法门禁"}
    F -->|"失败"| G["立即熔断，保持原程序不变"]
    F -->|"通过"| H["原子写入 app.asar (~50ms) 并拉起"]
```

---

## 常用命令与目录结构

| 命令 | 作用 |
| :--- | :--- |
| `npm run setup` | 一键检查环境、首次汉化并创建桌面/开始菜单快捷方式 |
| `npm run status` | 查看安装路径、当前汉化状态、版本戳与进程状态（只读） |
| `npm run heal` | 手动触发一次自愈检测与重建（加 `-- --force` 可强制重建） |
| `npm run restore` | 一键从 `app.asar.bak` 无损还原为官方英文原版 |
| `npm run check` | 对仓库内全部核心 JS 脚本执行 `node --check` 语法校验 |

<details>
<summary><b>展开查看完整目录结构</b></summary>

```text
antigravity-auto-heal/
├── 一键安装与配置.bat                # 首次使用入口（环境检查 + 首次汉化 + 创建快捷方式）
├── 启动Antigravity(带自动自愈).bat    # 日常自愈启动器（自动感知系统代理）
├── 一键汉化新版.bat / .ps1           # 高级手动模式：离线生成独立 .asar 文件
├── tool/
│   ├── setup.js                     # 一键安装与快捷方式生成向导
│   ├── auto-heal.js                 # 自愈核心（--status / --force / --restore / --help）
│   ├── builder.js                   # 手动离线构建入口
│   ├── harvester.py                 # 可选后台采掘器（仅写外部 custom_dict.json）
│   ├── lib/
│   │   ├── asar.js                  # 100% 通用、零依赖的内存 ASAR 读写与重打包器
│   │   ├── locate.js                # Windows 安装目录自动探测器
│   │   └── patcher.js               # 注入逻辑 + 语法门禁 + 构建版本戳
│   └── runtime/
│       ├── engine.js                # 渲染进程 DOM 汉化引擎与人工校对词库
│       └── main-hook.js             # 主进程原生菜单/弹窗 Hook 与 IPC 桥接
├── docs/intro.mp4                   # 42 秒介绍视频
└── video/                           # Remotion 视频源码
```
</details>

---

## 常见问题

<details>
<summary><b>如何卸载汉化、恢复官方原版英文？</b></summary>

关闭 Antigravity 后，在仓库目录执行：
```bash
node tool/auto-heal.js --restore
```
不会影响你的任何对话记录、插件与配置。还原后删除桌面快捷方式即可。
</details>

<details>
<summary><b>我开了 Clash / v2ray / Verge 等代理软件，需要手动改端口吗？</b></summary>

不需要。启动器会自动读取 Windows 系统代理注册表中的真实端口；未开启系统代理则直连。  
如果你使用 TUN 模式或想锁定固定端口，右键编辑 `启动Antigravity(带自动自愈).bat`，取消顶部 `CUSTOM_PROXY` 的注释填入端口即可。
</details>

<details>
<summary><b>官方自动更新完成后，为什么弹出来的窗口是英文？</b></summary>

官方更新器安装完新版后会直接拉起一个英文进程。关闭该窗口后，重新双击桌面的 **`Antigravity (自动汉化)`** 即可——启动器会自动清理托盘残留进程并在 50 毫秒内完成新版汉化。
</details>

<details>
<summary><b>Antigravity 装在自定义目录，提示找不到怎么办？</b></summary>

程序会自动依次探测 `ANTIGRAVITY_ASAR` 环境变量、`%LOCALAPPDATA%\Programs\antigravity`、`Program Files` 与 Windows 卸载注册表。如装在非标准路径，设置环境变量 `ANTIGRAVITY_ASAR` 指向你的 `app.asar` 完整路径即可。
</details>

---

## 复用到其他 Electron 软件

底层模块（[`tool/lib/asar.js`](tool/lib/asar.js) 零依赖 ASAR 重打包器、母本自愈环、构建版本戳与语法熔断门禁）与具体软件完全解耦，可直接复用到 **Cursor、Claude Desktop、Postman、Notion、Slack** 等绝大多数 Electron 应用。

将下面这段提示词发给你的 AI，即可快速完成迁移适配：

```text
请参考这个仓库的自愈汉化架构：
https://github.com/Liu8Can/antigravity-auto-heal

帮我把它适配到【填写目标软件名，如 Claude Desktop】：
1. 直接复用 `tool/lib/asar.js` 及 `tool/lib/patcher.js` 中的母本原则、语法门禁与版本戳机制。
2. 调整 `tool/lib/locate.js` 中的安装路径探测和进程名检测。
3. 检查目标软件 `app.asar` 的 preload 与菜单入口路径，更新 `tool/lib/patcher.js` 的注入点。
4. 调整 `tool/runtime/engine.js` 的安全区排除类名并替换目标软件的术语词典。
```

---

## License

本项目基于 [MIT License](LICENSE) 开源。
