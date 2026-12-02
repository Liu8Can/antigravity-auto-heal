import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

export const C = {
  paper: "#EFE9DD",
  paper2: "#F7F3EA",
  ink: "#15120F",
  red: "#DE3B26",
  grey: "#8F877A",
  faint: "#CFC7B8",
};

export const serif = '"Noto Serif SC","Source Han Serif SC",SimSun,serif';
export const sans = '"Noto Sans SC","Microsoft YaHei",sans-serif';
export const mono = '"Cascadia Code",Consolas,"Noto Sans SC",monospace';

export const BEAT = 18; // 100 BPM at 30 fps — every cut lands on a beat

export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: out } as const;
export const lin = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const p = (frame: number, at: number, dur = 16) =>
  interpolate(frame, [at, at + dur], [0, 1], clamp);

/** Text line that slides up out of a mask. */
export const Line: React.FC<{
  at: number;
  dur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ at, dur = 16, children, style }) => {
  const frame = useCurrentFrame();
  const v = p(frame, at, dur);
  return (
    <div style={{ overflow: "hidden", padding: "0.08em 0 0.16em", margin: "-0.08em 0 -0.16em", ...style }}>
      <div style={{ translate: `0px ${(1 - v) * 115}%` }}>{children}</div>
    </div>
  );
};

const Grain: React.FC<{ blend?: "multiply" | "screen"; opacity?: number }> = ({
  blend = "multiply",
  opacity = 0.16,
}) => (
  <svg
    width="100%"
    height="100%"
    style={{ position: "absolute", inset: 0, opacity, mixBlendMode: blend, pointerEvents: "none" }}
  >
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={7} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#grain)" />
  </svg>
);

/** Full-frame stage: flat colour, slow push-in so nothing is ever static, paper grain on top. */
export const Stage: React.FC<{
  bg?: string;
  color?: string;
  dur: number;
  children: React.ReactNode;
}> = ({ bg = C.paper, color = C.ink, dur, children }) => {
  const frame = useCurrentFrame();
  const dark = bg !== C.paper;
  return (
    <AbsoluteFill style={{ backgroundColor: bg, color, fontFamily: sans, overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: interpolate(frame, [0, dur], [1, 1.035], lin) }}>{children}</AbsoluteFill>
      <Grain blend={dark ? "screen" : "multiply"} opacity={dark ? 0.07 : 0.16} />
    </AbsoluteFill>
  );
};

/** 朱文印章：右列「自愈」左列「汉化」，边缘用位移滤镜做出印泥的毛边。 */
export const Seal: React.FC<{ size?: number; at: number; style?: React.CSSProperties }> = ({
  size = 260,
  at,
  style,
}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const hit = interpolate(frame, [at, at + 5], [2.3, 1], { ...lin, easing: Easing.in(Easing.cubic) });
  return (
    <div
      style={{
        width: size,
        height: size,
        scale: hit,
        rotate: "-7deg",
        opacity: interpolate(frame, [at, at + 3], [0, 1], lin),
        ...style,
      }}
    >
      <svg width={size} height={size} viewBox="0 0 260 260">
        <filter id="rough">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={3} seed={11} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={7} />
        </filter>
        <g filter="url(#rough)">
          <rect x={10} y={10} width={240} height={240} rx={16} fill={C.red} />
          <rect x={24} y={24} width={212} height={212} rx={8} fill="none" stroke={C.paper} strokeWidth={4} />
          <g fill={C.paper} fontFamily={serif} fontWeight={900} fontSize={92} textAnchor="middle">
            <text x={182} y={118}>自</text>
            <text x={182} y={214}>愈</text>
            <text x={80} y={118}>汉</text>
            <text x={80} y={214}>化</text>
          </g>
        </g>
      </svg>
    </div>
  );
};

/** Small mono label with a red square bullet. */
export const Tag: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; color?: string }> = ({
  children,
  style,
  color = C.red,
}) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: mono, fontSize: 30, letterSpacing: 3, ...style }}>
    <div style={{ width: 18, height: 18, backgroundColor: color }} />
    {children}
  </div>
);
