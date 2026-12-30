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
import audioAct2 from "../data/audio_analysis_act2.json";
import { BilingualLyric } from "../components/BilingualLyric";
import { KineticPulseOverlay } from "../components/KineticPulseOverlay";
import { LetterboxFrame } from "../components/LetterboxFrame";

const START_GLOBAL_FRAME = 1662; // Exact 27.700s Trance kick drop
export const ACT2_DURATION_FRAMES = 3138; // 27.700s -> 80.000s (01:20.00 seamless into Act 3)
const FRAMES_PER_BEAT = 24.0; // Exact 150.0 BPM

const sample = (arr: number[], f: number): number => {
  const idx = Math.max(0, Math.min(arr.length - 1, f));
  return arr[idx] ?? 0;
};

const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

interface DriftingFeather {
  id: number;
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  scale: number;
  rot0: number;
  rotSpeed: number;
  crimson: boolean;
  phase: number;
}

const WIND_FEATHERS: DriftingFeather[] = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x0: hash(i * 13 + 7) * 2200,
  y0: hash(i * 13 + 11) * 1120,
  vx: -2.2 - hash(i * 13 + 17) * 3.1,
  vy: 0.35 + hash(i * 13 + 19) * 0.85,
  scale: 0.45 + hash(i * 13 + 23) * 0.85,
  rot0: hash(i * 13 + 29) * 360,
  rotSpeed: (hash(i * 13 + 31) - 0.5) * 1.9,
  crimson: i % 3 === 0,
  phase: hash(i * 13 + 37) * Math.PI * 2,
}));

const wrap = (v: number, m: number): number => ((v % m) + m) % m;

interface Act2Verse1Props {
  standaloneAudio?: boolean;
}

