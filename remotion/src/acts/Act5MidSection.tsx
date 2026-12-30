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
import audioAct5 from "../data/audio_analysis_act5.json";
import { AcidOscilloscope } from "../components/AcidOscilloscope";
import { BilingualLyric } from "../components/BilingualLyric";
import { buildSafeTransform, computeMacroFaceCamera, computeSoaringCamera } from "../utils/cameraMotion";

const START_GLOBAL_FRAME = 8646; // 02:24.10 (seamless splice after Act 4 "大空を響き渡れ")
export const ACT5_SPLICE_TO_ACT6_LOCAL = 6174; // 04:07.00 = global f14820 (into Finger Gun!)
export const ACT5_DURATION_FRAMES = 6330; // 02:24.10 -> 04:09.60 (105.50s standalone preview)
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

const formatTimecode = (globalFrame: number, fps = 60): string => {
  const sec = globalFrame / fps;
  const mins = Math.floor(sec / 60);
  const rem = sec - mins * 60;
  const whole = Math.floor(rem);
  const cs = Math.floor((rem - whole) * 100);
  return `${String(mins).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
};

// Varied directional close-up flash presets for Part A (00:00-00:13) so every flash feels fresh!
interface FlashSpec {
  src: string;
  fx: number;
  fy: number;
  scale: number;
  dx: number;
  dy: number;
  rot: number;
}

const INTERLUDE_FLASH_POOL: FlashSpec[] = [
  { src: "images/act1_03_crimson_eyes_macro_hd.png", fx: 0.62, fy: 0.44, scale: 1.48, dx: -35, dy: 12, rot: -2.2 },
  { src: "images/act5_10_acid_lunatic_profile_hd.png", fx: 0.36, fy: 0.42, scale: 1.42, dx: 28, dy: -16, rot: 2.0 },
  { src: "images/act2_03_crimson_moon_singing_hd.png", fx: 0.58, fy: 0.36, scale: 1.54, dx: -24, dy: 24, rot: -1.8 },
  { src: "images/act4_00_anata_nanoka_point_hd.png", fx: 0.68, fy: 0.52, scale: 1.46, dx: -40, dy: -10, rot: 2.8 },
  { src: "images/act3_02_distorted_mirror_phantom_hd.png", fx: 0.44, fy: 0.38, scale: 1.52, dx: 34, dy: 18, rot: -2.4 },
  { src: "images/act5_03_regret_hand_macro_hd.png", fx: 0.56, fy: 0.46, scale: 1.38, dx: -18, dy: -22, rot: 1.5 },
  // Recycled v1 wide vistas repurposed as razor-sharp archival flash frames
  { src: "images/act4_01_cold_wind_ocean_flight_hd.png", fx: 0.52, fy: 0.46, scale: 1.44, dx: 22, dy: -14, rot: -2.0 },
  { src: "images/act5_05_reach_hand_warm_hd.png", fx: 0.42, fy: 0.34, scale: 1.54, dx: -20, dy: 16, rot: 1.9 },
];

// Acid 303 & Stutter high-impact macro zoom crop pool (all routed through edge-safe centered math!)
interface AcidCutSpec {
  src: string;
  fx: number;
  fy: number;
  zoom: number;
  rot: number;
}

const ACID_CUT_POOL: AcidCutSpec[] = [
  { src: "images/act5_10_acid_lunatic_profile_hd.png", fx: 0.38, fy: 0.42, zoom: 1.36, rot: -1.8 },
  { src: "images/act5_01_archive_prism_interlude_hd.png", fx: 0.39, fy: 0.35, zoom: 1.52, rot: 2.4 },
  { src: "images/v2_act5_08_frozen_rain_closeup_hd.png", fx: 0.48, fy: 0.42, zoom: 1.40, rot: -2.6 },
  { src: "images/act4_00_anata_nanoka_point_hd.png", fx: 0.56, fy: 0.46, zoom: 1.34, rot: 1.9 },
  { src: "images/v2_act5_04_battle_rise_closeup_hd.png", fx: 0.42, fy: 0.38, zoom: 1.42, rot: -2.0 },
  { src: "images/act1_03_crimson_eyes_macro_hd.png", fx: 0.52, fy: 0.48, zoom: 1.42, rot: 2.2 },
  { src: "images/act5_08_frozen_rain_dash_hd.png", fx: 0.48, fy: 0.42, zoom: 1.48, rot: -2.4 },
  { src: "images/act5_09_sweep_sorrow_wings_hd.png", fx: 0.64, fy: 0.40, zoom: 1.46, rot: -1.6 },
  { src: "images/act4_02_unyielding_power_closeup_hd.png", fx: 0.54, fy: 0.38, zoom: 1.52, rot: 2.3 },
  { src: "images/act5_03_regret_hand_macro_hd.png", fx: 0.58, fy: 0.44, zoom: 1.38, rot: 2.5 },
  { src: "images/act6_04_unyielding_flame_rise_hd.png", fx: 0.44, fy: 0.36, zoom: 1.48, rot: -2.1 },
  { src: "images/act6_09_rainbow_rain_breakthrough_hd.png", fx: 0.46, fy: 0.42, zoom: 1.46, rot: 2.0 },
];

const STUTTER_MONTAGE_POOL: AcidCutSpec[] = [
  { src: "images/v2_act1_01_silver_cage_hd.png", fx: 0.42, fy: 0.44, zoom: 1.44, rot: -1.5 },
  { src: "images/act1_03_crimson_eyes_macro_hd.png", fx: 0.60, fy: 0.48, zoom: 1.52, rot: 2.1 },
  { src: "images/act2_01_shattered_dream_sky_hd.png", fx: 0.50, fy: 0.40, zoom: 1.38, rot: -2.2 },
  { src: "images/act3_03_breaking_cage_prelude_hd.png", fx: 0.46, fy: 0.38, zoom: 1.46, rot: 1.8 },
  { src: "images/act4_00_anata_nanoka_point_hd.png", fx: 0.64, fy: 0.48, zoom: 1.42, rot: -2.5 },
  { src: "images/act4_01_cold_wind_ocean_flight_hd.png", fx: 0.54, fy: 0.44, zoom: 1.36, rot: 2.0 },
  { src: "images/v2_act4_02_unyielding_closeup_hd.png", fx: 0.48, fy: 0.40, zoom: 1.38, rot: -1.8 },
  { src: "images/act5_02_abyss_cliff_wide_hd.png", fx: 0.28, fy: 0.42, zoom: 1.58, rot: -1.4 },
  { src: "images/act5_03_regret_hand_macro_hd.png", fx: 0.56, fy: 0.46, zoom: 1.45, rot: 1.7 },
  { src: "images/act5_04_present_battle_rise_hd.png", fx: 0.42, fy: 0.36, zoom: 1.48, rot: -2.1 },
  { src: "images/v2_act5_05_reach_warm_closeup_hd.png", fx: 0.44, fy: 0.38, zoom: 1.38, rot: 1.5 },
  { src: "images/act5_06_soar_clouds_wide_hd.png", fx: 0.56, fy: 0.42, zoom: 1.46, rot: -2.3 },
  { src: "images/act5_07_flowers_bloom_closeup_hd.png", fx: 0.48, fy: 0.38, zoom: 1.48, rot: 2.2 },
  { src: "images/v2_act5_08_frozen_rain_closeup_hd.png", fx: 0.48, fy: 0.42, zoom: 1.42, rot: -2.6 },
  { src: "images/act5_09_sweep_sorrow_wings_hd.png", fx: 0.62, fy: 0.38, zoom: 1.44, rot: 1.9 },
  { src: "images/act5_10_acid_lunatic_profile_hd.png", fx: 0.36, fy: 0.42, zoom: 1.48, rot: -1.6 },
  { src: "images/act5_11_zero_gravity_prism_hd.png", fx: 0.48, fy: 0.58, zoom: 1.44, rot: 2.4 },
  // Recycled v1/v2 Act 6 vistas & starry portrait woven into the climax acceleration montage!
  { src: "images/act6_04_unyielding_flame_rise_hd.png", fx: 0.42, fy: 0.36, zoom: 1.46, rot: -2.0 },
  { src: "images/v2_act6_05_eternal_love_closeup_hd.png", fx: 0.49, fy: 0.39, zoom: 1.48, rot: 1.8 },
  { src: "images/act6_08_paradise_flowers_cosmos_hd.png", fx: 0.48, fy: 0.40, zoom: 1.42, rot: -2.2 },
  { src: "images/act6_10_final_liberation_wings_hd.png", fx: 0.42, fy: 0.38, zoom: 1.45, rot: 2.1 },
];

const SKY_WIND_STREAKS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  x0: hash(i * 29 + 5) * 2400,
  y0: 60 + hash(i * 29 + 11) * 960,
  vx: -18 - hash(i * 29 + 13) * 18,
  vy: -2.8 - hash(i * 29 + 17) * 4.0,
  len: 150 + hash(i * 29 + 23) * 250,
  thick: 1.5 + hash(i * 29 + 31) * 2.4,
}));

interface Particle {
  id: number;
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  hue: number;
}

const FEATHER_PARTICLES: Particle[] = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x0: hash(i * 11 + 2) * 2040,
  y0: hash(i * 11 + 5) * 1160,
  vx: -1.2 - hash(i * 11 + 7) * 2.2,
  vy: 0.7 + hash(i * 11 + 13) * 1.4,
  size: 5 + hash(i * 11 + 17) * 10,
  phase: hash(i * 11 + 19) * Math.PI * 2,
  hue: i % 4 === 0 ? 1 : 0,
}));

const FLOWER_PETALS: Particle[] = Array.from({ length: 44 }, (_, i) => ({
  id: i,
  x0: hash(i * 17 + 3) * 2120,
  y0: hash(i * 17 + 7) * 1200,
  vx: -3.2 - hash(i * 17 + 11) * 4.5,
  vy: -1.4 + hash(i * 17 + 13) * 3.4,
  size: 6 + hash(i * 17 + 23) * 11,
  phase: hash(i * 17 + 29) * Math.PI * 2,
  hue: i % 4,
}));

const RAIN_STREAKS: Particle[] = Array.from({ length: 58 }, (_, i) => ({
  id: i,
  x0: hash(i * 23 + 1) * 2200,
  y0: hash(i * 23 + 5) * 1240,
  vx: -18 - hash(i * 23 + 9) * 16,
  vy: 28 + hash(i * 23 + 15) * 22,
  size: 55 + hash(i * 23 + 19) * 110,
  phase: hash(i * 23 + 27),
  hue: i % 7 === 0 ? 1 : 0,
}));

// Horizontal glitch tear bands for 1:04 (Chorus 2 -> Acid 303 hard fracture!)
const GLITCH_SLICES = [
  { y: 0, h: 118, dir: 1, shift: 110 },
  { y: 118, h: 92, dir: -1, shift: 165 },
  { y: 210, h: 146, dir: 1, shift: 78 },
  { y: 356, h: 84, dir: -1, shift: 210 },
  { y: 440, h: 150, dir: 1, shift: 140 },
  { y: 590, h: 110, dir: -1, shift: 185 },
  { y: 700, h: 132, dir: 1, shift: 95 },
  { y: 832, h: 116, dir: -1, shift: 170 },
  { y: 948, h: 132, dir: 1, shift: 120 },
];

interface Act5MidSectionProps {
  standaloneAudio?: boolean;
}

export const Act5MidSection: React.FC<Act5MidSectionProps> = ({ standaloneAudio = true }) => {
  const frame = useCurrentFrame(); // Local frame 0 .. 6330
  const globalFrame = START_GLOBAL_FRAME + frame;

  const rms = sample(audioAct5.rms, frame);
  const bass = sample(audioAct5.bass, frame);
  const mid = sample(audioAct5.mid, frame);
  const high = sample(audioAct5.high, frame);
  const onset = sample(audioAct5.onset, frame);

  const beatFloat = frame / FRAMES_PER_BEAT;
  const beatIndex = Math.floor(beatFloat);
  const beatPhase = beatFloat - beatIndex;
  const kickEnv = Math.exp(-beatPhase * 5.8) * Math.max(0.28, bass);

  // =========================================================================
  // DYNAMIC CINEMA LETTERBOX
  // =========================================================================
  let letterboxBar = 0;
  if (frame < 730) {
    letterboxBar = interpolate(frame, [0, 26, 710, 730], [0, 34, 34, 68], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  } else if (frame < 1592) {
    letterboxBar = 68;
  } else if (frame < 2369) {
    letterboxBar = interpolate(frame, [1592, 1618, 2320, 2369], [68, 40, 40, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  } else if (frame < 3896) {
    letterboxBar = 0;
  } else if (frame < 6114) {
    // Acid 303 & Extended Stutter fade: sleek 36px cyber-editorial frame, opening smoothly to 0px at 1:42!
    letterboxBar = interpolate(frame, [3896, 3918, 5754, 6114], [0, 36, 36, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else {
    letterboxBar = 0;
  }

  // =========================================================================
  // 0:10 - 0:13.2 CINEMATIC BLINK / EYELID CLOSE -> SNAP OPEN INTO VERSE 2!
  // Scene swaps from Part A -> E2 at lf 784 WHILE EYELIDS ARE 100% PITCH-BLACK SHUT (776..790),
  // then eyelids snap wide open at lf 790..816 directly revealing E2 on "怯えていた過去から"!
  // =========================================================================
  let eyelidClose = 0; // 0 = wide open, 1 = fully shut
  let eyelidBlurPx = 0;
  if (frame >= 596 && frame <= 818) {
    if (frame < 646) {
      // First weary half-blink down
      eyelidClose = interpolate(frame, [596, 626, 646], [0, 0.72, 0.28], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.sin),
      });
    } else if (frame < 790) {
      // Heavy eyelids slowly droop completely shut by lf 776 and hold 100% closed across the lf 784 cut!
      eyelidClose = interpolate(frame, [646, 776, 790], [0.28, 1.0, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
    } else {
      // SNAP WIDE OPEN directly onto E2 right at "怯えていた過去から" (lf 790..816)!
      eyelidClose = interpolate(frame, [790, 816], [1.0, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.exp),
      });
    }

    if (frame < 790) {
      eyelidBlurPx = interpolate(frame, [600, 776], [0, 8.5], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.in(Easing.quad),
      });
    } else {
      eyelidBlurPx = interpolate(frame, [790, 810], [6.5, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.exp),
      });
    }
  }

  // =========================================================================
  // ACTIVE SHOT FLAGS
  // =========================================================================
  const inPartA = frame < 784;
  const partABeatInBar = beatIndex % 4;
  // Stop flashing once deep eyelid close starts at lf 646 so the blink feels hypnotic & clean
  const isPartAFlash =
    inPartA &&
    frame >= 72 &&
    frame < 646 &&
    partABeatInBar === 3 &&
    beatPhase < 0.42;
  const partAFlashSpec =
    INTERLUDE_FLASH_POOL[Math.max(0, Math.floor(frame / 24)) % INTERLUDE_FLASH_POOL.length];
  const partAFlashSafe = buildSafeTransform({
    scale: partAFlashSpec.scale + kickEnv * 0.08,
    tx: partAFlashSpec.dx,
    ty: partAFlashSpec.dy,
    rotDeg: partAFlashSpec.rot,
    focusX: partAFlashSpec.fx,
    focusY: partAFlashSpec.fy,
  });

  const inE2 = frame >= 784 && frame < 1188;
  const inE3 = frame >= 1188 && frame < 1592;
  const inE4 = frame >= 1592 && frame < 1963;
  const inE5 = frame >= 1963 && frame < 2369;
  const inE6 = frame >= 2369 && frame < 2744;
  const inE7 = frame >= 2744 && frame < 3133;
  const inE8 = frame >= 3133 && frame < 3529;
  const inE9 = frame >= 3529 && frame < 3896;

  // Part E: Acid 303 -> Ethereal -> Extended Stutter (now runs ALL THE WAY to lf 6114 / 1:42!)
  const inAcidPhase1 = frame >= 3896 && frame < 4674;
  const inAcidPhase2 = frame >= 4674 && frame < 5484;
  const inStutterActive = frame >= 5484 && frame < 6114; // Extended through 1:36..1:42!
  const inOath = frame >= 5754; // Crimson Moon Oath sits underneath 1:36..1:42 and emerges in full glory!

  // Acid Phase 1 fast cuts (03:35-03:42) with macro zoom & sudden rack-focus blur bursts!
  const inAcidFastCuts = frame >= 4254 && frame < 4674;
  const acidCutStep = Math.max(0, Math.floor((frame - 4254) / 12));
  const acidCutLocalF = Math.max(0, frame - 4254) % 12;
  const acidCutSpec = ACID_CUT_POOL[acidCutStep % ACID_CUT_POOL.length];
  const acidCutMirror = acidCutStep % 4 === 2;
  const acidCutSafe = buildSafeTransform({
    scale: acidCutSpec.zoom + kickEnv * 0.09,
    rotDeg: acidCutSpec.rot,
    mirrorX: acidCutMirror,
    focusX: acidCutSpec.fx,
    focusY: acidCutSpec.fy,
  });
  const acidCutCrimsonStrobe = acidCutStep % 6 === 5 && beatPhase < 0.25;
  // Occasional sudden rack-focus blur burst on Acid cuts
  const acidBlurBurst =
    inAcidFastCuts && acidCutStep % 3 === 1
      ? interpolate(acidCutLocalF, [0, 5, 11], [9.5, 1.5, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : inAcidPhase1 && !inAcidFastCuts && beatIndex % 4 === 2 && beatPhase < 0.28
        ? interpolate(beatPhase, [0, 0.28], [6.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : 0;

  // Stutter accelerating montage (lf 5484 .. 6114)
  // Full opacity during 5484..5754, then gradually fades 0.92 -> 0 across 5754..6114 (1:36-1:42)
  // to reveal the monumental Crimson Moon Oath artwork underneath!
  let stutterIdx = 0;
  let stutterStepLocal = 0;
  if (inStutterActive) {
    const sf = frame - 5484;
    if (sf < 96) {
      stutterIdx = Math.floor(sf / 12);
      stutterStepLocal = sf % 12;
    } else if (sf < 168) {
      stutterIdx = 8 + Math.floor((sf - 96) / 8);
      stutterStepLocal = (sf - 96) % 8;
    } else if (sf < 222) {
      stutterIdx = 17 + Math.floor((sf - 168) / 6);
      stutterStepLocal = (sf - 168) % 6;
    } else if (sf < 270) {
      stutterIdx = 26 + Math.floor((sf - 222) / 4);
      stutterStepLocal = (sf - 222) % 4;
    } else {
      // 1:36..1:42 (lf 5754..6114): rhythmic 8f macro flashes fading out over Oath background!
      stutterIdx = 38 + Math.floor((sf - 270) / 8);
      stutterStepLocal = (sf - 270) % 8;
    }
  }
  const stutterSpec = STUTTER_MONTAGE_POOL[Math.max(0, stutterIdx) % STUTTER_MONTAGE_POOL.length];
  const stutterSafe = buildSafeTransform({
    scale: stutterSpec.zoom + kickEnv * 0.07,
    rotDeg: stutterSpec.rot,
    mirrorX: stutterIdx % 5 === 0,
    focusX: stutterSpec.fx,
    focusY: stutterSpec.fy,
  });
  const stutterBlurBurst =
    inStutterActive && stutterIdx % 3 === 2
      ? interpolate(stutterStepLocal, [0, 4], [8.5, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Master opacity for the Acid/Stutter overlay shell during 1:36..1:42 (lf 5754..6114) fade-out!
  const acidShellOpacity =
    frame < 5754
      ? 1
      : interpolate(frame, [5754, 6114], [0.92, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.quad),
        });

  // =========================================================================
  // UPGRADED SECTION TRANSITIONS:
  //   1) 0:39 (lf 2318..2405) Dawn Prism Blade Burst (Verse 2 -> Chorus 2!)
  //   2) 1:04 (lf 3876..3916) Horizontal RGB Glitch Tear (Chorus 2 -> Acid 303!)
  // =========================================================================
  const inDawnTransition = frame >= 2324 && frame <= 2404;
  const dawnBurstProgress = inDawnTransition
    ? interpolate(frame, [2369, 2404], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.exp),
      })
    : -1;
  const dawnChargeProgress =
    frame >= 2324 && frame < 2369
      ? interpolate(frame, [2324, 2369], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.in(Easing.cubic),
        })
      : 0;

  const inAcidGlitchTear = frame >= 3876 && frame < 3912;
  const acidTearIntensity = inAcidGlitchTear
    ? frame < 3896
      ? interpolate(frame, [3876, 3896], [0.15, 1.0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.in(Easing.quad),
        })
      : interpolate(frame, [3896, 3912], [1.0, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.exp),
        })
    : 0;

  // =========================================================================
  // STRICTLY BOUNDED TRANSITION FLASH PULSES
  // =========================================================================
  const flashPulse = (start: number, dur: number, peak: number): number => {
    if (frame < start || frame > start + dur) return 0;
    return interpolate(frame, [start, start + dur], [peak, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.exp),
    });
  };
  const flashEntry = flashPulse(0, 18, 0.72);
  const flashBattle = flashPulse(1592, 20, 0.82);
  const flashChorus2 = flashPulse(2369, 26, 0.96);
  const flashFlowers = flashPulse(2744, 18, 0.52);
  const flashRain = flashPulse(3133, 18, 0.72);
  const flashSweep = flashPulse(3529, 18, 0.62);
  const flashAcid = flashPulse(3896, 16, 0.88);
  const flashOathReveal = flashPulse(6114, 22, 0.78); // crisp crimson-gold pop when shell fully vanishes at 1:42!
  // Pre-flash bridge into Act 6's 04:07.00 Finger Gun cut (lf 6167..6174 when stitched)
  const flashAct6PreHandoff = !standaloneAudio
    ? interpolate(frame, [6167, 6174], [0, 0.56], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.in(Easing.quad),
      })
    : 0;

  // Agile sky-weaving cameras for Chorus 2 (E6..E9) + Macro Face Close-Up for E5 Dawn Smile!
  const e5DiveZoom = interpolate(frame, [2318, 2369], [0, 0.42], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.exp),
  });
  const e5DiveRot = interpolate(frame, [2324, 2369], [0, 5.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const e5Cam = computeMacroFaceCamera({
    frame,
    start: 1963,
    end: 2369,
    kickEnv,
    focusX: 0.42,
    focusY: 0.43,
    targetX: 0.46,
    targetY: 0.44,
    startScale: 1.9,
    endScale: 2.18,
    entryBurst: 0.1,
    driftPx: 11,
    swayDeg: 0.75,
    extraZoom: e5DiveZoom,
    extraRot: e5DiveRot,
  });
  const e6Cam = computeSoaringCamera({
    frame,
    start: 2369,
    end: 2744,
    kickEnv,
    preset: "soar-arc-right",
    entryBurst: 1.25,
  });
  const e7Cam = computeSoaringCamera({
    frame,
    start: 2744,
    end: 3133,
    kickEnv,
    preset: "float-drift",
    entryBurst: 0.9,
  });
  const e8Cam = computeSoaringCamera({
    frame,
    start: 3133,
    end: 3529,
    kickEnv,
    preset: "dive-rush",
    entryBurst: 1.15,
  });
  const e9Cam = computeSoaringCamera({
    frame,
    start: 3529,
    end: 3896,
    kickEnv,
    preset: "soar-arc-left",
    entryBurst: 1.05,
  });

  const act6Explosion = interpolate(frame, [6180, 6256, 6262, 6315], [0, 0.38, 1.0, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Chorus 2 Horizon Spectrum
  const chorusBars =
    frame >= 2369 && frame < 3896
      ? Array.from({ length: 64 }, (_, i) => {
          const u = i / 63;
          const arch = Math.sin(u * Math.PI);
          const wave = Math.abs(Math.sin(i * 0.45 + frame * 0.13));
          const h =
            arch *
            (10 +
              bass * 42 * (1 - Math.abs(u - 0.5) * 1.4) +
              mid * 38 * wave +
              high * 32 * hash(i * 7 + Math.floor(frame / 3)));
          return { x: 96 + u * 1728, h: Math.max(3, h) };
        })
      : [];

  // Camera shake on intense cuts & transitions
  const shakePower =
    inAcidGlitchTear
      ? 14 * acidTearIntensity
      : frame >= 2369 && frame <= 2388
        ? interpolate(frame, [2369, 2388], [13, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : inStutterActive
          ? 6.0 * acidShellOpacity
          : inAcidFastCuts
            ? 4.8 * kickEnv
            : inE8 || inE4
              ? 3.2 * kickEnv
              : inOath && frame >= 6114
                ? interpolate(frame, [6114, 6260], [1.5, 9.0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })
                : 0;
  const shakeX = shakePower > 0 ? (hash(frame * 13 + 1) - 0.5) * 2 * shakePower : 0;
  const shakeY = shakePower > 0 ? (hash(frame * 13 + 7) - 0.5) * 2 * shakePower : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040509", overflow: "hidden" }}>
      {standaloneAudio && (
        <Audio src={staticFile("audio/type_lunar.mp3")} startFrom={START_GLOBAL_FRAME} />
      )}

      {/* ================================================================= */}
      {/* MASTER VISUAL STAGE                                               */}
      {/* ================================================================= */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px, 0)`,
          filter: eyelidBlurPx > 0.15 ? `blur(${eyelidBlurPx.toFixed(2)}px)` : undefined,
        }}
      >
        {/* ---------------- PART A: ARCHIVE FACE PUSH-IN + MACRO FLASHES --- */}
        {inPartA && (
          <AbsoluteFill>
            {isPartAFlash ? (
              <Img
                src={staticFile(partAFlashSpec.src)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transformOrigin: partAFlashSafe.transformOrigin,
                  transform: partAFlashSafe.transform,
                  filter: "contrast(1.24) brightness(1.08) saturate(1.08)",
                }}
              />
            ) : (
              <Img
                src={staticFile("images/act5_01_archive_prism_interlude_hd.png")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  // Continuously zooms & tracks straight toward Reisen's face across 00:00..00:13.2!
                  transformOrigin: "39% 35%",
                  transform: `scale(${(
                    1.04 +
                    interpolate(frame, [0, 792], [0, 0.48], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                      easing: Easing.inOut(Easing.quad),
                    }) +
                    kickEnv * 0.022
                  ).toFixed(4)}) rotate(${interpolate(frame, [0, 792], [-1.2, 0.8]).toFixed(2)}deg)`,
                  filter: "contrast(1.06)",
                }}
              />
            )}
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              <line x1={84} y1={96} x2={540} y2={96} stroke="rgba(235, 52, 76, 0.72)" strokeWidth={1.5} />
              <text
                x={84}
                y={82}
                fill="rgba(244, 244, 250, 0.85)"
                fontFamily="Consolas, monospace"
                fontSize={15}
                letterSpacing="0.26em"
              >
                {`ACT V // ARCHIVE INTERLUDE   ${formatTimecode(globalFrame)}`}
              </text>
              <text
                x={1836}
                y={82}
                textAnchor="end"
                fill="rgba(235, 58, 82, 0.85)"
                fontFamily="Consolas, monospace"
                fontSize={15}
                letterSpacing="0.22em"
              >
                {frame >= 600
                  ? "MEMORY_DIVE // CLOSING"
                  : isPartAFlash
                    ? "MACRO_SLICE // LOCK"
                    : "LUNAR_PRISM // 150 BPM"}
              </text>
              <circle
                cx={960}
                cy={540}
                r={260 + kickEnv * 45}
                fill="none"
                stroke={isPartAFlash ? "rgba(236, 42, 68, 0.65)" : "rgba(240, 242, 252, 0.24)"}
                strokeWidth={1.4}
                strokeDasharray="18 14"
                transform={`rotate(${(frame * 0.45).toFixed(1)} 960 540)`}
              />
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- PART B1: ABYSS CLIFF WIDE (E2) ----------------- */}
        {inE2 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/act5_02_abyss_cliff_wide_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${(
                  1.03 +
                  interpolate(frame - 790, [0, 24], [0.09, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.out(Easing.exp),
                  }) +
                  interpolate(frame, [790, 1188], [0, 0.09], { extrapolateLeft: "clamp" })
                ).toFixed(4)}) translateY(${interpolate(frame, [790, 1188], [-14, 18], { extrapolateLeft: "clamp" }).toFixed(1)}px)`,
              }}
            />
          </AbsoluteFill>
        )}

        {/* ---------------- PART B2: REGRET TEARS CLOSE-UP (E3) ------------ */}
        {inE3 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/v3_act5_03_regret_tears_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${(1.02 + interpolate(frame, [1188, 1592], [0, 0.085]) + kickEnv * 0.008).toFixed(4)}) translateX(${interpolate(frame, [1188, 1592], [12, -16]).toFixed(1)}px)`,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(circle at 56% 48%, rgba(220, 32, 58, ${(0.08 + rms * 0.09).toFixed(3)}) 0%, rgba(0,0,0,0) 46%)`,
                mixBlendMode: "screen",
              }}
            />
          </AbsoluteFill>
        )}

        {/* ---------------- PART C1: PRESENT BATTLE RISE (E4) -------------- */}
        {inE4 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/v2_act5_04_battle_rise_closeup_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${(
                  1.04 +
                  interpolate(frame - 1592, [0, 20], [0.12, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.out(Easing.exp),
                  }) +
                  interpolate(frame, [1592, 1963], [0, 0.09]) +
                  kickEnv * 0.022
                ).toFixed(4)}) translateY(${interpolate(frame, [1592, 1963], [22, -18]).toFixed(1)}px)`,
              }}
            />
          </AbsoluteFill>
        )}

        {/* ---------------- PART C2: REACH WARM MACRO FACE (E5 -> 0:39 DIVE!) ---- */}
        {inE5 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/v2_act5_05_reach_warm_closeup_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                // True intimate macro close-up on her dawn smile, diving warmly into Chorus 2!
                transformOrigin: e5Cam.transformOrigin,
                transform: e5Cam.transform,
                filter:
                  dawnChargeProgress > 0.05
                    ? `brightness(${(1 + dawnChargeProgress * 0.55).toFixed(2)}) blur(${(dawnChargeProgress * 3.5).toFixed(2)}px)`
                    : undefined,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(circle at 56% 48%, rgba(255, 236, 192, ${interpolate(
                  frame,
                  [2260, 2369],
                  [0.06, 0.82],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                ).toFixed(3)}) 0%, rgba(255, 170, 120, 0) 68%)`,
                mixBlendMode: "screen",
              }}
            />
          </AbsoluteFill>
        )}

        {/* ---------------- PART D1: SOAR CLOUDS WIDE (E6) ----------------- */}
        {inE6 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/act5_06_soar_clouds_wide_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: e6Cam.transformOrigin,
                transform: e6Cam.transform,
              }}
            />
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.42 + kickEnv * 0.2 }}>
              {SKY_WIND_STREAKS.map((w) => {
                const dt = Math.max(0, frame - 2369);
                const x = wrap(w.x0 + dt * w.vx, 2400) - 240;
                const y = wrap(w.y0 + dt * w.vy, 1180) - 50;
                return (
                  <line
                    key={w.id}
                    x1={x}
                    y1={y}
                    x2={x + w.len}
                    y2={y + w.len * 0.14}
                    stroke="rgba(255, 248, 236, 0.34)"
                    strokeWidth={w.thick}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- PART D2: FLOWERS BLOOM CLOSEUP (E7) ------------ */}
        {inE7 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/v2_act5_07_flowers_bloom_closeup_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: e7Cam.transformOrigin,
                transform: e7Cam.transform,
              }}
            />
          </AbsoluteFill>
        )}

        {/* ---------------- PART D3: FROZEN RAIN DASH (E8) ----------------- */}
        {inE8 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/v2_act5_08_frozen_rain_closeup_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: e8Cam.transformOrigin,
                transform: e8Cam.transform,
              }}
            />
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              {RAIN_STREAKS.map((r) => {
                const x = wrap(r.x0 + (frame - 3133) * r.vx, 2240) - 160;
                const y = wrap(r.y0 + (frame - 3133) * r.vy, 1280) - 100;
                return (
                  <line
                    key={r.id}
                    x1={x}
                    y1={y}
                    x2={x - r.size * 0.55}
                    y2={y + r.size * 0.85}
                    stroke={r.hue === 1 ? "rgba(255, 86, 114, 0.52)" : "rgba(182, 232, 255, 0.52)"}
                    strokeWidth={r.hue === 1 ? 2.2 : 1.5}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- PART D4: SWEEP SORROW WINGS (E9) --------------- */}
        {inE9 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/act5_09_sweep_sorrow_wings_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: e9Cam.transformOrigin,
                transform: e9Cam.transform,
                filter:
                  inAcidGlitchTear && frame < 3896
                    ? `contrast(${(1 + acidTearIntensity * 0.7).toFixed(2)}) saturate(${(1 - acidTearIntensity * 0.75).toFixed(2)})`
                    : undefined,
              }}
            />
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.38 + kickEnv * 0.2 }}>
              {SKY_WIND_STREAKS.map((w) => {
                const dt = Math.max(0, frame - 3529);
                const x = wrap(w.x0 - dt * w.vx * 0.9, 2400) - 240;
                const y = wrap(w.y0 + dt * w.vy, 1180) - 50;
                return (
                  <line
                    key={w.id}
                    x1={x}
                    y1={y}
                    x2={x + w.len}
                    y2={y - w.len * 0.14}
                    stroke="rgba(255, 246, 234, 0.30)"
                    strokeWidth={w.thick}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          </AbsoluteFill>
        )}

        {/* ---------------- PART E1: ACID 303 + MACRO ZOOM + BLUR BURSTS --- */}
        {inAcidPhase1 && (
          <AbsoluteFill style={{ backgroundColor: "#040406" }}>
            <Img
              src={staticFile(
                inAcidFastCuts ? acidCutSpec.src : "images/act5_10_acid_lunatic_profile_hd.png"
              )}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: inAcidFastCuts ? acidCutSafe.transformOrigin : "36% 42%",
                transform: inAcidFastCuts
                  ? acidCutSafe.transform
                  : `scale(${(
                      1.04 +
                      interpolate(frame, [3896, 4254], [0, 0.16]) +
                      (frame < 3908 ? interpolate(frame, [3896, 3908], [0.22, 0], { extrapolateRight: "clamp" }) : 0) +
                      kickEnv * 0.024
                    ).toFixed(4)})`,
                filter: inAcidFastCuts
                  ? `${acidCutCrimsonStrobe ? "grayscale(100%) contrast(1.65) brightness(0.92)" : "contrast(1.26) saturate(0.45)"}${acidBlurBurst > 0.2 ? ` blur(${acidBlurBurst.toFixed(1)}px)` : ""}`
                  : `contrast(${(1.14 + bass * 0.18).toFixed(2)}) brightness(${(0.92 + bass * 0.16).toFixed(2)})${acidBlurBurst > 0.2 ? ` blur(${acidBlurBurst.toFixed(1)}px)` : ""}`,
              }}
            />
            {acidCutCrimsonStrobe && (
              <AbsoluteFill
                style={{
                  backgroundColor: "rgba(220, 22, 52, 0.36)",
                  mixBlendMode: "multiply",
                }}
              />
            )}
          </AbsoluteFill>
        )}

        {/* ---------------- PART E2: ZERO-GRAVITY ETHEREAL (E11) ----------- */}
        {inAcidPhase2 && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/act5_11_zero_gravity_prism_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${(1.08 + Math.sin((frame - 4674) * 0.015) * 0.03 + kickEnv * 0.014).toFixed(4)}) rotate(${(Math.sin((frame - 4674) * 0.012) * 3.2).toFixed(2)}deg) translateY(${(Math.cos((frame - 4674) * 0.018) * 14).toFixed(1)}px)`,
              }}
            />
          </AbsoluteFill>
        )}

        {/* ---------------- PART E4 BASE: CRIMSON MOON OATH (UNDERNEATH 1:36-1:42!) --- */}
        {inOath && (
          <AbsoluteFill>
            <Img
              src={staticFile("images/act5_12_crimson_moon_oath_hd.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${(
                  1.04 +
                  interpolate(frame, [5754, 6114], [0, 0.09], { extrapolateRight: "clamp" }) +
                  interpolate(frame, [6114, 6260], [0, 0.22], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.in(Easing.cubic),
                  }) +
                  kickEnv * 0.024
                ).toFixed(4)}) translateY(${interpolate(frame, [6114, 6260], [0, 32], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }).toFixed(1)}px)`,
              }}
            />
          </AbsoluteFill>
        )}

        {/* ---------------- PART E3 OVERLAY: STUTTER MACRO MONTAGE (EXTENDED TO 1:42, FADING OUT 1:36-1:42!) --- */}
        {inStutterActive && acidShellOpacity > 0.01 && (
          <AbsoluteFill
            style={{
              backgroundColor: frame < 5754 ? "#040408" : "transparent",
              opacity: acidShellOpacity,
            }}
          >
            <Img
              src={staticFile(stutterSpec.src)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: stutterSafe.transformOrigin,
                transform: stutterSafe.transform,
                filter: `${
                  stutterIdx % 4 === 0
                    ? "contrast(1.45) saturate(0.25) brightness(1.08)"
                    : "contrast(1.2) saturate(0.75)"
                }${stutterBlurBurst > 0.2 ? ` blur(${stutterBlurBurst.toFixed(1)}px)` : ""}`,
                mixBlendMode: frame >= 5754 ? "lighten" : "normal",
              }}
            />
            {stutterIdx % 4 === 0 && (
              <AbsoluteFill
                style={{
                  background: "linear-gradient(135deg, rgba(235, 28, 58, 0.30), rgba(0,0,0,0) 65%)",
                  mixBlendMode: "screen",
                }}
              />
            )}
          </AbsoluteFill>
        )}

        {/* ================================================================= */}
        {/* AMBIENT PARTICLES & CHORUS 2 SPECTRUM                             */}
        {/* ================================================================= */}
        {(inE2 || inE3 || inE4 || inE5 || inE6 || inE9 || inOath) && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {FEATHER_PARTICLES.map((p) => {
              const x = wrap(p.x0 + frame * p.vx * (inE6 || inE9 || inOath ? 1.8 : 0.7), 2080) - 80;
              const y = wrap(p.y0 + frame * p.vy * (inOath ? -1.9 : 0.8), 1200) - 60;
              const rot = (frame * 0.9 + p.phase * 57) % 360;
              const op = 0.34 + 0.32 * Math.sin(frame * 0.06 + p.phase);
              return (
                <ellipse
                  key={p.id}
                  cx={x}
                  cy={y}
                  rx={p.size * 1.4}
                  ry={p.size * 0.36}
                  fill={
                    p.hue === 1
                      ? `rgba(235, 52, 78, ${op.toFixed(2)})`
                      : `rgba(246, 246, 255, ${(op * 0.88).toFixed(2)})`
                  }
                  transform={`rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}
                />
              );
            })}
          </svg>
        )}

        {inE7 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {FLOWER_PETALS.map((p) => {
              const dt = frame - 2744;
              const x = wrap(p.x0 + dt * p.vx, 2120) - 100;
              const y = wrap(p.y0 + dt * p.vy + Math.sin(dt * 0.05 + p.phase) * 28, 1200) - 60;
              const rot = (dt * 2.4 + p.phase * 90) % 360;
              const fill =
                p.hue === 0
                  ? "rgba(238, 52, 82, 0.78)"
                  : p.hue === 1
                    ? "rgba(255, 250, 244, 0.82)"
                    : p.hue === 2
                      ? "rgba(218, 198, 252, 0.76)"
                      : "rgba(255, 216, 128, 0.78)";
              return (
                <ellipse
                  key={p.id}
                  cx={x}
                  cy={y}
                  rx={p.size}
                  ry={p.size * 0.48}
                  fill={fill}
                  transform={`rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}
                />
              );
            })}
          </svg>
        )}

        {chorusBars.length > 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {chorusBars.map((b, i) => (
              <rect
                key={i}
                x={b.x - 2}
                y={1064 - b.h}
                width={4}
                height={b.h}
                rx={2}
                fill={
                  inE8
                    ? i % 5 === 0
                      ? "rgba(242, 62, 92, 0.75)"
                      : "rgba(176, 228, 255, 0.56)"
                    : i % 6 === 0
                      ? "rgba(242, 62, 90, 0.78)"
                      : "rgba(255, 242, 224, 0.46)"
                }
              />
            ))}
          </svg>
        )}

        {/* ================================================================= */}
        {/* ACID OSCILLOSCOPE SHELL (CONTINUES TO 1:42 & FADES OUT 1:36-1:42!) */}
        {/* ================================================================= */}
        {frame >= 3896 && frame < 6114 && acidShellOpacity > 0.01 && (
          <AbsoluteFill style={{ opacity: acidShellOpacity }}>
            <AcidOscilloscope
              acidFrame={frame - 3896}
              rms={rms}
              bass={bass}
              mid={mid}
              high={high}
              onset={onset}
              beatPhase={beatPhase}
              beatIndex={beatIndex}
              phase={inAcidPhase1 ? "acid" : inAcidPhase2 ? "ethereal" : "stutter"}
            />
          </AbsoluteFill>
        )}

        {/* ================================================================= */}
        {/* UPGRADED TRANSITION #1: 0:39 DAWN PRISM BLADE BURST (lf 2324-2404)*/}
        {/* ================================================================= */}
        {inDawnTransition && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {dawnChargeProgress > 0 && (
              <g
                transform={`translate(1075 518) rotate(${(dawnChargeProgress * 65).toFixed(1)})`}
                opacity={dawnChargeProgress * 0.9}
              >
                <circle
                  cx={0}
                  cy={0}
                  r={360 * (1 - dawnChargeProgress * 0.78)}
                  fill="none"
                  stroke="rgba(255, 238, 198, 0.92)"
                  strokeWidth={2.6}
                  strokeDasharray="28 16"
                />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <line
                    key={deg}
                    x1={0}
                    y1={-40 - dawnChargeProgress * 220}
                    x2={0}
                    y2={-380 * (1 - dawnChargeProgress * 0.35)}
                    stroke="rgba(255, 244, 214, 0.85)"
                    strokeWidth={3.2}
                    transform={`rotate(${deg})`}
                  />
                ))}
              </g>
            )}
            {dawnBurstProgress >= 0 && (
              <g opacity={(1 - dawnBurstProgress) * 0.95}>
                {/* Radiant expanding golden-white shockwave rings + diagonal sun-blade sweep */}
                <circle
                  cx={960}
                  cy={540}
                  r={60 + dawnBurstProgress * 1350}
                  fill="none"
                  stroke="rgba(255, 244, 214, 0.95)"
                  strokeWidth={22 * (1 - dawnBurstProgress) + 2}
                />
                <circle
                  cx={960}
                  cy={540}
                  r={20 + dawnBurstProgress * 1020}
                  fill="none"
                  stroke="rgba(242, 74, 102, 0.82)"
                  strokeWidth={10 * (1 - dawnBurstProgress) + 1}
                />
                {Array.from({ length: 10 }, (_, i) => {
                  const x = -220 + i * 240 + dawnBurstProgress * 680;
                  return (
                    <polygon
                      key={i}
                      points={`${x},0 ${x + 120 * (1 - dawnBurstProgress)},0 ${x - 280 + 120 * (1 - dawnBurstProgress)},1080 ${x - 280},1080`}
                      fill={i % 2 === 0 ? "rgba(255, 248, 232, 0.42)" : "rgba(255, 206, 152, 0.32)"}
                    />
                  );
                })}
              </g>
            )}
          </svg>
        )}

        {/* ================================================================= */}
        {/* UPGRADED TRANSITION #2: 1:04 RGB GLITCH SLICE TEAR (lf 3876-3912) */}
        {/* ================================================================= */}
        {inAcidGlitchTear && (
          <AbsoluteFill style={{ pointerEvents: "none" }}>
            {GLITCH_SLICES.map((s, idx) => {
              const jitter =
                s.dir *
                s.shift *
                acidTearIntensity *
                (0.55 + hash(frame * 31 + idx * 17) * 0.9);
              const showRedBand = (frame + idx) % 3 === 0;
              return (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: s.y,
                    height: s.h,
                    overflow: "hidden",
                    transform: `translateX(${jitter.toFixed(1)}px)`,
                    borderTop: showRedBand ? "2px solid rgba(255, 36, 68, 0.9)" : "1px solid rgba(255,255,255,0.45)",
                  }}
                >
                  <Img
                    src={staticFile(
                      frame < 3896
                        ? "images/act5_09_sweep_sorrow_wings_hd.png"
                        : "images/act5_10_acid_lunatic_profile_hd.png"
                    )}
                    style={{
                      position: "absolute",
                      left: 0,
                      top: -s.y,
                      width: 1920,
                      height: 1080,
                      objectFit: "cover",
                      filter: showRedBand
                        ? "grayscale(100%) contrast(1.85) brightness(1.1)"
                        : "contrast(1.55) hue-rotate(165deg) saturate(1.8)",
                      opacity: 0.78 * acidTearIntensity,
                    }}
                  />
                  {showRedBand && (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        backgroundColor: "rgba(236, 26, 56, 0.42)",
                        mixBlendMode: "screen",
                      }}
                    />
                  )}
                </div>
              );
            })}
            {/* Razor horizontal CRT power-cut slash right at lf 3896 */}
            {frame >= 3893 && frame <= 3901 && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: "50%",
                  height: frame === 3896 ? 12 : 4,
                  transform: "translateY(-50%)",
                  backgroundColor: "#ffffff",
                  boxShadow: "0 0 38px rgba(255, 42, 72, 0.98)",
                }}
              />
            )}
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* ================================================================= */}
      {/* 0:10-0:13.2 REALISTIC CURVED EYELID BLINK & SNAP-OPEN OVERLAY     */}
      {/* ================================================================= */}
      {eyelidClose > 0.005 && (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <defs>
            <filter id="eyelidSoftEdge" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
          </defs>
          {(() => {
            // Top & bottom curved lids meeting smoothly at y=540 when eyelidClose === 1
            const topY = -40 + eyelidClose * 620;
            const botY = 1120 - eyelidClose * 620;
            const curveArch = 140 * (1 - eyelidClose * 0.82);
            const topPath = `M -80 -80 L 2000 -80 L 2000 ${topY.toFixed(1)} Q 960 ${(topY - curveArch).toFixed(1)} -80 ${topY.toFixed(1)} Z`;
            const botPath = `M -80 1160 L 2000 1160 L 2000 ${botY.toFixed(1)} Q 960 ${(botY + curveArch).toFixed(1)} -80 ${botY.toFixed(1)} Z`;
            return (
              <g>
                <path d={topPath} fill="#030408" filter="url(#eyelidSoftEdge)" />
                <path d={botPath} fill="#030408" filter="url(#eyelidSoftEdge)" />
                {/* Solid inner lid backing so 100% closure is pitch-dark without edge leak */}
                <rect x={0} y={0} width={1920} height={Math.max(0, topY - 68)} fill="#030408" />
                <rect x={0} y={Math.min(1080, botY + 68)} width={1920} height={1080} fill="#030408" />
              </g>
            );
          })()}
        </svg>
      )}

      {/* ================================================================= */}
      {/* BILINGUAL LYRICS                                                  */}
      {/* ================================================================= */}
      <BilingualLyric
        ja="怯えていた過去から"
        zh="从曾胆怯战栗的过去"
        startFrame={792}
        endFrame={1038}
        mode="vertical-right"
      />
      <BilingualLyric
        ja="後悔の淵へと"
        zh="坠向悔恨的深渊"
        startFrame={1039}
        endFrame={1162}
        mode="horizontal-right-bottom"
        crimson
        customStyle={{ bottom: 112, right: 116 }}
      />
      <BilingualLyric
        ja="逃げ込んで隠れたことを"
        zh="曾一味逃避躲藏的过往"
        startFrame={1187}
        endFrame={1429}
        mode="horizontal-right-bottom"
        customStyle={{
          right: "auto",
          left: 96,
          alignItems: "flex-start",
          borderRight: "none",
          borderLeft: "2px solid rgba(226, 224, 242, 0.56)",
          background:
            "linear-gradient(90deg, rgba(8,6,14,0.72) 0%, rgba(8,6,14,0.44) 68%, rgba(8,6,14,0) 100%)",
        }}
      />
      <BilingualLyric
        ja="悔やんでいたよ"
        zh="至今仍追悔莫及啊"
        startFrame={1429}
        endFrame={1586}
        mode="horizontal-right-bottom"
        crimson
      />

      <BilingualLyric
        ja="生きている現在こそ"
        zh="正因活在当下的此刻"
        startFrame={1592}
        endFrame={1816}
        mode="vertical-left"
        crimson
      />
      <BilingualLyric
        ja="戦う時になる"
        zh="方是挺身而战之时"
        startFrame={1816}
        endFrame={1958}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 64 }}
      />
      <BilingualLyric
        ja="共に歩もう愛おしい"
        zh="携手同行吧 如此挚爱的"
        startFrame={1963}
        endFrame={2203}
        mode="vertical-right"
      />
      <BilingualLyric
        ja="あなたとなら"
        zh="只要是与你并肩"
        startFrame={2251}
        endFrame={2360}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 62 }}
      />

      {/* Chorus 2 */}
      <BilingualLyric
        ja="叢雲を飛び越えて"
        zh="飞跃层叠翻涌的阴云"
        startFrame={2369}
        endFrame={2551}
        mode="horizontal-bottom-climax"
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="優しさを手に握りしめ"
        zh="将那份温柔紧握于掌心"
        startFrame={2551}
        endFrame={2740}
        mode="horizontal-bottom-climax"
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="色鮮やかに咲かせ"
        zh="让色彩绚烂地绽放吧"
        startFrame={2744}
        endFrame={2935}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="幸せの花を"
        zh="盛开那幸福之花"
        startFrame={2935}
        endFrame={3105}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="凍てついた雨を抜け"
        zh="穿透这刺骨冰冷的冻雨"
        startFrame={3133}
        endFrame={3325}
        mode="horizontal-bottom-climax"
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="まっすぐ前に突き進め"
        zh="笔直向前奋力突进吧"
        startFrame={3325}
        endFrame={3525}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="悲しみと憂いさえ"
        zh="连同悲伤与无尽忧郁"
        startFrame={3529}
        endFrame={3717}
        mode="horizontal-bottom-climax"
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />
      <BilingualLyric
        ja="すべてを振り払ってゆけ"
        zh="将一切尽数挥散而去"
        startFrame={3717}
        endFrame={3892}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 42 }}
      />

      {/* Hidden Climactic Chant (04:00.0 - 04:08.4) */}
      <BilingualLyric
        ja="赤い月よ"
        zh="赤红的明月啊"
        startFrame={5754}
        endFrame={5874}
        mode="vertical-right"
        crimson
        customStyle={{
          top: 148,
          right: 120,
          filter: "drop-shadow(0 3px 16px rgba(6, 4, 14, 0.92))",
        }}
      />
      <BilingualLyric
        ja="今こそ 戦う時になり"
        zh="此刻正是 挺身而战之时"
        startFrame={5878}
        endFrame={6108}
        mode="horizontal-bottom-climax"
        crimson
        customStyle={{ bottom: 0, paddingBottom: 48 }}
      />
      <BilingualLyric
        ja="離さないよ"
        zh="绝不会再放手"
        startFrame={6114}
        endFrame={6256}
        mode="horizontal-bottom-climax"
        crimson
        glitchTailCount={2}
        customStyle={{
          bottom: 0,
          paddingBottom: 68,
          transform:
            frame >= 6114
              ? `translate3d(${(shakeX * 0.55).toFixed(1)}px, ${(shakeY * 0.55).toFixed(1)}px, 0)`
              : undefined,
        }}
      />

      {/* ================================================================= */}
      {/* SOFT VIGNETTE + DYNAMIC SEAMLESS CINEMA LETTERBOX BARS            */}
      {/* ================================================================= */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 52%, rgba(4,5,12,0.46) 86%, rgba(3,4,9,0.78) 100%)",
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
              borderBottom: "1px solid rgba(235, 58, 84, 0.24)",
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
              borderTop: "1px solid rgba(235, 58, 84, 0.24)",
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {/* ================================================================= */}
      {/* BEAT-LOCKED TRANSITION FLASHES & ACT 6 SUPERNOVA HANDOFF          */}
      {/* ================================================================= */}
      {Math.max(
        flashEntry,
        flashBattle,
        flashChorus2,
        flashFlowers,
        flashRain,
        flashSweep,
        flashAcid,
        flashOathReveal,
        flashAct6PreHandoff
      ) > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            backgroundColor:
              flashAcid > 0.15
                ? `rgba(236, 36, 62, ${(flashAcid * 0.55).toFixed(3)})`
                : flashAct6PreHandoff > 0.08
                  ? `rgba(255, 224, 230, ${(flashAct6PreHandoff * 0.85).toFixed(3)})`
                  : `rgba(255, 248, 238, ${(
                      Math.max(
                        flashEntry,
                        flashBattle,
                        flashChorus2,
                        flashFlowers,
                        flashRain,
                        flashSweep,
                        flashOathReveal
                      ) * 0.72
                    ).toFixed(3)})`,
            mixBlendMode: "screen",
          }}
        />
      )}

      {act6Explosion > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: `radial-gradient(circle at 50% 48%, rgba(255, 252, 244, ${act6Explosion.toFixed(3)}) 0%, rgba(255, 206, 178, ${(act6Explosion * 0.88).toFixed(3)}) 52%, rgba(235, 42, 72, ${(act6Explosion * 0.72).toFixed(3)}) 100%)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
