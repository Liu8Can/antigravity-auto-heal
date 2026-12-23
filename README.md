<div align="center">

<img src="docs/banner.svg" alt="Antigravity Auto-Heal" width="100%" />

<br />

<p>
  <img src="https://img.shields.io/badge/Windows-10%20%2F%2011-0078D6?style=for-the-badge&logo=windows&logoColor=white" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/Node.js-%3E%3D18-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js >= 18" />
  <img src="https://img.shields.io/badge/Dependencies-Zero-10B981?style=for-the-badge" alt="Zero Dependencies" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge" alt="MIT License" /></a>
</p>

<p>
  <strong>官方每 3~5 天静默更新一次，传统汉化装完就失效？</strong><br />
  装一次 <strong>Antigravity Auto-Heal</strong>，以后每次启动在内存中 <strong>50 毫秒自动自愈</strong>，彻底告别找包覆盖。
</p>

<p>
  <a href="#30-秒快速上手"><strong>快速上手</strong></a> &nbsp;·&nbsp;
  <a href="#核心亮点">核心亮点</a> &nbsp;·&nbsp;
  <a href="#为什么取代传统-asar-替换">方案对比</a> &nbsp;·&nbsp;
  <a href="#工作原理">工作原理</a> &nbsp;·&nbsp;
  <a href="#常见问题">常见问题</a> &nbsp;·&nbsp;
  <a href="#复用到其他-electron-软件">跨软件复用</a>
</p>

</div>

---

## 42 秒了解本项目

https://github.com/user-attachments/assets/587b2ae7-0a10-47fa-a973-fde236ca9b1b

---

## 核心亮点

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>⚡ 50ms 零依赖纯内存自愈</h3>
      <p>内置纯 Node.js 编写的 ASAR 读取与内存重打包器（<code>tool/lib/asar.js</code>），无需 <code>npm install</code>、无需联网下载解包工具。官方更新后下次启动 50 毫秒自动恢复中文。</p>
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ 四重安全熔断门禁</h3>
      <p>永远只从官方原版备份 <code>app.asar.bak</code> 注入，落盘前通过 <code>vm.Script</code> 进程内编译校验并采用原子改名。任何异常立刻熔断中止，绝不写坏主程序或丢失数据。</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🧠 精校词库 + 智能兜底</h3>
      <p>内置 3,700+ 条人工精校词典（0ms 离线替换），严格避开代码区、终端、文件路径与 AI 对话正文。新版生词自动缓存至用户目录，也可一键彻底关闭在线机翻。</p>
    </td>
    <td width="50%" valign="top">
      <h3>🖱️ 零配置 · 一键安装与还原</h3>
      <p>自动探测软件安装目录与 Windows 系统代理真实端口，自动生成原生图标、无黑框闪烁的桌面快捷方式；随时可通过一条命令无损还原官方英文原版。</p>
    </td>
  </tr>
</table>

---

## 30 秒快速上手

