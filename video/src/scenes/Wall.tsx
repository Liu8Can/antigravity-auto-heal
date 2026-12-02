import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, inOut, lin, mono, p, sans, serif, Stage } from "../theme";

// Real dictionary entries from tool/runtime/engine.js
const TERMS: [string, string][] = [
  ["设置", "Settings"],
  ["打开文件夹", "Open Folder"],
  ["终端", "Terminal"],
  ["审查策略", "Review Policy"],
  ["添加到对话", "Add to Chat"],
  ["搜索", "Search"],
  ["关闭其他标签页", "Close Other Tabs"],
  ["浏览器", "Browser"],
  ["添加自定义模型", "Add Custom Model"],
  ["链接打开方式", "Open Links In"],
  ["自定义", "Customizations"],
  ["折叠排队消息", "Collapse queued messages"],
  ["添加到允许列表", "Add to allowlist"],
];

const WIPE_START = 54;
const WIPE_END = 90;

const Rows: React.FC<{ lang: 0 | 1 }> = ({ lang }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 7 }).map((_, i) => {
        const dir = i % 2 ? -1 : 1;
        const shift = (i * 4) % TERMS.length;
        const items = [...TERMS.slice(shift), ...TERMS.slice(0, shift)];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: i * 154 - 6,
              left: dir > 0 ? -900 : -200,
              display: "flex",
              gap: 76,
              whiteSpace: "nowrap",
              translate: `${dir * frame * 1.5}px 0px`,
              lineHeight: "154px",
              ...(lang === 0
                ? { fontFamily: serif, fontWeight: 900, fontSize: 116, color: C.ink }
                : { fontFamily: sans, fontWeight: 300, fontSize: 108, color: C.grey }),
            }}
          >
            {[...items, ...items].map((t, k) => (
              <span key={k}>{t[lang]}</span>
            ))}
          </div>
        );
      })}
    </>
  );
};

export const Wall: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [WIPE_START, WIPE_END], [-40, 1960], { ...lin, easing: inOut });
  const slab = p(frame, WIPE_END, 14);

  return (
    <Stage dur={144}>
      <AbsoluteFill style={{ clipPath: `inset(0px 0px 0px ${x}px)` }}>
        <Rows lang={0} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          clipPath: `inset(0px ${1920 - x}px 0px 0px)`,
          opacity: interpolate(frame, [WIPE_END, WIPE_END + 12], [1, 0.38], lin),
        }}
      >
        <Rows lang={1} />
      </AbsoluteFill>

      {/* the update tearing through */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: x - 14,
          width: 28,
          backgroundColor: C.red,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 140,
          top: 96,
          padding: "16px 28px",
          fontFamily: mono,
          fontSize: 32,
          letterSpacing: 2,
          color: C.paper,
          backgroundColor: frame < WIPE_START + 6 ? C.ink : C.red,
          opacity: p(frame, 6, 10),
        }}
      >
        {frame < WIPE_START + 6 ? "Antigravity · 界面已汉化" : "官方静默更新 · app.asar 已被覆盖"}
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 110,
          padding: "44px 110px 60px 140px",
          backgroundColor: C.ink,
          color: C.paper,
          fontFamily: serif,
          fontWeight: 900,
          fontSize: 176,
          lineHeight: 1.16,
          clipPath: `inset(0px ${(1 - slab) * 100}% 0px 0px)`,
        }}
      >
        更新一次，
        <br />
        汉化<span style={{ color: C.red }}>清零</span>。
      </div>
    </Stage>
  );
};
