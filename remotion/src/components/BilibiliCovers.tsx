import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

const LunarPhasesEmblem: React.FC<{ accent?: string; scale?: number }> = ({
  accent = "#e83454",
  scale = 1,
}) => (
  <svg
    width={196 * scale}
    height={30 * scale}
    viewBox="0 0 196 30"
    style={{ display: "block" }}
  >
    <circle cx={22} cy={15} r={8.5} fill="none" stroke="rgba(240,238,252,0.72)" strokeWidth={1.3} />
    <path
      d="M 62 6.5 A 8.5 8.5 0 0 0 62 23.5 A 5.2 8.5 0 0 1 62 6.5 Z"
      fill="rgba(244,242,255,0.88)"
    />
    <circle cx={98} cy={15} r={9.5} fill={accent} />
    <path
      d="M 134 6.5 A 8.5 8.5 0 0 1 134 23.5 A 5.2 8.5 0 0 0 134 6.5 Z"
      fill="rgba(244,242,255,0.88)"
    />
    <circle cx={174} cy={15} r={8.5} fill="none" stroke="rgba(240,238,252,0.72)" strokeWidth={1.3} />
  </svg>
);

/**
 * COVER A: "Shattered Duality" — Noir-Crimson Silver Cage shattering diagonally
 * into Full-Color Blazing Flame V-Brows Reisen. Tells the entire MV arc in one frame!
 */
