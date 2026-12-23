'use strict';

/**
 * Official i18n support: extract Antigravity's built-in web UI bundle out of
 * language_server.exe, turn its i18n gate on, and inject the launch flags that
 * make the client serve that bundle.
 *
 * The client already ships 16 official locale files (zh-CN has 6,957 entries,
 * 1:1 with en.json) inside the language server binary. The UI is English only
 * because the locale is gated behind a server-pushed experiment ("enable-i18n")
 * and the bundled resources are served from memory. Extracting the bundle to a
 * directory and starting language_server with:
 *
 *     --locale zh-CN  --web_bundle_path <dir>
 *
 * makes the official translations reachable without touching any translation.
 *
 * Everything here is pure Node (zlib only), works on the binary as-is, and
 * returns { ok:false, error } instead of throwing when the upstream shape has
 * changed - callers fall back to the hand-built dictionary mode.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const LOCALE_FILES = ['en', 'en-XA', 'fr', 'de', 'it', 'zh-CN', 'zh-TW', 'vi', 'ko', 'ja', 'pt-BR', 'es', 'ru', 'id', 'th', 'tr'];

function sha16(data) {
  return crypto.createHash('sha256').update(data).digest('hex').slice(0, 16);
}

function defaultBundleDir() {
  const base = process.env.LOCALAPPDATA || path.join(process.env.USERPROFILE || '', 'AppData', 'Local');
  return path.join(base, 'antigravity-zh', 'webui');
}

// ---------------------------------------------------------------------------
// Embedded zip
// ---------------------------------------------------------------------------

/**
 * Locate the web bundle zip appended to language_server.exe.
 * Returns { base, entries, eocd } or null when the build has no such archive.
 */
function readZip(buf) {
  const eocdSig = Buffer.from('PK\x05\x06', 'latin1');
  const eocd = buf.lastIndexOf(eocdSig);
  if (eocd < 0) return null;

  const total = buf.readUInt16LE(eocd + 10);
  const cdSize = buf.readUInt32LE(eocd + 12);
  const cdOff = buf.readUInt32LE(eocd + 16);
  // The archive sits at an offset inside the binary. The central directory ends
  // immediately before the EOCD (no archive comment), so recover its start and
  // subtract the recorded offset to get the base.
  const base = eocd - cdSize - cdOff;
  if (base < 0 || total === 0 || total > 200000) return null;

  const entries = [];
  let p = base + cdOff;
  for (let i = 0; i < total; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const method = buf.readUInt16LE(p + 10);
    const compSize = buf.readUInt32LE(p + 20);
    const uncompSize = buf.readUInt32LE(p + 24);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const localOff = buf.readUInt32LE(p + 42);
    const name = buf.toString('latin1', p + 46, p + 46 + nameLen);
    entries.push({ name, method, compSize, uncompSize, localOff });
    p += 46 + nameLen + extraLen + commentLen;
  }
  if (!entries.length) return null;
  return { base, entries, eocd, cdStart: eocd - cdSize };
}

function readEntry(buf, zip, entry) {
  if (entry.uncompSize === 0) return Buffer.alloc(0);
  const lo = zip.base + entry.localOff;
  if (buf.readUInt32LE(lo) !== 0x04034b50) throw new Error(`bad local header for ${entry.name}`);
  const nameLen = buf.readUInt16LE(lo + 26);
  const extraLen = buf.readUInt16LE(lo + 28);
  const dataStart = lo + 30 + nameLen + extraLen;
  const raw = buf.subarray(dataStart, dataStart + entry.compSize);
  if (entry.method === 0) return Buffer.from(raw);
  if (entry.method === 8) return zlib.inflateRawSync(raw);
  throw new Error(`unsupported compression ${entry.method} for ${entry.name}`);
}

/**
 * Fingerprint of the archive contents that is stable across our own .text
 * patches: hash the central directory + EOCD (names, sizes, offsets), not the
 * whole 250 MB file.
 */
function archiveStamp(buf, zip) {
  return sha16(buf.subarray(zip.cdStart, zip.eocd + 22));
}

// ---------------------------------------------------------------------------
// i18n gate
// ---------------------------------------------------------------------------

