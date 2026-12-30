import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

interface ParticleCanvasProps {
  crimsonMix: number;
  rmsLocal: number;
  midLocal: number;
  bass: number;
  dropFrame: number;
  moonCenterX?: number;
  moonCenterY?: number;
}

// Deterministic pseudo-random helper (pure function of seed)
const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

interface Mote {
  id: number;
  x0: number;
  y0: number;
  speedY: number;
  driftX: number;
  size: number;
  phase: number;
  alpha: number;
}

interface FeatherSpec {
  id: number;
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  scale: number;
  rot0: number;
  rotSpeed: number;
  crimsonTip: boolean;
  phase: number;
}

const MOTES: Mote[] = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  x0: hash(i * 3 + 1) * 1920,
  y0: hash(i * 3 + 2) * 1080,
  speedY: 0.28 + hash(i * 3 + 3) * 0.62,
  driftX: (hash(i * 5 + 4) - 0.5) * 0.45,
  size: 1.4 + hash(i * 7 + 5) * 2.8,
  phase: hash(i * 11 + 6) * Math.PI * 2,
  alpha: 0.25 + hash(i * 13 + 7) * 0.55,
}));

const FEATHERS: FeatherSpec[] = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  x0: hash(i * 17 + 101) * 2100 - 90,
  y0: hash(i * 17 + 102) * 1160 - 40,
  vx: -0.55 - hash(i * 17 + 103) * 0.95,
  vy: 0.22 + hash(i * 17 + 104) * 0.52,
  scale: 0.55 + hash(i * 17 + 105) * 0.95,
  rot0: hash(i * 17 + 106) * 360,
  rotSpeed: (hash(i * 17 + 107) - 0.5) * 0.65,
  crimsonTip: i % 3 === 0,
  phase: hash(i * 17 + 108) * Math.PI * 2,
}));

const PETALS: FeatherSpec[] = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  x0: hash(i * 19 + 211) * 2100,
  y0: hash(i * 19 + 212) * 1100,
  vx: -1.6 - hash(i * 19 + 213) * 1.9,
  vy: 0.45 + hash(i * 19 + 214) * 0.9,
  scale: 0.55 + hash(i * 19 + 215) * 0.85,
  rot0: hash(i * 19 + 216) * 360,
  rotSpeed: (hash(i * 19 + 217) - 0.5) * 1.4,
  crimsonTip: true,
  phase: hash(i * 19 + 218) * Math.PI * 2,
}));

const wrap = (val: number, max: number): number => ((val % max) + max) % max;