export const BilibiliCoverA: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060b", overflow: "hidden" }}>
      {/* RIGHT HALF: Mirrored Full-Color Blazing Flame V-Brows Reisen facing boldly forward */}
      <AbsoluteFill>
        <Img
          src={staticFile("images/v4_act6_04_unyielding_flame_vb_hd.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transformOrigin: "50% 50%",
            transform: "translate3d(200px, 65px, 0) scale(1.26) scaleX(-1)",
          }}
        />
      </AbsoluteFill>

      {/* LEFT HALF: Noir-Crimson Silver Birdcage clipped diagonally */}
      <AbsoluteFill
        style={{
          clipPath: "polygon(0 0, 50% 0, 34% 100%, 0 100%)",
        }}
      >
        <Img
          src={staticFile("images/v2_act1_01_silver_cage_hd.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transformOrigin: "50% 50%",
            transform: "translate3d(-210px, 0px, 0) scale(1.22)",
            filter: "contrast(1.1) brightness(0.92)",
          }}
        />
      </AbsoluteFill>

      {/* Dramatic diagonal shatter fracture line + crimson light slash + shards */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="slashGlow" x1="50%" y1="0%" x2="34%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#ff3458" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffe5c4" stopOpacity="0.9" />
          </linearGradient>
          <filter id="slashBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        {/* Soft crimson outer glow */}
        <line
          x1={960}
          y1={-20}
          x2={653}
          y2={1100}
          stroke="#ff2a4e"
          strokeWidth={24}
          opacity={0.55}
          filter="url(#slashBlur)"
        />
        {/* Crisp crystalline core crack */}
        <line x1={960} y1={-20} x2={653} y2={1100} stroke="url(#slashGlow)" strokeWidth={4.5} />
        {/* Secondary hairline fracture branches */}
        <line x1={870} y1={310} x2={1030} y2={230} stroke="rgba(255,245,250,0.78)" strokeWidth={1.8} />
        <line x1={795} y1={580} x2={600} y2={660} stroke="rgba(255,66,98,0.82)" strokeWidth={1.8} />
        <line x1={830} y1={450} x2={955} y2={520} stroke="rgba(255,235,210,0.7)" strokeWidth={1.4} />

        {/* Subtle geometric editorial corner ticks (safe inside 16:10) */}
        <g stroke="rgba(244,242,255,0.45)" strokeWidth={1.5} fill="none">
          <path d="M 86 116 L 86 76 L 126 76" />
          <path d="M 1834 116 L 1834 76 L 1794 76" />
        </g>
      </svg>

      {/* Bottom & left cinema readability gradient (leaves bottom-right clean for Bilibili 05:37 badge) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(6,7,14,0.14) 0%, rgba(6,7,14,0) 34%, rgba(6,7,14,0.28) 64%, rgba(5,5,12,0.88) 100%), linear-gradient(90deg, rgba(5,6,12,0.52) 0%, rgba(5,6,12,0.16) 42%, rgba(5,6,12,0) 68%)",
        }}
      />

      {/* HERO TITLE LOCKUP (Bottom-Left -> Center, bold & ultra-legible at small feed sizes!) */}
      <div
        style={{
          position: "absolute",
          left: 112,
          bottom: 92,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <LunarPhasesEmblem accent="#ff3458" scale={1.08} />
        <div
          style={{
            fontFamily: "'Garamond', 'Georgia', serif",
            fontSize: 132,
            fontWeight: 700,
            lineHeight: 0.96,
            letterSpacing: "0.14em",
            color: "#ffffff",
            textShadow:
              "0 8px 34px rgba(0, 0, 0, 0.92), 0 0 42px rgba(255, 48, 86, 0.42)",
          }}
        >
          TYPE LUNAR
        </div>
        <div
          style={{
            width: 680,
            height: 2,
            background:
              "linear-gradient(90deg, #ff3458 0%, rgba(255,226,184,0.85) 55%, rgba(255,255,255,0) 100%)",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            fontFamily: "var(--font-zh-serif)",
            fontSize: 30,
            fontWeight: 600,
            letterSpacing: "0.16em",
            color: "#f6f2fb",
            textShadow: "0 3px 16px rgba(0,0,0,0.98)",
          }}
        >
          <span>Yonder Voice / 瑶山百霊</span>
          <span style={{ color: "#ff4666" }}>·</span>
          <span style={{ color: "rgba(255, 224, 212, 0.95)" }}>狂気の瞳 ～ Invisible Full Moon</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * COVER B: "Crimson Eyes & Pointing Finger" — Maximum Bilibili high-contrast monochrome-crimson impact!
 */
export const BilibiliCoverB: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#06060b", overflow: "hidden" }}>
      <Img
        src={staticFile("images/act4_00_anata_nanoka_point_hd.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transformOrigin: "50% 50%",
          transform: "translate3d(130px, 16px, 0) scale(1.16)",
          filter: "contrast(1.08) brightness(0.98)",
        }}
      />

      {/* Strong editorial left scrim so big white-crimson typography pops effortlessly */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(5,4,10,0.90) 0%, rgba(5,4,10,0.68) 34%, rgba(5,4,10,0.16) 62%, rgba(5,4,10,0.06) 100%), linear-gradient(180deg, rgba(5,4,10,0.22) 0%, rgba(5,4,10,0) 40%, rgba(5,4,10,0.68) 100%)",
        }}
      />

      {/* Delicate crimson astronomical arc framing left edge */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle
          cx={1180}
          cy={500}
          r={480}
          fill="none"
          stroke="rgba(240, 44, 78, 0.34)"
          strokeWidth={1.6}
          strokeDasharray="24 14"
        />
        <line x1={112} y1={180} x2={112} y2={900} stroke="rgba(236, 42, 74, 0.85)" strokeWidth={3} />
      </svg>

      {/* Left vertical-editorial poster column (100% clear of right finger & bottom-right 05:37 badge) */}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 146,
          bottom: 112,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                padding: "8px 20px",
                backgroundColor: "#e42446",
                color: "#ffffff",
                fontFamily: "var(--font-zh-serif)",
                fontSize: 25,
                fontWeight: 700,
                letterSpacing: "0.24em",
                boxShadow: "0 6px 26px rgba(228, 36, 70, 0.55)",
              }}
            >
              東方同人MV
            </div>
            <span
              style={{
                fontFamily: "var(--font-en-mono)",
                fontSize: 20,
                letterSpacing: "0.2em",
                color: "rgba(244, 240, 252, 0.82)",
              }}
            >
              FULL MV · 60FPS
            </span>
          </div>

          <div
            style={{
              fontFamily: "var(--font-jp-serif)",
              fontSize: 34,
              letterSpacing: "0.26em",
              color: "rgba(255, 206, 216, 0.92)",
              textShadow: "0 2px 14px rgba(0,0,0,0.95)",
              marginTop: 6,
            }}
          >
            「かごめかごめ、籠の中の鳥」
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div
            style={{
              fontFamily: "'Garamond', 'Georgia', serif",
              fontSize: 138,
              fontWeight: 700,
              lineHeight: 0.92,
              letterSpacing: "0.1em",
              color: "#ffffff",
              textShadow: "0 10px 36px rgba(0,0,0,0.96), 0 0 38px rgba(235, 36, 70, 0.45)",
            }}
          >
            TYPE
            <br />
            <span style={{ color: "#ff3a5c" }}>LUNAR</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <LunarPhasesEmblem accent="#ff3458" scale={1.05} />
          <div
            style={{
              fontFamily: "var(--font-zh-serif)",
              fontSize: 28,
              fontWeight: 600,
              letterSpacing: "0.16em",
              color: "#f4f2fc",
              textShadow: "0 2px 12px rgba(0,0,0,0.96)",
            }}
          >
            Yonder Voice / 瑶山百霊
          </div>
          <div
            style={{
              fontFamily: "var(--font-jp-serif)",
              fontSize: 22,
              letterSpacing: "0.2em",
              color: "rgba(226, 222, 240, 0.82)",
            }}
          >
            原曲：狂気の瞳 ～ Invisible Full Moon
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * COVER C: "Dawn Liberation Smile" — Warm, luminous New Year's Eve healing theatrical key visual!
 */
