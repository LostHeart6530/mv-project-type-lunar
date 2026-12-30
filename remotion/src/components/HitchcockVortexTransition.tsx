import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

interface HitchcockVortexTransitionProps {
  /** Local frame when glass fracture cracks appear (default 86) */
  crackStart?: number;
  /** Local frame when shards explode into vortex & reveal Chorus 1 underneath (default 96) */
  shatterStart?: number;
  /** Local frame when shatter finishes completely (default 134) */
  shatterEnd?: number;
  bass: number;
}

interface ShardSpec {
  id: number;
  points: string;
  dx: number;
  dy: number;
  rot: number;
  delay: number;
  scaleEnd: number;
  cx: number;
  cy: number;
}

// 16 radial glass shards emanating from Reisen's pointing fingertip (~1140, 540) to frame edges
const ORIGIN_X = 1140;
const ORIGIN_Y = 540;

const PERIMETER: Array<[number, number]> = [
  [0, 0],
  [480, 0],
  [960, 0],
  [1440, 0],
  [1920, 0],
  [1920, 270],
  [1920, 540],
  [1920, 810],
  [1920, 1080],
  [1440, 1080],
  [960, 1080],
  [480, 1080],
  [0, 1080],
  [0, 810],
  [0, 540],
  [0, 270],
];

const SHARDS: ShardSpec[] = PERIMETER.map((p1, i) => {
  const p2 = PERIMETER[(i + 1) % PERIMETER.length];
  const mx = (ORIGIN_X + p1[0] + p2[0]) / 3;
  const my = (ORIGIN_Y + p1[1] + p2[1]) / 3;
  const angle = Math.atan2(my - ORIGIN_Y, mx - ORIGIN_X);
  // Radial burst + swirling tangential vortex component!
  const radialSpeed = 920 + ((i * 197) % 420);
  const swirlAngle = angle + 0.42; // Clockwise vortex twist
  return {
    id: i,
    points: `${ORIGIN_X},${ORIGIN_Y} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`,
    dx: Math.cos(swirlAngle) * radialSpeed,
    dy: Math.sin(swirlAngle) * radialSpeed,
    rot: 48 + ((i * 53) % 95) * (i % 2 === 0 ? 1 : -0.7),
    delay: (i % 4) * 1.4,
    scaleEnd: 0.55 + ((i * 31) % 60) / 100,
    cx: mx,
    cy: my,
  };
});

