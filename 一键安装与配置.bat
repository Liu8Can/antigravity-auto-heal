@echo off
chcp 65001 >nul
title Antigravity 自动自愈汉化 — 一键安装与配置向导

where node >nul 2>nul
if errorlevel 1 (
    echo ============================================================
    echo   [缺少运行环境] 未检测到 Node.js
    echo ============================================================
    echo.
    echo   本工具只需 Node.js ^(18 及以上版本^)，无需安装任何第三方依赖包。
    echo   请先前往官网下载并安装 LTS 长期支持版：
    echo.
    echo       https://nodejs.org/
    echo.
    echo   安装完成后，重新双击本脚本即可自动完成配置。
    echo ============================================================
    pause
    exit /b 1
)

node "%~dp0tool\setup.js" %*
echo.
pause
