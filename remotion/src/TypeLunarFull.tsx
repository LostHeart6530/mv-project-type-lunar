import React from "react";
import { AbsoluteFill, Audio, Freeze, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Act1Intro } from "./acts/Act1Intro";
import { Act2Verse1 } from "./acts/Act2Verse1";
import { Act3BuildUp } from "./acts/Act3BuildUp";
import { Act4Chorus1 } from "./acts/Act4Chorus1";
import { Act5MidSection } from "./acts/Act5MidSection";
import { Act6Finale } from "./acts/Act6Finale";

/**
 * Master 6-Act Seamless Composition for Yonder Voice, 瑶山百霊 - Type Lunar
 * Total duration: 20,246 frames @ 60fps = 05:37.433
 *
 * Exact global splice map:
 *   Act 1:     0 ..  1662  (00:00.000 -> 00:27.700, 1662f)  Cage lullaby -> 1st Trance kick drop
 *   Act 2:  1662 ..  4791  (00:27.700 -> 01:19.850, 3129f)  150 BPM pulse -> Verse 1 crimson moon
 *   Act 3:  4791 ..  6984  (01:19.850 -> 01:56.400, 2193f)  Trance Kagome -> mirror phantom build-up
 *   Act 4:  6984 ..  8646  (01:56.400 -> 02:24.100, 1662f)  "あなたなのか" Hitchcock -> Chorus 1 full color
 *   Act 5:  8646 .. 14820  (02:24.100 -> 04:07.000, 6174f)  Archive blink -> Verse 2 -> Chorus 2 -> Acid 303 fade
 *   Act 6: 14820 .. 20246  (04:07.000 -> 05:37.433, 5426f)  Blood-moon Finger Gun BANG -> Double Chorus -> Epilogue
 */
export const FULL_MV_DURATION_FRAMES = 20246;
export const PREVIEW_30FPS_DURATION_FRAMES = Math.ceil(FULL_MV_DURATION_FRAMES / 2); // 10,123 frames @ 30fps

interface TypeLunarFullProps {
  silentAudio?: boolean;
}

export const TypeLunarFull: React.FC<TypeLunarFullProps> = ({ silentAudio = false }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#040509" }}>
      {/* Single unbroken master audio track across the entire 5m37s MV */}
      {!silentAudio && <Audio src={staticFile("audio/type_lunar.mp3")} />}

      <Sequence from={0} durationInFrames={1662} name="Act1_TheCage">
        <Act1Intro standaloneAudio={false} />
      </Sequence>

      <Sequence from={1662} durationInFrames={3129} name="Act2_Verse1Pulse">
        <Act2Verse1 standaloneAudio={false} />
      </Sequence>

      <Sequence from={4791} durationInFrames={2193} name="Act3_KagomeBuildUp">
        <Act3BuildUp standaloneAudio={false} />
      </Sequence>

      <Sequence from={6984} durationInFrames={1662} name="Act4_Chorus1Unlock">
        <Act4Chorus1 standaloneAudio={false} />
      </Sequence>

      <Sequence from={8646} durationInFrames={6174} name="Act5_MidSectionAcid">
        <Act5MidSection standaloneAudio={false} />
      </Sequence>

      <Sequence from={14820} durationInFrames={5426} name="Act6_FinaleEpilogue">
        <Act6Finale standaloneAudio={false} />
      </Sequence>
    </AbsoluteFill>
  );
};

/**
 * Fast 30fps preview wrapper — evaluates every even 60fps timeline frame while playing
 * unbroken 1.0x master audio, cutting full-MV preview render time cleanly in half.
 *
 * Routes each Act directly with its local frame (max 6173 < 10123) so Remotion's
 * <Freeze> never clamps global frames >= 10123.
 */
export const TypeLunarPreview30: React.FC = () => {
  const frame30 = useCurrentFrame();
  const f60 = Math.min(FULL_MV_DURATION_FRAMES - 1, frame30 * 2);

  let actNode: React.ReactNode = null;
  if (f60 < 1662) {
    actNode = (
      <Freeze frame={f60}>
        <Act1Intro standaloneAudio={false} />
      </Freeze>
    );
  } else if (f60 < 4791) {
    actNode = (
      <Freeze frame={f60 - 1662}>
        <Act2Verse1 standaloneAudio={false} />
      </Freeze>
    );
  } else if (f60 < 6984) {
    actNode = (
      <Freeze frame={f60 - 4791}>
        <Act3BuildUp standaloneAudio={false} />
      </Freeze>
    );
  } else if (f60 < 8646) {
    actNode = (
      <Freeze frame={f60 - 6984}>
        <Act4Chorus1 standaloneAudio={false} />
      </Freeze>
    );
  } else if (f60 < 14820) {
    actNode = (
      <Freeze frame={f60 - 8646}>
        <Act5MidSection standaloneAudio={false} />
      </Freeze>
    );
  } else {
    actNode = (
      <Freeze frame={f60 - 14820}>
        <Act6Finale standaloneAudio={false} />
      </Freeze>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#040509" }}>
      <Audio src={staticFile("audio/type_lunar.mp3")} />
      {actNode}
    </AbsoluteFill>
  );
};
