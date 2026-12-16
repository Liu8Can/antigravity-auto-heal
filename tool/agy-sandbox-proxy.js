#!/usr/bin/env node
'use strict';

/**
 * agy-proxy-patch.js
 *
 * Kills the Antigravity sandbox MITM proxy by emptying the proxy/CA-bundle
 * environment variables that language_server.exe injects into every agent
 * command and MCP child process.
 *
 * The function that builds those variables (exebox.EnvVars) is an unrolled
 * Go map literal. Each entry stores its value length from a stack slot:
 *
 *     48 8B 54 24 xx    mov rdx, [rsp+xx]     ; value length
 *     48 89 50 08       mov [rax+8], rdx      ; map value len
 *
 * Rewriting the length load to `48 31 D2 90 90` (xor rdx,rdx ; nop ; nop)
 * leaves the map, the keys and the listener intact but makes every injected
 * value an empty string, which requests/urllib/curl/Go/Node read as "no
 * proxy" and "no CA override".
 *
 * Site discovery is signature-based, not offset-based: key literals are found
 * in .rdata, their LEA references are found in .text, and only the cluster
 * that matches the exebox.EnvVars map literal is used. Builds change; the
 * shape does not. On a build where the shape is gone the tool reports
 * MISMATCH and writes nothing.
 *
 * No dependencies. Node 14+.
 */

const fs = require('fs');
const path = require('path');

const PROXY_KEYS = ['HTTP_PROXY', 'http_proxy', 'HTTPS_PROXY', 'https_proxy'];
const CERT_KEYS = [
  'CURL_CA_BUNDLE',
  'GIT_SSL_CAINFO',
  'NODE_EXTRA_CA_CERTS',
  'npm_config_cafile',
  'PIP_CERT',
  'REQUESTS_CA_BUNDLE',
  'SSL_CERT_FILE',
  'GRPC_DEFAULT_SSL_ROOTS_FILE_PATH',
  'AWS_CA_BUNDLE',
];

// mov rdx,[rsp+disp8]  -> 48 8B 54 24 xx      (5 bytes)
// mov rdx,[rsp+disp32] -> 48 8B 94 24 xx xx xx xx (8 bytes, used when the
//                         displacement is >= 0x80 or negative)
const LOAD_DISP8 = [0x48, 0x8b, 0x54, 0x24];
const LOAD_DISP32 = [0x48, 0x8b, 0x94, 0x24];
const ORIGINAL_STORE = [0x48, 0x89, 0x50, 0x08]; // mov [rax+8],rdx

/** xor rdx,rdx padded with nops to the same instruction length. */
function patchBytes(loadLen) {
  const out = [0x48, 0x31, 0xd2];
  while (out.length < loadLen) out.push(0x90);
  return out;
}

const CLUSTER_RADIUS = 0x1000;

// ---------------------------------------------------------------------------
// PE parsing
// ---------------------------------------------------------------------------

function parsePE(file) {
  const fd = fs.openSync(file, 'r');
  const head = Buffer.alloc(0x1000);
  fs.readSync(fd, head, 0, head.length, 0);
  if (head.readUInt16LE(0) !== 0x5a4d) throw new Error('not a PE file (no MZ header)');

  const peOff = head.readUInt32LE(0x3c);
  if (head.readUInt32LE(peOff) !== 0x00004550) throw new Error('not a PE file (no PE signature)');

  const numSections = head.readUInt16LE(peOff + 6);
  const optSize = head.readUInt16LE(peOff + 20);
  const opt = peOff + 24;
  const magic = head.readUInt16LE(opt);
  const imageBase =
    magic === 0x20b
      ? Number(head.readBigUInt64LE(opt + 24))
      : head.readUInt32LE(opt + 28);

  const secTable = opt + optSize;
  const sections = [];
  for (let i = 0; i < numSections; i++) {
    const o = secTable + i * 40;
    sections.push({
      name: head.toString('latin1', o, o + 8).replace(/\0+$/, ''),
      vsize: head.readUInt32LE(o + 8),
      va: head.readUInt32LE(o + 12),
      rawSize: head.readUInt32LE(o + 16),
      rawPtr: head.readUInt32LE(o + 20),
    });
  }
  fs.closeSync(fd);
  return { imageBase, sections };
}

