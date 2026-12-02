import React from "react";
import { useCurrentFrame } from "remotion";
import { C, Line, mono, p, serif, Stage, Tag } from "../theme";

const R = 360;
const CX = 1390;
const CY = 540;
const CIRC = 2 * Math.PI * R;
const PHRASE = "下载汉化包 → 关闭软件 → 找安装路径 → 粘贴覆盖 → ";

/** Shared with scripts/make-audio.mjs so the ticks land on the counter. */
export const loopTurns = (frame: number) => {
  const t = Math.max(0, frame - 18) / 30;
  return 0.3 * t + 0.25 * t * t;
};

export const Loop: React.FC = () => {
  const frame = useCurrentFrame();
  const turns = loopTurns(frame);
  const count = 1 + Math.floor(turns * 2);

  return (
    <Stage dur={126}>
      <Tag style={{ position: "absolute", left: 140, top: 104, opacity: p(frame, 0, 8) }}>传统汉化方案</Tag>

      <div
        style={{
          position: "absolute",
          left: 140,
          top: 250,
          fontFamily: serif,
          fontWeight: 900,
          fontSize: 164,
          lineHeight: 1.2,
        }}
      >
        <Line at={2}>每次更新，</Line>
        <Line at={8}>手动重来</Line>
        <Line at={14}>一遍。</Line>
      </div>
      <div
        style={{
          position: "absolute",
          left: 140,
          bottom: 110,
          fontSize: 44,
          color: C.grey,
          opacity: p(frame, 36, 14),
        }}
      >
        而官方每 <span style={{ color: C.ink, fontWeight: 700 }}>3 – 5 天</span> 静默更新一次
      </div>

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <path
            id="ring"
            d={`M ${CX - R},${CY} a ${R},${R} 0 1,1 ${2 * R},0 a ${R},${R} 0 1,1 ${-2 * R},0`}
          />
        </defs>
        <circle cx={CX} cy={CY} r={R + 92} fill="none" stroke={C.faint} strokeWidth={2} />
        <circle cx={CX} cy={CY} r={R - 28} fill="none" stroke={C.faint} strokeWidth={2} />
        <g transform={`rotate(${turns * 360} ${CX} ${CY})`} opacity={p(frame, 6, 14)}>
          <text fontFamily={serif} fontWeight={900} fontSize={74} fill={C.ink}>
            <textPath href="#ring" textLength={CIRC - 6} lengthAdjust="spacing">
              {PHRASE}
            </textPath>
          </text>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: CX - 300,
          top: CY - 190,
          width: 600,
          textAlign: "center",
          opacity: p(frame, 14, 10),
        }}
      >
        <div style={{ fontFamily: mono, fontSize: 34, letterSpacing: 6, color: C.grey }}>重来次数</div>
        <div
          style={{
            fontFamily: serif,
            fontWeight: 900,
            fontSize: 300,
            lineHeight: 1.05,
            color: C.red,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {String(count).padStart(2, "0")}
        </div>
      </div>
    </Stage>
  );
};
