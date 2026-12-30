import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

interface LetterboxFrameProps {
  barHeight?: number;
  crimsonMix?: number;
  kickPulse?: number;
}

export const LetterboxFrame: React.FC<LetterboxFrameProps> = ({
  barHeight = 82,
  crimsonMix = 0,
  kickPulse = 0,
}) => {
  const frame = useCurrentFrame();

  // Subtle curtain settle in first second + slight tight pulse on kick
  const introOffset = interpolate(frame, [0, 55], [22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const currentBar = barHeight + introOffset + kickPulse * 8;

  // Interpolate hairline border tint from cool silver to crimson
  const r = Math.round(216 + (212 - 216) * crimsonMix);
  const g = Math.round(214 + (54 - 214) * crimsonMix);
  const b = Math.round(234 + (74 - 234) * crimsonMix);
  const lineColor = `rgba(${r}, ${g}, ${b}, ${0.18 + crimsonMix * 0.16})`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Soft cinematic vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 48%, rgba(6,7,14,0.48) 84%, rgba(4,5,10,0.82) 100%)",
        }}
      />

      {/* Top cinematic bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: currentBar,
          backgroundColor: "#040509",
          borderBottom: `1px solid ${lineColor}`,
        }}
      />

      {/* Bottom cinematic bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: currentBar,
          backgroundColor: "#040509",
          borderTop: `1px solid ${lineColor}`,
        }}
      />
    </AbsoluteFill>
  );
};
