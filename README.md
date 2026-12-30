# Type Lunar — Touhou Doujin MV (`Remotion` × `MOSS-Image`)

**English** | [简体中文](./README.zh-CN.md)

A full **5m37s (`1920×1080 @ 60fps`, `20,246 frames`)** kinetic-typography, audio-reactive, 2.5D motion-graphics Touhou doujin MV for **Yonder Voice, 瑶山百霊 — _Type Lunar_** (Music & Arrangement: **KD**, Original Theme: _狂気の瞳 ～ Invisible Full Moon_ by **ZUN**), starring **Reisen Udongein Inaba**.

Built end-to-end with **React + TypeScript + Remotion 4**, **60fps FFT audio-envelope analysis**, **local ComfyUI + MOSS-Image (`2560×1440` supersampled artwork)**, and custom Python perceptual color-grading & matting pipelines.

> **Repository Hygiene**: Per `.gitignore`, generated artwork PNGs/WebPs, MOSS prompt-metadata JSONs, copyrighted source audio (`*.mp3`), and rendered video outputs (`out/`, `*.mp4`) are excluded from version control. All Remotion compositions, 60fps audio-envelope JSONs, camera math engines, color-grading pipelines, matting scripts, and prompt-generation batches are included for full reproducibility.

---

## Visual & Engineering Highlights

- **Exact 150.0 BPM Beat-Locked Choreography (`24.0 frames/beat`)**: Every flash, kick recoil, radial spectrum bar, TB-303 waveform, glitch slice, and scene splice is synchronized to precomputed 60fps FFT envelopes (`RMS / bass / mid / high / onset`) in `remotion/src/data/`.
- **Two-Stage Emotional Color Arc ("Breaking the Cage")**:
  - **Acts 1–3 (`00:00 – 01:56`)**: Stark perceptual **Noir-Crimson** selective desaturation (`grade_lunar_crimson.py`) inside widescreen cinema letterboxing — silver moonlight, obsidian shadows, and crimson accents symbolizing the caged bird.
  - **Act 4 (`01:58.42`) Unlock**: A true 2.5D **Hitchcock Vertigo dolly-zoom** (`HitchcockVortexTransition.tsx` + 1600×900 color-guided foreground matting & background inpainting in `build_hitchcock_layers.py`) shatters into a 16-shard Voronoi glass vortex, blasting the letterbox wide open into full-screen **Filmic Color** (`grade_cinema_color.py`).
- **Analytically Edge-Safe Camera Rig (`remotion/src/utils/cameraMotion.ts`)**:
  - `buildSafeTransform`: Centers mirroring (`scaleX(-1)`), pan, and Dutch roll on `50% 50%` with exact trigonometric minimum-scale clamping (`computeMinSafeScale`) — guaranteeing **zero exposed canvas borders** across rapid Acid 303 & Stutter montages.
  - `computeSoaringCamera`: Five aerodynamic cloud-weaving flight presets (`soar-arc-right`, `soar-arc-left`, `dive-rush`, `float-drift`, `hero-climb`) with musical-bar S-curves and entry swoops.
  - `computeMacroFaceCamera`: Pinpoint eye-locked extreme close-up framing from `2560×1440` supersampled source art for emotional climax cuts (`Act 4 D2`, `Act 5 E5`, `Act 6 F4` & `F10`).
- **Zero-Waste Asset Recycling**: Earlier v1/v2 artworks replaced during polish iterations are preserved locally and woven into Act 5's Acid 303 / Stutter rapid-cut pools and Act 6's receding memory echoes.
- **Fast 30fps Preview Wrapper (`TypeLunarPreview30`)**: Per-act `<Freeze>` routing renders a full-length `720p @ 30fps` audio-synced preview in ~10 minutes without modifying any 60fps Act timeline logic.

---

## 6-Act Structure