export const ParticleCanvas: React.FC<ParticleCanvasProps> = ({
  crimsonMix,
  rmsLocal,
  midLocal,
  bass,
  dropFrame,
  moonCenterX = 1525,
  moonCenterY = 420,
}) => {
  const frame = useCurrentFrame();

  const moteGlobalOpacity = interpolate(frame, [70, 145, 1658, 1666], [0, 0.85, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const featherOpacity = interpolate(frame, [105, 175, 1455, 1468], [0, 0.72, 0.72, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const petalOpacity = interpolate(frame, [760, 910, 1455, 1468], [0, 0.82, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Concentric lunatic wave ripples:
  // Phase A (A2 moon): f1255 - f1466 centered on crimson moon (1515, 435)
  // Phase B (A3 eyes): f1467 - f1662 centered on Reisen's twin eyes (left ~620, 620 & right ~1355, 410)
  const a2RippleOpacity = interpolate(
    frame,
    [1255, 1300, 1455, 1467],
    [0, 0.62, 0.78, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const a3RippleOpacity = interpolate(
    frame,
    [1467, 1485, 1656, 1663],
    [0, 0.72, 0.92, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Drop shockwave after dropFrame (1662)
  const dropAge = frame - dropFrame;
  const beat2Age = frame - (dropFrame + 24); // Beat 2 at f1686 (150 BPM = 24f/beat)

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <radialGradient id="moteSilver">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="45%" stopColor="#D8D2F8" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#9A94D8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="moteCrimson">
            <stop offset="0%" stopColor="#FFE6EA" stopOpacity="1" />
            <stop offset="45%" stopColor="#E83C58" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#9E162B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="featherWhite" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="72%" stopColor="#E4E2F6" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#B8B4D8" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="featherCrimsonTip" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFF6F8" stopOpacity="0.92" />
            <stop offset="68%" stopColor="#E8DCEB" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#DC324D" stopOpacity="0.92" />
          </linearGradient>
        </defs>

        {/* 1. Floating Lunar Dust Motes */}
        {moteGlobalOpacity > 0.01 && (
          <g opacity={moteGlobalOpacity}>
            {MOTES.map((m) => {
              const x = wrap(m.x0 + frame * m.driftX + Math.sin(frame * 0.018 + m.phase) * 24, 1960) - 20;
              const y = wrap(m.y0 - frame * m.speedY, 1120) - 20;
              const pulse = 0.65 + 0.35 * Math.sin(frame * 0.05 + m.phase) + rmsLocal * 0.35;
              const isRed = crimsonMix > 0.5 && m.id % 3 === 0;
              return (
                <circle
                  key={m.id}
                  cx={x}
                  cy={y}
                  r={m.size * (1 + rmsLocal * 0.35)}
                  fill={isRed ? "url(#moteCrimson)" : "url(#moteSilver)"}
                  opacity={Math.min(1, m.alpha * pulse)}
                />
              );
            })}
          </g>
        )}

        {/* 2. Drifting Stylized Silver / Crimson-Tipped Feathers */}
        {featherOpacity > 0.01 && (
          <g opacity={featherOpacity}>
            {FEATHERS.map((f) => {
              const x = wrap(f.x0 + frame * f.vx, 2160) - 120;
              const y = wrap(f.y0 + frame * f.vy + Math.sin(frame * 0.024 + f.phase) * 28, 1200) - 60;
              const rot = f.rot0 + frame * f.rotSpeed + Math.sin(frame * 0.03 + f.phase) * 14;
              return (
                <g
                  key={f.id}
                  transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${f.scale.toFixed(2)})`}
                  opacity={0.55 + 0.25 * Math.sin(frame * 0.035 + f.phase)}
                >
                  <path
                    d="M -26,0 C -14,-8 8,-7 28,0 C 10,6 -12,7 -26,0 Z"
                    fill={f.crimsonTip ? "url(#featherCrimsonTip)" : "url(#featherWhite)"}
                  />
                  <line
                    x1="-28"
                    y1="0"
                    x2="26"
                    y2="0"
                    stroke="rgba(255,255,255,0.65)"
                    strokeWidth="0.7"
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* 3. Sweeping Crimson Spider-Lily Petals (Shot A2) */}
        {petalOpacity > 0.01 && (
          <g opacity={petalOpacity}>
            {PETALS.map((p) => {
              const x = wrap(p.x0 + frame * p.vx, 2160) - 120;
              const y = wrap(p.y0 + frame * p.vy + Math.cos(frame * 0.032 + p.phase) * 22, 1180) - 50;
              const rot = p.rot0 + frame * p.rotSpeed;
              return (
                <g
                  key={p.id}
                  transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${p.scale.toFixed(2)})`}
                >
                  <path
                    d="M -16,0 C -6,-5 8,-4 18,0 C 8,4 -6,5 -16,0 Z"
                    fill="#E62B4A"
                    opacity="0.76"
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* 4. Concentric Lunatic Wave Ripples from Blood Moon (A2 climax) */}
        {a2RippleOpacity > 0.01 && (
          <g opacity={a2RippleOpacity}>
            {[0, 1, 2, 3, 4].map((idx) => {
              const cycle = ((frame - 1255) * 0.014 + idx * 0.2) % 1;
              const r = 135 + cycle * 560;
              const op = Math.sin(cycle * Math.PI) * (0.45 + midLocal * 0.45);
              return (
                <circle
                  key={idx}
                  cx={moonCenterX}
                  cy={moonCenterY}
                  r={r}
                  fill="none"
                  stroke={idx % 2 === 0 ? "#F23855" : "#FFD4DC"}
                  strokeWidth={1.6 - cycle * 1.1 + bass * 1.2}
                  opacity={op}
                />
              );
            })}
          </g>
        )}

        {/* 5. Concentric Lunatic Wave Ripples from Reisen's Eyes (A3 climax) */}
        {a3RippleOpacity > 0.01 && (
          <g opacity={a3RippleOpacity}>
            {[0, 1, 2, 3].map((idx) => {
              const cycle = ((frame - 1467) * 0.022 + idx * 0.25) % 1;
              const r = 70 + cycle * 640;
              const op = Math.sin(cycle * Math.PI) * (0.52 + midLocal * 0.4);
              return (
                <g key={idx}>
                  <circle
                    cx={1354}
                    cy={459}
                    r={r}
                    fill="none"
                    stroke={idx % 2 === 0 ? "#E61E3C" : "#F6E8EC"}
                    strokeWidth={1.8 - cycle * 1.1}
                    opacity={op}
                  />
                  <circle
                    cx={643}
                    cy={567}
                    r={r * 0.85}
                    fill="none"
                    stroke="#E61E3C"
                    strokeWidth={1.4 - cycle * 0.9}
                    opacity={op * 0.75}
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* 6. Trance Drop Shockwave & Shatter Sparks (f1662+) */}
        {dropAge >= 0 && dropAge < 55 && (
          <g>
            {/* Primary shockwave ring on Beat 1 (f1662) */}
            <circle
              cx="960"
              cy="540"
              r={40 + dropAge * 36}
              fill="none"
              stroke="#FF3558"
              strokeWidth={Math.max(1, 14 - dropAge * 0.35)}
              opacity={interpolate(dropAge, [0, 34], [0.95, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            />
            <circle
              cx="960"
              cy="540"
              r={20 + dropAge * 24}
              fill="none"
              stroke="#FFF2F5"
              strokeWidth={Math.max(0.8, 6 - dropAge * 0.16)}
              opacity={interpolate(dropAge, [0, 28], [0.85, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            />
            {/* Secondary ring on Beat 2 (f1686) */}
            {beat2Age >= 0 && (
              <circle
                cx="960"
                cy="540"
                r={30 + beat2Age * 44}
                fill="none"
                stroke="#E82848"
                strokeWidth={Math.max(0.8, 9 - beat2Age * 0.35)}
                opacity={interpolate(beat2Age, [0, 24], [0.88, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
              />
            )}
            {/* Radial bursting white-crimson feathers & shards */}
            {Array.from({ length: 20 }, (_, i) => {
              const angle = (i / 20) * Math.PI * 2 + hash(i + 9) * 0.25;
              const speed = 12 + hash(i + 29) * 20;
              const dist = 60 + dropAge * speed;
              const px = 960 + Math.cos(angle) * dist;
              const py = 540 + Math.sin(angle) * dist;
              const deg = (angle * 180) / Math.PI;
              const op = interpolate(dropAge, [0, 8, 42], [0, 0.9, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <g
                  key={i}
                  transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${deg.toFixed(1)})`}
                  opacity={op}
                >
                  <path
                    d="M -22,0 C -8,-5 10,-4 24,0 C 10,4 -8,5 -22,0 Z"
                    fill={i % 2 === 0 ? "#FFF4F7" : "#F03252"}
                  />
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
