@echo off
chcp 65001 >nul
title Antigravity 离线汉化包构建工具
echo ========================================================
echo   Antigravity 离线 .asar 汉化包构建工具 (高级手动模式)
echo   提示：日常使用请直接双击「一键安装与配置.bat」
echo ========================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先前往 https://nodejs.org/ 安装 Node.js 18+。
  pause
  exit /b 1
)

node "%~dp0tool\builder.js" %*

if errorlevel 1 (
  echo.
  echo [错误] 汉化构建失败，请检查控制台错误信息。
  pause
) else (
  echo.
  echo [完成] 汉化文件已成功生成！
  pause
)
