import React from "react";
import { Composition, Series } from "remotion";
import { Wall } from "./scenes/Wall";
import { Loop } from "./scenes/Loop";
import { Title } from "./scenes/Title";
import { Ruler } from "./scenes/Ruler";
import { Guards } from "./scenes/Guards";
import { Dict } from "./scenes/Dict";
import { Outro } from "./scenes/Outro";

// Hard cuts only; every duration is a multiple of 18 frames (one beat at 100 BPM).
// 144 + 126 + 108 + 252 + 288 + 162 + 180 = 1260 frames = 42 s
const Intro: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={144} name="Wall">
      <Wall />
    </Series.Sequence>
    <Series.Sequence durationInFrames={126} name="Loop">
      <Loop />
    </Series.Sequence>
    <Series.Sequence durationInFrames={108} name="Title">
      <Title />
    </Series.Sequence>
    <Series.Sequence durationInFrames={252} name="Ruler">
      <Ruler />
    </Series.Sequence>
    <Series.Sequence durationInFrames={288} name="Guards">
      <Guards />
    </Series.Sequence>
    <Series.Sequence durationInFrames={162} name="Dict">
      <Dict />
    </Series.Sequence>
    <Series.Sequence durationInFrames={180} name="Outro">
      <Outro />
    </Series.Sequence>
  </Series>
);

export const RemotionRoot: React.FC = () => {
  return <Composition id="Intro" component={Intro} durationInFrames={1260} fps={30} width={1920} height={1080} />;
};
