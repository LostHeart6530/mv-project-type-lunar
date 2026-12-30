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
import audioAct3 from "../data/audio_analysis_act3.json";
import { BilingualLyric } from "../components/BilingualLyric";
import { LetterboxFrame } from "../components/LetterboxFrame";

const START_GLOBAL_FRAME = 4791; // Exact 01:19.85 Trance Kagome entry
export const ACT3_DURATION_FRAMES = 2337; // 01:19.85 -> 01:58.80 (ends right on Chorus 1 white-out drop!)
const CHORUS_DROP_LOCAL = 2314; // Exact 01:58.42 ("冷たい風の中で" Chorus 1 explosion!)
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

interface RisingShard {
  id: number;
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  size: number;
  rot0: number;
  rotSpeed: number;
  crimson: boolean;
}

const RISING_SHARDS: RisingShard[] = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x0: hash(i * 11 + 5) * 1920,
  y0: hash(i * 11 + 7) * 1120,
  vx: (hash(i * 11 + 13) - 0.5) * 1.4,
  vy: -1.4 - hash(i * 11 + 17) * 2.6,
  size: 5 + hash(i * 11 + 19) * 11,
  rot0: hash(i * 11 + 23) * 360,
  rotSpeed: (hash(i * 11 + 29) - 0.5) * 3.2,
  crimson: i % 3 === 0,
}));

interface Act3BuildUpProps {
  standaloneAudio?: boolean;
}

