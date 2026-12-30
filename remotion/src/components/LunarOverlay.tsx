import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

interface LunarOverlayProps {
  crimsonMix: number;
  rmsLocal: number;
  midLocal: number;
  bass: number;
  moonCenterX?: number;
  moonCenterY?: number;
}

const formatTimecode = (frame: number, fps = 60): string => {
  const sec = frame / fps;
  const mins = Math.floor(sec / 60);
  const rem = sec - mins * 60;
  const whole = Math.floor(rem);
  const cs = Math.floor((rem - whole) * 100);
  return `${String(mins).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
};

export const LunarOverlay: React.FC<LunarOverlayProps> = ({
  crimsonMix,
  rmsLocal,
  midLocal,
  bass,
  moonCenterX = 1525,
  moonCenterY = 420,
}) => {
  const frame = useCurrentFrame();

  // Prologue title card (f0 - f138)
  const prologueOpacity =
    frame < 145
      ? interpolate(frame, [0, 26, 98, 138], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const ringProgress = interpolate(frame, [4, 78], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const titleTracking = interpolate(frame, [8, 110], [0.52, 0.36], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  // Persistent corner archival HUD (f108 - f1662)
  const hudOpacity = interpolate(frame, [108, 155, 1654, 1663], [0, 0.85, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Blood moon orbital reticle during Shot A2 (f850 - f1466)
  const moonHudOpacity = interpolate(
    frame,
    [850, 920, 1445, 1467],
    [0, 0.58, 0.68, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Subtle color shift from silver to crimson
  const accentColor = crimsonMix > 0.45 ? "#E8566B" : "#DDD9EE";
  const subColor = crimsonMix > 0.45 ? "rgba(240, 145, 160, 0.78)" : "rgba(210, 208, 228, 0.72)";

  // 4-phase lunar progress across Act 1
  const phaseProgress = interpolate(frame, [117, 1620], [0, 4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const ringCircumference = 2 * Math.PI * 195;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* PROLOGUE CENTER ORBITAL TITLE (00:00.00 - 00:02.30) */}
      {prologueOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            opacity: prologueOpacity,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <svg
            width="540"
            height="540"
            viewBox="-270 -270 540 540"
            style={{ position: "absolute", overflow: "visible" }}
          >
            {/* Outer delicate silver orbital circle */}
            <circle
              cx="0"
              cy="0"
              r="195"
              fill="none"
              stroke="rgba(222, 220, 240, 0.34)"
              strokeWidth="1"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringCircumference * (1 - ringProgress)}
              transform={`rotate(${-90 + frame * 0.14})`}
            />
            {/* Inner dashed astronomical track */}
            <circle
              cx="0"
              cy="0"
              r="164"
              fill="none"
              stroke="rgba(210, 208, 232, 0.18)"
              strokeWidth="0.9"
              strokeDasharray="4 10"
              transform={`rotate(${frame * -0.18})`}
            />
            {/* Delicate domed birdcage crown arch */}
            <path
              d="M -68,-88 C -68,-148 68,-148 68,-88"
              fill="none"
              stroke="rgba(232, 230, 248, 0.45)"
              strokeWidth="1.2"
              strokeDasharray="240"
              strokeDashoffset={240 * (1 - ringProgress)}
            />
            <line
              x1="0"
              y1="-152"
              x2="0"
              y2="-122"
              stroke="rgba(232, 230, 248, 0.45)"
              strokeWidth="1.1"
              opacity={ringProgress}
            />
            <circle
              cx="0"
              cy="-158"
              r="5.5"
              fill="none"
              stroke="rgba(232, 230, 248, 0.55)"
              strokeWidth="1.1"
              opacity={ringProgress}
            />
            {/* Subtle crimson lunar dot orbiting */}
            <circle
              cx={Math.cos((frame * 0.025) - 0.6) * 195}
              cy={Math.sin((frame * 0.025) - 0.6) * 195}
              r="3.2"
              fill="#D93B52"
              opacity={ringProgress * 0.9}
            />
          </svg>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              zIndex: 2,
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-en-editorial)",
                fontSize: 14,
                letterSpacing: "0.42em",
                color: "rgba(210, 208, 232, 0.72)",
                textTransform: "uppercase",
              }}
            >
              YONDER VOICE  /  瑶山百霊
            </div>
            <div
              style={{
                fontFamily: "var(--font-en-editorial)",
                fontSize: 64,
                fontWeight: 400,
                letterSpacing: `${titleTracking}em`,
                paddingLeft: `${titleTracking}em`,
                color: "#F3F2FA",
                textShadow: "0 0 28px rgba(205, 200, 245, 0.35)",
              }}
            >
              TYPE LUNAR
            </div>
            <div
              style={{
                width: 140 * ringProgress,
                height: 1,
                background:
                  "linear-gradient(90deg, rgba(255,255,255,0), rgba(226, 78, 102, 0.8), rgba(255,255,255,0))",
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-en-editorial)",
                fontSize: 14,
                letterSpacing: "0.34em",
                color: "rgba(218, 214, 238, 0.68)",
              }}
            >
              ACT I  —  CAGED LUNAR NURSERY
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* BLOOD MOON ASTRONOMICAL RING DURING SHOT A2 */}
      {moonHudOpacity > 0.01 && (
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: moonHudOpacity }}
        >
          {/* Tracked onto the red full moon in A2 */}
          <g transform={`translate(${moonCenterX.toFixed(1)}, ${moonCenterY.toFixed(1)})`}>
            {/* Subtle pulsing blood corona */}
            <circle
              cx="0"
              cy="0"
              r={156 + midLocal * 22 + bass * 18}
              fill="none"
              stroke="rgba(235, 62, 88, 0.28)"
              strokeWidth={1.2 + midLocal * 1.4}
            />
            <circle
              cx="0"
              cy="0"
              r="186"
              fill="none"
              stroke="rgba(248, 200, 210, 0.26)"
              strokeWidth="0.9"
              strokeDasharray="2 9"
              transform={`rotate(${frame * 0.12})`}
            />
            <circle
              cx="0"
              cy="0"
              r="214"
              fill="none"
              stroke="rgba(230, 74, 98, 0.22)"
              strokeWidth="0.8"
              strokeDasharray="65 18 12 18"
              transform={`rotate(${-frame * 0.08})`}
            />
            {/* Cardinal lunar tick marks */}
            {[0, 90, 180, 270].map((deg) => (
              <line
                key={deg}
                x1="192"
                y1="0"
                x2="208"
                y2="0"
                stroke="rgba(255, 224, 230, 0.42)"
                strokeWidth="1"
                transform={`rotate(${deg + frame * 0.05})`}
              />
            ))}
          </g>
        </svg>
      )}

      {/* PERSISTENT ARCHIVAL CORNER HUD */}
      {hudOpacity > 0.01 && (
        <>
          {/* Top-left: Four Lunar Phases + Archival Tag */}
          <div
            style={{
              position: "absolute",
              top: 100,
              left: 48,
              opacity: hudOpacity,
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <svg width="88" height="20" viewBox="0 0 88 20">
              {[0, 1, 2, 3].map((i) => {
                const active = phaseProgress >= i + 0.15;
                const cx = 10 + i * 22;
                const fill = active
                  ? crimsonMix > 0.45
                    ? "#E6465E"
                    : "#E8E6F7"
                  : "rgba(210,208,228,0.18)";
                return (
                  <g key={i}>
                    <circle
                      cx={cx}
                      cy={10}
                      r={6.2}
                      fill="none"
                      stroke="rgba(220,218,238,0.45)"
                      strokeWidth="0.9"
                    />
                    {i === 0 && (
                      <path
                        d={`M ${cx - 1},4 A 6,6 0 1,0 ${cx - 1},16 A 4,6 0 1,1 ${cx - 1},4 Z`}
                        fill={fill}
                      />
                    )}
                    {i === 1 && (
                      <path
                        d={`M ${cx},4 A 6,6 0 0,0 ${cx},16 Z`}
                        fill={fill}
                      />
                    )}
                    {i === 2 && (
                      <path
                        d={`M ${cx},4 A 6,6 0 1,0 ${cx},16 A 2.5,6 0 0,0 ${cx},4 Z`}
                        fill={fill}
                      />
                    )}
                    {i === 3 && <circle cx={cx} cy={10} r={5.4} fill={fill} />}
                  </g>
                );
              })}
            </svg>
            <div
              style={{
                width: 1,
                height: 14,
                backgroundColor: "rgba(220, 218, 238, 0.3)",
              }}
            />
            <div
              style={{
                fontFamily: "var(--font-en-editorial)",
                fontSize: 12,
                letterSpacing: "0.24em",
                color: subColor,
                textShadow: "0 1px 10px rgba(0, 0, 0, 0.96), 0 0 4px rgba(0, 0, 0, 0.9)",
              }}
            >
              01 / TYPE LUNAR — 籠の中の鳥
            </div>
          </div>

          {/* Bottom-left: Timecode + subtle live audio level rule */}
          <div
            style={{
              position: "absolute",
              bottom: 98,
              left: 48,
              opacity: hudOpacity * 0.85,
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
                color: subColor,
                textShadow: "0 1px 8px rgba(0, 0, 0, 0.96)",
              }}
            >
              {formatTimecode(frame)}
            </div>
            <div
              style={{
                width: 96,
                height: 2,
                backgroundColor: "rgba(255,255,255,0.12)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.min(100, Math.max(8, rmsLocal * 88 + bass * 26))}%`,
                  height: "100%",
                  backgroundColor: accentColor,
                }}
              />
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
