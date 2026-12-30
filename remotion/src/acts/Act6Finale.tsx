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
import audioAct6 from "../data/audio_analysis_act6.json";
import { BilingualLyric } from "../components/BilingualLyric";
import { computeMacroFaceCamera, computeSoaringCamera } from "../utils/cameraMotion";

const START_GLOBAL_FRAME = 14820; // 04:07.00 (includes 1.44s Finger Gun buildup -> 04:08.44 BANG!)
export const ACT6_BANG_LOCAL_FRAME = 86; // 04:08.44 = global f14906 ("冷たい風の中で"!)
export const ACT6_DURATION_FRAMES = 5426; // 04:07.00 -> 05:37.43 (90.43s complete Finale + Epilogue)
const FRAMES_PER_BEAT = 24.0; // 150.0 BPM

const sample = (arr: number[], f: number): number => {
  const idx = Math.max(0, Math.min(arr.length - 1, f));
  return arr[idx] ?? 0;
};

const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

const wrap = (v: number, m: number): number => ((v % m) + m) % m;

interface Particle {
  id: number;
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  kind: number;
}

const SNOW_FLAKES: Particle[] = Array.from({ length: 64 }, (_, i) => ({
  id: i,
  x0: hash(i * 11 + 1) * 2120,
  y0: hash(i * 11 + 3) * 1200,
  vx: -14 - hash(i * 11 + 7) * 12,
  vy: 4.5 + hash(i * 11 + 9) * 6.5,
  size: 2.2 + hash(i * 11 + 13) * 5.2,
  phase: hash(i * 11 + 17) * Math.PI * 2,
  kind: i % 8 === 0 ? 1 : 0,
}));

const OCEAN_BUBBLES: Particle[] = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  x0: hash(i * 13 + 2) * 1960,
  y0: hash(i * 13 + 5) * 1180,
  vx: (hash(i * 13 + 7) - 0.5) * 0.8,
  vy: -2.2 - hash(i * 13 + 11) * 3.8,
  size: 3.5 + hash(i * 13 + 19) * 11,
  phase: hash(i * 13 + 23) * Math.PI * 2,
  kind: i % 5,
}));

const PARADISE_PETALS: Particle[] = Array.from({ length: 56 }, (_, i) => ({
  id: i,
  x0: hash(i * 17 + 3) * 2160,
  y0: hash(i * 17 + 7) * 1220,
  vx: -2.8 - hash(i * 17 + 11) * 4.2,
  vy: -1.6 + hash(i * 17 + 13) * 3.4,
  size: 6 + hash(i * 17 + 23) * 12,
  phase: hash(i * 17 + 29) * Math.PI * 2,
  kind: i % 4,
}));

const SUN_RAIN: Particle[] = Array.from({ length: 56 }, (_, i) => ({
  id: i,
  x0: hash(i * 19 + 1) * 2240,
  y0: hash(i * 19 + 5) * 1240,
  vx: -16 - hash(i * 19 + 9) * 14,
  vy: 26 + hash(i * 19 + 15) * 20,
  size: 54 + hash(i * 19 + 19) * 105,
  phase: hash(i * 19 + 27),
  kind: i % 5,
}));

const EPILOGUE_FEATHERS: Particle[] = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x0: hash(i * 23 + 3) * 1960,
  y0: hash(i * 23 + 7) * 1160,
  vx: 0.7 + hash(i * 23 + 11) * 1.1,
  vy: -0.9 - hash(i * 23 + 13) * 1.3,
  size: 5 + hash(i * 23 + 19) * 9,
  phase: hash(i * 23 + 29) * Math.PI * 2,
  kind: i % 5 === 0 ? 1 : 0,
}));

const GOLDEN_CLOUD_STREAKS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  x0: hash(i * 31 + 5) * 2400,
  y0: 60 + hash(i * 31 + 11) * 960,
  vx: -18 - hash(i * 31 + 13) * 20,
  vy: -3.0 - hash(i * 31 + 17) * 4.2,
  len: 160 + hash(i * 31 + 23) * 260,
  thick: 1.6 + hash(i * 31 + 29) * 2.4,
}));

// Poetic memory echoes during the 14.3s receding Trance pulse (04:59.74 - 05:14.04)
// Includes v2 opening cage + recycled grand wide vistas for zero wasted art!
const MEMORY_ECHOES = [
  { src: "images/v2_act1_01_silver_cage_hd.png", start: 3164, end: 3355 },
  { src: "images/act2_03_crimson_moon_singing_hd.png", start: 3335, end: 3530 },
  { src: "images/act4_01_cold_wind_ocean_flight_hd.png", start: 3510, end: 3705 },
  { src: "images/act6_08_paradise_flowers_cosmos_hd.png", start: 3685, end: 3875 },
  { src: "images/act6_10_final_liberation_wings_hd.png", start: 3855, end: 4035 },
];