export const Act3BuildUp: React.FC<Act3BuildUpProps> = ({ standaloneAudio = true }) => {
  const frame = useCurrentFrame(); // Local frame 0 .. 2337
  const globalFrame = START_GLOBAL_FRAME + frame;

  const rms = sample(audioAct3.rms, frame);
  const bass = sample(audioAct3.bass, frame);
  const mid = sample(audioAct3.mid, frame);
  const high = sample(audioAct3.high, frame);

  const beatFloat = frame / FRAMES_PER_BEAT;
  const beatIndex = Math.floor(beatFloat);
  const beatPhase = beatFloat - beatIndex;
  const kickEnv = Math.exp(-beatPhase * 5.8) * Math.max(0.3, bass);

  // =========================================================================
  // LETTERBOX: 76px through 3A/3B/3C -> BEGINS OPENING WIDE AT あなたなのか -> CHORUS 1!
  // =========================================================================
  const barHeight = interpolate(frame, [2240, CHORUS_DROP_LOCAL], [76, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // =========================================================================
  // SHOT C1: PHANTOM BAMBOO CAGE CORRIDOR (lf 0 - lf 769)
  // =========================================================================
  const c1Active = frame < 785;
  const c1Opacity = interpolate(frame, [752, 782], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const c1Scale =
    interpolate(frame, [0, 769], [1.03, 1.145], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    kickEnv * 0.017;
  const c1PanX =
    interpolate(frame, [0, 769], [20, -28], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    Math.sin(frame * 0.024) * 4;
  const c1PanY = interpolate(frame, [0, 769], [8, -10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // =========================================================================
  // SHOT C2: DISTORTED MIRROR-WATER PHANTOM (lf 752 - lf 1546)
  // =========================================================================
  const c2Active = frame >= 752 && frame < 1554;
  const c2Opacity = interpolate(frame, [752, 782, 1528, 1550], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const c2Scale =
    interpolate(frame, [769, 1540], [1.03, 1.135], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.sin),
    }) +
    kickEnv * 0.012;
  const c2PanX =
    interpolate(frame, [769, 1540], [-18, 28], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    Math.sin(frame * 0.019) * 5;
  const c2PanY =
    interpolate(frame, [769, 1540], [10, -8], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    Math.cos(frame * 0.016) * 3.5;

  // Tracked crimson water reflection coordinates in v3_act3_02 (base ~1245, 645)
  const phantomX = 960 + (1245 - 960) * c2Scale + c2PanX;
  const phantomY = 540 + (645 - 540) * c2Scale + c2PanY;

  // =========================================================================
  // SHOT C3: BREAKING THE CAGE PRELUDE (lf 1528 - lf 2337)
  // =========================================================================
  const c3Active = frame >= 1528;
  const c3Opacity = interpolate(frame, [1528, 1550], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const c3Scale =
    interpolate(frame, [1540, CHORUS_DROP_LOCAL], [1.03, 1.175], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.quad),
    }) +
    kickEnv * 0.014;
  const c3PanX = interpolate(frame, [1540, CHORUS_DROP_LOCAL], [18, -22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const c3PanY = interpolate(frame, [1540, CHORUS_DROP_LOCAL], [18, -20], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Breath-darken timed tightly right into the Act 3 -> Act 4 splice (lf 2193 = 01:56.40)
  // so darkness accelerates smoothly into the cut instead of stalling 27 frames early!
  const silenceVeil = standaloneAudio
    ? interpolate(frame, [2160, 2190, 2198, 2212], [0, 0.94, 0.94, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.quad),
      })
    : interpolate(frame, [2158, 2192], [0, 0.96], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.in(Easing.cubic),
      });

  // Rising pre-chorus tension vibration (lf 2235 -> 2314)
  const chorusTension = interpolate(frame, [2235, CHORUS_DROP_LOCAL], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const jitterX = chorusTension * Math.sin(frame * 2.5) * 4.5;
  const jitterY = chorusTension * Math.cos(frame * 3.1) * 3.5;

  // Blinding white-silver light leak erupting from the shattering cage right into Chorus 1!
  const skyLightLeak = interpolate(frame, [2220, CHORUS_DROP_LOCAL - 4, CHORUS_DROP_LOCAL + 4], [0, 0.65, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // Section cut flashes
  const cutFlash =
    interpolate(frame, [0, 9], [0.65, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) +
    interpolate(frame, [768, 770, 782], [0, 0.45, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    interpolate(frame, [1538, 1541, 1555], [0, 0.52, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  // HUD visibility (fades cleanly before the monumental あなたなのか climax)
  const hudOpacity = interpolate(frame, [10, 36, 2145, 2168], [0, 0.85, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#05050A", overflow: "hidden" }}>
      {standaloneAudio && (
        <Audio
          src={staticFile("audio/type_lunar.mp3")}
          startFrom={START_GLOBAL_FRAME}
          endAt={START_GLOBAL_FRAME + ACT3_DURATION_FRAMES}
          volume={(f) =>
            interpolate(f, [ACT3_DURATION_FRAMES - 14, ACT3_DURATION_FRAMES], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      )}

      {/* =======================================================
          SHOT C1: PHANTOM BAMBOO CAGE CORRIDOR (0..782)
      ======================================================= */}
      {c1Active && c1Opacity > 0.005 && (
        <AbsoluteFill style={{ opacity: c1Opacity }}>
          <Img
            src={staticFile("images/act3_01_phantom_bamboo_corridor_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 48%",
              transform: `translate(${c1PanX.toFixed(2)}px, ${c1PanY.toFixed(2)}px) scale(${c1Scale.toFixed(4)})`,
              filter: `brightness(${(0.95 + kickEnv * 0.09).toFixed(3)})`,
            }}
          />
          {/* Rotating Crimson Cage-Glyph Mandala behind Reisen's wings */}
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0, opacity: 0.48 + kickEnv * 0.25 }}
          >
            <g transform={`translate(${(1240 + c1PanX * 0.6).toFixed(1)}, ${(455 + c1PanY * 0.6).toFixed(1)})`}>
              <circle
                cx="0"
                cy="0"
                r={260 + kickEnv * 18}
                fill="none"
                stroke="#E42244"
                strokeWidth={1.4 + kickEnv * 1.4}
                strokeDasharray="18 10 4 10"
                transform={`rotate(${frame * 0.35})`}
              />
              <circle
                cx="0"
                cy="0"
                r="312"
                fill="none"
                stroke="rgba(240, 238, 248, 0.32)"
                strokeWidth="0.9"
                strokeDasharray="3 14"
                transform={`rotate(${-frame * 0.22})`}
              />
              <circle
                cx="0"
                cy="0"
                r={195 + mid * 28}
                fill="none"
                stroke="rgba(232, 34, 68, 0.42)"
                strokeWidth="1.1"
              />
            </g>
          </svg>
        </AbsoluteFill>
      )}

      {/* =======================================================
          SHOT C2: DISTORTED MIRROR-WATER PHANTOM (752..1550)
      ======================================================= */}
      {c2Active && c2Opacity > 0.005 && (
        <AbsoluteFill style={{ opacity: c2Opacity }}>
          <Img
            src={staticFile("images/v3_act3_02_mirror_phantom_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 48%",
              transform: `translate(${c2PanX.toFixed(2)}px, ${c2PanY.toFixed(2)}px) scale(${c2Scale.toFixed(4)})`,
              filter: `brightness(${(0.95 + mid * 0.07).toFixed(3)})`,
            }}
          />
          {/* Perspective 3D concentric crimson water-ripples on the mirror lake */}
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {[0, 1, 2, 3, 4].map((idx) => {
              const cycle = ((frame - 752) * 0.012 + idx * 0.2) % 1;
              const rx = 55 + cycle * 440;
              const ry = rx * 0.24;
              const op = Math.sin(cycle * Math.PI) * (0.48 + mid * 0.35);
              return (
                <ellipse
                  key={idx}
                  cx={phantomX}
                  cy={phantomY}
                  rx={rx}
                  ry={ry}
                  fill="none"
                  stroke={idx % 2 === 0 ? "#E82648" : "rgba(245, 232, 238, 0.72)"}
                  strokeWidth={1.6 - cycle * 1.1}
                  opacity={op}
                />
              );
            })}
          </svg>
          {/* Subtle glowing phantom aura breathing with vocals */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(circle at ${((phantomX / 1920) * 100).toFixed(1)}% ${((phantomY / 1080) * 100).toFixed(1)}%, rgba(238, 28, 62, 0.34) 0%, rgba(195, 16, 44, 0.12) 18%, rgba(0,0,0,0) 44%)`,
              opacity: 0.4 + mid * 0.5,
              mixBlendMode: "screen",
            }}
          />
        </AbsoluteFill>
      )}

      {/* =======================================================
          SHOT C3: BREAKING THE CAGE PRELUDE (1528..2337)
      ======================================================= */}
      {c3Active && c3Opacity > 0.005 && (
        <AbsoluteFill style={{ opacity: c3Opacity }}>
          <Img
            src={staticFile("images/act3_03_breaking_cage_prelude_hd.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 48%",
              transform: `translate(${(c3PanX + jitterX).toFixed(2)}px, ${(c3PanY + jitterY).toFixed(2)}px) scale(${c3Scale.toFixed(4)})`,
              filter: `brightness(${(0.97 + kickEnv * 0.07 + chorusTension * 0.14).toFixed(3)})`,
            }}
          />

          {/* Ascending crystal shards & crimson sparks accelerating toward Chorus 1 */}
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0, opacity: 0.75 }}
          >
            {RISING_SHARDS.map((s) => {
              const boost = 1 + chorusTension * 2.4;
              const x = wrap(s.x0 + frame * s.vx * boost, 1980) - 30;
              const y = wrap(s.y0 + frame * s.vy * boost, 1140) - 30;
              const rot = s.rot0 + frame * s.rotSpeed;
              return (
                <polygon
                  key={s.id}
                  points={`0,${-s.size} ${s.size * 0.6},0 0,${s.size} ${-s.size * 0.5},0`}
                  fill={s.crimson ? "#EA2648" : "#F4F6FC"}
                  opacity={0.45 + 0.4 * Math.abs(Math.sin(frame * 0.05 + s.id))}
                  transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}
                />
              );
            })}
          </svg>

          {/* Expanding starlight sky-beam piercing down from upper-left cage fracture */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 34% 28%, rgba(255, 252, 255, 0.92) 0%, rgba(235, 240, 255, 0.36) 24%, rgba(230, 38, 68, 0.14) 50%, rgba(0, 0, 0, 0) 76%)",
              opacity: 0.25 + mid * 0.25 + chorusTension * 0.65,
              mixBlendMode: "screen",
            }}
          />
        </AbsoluteFill>
      )}

      {/* 0.7s Dramatic Breath Blackout before "あなたなのか" */}
      {silenceVeil > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: "#040409", opacity: silenceVeil }} />
      )}

      {/* =======================================================
          CORNER ARCHIVAL TELEMETRY HUD
      ======================================================= */}
      {hudOpacity > 0.01 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 96,
              left: 48,
              opacity: hudOpacity,
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: "#E82646",
                boxShadow: `0 0 ${6 + kickEnv * 14}px rgba(232, 38, 70, 0.95)`,
                transform: `scale(${(0.9 + kickEnv * 0.5).toFixed(2)})`,
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-en-editorial)",
                fontSize: 12,
                letterSpacing: "0.24em",
                color: "rgba(234, 232, 242, 0.84)",
                textShadow: "0 1px 10px rgba(0, 0, 0, 0.96)",
              }}
            >
              03 / TYPE LUNAR — 歪な景色と砕ける籠
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 94,
              left: 48,
              opacity: hudOpacity * 0.88,
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-en-mono)",
                fontSize: 12,
                letterSpacing: "0.14em",
                color: "rgba(232, 230, 240, 0.84)",
                textShadow: "0 1px 8px rgba(0, 0, 0, 0.96)",
              }}
            >
              {formatTimecode(globalFrame)}
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 16 }}>
              {Array.from({ length: 12 }, (_, i) => {
                const h =
                  3 +
                  Math.min(
                    13,
                    (i < 4 ? bass : i < 8 ? mid : high) *
                      (8 + 6 * Math.abs(Math.sin(frame * 0.12 + i * 0.9)))
                  );
                return (
                  <div
                    key={i}
                    style={{
                      width: 2.5,
                      height: h,
                      backgroundColor:
                        i === beatIndex % 12 || i < 3 ? "#E62846" : "rgba(232, 232, 242, 0.62)",
                    }}
                  />
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* =======================================================
          BILINGUAL KINETIC LYRICS (EXACT LRC SYNC, LOCAL = GLOBAL - 4791)
      ======================================================= */}
      {/* 3A: Trance Kagome-Kagome */}
      <BilingualLyric
        ja={"かごめかごめ"}
        zh={"笼中鸟啊笼中鸟"}
        startFrame={0}
        endFrame={144}
        mode="vertical-left"
        crimson
        customStyle={{ top: 180, left: 136 }}
      />
      <BilingualLyric
        ja={"籠の中の鳥は"}
        zh={"囚于樊笼的孤鸟"}
        startFrame={175}
        endFrame={334}
        mode="vertical-left"
        crimson
        customStyle={{ top: 226, left: 252 }}
      />
      <BilingualLyric
        ja={"いついつ出やる"}
        zh={"究竟何时方能振翅而出"}
        startFrame={370}
        endFrame={535}
        mode="horizontal-right-bottom"
        crimson
        customStyle={{
          right: "auto",
          left: 96,
          bottom: 146,
          alignItems: "flex-start",
          borderRight: "none",
          borderLeft: "2px solid rgba(235, 42, 72, 0.85)",
          background:
            "linear-gradient(90deg, rgba(10,5,12,0.76) 0%, rgba(10,5,12,0.46) 66%, rgba(10,5,12,0) 100%)",
        }}
      />
      <BilingualLyric
        ja={"後ろの正面だあれ"}
        zh={"此刻站在你身后的究竟是谁"}
        startFrame={565}
        endFrame={738}
        mode="horizontal-center"
        crimson
        glitchTailCount={3}
      />

      {/* 3B: Distorted Mirror Phantom */}
      <BilingualLyric
        ja={"聞こえてきた声へと"}
        zh={"循着隐约传来的声音"}
        startFrame={769}
        endFrame={1006}
        mode="vertical-right"
        customStyle={{ top: 152, right: 126 }}
      />
      <BilingualLyric
        ja={"歪なその景色"}
        zh={"那片扭曲诡谲的风景"}
        startFrame={1006}
        endFrame={1154}
        mode="horizontal-right-bottom"
        crimson
        glitchTailCount={4}
        customStyle={{
          right: "auto",
          left: 94,
          bottom: 138,
          alignItems: "flex-start",
          borderRight: "none",
          borderLeft: "2px solid rgba(235, 42, 72, 0.82)",
          background:
            "linear-gradient(90deg, rgba(8,5,12,0.78) 0%, rgba(8,5,12,0.48) 68%, rgba(8,5,12,0) 100%)",
        }}
      />
      <BilingualLyric
        ja={"ゆらり揺らめく姿が"}
        zh={"摇曳不定的模糊身影"}
        startFrame={1154}
        endFrame={1390}
        mode="vertical-right"
        crimson
        customStyle={{ top: 158, right: 146 }}
      />
      <BilingualLyric
        ja={"私を呼ぶ"}
        zh={"正轻声呼唤着我"}
        startFrame={1390}
        endFrame={1512}
        mode="horizontal-bottom-climax"
        crimson
      />

      {/* 3C: Breaking the Cage Pre-Chorus Build */}
      <BilingualLyric
        ja={"数えきれない願いを"}
        zh={"将数不清的夙愿"}
        startFrame={1540}
        endFrame={1780}
        mode="vertical-left"
        customStyle={{ top: 158, left: 128 }}
      />
      <BilingualLyric
        ja={"叶えるその日まで"}
        zh={"直至实现的彼日"}
        startFrame={1780}
        endFrame={1933}
        mode="vertical-left"
        crimson
        customStyle={{ top: 222, left: 248 }}
      />
      <BilingualLyric
        ja={"共に歩んできたのは"}
        zh={"一路与我并肩同行至今的"}
        startFrame={1933}
        endFrame={2154}
        mode="horizontal-right-bottom"
        crimson
        customStyle={{
          right: "auto",
          left: 98,
          bottom: 144,
          alignItems: "flex-start",
          borderRight: "none",
          borderLeft: "2px solid rgba(238, 42, 74, 0.88)",
          background:
            "linear-gradient(90deg, rgba(10,5,12,0.8) 0%, rgba(10,5,12,0.5) 68%, rgba(10,5,12,0) 100%)",
        }}
      />

      {/* Monumental Pre-Chorus Climax: あなたなのか -> Chorus 1 White-Out Detonation */}
      <BilingualLyric
        ja={"あなたなのか"}
        zh={"究竟会是你吗"}
        startFrame={2204}
        endFrame={CHORUS_DROP_LOCAL + 4}
        mode="horizontal-center"
        crimson
      />

      {/* =======================================================
          FLASHES & BLINDING WHITE-SILVER CHORUS 1 BREAKOUT
      ======================================================= */}
      {cutFlash > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: "#F7F5FC", opacity: Math.min(0.82, cutFlash) }} />
      )}
      {skyLightLeak > 0.005 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 42% 38%, #FFFFFF 0%, #F2F4FF 42%, #FFE8EE 78%, #FFFFFF 100%)",
            opacity: skyLightLeak,
          }}
        />
      )}

      {/* =======================================================
          CINEMATIC LETTERBOX (OPENS TO 0px ON CHORUS 1 DROP!)
      ======================================================= */}
      <LetterboxFrame barHeight={barHeight} crimsonMix={0.94} kickPulse={kickEnv * 0.42} />
    </AbsoluteFill>
  );
};
