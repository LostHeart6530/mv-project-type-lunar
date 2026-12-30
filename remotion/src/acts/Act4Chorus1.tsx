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
import audioAct4 from "../data/audio_analysis_act4.json";
import { BilingualLyric } from "../components/BilingualLyric";
import { HitchcockVortexTransition } from "../components/HitchcockVortexTransition";
import { LetterboxFrame } from "../components/LetterboxFrame";
import { computeMacroFaceCamera, computeSoaringCamera } from "../utils/cameraMotion";

const START_GLOBAL_FRAME = 6984; // 01:56.40 (right before "あなたなのか" -> Chorus 1!)
export const ACT4_DURATION_FRAMES = 1728; // 01:56.40 -> 02:25.20 (28.80s pure Chorus 1 glory!)
const CHORUS_UNLOCK_FRAME = 121; // 01:58.42 ("冷たい風の中で" FULL COLOR + FULL SCREEN UNLOCK!)
const FRAMES_PER_BEAT = 24.0; // 150.0 BPM

const sample = (arr: number[], f: number): number => {
  const idx = Math.max(0, Math.min(arr.length - 1, f));
  return arr[idx] ?? 0;
};

const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

const formatTimecode = (globalFrame: number, fps = 60): string => {
  const sec = globalFrame / fps;
  const mins = Math.floor(sec / 60);
  const rem = sec - mins * 60;
  const whole = Math.floor(rem);
  const cs = Math.floor((rem - whole) * 100);
  return `${String(mins).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
};

const wrap = (v: number, m: number): number => ((v % m) + m) % m;

interface SkySpark {
  id: number;
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  kind: "star" | "feather" | "petal";
}

const SKY_SPARKS: SkySpark[] = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  x0: hash(i * 13 + 3) * 2100,
  y0: hash(i * 13 + 7) * 1160,
  vx: -2.8 - hash(i * 13 + 11) * 4.2,
  vy: -0.9 - hash(i * 13 + 17) * 1.6,
  size: 2.2 + hash(i * 13 + 19) * 6.5,
  phase: hash(i * 13 + 23) * Math.PI * 2,
  kind: i % 5 === 0 ? "petal" : i % 3 === 0 ? "feather" : "star",
}));

const BLIZZARD_FLAKES = Array.from({ length: 56 }, (_, i) => ({
  id: i,
  x0: hash(i * 11 + 1) * 2120,
  y0: hash(i * 11 + 3) * 1200,
  vx: -14 - hash(i * 11 + 7) * 12,
  vy: 4.5 + hash(i * 11 + 9) * 6.5,
  size: 2.2 + hash(i * 11 + 13) * 5.0,
  phase: hash(i * 11 + 17) * Math.PI * 2,
  crimson: i % 8 === 0,
}));

const ABYSS_BUBBLES = Array.from({ length: 38 }, (_, i) => ({
  id: i,
  x0: hash(i * 13 + 2) * 1960,
  y0: hash(i * 13 + 5) * 1180,
  vy: -2.2 - hash(i * 13 + 11) * 3.6,
  size: 3.5 + hash(i * 13 + 19) * 10.5,
  phase: hash(i * 13 + 23) * Math.PI * 2,
}));

const CLOUD_STREAKS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  x0: hash(i * 19 + 5) * 2400,
  y0: 70 + hash(i * 19 + 11) * 940,
  vx: -16 - hash(i * 19 + 13) * 18,
  vy: -3.2 - hash(i * 19 + 17) * 4.2,
  len: 140 + hash(i * 19 + 23) * 260,
  thick: 1.5 + hash(i * 19 + 29) * 2.5,
}));

interface Act4Chorus1Props {
  standaloneAudio?: boolean;
}

export const Act4Chorus1: React.FC<Act4Chorus1Props> = ({ standaloneAudio = true }) => {
  const frame = useCurrentFrame(); // Local frame 0 .. 1728
  const globalFrame = START_GLOBAL_FRAME + frame;

  const rms = sample(audioAct4.rms, frame);
  const bass = sample(audioAct4.bass, frame);
  const mid = sample(audioAct4.mid, frame);
  const high = sample(audioAct4.high, frame);

  const beatFloat = Math.max(0, frame - CHORUS_UNLOCK_FRAME) / FRAMES_PER_BEAT;
  const beatIndex = Math.floor(beatFloat);
  const beatPhase = beatFloat - beatIndex;
  const kickEnv = Math.exp(-beatPhase * 5.6) * Math.max(0.32, bass);

  // =========================================================================
  // LETTERBOX BLASTS WIDE OPEN TO 0px ON CHORUS 1 UNLOCK (lf 96 -> 124)!
  // =========================================================================
  const letterboxBar = interpolate(frame, [96, 124], [76, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });

  // =========================================================================
  // SHOT D1a: COLD WIND BLIZZARD (lf 94 - lf 328, "冷たい風の中で" — using Act 6 artwork!)
  // SHOT D1b: SINKING SOLITUDE OCEAN (lf 316 - lf 524, "孤独を海に沈めてく" — using Act 6 artwork!)
  // =========================================================================
  const d1aActive = frame >= 94 && frame < 328;
  const d1aOpacity = interpolate(frame, [316, 326], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const d1aCam = computeSoaringCamera({
    frame,
    start: CHORUS_UNLOCK_FRAME,
    end: 326,
    kickEnv,
    preset: "dive-rush",
    entryBurst: 1.15,
  });

  const d1bActive = frame >= 316 && frame < 524;
  const d1bOpacity = interpolate(frame, [316, 324, 510, 522], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const d1bCam = computeSoaringCamera({
    frame,
    start: 321,
    end: 516,
    kickEnv,
    preset: "float-drift",
    entryBurst: 0.72,
  });

  // =========================================================================
  // SHOT D2: TRUE EXTREME MACRO FACE CLOSE-UP (lf 514 - lf 912)
  // =========================================================================
  const d2Active = frame >= 514 && frame < 914;
  const d2Opacity = interpolate(frame, [514, 520, 900, 912], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const d2Cam = computeMacroFaceCamera({
    frame,
    start: 516,
    end: 905,
    kickEnv,
    focusX: 0.4,
    focusY: 0.41,
    targetX: 0.52,
    targetY: 0.44,
    startScale: 2.05,
    endScale: 2.38,
    entryBurst: 0.16,
    driftPx: 14,
    swayDeg: 1.0,
  });

  // =========================================================================
  // SHOT D3: SOARING DAWN-SKY BREAKOUT PANORAMA (lf 900 - lf 1728)
  // =========================================================================
  const d3Active = frame >= 900;
  const d3Opacity = interpolate(frame, [900, 914], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // On "大空を響き渡れ" (lf 1478..1662), smoothly glide & track into Reisen's uplifted singing face!
  const d3FaceZoom = interpolate(frame, [1478, 1662], [0, 0.34], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const d3Cam = computeSoaringCamera({
    frame,
    start: 905,
    end: 1662,
    kickEnv,
    preset: "soar-arc-right",
    entryBurst: 1.05,
    extraZoom: d3FaceZoom,
    focusX: 0.5,
    focusY: 0.42,
  });

  // Beat-synced impact flashes on D1b, D2, and D3 transitions
  const cutFlash =
    interpolate(frame, [319, 321, 334], [0, 0.48, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    interpolate(frame, [515, 517, 530], [0, 0.72, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    interpolate(frame, [904, 906, 922], [0, 0.78, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  // HUD appears cleanly once Full-Screen Chorus 1 unlocks
  const hudOpacity = interpolate(frame, [135, 165, 1695, 1720], [0, 0.85, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const outroFade = standaloneAudio
    ? interpolate(frame, [ACT4_DURATION_FRAMES - 22, ACT4_DURATION_FRAMES - 1], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#060814", overflow: "hidden" }}>
      {standaloneAudio && (
        <Audio
          src={staticFile("audio/type_lunar.mp3")}
          startFrom={START_GLOBAL_FRAME}
          endAt={START_GLOBAL_FRAME + ACT4_DURATION_FRAMES}
          volume={(f) =>
            interpolate(f, [ACT4_DURATION_FRAMES - 22, ACT4_DURATION_FRAMES], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      )}

      {/* =======================================================
          SHOT D1a: COLD WIND BLIZZARD (94..326, UNDERNEATH VORTEX -> UNLOCKED!)
      ======================================================= */}
      {d1aActive && d1aOpacity > 0.005 && (
        <AbsoluteFill style={{ opacity: d1aOpacity }}>
          <Img
            src={staticFile("images/act6_02_cold_wind_blizzard_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 50%",
              transformOrigin: d1aCam.transformOrigin,
              transform: d1aCam.transform,
              filter: `brightness(${(0.98 + kickEnv * 0.08).toFixed(3)})`,
            }}
          />
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {BLIZZARD_FLAKES.map((s) => {
              const dt = Math.max(0, frame - CHORUS_UNLOCK_FRAME);
              const x = wrap(s.x0 + dt * s.vx, 2120) - 100;
              const y = wrap(s.y0 + dt * s.vy + Math.sin(dt * 0.08 + s.phase) * 14, 1200) - 60;
              return (
                <ellipse
                  key={s.id}
                  cx={x}
                  cy={y}
                  rx={s.size * 1.9}
                  ry={s.size * 0.72}
                  fill={s.crimson ? "rgba(255, 88, 114, 0.62)" : "rgba(235, 246, 255, 0.70)"}
                  transform={`rotate(-18 ${x.toFixed(1)} ${y.toFixed(1)})`}
                />
              );
            })}
          </svg>
        </AbsoluteFill>
      )}

      {/* =======================================================
          SHOT D1b: SINKING SOLITUDE DEEP OCEAN (316..522)
      ======================================================= */}
      {d1bActive && d1bOpacity > 0.005 && (
        <AbsoluteFill style={{ opacity: d1bOpacity }}>
          <Img
            src={staticFile("images/act6_03_sinking_solitude_abyss_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 50%",
              transformOrigin: d1bCam.transformOrigin,
              transform: d1bCam.transform,
              filter: `brightness(${(0.98 + mid * 0.06).toFixed(3)})`,
            }}
          />
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {ABYSS_BUBBLES.map((b) => {
              const dt = Math.max(0, frame - 316);
              const x = wrap(b.x0 + Math.sin(dt * 0.06 + b.phase) * 26, 1960) - 20;
              const y = wrap(b.y0 + dt * b.vy, 1180) - 40;
              return (
                <circle
                  key={b.id}
                  cx={x}
                  cy={y}
                  r={b.size}
                  fill="rgba(186, 236, 255, 0.16)"
                  stroke="rgba(220, 248, 255, 0.56)"
                  strokeWidth={1.3}
                />
              );
            })}
          </svg>
        </AbsoluteFill>
      )}

      {/* =======================================================
          SHOT D2: FORESHORTENED CLENCHED-FIST CLOSE-UP (514..912)
      ======================================================= */}
      {d2Active && d2Opacity > 0.005 && (
        <AbsoluteFill style={{ opacity: d2Opacity }}>
          <Img
            src={staticFile("images/v2_act4_02_unyielding_closeup_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 48%",
              transformOrigin: d2Cam.transformOrigin,
              transform: d2Cam.transform,
              filter: `brightness(${(0.97 + kickEnv * 0.09).toFixed(3)})`,
            }}
          />
          {/* Anamorphic crimson-azure energy flare pulsing across her eyes & fist */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: "41%",
              height: 4 + kickEnv * 10,
              background:
                "linear-gradient(90deg, rgba(255,60,96,0) 0%, rgba(255,70,110,0.68) 38%, rgba(255,245,250,0.92) 64%, rgba(120,210,255,0.4) 85%, rgba(120,210,255,0) 100%)",
              filter: "blur(6px)",
              opacity: 0.45 + kickEnv * 0.52,
              mixBlendMode: "screen",
            }}
          />
        </AbsoluteFill>
      )}

      {/* =======================================================
          SHOT D3: SOARING DAWN-SKY BREAKOUT PANORAMA (900..1728)
      ======================================================= */}
      {d3Active && d3Opacity > 0.005 && (
        <AbsoluteFill style={{ opacity: d3Opacity }}>
          <Img
            src={staticFile("images/act4_03_beyond_darkness_sky_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 48%",
              transformOrigin: d3Cam.transformOrigin,
              transform: d3Cam.transform,
              filter: `brightness(${(0.98 + kickEnv * 0.08).toFixed(3)})`,
            }}
          />
          {/* Subtle high-altitude airflow wind streaks enhancing soaring speed */}
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.42 + kickEnv * 0.2 }}
          >
            {CLOUD_STREAKS.map((w) => {
              const dt = Math.max(0, frame - 900);
              const x = wrap(w.x0 + dt * w.vx, 2400) - 240;
              const y = wrap(w.y0 + dt * w.vy, 1180) - 50;
              return (
                <line
                  key={w.id}
                  x1={x}
                  y1={y}
                  x2={x + w.len}
                  y2={y + w.len * 0.16}
                  stroke="rgba(255, 250, 240, 0.36)"
                  strokeWidth={w.thick}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
          {/* Dawn sunlight flare blooming from lower-left cloudbreak */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 22% 68%, rgba(255, 240, 200, 0.36) 0%, rgba(255, 190, 140, 0.16) 28%, rgba(0, 0, 0, 0) 60%)",
              opacity: 0.42 + mid * 0.45,
              mixBlendMode: "screen",
            }}
          />

          {/* Expanding Golden-Crimson Harmonic Soundwaves radiating on "大空を響き渡れ" (lf 1292+) */}
          {frame >= 1292 && (
            <svg
              width="1920"
              height="1080"
              viewBox="0 0 1920 1080"
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              {[0, 1, 2, 3, 4].map((idx) => {
                const cycle = ((frame - 1292) * 0.018 + idx * 0.2) % 1;
                const r = 80 + cycle * 960;
                const op = Math.sin(cycle * Math.PI) * (0.42 + mid * 0.42);
                return (
                  <circle
                    key={idx}
                    cx={1040 + d3Cam.tx * 0.45}
                    cy={490 + d3Cam.ty * 0.45}
                    r={r}
                    fill="none"
                    stroke={idx % 2 === 0 ? "rgba(255, 236, 198, 0.88)" : "rgba(245, 76, 108, 0.78)"}
                    strokeWidth={2.0 - cycle * 1.4 + kickEnv * 1.1}
                    opacity={op}
                  />
                );
              })}
            </svg>
          )}
        </AbsoluteFill>
      )}

      {/* =======================================================
          FULL-COLOR CHORUS PARTICLES & HORIZON SPECTRUM WAVE (lf 121+)
      ======================================================= */}
      {frame >= CHORUS_UNLOCK_FRAME && (
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Streaming wind feathers, golden stars & scarlet petals */}
          {SKY_SPARKS.map((s) => {
            const x = wrap(s.x0 + (frame - CHORUS_UNLOCK_FRAME) * s.vx, 2120) - 100;
            const y =
              wrap(
                s.y0 +
                  (frame - CHORUS_UNLOCK_FRAME) * s.vy +
                  Math.sin(frame * 0.04 + s.phase) * 18,
                1160
              ) - 40;
            const op = 0.45 + 0.45 * Math.abs(Math.sin(frame * 0.06 + s.phase));
            if (s.kind === "star") {
              return (
                <circle
                  key={s.id}
                  cx={x}
                  cy={y}
                  r={s.size * 0.42}
                  fill="#FFF8E8"
                  opacity={op}
                />
              );
            }
            const rot = (frame * 1.8 + s.id * 41) % 360;
            return (
              <g
                key={s.id}
                transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}
                opacity={op * 0.85}
              >
                <path
                  d={`M ${-s.size * 2.2},0 C ${-s.size},${-s.size * 0.6} ${s.size},${-s.size * 0.5} ${s.size * 2.4},0 C ${s.size},${s.size * 0.5} ${-s.size},${s.size * 0.6} ${-s.size * 2.2},0 Z`}
                  fill={s.kind === "petal" ? "#F03858" : "#FFFFFF"}
                />
              </g>
            );
          })}

          {/* Sleek 64-bar pearl-gold & crimson horizon spectrum along very bottom edge */}
          <g opacity={hudOpacity * 0.72}>
            {Array.from({ length: 64 }, (_, i) => {
              const x = 160 + i * 25;
              const distFromCenter = Math.abs(i - 31.5) / 32;
              const env = Math.max(0.15, 1 - distFromCenter * 0.82);
              const wave =
                (Math.abs(Math.sin(i * 0.34 + frame * 0.14)) * mid * 0.65 +
                  Math.abs(Math.cos(i * 0.18 - frame * 0.09)) * bass * 0.75 +
                  high * 0.32) *
                env;
              const h = 3 + wave * 34 + kickEnv * 10 * env;
              return (
                <rect
                  key={i}
                  x={x}
                  y={1072 - h}
                  width="3"
                  height={h}
                  rx="1.5"
                  fill={i % 6 === 0 ? "#F24466" : "rgba(246, 248, 255, 0.72)"}
                />
              );
            })}
          </g>
        </svg>
      )}

      {/* =======================================================
          HITCHCOCK VERTIGO COUNTER-ZOOM + 16-SHARD VORTEX (lf 0 .. 136)
          Sits ABOVE D1 so shattering shards physically unveil full-color D1!
      ======================================================= */}
      <HitchcockVortexTransition crackStart={84} shatterStart={96} shatterEnd={136} bass={bass} />

      {/* =======================================================
          SUBTLE FULL-SCREEN CHORUS HUD (top-left & bottom-left)
      ======================================================= */}
      {hudOpacity > 0.01 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 34,
              left: 44,
              opacity: hudOpacity,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: "#FFF2D6",
                boxShadow: `0 0 ${8 + kickEnv * 14}px rgba(255, 224, 160, 0.95)`,
                transform: `scale(${(0.9 + kickEnv * 0.45).toFixed(2)})`,
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-en-editorial)",
                fontSize: 12,
                letterSpacing: "0.26em",
                color: "rgba(246, 248, 255, 0.9)",
                textShadow: "0 2px 12px rgba(6, 12, 34, 0.95)",
              }}
            >
              04 / TYPE LUNAR — 破籠・蒼空解放
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 28,
              left: 44,
              opacity: hudOpacity * 0.85,
              fontFamily: "var(--font-en-mono)",
              fontSize: 12,
              letterSpacing: "0.14em",
              color: "rgba(240, 246, 255, 0.88)",
              textShadow: "0 2px 10px rgba(6, 12, 34, 0.95)",
            }}
          >
            {formatTimecode(globalFrame)}
          </div>
        </>
      )}

      {/* =======================================================
          BILINGUAL KINETIC LYRICS (EXACT LRC SYNC, LOCAL = GLOBAL - 6984)
      ======================================================= */}
      {/* 01:56.59 - 01:58.42 (lf 11 - 121): あなたなのか over Hitchcock Pointing Close-Up! */}
      <BilingualLyric
        ja={"あなたなのか"}
        zh={"究竟会是你吗"}
        startFrame={11}
        endFrame={118}
        mode="horizontal-bottom-climax"
        crimson
        glitchTailCount={3}
        customStyle={{ bottom: 0, paddingBottom: 108 }}
      />

      {/* 01:58.42 - 02:01.75 (lf 121 - 321): 冷たい風の中で */}
      <BilingualLyric
        ja={"冷たい風の中で"}
        zh={"在凛冽刺骨的寒风之中"}
        startFrame={121}
        endFrame={321}
        mode="vertical-left"
        customStyle={{ top: 108, left: 106 }}
      />

      {/* 02:01.75 - 02:05.00 (lf 321 - 516): 孤独を海に沈めてく */}
      <BilingualLyric
        ja={"孤独を海に沈めてく"}
        zh={"将孤独沉入无垠沧海"}
        startFrame={321}
        endFrame={514}
        mode="horizontal-right-bottom"
        customStyle={{
          right: "auto",
          left: 88,
          bottom: 92,
          alignItems: "flex-start",
          borderRight: "none",
          borderLeft: "2px solid rgba(190, 232, 255, 0.88)",
          background:
            "linear-gradient(90deg, rgba(6,16,44,0.72) 0%, rgba(6,16,44,0.42) 68%, rgba(6,16,44,0) 100%)",
        }}
      />

      {/* 02:05.00 - 02:08.18 (lf 516 - 707): 追い続けた思いを */}
      <BilingualLyric
        ja={"追い続けた思いを"}
        zh={"将一路追寻至今的思念"}
        startFrame={516}
        endFrame={707}
        mode="vertical-left"
        customStyle={{ top: 96, left: 92 }}
      />

      {/* 02:08.18 - 02:10.90 (lf 707 - 870): 負けない力に */}
      <BilingualLyric
        ja={"負けない力に"}
        zh={"化作永不屈服的力量"}
        startFrame={707}
        endFrame={872}
        mode="horizontal-right-bottom"
        crimson
        customStyle={{
          right: 84,
          bottom: 92,
          background:
            "linear-gradient(90deg, rgba(16,8,34,0) 0%, rgba(16,8,34,0.55) 35%, rgba(16,8,34,0.78) 100%)",
        }}
      />

      {/* 02:11.49 - 02:14.68 (lf 905 - 1096): 暗闇を乗り越えて */}
      <BilingualLyric
        ja={"暗闇を乗り越えて"}
        zh={"跨越漫漫无尽的暗夜"}
        startFrame={905}
        endFrame={1096}
        mode="vertical-left"
        customStyle={{ top: 102, left: 108 }}
      />

      {/* 02:14.68 - 02:17.50 (lf 1096 - 1265): 永遠の愛を求める */}
      <BilingualLyric
        ja={"永遠の愛を求める"}
        zh={"追寻那份永恒不灭的爱"}
        startFrame={1096}
        endFrame={1265}
        mode="vertical-left"
        customStyle={{ top: 164, left: 232 }}
      />

      {/* 02:17.93 - 02:21.03 (lf 1292 - 1478): 私だけの歌声 */}
      <BilingualLyric
        ja={"私だけの歌声"}
        zh={"独属于我的这曲歌声"}
        startFrame={1292}
        endFrame={1478}
        mode="horizontal-right-bottom"
        customStyle={{
          right: "auto",
          left: 92,
          bottom: 102,
          alignItems: "flex-start",
          borderRight: "none",
          borderLeft: "2px solid rgba(255, 230, 178, 0.9)",
          background:
            "linear-gradient(90deg, rgba(12,18,46,0.72) 0%, rgba(12,18,46,0.42) 68%, rgba(12,18,46,0) 100%)",
        }}
      />

      {/* 02:21.03 - 02:24.10 (lf 1478 - 1650 in full stitch, 1680 standalone): 大空を響き渡れ */}
      <BilingualLyric
        ja={"大空を響き渡れ"}
        zh={"响彻这片浩瀚苍穹吧"}
        startFrame={1478}
        endFrame={standaloneAudio ? 1680 : 1650}
        mode="horizontal-bottom-climax"
        customStyle={{
          bottom: 0,
          padding: "76px 48px 82px",
          background:
            "linear-gradient(180deg, rgba(8,14,38,0) 0%, rgba(8,14,38,0.48) 42%, rgba(8,14,38,0.78) 100%)",
        }}
      />

      {/* Section Cut Flashes */}
      {cutFlash > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: "#F4F8FF", opacity: Math.min(0.84, cutFlash) }} />
      )}

      {/* Letterbox ONLY visible during Hitchcock opening, blasting clean to 0px on Chorus 1! */}
      {letterboxBar > 0.5 && (
        <LetterboxFrame barHeight={letterboxBar} crimsonMix={0.95} kickPulse={0} />
      )}

      {outroFade > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: "#040509", opacity: outroFade }} />
      )}
    </AbsoluteFill>
  );
};
