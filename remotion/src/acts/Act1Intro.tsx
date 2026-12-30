import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import audioData from "../data/audio_analysis_act1.json";
import { BilingualLyric } from "../components/BilingualLyric";
import { LetterboxFrame } from "../components/LetterboxFrame";
import { LunarOverlay } from "../components/LunarOverlay";
import { ParticleCanvas } from "../components/ParticleCanvas";

const DROP_FRAME = 1662; // Exact 27.700s Trance first kick measured from FFT
const BEAT2_FRAME = 1686; // 28.100s second kick (150 BPM = 24 frames/beat)
const TOTAL_FRAMES = 1710; // 28.50s standalone Act 1 preview

const sampleCurve = (arr: number[], f: number): number => {
  const idx = Math.max(0, Math.min(arr.length - 1, f));
  return arr[idx] ?? 0;
};

interface Act1IntroProps {
  standaloneAudio?: boolean;
}

export const Act1Intro: React.FC<Act1IntroProps> = ({ standaloneAudio = true }) => {
  const frame = useCurrentFrame();

  const rmsLocal = sampleCurve(audioData.rmsLocal, frame);
  const midLocal = sampleCurve(audioData.midLocal, frame);
  const bass = sampleCurve(audioData.bass, frame);

  // Global emotional color shift: cool silver (0) -> crimson awakening (1)
  const crimsonMix = interpolate(frame, [680, 910, 1467, 1520], [0, 0.8, 0.88, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // =========================================================================
  // SHOT A1: Silver Birdcage (f85 - f895)
  // =========================================================================
  const a1Opacity = interpolate(frame, [85, 148, 795, 895], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const a1Scale = interpolate(frame, [85, 895], [1.03, 1.135], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  // Gentle camera drift toward her hand resting on the bar during L2 (f493-f653)
  const a1PanX =
    interpolate(frame, [85, 480, 660, 895], [14, -6, 26, 8], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.sin),
    }) +
    Math.sin(frame * 0.014) * 5;
  const a1PanY =
    interpolate(frame, [85, 895], [6, -12], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    Math.cos(frame * 0.011) * 4;

  // Dim A1 slightly during L3 "後ろの正面だあれ" veil so centered lyrics pop
  const l3VeilOpacity = interpolate(frame, [676, 718, 840, 895], [0, 0.48, 0.45, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // =========================================================================
  // SHOT A2: Blood Moon Corridor (f795 - f1467)
  // =========================================================================
  const a2Opacity =
    frame < 1467
      ? interpolate(frame, [795, 895], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const a2Scale = interpolate(frame, [795, 1467], [1.04, 1.145], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const a2PanX =
    interpolate(frame, [795, 1467], [-18, 22], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    Math.sin(frame * 0.018) * 4;
  const a2PanY =
    interpolate(frame, [795, 1467], [14, -4], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    Math.cos(frame * 0.015) * 3.5;

  // Dynamic tracked blood moon center in A2 HD (base ~1392, 508 in 1920x1080)
  const moonCenterX = 960 + (1392 - 960) * a2Scale + a2PanX;
  const moonCenterY = 540 + (508 - 540) * a2Scale + a2PanY;

  // Sleek noir letterbox: 78px in A1/A2, easing subtly to 66px during A3 macro eyes
  const dynamicBarHeight = interpolate(frame, [1455, 1475], [78, 66], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // =========================================================================
  // SHOT A3: Crimson Eyes Macro Breakout (f1467 - f1662, HARD CUT)
  // =========================================================================
  const a3Active = frame >= 1467 && frame < DROP_FRAME + 12;
  const a3Local = Math.max(0, frame - 1467);
  // Punchy impact zoom-out settle followed by hypnotic tension creep
  const a3ImpactScale = interpolate(a3Local, [0, 26], [1.2, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });
  const a3CreepScale = interpolate(a3Local, [26, 195], [0, 0.065], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });
  // Growing subtle tension vibration in final 45 frames before the kick drop
  const preDropTension = interpolate(frame, [1610, DROP_FRAME], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tensionJitterX = preDropTension * Math.sin(frame * 2.1) * 5.5;
  const tensionJitterY = preDropTension * Math.cos(frame * 2.7) * 4.0;
  const a3Opacity =
    frame >= DROP_FRAME
      ? interpolate(frame, [DROP_FRAME, DROP_FRAME + 10], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  // =========================================================================
  // CLIMAX DROP FLASHES (f1662 Beat 1 & f1686 Beat 2)
  // =========================================================================
  const whiteFlash = interpolate(frame, [DROP_FRAME - 1, DROP_FRAME, DROP_FRAME + 6], [0, 0.96, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const crimsonAfterglow =
    interpolate(frame, [DROP_FRAME + 1, DROP_FRAME + 5, DROP_FRAME + 24], [0, 0.52, 0.06], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    interpolate(frame, [BEAT2_FRAME - 1, BEAT2_FRAME, BEAT2_FRAME + 22], [0, 0.42, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const kickPulse =
    interpolate(frame, [DROP_FRAME, DROP_FRAME + 4, DROP_FRAME + 20], [0, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    interpolate(frame, [BEAT2_FRAME, BEAT2_FRAME + 3, BEAT2_FRAME + 18], [0, 0.7, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  // Final clean obsidian outro fade (f1692 - f1710)
  const outroBlack = interpolate(frame, [1692, TOTAL_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Foreground out-of-focus parallax cage bars silhouette during A1
  const parallaxBarShift = interpolate(frame, [85, 895], [40, -65], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#06070D", overflow: "hidden" }}>
      {/* Audio Track with smooth micro fade-out at end of standalone preview */}
      {standaloneAudio && (
        <Audio
          src={staticFile("audio/type_lunar.mp3")}
          startFrom={0}
          endAt={TOTAL_FRAMES}
          volume={(f) =>
            interpolate(f, [TOTAL_FRAMES - 24, TOTAL_FRAMES], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      )}

      {/* =======================================================
          LAYER 1: ARTWORK A1 — SILVER BIRDCAGE
      ======================================================= */}
      {a1Opacity > 0.005 && (
        <AbsoluteFill style={{ opacity: a1Opacity }}>
          <Img
            src={staticFile("images/v2_act1_01_silver_cage_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 45%",
              transform: `translate(${a1PanX.toFixed(2)}px, ${a1PanY.toFixed(2)}px) scale(${a1Scale.toFixed(4)})`,
              filter: `brightness(${(0.97 + rmsLocal * 0.06).toFixed(3)})`,
            }}
          />
          {/* Subtle 2.5D foreground blurred cage-bar shadow silhouettes for depth */}
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.22,
              filter: "blur(6px)",
              transform: `translateX(${parallaxBarShift.toFixed(1)}px)`,
            }}
          >
            <rect x="70" y="0" width="16" height="1080" fill="#03050B" />
            <rect x="210" y="0" width="10" height="1080" fill="#03050B" />
            <rect x="1760" y="0" width="18" height="1080" fill="#03050B" />
          </svg>
        </AbsoluteFill>
      )}

      {/* Crimson transition atmosphere during L3 ("後ろの正面だあれ") */}
      {l3VeilOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            opacity: l3VeilOpacity,
            background:
              "radial-gradient(circle at 65% 45%, rgba(140, 14, 34, 0.55) 0%, rgba(10, 6, 14, 0.88) 72%)",
          }}
        />
      )}

      {/* =======================================================
          LAYER 2: ARTWORK A2 — BLOOD MOON CORRIDOR
      ======================================================= */}
      {a2Opacity > 0.005 && (
        <AbsoluteFill style={{ opacity: a2Opacity }}>
          <Img
            src={staticFile("images/act1_02_crimson_moon_corridor_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 42%",
              transform: `translate(${a2PanX.toFixed(2)}px, ${a2PanY.toFixed(2)}px) scale(${a2Scale.toFixed(4)})`,
              filter: `brightness(${(0.97 + midLocal * 0.07).toFixed(3)})`,
            }}
          />
          {/* Subtle audio-reactive crimson moonlight bloom over the blood moon */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 72.5% 47%, rgba(226, 26, 54, 0.28) 0%, rgba(185, 16, 40, 0.10) 22%, rgba(0, 0, 0, 0) 50%)",
              opacity: 0.32 + midLocal * 0.52,
              mixBlendMode: "screen",
            }}
          />
        </AbsoluteFill>
      )}

      {/* =======================================================
          LAYER 3: ARTWORK A3 — CRIMSON EYES MACRO BREAKOUT
      ======================================================= */}
      {a3Active && (
        <AbsoluteFill style={{ opacity: a3Opacity }}>
          <Img
            src={staticFile("images/act1_03_crimson_eyes_macro_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 50%",
              transform: `translate(${tensionJitterX.toFixed(2)}px, ${tensionJitterY.toFixed(2)}px) scale(${(
                a3ImpactScale + a3CreepScale
              ).toFixed(4)})`,
              filter: `brightness(${(0.98 + midLocal * 0.08).toFixed(3)}) contrast(${(
                1.03 + preDropTension * 0.08
              ).toFixed(3)})`,
            }}
          />
          {/* Subtle ruby-crimson iris glow boost synced to voice */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 70.5% 42.5%, rgba(235, 24, 54, 0.26) 0%, rgba(235, 24, 54, 0) 26%), radial-gradient(circle at 33.5% 52.5%, rgba(235, 24, 54, 0.24) 0%, rgba(235, 24, 54, 0) 24%)",
              opacity: 0.42 + midLocal * 0.52,
              mixBlendMode: "screen",
            }}
          />
        </AbsoluteFill>
      )}

      {/* =======================================================
          LAYER 4: PROCEDURAL PARTICLES, FEATHERS & LUNATIC RIPPLES
      ======================================================= */}
      <ParticleCanvas
        crimsonMix={crimsonMix}
        rmsLocal={rmsLocal}
        midLocal={midLocal}
        bass={bass}
        dropFrame={DROP_FRAME}
        moonCenterX={moonCenterX}
        moonCenterY={moonCenterY}
      />

      {/* =======================================================
          LAYER 5: LUNAR ARCHIVAL OVERLAY & PROLOGUE TITLE
      ======================================================= */}
      <LunarOverlay
        crimsonMix={crimsonMix}
        rmsLocal={rmsLocal}
        midLocal={midLocal}
        bass={bass}
        moonCenterX={moonCenterX}
        moonCenterY={moonCenterY}
      />

      {/* =======================================================
          LAYER 6: BILINGUAL KINETIC LYRICS (EXACT LRC SYNC)
      ======================================================= */}
      {/* L1: 00:01.95 - 00:07.69 (f117 - f461) */}
      <BilingualLyric
        ja={"かごめかごめ　籠の中の鳥は"}
        zh={"笼中鸟啊笼中鸟，囚于樊笼的孤鸟"}
        startFrame={117}
        endFrame={461}
        mode="vertical-right"
      />

      {/* L2: 00:08.21 - 00:10.89 (f493 - f653) */}
      <BilingualLyric
        ja={"いついつ出やる"}
        zh={"究竟何时方能振翅而出"}
        startFrame={493}
        endFrame={653}
        mode="vertical-right"
        customStyle={{ top: 248, right: 224 }}
      />

      {/* L3: 00:11.46 - 00:14.21 (f688 - f853) */}
      <BilingualLyric
        ja={"後ろの正面だあれ"}
        zh={"此刻站在你身后的究竟是谁"}
        startFrame={688}
        endFrame={853}
        mode="horizontal-center"
        crimson
        glitchTailCount={3}
      />

      {/* L4: 00:14.72 - 00:20.62 (f883 - f1237) */}
      <BilingualLyric
        ja={"かごめかごめ　籠の中の鳥は"}
        zh={"笼中鸟啊笼中鸟，囚于樊笼的孤鸟"}
        startFrame={883}
        endFrame={1237}
        mode="horizontal-right-bottom"
        crimson
      />

      {/* L5: 00:21.25 - 00:23.92 (f1275 - f1435) */}
      <BilingualLyric
        ja={"いついつ出やる"}
        zh={"究竟何时方能振翅而出"}
        startFrame={1275}
        endFrame={1435}
        mode="vertical-left"
        crimson
      />

      {/* L6: 00:24.45 - 00:27.13 (f1467 - f1656) */}
      <BilingualLyric
        ja={"後ろの正面だあれ"}
        zh={"此刻站在你身后的究竟是谁"}
        startFrame={1467}
        endFrame={1656}
        mode="horizontal-bottom-climax"
        crimson
        glitchTailCount={3}
      />

      {/* =======================================================
          LAYER 7: TRANCE DROP FLASH & AFTERGLOW
      ======================================================= */}
      {crimsonAfterglow > 0.005 && (
        <AbsoluteFill
          style={{
            opacity: crimsonAfterglow,
            background:
              "radial-gradient(circle at 50% 50%, rgba(255, 42, 78, 0.85) 0%, rgba(135, 10, 32, 0.55) 48%, rgba(6, 5, 10, 0.92) 85%)",
            mixBlendMode: "screen",
          }}
        />
      )}
      {whiteFlash > 0.005 && (
        <AbsoluteFill
          style={{
            opacity: whiteFlash,
            backgroundColor: "#FFF6F8",
          }}
        />
      )}

      {/* =======================================================
          LAYER 8: CINEMATIC LETTERBOX & FILM GRAIN
      ======================================================= */}
      <LetterboxFrame barHeight={dynamicBarHeight} crimsonMix={crimsonMix} kickPulse={kickPulse} />

      {/* Final smooth black-out */}
      {outroBlack > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: "#040509", opacity: outroBlack }} />
      )}
    </AbsoluteFill>
  );
};
