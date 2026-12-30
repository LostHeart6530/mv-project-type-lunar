"""Batch color-grading & Remotion asset staging script for Act 6 Finale."""

import shutil
import sys
from pathlib import Path
from PIL import Image
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from grade_lunar_crimson import grade_monochrome_crimson
from grade_cinema_color import grade_cinema_color

ROOT = Path(r"c:\Users\65132\Documents\chat\type-lunar-mv")
SRC_DIR = ROOT / "assets" / "images" / "act6"
GRADED_DIR = ROOT / "assets" / "images" / "act6_graded"
PREVIEW_DIR = ROOT / "assets" / "images" / "previews" / "act6_graded"
PUBLIC_IMG_DIR = ROOT / "remotion" / "public" / "images"

# Progressive emotional palette across the Finale:
# F1-F2: high-contrast dramatic crimson/cold-winter -> F3-F4: luminous oceanic/fiery ->
# F5-F6: celestial rose-gold -> F7-F10: radiant sunlit paradise -> F11: poetic silver-dawn epilogue!
GRADE_PLAN = [
    ("act6_01_finger_gun_bang", "cinema", dict(chroma_scale=0.84, red_keep=1.08, contrast_strength=0.19)),
    ("act6_02_cold_wind_blizzard", "cinema", dict(chroma_scale=0.72, red_keep=1.10, contrast_strength=0.18)),
    ("act6_03_sinking_solitude_abyss", "cinema", dict(chroma_scale=0.82, red_keep=1.04, contrast_strength=0.17)),
    ("act6_04_unyielding_flame_rise", "cinema", dict(chroma_scale=0.85, red_keep=1.06, contrast_strength=0.18)),
    ("act6_05_eternal_love_starlight", "cinema", dict(chroma_scale=0.84, red_keep=1.02, contrast_strength=0.15)),
    ("act6_06_singing_heaven_closeup", "cinema", dict(chroma_scale=0.85, red_keep=1.04, contrast_strength=0.15)),
    ("act6_07_golden_clouds_embrace", "cinema", dict(chroma_scale=0.86, red_keep=1.02, contrast_strength=0.14)),
    ("act6_08_paradise_flowers_cosmos", "cinema", dict(chroma_scale=0.90, red_keep=1.06, contrast_strength=0.14)),
    ("act6_09_rainbow_rain_breakthrough", "cinema", dict(chroma_scale=0.88, red_keep=1.04, contrast_strength=0.16)),
    ("act6_10_final_liberation_wings", "cinema", dict(chroma_scale=0.86, red_keep=1.02, contrast_strength=0.15)),
    # Epilogue cage: gentle silver-dawn low-chroma with vivid single crimson-tipped feather & spider lily!
    ("act6_11_empty_open_cage_dawn", "noir", dict(other_sat_keep=0.28, red_sat_boost=1.18, contrast_strength=0.20, black_crush=0.025)),
]


def main():
    GRADED_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_IMG_DIR.mkdir(parents=True, exist_ok=True)

    done = 0
    for stem, mode, kwargs in GRADE_PLAN:
        src = SRC_DIR / f"{stem}.png"
        if not src.exists():
            print(f"[MISSING] {src}")
            continue
        im = Image.open(src).convert("RGB")
        arr = np.array(im)
        if mode == "noir":
            out_arr = grade_monochrome_crimson(arr, **kwargs)
        else:
            out_arr = grade_cinema_color(arr, **kwargs)

        out_im = Image.fromarray(out_arr)
        dst_name = f"{stem}_hd.png"
        dst = GRADED_DIR / dst_name
        out_im.save(dst, "PNG", compress_level=3)
        shutil.copy2(dst, PUBLIC_IMG_DIR / dst_name)

        prev = out_im.copy()
        prev.thumbnail((1024, 1024))
        prev_path = PREVIEW_DIR / f"{stem}_graded.webp"
        prev.save(prev_path, "WEBP", quality=84)
        done += 1
        print(f"[{done:02d}] {mode.upper():6s} -> {dst_name} | preview: {prev_path.name}")

    # Build 4x3 contact sheet
    imgs = sorted(PREVIEW_DIR.glob("*_graded.webp"))
    if imgs:
        W, H = 480, 270
        sheet = Image.new("RGB", (W * 3, H * 4), (8, 9, 14))
        for i, fp in enumerate(imgs[:12]):
            im = Image.open(fp).resize((W, H), Image.Resampling.LANCZOS)
            sheet.paste(im, ((i % 3) * W, (i // 3) * H))
        out = PREVIEW_DIR / "act6_contact_sheet.webp"
        sheet.save(out, "WEBP", quality=85)
        print("Saved contact sheet:", out, sheet.size)

    print(f"\nFinished grading {done}/{len(GRADE_PLAN)} Act 6 artworks.")


if __name__ == "__main__":
    main()
