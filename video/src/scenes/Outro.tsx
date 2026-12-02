import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, Line, lin, mono, p, Seal, serif, Stage } from "../theme";

export const OUTRO_STAMP = 90;

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg={C.ink} color={C.paper} dur={180}>
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 150,
          fontFamily: serif,
          fontWeight: 900,
          fontSize: 210,
          lineHeight: 1.16,
        }}
      >
        <Line at={2}>双击，</Line>
        <Line at={10}>然后忘了它。</Line>
      </div>

      <div
        style={{
          position: "absolute",
          left: 140,
          top: 690,
          fontFamily: mono,
          fontSize: 46,
          display: "flex",
          alignItems: "center",
          gap: 24,
          opacity: p(frame, 30, 12),
        }}
      >
        <span style={{ color: C.red }}>▶</span>
        启动Antigravity(带自动自愈).bat
      </div>

      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          bottom: 84,
          borderTop: `3px solid ${C.paper}`,
          paddingTop: 30,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          clipPath: `inset(0px ${(1 - interpolate(frame, [44, 70], [0, 1], lin)) * 100}% 0px 0px)`,
        }}
      >
        <span style={{ fontFamily: mono, fontSize: 44, fontWeight: 700 }}>
          github.com/Liu8Can/antigravity-auto-heal
        </span>
        <span style={{ fontSize: 30, color: C.grey }}>MIT 开源 · 架构可迁移到多数 Electron 应用</span>
      </div>

      <Seal at={OUTRO_STAMP} size={280} style={{ position: "absolute", right: 170, top: 470 }} />
    </Stage>
  );
};