| Act | Timecode | Global Frames | Visual Theme & Motion Highlights |
|---|---|---:|---|
| **Act 1** | `00:00.00 – 00:27.70` | `0 – 1662` | _The Cage_: Noir-Crimson lullaby, lunar astrolabe, lunatic ripples, crimson eyes macro drop |
| **Act 2** | `00:27.70 – 01:19.85` | `1662 – 4791` | _Verse 1 Pulse_: 150 BPM radial spectrum credits (`狂気の瞳 ～ Invisible Full Moon`), low-pass filter letterbox slit, blood-moon singing |
| **Act 3** | `01:19.85 – 01:56.40` | `4791 – 6984` | _Kagome Build-Up_: Rotating cage mandala, obsidian mirror-lake crimson phantom, obsidian pre-chorus breath |
| **Act 4** | `01:56.40 – 02:24.10` | `6984 – 8646` | _Chorus 1 Unlock_: 2.5D Hitchcock Vertigo + 16-shard glass vortex shattering into blizzard, deep ocean, macro gaze & dawn sky flight |
| **Act 5** | `02:24.10 – 04:07.00` | `8646 – 14820` | _Mid-Section & Acid 303_: Archive eyelid-blink cut, tearful close-up, dawn prism burst, Chorus 2 soaring camera, RGB glitch tear, TB-303 oscilloscope & stutter fade |
| **Act 6** | `04:07.00 – 05:37.43` | `14820 – 20246` | _Finale & Epilogue_: Blood-moon Finger Gun `BANG`, 4-stage Double Chorus (blazing macro → dark-night starlight → golden winged cloud-sea → final sunrise smile macro), memory echoes, open empty birdcage & `— FAREWELL, MY CAGE —` |

---

## Project Architecture

```text
type-lunar-mv/
├── PLAN.md                       # 6-act directorial plan & iteration notes
├── README.md                     # English documentation
├── README.zh-CN.md               # Simplified Chinese documentation
├── scripts/
│   ├── analyze_audio.py          # 60fps FFT envelope extraction (RMS/bass/mid/high/onset)
│   ├── generate_mv_art.py        # Local ComfyUI MOSS-Image 2560x1440 supersampled generator
│   ├── mv_workflow_api.json      # Project-local ComfyUI API workflow template
│   ├── batch_gen_act5.py         # Act 5 batch prompt definitions
│   ├── batch_gen_act6.py         # Act 6 batch prompt definitions
│   ├── batch_gen_v2_polish.py    # v2 polish redraw batch (13 close-ups & fixes)
│   ├── batch_gen_v3_fixes.py     # v3 final precision redraws (1:41, 2:45, 4:22)
│   ├── batch_gen_v4_expressions.py # v4 Act 6 expression polish (4:08 smile, 4:11 bubbles, 4:15 v-brows)
│   ├── grade_lunar_crimson.py    # Perceptual Noir-Crimson selective desaturation grader
│   ├── grade_cinema_color.py     # Filmic low-chroma crimson-preserving color grader
│   ├── grade_act5.py / grade_act6.py / grade_v2_polish.py / grade_v3_fixes.py / grade_v4_expressions.py
│   └── build_hitchcock_layers.py # Act 4 color-guided matting & sky background inpainting
└── remotion/
    ├── package.json
    ├── remotion.config.ts
    └── src/
        ├── Root.tsx              # Registers Act1Preview..Act6Preview, TypeLunarFull & TypeLunarPreview30
        ├── TypeLunarFull.tsx     # Seamless 6-act master (20,246f @ 60fps) + 30fps preview wrapper
        ├── acts/                 # Act1Intro .. Act6Finale
        ├── components/           # BilingualLyric, KineticPulseOverlay, HitchcockVortexTransition,
        │                         # AcidOscilloscope, LunarOverlay, ParticleCanvas, LetterboxFrame
        ├── utils/
        │   └── cameraMotion.ts   # Edge-safe transforms, soaring sky rig & eye-locked macro face camera
        └── data/                 # Precomputed 60fps audio analysis JSONs (full + per-act)
```

---

## Quick Start

1. Place your local copy of `type_lunar.mp3` in `assets/audio/type_lunar.mp3` and `remotion/public/audio/type_lunar.mp3`.
2. Generate & color-grade the local artwork assets into `remotion/public/images/` via `scripts/` (requires local ComfyUI with the MOSS-Image workflow).
3. Install dependencies and preview or render:

```bash
cd remotion
npm install

# Interactive Remotion Studio preview
npm run studio

# Type-check all TypeScript compositions
npm run typecheck

# Fast 720p @ 30fps full-MV preview (~10 min)
npm run render:preview

# Final 1080p @ 60fps CRF 17 theatrical master
npm run render:full
```

---

## Credits

- **Track**: _Type Lunar_ — **Yonder Voice** (Vocal: **瑶山百霊**, Music & Arrangement: **KD**)
- **Original Theme**: _狂気の瞳 ～ Invisible Full Moon_ (**ZUN / Team Shanghai Alice**, _東方永夜抄 ～ Imperishable Night_)
- **Character**: Reisen Udongein Inaba (鈴仙・優曇華院・イナバ)
- **Direction, Motion Code & Artwork Workflow**: Crafted collaboratively with **Hoshino Rutsuki (星野 流月)**
