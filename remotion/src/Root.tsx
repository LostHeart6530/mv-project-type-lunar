import React from "react";
import { Composition } from "remotion";
import { Act1Intro } from "./acts/Act1Intro";
import { ACT2_DURATION_FRAMES, Act2Verse1 } from "./acts/Act2Verse1";
import { ACT3_DURATION_FRAMES, Act3BuildUp } from "./acts/Act3BuildUp";
import { ACT4_DURATION_FRAMES, Act4Chorus1 } from "./acts/Act4Chorus1";
import { ACT5_DURATION_FRAMES, Act5MidSection } from "./acts/Act5MidSection";
import { ACT6_DURATION_FRAMES, Act6Finale } from "./acts/Act6Finale";
import {
  FULL_MV_DURATION_FRAMES,
  PREVIEW_30FPS_DURATION_FRAMES,
  TypeLunarFull,
  TypeLunarPreview30,
} from "./TypeLunarFull";
import {
  BilibiliCoverA,
  BilibiliCoverB,
  BilibiliCoverB16x9,
  BilibiliCoverB4x3,
  BilibiliCoverC,
} from "./components/BilibiliCovers";
import "./styles.css";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Act1Preview"
        component={Act1Intro}
        durationInFrames={1710}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="Act2Preview"
        component={Act2Verse1}
        durationInFrames={ACT2_DURATION_FRAMES}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="Act3Preview"
        component={Act3BuildUp}
        durationInFrames={ACT3_DURATION_FRAMES}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="Act4Preview"
        component={Act4Chorus1}
        durationInFrames={ACT4_DURATION_FRAMES}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="Act5Preview"
        component={Act5MidSection}
        durationInFrames={ACT5_DURATION_FRAMES}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="Act6Preview"
        component={Act6Finale}
        durationInFrames={ACT6_DURATION_FRAMES}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="TypeLunarFull"
        component={TypeLunarFull}
        durationInFrames={FULL_MV_DURATION_FRAMES}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="TypeLunarPreview30"
        component={TypeLunarPreview30}
        durationInFrames={PREVIEW_30FPS_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CoverA"
        component={BilibiliCoverA}
        durationInFrames={1}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="CoverB"
        component={BilibiliCoverB}
        durationInFrames={1}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="CoverC"
        component={BilibiliCoverC}
        durationInFrames={1}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="CoverB16x9"
        component={BilibiliCoverB16x9}
        durationInFrames={1}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="CoverB4x3"
        component={BilibiliCoverB4x3}
        durationInFrames={1}
        fps={60}
        width={1440}
        height={1080}
      />
    </>
  );
};