const GATE_REV = 2; // bump whenever patchGate logic changes to force clean re-extraction

/**
 * The gate is a minified async function that consults `["enable-i18n"]` (distinct
 * from `customFlag:"enable-i18n"` inside the feature-gating config table).
 * Short-circuit that enclosing async function by inserting `return!0;` right after
 * its opening brace. Located structurally, not by minified name.
 */
function patchGate(js) {
  const marker = '["enable-i18n"]';
  const hit = js.indexOf(marker);
  if (hit < 0) return { ok: false, error: '["enable-i18n"] gate marker not found in main.js' };

  const searchStart = Math.max(0, hit - 600);
  const windowStr = js.slice(searchStart, hit);
  const fnRe = /async\s+function\s+[A-Za-z_$][\w$]*\s*\([^)]*\)\s*\{/g;
  let match = null;
  let m;
  while ((m = fnRe.exec(windowStr)) !== null) match = m;
  if (!match) return { ok: false, error: 'no enclosing async function declaration found for ["enable-i18n"]' };

  const insertAt = searchStart + match.index + match[0].length;
  if (js.slice(insertAt, insertAt + 8) === 'return!0') {
    return { ok: true, already: true, fn: match[0].trim() };
  }
  const patched = js.slice(0, insertAt) + 'return!0;' + js.slice(insertAt);
  return { ok: true, already: false, fn: match[0].trim(), patched };
}

// ---------------------------------------------------------------------------
// Extraction
// ---------------------------------------------------------------------------

function readStamp(stampFile) {
  try {
    return JSON.parse(fs.readFileSync(stampFile, 'utf8'));
  } catch (_) {
    return null;
  }
}

function writeStamp(stampFile, stamp) {
  try {
    fs.mkdirSync(path.dirname(stampFile), { recursive: true });
    fs.writeFileSync(stampFile, JSON.stringify(stamp));
  } catch (_) {}
}

/**
 * Ensure <dir> holds a current extraction of the bundle from <binary>.
 * Skips the extraction when the stamp matches (size+mtime first, then the
 * archive fingerprint), re-extracts after an update.
 *
 * Returns { ok, dir, source, locale, extracted, files, bytes, gate, error }.
 */
function ensureBundle(binary, dir, locale) {
  locale = locale || 'zh-CN';
  const stampFile = dir + '.stamp.json';

  if (!fs.existsSync(binary)) return { ok: false, error: `language_server.exe not found: ${binary}` };

  let stat;
  try { stat = fs.statSync(binary); } catch (e) { return { ok: false, error: e.message }; }

  const cached = readStamp(stampFile);
  if (cached && cached.gateRev === GATE_REV && cached.locale === locale && cached.size === stat.size && cached.mtimeMs === stat.mtimeMs && fs.existsSync(dir)) {
    if (cached.gateOk) return { ok: true, dir, source: cached.source, locale, extracted: false, cached: true };
  }

  let buf;
  try { buf = fs.readFileSync(binary); } catch (e) { return { ok: false, error: e.message }; }

  const zip = readZip(buf);
  if (!zip || !zip.entries.some((e) => e.name.startsWith('i18n/'))) {
    return { ok: false, error: 'embedded web bundle with i18n/ not found (injection shape changed)' };
  }
  const source = archiveStamp(buf, zip);

  if (cached && cached.gateRev === GATE_REV && cached.source === source && cached.locale === locale && cached.gateOk && fs.existsSync(dir)) {
    // Text patches elsewhere in the binary changed mtime only; bundle is current.
    writeStamp(stampFile, { ...cached, size: stat.size, mtimeMs: stat.mtimeMs });
    return { ok: true, dir, source, locale, extracted: false, cached: true };
  }

  try {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
  } catch (e) {
    return { ok: false, error: `cannot prepare ${dir}: ${e.message}` };
  }

  let files = 0;
  let bytes = 0;
  let gateOk = false;
  let gateFn = '';
  try {
    for (const e of zip.entries) {
      if (e.name.endsWith('/')) continue;
      let data = readEntry(buf, zip, e);
      if (e.name === 'main.js') {
        const gate = patchGate(data.toString('utf8'));
        if (!gate.ok) return { ok: false, error: gate.error };
        gateOk = true;
        gateFn = gate.fn;
        if (!gate.already) data = Buffer.from(gate.patched, 'utf8');
      }
      const target = path.join(dir, e.name.split('/').join(path.sep));
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, data);
      files++;
      bytes += data.length;
    }
  } catch (e) {
    return { ok: false, error: `extraction failed: ${e.message}` };
  }

  if (!gateOk) return { ok: false, error: 'main.js not found in bundle' };

  writeStamp(stampFile, {
    source,
    locale,
    size: stat.size,
    mtimeMs: stat.mtimeMs,
    gateRev: GATE_REV,
    gateOk,
    files,
    bytes,
    builtAt: new Date().toISOString(),
  });

  return { ok: true, dir, source, locale, extracted: true, files, bytes, gate: gateFn };
}