export const BilibiliCoverC: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#141628", overflow: "hidden" }}>
      <Img
        src={staticFile("images/v2_act6_10_dawn_smile_closeup_hd.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transformOrigin: "50% 50%",
          transform: "translate3d(175px, 65px, 0) scale(1.42)",
          filter: "contrast(1.04) saturate(1.04)",
        }}
      />

      {/* Warm twilight-indigo to transparent left editorial veil (keeps golden sunrise luminous!) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(12,14,32,0.82) 0%, rgba(16,18,38,0.54) 36%, rgba(16,18,38,0.08) 64%, rgba(16,18,38,0) 100%), linear-gradient(180deg, rgba(12,14,32,0.22) 0%, rgba(12,14,32,0) 35%, rgba(12,14,32,0.62) 100%)",
        }}
      />

      {/* Thin golden-ivory theatrical frame lines */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <rect
          x={72}
          y={64}
          width={1776}
          height={952}
          fill="none"
          stroke="rgba(255, 242, 218, 0.34)"
          strokeWidth={1.5}
        />
      </svg>

      {/* Left luminous poster composition */}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 128,
          bottom: 112,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              padding: "8px 20px",
              backgroundColor: "rgba(232, 48, 82, 0.92)",
              color: "#fffaf6",
              fontFamily: "var(--font-zh-serif)",
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.24em",
              boxShadow: "0 6px 24px rgba(232, 48, 82, 0.42)",
            }}
          >
            東方同人MV
          </div>
          <div
            style={{
              fontFamily: "var(--font-en-mono)",
              fontSize: 20,
              letterSpacing: "0.22em",
              color: "rgba(255, 242, 218, 0.9)",
              textShadow: "0 2px 10px rgba(8,10,24,0.85)",
            }}
          >
            1080P · 60FPS
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontFamily: "var(--font-en-mono)",
              fontSize: 20,
              letterSpacing: "0.36em",
              color: "#ffd8a8",
              textShadow: "0 2px 14px rgba(8,10,24,0.92)",
            }}
          >
            — FAREWELL, MY CAGE —
          </div>
          <div
            style={{
              fontFamily: "'Garamond', 'Georgia', serif",
              fontSize: 136,
              fontWeight: 700,
              lineHeight: 0.94,
              letterSpacing: "0.12em",
              color: "#fffdf9",
              textShadow:
                "0 8px 36px rgba(10, 12, 30, 0.92), 0 0 42px rgba(255, 210, 150, 0.42)",
            }}
          >
            TYPE
            <br />
            LUNAR
          </div>
          <div
            style={{
              width: 440,
              height: 2,
              background:
                "linear-gradient(90deg, #ff4c6e 0%, #ffe2b0 65%, rgba(255,255,255,0) 100%)",
            }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <LunarPhasesEmblem accent="#ff4666" scale={1.05} />
          <div
            style={{
              fontFamily: "var(--font-zh-serif)",
              fontSize: 29,
              fontWeight: 600,
              letterSpacing: "0.18em",
              color: "#fffaf6",
              textShadow: "0 2px 14px rgba(8, 10, 24, 0.95)",
            }}
          >
            Yonder Voice / 瑶山百霊
          </div>
          <div
            style={{
              fontFamily: "var(--font-jp-serif)",
              fontSize: 22,
              letterSpacing: "0.18em",
              color: "rgba(255, 238, 224, 0.88)",
              textShadow: "0 2px 12px rgba(8, 10, 24, 0.95)",
            }}
          >
            鈴仙・優曇華院・イナバ · 狂気の瞳
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

interface Act3CoverLayoutProps {
  aspect: "16:9" | "4:3";
}

const Act3BreakingCageCover: React.FC<Act3CoverLayoutProps> = ({ aspect }) => {
  const is43 = aspect === "4:3";
  const W = is43 ? 1440 : 1920;
  const H = 1080;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070914", overflow: "hidden" }}>
      {/* Bespoke twilight-crimson graded act3_03 — tight cinematic bust/face focus on the right half */}
      <Img
        src={staticFile("images/cover_act3_03_cinema_hd.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "50% 50%",
          transformOrigin: "50% 50%",
          transform: is43
            ? "translate3d(156px, 56px, 0) scale(1.62)"
            : "translate3d(182px, 54px, 0) scale(1.62)",
          filter: "contrast(1.05)",
        }}
      />

      {/* Deep midnight-indigo left editorial veil (clears completely before Reisen's face) + soft cinema vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: is43
            ? "linear-gradient(90deg, rgba(6,9,24,0.90) 0%, rgba(7,11,28,0.72) 34%, rgba(8,12,28,0.16) 54%, rgba(8,12,28,0) 68%), linear-gradient(180deg, rgba(6,8,20,0.26) 0%, rgba(6,8,20,0) 30%, rgba(6,8,20,0.56) 100%)"
            : "linear-gradient(90deg, rgba(6,9,24,0.88) 0%, rgba(7,11,28,0.66) 30%, rgba(8,12,28,0.12) 48%, rgba(8,12,28,0) 62%), linear-gradient(180deg, rgba(6,8,20,0.22) 0%, rgba(6,8,20,0) 30%, rgba(6,8,20,0.52) 100%)",
        }}
      />

      {/* Delicate crimson astronomical arc haloing Reisen's face + editorial vertical hairline */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <circle
          cx={is43 ? 970 : 1235}
          cy={485}
          r={is43 ? 385 : 420}
          fill="none"
          stroke="rgba(255, 72, 108, 0.30)"
          strokeWidth={1.6}
          strokeDasharray="22 14"
        />
        <line
          x1={is43 ? 78 : 108}
          y1={142}
          x2={is43 ? 78 : 108}
          y2={944}
          stroke="rgba(244, 52, 86, 0.90)"
          strokeWidth={3}
        />
      </svg>

      {/* Cover B Vertical-Editorial Typography Column (100% unobstructed on left sky) */}
      <div
        style={{
          position: "absolute",
          top: is43 ? 128 : 124,
          left: is43 ? 108 : 142,
          bottom: is43 ? 116 : 112,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                padding: is43 ? "7px 18px" : "8px 20px",
                backgroundColor: "rgba(232, 38, 72, 0.94)",
                color: "#ffffff",
                fontFamily: "var(--font-zh-serif)",
                fontSize: is43 ? 23 : 25,
                fontWeight: 700,
                letterSpacing: "0.24em",
                boxShadow: "0 6px 26px rgba(232, 38, 72, 0.52)",
              }}
            >
              東方同人MV
            </div>
            <span
              style={{
                fontFamily: "var(--font-en-mono)",
                fontSize: is43 ? 18 : 20,
                letterSpacing: "0.18em",
                color: "rgba(242, 240, 255, 0.88)",
                textShadow: "0 2px 10px rgba(4,6,18,0.92)",
              }}
            >
              1080P · 60FPS
            </span>
          </div>

          <div
            style={{
              fontFamily: "var(--font-jp-serif)",
              fontSize: is43 ? 28 : 33,
              letterSpacing: "0.22em",
              color: "rgba(255, 222, 228, 0.94)",
              textShadow: "0 2px 16px rgba(4,6,18,0.96)",
              marginTop: 4,
            }}
          >
            「かごめかごめ、籠の中の鳥」
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div
            style={{
              fontFamily: "'Garamond', 'Georgia', serif",
              fontSize: is43 ? 124 : 142,
              fontWeight: 700,
              lineHeight: 0.92,
              letterSpacing: "0.1em",
              color: "#ffffff",
              textShadow:
                "0 10px 36px rgba(4, 6, 18, 0.96), 0 0 40px rgba(242, 48, 86, 0.44)",
            }}
          >
            TYPE
            <br />
            <span style={{ color: "#ff4468" }}>LUNAR</span>
          </div>
          <div
            style={{
              fontFamily: "var(--font-en-mono)",
              fontSize: is43 ? 17 : 19,
              letterSpacing: "0.34em",
              color: "rgba(255, 228, 198, 0.92)",
              textShadow: "0 2px 12px rgba(4,6,18,0.96)",
              marginTop: 8,
            }}
          >
            — FAREWELL, MY CAGE —
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <LunarPhasesEmblem accent="#ff3c60" scale={is43 ? 0.98 : 1.06} />
          <div
            style={{
              fontFamily: "var(--font-zh-serif)",
              fontSize: is43 ? 26 : 29,
              fontWeight: 600,
              letterSpacing: "0.16em",
              color: "#f8f6ff",
              textShadow: "0 2px 14px rgba(4,6,18,0.98)",
            }}
          >
            Yonder Voice / 瑶山百霊
          </div>
          <div
            style={{
              fontFamily: "var(--font-jp-serif)",
              fontSize: is43 ? 20 : 22,
              letterSpacing: "0.18em",
              color: "rgba(232, 230, 248, 0.88)",
              textShadow: "0 2px 12px rgba(4,6,18,0.98)",
            }}
          >
            原曲：狂気の瞳 ～ Invisible Full Moon
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const BilibiliCoverB16x9: React.FC = () => <Act3BreakingCageCover aspect="16:9" />;
export const BilibiliCoverB4x3: React.FC = () => <Act3BreakingCageCover aspect="4:3" />;