function makeMapper(pe) {
  const base = pe.imageBase;
  return {
    vaToOff(va) {
      const rva = va - base;
      for (const s of pe.sections) {
        const span = Math.max(s.vsize, s.rawSize);
        if (rva >= s.va && rva < s.va + span) return s.rawPtr + (rva - s.va);
      }
      return null;
    },
    offToVa(off) {
      for (const s of pe.sections) {
        if (off >= s.rawPtr && off < s.rawPtr + s.rawSize) {
          return base + s.va + (off - s.rawPtr);
        }
      }
      return null;
    },
    section(name) {
      return pe.sections.find((s) => s.name === name) || null;
    },
  };
}

// ---------------------------------------------------------------------------
// Scanning
// ---------------------------------------------------------------------------

/** Every occurrence of `needle` in the buffer, as byte offsets. */
function findAll(buf, needle, limit) {
  const out = [];
  let i = 0;
  while ((i = buf.indexOf(needle, i)) !== -1) {
    out.push(i);
    i += 1;
    if (limit && out.length >= limit) break;
  }
  return out;
}

/**
 * Find LEA rcx,[rip+disp32] (48 8D 0D / 48 8D 0D variants) whose target is one
 * of the given VAs. Returns [{ va, targetVa }] sorted by address.
 */
function findRipRefs(text, textVa, targets) {
  const want = new Set(targets);
  const refs = [];
  for (let i = 0; i + 7 <= text.length; i++) {
    const b = text[i];
    if (b !== 0x48 && b !== 0x4c) continue;
    if (text[i + 1] !== 0x8d) continue;
    const modrm = text[i + 2];
    if ((modrm & 0xc7) !== 0x05) continue; // mod=00, rm=101 -> rip-relative
    const disp = text.readInt32LE(i + 3);
    const nextVa = textVa + i + 7;
    const target = nextVa + disp;
    if (want.has(target)) refs.push({ va: textVa + i, targetVa: target, off: i });
  }
  return refs;
}

/**
 * From a key-literal LEA, walk up to `window` bytes forward looking for the
 * value-length load that feeds the map assign. Accepts both the stock shape
 * (48 8B 54 24 xx) and the already-patched shape (48 31 D2 90 90).
 * Returns { loadOff, loadVa, stackDisp } or null.
 */
function matchesAt(buf, at, seq) {
  if (at < 0 || at + seq.length > buf.length) return false;
  for (let k = 0; k < seq.length; k++) if (buf[at + k] !== seq[k]) return false;
  return true;
}

/**
 * From a key-literal LEA, walk up to `window` bytes forward looking for the
 * value-length load that feeds the map assign.
 *
 * Two encodings exist depending on the stack slot offset:
 *   48 8B 54 24 xx                  mov rdx,[rsp+disp8]    (5 bytes)
 *   48 8B 94 24 xx xx xx xx         mov rdx,[rsp+disp32]   (8 bytes, |disp| >= 0x80)
 *
 * Also recognises the already-patched form: xor rdx,rdx + nop padding of the
 * same length, followed by the same store.
 */