// ---------------------------------------------------------------------------
// Launch-flag injection into dist/languageServer.js
// ---------------------------------------------------------------------------

/**
 * Insert --locale / --web_bundle_path into the language server argv.
 * Anchored on `let spawnCmd = exports.LS_BINARY;` (the line right before the
 * spawn call). Returns { ok, code, report } or { ok:false, error }.
 */
function injectSpawnArgs(code, opts) {
  const locale = opts.locale || 'zh-CN';
  const dir = opts.bundleDir;
  if (!dir) return { ok: false, error: 'bundleDir is required' };

  const anchor = 'let spawnCmd = exports.LS_BINARY;';
  if (code.indexOf('--web_bundle_path') >= 0) {
    return { ok: true, code, report: 'already present' };
  }
  const idx = code.indexOf(anchor);
  if (idx < 0) return { ok: false, error: 'spawn anchor "let spawnCmd = exports.LS_BINARY;" not found' };

  const line = `args.push('--locale', ${JSON.stringify(locale)}, '--web_bundle_path', ${JSON.stringify(dir)});\n        `;
  const out = code.slice(0, idx) + line + code.slice(idx);
  return { ok: true, code: out, report: `--locale ${locale} + --web_bundle_path` };
}

// ---------------------------------------------------------------------------
// Mode resolution (shared by auto-heal.js, builder.js, setup.js)
// ---------------------------------------------------------------------------

/**
 * Resolve the translation mode from the environment.
 *   ANTIGRAVITY_ZH_MODE = dict | official | both   (default: both)
 *   ANTIGRAVITY_ZH_LOCALE (default: zh-CN)
 *   ANTIGRAVITY_ZH_WEBUI  (default: %LOCALAPPDATA%\antigravity-zh\webui)
 *
 * Default `both` layers our curated dictionary + dynamic rules on top of the
 * official 6,957-entry language pack so any untranslated leftovers are still
 * covered cleanly. When official extraction fails, falls back to `dict`.
 */
function resolveConfig(asarPath) {
  let requested = String(process.env.ANTIGRAVITY_ZH_MODE || 'both').toLowerCase();
  if (requested !== 'dict' && requested !== 'official' && requested !== 'both') requested = 'dict';
  const locale = process.env.ANTIGRAVITY_ZH_LOCALE || 'zh-CN';
  const dir = process.env.ANTIGRAVITY_ZH_WEBUI || defaultBundleDir();

  if (requested === 'dict') {
    return { mode: 'dict', locale, bundleDir: null, bundleSource: null, ok: true, requested };
  }

  const resourceDir = path.dirname(asarPath); // ...\resources
  const binary = path.join(resourceDir, 'bin', 'language_server.exe');
  const res = ensureBundle(binary, dir, locale);
  if (!res.ok) {
    return {
      mode: 'dict', locale, bundleDir: null, bundleSource: null,
      ok: false, requested, error: res.error,
    };
  }
  return {
    mode: requested, locale,
    bundleDir: res.dir, bundleSource: res.source,
    ok: true, requested,
    extracted: !!res.extracted, files: res.files, bytes: res.bytes,
  };
}

module.exports = {
  LOCALE_FILES,
  defaultBundleDir,
  readZip,
  readEntry,
  archiveStamp,
  patchGate,
  ensureBundle,
  injectSpawnArgs,
  resolveConfig,
  sha16,
};
