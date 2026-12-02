import React from "react";
import { useCurrentFrame } from "remotion";
import { C, Line, mono, p, serif, Stage, Tag } from "../theme";

// Real entries from tool/runtime/engine.js
const ENTRIES: [string, string][] = [
  ["Close Other Tabs", "关闭其他标签页"],
  ["Add Custom Model", "添加自定义模型"],
  ["Add Hook Card", "添加钩子卡片"],
  ["Add to allowlist", "添加到允许列表"],
  ["Close Terminal Tab", "关闭终端标签页"],
  ["Add to Chat", "添加到对话"],
  ["Expand long string", "展开长字符串"],
  ["Tab to Jump", "Tab 键跳转"],
];

export const ENTRY_START = 30;
export const ENTRY_STEP = 12;

export const Dict: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage dur={162}>
      <Tag style={{ position: "absolute", left: 140, top: 104 }}>后台自进化</Tag>
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 250,
          fontFamily: serif,
          fontWeight: 900,
          fontSize: 132,
          lineHeight: 1.2,
        }}
      >
        <Line at={2}>新词条，</Line>
        <Line at={8}>自己</Line>
        <Line at={14}>
          <span style={{ color: C.red }}>长</span>出来。
        </Line>
      </div>
      <div
        style={{
          position: "absolute",
          left: 140,
          bottom: 104,
          width: 560,
          fontSize: 34,
          lineHeight: 1.6,
          color: C.grey,
          opacity: p(frame, 40, 14),
        }}
      >
        后台比对新版多出的界面文本，
        <br />
        对齐术语后写入增量词库。
      </div>

      {/* dictionary page */}
      <div
        style={{
          position: "absolute",
          left: 790,
          top: 96,
          width: 1010,
          height: 880,
          backgroundColor: C.paper2,
          border: `3px solid ${C.ink}`,
          boxShadow: `18px 18px 0 ${C.ink}`,
          rotate: "-1.6deg",
          padding: "40px 54px",
          translate: `0px ${(1 - p(frame, 6, 20)) * 140}px`,
          opacity: p(frame, 6, 10),
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            borderBottom: `4px solid ${C.ink}`,
            paddingBottom: 18,
            fontFamily: mono,
          }}
        >
          <span style={{ fontSize: 40, fontWeight: 700 }}>custom_dict.json</span>
          <span style={{ fontSize: 26, color: C.grey }}>用户数据目录 · 官方更新不清空</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 50, marginTop: 14 }}>
          {ENTRIES.map(([en, zh], i) => {
            // fill column by column like a printed dictionary
            const order = i < 4 ? i * 2 : (i - 4) * 2 + 1;
            const at = ENTRY_START + i * ENTRY_STEP;
            const v = p(frame, at, 10);
            return (
              <div
                key={en}
                style={{
                  order,
                  padding: "24px 0 22px",
                  borderBottom: `1px solid ${C.faint}`,
                  opacity: frame >= at ? 1 : 0,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 17,
                      backgroundColor: C.red,
                      color: C.paper,
                      fontFamily: serif,
                      fontWeight: 900,
                      fontSize: 22,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      scale: 0.4 + v * 0.6,
                    }}
                  >
                    新
                  </span>
                  <span style={{ fontFamily: mono, fontSize: 28, color: C.grey }}>{en}</span>
                </div>
                <div
                  style={{
                    fontFamily: serif,
                    fontWeight: 900,
                    fontSize: 54,
                    marginTop: 8,
                    clipPath: `inset(0px ${(1 - v) * 100}% 0px 0px)`,
                  }}
                >
                  {zh}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Stage>
  );
};