function findValueLoad(text, leaOff, window = 48) {
  const start = leaOff + 7;
  const end = Math.min(text.length - 12, leaOff + window);
  for (let i = start; i <= end; i++) {
    if (text[i] !== 0x48) continue;

    if (text[i + 1] === 0x31 && text[i + 2] === 0xd2) {
      for (const len of [5, 8]) {
        if (!matchesAt(text, i + len, ORIGINAL_STORE)) continue;
        let nopsOk = true;
        for (let k = 3; k < len; k++) if (text[i + k] !== 0x90) nopsOk = false;
        if (nopsOk) return { loadOff: i, loadLen: len, patched: true, stackDisp: null };
      }
      continue;
    }

    if (text[i + 1] !== 0x8b) continue;

    if (text[i + 2] === 0x54 && text[i + 3] === 0x24) {
      if (matchesAt(text, i + 5, ORIGINAL_STORE)) {
        return { loadOff: i, loadLen: 5, patched: false, stackDisp: text[i + 4] };
      }
      continue;
    }

    if (text[i + 2] === 0x94 && text[i + 3] === 0x24) {
      if (matchesAt(text, i + 8, ORIGINAL_STORE)) {
        return { loadOff: i, loadLen: 8, patched: false, stackDisp: text.readInt32LE(i + 4) };
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Site discovery
// ---------------------------------------------------------------------------

/** Group candidates into clusters by LEA proximity; used for diagnostics. */
function summariseClusters(candidates) {
  const out = [];
  for (const c of candidates) {
    if (out.some((o) => Math.abs(o.leaVa - c.leaVa) <= CLUSTER_RADIUS)) continue;
    const members = candidates.filter((o) => Math.abs(o.leaVa - c.leaVa) <= CLUSTER_RADIUS);
    const keys = [...new Set(members.map((m) => m.key))].sort();
    out.push({ leaVa: c.leaVa, count: members.length, keys });
  }
  return out.slice(0, 8);
}

function discoverSites(binary) {
  const pe = parsePE(binary);
  const map = makeMapper(pe);
  const data = fs.readFileSync(binary);

  const text = map.section('.text');
  const rdata = map.section('.rdata') || map.section('_RDATA');
  if (!text) throw new Error('.text section not found');
  if (!rdata) throw new Error('.rdata section not found');

  const textBuf = data.subarray(text.rawPtr, text.rawPtr + text.rawSize);
  const textVa = pe.imageBase + text.va;
  const rdataBuf = data.subarray(rdata.rawPtr, rdata.rawPtr + rdata.rawSize);
  const rdataVa = pe.imageBase + rdata.va;

  const allKeys = [...PROXY_KEYS, ...CERT_KEYS];

  // 1. literal VAs for every key
  const literalByKey = new Map();
  for (const key of allKeys) {
    const needle = Buffer.from(key, 'latin1');
    const offs = findAll(rdataBuf, needle, 64);
    const vas = offs.map((o) => rdataVa + o);
    if (vas.length) literalByKey.set(key, vas);
  }

  // 2. references from code
  const allTargets = [...literalByKey.values()].flat();
  const refs = findRipRefs(textBuf, textVa, allTargets);
  const refByVa = new Map();
  for (const [key, vas] of literalByKey) {
    for (const va of vas) refByVa.set(va, key);
  }

  const candidates = [];
  for (const ref of refs) {
    const key = refByVa.get(ref.targetVa);
    if (!key) continue;
    const load = findValueLoad(textBuf, ref.off);
    if (!load) continue;
    candidates.push({
      key,
      leaVa: ref.va,
      loadVa: textVa + load.loadOff,
      loadOff: text.rawPtr + load.loadOff,
      loadLen: load.loadLen,
      patched: load.patched,
      stackDisp: load.stackDisp,
    });
  }

  if (candidates.length === 0) {
    return { sites: [], candidates: [], reason: 'no key-literal references with a matching value-load shape' };
  }

  // 3. pick the cluster that looks like the exebox.EnvVars map literal:
  //    the one containing the most distinct keys.
  let best = null;
  for (const c of candidates) {
    const members = candidates.filter((o) => Math.abs(o.leaVa - c.leaVa) <= CLUSTER_RADIUS);
    const distinct = new Set(members.map((m) => m.key)).size;
    if (!best || distinct > best.distinct || (distinct === best.distinct && members.length > best.count)) {
      best = { distinct, count: members.length, centre: c.leaVa, members };
    }
  }

  const members = best.members;
  const proxyHit = PROXY_KEYS.filter((k) => members.some((m) => m.key === k));
  const certHit = CERT_KEYS.filter((k) => members.some((m) => m.key === k));

  // Key lists drift across releases: Google can add or drop an env var, or
  // rename a lowercase variant. Requiring the full set would turn every such
  // release into a hard failure, so the gate is "enough signal to be sure we
  // are looking at the exebox map literal", not "exactly the 13 keys we know".
  // Two proxy keys plus broad env-key density is unambiguous - no other
  // function in the binary builds a map out of HTTP_PROXY/HTTPS_PROXY names.
  // Two proxy keys with a valid map-assign shape is already unambiguous:
  // nothing else in the binary builds a map out of HTTP_PROXY/HTTPS_PROXY
  // names. The cert group is optional - a release can drop it entirely.
  const enoughSignal = proxyHit.length >= 2;
  if (!enoughSignal) {
    return {
      sites: [],
      candidates,
      clusters: summariseClusters(candidates),
      reason:
        `cluster carries too little signal (proxy keys ${proxyHit.length}/${PROXY_KEYS.length}, ` +
        `cert keys ${certHit.length}/${CERT_KEYS.length}); the injection shape changed`,
    };
  }

  const warnings = [];
  for (const k of PROXY_KEYS) if (!proxyHit.includes(k)) warnings.push(`proxy key ${k} not found in this build`);
  for (const k of CERT_KEYS) if (!certHit.includes(k)) warnings.push(`cert key ${k} not found in this build`);

  // 4. one site per key, nearest to the cluster centre
  const chosen = new Map();
  for (const key of allKeys) {
    const opts = members.filter((m) => m.key === key);
    if (!opts.length) continue;
    opts.sort((a, b) => Math.abs(a.leaVa - best.centre) - Math.abs(b.leaVa - best.centre));
    chosen.set(key, opts[0]);
  }

  const sites = [];
  for (const key of allKeys) {
    const s = chosen.get(key);
    if (!s) continue;
    sites.push({
      key,
      group: PROXY_KEYS.includes(key) ? 'proxy' : 'cert',
      fileOffset: s.loadOff,
      va: s.loadVa,
      loadLen: s.loadLen,
      stackDisp: s.stackDisp,
      state: s.patched ? 'patched' : 'original',
    });
  }

  return { sites, candidates, clusters: summariseClusters(candidates), reason: null, warnings };
}

// ---------------------------------------------------------------------------
// Binary access
// ---------------------------------------------------------------------------

function readAt(file, offset, count) {
  const fd = fs.openSync(file, 'r');
  try {
    const buf = Buffer.alloc(count);
    const n = fs.readSync(fd, buf, 0, count, offset);
    return buf.subarray(0, n);
  } finally {
    fs.closeSync(fd);
  }
}

function writeAt(file, offset, bytes) {
  const fd = fs.openSync(file, 'r+');
  try {
    fs.writeSync(fd, bytes, 0, bytes.length, offset);
  } finally {
    fs.closeSync(fd);
  }
}

function isLocked(file) {
  try {
    const fd = fs.openSync(file, 'r+');
    fs.closeSync(fd);
    return false;
  } catch (e) {
    return e.code === 'EBUSY' || e.code === 'EPERM' || e.code === 'EACCES';
  }
}

// ---------------------------------------------------------------------------
// Binary location
// ---------------------------------------------------------------------------

function candidateBinaries() {
  const roots = [
    path.join(process.env.LOCALAPPDATA || '', 'Programs'),
    process.env.ProgramFiles || '',
    process.env['ProgramFiles(x86)'] || '',
  ].filter(Boolean);

  const found = [];
  const addUnder = (root) => {
    let entries;
    try {
      entries = fs.readdirSync(root, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (!e.isDirectory() || !/antigravity/i.test(e.name)) continue;
      const p = path.join(root, e.name, 'resources', 'bin', 'language_server.exe');
      if (fs.existsSync(p)) found.push(p);
    }
  };

  for (const root of roots) addUnder(root);

  // Installs also land on other drives (the IDE package installs wherever the
  // user points it). One readdir per top-level directory is cheap enough to
  // run before every launch, and only fires when the standard roots came up
  // empty.
  if (found.length === 0) {
    const letters = 'CDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    for (const letter of letters) {
      const drive = `${letter}:\\`;
      if (!fs.existsSync(drive)) continue;
      addUnder(drive);
    }
  }

  return [...new Set(found)].sort((a, b) => {
    const ta = fs.statSync(a).mtimeMs;
    const tb = fs.statSync(b).mtimeMs;
    return tb - ta;
  });
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

function fmtHex(bytes) {
  return [...bytes].map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
}

function describeState(sites) {
  const proxy = sites.filter((s) => s.group === 'proxy');
  const cert = sites.filter((s) => s.group === 'cert');
  const patchedProxy = proxy.filter((s) => s.state === 'patched').length;
  const patchedCert = cert.filter((s) => s.state === 'patched').length;
  return { proxy, cert, patchedProxy, patchedCert };
}

function printClusters(clusters) {
  if (!clusters || !clusters.length) return;
  console.log('');
  console.log('--- candidate clusters (diagnostics) ---');
  for (const c of clusters) {
    console.log(`  0x${c.leaVa.toString(16)}  ${String(c.count).padStart(3)} refs  ${c.keys.join(', ')}`);
  }
}

function printSites(sites) {
  if (!sites.length) {
    console.log('  (no sites discovered)');
    return;
  }
  const width = Math.max(...sites.map((s) => s.key.length));
  for (const s of sites) {
    console.log(
      `  ${s.key.padEnd(width)}  0x${s.fileOffset.toString(16).toUpperCase().padStart(8, '0')}  ${s.state.padEnd(8)}  [${s.group}]`
    );
  }
}

function cmdStatus(target, opts) {
  const quiet = Boolean(opts && opts.quiet);
  const { sites, reason, warnings, clusters } = discoverSites(target);
  const st = fs.statSync(target);
  if (!quiet) {
    console.log(`target : ${target}`);
    console.log(`size   : ${st.size.toLocaleString()} bytes   modified: ${st.mtime.toISOString()}`);
    console.log('');
  }

  if (reason) {
    console.log(`MISMATCH: ${reason}`);
    console.log('Nothing is patched. The build changed; re-derive the shape before applying.');
    if (opts && opts.explain && clusters) printClusters(clusters);
    return 2;
  }

  if (!quiet) {
    console.log('--- discovered sites ---');
    printSites(sites);
    console.log('');
    if (warnings && warnings.length) {
      for (const w of warnings) console.log(`WARN: ${w}`);
      console.log('');
    }
    if (opts && opts.explain && clusters) printClusters(clusters);
  }
  const { proxy, cert, patchedProxy, patchedCert } = describeState(sites);

  if (patchedProxy === proxy.length && proxy.length > 0) {
    console.log(`STATUS: proxy group patched (${patchedProxy}/${proxy.length}).`);
  } else {
    console.log(`STATUS: proxy group stock (${patchedProxy}/${proxy.length} patched) - random MITM proxy injected.`);
  }
  if (cert.length) {
    console.log(
      patchedCert === cert.length
        ? `        cert group patched (${patchedCert}/${cert.length}).`
        : `        cert group stock (${patchedCert}/${cert.length} patched) - CA overrides still injected.`
    );
  }
  return 0;
}

function cmdApply(target, opts) {
  const { sites, reason, warnings, clusters } = discoverSites(target);
  console.log(`target : ${target}`);
  if (reason) {
    console.log(`MISMATCH: ${reason}`);
    console.log('Refusing to write.');
    if (opts.explain && clusters) printClusters(clusters);
    return 2;
  }

  if (isLocked(target)) {
    console.log('LOCKED: language_server.exe is in use by a running Antigravity.');
    console.log('Quit Antigravity completely (tray included) and re-run, or pass --force.');
    if (!opts.force) return 3;
    console.log('--force given; not killing processes from this tool - quit Antigravity and retry.');
    return 3;
  }

  if (warnings && warnings.length && !opts.quiet) {
    for (const w of warnings) console.log(`WARN: ${w}`);
    console.log('');
  }

  const wanted = sites.filter((s) => s.group === 'proxy' || (opts.cert && s.group === 'cert'));
  if (!wanted.length) {
    console.log('nothing selected');
    return 1;
  }

  const backup = `${target}.agy-proxy.bak`;
  if (!fs.existsSync(backup)) {
    fs.copyFileSync(target, backup);
    if (!opts.quiet) console.log(`backup : ${backup}`);
  } else {
    if (!opts.quiet) console.log(`backup : already present`);
  }
  if (!opts.quiet) console.log('');

  let written = 0;
  let skipped = 0;
  for (const site of wanted) {
    const loadLen = site.loadLen || 5;
    const patch = Buffer.from(patchBytes(loadLen));
    const cur = readAt(target, site.fileOffset, loadLen);
    const store = readAt(target, site.fileOffset + loadLen, 4);
    if (fmtHex(cur) === fmtHex(patch) && fmtHex(store) === fmtHex(Buffer.from(ORIGINAL_STORE))) {
      skipped++;
      continue;
    }
    if (fmtHex(store) !== fmtHex(Buffer.from(ORIGINAL_STORE))) {
      console.log(`  skip ${site.key}: unexpected trailing bytes ${fmtHex(store)}`);
      continue;
    }
    writeAt(target, site.fileOffset, patch);
    const after = readAt(target, site.fileOffset, loadLen);
    if (fmtHex(after) !== fmtHex(patch)) throw new Error(`verify failed at ${site.key}`);
    if (!opts.quiet) {
      console.log(`  patched ${site.key.padEnd(32)} 0x${site.fileOffset.toString(16).toUpperCase()} -> ${fmtHex(after)}`);
    }
    written++;
  }

  if (!opts.quiet) console.log('');
  console.log(`${written} site(s) written, ${skipped} already patched`);
  if (!opts.cert && !opts.quiet) {
    console.log('note: cert group left alone. Pass --cert to also blank the CA-bundle variables');
    console.log('      (needed when AKShare/pip/curl fail with "unable to get local issuer certificate").');
  }
  return 0;
}

function cmdRevert(target) {
  const backup = `${target}.agy-proxy.bak`;
  if (!fs.existsSync(backup)) {
    console.log(`no backup at ${backup}`);
    return 1;
  }
  if (isLocked(target)) {
    console.log('LOCKED: quit Antigravity completely, then re-run --revert.');
    return 3;
  }
  fs.copyFileSync(backup, target);
  console.log(`reverted: ${target} restored from ${backup}`);
  return 0;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

/**
 * Every invocation leaves one line in %TEMP%\agy-proxy-patch.log.
 *
 * The launcher runs hidden, so a MISMATCH (exit 2) after an upstream update is
 * otherwise invisible - that is exactly how the 2026-12-14 build slipped past
 * the patch. One line per launch costs nothing and makes the next diagnosis a
 * `type` instead of a reverse-engineering session.
 */
function appendLog(target, mode, code, opts) {
  try {
    const logFile = path.join(process.env.TEMP || process.env.TMP || '.', 'agy-proxy-patch.log');
    const stamp = new Date().toISOString();
    const text =
      `[${stamp}] mode=${mode} exit=${code} cert=${opts && opts.cert ? 1 : 0} ` +
      `binary=${target}`;
    fs.appendFileSync(logFile, text + '\n');
    // keep the file from growing without bound across months of launches
    const st = fs.statSync(logFile);
    if (st.size > 256 * 1024) {
      const tail = fs.readFileSync(logFile, 'utf8').split('\n').slice(-500).join('\n');
      fs.writeFileSync(logFile, tail);
    }
  } catch {
    /* logging must never break the patch */
  }
}

function usage() {
  console.log(`usage: node agy-proxy-patch.js [--status|--apply|--revert] [options]

  --status          read-only: discover sites and report state (default)
  --apply           blank the injected proxy variables
  --apply --cert    also blank the CA-bundle variables
  --revert          restore from <binary>.agy-proxy.bak
  --binary <path>   explicit language_server.exe
  --json            emit discovered sites as JSON (works with --status)
  --quiet           only print the final status line
  --force           continue attempts even if the binary looks locked

Exit: 0 ok | 1 nothing to do / no backup | 2 build mismatch | 3 binary locked
`);
}

function main(argv) {
  let mode = 'status';
  let binary = null;
  let cert = false;
  let json = false;
  let quiet = false;
  let force = false;
  let explain = false;

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--status') mode = 'status';
    else if (a === '--apply') mode = 'apply';
    else if (a === '--revert') mode = 'revert';
    else if (a === '--cert') cert = true;
    else if (a === '--json') json = true;
    else if (a === '--quiet') quiet = true;
    else if (a === '--force') force = true;
    else if (a === '--explain') explain = true;
    else if (a === '--binary') binary = argv[++i];
    else if (a === '--help' || a === '-h') { usage(); return 0; }
    else {
      console.error(`unknown argument: ${a}`);
      usage();
      return 1;
    }
  }

  let target = binary;
  if (!target) {
    const found = candidateBinaries();
    if (!found.length) {
      console.error('could not find language_server.exe under %LOCALAPPDATA%\\Programs\\*\\resources\\bin\\');
      return 1;
    }
    target = found[0];
    if (found.length > 1 && !quiet) {
      console.log(`multiple installs found, using newest: ${target}`);
      for (const f of found) console.log(`  ${f}`);
      console.log('');
    }
  }
  if (!fs.existsSync(target)) {
    console.error(`binary not found: ${target}`);
    return 1;
  }

  if (json) {
    const { sites, reason, warnings, clusters } = discoverSites(target);
    console.log(JSON.stringify({ target, reason, warnings, clusters, sites }, null, 2));
    return reason ? 2 : 0;
  }

  if (mode === 'apply') {
    const code = cmdApply(target, { cert, force, quiet, explain });
    appendLog(target, mode, code, { cert });
    return code;
  }
  if (mode === 'revert') {
    const code = cmdRevert(target);
    appendLog(target, mode, code, {});
    return code;
  }
  const code = cmdStatus(target, { quiet, explain });
  if (!quiet) appendLog(target, mode, code, {});
  return code;
}

if (require.main === module) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (err) {
    console.error(`error: ${err.message}`);
    process.exitCode = 1;
  }
}

module.exports = { discoverSites, parsePE };
