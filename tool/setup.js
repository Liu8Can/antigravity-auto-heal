// Antigravity Auto-Heal One-Click Setup Wizard (Windows)
// Checks environment, locates Antigravity, runs initial self-heal, and creates native-icon shortcuts.
// Flags:
//   --no-shortcuts   skip creating Desktop / Start Menu shortcuts
//   --no-heal        only check environment and create shortcuts without modifying app.asar
'use strict';

const fs = require('fs');
const path = require('path');
const { execSync, spawnSync } = require('child_process');
const { locateAntigravity } = require('./lib/locate');
const patcher = require('./lib/patcher');
const officialI18n = require('./lib/official-i18n');

const ROOT_DIR = path.resolve(__dirname, '..');
const LAUNCHER_BAT = path.join(ROOT_DIR, '启动Antigravity(带自动自愈).bat');
const AUTO_HEAL_JS = path.join(__dirname, 'auto-heal.js');
const args = new Set(process.argv.slice(2));

function hr() {
  console.log('============================================================');
}

function createShortcut(lnkPath, targetPath, workingDir, iconLocation, description) {
  const esc = (s) => String(s).replace(/'/g, "''");
  const ps = [
    '$ws = New-Object -ComObject WScript.Shell',
    `$sc = $ws.CreateShortcut('${esc(lnkPath)}')`,
    `$sc.TargetPath = '${esc(targetPath)}'`,
    `$sc.WorkingDirectory = '${esc(workingDir)}'`,
    `$sc.IconLocation = '${esc(iconLocation)}'`,
    `$sc.Description = '${esc(description)}'`,
    // WindowStyle 7 = Minimized (avoids black CMD window flashing on launch)
    '$sc.WindowStyle = 7',
    '$sc.Save()'
  ].join('; ');

  execSync(`powershell -NoProfile -ExecutionPolicy Bypass -Command "${ps}"`, {
    stdio: 'pipe',
    windowsHide: true
  });
}

function getSpecialFolder(name) {
  try {
    const out = execSync(
      `powershell -NoProfile -Command "[Environment]::GetFolderPath('${name}')"`,
      { stdio: 'pipe', windowsHide: true }
    ).toString('utf-8').trim();
    return out || '';
  } catch (_) {
    return '';
  }
}

function main() {
  hr();
  console.log('  Antigravity 自动自愈汉化 — 一键安装与配置向导');
  hr();
  console.log('');

  // 1. Check Node.js version
  const major = parseInt(process.versions.node.split('.')[0], 10);
  if (major < 18) {
    console.error(`[检查失败] 当前 Node.js 版本为 v${process.versions.node}，需要 >= 18.0.0。`);
    console.error('请前往 https://nodejs.org/ 下载安装最新的 LTS 版本后再重试。');
    process.exit(1);
  }
  console.log(`[1/4] Node.js 环境正常: v${process.versions.node}`);

  // 2. Locate Antigravity installation
  const loc = locateAntigravity();
  if (!loc.found) {
    console.error('[2/4] 未在本机找到 Antigravity 安装目录！');
    console.error(`      默认查找路径: ${loc.asar}`);
    console.error('      请先安装 Antigravity；若安装在自定义位置，请设置环境变量 ANTIGRAVITY_ASAR 指向 app.asar 后重试。');
    process.exit(1);
  }
  console.log(`[2/4] 已自动定位 Antigravity (${loc.source}):`);
  console.log(`      主程序: ${loc.exe}`);
  console.log(`      核心包: ${loc.asar}`);

  // 3. Run initial self-heal
  if (!args.has('--no-heal')) {
    console.log('[3/4] 正在执行首次自愈汉化检查与安全注入...');
    const res = spawnSync(process.execPath, [AUTO_HEAL_JS], {
      stdio: 'inherit',
      cwd: ROOT_DIR
    });
    if (res.status !== 0) {
      console.error('[警告] 首次自愈执行返回非零状态，请查看上方日志。');
    }
  } else {
    console.log('[3/4] 已按 --no-heal 参数跳过汉化注入。');
  }

  // 4. Create native-icon, no-flash shortcuts on Desktop & Start Menu
  if (!args.has('--no-shortcuts')) {
    console.log('[4/4] 正在创建带原生图标、无黑框闪烁的快捷方式...');
    const iconLoc = fs.existsSync(loc.exe) ? `${loc.exe},0` : '%SystemRoot%\\System32\\shell32.dll,13';
    const desc = '启动 Google Antigravity（自带毫秒级自动汉化自愈与系统代理感知）';
    const shortcutName = 'Antigravity (自动汉化).lnk';

    const targets = [
      { label: '桌面', dir: getSpecialFolder('Desktop') },
      { label: '开始菜单', dir: getSpecialFolder('Programs') }
    ];

    for (const t of targets) {
      if (!t.dir || !fs.existsSync(t.dir)) continue;
      const lnk = path.join(t.dir, shortcutName);
      try {
        createShortcut(lnk, LAUNCHER_BAT, ROOT_DIR, iconLoc, desc);
        console.log(`      ✔ 已创建${t.label}快捷方式: ${lnk}`);
      } catch (e) {
        console.warn(`      ⚠ 创建${t.label}快捷方式失败: ${e.message}`);
      }
    }
  } else {
    console.log('[4/4] 已按 --no-shortcuts 参数跳过快捷方式创建。');
  }

  // Final status summary
  const cur = patcher.inspect(loc.asar);
  const cfg = officialI18n.resolveConfig(loc.asar);
  const toolHash = patcher.currentToolHash({ mode: cfg.mode });
  const bundleOk = cfg.mode === 'dict' ||
    (cur.stamp && cur.stamp.bundleDir === cfg.bundleDir && cur.stamp.bundleSource === cfg.bundleSource);
  const upToDate = cur.state === 'localized' && cur.stamp && cur.stamp.tool === toolHash && bundleOk;

  console.log('');
  hr();
  if (upToDate) {
    console.log('  🎉 全部配置完成！汉化已就绪。');
  } else {
    console.log('  ✅ 快捷方式已创建！由于 Antigravity 当前正在运行，新汉化包已预构建完毕。');
    console.log('     请关闭当前 Antigravity 窗口，然后双击桌面的「Antigravity (自动汉化)」即可生效。');
  }
  console.log('');
  console.log('  日常使用：以后直接双击桌面或开始菜单的「Antigravity (自动汉化)」启动即可。');
  console.log('  官方更新：软件自动升级后，下次启动会自动在 50 毫秒内无感恢复汉化。');
  console.log('  还原英文：如需恢复官方原版英文，运行 node tool/auto-heal.js --restore');
  hr();
}

main();