interface Act6FinaleProps {
  standaloneAudio?: boolean;
}

export const Act6Finale: React.FC<Act6FinaleProps> = ({ standaloneAudio = true }) => {
  const frame = useCurrentFrame(); // Local frame 0 .. 5426

  const rms = sample(audioAct6.rms, frame);
  const bass = sample(audioAct6.bass, frame);
  const mid = sample(audioAct6.mid, frame);
  const high = sample(audioAct6.high, frame);

  const beatFloat = Math.max(0, frame - ACT6_BANG_LOCAL_FRAME) / FRAMES_PER_BEAT;
  const beatIndex = Math.floor(beatFloat);
  const beatPhase = beatFloat - beatIndex;
  const kickEnv = Math.exp(-beatPhase * 5.6) * Math.max(0.28, bass);

  // Strictly bounded flash pulse helper (always 0 outside [start, start+dur])
  const flashPulse = (start: number, dur: number, peak: number): number => {
    if (frame < start || frame > start + dur) return 0;
    return interpolate(frame, [start, start + dur], [peak, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.exp),
    });
  };

  // =========================================================================
  // DYNAMIC LETTERBOX (0px full-screen throughout entire Double Chorus ->
  // gently closes back to poetic 76px cinema widescreen during Epilogue!)
  // =========================================================================
  const letterboxBar =
    frame < 3164
      ? 0
      : interpolate(frame, [3164, 3320], [0, 76], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        });

  // =========================================================================
  // ACTIVE SHOT FLAGS
  // =========================================================================
  const inF1 = frame < 94; // 04:07.00 - 04:08.57 Finger Gun buildup + BANG!
  const inF2 = frame >= 86 && frame < 264; // 04:08.44 - 04:11.40 Cold wind blizzard
  const inF3 = frame >= 260 && frame < 468; // 04:11.33 - 04:14.80 Sinking solitude underwater
  const inF4 = frame >= 464 && frame < 872; // 04:14.74 - 04:21.53 Unyielding flame rise
  const inF5 = frame >= 868 && frame < 1244; // 04:21.47 - 04:27.73 Eternal love starlight
  const inF6 = frame >= 1239 && frame < 1630; // 04:27.65 - 04:34.17 Singing heaven close-up
  const inF7 = frame >= 1626 && frame < 2022; // 04:34.10 - 04:40.70 Golden clouds embrace
  const inF8 = frame >= 2018 && frame < 2412; // 04:40.64 - 04:47.20 Paradise flowers cosmos
  const inF9 = frame >= 2408 && frame < 2802; // 04:47.14 - 04:53.70 Rainbow sun-shower dash
  const inF10 = frame >= 2797 && frame < 3180; // 04:53.61 - 05:00.00 Final sunlit liberation
  const inMemory = frame >= 3164 && frame < 4035; // 04:59.74 - 05:14.25 Receding pulse echoes
  const inF11 = frame >= 4020 && frame < 4760; // 05:14.00 - 05:26.33 Empty open silver birdcage!
  const inCredits = frame >= 4752; // 05:26.20 - 05:37.43 Final boom + theatrical credits

  // Finger Gun charge tremor (04:07.00 -> 04:08.44, continuing seamlessly from Act 5's Oath shake!)
  // + BANG shockwave recoil (lf 85..104)
  const bangProgress =
    frame >= 84 && frame <= 114
      ? interpolate(frame, [84, 114], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : -1;
  const f1ChargeShake =
    frame < 85
      ? interpolate(frame, [0, 84], [5.2, 12.2], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.in(Easing.quad),
        })
      : 0;
  const bangShake =
    frame >= 85 && frame <= 104
      ? interpolate(frame, [85, 104], [18, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 0;
  const activeShake = Math.max(f1ChargeShake, bangShake);
  const shakeX =
    activeShake > 0
      ? (hash(frame * 17 + 1) - 0.5) * 2 * activeShake
      : (inF2 || inF4 || inF9) && kickEnv > 0.25
        ? (hash(frame * 11 + 3) - 0.5) * 4.5 * kickEnv
        : 0;
  const shakeY =
    activeShake > 0
      ? (hash(frame * 17 + 9) - 0.5) * 2 * activeShake
      : (inF2 || inF4 || inF9) && kickEnv > 0.25
        ? (hash(frame * 11 + 7) - 0.5) * 4.5 * kickEnv
        : 0;

  // Agile sky-weaving + curated macro close-ups across Double Chorus (F2..F10)
  // F2 (04:08): Pulled back to full dynamic blizzard framing right after BANG!
  const f2Cam = computeSoaringCamera({ frame, start: 86, end: 260, kickEnv, preset: "dive-rush", entryBurst: 1.2 });
  const f3Cam = computeSoaringCamera({ frame, start: 260, end: 464, kickEnv, preset: "float-drift", entryBurst: 0.65 });
  // F4 (04:15): Signature blazing flame macro face close-up with sharp v-shaped eyebrows!
  const f4Cam = computeMacroFaceCamera({
    frame,
    start: 464,
    end: 868,
    kickEnv,
    focusX: 0.42,
    focusY: 0.36,
    targetX: 0.5,
    targetY: 0.44,
    startScale: 1.86,
    endScale: 2.22,
    entryBurst: 0.14,
    driftPx: 14,
    swayDeg: 1.0,
  });
  // F5 (04:22): Pulled back to medium framing ("暗闇を乗り越えて / 永遠の愛を求める")
  const f5Cam = computeSoaringCamera({ frame, start: 868, end: 1239, kickEnv, preset: "float-drift", entryBurst: 0.85 });
  const f6FacePush = interpolate(frame, [1239, 1626], [0, 0.16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const f6Cam = computeSoaringCamera({
    frame,
    start: 1239,
    end: 1626,
    kickEnv,
    preset: "hero-climb",
    entryBurst: 0.9,
    extraZoom: f6FacePush,
    focusX: 0.5,
    focusY: 0.44,
  });
  const f7Cam = computeSoaringCamera({ frame, start: 1626, end: 2018, kickEnv, preset: "soar-arc-right", entryBurst: 1.2 });
  const f8Cam = computeSoaringCamera({ frame, start: 2018, end: 2408, kickEnv, preset: "soar-arc-left", entryBurst: 1.05 });
  const f9Cam = computeSoaringCamera({ frame, start: 2408, end: 2797, kickEnv, preset: "dive-rush", entryBurst: 1.2 });
  // F10: ULTIMATE FINALE MACRO FACE CLOSE-UP — pure sunlit dawn smile filling the entire screen!
  const f10Cam = computeMacroFaceCamera({
    frame,
    start: 2797,
    end: 3164,
    kickEnv,
    focusX: 0.47,
    focusY: 0.41,
    targetX: 0.5,
    targetY: 0.45,
    startScale: 1.98,
    endScale: 2.48,
    entryBurst: 0.14,
    driftPx: 10,
    swayDeg: 0.65,
  });

  // Transition flashes (each crisp and tailored to emotional arc)
  const fEntry = flashPulse(0, 18, 0.88); // Crisp crimson-white flash softening the 04:07 Act 5 -> Act 6 cut!
  const fBang = flashPulse(84, 24, 0.98);
  const fSea = flashPulse(260, 16, 0.48);
  const fFlame = flashPulse(464, 20, 0.78);
  const fLove = flashPulse(868, 22, 0.62);
  const fSing = flashPulse(1239, 18, 0.54);
  const fClouds = flashPulse(1626, 26, 0.92); // Golden burst entering Double Chorus Part 2!
  const fFlowers = flashPulse(2018, 22, 0.72);
  const fRain = flashPulse(2408, 18, 0.66);
  const fLib = flashPulse(2797, 22, 0.78);
  const fCageReveal = flashPulse(4018, 34, 0.86);
  const fFinalBoom = flashPulse(4752, 20, 0.95);

  const peakFlash = Math.max(
    fEntry,
    fBang,
    fSea,
    fFlame,
    fLove,
    fSing,
    fClouds,
    fFlowers,
    fRain,
    fLib,
    fCageReveal,
    fFinalBoom
  );

  // Horizon celestial spectrum during the full Double Chorus (lf 86 .. 3164)
  const spectrumBars =
    frame >= 86 && frame < 3164
      ? Array.from({ length: 72 }, (_, i) => {
          const u = i / 71;
          const arch = Math.sin(u * Math.PI);
          const wave = Math.abs(Math.sin(i * 0.4 + frame * 0.14));
          const stageBoost = frame >= 1626 ? 1.2 : 1.0; // slightly grander on Chorus Part 2!
          const h =
            arch *
            stageBoost *
            (9 +
              bass * 38 * (1 - Math.abs(u - 0.5) * 1.4) +
              mid * 36 * wave +
              high * 34 * hash(i * 11 + Math.floor(frame / 3)));
          return { x: 84 + u * 1752, h: Math.max(3, h) };
        })
      : [];

  // Credits fade choreography (lf 4768 .. 5426)
  const creditsOpacity = interpolate(frame, [4785, 4865, 5260, 5385], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const endLineScale = interpolate(frame, [4752, 4786], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#040509", overflow: "hidden" }}>
      {standaloneAudio && (
        <Audio src={staticFile("audio/type_lunar.mp3")} startFrom={START_GLOBAL_FRAME} />
      )}

      {/* ================================================================= */}
      {/* MASTER VISUAL STAGE                                               */}
      {/* ================================================================= */}
      <AbsoluteFill style={{ transform: `translate3d(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px, 0)` }}>
        {/* ---------------- F1: BLOOD MOON FINGER GUN BANG! ---------------- */}
        {inF1 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/act6_01_finger_gun_bang_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${interpolate(frame, [0, 84, 92], [1.06, 1.21, 1.35], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.in(Easing.cubic),
                }).toFixed(4)})`,
              }}
            />
            {/* Crimson lunar reticle locking onto viewer right before BANG */}
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              <g
                transform={`translate(960 428) scale(${interpolate(frame, [0, 84], [1.45, 0.65], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }).toFixed(3)}) rotate(${(frame * 2.2).toFixed(1)})`}
                opacity={interpolate(frame, [0, 16, 84, 90], [0, 0.85, 0.95, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
              >
                <circle
                  cx={0}
                  cy={0}
                  r={190}
                  fill="none"
                  stroke="rgba(255, 62, 88, 0.9)"
                  strokeWidth={2.2}
                  strokeDasharray="24 14"
                />
                <circle cx={0} cy={0} r={24} fill="rgba(255, 224, 196, 0.7)" />
                {[0, 90, 180, 270].map((d) => (
                  <line
                    key={d}
                    x1={0}
                    y1={-225}
                    x2={0}
                    y2={-155}
                    stroke="#ff2f52"
                    strokeWidth={2.4}
                    transform={`rotate(${d})`}
                  />
                ))}
              </g>
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- F2: COLD WIND SMILING PORTRAIT ----------------- */}
        {inF2 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/v4_act6_02_cold_wind_smile_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: f2Cam.transformOrigin,
                transform: f2Cam.transform,
              }}
            />
            {/* Howling blizzard snowflakes */}
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              {SNOW_FLAKES.map((s) => {
                const dt = frame - 86;
                const x = wrap(s.x0 + dt * s.vx, 2120) - 100;
                const y = wrap(s.y0 + dt * s.vy + Math.sin(dt * 0.08 + s.phase) * 14, 1200) - 60;
                return (
                  <ellipse
                    key={s.id}
                    cx={x}
                    cy={y}
                    rx={s.size * 1.9}
                    ry={s.size * 0.72}
                    fill={s.kind === 1 ? "rgba(255, 88, 114, 0.65)" : "rgba(235, 246, 255, 0.72)"}
                    transform={`rotate(-18 ${x.toFixed(1)} ${y.toFixed(1)})`}
                  />
                );
              })}
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- F3: SINKING SOLITUDE CLOSED-EYES BUBBLES ------- */}
        {inF3 && (
          <AbsoluteFill
            style={{
              opacity: interpolate(frame, [260, 270], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <Img
              src={staticFile("images/v4_act6_03_deep_sea_bubbles_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: f3Cam.transformOrigin,
                transform: f3Cam.transform,
              }}
            />
            {/* Rising silver-cyan ocean bubbles */}
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              {OCEAN_BUBBLES.map((b) => {
                const dt = frame - 260;
                const x = wrap(b.x0 + Math.sin(dt * 0.06 + b.phase) * 26, 1960) - 20;
                const y = wrap(b.y0 + dt * b.vy, 1180) - 40;
                return (
                  <circle
                    key={b.id}
                    cx={x}
                    cy={y}
                    r={b.size}
                    fill="rgba(186, 236, 255, 0.16)"
                    stroke="rgba(220, 248, 255, 0.58)"
                    strokeWidth={1.3}
                  />
                );
              })}
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- F4: UNYIELDING BLAZING V-BROW CLOSE-UP --------- */}
        {inF4 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/v4_act6_04_unyielding_flame_vb_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: f4Cam.transformOrigin,
                transform: f4Cam.transform,
              }}
            />
          </AbsoluteFill>
        )}

        {/* ---------------- F5: CROSSING DARKNESS MEDIUM SHOT -------------- */}
        {inF5 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/v3_act6_05_dark_night_love_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: f5Cam.transformOrigin,
                transform: f5Cam.transform,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(circle at 38% 72%, rgba(255, 198, 178, ${(0.07 + mid * 0.11).toFixed(3)}) 0%, rgba(4,6,18,0.28) 64%, rgba(2,3,10,0.52) 100%)`,
              }}
            />
          </AbsoluteFill>
        )}

        {/* ---------------- F6: SINGING TO HEAVEN CLOSE-UP ----------------- */}
        {inF6 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/act6_06_singing_heaven_closeup_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: f6Cam.transformOrigin,
                transform: f6Cam.transform,
              }}
            />
            {/* Expanding golden soundwave halos radiating into the vast sky */}
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              {[0, 1, 2].map((ring) => {
                const p = ((frame - 1239) * 0.014 + ring / 3) % 1;
                const r = 140 + p * 860;
                const op = (1 - p) * (0.34 + high * 0.25);
                return (
                  <circle
                    key={ring}
                    cx={960}
                    cy={470}
                    r={r}
                    fill="none"
                    stroke={ring === 1 ? `rgba(255, 196, 138, ${op.toFixed(3)})` : `rgba(255, 244, 224, ${op.toFixed(3)})`}
                    strokeWidth={1.8}
                  />
                );
              })}
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- F7: GOLDEN CLOUDS EMBRACE ---------------------- */}
        {inF7 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/act6_07_golden_clouds_embrace_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: f7Cam.transformOrigin,
                transform: f7Cam.transform,
              }}
            />
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.42 + kickEnv * 0.2 }}>
              {GOLDEN_CLOUD_STREAKS.map((w) => {
                const dt = Math.max(0, frame - 1626);
                const x = wrap(w.x0 + dt * w.vx, 2400) - 240;
                const y = wrap(w.y0 + dt * w.vy, 1180) - 50;
                return (
                  <line
                    key={w.id}
                    x1={x}
                    y1={y}
                    x2={x + w.len}
                    y2={y + w.len * 0.14}
                    stroke="rgba(255, 246, 218, 0.36)"
                    strokeWidth={w.thick}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- F8: GRAND PARADISE FLOWERS CLOSE-UP ------------ */}
        {inF8 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/v2_act6_08_flowers_cosmos_closeup_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: f8Cam.transformOrigin,
                transform: f8Cam.transform,
              }}
            />
            {/* Radiant swirling blossoms & golden pollen */}
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              {PARADISE_PETALS.map((p) => {
                const dt = frame - 2018;
                const x = wrap(p.x0 + dt * p.vx, 2160) - 120;
                const y = wrap(p.y0 + dt * p.vy + Math.sin(dt * 0.05 + p.phase) * 32, 1220) - 60;
                const rot = (dt * 2.2 + p.phase * 90) % 360;
                const fill =
                  p.kind === 0
                    ? "rgba(242, 58, 92, 0.80)"
                    : p.kind === 1
                      ? "rgba(255, 252, 245, 0.86)"
                      : p.kind === 2
                        ? "rgba(222, 200, 255, 0.78)"
                        : "rgba(255, 222, 134, 0.84)";
                return (
                  <ellipse
                    key={p.id}
                    cx={x}
                    cy={y}
                    rx={p.size}
                    ry={p.size * 0.46}
                    fill={fill}
                    transform={`rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}
                  />
                );
              })}
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- F9: FREEZING STORM RAIN BREAKTHROUGH ----------- */}
        {inF9 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/v2_act6_09_storm_rain_rush_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: f9Cam.transformOrigin,
                transform: f9Cam.transform,
              }}
            />
            {/* Sunlit prismatic diamond rain streaks */}
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              {SUN_RAIN.map((r) => {
                const dt = frame - 2408;
                const x = wrap(r.x0 + dt * r.vx, 2240) - 160;
                const y = wrap(r.y0 + dt * r.vy, 1240) - 100;
                const stroke =
                  r.kind === 0
                    ? "rgba(255, 246, 214, 0.62)"
                    : r.kind === 1
                      ? "rgba(186, 236, 255, 0.56)"
                      : "rgba(255, 210, 226, 0.46)";
                return (
                  <line
                    key={r.id}
                    x1={x}
                    y1={y}
                    x2={x - r.size * 0.52}
                    y2={y + r.size * 0.85}
                    stroke={stroke}
                    strokeWidth={1.7}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- F10: FINAL DAWN SMILE CLOSE-UP ----------------- */}
        {inF10 && (
          <AbsoluteFill
            style={{
              opacity: interpolate(frame, [3156, 3180], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <Img
              src={staticFile("images/v2_act6_10_dawn_smile_closeup_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: f10Cam.transformOrigin,
                transform: f10Cam.transform,
              }}
            />
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.4 + kickEnv * 0.2 }}>
              {GOLDEN_CLOUD_STREAKS.map((w) => {
                const dt = Math.max(0, frame - 2797);
                const x = wrap(w.x0 - dt * w.vx * 0.9, 2400) - 240;
                const y = wrap(w.y0 + dt * w.vy, 1180) - 50;
                return (
                  <line
                    key={w.id}
                    x1={x}
                    y1={y}
                    x2={x + w.len}
                    y2={y - w.len * 0.14}
                    stroke="rgba(255, 250, 236, 0.36)"
                    strokeWidth={w.thick}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- RECEDING PULSE: POETIC MEMORY ECHOES ----------- */}
        {inMemory && (
          <AbsoluteFill style={{ backgroundColor: "#06070d" }}>
            {MEMORY_ECHOES.map((m, idx) => {
              if (frame < m.start || frame > m.end) return null;
              const op = interpolate(frame, [m.start, m.start + 32, m.end - 32, m.end], [0, 0.72, 0.72, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const desat = interpolate(frame, [3164, 4020], [0.25, 0.78], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <AbsoluteFill key={idx} style={{ opacity: op }}>
                  <Img
                    src={staticFile(m.src)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      transform: `scale(${(1.04 + ((frame - m.start) / (m.end - m.start)) * 0.08).toFixed(4)})`,
                      filter: `grayscale(${(desat * 100).toFixed(0)}%) contrast(1.08) brightness(0.86)`,
                    }}
                  />
                </AbsoluteFill>
              );
            })}
            {/* Rotating silver lunar astrolabe echoing Act 1 */}
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              <g
                transform={`translate(960 540) rotate(${((frame - 3164) * 0.16).toFixed(2)})`}
                opacity={0.45 + kickEnv * 0.25}
              >
                <circle
                  cx={0}
                  cy={0}
                  r={270 + kickEnv * 22}
                  fill="none"
                  stroke="rgba(236, 238, 250, 0.45)"
                  strokeWidth={1.3}
                  strokeDasharray="12 16"
                />
                <circle
                  cx={0}
                  cy={0}
                  r={330}
                  fill="none"
                  stroke="rgba(232, 58, 86, 0.42)"
                  strokeWidth={1}
                  strokeDasharray="48 28"
                />
              </g>
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- F11: EMPTY OPEN SILVER BIRDCAGE EPILOGUE ------- */}
        {inF11 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/act6_11_empty_open_cage_dawn_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                // Slow poetic pull-back: stepping back from the open empty cage!
                transform: `scale(${interpolate(frame, [4020, 4752], [1.11, 1.0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.out(Easing.quad),
                }).toFixed(4)})`,
              }}
            />
            {/* Gentle luminous feathers floating upward from the open cage */}
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              {EPILOGUE_FEATHERS.map((p) => {
                const dt = frame - 4020;
                const x = wrap(p.x0 + dt * p.vx + Math.sin(dt * 0.03 + p.phase) * 24, 1980) - 20;
                const y = wrap(p.y0 + dt * p.vy, 1180) - 40;
                const rot = (dt * 0.6 + p.phase * 57) % 360;
                return (
                  <ellipse
                    key={p.id}
                    cx={x}
                    cy={y}
                    rx={p.size * 1.45}
                    ry={p.size * 0.36}
                    fill={p.kind === 1 ? "rgba(235, 56, 82, 0.65)" : "rgba(248, 248, 255, 0.72)"}
                    transform={`rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}
                  />
                );
              })}
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- FINAL BOOM + THEATRICAL CREDITS ---------------- */}
        {inCredits && (
          <AbsoluteFill style={{ backgroundColor: "#040509" }}>
            {/* Collapsing silver-crimson horizon line on the 05:26.20 impact boom */}
            {endLineScale > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: `${(endLineScale * 1920).toFixed(1)}px`,
                  height: 3,
                  transform: "translate(-50%, -50%)",
                  background: "linear-gradient(90deg, rgba(255,255,255,0), #fff6f8, #e83254, #fff6f8, rgba(255,255,255,0))",
                  boxShadow: "0 0 28px rgba(240, 52, 82, 0.9)",
                }}
              />
            )}

            {/* Elegant Theatrical End Card */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                opacity: creditsOpacity,
                gap: 20,
              }}
            >
              {/* Lunar Phases Emblem */}
              <svg width={220} height={36} viewBox="0 0 220 36">
                <circle cx={34} cy={18} r={10} fill="none" stroke="rgba(226, 224, 240, 0.55)" strokeWidth={1.2} />
                <path d="M 80 8 A 10 10 0 0 0 80 28 A 6 10 0 0 1 80 8 Z" fill="rgba(232, 230, 244, 0.75)" />
                <circle cx={110} cy={18} r={11} fill="#dc2c4c" opacity={0.92} />
                <path d="M 140 8 A 10 10 0 0 1 140 28 A 6 10 0 0 0 140 8 Z" fill="rgba(232, 230, 244, 0.75)" />
                <circle cx={186} cy={18} r={10} fill="none" stroke="rgba(226, 224, 240, 0.55)" strokeWidth={1.2} />
              </svg>

              <div
                style={{
                  fontFamily: "'Garamond', 'Georgia', serif",
                  fontSize: 64,
                  fontWeight: 400,
                  letterSpacing: "0.42em",
                  color: "#f6f5fc",
                  paddingLeft: "0.42em",
                  textShadow: "0 0 32px rgba(228, 48, 78, 0.36)",
                }}
              >
                TYPE LUNAR
              </div>

              <div
                style={{
                  width: 320,
                  height: 1,
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0), rgba(232, 58, 86, 0.75), rgba(255,255,255,0))",
                  margin: "4px 0 8px",
                }}
              />

              <div
                style={{
                  fontFamily: "var(--font-zh-serif)",
                  fontSize: 20,
                  letterSpacing: "0.24em",
                  color: "rgba(226, 224, 240, 0.84)",
                }}
              >
                Music &amp; Arrangement : KD &nbsp;／&nbsp; Vocal : 瑶山百霊 (Yonder Voice)
              </div>
              <div
                style={{
                  fontFamily: "'Garamond', 'Georgia', serif",
                  fontSize: 18,
                  letterSpacing: "0.28em",
                  color: "rgba(208, 206, 228, 0.68)",
                }}
              >
                STARRING · REISEN UDONGEIN INABA
              </div>

              <div
                style={{
                  marginTop: 22,
                  fontFamily: "Consolas, monospace",
                  fontSize: 14,
                  letterSpacing: "0.38em",
                  color: "rgba(235, 76, 102, 0.82)",
                }}
              >
                — FAREWELL, MY CAGE —
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* Expanding Finger Gun BANG Shockwave Ring (lf 84..114) centered on fingertip */}
        {bangProgress >= 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <circle
              cx={960}
              cy={428}
              r={40 + bangProgress * 1280}
              fill="none"
              stroke={`rgba(255, 72, 104, ${((1 - bangProgress) * 0.92).toFixed(3)})`}
              strokeWidth={18 * (1 - bangProgress) + 2}
            />
            <circle
              cx={960}
              cy={428}
              r={20 + bangProgress * 980}
              fill="none"
              stroke={`rgba(255, 246, 232, ${((1 - bangProgress) * 0.88).toFixed(3)})`}
              strokeWidth={9 * (1 - bangProgress) + 1}
            />
          </svg>
        )}

        {/* Double Chorus Sleek Celestial Horizon Spectrum */}
        {spectrumBars.length > 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {spectrumBars.map((b, i) => (
              <rect
                key={i}
                x={b.x - 2}
                y={1064 - b.h}
                width={4}
                height={b.h}
                rx={2}
                fill={
                  inF2 || inF3
                    ? i % 6 === 0
                      ? "rgba(242, 62, 92, 0.72)"
                      : "rgba(186, 232, 255, 0.52)"
                    : i % 6 === 0
                      ? "rgba(242, 62, 92, 0.78)"
                      : "rgba(255, 244, 226, 0.48)"
                }
              />
            ))}
          </svg>
        )}
      </AbsoluteFill>

      {/* ================================================================= */}
      {/* BILINGUAL LYRICS (Carryover 離さないよ + Full Double Chorus + 2x Kagome) */}
      {/* ================================================================= */}
      {/* Carryover climax line during Finger Gun lock-on (04:07.00 - 04:08.44) — shakes continuously with camera! */}
      <BilingualLyric
        ja="離さないよ"
        zh="绝不会再放手"
        startFrame={standaloneAudio ? 0 : -60}
        endFrame={82}
        mode="horizontal-bottom-climax"
        crimson
        glitchTailCount={2}
        customStyle={{
          bottom: 0,
          paddingBottom: 68,
          transform:
            frame <= 88
              ? `translate3d(${(shakeX * 0.65).toFixed(1)}px, ${(shakeY * 0.65).toFixed(1)}px, 0)`
              : undefined,
        }}
      />

      {/* Double Chorus Part 1 (04:08.44 - 04:34.10) — Unified poetic translations with Chorus 1 */}
      <BilingualLyric
        ja="冷たい風の中で"
        zh="在凛冽刺骨的寒风之中"
        startFrame={86}
        endFrame={258}
        mode="horizontal-bottom-climax"
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="孤独を海に沈めてく"
        zh="将孤独沉入无垠沧海"
        startFrame={260}
        endFrame={454}
        mode="horizontal-bottom-climax"
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="追い続けた思いを"
        zh="将一路追寻至今的思念"
        startFrame={464}
        endFrame={652}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="負けない力に"
        zh="化作永不屈服的力量"
        startFrame={652}
        endFrame={830}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="暗闇を乗り越えて"
        zh="跨越漫漫无尽的暗夜"
        startFrame={868}
        endFrame={1051}
        mode="horizontal-bottom-climax"
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="永遠の愛を求める"
        zh="追寻那份永恒不灭的爱"
        startFrame={1051}
        endFrame={1235}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="私だけの歌声"
        zh="独属于我的这曲歌声"
        startFrame={1239}
        endFrame={1425}
        mode="horizontal-bottom-climax"
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="大空を響き渡れ"
        zh="响彻这片浩瀚苍穹吧"
        startFrame={1425}
        endFrame={1620}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />

      {/* Double Chorus Part 2 (04:34.10 - 04:59.74) */}
      <BilingualLyric
        ja="叢雲を飛び越えて"
        zh="飞跃层叠翻涌的阴云"
        startFrame={1626}
        endFrame={1820}
        mode="horizontal-bottom-climax"
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="優しさを手に握りしめ"
        zh="将那份温柔紧握于掌心"
        startFrame={1820}
        endFrame={2014}
        mode="horizontal-bottom-climax"
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="色鮮やかに咲かせ"
        zh="让色彩绚烂地绽放吧"
        startFrame={2018}
        endFrame={2209}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="幸せの花を咲かせ"
        zh="让幸福之花尽情盛开吧"
        startFrame={2209}
        endFrame={2402}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="凍てついた雨を抜け"
        zh="穿透这刺骨冰冷的冻雨"
        startFrame={2408}
        endFrame={2596}
        mode="horizontal-bottom-climax"
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="まっすぐ前に突き進め"
        zh="笔直向前奋力突进吧"
        startFrame={2596}
        endFrame={2790}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="悲しみと憂いさえ"
        zh="连同悲伤与无尽忧郁"
        startFrame={2797}
        endFrame={2983}
        mode="horizontal-bottom-climax"
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="すべてを振り払ってゆけ"
        zh="将一切尽数挥散而去"
        startFrame={2983}
        endFrame={3160}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />

      {/* Epilogue: Final Two Whispered "かごめかごめ" over the Open Empty Cage */}
      <BilingualLyric
        ja="「かごめかごめ」"
        zh="「笼中鸟啊笼中鸟」"
        startFrame={4022}
        endFrame={4190}
        mode="vertical-right"
        customStyle={{
          top: 186,
          right: 170,
          filter: "drop-shadow(0 2px 14px rgba(10, 12, 24, 0.85))",
        }}
      />
      <BilingualLyric
        ja="「かごめかごめ」"
        zh="「笼中鸟啊笼中鸟」"
        startFrame={4371}
        endFrame={4565}
        mode="vertical-left"
        crimson
        customStyle={{
          top: 196,
          left: 150,
          filter: "drop-shadow(0 2px 14px rgba(10, 12, 24, 0.88))",
        }}
      />

      {/* ================================================================= */}
      {/* SOFT VIGNETTE + DYNAMIC EPILOGUE CINEMA LETTERBOX                 */}
      {/* ================================================================= */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 54%, rgba(4,5,12,0.42) 86%, rgba(3,4,9,0.74) 100%)",
        }}
      />
      {letterboxBar > 0.5 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: letterboxBar,
              backgroundColor: "#040509",
              borderBottom: "1px solid rgba(226, 224, 240, 0.22)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: letterboxBar,
              backgroundColor: "#040509",
              borderTop: "1px solid rgba(226, 224, 240, 0.22)",
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {/* ================================================================= */}
      {/* BOUNDED BEAT-LOCKED TRANSITION FLASHES                            */}
      {/* ================================================================= */}
      {peakFlash > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            backgroundColor:
              fBang > 0.25
                ? `rgba(255, 236, 232, ${(fBang * 0.92).toFixed(3)})`
                : fEntry > 0.2
                  ? `rgba(255, 224, 232, ${(fEntry * 0.88).toFixed(3)})`
                  : `rgba(255, 250, 242, ${(peakFlash * 0.72).toFixed(3)})`,
            mixBlendMode: "screen",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