export const Act2Verse1: React.FC<Act2Verse1Props> = ({ standaloneAudio = true }) => {
  const frame = useCurrentFrame(); // Local frame 0 .. 3138
  const globalFrame = START_GLOBAL_FRAME + frame;

  const rms = sample(audioAct2.rms, frame);
  const bass = sample(audioAct2.bass, frame);
  const mid = sample(audioAct2.mid, frame);
  const high = sample(audioAct2.high, frame);
  const onset = sample(audioAct2.onset, frame);

  const beatFloat = frame / FRAMES_PER_BEAT;
  const beatIndex = Math.floor(beatFloat);
  const beatPhase = beatFloat - beatIndex;
  const kickEnv = Math.exp(-beatPhase * 5.8) * Math.max(0.32, bass);

  // =========================================================================
  // DYNAMIC LETTERBOX (contracts into a dramatic slit during 00:50.2-00:53.5 filter dip!)
  // =========================================================================
  const dipBarBoost =
    interpolate(frame, [1345, 1395, 1525, 1550], [0, 96, 102, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
  const baseBar = 76 + dipBarBoost;

  // =========================================================================
  // SECTION 2A BACKGROUND GHOST STROBES (lf 0 - 384)
  // =========================================================================
  const introStrobeOpacity =
    frame < 384
      ? (beatIndex % 4 === 0 ? kickEnv * 0.24 : kickEnv * 0.08) *
        interpolate(frame, [0, 36, 350, 384], [0.4, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // =========================================================================
  // SHOT B1: SHATTERED MIRROR DREAMSCAPE (lf 384 - lf 1957)
  // Covers: hi-hat entry (384), 壊れてく (767), 怯えてた (1182), filter dip (1350-1550), Verse1 pt1 (1550-1957)
  // =========================================================================
  const b1Active = frame >= 384 && frame < 1975;
  const b1Opacity =
    frame < 384
      ? 0
      : interpolate(frame, [384, 396, 1945, 1972], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  // Switch between wide float (384-1160), intimate ribbon crop for 怯えてた (1160-1550), and wide snap-back for Verse 1 (1550-1957)
  const intimateCrop = interpolate(frame, [1152, 1180, 1542, 1554], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const b1BaseScale =
    interpolate(frame, [384, 1957], [1.03, 1.14], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    intimateCrop * 0.28 +
    kickEnv * 0.016;
  const b1PanX =
    interpolate(frame, [384, 1150, 1550, 1957], [16, -24, -140, 22], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    Math.sin(frame * 0.021) * 5;
  const b1PanY =
    interpolate(frame, [384, 1150, 1550, 1957], [10, -14, 96, -8], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    Math.cos(frame * 0.018) * 4;

  // Brief darkening during underwater filter dip (1350-1550)
  const dipDarken = interpolate(frame, [1350, 1410, 1530, 1552], [0, 0.42, 0.46, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // =========================================================================
  // SHOT B2: VANISHING STARS CLIFF (lf 1957 - lf 2390)
  // Covers: 遠く離れた星々 (1957) -> 光を隠して (2191)
  // =========================================================================
  const b2Active = frame >= 1945 && frame < 2402;
  const b2Opacity = interpolate(frame, [1945, 1962, 2386, 2398], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const b2Scale =
    interpolate(frame, [1957, 2390], [1.06, 1.16], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad),
    }) +
    kickEnv * 0.014;
  const b2PanX =
    interpolate(frame, [1957, 2390], [28, -26], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    Math.sin(frame * 0.024) * 3.5;
  const b2PanY = interpolate(frame, [1957, 2390], [14, -14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Slight dimming on "光を隠して" (hiding their light) to heighten contrast before the blood moon cut!
  const b2DimForHide = interpolate(frame, [2240, 2388], [1, 0.78], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // =========================================================================
  // SHOT B3: SINGING BENEATH THE BLAZING CRIMSON MOON (lf 2390 - lf 3138)
  // Covers: 見上げた赤い月 -> 狂わせた記憶に -> やがて朱色の瞳が -> 歌い出す
  // =========================================================================
  const b3Active = frame >= 2388;
  const b3Local = Math.max(0, frame - 2390);
  // Crisp impact settle on beat cut, then majestic slow dolly upward toward her singing gaze & blood moon
  const b3Impact = interpolate(b3Local, [0, 22], [0.1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });
  const b3Scale =
    1.03 +
    b3Impact +
    interpolate(frame, [2390, 3138], [0, 0.135], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    kickEnv * 0.016;
  const b3PanX =
    interpolate(frame, [2390, 3138], [-18, 26], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    Math.sin(frame * 0.02) * 3.5;
  const b3PanY = interpolate(frame, [2390, 3138], [18, -16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // =========================================================================
  // IMPACT FLASHES AT MAJOR SECTION CUTS
  // =========================================================================
  const flash =
    // Entry flash from Act 1 drop (lf 0)
    interpolate(frame, [0, 8], [0.75, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) +
    // Beat 16 B1 entry flash (lf 384)
    interpolate(frame, [383, 385, 396], [0, 0.55, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    // 壊れてく flash (lf 767)
    interpolate(frame, [766, 768, 780], [0, 0.42, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    // Verse 1 snap-open flash after underwater filter dip (lf 1550)
    interpolate(frame, [1549, 1551, 1566], [0, 0.68, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    // B3 Blood Moon hard-cut crimson flash (lf 2390)
    interpolate(frame, [2389, 2391, 2406], [0, 0.58, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  // Standalone outro fade at end of Act 2 preview (lf 3120..3138)
  const outroFade = standaloneAudio
    ? interpolate(frame, [ACT2_DURATION_FRAMES - 18, ACT2_DURATION_FRAMES - 1], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#05050A", overflow: "hidden" }}>
      {standaloneAudio && (
        <Audio
          src={staticFile("audio/type_lunar.mp3")}
          startFrom={START_GLOBAL_FRAME}
          endAt={START_GLOBAL_FRAME + ACT2_DURATION_FRAMES}
          volume={(f) =>
            interpolate(f, [ACT2_DURATION_FRAMES - 18, ACT2_DURATION_FRAMES], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      )}

      {/* =======================================================
          SECTION 2A GHOST SILHOUETTE STROBES (0..384)
      ======================================================= */}
      {introStrobeOpacity > 0.005 && (
        <AbsoluteFill style={{ opacity: introStrobeOpacity }}>
          <Img
            src={staticFile(
              frame < 192
                ? "images/act1_03_crimson_eyes_macro_hd.png"
                : "images/act2_01_shattered_dream_sky_hd.png"
            )}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${(1.06 + kickEnv * 0.04).toFixed(4)})`,
              filter: "contrast(1.22) brightness(0.78)",
            }}
          />
        </AbsoluteFill>
      )}

      {/* =======================================================
          SHOT B1: SHATTERED MIRROR DREAMSCAPE (384..1972)
      ======================================================= */}
      {b1Active && b1Opacity > 0.005 && (
        <AbsoluteFill style={{ opacity: b1Opacity }}>
          <Img
            src={staticFile("images/act2_01_shattered_dream_sky_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 48%",
              transform: `translate(${b1PanX.toFixed(2)}px, ${b1PanY.toFixed(2)}px) scale(${b1BaseScale.toFixed(4)})`,
              filter: `brightness(${(0.95 + kickEnv * 0.08 - dipDarken * 0.45).toFixed(3)})`,
            }}
          />
          {dipDarken > 0.01 && (
            <AbsoluteFill style={{ backgroundColor: "#04040A", opacity: dipDarken }} />
          )}
        </AbsoluteFill>
      )}

      {/* =======================================================
          SHOT B2: VANISHING STARS CLIFF (1945..2398)
      ======================================================= */}
      {b2Active && b2Opacity > 0.005 && (
        <AbsoluteFill style={{ opacity: b2Opacity }}>
          <Img
            src={staticFile("images/act2_02_dimmed_stars_cliff_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 48%",
              transform: `translate(${b2PanX.toFixed(2)}px, ${b2PanY.toFixed(2)}px) scale(${b2Scale.toFixed(4)})`,
              filter: `brightness(${(b2DimForHide * (0.96 + kickEnv * 0.07)).toFixed(3)})`,
            }}
          />
        </AbsoluteFill>
      )}

      {/* =======================================================
          SHOT B3: SINGING BENEATH THE BLAZING CRIMSON MOON (2388..3138)
      ======================================================= */}
      {b3Active && (
        <AbsoluteFill>
          <Img
            src={staticFile("images/act2_03_crimson_moon_singing_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 46%",
              transform: `translate(${b3PanX.toFixed(2)}px, ${b3PanY.toFixed(2)}px) scale(${b3Scale.toFixed(4)})`,
              filter: `brightness(${(0.96 + kickEnv * 0.09).toFixed(3)})`,
            }}
          />
          {/* Subtle crimson blood-moon radial pulse synced to kick & voice */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 54% 26%, rgba(235, 24, 52, 0.30) 0%, rgba(190, 14, 38, 0.10) 28%, rgba(0, 0, 0, 0) 58%)",
              opacity: 0.35 + mid * 0.38 + kickEnv * 0.35,
              mixBlendMode: "screen",
            }}
          />
        </AbsoluteFill>
      )}

      {/* =======================================================
          SWEEPING WIND-FEATHERS & CRIMSON EMBERS (lf 384+)
      ======================================================= */}
      {frame >= 384 && (
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.68 }}
        >
          {WIND_FEATHERS.map((f) => {
            const speedBoost = frame >= 1957 ? 1.45 : 1.0;
            const x = wrap(f.x0 + frame * f.vx * speedBoost, 2180) - 120;
            const y = wrap(f.y0 + frame * f.vy + Math.sin(frame * 0.032 + f.phase) * 26, 1180) - 50;
            const rot = f.rot0 + frame * f.rotSpeed;
            return (
              <g
                key={f.id}
                transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${f.scale.toFixed(2)})`}
                opacity={0.48 + 0.32 * Math.sin(frame * 0.04 + f.phase)}
              >
                <path
                  d="M -24,0 C -10,-6 10,-5 26,0 C 10,5 -10,6 -24,0 Z"
                  fill={f.crimson ? "#E42444" : "#F0EFF8"}
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* =======================================================
          KINETIC PULSE RING, ARCHIVAL CREDITS & TELEMETRY
      ======================================================= */}
      <KineticPulseOverlay
        rms={rms}
        bass={bass}
        mid={mid}
        high={high}
        onset={onset}
        beatPhase={beatPhase}
        beatIndex={beatIndex}
        globalFrame={globalFrame}
      />

      {/* =======================================================
          BILINGUAL KINETIC LYRICS (EXACT LRC SYNC, LOCAL = GLOBAL - 1662)
      ======================================================= */}
      {/* 00:40.49 - 00:42.36 (lf 767 - 880): 壊れてく */}
      <BilingualLyric
        ja={"壊れてく"}
        zh={"正逐渐崩毁"}
        startFrame={767}
        endFrame={895}
        mode="vertical-left"
        crimson
        glitchTailCount={4}
        customStyle={{ top: 240, left: 210 }}
      />

      {/* 00:47.40 - 00:48.97 (lf 1182 - 1276): 怯えてた */}
      <BilingualLyric
        ja={"怯えてた"}
        zh={"曾如此胆怯"}
        startFrame={1182}
        endFrame={1310}
        mode="vertical-left"
        crimson
        glitchTailCount={2}
        customStyle={{ top: 265, left: 165 }}
      />

      {/* 00:53.53 - 00:57.29 (lf 1550 - 1775): 壊れていく夢から */}
      <BilingualLyric
        ja={"壊れていく夢から"}
        zh={"自支离破碎的梦境深处"}
        startFrame={1550}
        endFrame={1775}
        mode="vertical-left"
        crimson
        customStyle={{ top: 168, left: 138 }}
      />

      {/* 00:57.80 - 00:59.79 (lf 1806 - 1925): 虚ろなこの世界 */}
      <BilingualLyric
        ja={"虚ろなこの世界"}
        zh={"这片空洞虚无的世界"}
        startFrame={1806}
        endFrame={1935}
        mode="horizontal-right-bottom"
        crimson
        customStyle={{
          right: "auto",
          left: 98,
          bottom: 142,
          alignItems: "flex-start",
          borderRight: "none",
          borderLeft: "2px solid rgba(232, 50, 78, 0.78)",
          background:
            "linear-gradient(90deg, rgba(10,6,14,0.74) 0%, rgba(10,6,14,0.48) 65%, rgba(10,6,14,0) 100%)",
        }}
      />

      {/* 01:00.31 - 01:03.42 (lf 1957 - 2143): 遠く離れた星々 */}
      <BilingualLyric
        ja={"遠く離れた星々"}
        zh={"遥不可及的漫天星辰"}
        startFrame={1957}
        endFrame={2143}
        mode="vertical-left"
        customStyle={{ top: 158, left: 142 }}
      />

      {/* 01:04.21 - 01:07.04 (lf 2191 - 2360): 光を隠して */}
      <BilingualLyric
        ja={"光を隠して"}
        zh={"纷纷隐去了微光"}
        startFrame={2191}
        endFrame={2368}
        mode="vertical-left"
        customStyle={{ top: 245, left: 268 }}
      />

      {/* 01:07.74 - 01:10.07 (lf 2402 - 2542): 見上げた赤い月 */}
      <BilingualLyric
        ja={"見上げた赤い月"}
        zh={"仰望那轮绯红之月"}
        startFrame={2402}
        endFrame={2546}
        mode="vertical-left"
        crimson
        customStyle={{ top: 162, left: 122 }}
      />

      {/* 01:10.62 - 01:13.04 (lf 2575 - 2720): 狂わせた記憶に */}
      <BilingualLyric
        ja={"狂わせた記憶に"}
        zh={"在错乱崩坏的记忆里"}
        startFrame={2575}
        endFrame={2718}
        mode="horizontal-right-bottom"
        crimson
        glitchTailCount={4}
        customStyle={{
          right: "auto",
          left: 96,
          bottom: 148,
          alignItems: "flex-start",
          borderRight: "none",
          borderLeft: "2px solid rgba(235, 42, 72, 0.85)",
          background:
            "linear-gradient(90deg, rgba(12,5,12,0.78) 0%, rgba(12,5,12,0.48) 68%, rgba(12,5,12,0) 100%)",
        }}
      />

      {/* 01:13.04 - 01:17.15 (lf 2720 - 2967): やがて朱色の瞳が */}
      <BilingualLyric
        ja={"やがて朱色の瞳が"}
        zh={"终有一双朱红之瞳"}
        startFrame={2720}
        endFrame={2967}
        mode="vertical-left"
        crimson
        customStyle={{ top: 158, left: 142 }}
      />

      {/* 01:17.15 - 01:19.35 (lf 2967 - 3102): 歌い出す */}
      <BilingualLyric
        ja={"歌い出す"}
        zh={"开始轻声吟唱"}
        startFrame={2967}
        endFrame={3108}
        mode="horizontal-bottom-climax"
        crimson
      />

      {/* =======================================================
          SECTION IMPACT FLASHES
      ======================================================= */}
      {flash > 0.005 && (
        <AbsoluteFill
          style={{
            opacity: Math.min(0.88, flash),
            backgroundColor: frame >= 2388 ? "#FFE6EC" : "#F6F5FC",
          }}
        />
      )}

      {/* =======================================================
          CINEMATIC LETTERBOX & FILM GRAIN
      ======================================================= */}
      <LetterboxFrame barHeight={baseBar} crimsonMix={0.92} kickPulse={kickEnv * 0.45} />

      {outroFade > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: "#040509", opacity: outroFade }} />
      )}
    </AbsoluteFill>
  );
};
