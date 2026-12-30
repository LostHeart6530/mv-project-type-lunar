"""Color-grade & stage all v5 New-LoRA artworks + user's hand-picked act5_03 into remotion/public/images/.

Strictly leaves untouched:
  - act4_00_anata_nanoka_point_hd.png, act4_00_fg_reisen.png, act4_00_bg_sky.png
  - act6_11_empty_open_cage_dawn_hd.png
  - act5_10_acid_lunatic_profile_hd.png
  - act2_03_crimson_moon_singing_hd.png
"""

import shutil
import sys
from pathlib import Path
import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from grade_lunar_crimson import grade_monochrome_crimson
from grade_cinema_color import grade_cinema_color

ROOT = Path(r"c:\Users\65132\Documents\chat\type-lunar-mv")
SRC_DIR = ROOT / "assets" / "images" / "v5_new_lora"
PUBLIC_IMG_DIR = ROOT / "remotion" / "public" / "images"

PROTECTED_FILES = {
    "act4_00_anata_nanoka_point_hd.png",
    "act4_00_bg_sky.png",
    "act4_00_fg_reisen.png",
    "act6_11_empty_open_cage_dawn_hd.png",
    "act5_10_acid_lunatic_profile_hd.png",
    "act2_03_crimson_moon_singing_hd.png",
}

# Exact per-stem grading recipe matching the original v1-v4 master look
RECIPES: dict[str, tuple[str, dict]] = {
    # Act 1 (Noir-Crimson)
    "v2_act1_01_silver_cage": ("noir", dict(other_sat_keep=0.14, red_sat_boost=1.22, contrast_strength=0.22, black_crush=0.03)),
    "act1_02_crimson_moon_corridor": ("noir", dict(other_sat_keep=0.14, red_sat_boost=1.22, contrast_strength=0.22, black_crush=0.03)),
    "act1_03_crimson_eyes_macro": ("noir", dict(other_sat_keep=0.14, red_sat_boost=1.24, contrast_strength=0.24, black_crush=0.03)),
    # Act 2 (Noir-Crimson)
    "act2_01_shattered_dream_sky": ("noir", dict(other_sat_keep=0.14, red_sat_boost=1.22, contrast_strength=0.22, black_crush=0.03)),
    "act2_02_dimmed_stars_cliff": ("noir", dict(other_sat_keep=0.14, red_sat_boost=1.22, contrast_strength=0.22, black_crush=0.03)),
    # Act 3 (Noir-Crimson)
    "act3_01_phantom_bamboo_corridor": ("noir", dict(other_sat_keep=0.14, red_sat_boost=1.24, contrast_strength=0.22, black_crush=0.03)),
    "act3_02_distorted_mirror_phantom": ("noir", dict(other_sat_keep=0.14, red_sat_boost=1.24, contrast_strength=0.22, black_crush=0.03)),
    "v3_act3_02_mirror_phantom": ("noir", dict(other_sat_keep=0.14, red_sat_boost=1.24, contrast_strength=0.22, black_crush=0.03)),
    "act3_03_breaking_cage_prelude": ("noir", dict(other_sat_keep=0.14, red_sat_boost=1.24, contrast_strength=0.22, black_crush=0.03)),
    # Act 4 (Cinema Color)
    "act4_01_cold_wind_ocean_flight": ("cinema", dict(chroma_scale=0.84, red_keep=1.06, contrast_strength=0.17)),
    "act4_02_unyielding_power_closeup": ("cinema", dict(chroma_scale=0.84, red_keep=1.08, contrast_strength=0.18)),
    "v2_act4_02_unyielding_closeup": ("cinema", dict(chroma_scale=0.84, red_keep=1.08, contrast_strength=0.18)),
    "act4_03_beyond_darkness_sky": ("cinema", dict(chroma_scale=0.85, red_keep=1.04, contrast_strength=0.16)),
    # Act 5 (Mixed Noir / Cinema)
    "act5_01_archive_prism_interlude": ("noir", dict(other_sat_keep=0.10, red_sat_boost=1.18, contrast_strength=0.26, black_crush=0.03)),
    "act5_02_abyss_cliff_wide": ("noir", dict(other_sat_keep=0.22, red_sat_boost=1.15, contrast_strength=0.22, black_crush=0.03)),
    "act5_04_present_battle_rise": ("cinema", dict(chroma_scale=0.82, red_keep=1.04, contrast_strength=0.18)),
    "v2_act5_04_battle_rise_closeup": ("cinema", dict(chroma_scale=0.84, red_keep=1.08, contrast_strength=0.18)),
    "act5_05_reach_hand_warm": ("cinema", dict(chroma_scale=0.80, red_keep=1.00, contrast_strength=0.14)),
    "v2_act5_05_reach_warm_closeup": ("cinema", dict(chroma_scale=0.85, red_keep=1.03, contrast_strength=0.15)),
    "act5_06_soar_clouds_wide": ("cinema", dict(chroma_scale=0.82, red_keep=1.02, contrast_strength=0.16)),
    "act5_07_flowers_bloom_closeup": ("cinema", dict(chroma_scale=0.88, red_keep=1.05, contrast_strength=0.15)),
    "v2_act5_07_flowers_bloom_closeup": ("cinema", dict(chroma_scale=0.88, red_keep=1.06, contrast_strength=0.15)),
    "act5_08_frozen_rain_dash": ("cinema", dict(chroma_scale=0.84, red_keep=1.06, contrast_strength=0.18)),
    "v2_act5_08_frozen_rain_closeup": ("cinema", dict(chroma_scale=0.82, red_keep=1.06, contrast_strength=0.19)),
    "act5_09_sweep_sorrow_wings": ("cinema", dict(chroma_scale=0.84, red_keep=1.04, contrast_strength=0.17)),
    "act5_11_zero_gravity_prism": ("noir", dict(other_sat_keep=0.18, red_sat_boost=1.18, contrast_strength=0.24, black_crush=0.03)),
    "act5_12_crimson_moon_oath": ("cinema", dict(chroma_scale=0.84, red_keep=1.06, contrast_strength=0.18)),
    # Act 6 (Cinema Color)
    "act6_01_finger_gun_bang": ("cinema", dict(chroma_scale=0.84, red_keep=1.08, contrast_strength=0.19)),
    "act6_02_cold_wind_blizzard": ("cinema", dict(chroma_scale=0.72, red_keep=1.10, contrast_strength=0.18)),
    "v4_act6_02_cold_wind_smile": ("cinema", dict(chroma_scale=0.76, red_keep=1.10, contrast_strength=0.17)),
    "act6_03_sinking_solitude_abyss": ("cinema", dict(chroma_scale=0.82, red_keep=1.04, contrast_strength=0.17)),
    "v4_act6_03_deep_sea_bubbles": ("cinema", dict(chroma_scale=0.82, red_keep=1.05, contrast_strength=0.17)),
    "act6_04_unyielding_flame_rise": ("cinema", dict(chroma_scale=0.85, red_keep=1.06, contrast_strength=0.18)),
    "v4_act6_04_unyielding_flame_vb": ("cinema", dict(chroma_scale=0.85, red_keep=1.08, contrast_strength=0.19)),
    "v2_act6_05_eternal_love_closeup": ("cinema", dict(chroma_scale=0.84, red_keep=1.03, contrast_strength=0.15)),
    "v3_act6_05_dark_night_love": ("cinema", dict(chroma_scale=0.80, red_keep=1.10, contrast_strength=0.22)),
    "act6_06_singing_heaven_closeup": ("cinema", dict(chroma_scale=0.85, red_keep=1.04, contrast_strength=0.15)),
    "act6_07_golden_clouds_embrace": ("cinema", dict(chroma_scale=0.86, red_keep=1.02, contrast_strength=0.14)),
    "act6_08_paradise_flowers_cosmos": ("cinema", dict(chroma_scale=0.90, red_keep=1.06, contrast_strength=0.14)),
    "v2_act6_08_flowers_cosmos_closeup": ("cinema", dict(chroma_scale=0.90, red_keep=1.06, contrast_strength=0.14)),
    "act6_09_rainbow_rain_breakthrough": ("cinema", dict(chroma_scale=0.88, red_keep=1.04, contrast_strength=0.16)),
    "v2_act6_09_storm_rain_rush": ("cinema", dict(chroma_scale=0.80, red_keep=1.08, contrast_strength=0.20)),
    "act6_10_final_liberation_wings": ("cinema", dict(chroma_scale=0.86, red_keep=1.02, contrast_strength=0.15)),
    "v2_act6_10_dawn_smile_closeup": ("cinema", dict(chroma_scale=0.86, red_keep=1.02, contrast_strength=0.14)),
}


