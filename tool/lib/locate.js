// Zero-dependency Antigravity installation locator (Windows).
// Resolves app.asar / Antigravity.exe across env overrides, default user/system install paths, and registry.
'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function readUninstallLocations() {
  const roots = [
    'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
    'HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
    'HKLM\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall'
  ];
  const found = [];
  for (const root of roots) {
    try {
      const out = execSync(`reg query "${root}" /s /f "Antigravity" /d 2>nul`, {
        stdio: 'pipe',
        windowsHide: true,
        timeout: 2500
      }).toString('utf-8');
      const keys = new Set();
      for (const line of out.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (trimmed.startsWith('HKEY_')) keys.add(trimmed);
      }
      for (const key of keys) {
        try {
          const valOut = execSync(`reg query "${key}" /v InstallLocation 2>nul`, {
            stdio: 'pipe',
            windowsHide: true,
            timeout: 1500
          }).toString('utf-8');
          const m = valOut.match(/InstallLocation\s+REG_\w+\s+(.+)/i);
          if (m && m[1]) found.push(m[1].trim().replace(/^"|"$/g, ''));
        } catch (_) {}
      }
    } catch (_) {}
  }
  return found;
}

function locateAntigravity() {
  const localAppData = process.env.LOCALAPPDATA || path.join(process.env.USERPROFILE || '', 'AppData', 'Local');
  const programFiles = process.env.ProgramFiles || 'C:\\Program Files';
  const programFilesX86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';

  // 1. Explicit env override
  if (process.env.ANTIGRAVITY_ASAR) {
    const asar = path.resolve(process.env.ANTIGRAVITY_ASAR);
    const appDir = path.dirname(path.dirname(asar));
    return {
      asar,
      backup: process.env.ANTIGRAVITY_ASAR_BAK ? path.resolve(process.env.ANTIGRAVITY_ASAR_BAK) : path.join(path.dirname(asar), 'app.asar.bak'),
      exe: path.join(appDir, 'Antigravity.exe'),
      appDir,
      found: fs.existsSync(asar),
      source: 'env'
    };
  }

  // 2. Standard candidate directories
  const candidates = [
    path.join(localAppData, 'Programs', 'antigravity'),
    path.join(localAppData, 'Programs', 'Antigravity'),
    path.join(programFiles, 'Antigravity'),
    path.join(programFilesX86, 'Antigravity')
  ];

  for (const dir of candidates) {
    const asar = path.join(dir, 'resources', 'app.asar');
    if (fs.existsSync(asar)) {
      return {
        asar,
        backup: process.env.ANTIGRAVITY_ASAR_BAK ? path.resolve(process.env.ANTIGRAVITY_ASAR_BAK) : path.join(dir, 'resources', 'app.asar.bak'),
        exe: path.join(dir, 'Antigravity.exe'),
        appDir: dir,
        found: true,
        source: 'default'
      };
    }
  }

  // 3. Fallback: Windows Uninstall registry lookup
  for (const dir of readUninstallLocations()) {
    const asar = path.join(dir, 'resources', 'app.asar');
    if (fs.existsSync(asar)) {
      return {
        asar,
        backup: process.env.ANTIGRAVITY_ASAR_BAK ? path.resolve(process.env.ANTIGRAVITY_ASAR_BAK) : path.join(dir, 'resources', 'app.asar.bak'),
        exe: path.join(dir, 'Antigravity.exe'),
        appDir: dir,
        found: true,
        source: 'registry'
      };
    }
  }

  // Default fallback path (not found)
  const fallbackDir = path.join(localAppData, 'Programs', 'antigravity');
  return {
    asar: path.join(fallbackDir, 'resources', 'app.asar'),
    backup: path.join(fallbackDir, 'resources', 'app.asar.bak'),
    exe: path.join(fallbackDir, 'Antigravity.exe'),
    appDir: fallbackDir,
    found: false,
    source: 'not-found'
  };
}

module.exports = { locateAntigravity };
