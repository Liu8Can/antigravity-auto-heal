import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, Line, lin, mono, p, Seal, serif, Stage, Tag } from "../theme";

const X0 = 140;
const X1 = 1780;
const Y = 690;
const PLAY_START = 54;
const PLAY_END = 180;
export const STAMP_AT = 198;

const xAt = (ms: number) => X0 + (ms / 50) * (X1 - X0);

export const STAGES = [
  { ms: 2, t: "检测", d: "发现官方已更新" },
  { ms: 12, t: "母本", d: "刷新 app.asar.bak" },
  { ms: 22, t: "注入", d: "引擎 + 主进程钩子" },
  { ms: 32, t: "门禁", d: "语法编译全部通过" },
  { ms: 42, t: "写入", d: "原子改名落盘" },
];
export const stageFrame = (ms: number) => PLAY_START + (ms / 50) * (PLAY_END - PLAY_START);

export const Ruler: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = interpolate(frame, [PLAY_START, PLAY_END], [0, 50], lin);
  const px = xAt(ms);
  const shake = frame >= STAMP_AT && frame < STAMP_AT + 6 ? (frame % 2 ? 5 : -5) : 0;

  return (
    <Stage dur={252}>
      <div style={{ position: "absolute", inset: 0, translate: `${shake}px ${-shake / 2}px` }}>
        <Tag style={{ position: "absolute", left: 140, top: 104, opacity: p(frame, 0, 8) }}>
          启动Antigravity(带自动自愈).bat
        </Tag>

        <div
          style={{
            position: "absolute",
            left: 140,
            top: 180,
            fontFamily: serif,
            fontWeight: 900,
            fontSize: 150,
            lineHeight: 1.18,
          }}
        >
          <Line at={2}>双击启动，</Line>
          <Line at={10}>
            它<span style={{ color: C.red }}>自己修好</span>。
          </Line>
        </div>

        {/* ruler */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <line
            x1={X0}
            y1={Y}
            x2={X0 + (X1 - X0) * p(frame, 26, 24)}
            y2={Y}
            stroke={C.ink}
            strokeWidth={4}
          />
          {Array.from({ length: 51 }).map((_, i) => {
            const major = i % 10 === 0;
            const shown = p(frame, 26 + i * 0.45, 6);
            return (
              <g key={i} opacity={shown}>
                <line
                  x1={xAt(i)}
                  y1={Y}
                  x2={xAt(i)}
                  y2={Y - (major ? 34 : i % 5 === 0 ? 22 : 12)}
                  stroke={C.ink}
                  strokeWidth={major ? 4 : 2}
                />
                {major && (
                  <text
                    x={xAt(i)}
                    y={Y - 48}
                    fontFamily={mono}
                    fontSize={28}
                    fill={C.grey}
                    textAnchor={i === 0 ? "start" : i === 50 ? "end" : "middle"}
                  >
                    {i} ms
                  </text>
                )}
              </g>
            );
          })}
          {/* elapsed */}
          <line x1={X0} y1={Y} x2={px} y2={Y} stroke={C.red} strokeWidth={10} opacity={frame >= PLAY_START ? 1 : 0} />
        </svg>

        {/* playhead */}
        {frame >= PLAY_START && (
          <div style={{ position: "absolute", left: px - 3, top: Y - 14, width: 6, height: 200, backgroundColor: C.red }} />
        )}

        {STAGES.map((s) => {
          const at = stageFrame(s.ms);
          const v = p(frame, at, 10);
          return (
            <div
              key={s.t}
              style={{
                position: "absolute",
                left: xAt(s.ms) + 22,
                top: Y + 44,
                opacity: frame >= at ? 1 : 0,
                clipPath: `inset(0px ${(1 - v) * 100}% 0px 0px)`,
              }}
            >
              <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 84, lineHeight: 1.1 }}>{s.t}</div>
              <div style={{ fontSize: 30, color: C.grey, marginTop: 10, whiteSpace: "nowrap" }}>{s.d}</div>
            </div>
          );
        })}

        <div
          style={{
            position: "absolute",
            left: 140,
            bottom: 84,
            fontSize: 44,
            opacity: p(frame, STAMP_AT + 8, 12),
          }}
        >
          整包注入与校验约 <span style={{ fontFamily: mono, fontWeight: 700, color: C.red }}>50 ms</span>
          ，全程不需要你动手。
        </div>

        <Seal at={STAMP_AT} size={300} style={{ position: "absolute", right: 150, top: 150 }} />
      </div>
    </Stage>
  );
};
