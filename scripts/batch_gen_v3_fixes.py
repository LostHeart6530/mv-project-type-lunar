"""Batch generator for Type Lunar MV - v3 Precision Redraws (3 artworks @ 2560x1440).

Targets:
  01. v3_act3_02_mirror_phantom   (01:41 Act 3 C2 — clean atmospheric mirror-lake phantom, Noir-Crimson)
  02. v3_act5_03_regret_tears     (02:45 Act 5 E3 — pure emotional tearful macro portrait, NO awkward hands, Noir-Crimson)
  03. v3_act6_05_dark_night_love  (04:22 Act 6 F5 — darker low-key medium shot crossing endless darkness toward starlight)
"""

import argparse
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate_mv_art import COMFY_URL, ROOT, generate

SAVE_DIR = ROOT / "assets" / "images" / "v3_fixes"

REISEN_BASE = (
    "Reisen Udongein Inaba from Touhou Project, a slender teenage girl with waist-length "
    "straight pale lavender-purple hair, long upright pale-lavender rabbit ears, fair skin, "
    "and luminous crimson-red eyes"
)

LUNAR_DRESS = (
    "wearing a lunar ballerina dress with an ivory pleated high-collar chiffon blouse, "
    "a long fluttering crimson satin neck ribbon, a deep midnight-navy velvet corset bodice "
    "with delicate silver crescent embroidery, an airy layered sheer ivory and midnight-navy "
    "tulle skirt, white stockings, and black buckled shoes"
)

COLLAR_OUTFIT = (
    "wearing an ivory pleated high-collar chiffon blouse, a long flowing crimson satin neck ribbon, "
    "and a deep midnight-navy velvet bodice trimmed with fine silver crescent embroidery"
)

ARTWORKS = [
    # 01. 01:41 Act 3 C2: "ゆらり揺らめく姿が / 近づくほどに歪んでゆく"
    (
        "v3_act3_02_mirror_phantom",
        303022,
        (
            f"Haunting atmospheric wide nocturnal shot across a vast still obsidian mirror-lake veiled in "
            f"cold silver mist under a dim moonlit sky, framed in the distance by towering silhouettes of "
            f"giant arched silver-black birdcage pillars fading into fog. Standing poised on the left-center "
            f"of the shallow dark water, {REISEN_BASE}, {LUNAR_DRESS}, with soft luminous pale silver-white "
            f"feathered wings resting gracefully behind her shoulders, her arms relaxed naturally at her sides "
            f"as she gazes quietly down toward the right. Across the glossy black water surface on the right, "
            f"a surreal wavering crimson-glowing reflection of her silhouette shimmers and distorts in concentric "
            f"ripples. Cold monochrome-silver moonlight, floating white and crimson-tipped feathers, stark poetic "
            f"negative space on the right for vertical typography."
        ),
    ),
    # 02. 02:45 Act 5 E3: "逃げ込んで隠れたことを / 悔やんでいたよ" — pure tearful close-up, NO hands!
    (
        "v3_act5_03_regret_tears",
        305033,
        (
            f"Intimate 85mm close-up portrait of the face and collar of {REISEN_BASE}, {COLLAR_OUTFIT}, "
            f"no hands in frame. Head tilted gently downward in quiet sorrow, windblown lavender bangs "
            f"partially veiling her left eye. Her luminous crimson eyes glisten with unshed grief, clear "
            f"silver tears trembling on her lower lashes and rolling down her pale cheek. Blurred dark "
            f"midnight background, a soft out-of-focus white feather in the lower corner, cool silver moonlight."
        ),
    ),
    # 03. 04:22 Act 6 F5: "暗闇を乗り越えて / 永遠の愛を求める" — darker low-key medium shot, wingless!
    (
        "v3_act6_05_dark_night_love",
        306055,
        (
            f"Moody low-key medium shot (waist-up, wide negative space) inside a deep obsidian-indigo night "
            f"sky filled with dark storm clouds and heavy midnight shadows. {REISEN_BASE}, {COLLAR_OUTFIT}, "
            f"gliding courageously forward through darkness, pale lavender hair and crimson ribbon streaming "
            f"in the night wind. Ahead of her, a narrow radiant fissure of starry rose-gold and silver light "
            f"splits the dark clouds, casting sharp warm rim light on her cheek and determined tender crimson eyes."
        ),
    ),
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--start", type=int, default=0)
    ap.add_argument("--end", type=int, default=len(ARTWORKS))
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    urllib.request.urlopen(f"{COMFY_URL}/system_stats", timeout=2.0).read()

    SAVE_DIR.mkdir(parents=True, exist_ok=True)
    subset = ARTWORKS[args.start : args.end]
    print(f"=== v3 Precision Redraw Batch: [{args.start}:{args.end}] ({len(subset)} images) ===", flush=True)

    for idx, (name, seed, prompt) in enumerate(subset, start=args.start):
        out_png = SAVE_DIR / f"{name}.png"
        if out_png.exists() and not args.force:
            print(f"[{idx+1}/{len(ARTWORKS)}] SKIP existing: {name}.png", flush=True)
            continue
        print(f"\n[{idx+1}/{len(ARTWORKS)}] Generating {name} (seed={seed}) ...", flush=True)
        try:
            generate(
                prompt=prompt,
                save_dir=SAVE_DIR,
                filename=name,
                width=2560,
                height=1440,
                seed=seed,
            )
        except RuntimeError as e:
            if "not enough host memory" in str(e):
                print(f"  -> Host RAM tight at 2560x1440, retrying cleanly at 2304x1296 ...", flush=True)
                generate(
                    prompt=prompt,
                    save_dir=SAVE_DIR,
                    filename=name,
                    width=2304,
                    height=1296,
                    seed=seed,
                )
            else:
                raise
    print("\n=== v3 Precision Redraw Batch Complete ===", flush=True)


if __name__ == "__main__":
    main()
