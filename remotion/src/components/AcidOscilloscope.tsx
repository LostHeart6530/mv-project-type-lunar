import React from "react";
import { AbsoluteFill, interpolate } from "remotion";

interface AcidOscilloscopeProps {
  /** Local frame relative to Acid start (03:29.03 = lf 3896) */
  acidFrame: number;
  rms: number;
  bass: number;
  mid: number;
  high: number;
  onset: number;
  beatPhase: number;
  beatIndex: number;
  /** "acid" (0..778) | "ethereal" (778..1588) | "stutter" (1588..2364) */
  phase: "acid" | "ethereal" | "stutter";
}

const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

export const AcidOscilloscope: React.FC<AcidOscilloscopeProps> = ({
  acidFrame,
  rms,
  bass,
  mid,
  high,
  onset,
  beatPhase,
  beatIndex,
  phase,
}) => {
  const kickEnv = Math.exp(-beatPhase * 6.0) * Math.max(0.28, bass);
  const t = acidFrame / 60;

  // Build resonant TB-303 sawtooth/acid oscilloscope waveform path
  const wavePoints = 110;
  const ampBase =
    phase === "acid"
      ? 42 + bass * 95 + high * 65 + kickEnv * 44
      : phase === "ethereal"
        ? 22 + mid * 48 + high * 32
        : 55 + rms * 110 + onset * 75;

  const freq1 = phase === "acid" ? 7.5 + high * 14 : phase === "ethereal" ? 3.2 : 11.0 + high * 12;
  const freq2 = phase === "acid" ? 23.0 + mid * 18 : 9.0;

  let pathMain = "";
  let pathGhost = "";
  for (let i = 0; i <= wavePoints; i++) {
    const u = i / wavePoints;
    const x = u * 1920;
    const env = Math.sin(u * Math.PI); // taper smoothly at screen edges
    const squelch =
      Math.sin(u * Math.PI * freq1 - t * 14.0) * 0.58 +
      Math.sin(u * Math.PI * freq2 + t * 26.0) * (phase === "ethereal" ? 0.14 : 0.34) +
      (phase === "stutter" ? Math.sign(Math.sin(u * 40 + acidFrame * 0.45)) * 0.22 : 0);
    const y = 540 + squelch * ampBase * env;
    const yGhost = 540 - squelch * ampBase * 0.58 * env;
    pathMain += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    pathGhost +=
      i === 0 ? `M ${x.toFixed(1)} ${yGhost.toFixed(1)}` : ` L ${x.toFixed(1)} ${yGhost.toFixed(1)}`;
  }

  // Symmetrical 48-bar razor spectrum along top & bottom rails during Acid / Stutter
  const barCount = 48;
  const bars = Array.from({ length: barCount }, (_, i) => {
    const centerDist = Math.abs(i - (barCount - 1) / 2) / ((barCount - 1) / 2);
    const energy =
      (1 - centerDist * 0.65) *
      (0.2 +
        bass * 0.55 * (1 - centerDist) +
        mid * 0.45 * Math.abs(Math.sin(i * 0.7 + t * 8)) +
        high * 0.55 * centerDist +
        hash(i * 19 + Math.floor(acidFrame / 2)) * 0.25);
    const h = Math.max(4, Math.min(120, energy * (phase === "ethereal" ? 42 : 115)));
    return { x: 140 + (i / (barCount - 1)) * 1640, h };
  });

  // Rotating lunar targeting reticle
  const reticleRot = acidFrame * (phase === "stutter" ? 1.8 : phase === "acid" ? 0.95 : 0.28);
  const reticleScale = 1 + kickEnv * (phase === "ethereal" ? 0.04 : 0.11);

  // Ethereal whispered typography (subtle translucent graphic layer, not replacing LRC)
  const ethLine1Opacity =
    phase === "ethereal"
      ? interpolate(acidFrame, [790, 835, 1130, 1185], [0, 0.44, 0.44, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const ethLine2Opacity =
    phase === "ethereal"
      ? interpolate(acidFrame, [1195, 1245, 1525, 1580], [0, 0.46, 0.46, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const isBeatAccent = beatPhase < 0.16 && (phase === "acid" || phase === "stutter");

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ display: "block" }}>
        <defs>
          <filter id="acidGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Perspective 3D coordinate grid during Ethereal Zero-Gravity phase */}
        {phase === "ethereal" && (
          <g opacity={0.28 + mid * 0.16}>
            {Array.from({ length: 13 }, (_, i) => {
              const x = 160 + i * 133.3;
              return (
                <line
                  key={`vg-${i}`}
                  x1={960 + (x - 960) * 0.22}
                  y1={540}
                  x2={x}
                  y2={1080}
                  stroke="rgba(226, 232, 248, 0.34)"
                  strokeWidth={1}
                />
              );
            })}
            {Array.from({ length: 13 }, (_, i) => {
              const x = 160 + i * 133.3;
              return (
                <line
                  key={`vg-top-${i}`}
                  x1={960 + (x - 960) * 0.22}
                  y1={540}
                  x2={x}
                  y2={0}
                  stroke="rgba(226, 232, 248, 0.24)"
                  strokeWidth={1}
                />
              );
            })}
            {Array.from({ length: 6 }, (_, i) => {
              const p = ((i / 6 + (acidFrame * 0.004) % 1) % 1);
              const dy = Math.pow(p, 1.9) * 540;
              return (
                <React.Fragment key={`hg-${i}`}>
                  <line
                    x1={0}
                    y1={540 + dy}
                    x2={1920}
                    y2={540 + dy}
                    stroke="rgba(226, 232, 248, 0.28)"
                    strokeWidth={1}
                  />
                  <line
                    x1={0}
                    y1={540 - dy}
                    x2={1920}
                    y2={540 - dy}
                    stroke="rgba(226, 232, 248, 0.22)"
                    strokeWidth={1}
                  />
                </React.Fragment>
              );
            })}
          </g>
        )}

        {/* Dual Acid Oscilloscope Waveforms */}
        <path
          d={pathGhost}
          fill="none"
          stroke={phase === "ethereal" ? "rgba(218, 226, 250, 0.36)" : "rgba(245, 246, 250, 0.34)"}
          strokeWidth={1.6}
        />
        <path
          d={pathMain}
          fill="none"
          stroke={phase === "ethereal" ? "rgba(235, 76, 98, 0.65)" : "rgba(236, 36, 62, 0.92)"}
          strokeWidth={phase === "stutter" ? 3.2 : 2.4}
          filter="url(#acidGlow)"
        />

        {/* Rotating Lunar Reticle & Crosshair */}
        <g
          transform={`translate(960 540) scale(${reticleScale.toFixed(4)}) rotate(${reticleRot.toFixed(2)})`}
          opacity={phase === "ethereal" ? 0.35 : 0.72}
        >
          <circle
            cx={0}
            cy={0}
            r={phase === "stutter" ? 310 : 280}
            fill="none"
            stroke="rgba(236, 40, 64, 0.55)"
            strokeWidth={1.4}
            strokeDasharray="14 10"
          />
          <circle
            cx={0}
            cy={0}
            r={345}
            fill="none"
            stroke="rgba(240, 244, 255, 0.36)"
            strokeWidth={1}
            strokeDasharray="3 18"
          />
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={deg}
              x1={0}
              y1={-365}
              x2={0}
              y2={-322}
              stroke={isBeatAccent ? "#ff2a48" : "rgba(245, 245, 250, 0.7)"}
              strokeWidth={2}
              transform={`rotate(${deg})`}
            />
          ))}
        </g>

        {/* Counter-rotating inner phase ring */}
        <g
          transform={`translate(960 540) rotate(${(-reticleRot * 1.45).toFixed(2)})`}
          opacity={phase === "ethereal" ? 0.28 : 0.55}
        >
          <circle
            cx={0}
            cy={0}
            r={215}
            fill="none"
            stroke="rgba(255, 255, 255, 0.45)"
            strokeWidth={1.2}
            strokeDasharray="60 40 8 40"
          />
        </g>

        {/* Top & Bottom Symmetrical Razor Spectrum Bars */}
        {phase !== "ethereal" &&
          bars.map((b, i) => (
            <React.Fragment key={i}>
              <rect
                x={b.x - 2}
                y={22}
                width={4}
                height={b.h * 0.62}
                fill={i % 6 === 0 ? "rgba(238, 36, 62, 0.88)" : "rgba(242, 244, 250, 0.42)"}
              />
              <rect
                x={b.x - 2}
                y={1058 - b.h * 0.62}
                width={4}
                height={b.h * 0.62}
                fill={i % 6 === 0 ? "rgba(238, 36, 62, 0.88)" : "rgba(242, 244, 250, 0.42)"}
              />
            </React.Fragment>
          ))}

        {/* Bauhaus corner registration brackets */}
        <g stroke={isBeatAccent ? "#ff2846" : "rgba(240, 242, 248, 0.55)"} strokeWidth={1.8} fill="none">
          <path d="M 46 84 L 46 46 L 84 46" />
          <path d="M 1836 46 L 1874 46 L 1874 84" />
          <path d="M 46 996 L 46 1034 L 84 1034" />
          <path d="M 1836 1034 L 1874 1034 L 1874 996" />
        </g>

        {/* Technical Acid HUD telemetry */}
        <text
          x={68}
          y={76}
          fill="rgba(242, 244, 250, 0.72)"
          fontFamily="Consolas, monospace"
          fontSize={14}
          letterSpacing="0.22em"
        >
          {phase === "acid"
            ? `TYPE LUNAR // ACID 303 RESONANCE   BEAT ${String(beatIndex).padStart(3, "0")}`
            : phase === "ethereal"
              ? "TYPE LUNAR // ZERO-GRAVITY ECHO   PHASE II"
              : `TYPE LUNAR // OVERDRIVE STUTTER   SYNC ${Math.round(rms * 100)}%`}
        </text>
        <text
          x={1852}
          y={76}
          textAnchor="end"
          fill="rgba(238, 42, 68, 0.86)"
          fontFamily="Consolas, monospace"
          fontSize={14}
          letterSpacing="0.18em"
        >
          {`BPM 150.0  LOW ${(bass * 100).toFixed(0)}  HI ${(high * 100).toFixed(0)}`}
        </text>
      </svg>

      {/* Ethereal whispered graphic typography layer (background-feel editorial type) */}
      {ethLine1Opacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 152,
            textAlign: "center",
            opacity: ethLine1Opacity,
            fontFamily: "'Garamond', 'Georgia', serif",
            fontSize: 34,
            letterSpacing: "0.48em",
            color: "#eef2ff",
            textShadow: "0 0 24px rgba(220, 44, 72, 0.45)",
          }}
        >
          CLOSE LIKE THIS ENDLESS MOMENT
        </div>
      )}
      {ethLine2Opacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 148,
            textAlign: "center",
            opacity: ethLine2Opacity,
            fontFamily: "'Garamond', 'Georgia', serif",
            fontSize: 34,
            letterSpacing: "0.48em",
            color: "#eef2ff",
            textShadow: "0 0 24px rgba(220, 44, 72, 0.45)",
          }}
        >
          LOST DREAMING WHEN IT IS YOU
        </div>
      )}
    </AbsoluteFill>
  );
};