> [!TIP]
> **电脑只需装好两样东西**：**Google Antigravity** + **[Node.js 18+ (LTS)](https://nodejs.org/)**。  
> 不需要运行 `npm install`，也不强制要求安装 Git 或 Python。

### 方式 A：交给你的 AI 全自动部署（推荐）

如果你正在使用 **Antigravity / Cursor / Claude Code** 等 AI 助手，直接复制下面这段话发给它：

```text
请帮我部署这个 Antigravity 自动自愈汉化项目：
https://github.com/Liu8Can/antigravity-auto-heal

请按以下步骤自动完成：
1. 检查我电脑是否安装了 Node.js (>=18)；如果没有，优先尝试用 winget 安装 OpenJS.NodeJS.LTS，失败则告诉我官网下载链接。
2. 把仓库 git clone 到我电脑上一个固定目录（不要放临时文件夹）。
3. 运行 `node tool/setup.js` 完成首次汉化，并在桌面和开始菜单创建原生图标快捷方式。
4. 运行 `node tool/auto-heal.js --status` 告诉我当前状态以及如何重启生效。
```

### 方式 B：纯鼠标 3 步搞定

1. **下载代码**：点击右上角绿色 **`Code` → `Download ZIP`** 解压到一个固定文件夹（或运行 `git clone https://github.com/Liu8Can/antigravity-auto-heal.git`）。
2. **双击配置**：双击根目录下的 **`一键安装与配置.bat`**，向导会自动检测环境、备份原版、完成注入，并在**桌面**和**开始菜单**生成 **`Antigravity (自动汉化)`** 快捷方式。
3. **日常启动**：以后直接双击桌面的 **`Antigravity (自动汉化)`** 图标启动即可。

---

## 为什么取代传统 asar 替换

| 维度 | 传统网盘手动替换 `app.asar` | Antigravity Auto-Heal |
| :--- | :--- | :--- |
| **官方更新后** | 汉化立刻失效，苦等作者重发新包 | 下次启动 **~50ms 自动基于新版原包自愈** |
| **稳定性** | 旧包硬盖新版易引发白屏、功能缺失 | **纯净母本 + 内存语法门禁**，出错自动熔断 |
| **部署成本** | 每次手动找路径、关进程、粘贴覆盖 | 双击一次向导，以后全程无感 |
| **代理兼容** | 写死端口号，换代理软件就断连 | 自动感知 Windows 系统代理真实端口，无代理则直连 |
| **卸载成本** | 忘备份只能重装软件 | `node tool/auto-heal.js --restore` 一键无损还原 |

---

## 工作原理

不改官方混淆后的前端业务代码，而是通过「**启动自愈层 + 主进程 Hook + 渲染进程 DOM 拦截**」三层解耦实现：

```mermaid
flowchart LR
    A["双击「Antigravity (自动汉化)」"] --> B{"比对 app.asar 与版本戳"}
    B -->|"已是最新"| C["直启主程序 (~0.2s)"]
    B -->|"官方更新 / 词库更新"| D["读取纯净母本 app.asar.bak"]
    D --> E["纯内存注入 engine.js + main-hook.js"]
    E --> F{"进程内语法门禁"}
    F -->|"异常"| G["立即熔断，不改动主程序"]
    F -->|"通过"| H["原子写入 app.asar (~50ms) 并拉起"]
```

- **渲染层（`tool/runtime/engine.js` → `dist/preload.js`）**：通过 `MutationObserver` 微任务批处理实时翻译网页 DOM，严格跳过代码编辑器、终端、用户输入与 AI 正文。
- **主进程层（`tool/runtime/main-hook.js` → `dist/menu.js`）**：Hook 原生菜单栏、托盘与系统弹窗，并通过 IPC 读写用户目录下的 `%APPDATA%\Antigravity\i18n\custom_dict.json`。

---

## 常用命令与目录结构

| 命令 | 说明 |
| :--- | :--- |
| `npm run setup` | 一键检查环境、首次汉化并创建桌面 / 开始菜单快捷方式 |
| `npm run status` | 查看安装路径、当前汉化状态、版本戳与进程状态（只读） |
| `npm run heal` | 手动执行一次自愈检查（加 `-- --force` 可强制重建） |
| `npm run restore` | 一键从 `app.asar.bak` 无损还原官方原版英文界面 |
| `npm run check` | 对仓库内全部核心 JS 文件执行 `node --check` 语法校验 |

<details>
<summary><b>展开查看项目目录结构</b></summary>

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
│       ├── engine.js                # 渲染进程 DOM 汉化引擎 + 3,700+ 精校词库
│       └── main-hook.js             # 主进程原生菜单/弹窗 Hook + IPC 桥接
├── docs/banner.svg                  # 项目顶部矢量横幅
└── video/                           # Remotion 演示视频源码
```
</details>

---

## 常见问题

<details>
<summary><b>1. 想卸载汉化、恢复官方原版英文怎么办？</b></summary>

关闭 Antigravity 后，在仓库目录执行：
```bash
node tool/auto-heal.js --restore
```
不会影响你的任何对话记录、插件与配置。还原后删掉桌面快捷方式即可。
</details>

<details>
<summary><b>2. 官方更新完成后，为什么弹出来的窗口是英文？</b></summary>

官方更新器安装完新版后会直接拉起一个英文进程。关闭该窗口后，重新点击桌面的 **`Antigravity (自动汉化)`** 即可——启动器会自动清理托盘残留进程并在 50 毫秒内完成新版汉化。  
> **提示**：请不要直接右键把运行中的窗口「固定到任务栏」，否则 Windows 会固定原版 `Antigravity.exe` 导致绕过自愈。
</details>

<details>
<summary><b>3. 我开了 Clash / v2ray / Verge 等代理软件，需要改端口吗？</b></summary>

不需要。启动器会自动读取 Windows 系统代理注册表提取真实端口；未开启系统代理则直连。  
如果你使用 TUN 模式或想锁定固定端口，右键编辑 `启动Antigravity(带自动自愈).bat`，取消顶部 `CUSTOM_PROXY` 的注释填入端口即可。
</details>

<details>
<summary><b>4. 不希望任何界面文本外发在线机翻怎么关？</b></summary>

在线机翻兜底仅针对未收录的多词界面短语，文件树、路径、PDF 文本、代码区、AI 回复与项目名均严格排除。如需**彻底关闭**，设置环境变量 `ANTIGRAVITY_I18N_NO_MT=1`，或在 `%APPDATA%\Antigravity\i18n\` 下新建一个名为 `no_mt` 的空文件即可。
</details>

<details>
<summary><b>5. Antigravity 装在自定义目录，提示找不到怎么办？</b></summary>

程序会自动依次探测 `ANTIGRAVITY_ASAR` 环境变量、`%LOCALAPPDATA%\Programs\antigravity`、`Program Files` 与 Windows 卸载注册表。如装在非常规路径，设置环境变量 `ANTIGRAVITY_ASAR` 指向你的 `app.asar` 完整路径即可。
</details>

---

## 沙箱代理修复（v2.39+ 新增）

官方 v2.39 之后，`language_server.exe` 会给 agent 终端和 MCP 子进程注入一套**随机端口的本地 MITM 代理**：

```text
HTTP_PROXY / HTTPS_PROXY / http_proxy / https_proxy -> http://127.0.0.1:<每次不同的随机端口>
REQUESTS_CA_BUNDLE / SSL_CERT_FILE / PIP_CERT / CURL_CA_BUNDLE / GIT_SSL_CAINFO /
NODE_EXTRA_CA_CERTS / npm_config_cafile / GRPC_DEFAULT_SSL_ROOTS_FILE_PATH / AWS_CA_BUNDLE
                                                    -> %TEMP%\proxy_cert_<随机>.pem
```

后果：`gh.exe`、`go`、`curl`、`pip`、`python-requests`（AKShare）、MCP 连接一律报 `502 Bad Gateway` 或
`x509: certificate signed by unknown authority`；就算把代理变量清掉，那 9 个证书变量还指着私家小证书，
直连公网又会报 `unable to get local issuer certificate`。开 TUN 也没用——环境变量优先级更高，流量根本到不了网卡。

本项目自带 `tool/agy-sandbox-proxy.js` 处理这件事：

- **不写死偏移**。先在 `.rdata` 里定位 `HTTP_PROXY` 等 13 个键的字面量，再在 `.text` 里找引用它们的
  `lea rcx,[rip+...]`，最后按「4 个代理键 + 9 个证书键聚在同一段 map 字面量里」这一形状挑出真正的注入点。
  官方改了地址、改了函数布局都不影响；只有注入形状本身变了才会失效。
- **改的是值不是键**。把每个条目装载「值长度」的那条 `mov rdx,[rsp+xx]` 换成 `xor rdx,rdx ; nop ; nop`，
  键、map、监听器全都保留，只是注入的值变成空串——`requests`/`urllib`/`curl`/Go/Node 都当「未设置」，
  流量回落到启动器已经探测到的系统代理或直连。
- **版本结构一变自动放弃**。形状对不上就返回 `2`，一个字节都不写；二进制被占用返回 `3`，静默跳过。
- **每次调用留一行日志**。`%TEMP%\agy-proxy-patch.log` 记录时间、模式、退出码和二进制路径。
  启动器是隐藏窗口，出问题先看这个文件：`exit=2` 是注入形状变了，`exit=0` 是正常。
- **键表允许漂移**。判定门槛是「同簇内 ≥2 个代理键且已知 13 个键里 ≥6 个命中」，
  不是必须全中；Google 增删或改名一个变量，工具照旧工作，只打印 `WARN:` 提示少了一个。
  真失效时用 `--explain` 打印候选簇和命中的键，对着重新定位。

```powershell
# 手动：双击 一键修复沙箱代理.bat，或
node tool\agy-sandbox-proxy.js --status
node tool\agy-sandbox-proxy.js --apply --cert
node tool\agy-sandbox-proxy.js --revert
```

启动器 `启动Antigravity(带自动自愈).bat` 已接入第 2.5 步：自愈跑完、进程已清理之后，静默 `--apply --cert`，
日志在 `%TEMP%\agy-proxy-patch.log`。官方每次更新替换 `language_server.exe` 后，下一次启动自动重打。

首次打补丁时会在 `resources\bin\language_server.exe.agy-proxy.bak` 留一份原文件；`--revert` 从它恢复。

## 官方语言包模式（默认）

词库模式只覆盖了官方 UI 文本的约 37%（6957 条里命中 2603 条），剩下 62.6% 是英文。
v2.42 起默认改用 **Google 自带的官方语言包**：

- 从 `language_server.exe` 内嵌的 zip 里抽出全部 web UI 资源（570 个文件，约 49 MB），
  放到 `%LOCALAPPDATA%\antigravity-zh\webui`
- 把 `main.js` 里的 `enable-i18n` 试验开关短路成 `return!0;`（只加 9 字节）
- 在 `app.asar` 的 `dist/languageServer.js` 里给 language server 加上
  `--locale zh-CN --web_bundle_path <dir>` 两个启动参数
- 主进程菜单 / 托盘 / 原生弹窗的补丁继续保留（官方包覆盖不到这些）

通过环境变量切换模式：

```powershell
# 默认 official：官方语言包 + 主进程补丁
$env:ANTIGRAVITY_ZH_MODE='dict'     # 回到原来的手搓词库模式
$env:ANTIGRAVITY_ZH_MODE='both'     # 官方包 + 词库一起上（词库补漏）
$env:ANTIGRAVITY_ZH_MODE='official' # 官方包 only
```

`official` 抽取失败时自动回退 `dict`；`--status` 会显示当前 `mode` 与 `bundleStamp`。
换回英文用 `node tool/auto-heal.js --restore`。

## 复用到其他 Electron 软件

本项目的核心底座（[`tool/lib/asar.js`](tool/lib/asar.js) 零依赖纯内存 ASAR 引擎、母本自愈环、构建版本戳与语法熔断门禁）与具体软件解耦，可直接复用到 **Cursor、Claude Desktop、Postman、Notion、Slack** 等绝大多数 Electron 应用。

将下面这段提示词发给你的 AI，即可快速迁移适配：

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

<div align="center">
  <sub>Released under the <a href="LICENSE">MIT License</a> · Built for effortless updates.</sub>
</div>
