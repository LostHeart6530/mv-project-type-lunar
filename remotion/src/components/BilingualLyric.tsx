import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

export type LyricLayoutMode =
  | "vertical-right"
  | "vertical-left"
  | "horizontal-center"
  | "horizontal-right-bottom"
  | "horizontal-bottom-climax";

export interface BilingualLyricProps {
  ja: string;
  zh: string;
  startFrame: number;
  endFrame: number;
  mode: LyricLayoutMode;
  crimson?: boolean;
  glitchTailCount?: number;
  customStyle?: React.CSSProperties;
}

export const BilingualLyric: React.FC<BilingualLyricProps> = ({
  ja,
  zh,
  startFrame,
  endFrame,
  mode,
  crimson = false,
  glitchTailCount = 0,
  customStyle,
}) => {
  const frame = useCurrentFrame();

  if (frame < startFrame - 2 || frame > endFrame + 22) {
    return null;
  }

  const localFrame = frame - startFrame;
  const duration = Math.max(30, endFrame - startFrame);

  // Fade out smoothly at end of line
  const exitOpacity = interpolate(frame, [endFrame - 12, endFrame + 16], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  const chars = Array.from(ja);
  const perCharStep = Math.min(4.2, Math.max(1.8, (duration * 0.42) / Math.max(1, chars.length)));

  // Chinese subtitle enters gently right after first few Japanese characters
  const zhOpacity =
    interpolate(localFrame, [10, 32], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) * exitOpacity;

  const isVertical = mode === "vertical-right" || mode === "vertical-left";
  const lineGrow = interpolate(localFrame, [0, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Subtle chromatic glitch burst on the tail characters (e.g. だあれ)
  const tailStartIdx = glitchTailCount > 0 ? Math.max(0, chars.length - glitchTailCount) : chars.length;
  const tailAppearFrame = startFrame + Math.round(tailStartIdx * perCharStep);
  const glitchWindow =
    glitchTailCount > 0 &&
    ((frame >= tailAppearFrame + 4 && frame <= tailAppearFrame + 10) ||
      (mode === "horizontal-bottom-climax" && frame >= endFrame - 28 && frame % 7 < 2));

  const glitchShift = glitchWindow ? (frame % 2 === 0 ? 3.5 : -3.5) : 0;

  const jaGlow = crimson
    ? "0 0 22px rgba(232, 46, 78, 0.58), 0 2px 14px rgba(0, 0, 0, 0.92)"
    : "0 0 18px rgba(206, 202, 245, 0.36), 0 2px 14px rgba(0, 0, 0, 0.92)";

  const accentRuleColor = crimson
    ? "rgba(232, 58, 86, 0.72)"
    : "rgba(220, 218, 240, 0.48)";

  const renderJaChars = (fontSize: number, letterSpacing: string) => (
    <div
      style={{
        fontFamily: "var(--font-jp-serif)",
        fontSize,
        fontWeight: 500,
        letterSpacing,
        lineHeight: 1.35,
        color: "#F7F5FC",
        textShadow: jaGlow,
        writingMode: isVertical ? "vertical-rl" : "horizontal-tb",
        display: "inline-block",
        whiteSpace: "pre",
      }}
    >
      {chars.map((ch, idx) => {
        const chStart = idx * perCharStep;
        const p = interpolate(localFrame, [chStart, chStart + 16], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const isTail = idx >= tailStartIdx;
        const blurPx = (1 - p) * 7;
        const shiftPx = (1 - p) * 10;

        return (
          <span
            key={idx}
            style={{
              display: "inline-block",
              opacity: p * exitOpacity,
              filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
              transform: isVertical
                ? `translateY(${(-shiftPx).toFixed(1)}px)`
                : `translateY(${shiftPx.toFixed(1)}px) translateX(${isTail ? glitchShift : 0}px)`,
              color: isTail && (crimson || glitchWindow) ? "#FFD9DF" : "#F7F5FC",
              textShadow:
                isTail && glitchWindow
                  ? "-4px 0 rgba(255, 42, 85, 0.92), 4px 0 rgba(130, 210, 255, 0.85), 0 0 22px rgba(240, 42, 74, 0.75)"
                  : isTail && crimson
                  ? "0 0 24px rgba(236, 48, 82, 0.8), 0 2px 14px rgba(0, 0, 0, 0.95)"
                  : undefined,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );

  // Layout presets tuned to keep Reisen's face & moon completely unobstructed
  if (mode === "vertical-right") {
    return (
      <div
        style={{
          position: "absolute",
          top: 162,
          right: 158,
          display: "flex",
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 18,
          ...customStyle,
        }}
      >
        {/* Smaller Chinese translation tucked to the left of Japanese column */}
        <div
          style={{
            fontFamily: "var(--font-zh-serif)",
            fontSize: 21,
            fontWeight: 400,
            letterSpacing: "0.24em",
            color: crimson ? "rgba(244, 198, 208, 0.84)" : "rgba(210, 208, 232, 0.82)",
            textShadow: "0 2px 12px rgba(0, 0, 0, 0.95)",
            writingMode: "vertical-rl",
            opacity: zhOpacity,
            marginTop: 22,
          }}
        >
          {zh}
        </div>
        {/* Hairline vertical divider */}
        <div
          style={{
            width: 1,
            height: 290 * lineGrow,
            background: `linear-gradient(180deg, rgba(255,255,255,0), ${accentRuleColor}, rgba(255,255,255,0))`,
            opacity: exitOpacity,
            marginTop: 10,
          }}
        />
        {renderJaChars(46, "0.22em")}
      </div>
    );
  }

  if (mode === "vertical-left") {
    return (
      <div
        style={{
          position: "absolute",
          top: 188,
          left: 96,
          display: "flex",
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 16,
          ...customStyle,
        }}
      >
        {renderJaChars(44, "0.24em")}
        <div
          style={{
            width: 1,
            height: 230 * lineGrow,
            background: `linear-gradient(180deg, rgba(255,255,255,0), ${accentRuleColor}, rgba(255,255,255,0))`,
            opacity: exitOpacity,
            marginTop: 12,
          }}
        />
        <div
          style={{
            fontFamily: "var(--font-zh-serif)",
            fontSize: 20,
            fontWeight: 400,
            letterSpacing: "0.22em",
            color: crimson ? "rgba(246, 196, 206, 0.86)" : "rgba(212, 210, 234, 0.84)",
            textShadow: "0 2px 12px rgba(0, 0, 0, 0.95)",
            writingMode: "vertical-rl",
            opacity: zhOpacity,
            marginTop: 20,
          }}
        >
          {zh}
        </div>
      </div>
    );
  }

  if (mode === "horizontal-right-bottom") {
    return (
      <div
        style={{
          position: "absolute",
          right: 98,
          bottom: 132,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 10,
          padding: "16px 26px",
          background:
            "linear-gradient(90deg, rgba(7,6,14,0) 0%, rgba(10,6,16,0.52) 32%, rgba(10,6,16,0.72) 100%)",
          borderRight: `2px solid ${accentRuleColor}`,
          opacity: exitOpacity,
          ...customStyle,
        }}
      >
        {renderJaChars(42, "0.18em")}
        <div
          style={{
            fontFamily: "var(--font-zh-serif)",
            fontSize: 20,
            letterSpacing: "0.22em",
            color: "rgba(242, 204, 212, 0.86)",
            textShadow: "0 2px 10px rgba(0, 0, 0, 0.95)",
            opacity: zhOpacity,
          }}
        >
          {zh}
        </div>
      </div>
    );
  }

  if (mode === "horizontal-bottom-climax") {
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          padding: "46px 48px 100px",
          background:
            "linear-gradient(180deg, rgba(8,4,12,0) 0%, rgba(8,4,12,0.58) 38%, rgba(8,4,12,0.84) 100%)",
          opacity: exitOpacity,
          ...customStyle,
        }}
      >
        {renderJaChars(54, "0.32em")}
        <div
          style={{
            width: 340 * lineGrow,
            height: 1,
            background:
              "linear-gradient(90deg, rgba(255,255,255,0), rgba(235, 56, 86, 0.85), rgba(255,255,255,0))",
          }}
        />
        <div
          style={{
            fontFamily: "var(--font-zh-serif)",
            fontSize: 22,
            letterSpacing: "0.28em",
            color: "rgba(248, 208, 216, 0.9)",
            textShadow: "0 2px 12px rgba(0, 0, 0, 0.98)",
            opacity: zhOpacity,
          }}
        >
          {zh}
        </div>
      </div>
    );
  }

  // horizontal-center (Shot 1.3 transition over smoothly feathered atmospheric veil)
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: "50%",
        transform: "translateY(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        padding: "88px 64px",
        background:
          "linear-gradient(180deg, rgba(10, 5, 14, 0) 0%, rgba(10, 5, 14, 0.54) 36%, rgba(10, 5, 14, 0.56) 64%, rgba(10, 5, 14, 0) 100%)",
        opacity: exitOpacity,
        ...customStyle,
      }}
    >
      {renderJaChars(56, "0.34em")}
      <div
        style={{
          width: 280 * lineGrow,
          height: 1,
          background:
            "linear-gradient(90deg, rgba(255,255,255,0), rgba(232, 62, 90, 0.82), rgba(255,255,255,0))",
        }}
      />
      <div
        style={{
          fontFamily: "var(--font-zh-serif)",
          fontSize: 22,
          letterSpacing: "0.28em",
          color: "rgba(242, 206, 216, 0.88)",
          textShadow: "0 2px 12px rgba(0, 0, 0, 0.95)",
          opacity: zhOpacity,
        }}
      >
        {zh}
      </div>
    </div>
  );
};
