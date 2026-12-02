import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { BEAT, C, Line, lin, mono, p, serif, Stage } from "../theme";

export const Title: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg={C.red} color={C.paper} dur={108}>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 70,
          fontFamily: serif,
          fontWeight: 900,
          fontSize: 560,
          lineHeight: 1,
          letterSpacing: -10,
          transformOrigin: "left center",
          scale: interpolate(frame, [0, 7], [1.22, 1], { ...lin, easing: Easing.out(Easing.cubic) }),
        }}
      >
        自愈
      </div>

      <div style={{ position: "absolute", left: 1290, top: 196, width: 520 }}>
        <Line at={10} style={{ fontFamily: mono, fontWeight: 700, fontSize: 84, letterSpacing: -2 }}>
          Auto-Heal
        </Line>
        <div
          style={{
            height: 6,
            backgroundColor: C.paper,
            margin: "26px 0 30px",
            width: `${p(frame, 14, 18) * 100}%`,
          }}
        />
        <Line at={18} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.4 }}>
          Antigravity
        </Line>
        <Line at={22} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.4 }}>
          无感自愈汉化体系
        </Line>
      </div>

      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          bottom: 104,
          display: "flex",
          justifyContent: "space-between",
          borderTop: `4px solid ${C.paper}`,
          paddingTop: 34,
          fontFamily: serif,
          fontWeight: 900,
          fontSize: 76,
        }}
      >
        {["零人工介入", "启动即自愈", "后台自进化"].map((t, i) => (
          <Line key={t} at={BEAT * (2 + i)} dur={10}>
            {t}
          </Line>
        ))}
      </div>
    </Stage>
  );
};