def grade_and_save(src: Path, dst: Path, mode: str, kwargs: dict, dark_night_gamma: bool = False):
    assert dst.name not in PROTECTED_FILES, f"Refusing to overwrite protected asset: {dst.name}"
    arr = np.array(Image.open(src).convert("RGB"))
    out_arr = (
        grade_monochrome_crimson(arr, **kwargs)
        if mode == "noir"
        else grade_cinema_color(arr, **kwargs)
    )
    if dark_night_gamma:
        f = out_arr.astype(np.float32) / 255.0
        f = np.power(np.clip(f, 0.0, 1.0), 1.38) * 0.90
        out_arr = np.clip(f * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(out_arr).save(dst, "PNG", compress_level=3)


def main():
    done = 0
    missing = []

    # 1. Grade user's hand-picked act5_03 and stage into BOTH main E3 and flash pool!
    user_act5_03 = SRC_DIR / "user_act5_03.png"
    if user_act5_03.exists():
        kw = dict(other_sat_keep=0.15, red_sat_boost=1.22, contrast_strength=0.20, black_crush=0.025)
        dst_main = PUBLIC_IMG_DIR / "v3_act5_03_regret_tears_hd.png"
        dst_flash = PUBLIC_IMG_DIR / "act5_03_regret_hand_macro_hd.png"
        grade_and_save(user_act5_03, dst_main, "noir", kw)
        shutil.copy2(dst_main, dst_flash)
        print(f"[USER] NOIR   -> {dst_main.name} + {dst_flash.name}")
    else:
        print(f"[MISSING] {user_act5_03}")
        missing.append("user_act5_03.png")

    # 2. Grade all 44 newly generated artworks
    for stem, (mode, kwargs) in RECIPES.items():
        src = SRC_DIR / f"{stem}.png"
        dst = PUBLIC_IMG_DIR / f"{stem}_hd.png"
        if not src.exists():
            print(f"[MISSING] {src.name}")
            missing.append(src.name)
            continue
        grade_and_save(src, dst, mode, kwargs, dark_night_gamma=(stem == "v3_act6_05_dark_night_love"))
        done += 1
        print(f"[{done:02d}/{len(RECIPES)}] {mode.upper():6s} -> {dst.name}")

    print(f"\nFinished grading {done}/{len(RECIPES)} new-LoRA artworks (+ user act5_03). Missing: {len(missing)}")
    if missing:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
