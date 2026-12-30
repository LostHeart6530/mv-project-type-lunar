import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

interface KineticPulseOverlayProps {
  rms: number;
  bass: number;
  mid: number;
  high: number;
  onset: number;
  beatPhase: number; // 0..1 within each 150 BPM beat
  beatIndex: number;
  globalFrame: number;
}

const formatTimecode = (globalFrame: number, fps = 60): string => {
  const sec = globalFrame / fps;
  const mins = Math.floor(sec / 60);
  const rem = sec - mins * 60;
  const whole = Math.floor(rem);
  const cs = Math.floor((rem - whole) * 100);
  return `${String(mins).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
};

const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

interface CreditCardSpec {
  start: number;
  end: number;
  tag: string;
  main: string;
  sub: string;
}

const OPENING_CARDS: CreditCardSpec[] = [
  {
    start: 0,
    end: 96,
    tag: "PHASE 02  //  150.0 BPM",
    main: "TYPE LUNAR",
    sub: "INVISIBLE FULL MOON — PULSE AWAKENING",
  },
  {
    start: 96,
    end: 192,
    tag: "VOCAL  &  LYRICS",
    main: "瑶山百霊",
    sub: "LYRICS BY 蒼羅杏  /  YONDER VOICE",
  },
  {
    start: 192,
    end: 288,
    tag: "ARRANGEMENT  &  SOUND",
    main: "KD  /  YONDER VOICE",
    sub: "TRANCE ARRANGEMENT  /  TYPE LUNAR",
  },
  {
    start: 288,
    end: 384,
    tag: "ORIGINAL THEME  //  東方永夜抄",
    main: "狂気の瞳 ～ Invisible Full Moon",
    sub: "ORIGINAL BY ZUN  /  RESONANCE LOCKED",
  },
];

export const KineticPulseOverlay: React.FC<KineticPulseOverlayProps> = ({
  rms,
  bass,
  mid,
  high,
  beatPhase,
  beatIndex,
  globalFrame,
}) => {
  const frame = useCurrentFrame(); // Local frame within Act 2 (0..3138)

  // Beat kick decay envelope (sharp spike on beat start, fast exponential falloff)
  const kickEnv = Math.exp(-beatPhase * 5.5) * Math.max(0.35, bass);

  // Opening kinetic pulse sequence (lf 0 - lf 390)
  const introRingOpacity = interpolate(frame, [0, 12, 360, 392], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Underwater filter dip reticle (lf 1350 - lf 1550)
  const dipOpacity = interpolate(frame, [1350, 1385, 1525, 1552], [0, 0.88, 0.92, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Persistent Act 2 HUD opacity
  const hudOpacity = interpolate(frame, [18, 48, 3110, 3138], [0, 0.86, 0.86, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Active opening credit card
  const activeCard = OPENING_CARDS.find((c) => frame >= c.start && frame < c.end);

  // B3 blood moon tracked corona & harmonics (lf 2390 - lf 3132)
  const b3AuraOpacity = interpolate(frame, [2390, 2435, 3108, 3132], [0, 0.72, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const BAR_COUNT = 56;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* =================================================================
          1. OPENING TRANCE PULSE SPECTRUM RING & ARCHITECTURAL CREDITS (0..390)
      ================================================================= */}
      {introRingOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            opacity: introRingOpacity,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0 }}
          >
            {/* Subtle architectural crosshair grid */}
            <line
              x1="0"
              y1="540"
              x2="1920"
              y2="540"
              stroke="rgba(235, 232, 246, 0.1)"
              strokeWidth="1"
            />
            <line
              x1="960"
              y1="0"
              x2="960"
              y2="1080"
              stroke="rgba(235, 232, 246, 0.1)"
              strokeWidth="1"
            />

            {/* Radial 56-bar Lunar Spectrum Ring */}
            <g transform="translate(960, 540)">
              {/* Outer slow-rotating orbital track */}
              <circle
                cx="0"
                cy="0"
                r={325 + kickEnv * 14}
                fill="none"
                stroke="rgba(235, 234, 244, 0.22)"
                strokeWidth="1"
                strokeDasharray="3 11"
                transform={`rotate(${frame * 0.22})`}
              />
              {/* Inner crimson pulse ring */}
              <circle
                cx="0"
                cy="0"
                r={246 + kickEnv * 20}
                fill="none"
                stroke={`rgba(224, 34, 62, ${0.42 + kickEnv * 0.45})`}
                strokeWidth={1.4 + kickEnv * 2.2}
              />

              {/* 56 deterministic audio-reactive radial bars */}
              {Array.from({ length: BAR_COUNT }, (_, i) => {
                const angle = (i / BAR_COUNT) * Math.PI * 2 - Math.PI / 2;
                const bandWave =
                  Math.abs(Math.sin(i * 0.42 + frame * 0.09)) * mid * 0.55 +
                  Math.abs(Math.cos(i * 0.21 - frame * 0.06)) * bass * 0.72 +
                  hash(i + Math.floor(frame / 4) * 13) * high * 0.35;
                const barLen = 10 + (bandWave * 92 + kickEnv * 26);
                const r0 = 258 + kickEnv * 12;
                const r1 = r0 + barLen;
                const isCrimson = i % 4 === 0 || bandWave > 0.62;
                return (
                  <line
                    key={i}
                    x1={Math.cos(angle) * r0}
                    y1={Math.sin(angle) * r0}
                    x2={Math.cos(angle) * r1}
                    y2={Math.sin(angle) * r1}
                    stroke={isCrimson ? "#E62242" : "rgba(236, 236, 244, 0.68)"}
                    strokeWidth={isCrimson ? 2.4 : 1.5}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          </svg>

          {/* Architectural Kinetic Credit Typography inside the ring */}
          {activeCard && (() => {
            const cLocal = frame - activeCard.start;
            const cDur = activeCard.end - activeCard.start;
            const cIn = interpolate(cLocal, [0, 12], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            });
            const cOut = interpolate(cLocal, [cDur - 10, cDur], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const cOp = cIn * cOut;
            const slideY = (1 - cIn) * 16;
            const kickScale = 1 + kickEnv * 0.028;

            return (
              <div
                style={{
                  opacity: cOp,
                  transform: `translateY(${slideY.toFixed(1)}px) scale(${kickScale.toFixed(4)})`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                  zIndex: 4,
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-en-mono)",
                    fontSize: 13,
                    letterSpacing: "0.34em",
                    color: "#E83452",
                    textShadow: "0 0 12px rgba(232, 42, 72, 0.6)",
                  }}
                >
                  {activeCard.tag}
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-jp-serif)",
                    fontSize:
                      activeCard.main.length > 20 ? 36 : activeCard.main.length > 12 ? 48 : 66,
                    fontWeight: 500,
                    letterSpacing: activeCard.main.length > 20 ? "0.14em" : "0.26em",
                    paddingLeft: activeCard.main.length > 20 ? "0.14em" : "0.26em",
                    color: "#F7F7FC",
                    whiteSpace: "nowrap",
                    textShadow:
                      cLocal < 6
                        ? "-4px 0 rgba(235, 32, 66, 0.9), 4px 0 rgba(200, 220, 255, 0.7)"
                        : "0 0 28px rgba(255, 255, 255, 0.28)",
                  }}
                >
                  {activeCard.main}
                </div>
                <div
                  style={{
                    width: 190 * cIn,
                    height: 1.5,
                    background:
                      "linear-gradient(90deg, rgba(255,255,255,0), #E42848, rgba(255,255,255,0))",
                  }}
                />
                <div
                  style={{
                    fontFamily: "var(--font-en-editorial)",
                    fontSize: 13,
                    letterSpacing: "0.3em",
                    color: "rgba(226, 226, 238, 0.78)",
                  }}
                >
                  {activeCard.sub}
                </div>
              </div>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* =================================================================
          2. LOW-PASS FILTER DIP PULSE LINE (00:50.2 - 00:53.5)
      ================================================================= */}
      {dipOpacity > 0.01 && (
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: dipOpacity }}
        >
          {/* Minimalist crimson heartbeat scan line across the narrow slit */}
          <line
            x1="220"
            y1="540"
            x2="1700"
            y2="540"
            stroke="rgba(228, 38, 66, 0.34)"
            strokeWidth="1"
          />
          <circle
            cx="960"
            cy="540"
            r={38 + kickEnv * 125}
            fill="none"
            stroke="#E82848"
            strokeWidth={1.6 - kickEnv * 0.5}
            opacity={0.38 + kickEnv * 0.55}
          />
          <circle
            cx="960"
            cy="540"
            r={16 + kickEnv * 65}
            fill="none"
            stroke="rgba(246, 236, 240, 0.55)"
            strokeWidth="0.9"
            opacity={0.3 + kickEnv * 0.5}
          />
        </svg>
      )}

      {/* =================================================================
          3. BLOOD MOON RESONANCE RINGS DURING B3 SINGING CLIMAX (2390..3132)
      ================================================================= */}
      {b3AuraOpacity > 0.01 && (
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: b3AuraOpacity }}
        >
          {/* Centered on the immense crimson full moon behind Reisen's head (~1040, 290) */}
          <g transform="translate(1040, 290)">
            <circle
              cx="0"
              cy="0"
              r={365 + kickEnv * 18}
              fill="none"
              stroke="rgba(232, 34, 62, 0.35)"
              strokeWidth={1.4 + kickEnv * 1.4}
            />
            <circle
              cx="0"
              cy="0"
              r="408"
              fill="none"
              stroke="rgba(244, 238, 245, 0.22)"
              strokeWidth="0.9"
              strokeDasharray="3 12"
              transform={`rotate(${frame * 0.14})`}
            />
            {/* Expanding singing resonance ripples from lf 2720 onward ("やがて朱色の瞳が歌い出す") */}
            {frame >= 2720 &&
              [0, 1, 2, 3].map((idx) => {
                const cycle = ((frame - 2720) * 0.016 + idx * 0.25) % 1;
                const r = 280 + cycle * 580;
                const op = Math.sin(cycle * Math.PI) * (0.45 + mid * 0.45);
                return (
                  <circle
                    key={idx}
                    cx="0"
                    cy="0"
                    r={r}
                    fill="none"
                    stroke={idx % 2 === 0 ? "#EC2446" : "#F5ECEE"}
                    strokeWidth={1.8 - cycle * 1.2 + kickEnv * 0.9}
                    opacity={op}
                  />
                );
              })}
          </g>
        </svg>
      )}

      {/* =================================================================
          4. PERSISTENT CORNER ARCHIVAL TELEMETRY HUD
      ================================================================= */}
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
            {/* Pulsing crimson beat indicator dot */}
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: "#E82646",
                boxShadow: `0 0 ${6 + kickEnv * 14}px rgba(232, 38, 70, 0.95)`,
                transform: `scale(${(0.9 + kickEnv * 0.55).toFixed(2)})`,
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-en-editorial)",
                fontSize: 12,
                letterSpacing: "0.24em",
                color: "rgba(234, 232, 242, 0.82)",
                textShadow: "0 1px 10px rgba(0, 0, 0, 0.96)",
              }}
            >
              02 / TYPE LUNAR — 壊れていく夢と赤い月
            </div>
          </div>

          {/* Bottom-left live timecode + 12-bar miniature equalizer */}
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
                color: "rgba(232, 230, 240, 0.82)",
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
    </AbsoluteFill>
  );
};
