@echo off
chcp 65001 >nul
title Antigravity 沙箱代理修复
setlocal

:: ==============================================================================
:: 清掉官方 v2.39+ 注入到 agent 终端 / MCP 子进程里的沙箱 MITM 代理
::
:: 症状：每条命令的 HTTP_PROXY / HTTPS_PROXY 都是一个新的 127.0.0.1:<随机端口>，
::       gh.exe、go、curl、python-requests(AKShare/pip)、MCP 连接一律 502 或
::       "x509: certificate signed by unknown authority"。
::       同时 8 个证书变量被指向 %TEMP%\proxy_cert_*.pem，直连公网时报
::       "unable to get local issuer certificate"。
::
:: 本脚本把注入的代理变量与 CA 变量置空，流量回落到系统代理 / TUN / 直连。
:: 签名定位，不写死偏移；版本结构一变就什么都不写。
:: 备份：language_server.exe.agy-proxy.bak（与被改文件同目录）
::
:: 注意：本文件刻意不用 & 串联命令行 —— chcp 65001 下多字节字符后接 & 会被
:: cmd 按错误字节边界切开，导致中文被当成命令名。
:: ==============================================================================

where node >nul 2>nul
if errorlevel 1 echo [错误] 未找到 Node.js，请先安装 Node.js 再运行本脚本。
if errorlevel 1 pause
if errorlevel 1 exit /b 1

echo.
echo ===== [1/3] 当前状态 =====
node "%~dp0tool\agy-sandbox-proxy.js" --status
if errorlevel 2 echo [提示] 当前版本结构与补丁形状不匹配，未做任何修改。
if errorlevel 2 pause
if errorlevel 2 exit /b 2

echo.
tasklist /FI "IMAGENAME eq Antigravity.exe" /NH | find /I "Antigravity.exe" >nul
if not errorlevel 1 echo [提示] Antigravity 仍在运行，二进制被占用。请先完全退出（含系统托盘图标）。
tasklist /FI "IMAGENAME eq language_server.exe" /NH | find /I "language_server.exe" >nul
if not errorlevel 1 echo [提示] 检测到 language_server.exe 仍在运行，同上。

echo.
echo ===== [2/3] 应用补丁 =====
node "%~dp0tool\agy-sandbox-proxy.js" --apply --cert
set "RC=%errorlevel%"

echo.
if "%RC%"=="0" echo [完成] 重新启动 Antigravity 即生效。
if "%RC%"=="2" echo [跳过] 版本结构变化，未写入任何字节。
if "%RC%"=="3" echo [跳过] 二进制被占用。完全退出 Antigravity 后重跑本脚本。

echo.
echo ===== [3/3] 复核 =====
node "%~dp0tool\agy-sandbox-proxy.js" --status --quiet

echo.
echo 回滚：node "%~dp0tool\agy-sandbox-proxy.js" --revert
echo.
pause
