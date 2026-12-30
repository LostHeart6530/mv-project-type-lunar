"""Batch color-grading & Remotion asset staging script for Act 5."""

import shutil
import sys
from pathlib import Path
from PIL import Image
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from grade_lunar_crimson import grade_monochrome_crimson
from grade_cinema_color import grade_cinema_color

ROOT = Path(r"c:\Users\65132\Documents\chat\type-lunar-mv")
SRC_DIR = ROOT / "assets" / "images" / "act5"
GRADED_DIR = ROOT / "assets" / "images" / "act5_graded"
PREVIEW_DIR = ROOT / "assets" / "images" / "previews" / "act5_graded"
PUBLIC_IMG_DIR = ROOT / "remotion" / "public" / "images"

# (stem, mode, kwargs)
GRADE_PLAN = [
    ("act5_01_archive_prism_interlude", "noir", dict(other_sat_keep=0.10, red_sat_boost=1.18, contrast_strength=0.26, black_crush=0.03)),
    ("act5_02_abyss_cliff_wide", "noir", dict(other_sat_keep=0.22, red_sat_boost=1.15, contrast_strength=0.22, black_crush=0.03)),
    ("act5_03_regret_hand_macro", "noir", dict(other_sat_keep=0.18, red_sat_boost=1.18, contrast_strength=0.22, black_crush=0.025)),
    ("act5_04_present_battle_rise", "cinema", dict(chroma_scale=0.82, red_keep=1.04, contrast_strength=0.18)),
    ("act5_05_reach_hand_warm", "cinema", dict(chroma_scale=0.80, red_keep=1.00, contrast_strength=0.14)),
    ("act5_06_soar_clouds_wide", "cinema", dict(chroma_scale=0.82, red_keep=1.02, contrast_strength=0.16)),
    ("act5_07_flowers_bloom_closeup", "cinema", dict(chroma_scale=0.88, red_keep=1.05, contrast_strength=0.15)),
    ("act5_08_frozen_rain_dash", "cinema", dict(chroma_scale=0.84, red_keep=1.06, contrast_strength=0.18)),
    ("act5_09_sweep_sorrow_wings", "cinema", dict(chroma_scale=0.84, red_keep=1.04, contrast_strength=0.17)),
    ("act5_10_acid_lunatic_profile", "noir", dict(other_sat_keep=0.04, red_sat_boost=1.24, contrast_strength=0.30, black_crush=0.04)),
    ("act5_11_zero_gravity_prism", "noir", dict(other_sat_keep=0.18, red_sat_boost=1.18, contrast_strength=0.24, black_crush=0.03)),
    ("act5_12_crimson_moon_oath", "cinema", dict(chroma_scale=0.84, red_keep=1.06, contrast_strength=0.18)),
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

    print(f"\nFinished grading {done}/{len(GRADE_PLAN)} Act 5 artworks.")


if __name__ == "__main__":
    main()
