import React from "react";
import { Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { C, Line, lin, mono, out, p, serif, Stage, Tag } from "../theme";

export const GUARD_LEN = 72;

const Demo1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
      <div style={{ border: `4px solid ${C.ink}`, padding: "24px 32px", width: 520, opacity: p(f, 8, 8) }}>
        <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 42 }}>app.asar.bak</div>
        <div style={{ fontSize: 28, color: C.grey, marginTop: 6 }}>官方原版 · 只读母本</div>
      </div>
      <div style={{ width: 8, marginLeft: 60, backgroundColor: C.red, height: p(f, 18, 12) * 90 }} />
      <div
        style={{
          backgroundColor: C.ink,
          color: C.paper,
          padding: "24px 32px",
          width: 520,
          clipPath: `inset(0px ${(1 - p(f, 28, 12)) * 100}% 0px 0px)`,
        }}
      >
        <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 42 }}>app.asar</div>
        <div style={{ fontSize: 28, opacity: 0.7, marginTop: 6 }}>每次都从母本重新生成</div>
      </div>
    </div>
  );
};

const Demo2: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [8, 52], [1, 100], { ...lin, easing: Easing.in(Easing.quad) }));
  const big: React.CSSProperties = { fontFamily: serif, fontWeight: 900, fontSize: 190, lineHeight: 1.05, fontVariantNumeric: "tabular-nums" };
  return (
    <div style={{ width: 520, opacity: p(f, 6, 8) }}>
      <div style={{ fontFamily: mono, fontSize: 30, letterSpacing: 4, color: C.grey }}>执行次数</div>
      <div style={big}>{n}</div>
      <div style={{ height: 4, backgroundColor: C.ink, margin: "18px 0 26px" }} />
      <div style={{ fontFamily: mono, fontSize: 30, letterSpacing: 4, color: C.grey }}>注入次数</div>
      <div style={{ ...big, color: C.red }}>1</div>
    </div>
  );
};

const Demo3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: 560 }}>
      <div
        style={{
          backgroundColor: "#E2DBCD",
          padding: "28px 32px",
          fontFamily: mono,
          fontSize: 34,
          lineHeight: 1.7,
          opacity: p(f, 6, 8),
        }}
      >
        <div>const menuMap = {"{"}</div>
        <div>
          &nbsp;&nbsp;
          <span
            style={{
              backgroundImage: `linear-gradient(${C.red}, ${C.red})`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "0 100%",
              backgroundSize: `${p(f, 14, 10) * 100}% 6px`,
              color: f >= 14 ? C.red : C.ink,
            }}
          >
            "File": "文件",,
          </span>
        </div>
        <div>{"};"}</div>
      </div>
      {f >= 30 && (
        <div
          style={{
            marginTop: 26,
            backgroundColor: C.red,
            color: C.paper,
            fontFamily: serif,
            fontWeight: 900,
            fontSize: 68,
            padding: "14px 32px",
            transformOrigin: "left center",
            scale: interpolate(f, [30, 35], [1.5, 1], { ...lin, easing: Easing.in(Easing.cubic) }),
          }}
        >
          熔断 · 放弃写入
        </div>
      )}
      <div style={{ marginTop: 24, fontSize: 32, color: C.grey, opacity: p(f, 42, 10) }}>
        主程序 <span style={{ fontFamily: mono, color: C.ink }}>app.asar</span> 一个字节未动
      </div>
    </div>
  );
};

const Demo4: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: 600 }}>
      <div style={{ fontFamily: mono, fontSize: 50, color: C.grey, opacity: p(f, 6, 8) }}>Open Links In</div>
      <div style={{ height: 4, backgroundColor: C.ink, margin: "22px 0 26px", width: `${p(f, 8, 12) * 100}%` }} />
      <div style={{ position: "relative", display: "inline-block", opacity: p(f, 14, 8) }}>
        <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 76, color: C.grey }}>打开 Links In</span>
        <div
          style={{
            position: "absolute",
            left: -8,
            top: "54%",
            height: 10,
            backgroundColor: C.red,
            width: `calc(${p(f, 24, 10) * 100}% + 16px)`,
          }}
        />
      </div>
      <Line at={38} style={{ fontFamily: serif, fontWeight: 900, fontSize: 92, marginTop: 14 }}>
        链接打开方式
      </Line>
    </div>
  );
};

const GUARDS = [
  { t: "纯净母本", d: "永远从官方原版出发，绝不在改过的代码上叠加。", Demo: Demo1 },
  { t: "幂等注入", d: "每个注入点自带指纹查重，跑一百次也只注入一次。", Demo: Demo2 },
  { t: "语法熔断", d: "打包前逐文件编译检查，有一处报错就整体放弃。", Demo: Demo3 },
  { t: "整句命中", d: "多词短语必须整句命中词典，拒绝半中半英。", Demo: Demo4 },
];

export const Guards: React.FC = () => {
  const frame = useCurrentFrame();
  const idx =
    interpolate(frame, [GUARD_LEN - 2, GUARD_LEN + 10], [0, 1], { ...lin, easing: out }) +
    interpolate(frame, [GUARD_LEN * 2 - 2, GUARD_LEN * 2 + 10], [0, 1], { ...lin, easing: out }) +
    interpolate(frame, [GUARD_LEN * 3 - 2, GUARD_LEN * 3 + 10], [0, 1], { ...lin, easing: out });

  return (
    <Stage dur={GUARD_LEN * 4}>
      <Tag style={{ position: "absolute", left: 140, top: 104 }}>四重防线 · 宁可不改，也不改坏</Tag>

      {/* odometer numeral */}
      <div style={{ position: "absolute", left: 120, top: 210, width: 400, height: 620, overflow: "hidden" }}>
        <div style={{ translate: `0px ${-idx * 620}px` }}>
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              style={{
                height: 620,
                lineHeight: "620px",
                fontFamily: serif,
                fontWeight: 900,
                fontSize: 600,
                color: C.red,
              }}
            >
              {n}
            </div>
          ))}
        </div>
      </div>

      {GUARDS.map(({ t, d, Demo }, i) => (
        <Sequence key={t} from={i * GUARD_LEN} durationInFrames={GUARD_LEN} layout="none">
          <div style={{ position: "absolute", left: 560, top: 300, width: 640 }}>
            <Line at={2} dur={12} style={{ fontFamily: serif, fontWeight: 900, fontSize: 150, lineHeight: 1.15 }}>
              {t}
            </Line>
            <Line at={8} dur={12} style={{ fontSize: 44, lineHeight: 1.5, marginTop: 30, color: "#4A443C" }}>
              {d}
            </Line>
          </div>
          <div style={{ position: "absolute", left: 1240, top: 300 }}>
            <Demo />
          </div>
        </Sequence>
      ))}

      {/* progress */}
      <div style={{ position: "absolute", left: 140, right: 140, bottom: 100, display: "flex", gap: 14 }}>
        {GUARDS.map((g, i) => (
          <div key={g.t} style={{ flex: 1, height: 8, backgroundColor: C.faint }}>
            <div
              style={{
                height: "100%",
                backgroundColor: C.ink,
                width: `${interpolate(frame, [i * GUARD_LEN, (i + 1) * GUARD_LEN], [0, 100], lin)}%`,
              }}
            />
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          right: 140,
          top: 104,
          fontFamily: mono,
          fontSize: 30,
          color: C.grey,
        }}
      >
        {Math.min(4, Math.floor(frame / GUARD_LEN) + 1)} / 4
      </div>
    </Stage>
  );
};
