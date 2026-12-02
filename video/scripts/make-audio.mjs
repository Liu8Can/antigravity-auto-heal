// Synthesizes the soundtrack for the intro video — no samples, no dependencies.
// 100 BPM (one beat = 18 frames at 30 fps), so every hit lines up with a cut in src/Root.tsx.
//   node scripts/make-audio.mjs  ->  out/audio.wav
import { mkdirSync, writeFileSync } from "node:fs";

const SR = 44100;
const FPS = 30;
const TOTAL_FRAMES = 1260;
const N = Math.ceil((TOTAL_FRAMES / FPS) * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);
const sec = (frame) => frame / FPS;

let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32) * 2 - 1;

const add = (t0, dur, fn, pan = 0) => {
  const start = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  const gl = Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < len; i++) {
    const k = start + i;
    if (k < 0 || k >= N) continue;
    const v = fn(i / SR, i);
    L[k] += v * gl * 1.414;
    R[k] += v * gr * 1.414;
  }
};

// --- instruments -----------------------------------------------------------
const kick = (t0, amp = 0.42) => {
  let ph = 0;
  add(t0, 0.3, (t) => {
    const f = 46 + 90 * Math.exp(-t * 38);
    ph += (2 * Math.PI * f) / SR;
    return Math.sin(ph) * Math.exp(-t * 13) * amp;
  });
};

const thud = (t0, amp = 0.85) => {
  let ph = 0;
  let lp = 0;
  add(t0, 0.9, (t) => {
    const f = 34 + 70 * Math.exp(-t * 22);
    ph += (2 * Math.PI * f) / SR;
    lp += 0.06 * (rnd() - lp);
    return (Math.sin(ph) * Math.exp(-t * 5) + lp * 2.2 * Math.exp(-t * 28)) * amp;
  });
};

const tick = (t0, amp = 0.1, freq = 2100, pan = 0) => {
  add(
    t0,
    0.05,
    (t) => (Math.sin(2 * Math.PI * freq * t) * 0.7 + rnd() * 0.3) * Math.exp(-t * 130) * amp,
    pan,
  );
};

const whoosh = (t0, dur, amp = 0.28) => {
  let lp = 0;
  add(t0, dur, (t) => {
    const x = t / dur;
    const cutoff = 0.02 + 0.35 * x * x;
    lp += cutoff * (rnd() - lp);
    return lp * Math.sin(Math.PI * x) ** 2 * amp * 3;
  });
};

const NOTE = { A1: 55, C2: 65.41, F1: 43.65, G1: 49, E2: 82.41 };
/** Soft chord pad: root, fifth, octave and a third two octaves up. */
const pad = (t0, dur, root, minor, amp = 0.075) => {
  const third = root * 4 * (minor ? 1.1892 : 1.2599);
  const partials = [
    [root, 1.0],
    [root * 2, 0.55],
    [root * 3, 0.32],
    [root * 4, 0.3],
    [third, 0.22],
    [root * 6, 0.14],
  ];
  add(t0 - 0.15, dur + 0.5, (t) => {
    const env = Math.min(1, t / 0.5) * Math.min(1, Math.max(0, (dur + 0.5 - t) / 0.6));
    const trem = 0.85 + 0.15 * Math.sin(2 * Math.PI * 0.4 * t);
    let v = 0;
    for (const [f, a] of partials) v += Math.sin(2 * Math.PI * f * t) * a;
    return v * env * trem * amp;
  });
};

// --- score (frame numbers mirror the scenes) --------------------------------
const BEAT = 18;
const scenes = [
  { name: "Wall", at: 0, len: 144, root: NOTE.A1, minor: true },
  { name: "Loop", at: 144, len: 126, root: NOTE.A1, minor: true },
  { name: "Title", at: 270, len: 108, root: NOTE.F1, minor: false },
  { name: "Ruler", at: 378, len: 252, root: NOTE.C2, minor: false },
  { name: "Guards", at: 630, len: 288, root: NOTE.G1, minor: false },
  { name: "Dict", at: 918, len: 162, root: NOTE.F1, minor: false },
  { name: "Outro", at: 1080, len: 180, root: NOTE.A1, minor: true },
];
for (const s of scenes) pad(sec(s.at), sec(s.len), s.root, s.minor);

// Wall: the update tears through, then the slab lands
whoosh(sec(50), sec(44));
thud(sec(90), 0.7);

// Loop: pulse + counter ticks that speed up with the ring
for (let f = 144; f < 270; f += BEAT) kick(sec(f));
{
  const turns = (frame) => {
    const t = Math.max(0, frame - 18) / 30;
    return 0.3 * t + 0.25 * t * t;
  };
  let last = 1;
  for (let f = 0; f < 126; f++) {
    const c = 1 + Math.floor(turns(f) * 2);
    if (c !== last) tick(sec(144 + f), 0.11, 1700, 0.4);
    last = c;
  }
}

// Title: big hit, then one hit per tagline
thud(sec(270), 1);
for (let i = 0; i < 3; i++) kick(sec(270 + BEAT * (2 + i)), 0.5);

// Ruler: pulse, a tick as the playhead crosses each stage, stamp at the end
for (let f = 378; f < 378 + 198; f += BEAT) kick(sec(f), 0.36);
[2, 12, 22, 32, 42].forEach((ms, i) => tick(sec(378 + 54 + (ms / 50) * 126), 0.16, 1500 + i * 180, -0.5 + i * 0.25));
thud(sec(378 + 198), 1);

// Guards: pulse, a hit on every numeral roll, a slam on "熔断"
for (let f = 630; f < 918; f += BEAT) kick(sec(f), 0.36);
for (let i = 1; i < 4; i++) thud(sec(630 + 72 * i), 0.55);
thud(sec(630 + 144 + 30), 0.6);

// Dict: pulse + one tick per new entry
for (let f = 918; f < 1080; f += BEAT) kick(sec(f), 0.32);
for (let i = 0; i < 8; i++) tick(sec(918 + 30 + i * 12), 0.13, 1900 + (i % 4) * 150, i < 4 ? -0.3 : 0.3);

// Outro: hit on the cut, final stamp
thud(sec(1080), 0.9);
thud(sec(1080 + 90), 1);

// --- master: soft clip, fades, 16-bit WAV ------------------------------------
const fadeOut = 1.6 * SR;
let peak = 0;
for (let i = 0; i < N; i++) {
  const g = Math.min(1, i / (0.05 * SR)) * Math.min(1, (N - i) / fadeOut);
  L[i] = Math.tanh(L[i] * 1.3) * g;
  R[i] = Math.tanh(R[i] * 1.3) * g;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.85 / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + N * 4, 4);
buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(L[i] * norm * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(R[i] * norm * 32767), 46 + i * 4);
}
mkdirSync("out", { recursive: true });
writeFileSync("out/audio.wav", buf);
console.log(`out/audio.wav  ${(N / SR).toFixed(1)} s  peak ${peak.toFixed(2)}`);