export const HitchcockVortexTransition: React.FC<HitchcockVortexTransitionProps> = ({
  crackStart = 84,
  shatterStart = 96,
  shatterEnd = 136,
  bass,
}) => {
  const frame = useCurrentFrame();

  if (frame > shatterEnd + 4) {
    return null;
  }

  // =========================================================================
  // PHASE 1: TRUE 2.5D HITCHCOCK VERTIGO COUNTER-ZOOM (lf 0 .. shatterStart)
  // Background pulls rapidly OUT + twists; Foreground Reisen + finger lunge IN!
  // =========================================================================
  const dollyProgress = interpolate(frame, [0, shatterStart], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Background sky + birdcages pull OUT dramatically (2.05 -> 1.48) and swirl (-14 deg)
  // Guaranteed >= computeMinSafeScale(0, 0, 14) = 1.41 so rotated corners NEVER leak black edges!
  const bgScale = interpolate(dollyProgress, [0, 1], [2.05, 1.48]);
  const bgRotate = interpolate(dollyProgress, [0, 1], [0, -14]);
  const bgBlur = interpolate(dollyProgress, [0, 0.7, 1], [1.2, 2.8, 5.5]);

  // Foreground Reisen + pointing hand LUNGE aggressively toward camera (1.04 -> 1.36)
  // Keeping scale >= 1.04 anchors her cropped bottom torso cleanly below the bottom edge!
  const fgScale = interpolate(dollyProgress, [0, 1], [1.04, 1.36]);
  const fgX = interpolate(dollyProgress, [0, 1], [22, -46]);
  const fgY = interpolate(dollyProgress, [0, 1], [4, -18]);
  const fgRotate = interpolate(dollyProgress, [0, 1], [-1.2, 2.6]);

  // Intense micro-shake ramping up right before shatter
  const shakeAmp = interpolate(frame, [52, shatterStart], [0, 7.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shakeX = Math.sin(frame * 3.1) * shakeAmp;
  const shakeY = Math.cos(frame * 3.7) * shakeAmp * 0.75;

  // Spiderweb glass fracture lines flashing across frame right before explosion
  const crackOpacity = interpolate(frame, [crackStart, shatterStart - 2, shatterStart + 8], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isShattering = frame >= shatterStart;

  // Crisp 9-frame shutter snap-in from Act 3's obsidian breath so the 01:56.40 cut feels instantaneous & electric
  const entryShutterOpacity = interpolate(frame, [0, 9], [0.92, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });
  const entryCrimsonFlash = interpolate(frame, [0, 3, 12], [0.42, 0.28, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  // Blinding radial vortex flash right across the exact Chorus 1 downbeat (lf 116..132)
  const vortexFlash = interpolate(frame, [108, 121, 136], [0, 0.92, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* =================================================================
          BEFORE SHATTER: LIVE TWO-LAYER HITCHCOCK VERTIGO DOLLY-ZOOM
      ================================================================= */}
      {!isShattering && (
        <AbsoluteFill style={{ backgroundColor: "#06060B", overflow: "hidden" }}>
          {/* Layer A: Inpainted Sky + Birdcages PULLING OUT & SWIRLING */}
          <AbsoluteFill>
            <Img
              src={staticFile("images/act4_00_bg_sky.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `translate(${(shakeX * 0.5).toFixed(1)}px, ${(shakeY * 0.5).toFixed(1)}px) scale(${bgScale.toFixed(4)}) rotate(${bgRotate.toFixed(2)}deg)`,
                filter: `blur(${bgBlur.toFixed(1)}px) contrast(1.12)`,
              }}
            />
          </AbsoluteFill>

          {/* Swirling radial crimson vortex speed lines behind Reisen */}
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.25 + dollyProgress * 0.58,
            }}
          >
            <g transform={`translate(${ORIGIN_X}, ${ORIGIN_Y}) rotate(${(frame * 3.4).toFixed(1)})`}>
              {Array.from({ length: 28 }, (_, i) => {
                const a = (i / 28) * Math.PI * 2;
                const r0 = 180 + (i % 3) * 70 - dollyProgress * 90;
                const r1 = 1280;
                return (
                  <line
                    key={i}
                    x1={Math.cos(a) * r0}
                    y1={Math.sin(a) * r0}
                    x2={Math.cos(a) * r1}
                    y2={Math.sin(a) * r1}
                    stroke={i % 3 === 0 ? "#E82042" : "rgba(242, 240, 250, 0.55)"}
                    strokeWidth={i % 3 === 0 ? 2.4 : 1.1}
                  />
                );
              })}
            </g>
          </svg>

          {/* Layer B: Transparent Foreground Reisen + Pointing Finger LUNGING IN! */}
          <AbsoluteFill>
            <Img
              src={staticFile("images/act4_00_fg_reisen.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `translate(${(fgX + shakeX).toFixed(1)}px, ${(fgY + shakeY).toFixed(1)}px) scale(${fgScale.toFixed(4)}) rotate(${fgRotate.toFixed(2)}deg)`,
                filter: `drop-shadow(0 0 ${14 + bass * 18}px rgba(230, 26, 56, 0.65)) contrast(1.06)`,
              }}
            />
          </AbsoluteFill>

          {/* Crisp shutter open + crimson pulse bridging seamlessly from Act 3's darkening */}
          {entryShutterOpacity > 0.005 && (
            <AbsoluteFill style={{ backgroundColor: "#040409", opacity: entryShutterOpacity }} />
          )}
          {entryCrimsonFlash > 0.005 && (
            <AbsoluteFill
              style={{
                background:
                  "radial-gradient(circle at 58% 50%, rgba(255, 66, 98, 0.85) 0%, rgba(255, 240, 244, 0.35) 38%, rgba(0, 0, 0, 0) 74%)",
                opacity: entryCrimsonFlash,
                mixBlendMode: "screen",
              }}
            />
          )}
        </AbsoluteFill>
      )}

      {/* =================================================================
          CRACK FLASH OVERLAY (lf 84 .. 104)
      ================================================================= */}
      {crackOpacity > 0.01 && (
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: crackOpacity }}
        >
          {PERIMETER.map(([px, py], i) => (
            <line
              key={i}
              x1={ORIGIN_X}
              y1={ORIGIN_Y}
              x2={px}
              y2={py}
              stroke={i % 2 === 0 ? "#FFFFFF" : "#FF2A4E"}
              strokeWidth={i % 2 === 0 ? 3.2 : 2.0}
              opacity="0.92"
            />
          ))}
          <circle
            cx={ORIGIN_X}
            cy={ORIGIN_Y}
            r={42 + crackOpacity * 160}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            opacity="0.85"
          />
        </svg>
      )}

      {/* =================================================================
          PHASE 2: 16-SHARD VORONOI SHATTERED GLASS VORTEX EXPLOSION (lf 96..136)
          Tears the monochrome-crimson frame apart to unveil full-color Chorus 1!
      ================================================================= */}
      {isShattering && (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080">
            <defs>
              {SHARDS.map((s) => (
                <clipPath key={s.id} id={`vortexShard_${s.id}`}>
                  <polygon points={s.points} />
                </clipPath>
              ))}
            </defs>

            {SHARDS.map((s) => {
              const p = interpolate(
                frame - s.delay,
                [shatterStart, shatterEnd],
                [0, 1],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.in(Easing.cubic),
                }
              );
              const tx = s.dx * p;
              const ty = s.dy * p;
              const rot = s.rot * p;
              const sc = 1 + (s.scaleEnd - 1) * p;
              const op = interpolate(p, [0, 0.65, 1], [1, 0.92, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

              return (
                <g
                  key={s.id}
                  opacity={op}
                  transform={`translate(${(s.cx + tx).toFixed(1)}, ${(s.cy + ty).toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(3)}) translate(${(-s.cx).toFixed(1)}, ${(-s.cy).toFixed(1)})`}
                >
                  <g clipPath={`url(#vortexShard_${s.id})`}>
                    <image
                      href={staticFile("images/act4_00_anata_nanoka_point_hd.png")}
                      x="-240"
                      y="-135"
                      width="2400"
                      height="1350"
                      preserveAspectRatio="xMidYMid slice"
                    />
                  </g>
                  {/* Gleaming crystalline specular edge on each shattered glass shard */}
                  <polygon
                    points={s.points}
                    fill="none"
                    stroke={s.id % 3 === 0 ? "#FF3256" : "#FFFFFF"}
                    strokeWidth="2.4"
                    opacity={0.9 * (1 - p * 0.4)}
                  />
                </g>
              );
            })}
          </svg>
        </AbsoluteFill>
      )}

      {/* Blinding silver-to-azure liberation flash at Chorus 1 downbeat (lf 121) */}
      {vortexFlash > 0.005 && (
        <AbsoluteFill
          style={{
            opacity: vortexFlash,
            background:
              "radial-gradient(circle at 58% 48%, #FFFFFF 0%, #E8F3FF 45%, #FFE2EA 85%, #FFFFFF 100%)",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
