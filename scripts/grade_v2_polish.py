"""Color-grade & stage all 13 v2 Master Polish artworks into Remotion public/images/.

Preserves EVERY legacy v1 artwork in remotion/public/images/ so replaced shots can be
recycled into Act 5 flash/stutter pools and Act 6 memory echoes with zero wasted art!
"""

import shutil
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from grade_lunar_crimson import grade_monochrome_crimson
from grade_cinema_color import grade_cinema_color

ROOT = Path(r"c:\Users\65132\Documents\chat\type-lunar-mv")
SRC_DIR = ROOT / "assets" / "images" / "v2_polish"
GRADED_DIR = ROOT / "assets" / "images" / "v2_polish_graded"
PREVIEW_DIR = ROOT / "assets" / "images" / "previews" / "v2_polish_graded"
PUBLIC_IMG_DIR = ROOT / "remotion" / "public" / "images"

# (raw_stem, public_target_name, mode, kwargs)
# Keeping distinct v2 filenames lets ALL v1 images remain available for flash/stutter/echo pools!
GRADE_PLAN = [
    (
        "v2_act1_01_silver_cage",
        "v2_act1_01_silver_cage_hd.png",
        "noir",
        dict(other_sat_keep=0.14, red_sat_boost=1.22, contrast_strength=0.22, black_crush=0.03),
    ),
    (
        "v2_act4_02_unyielding_closeup",
        "v2_act4_02_unyielding_closeup_hd.png",
        "cinema",
        dict(chroma_scale=0.84, red_keep=1.08, contrast_strength=0.18),
    ),
    (
        "v2_act5_04_battle_rise_closeup",
        "v2_act5_04_battle_rise_closeup_hd.png",
        "cinema",
        dict(chroma_scale=0.84, red_keep=1.08, contrast_strength=0.18),
    ),
    (
        "v2_act5_05_reach_warm_closeup",
        "v2_act5_05_reach_warm_closeup_hd.png",
        "cinema",
        dict(chroma_scale=0.85, red_keep=1.03, contrast_strength=0.15),
    ),
    (
        "v2_act5_07_flowers_bloom_closeup",
        "v2_act5_07_flowers_bloom_closeup_hd.png",
        "cinema",
        dict(chroma_scale=0.88, red_keep=1.06, contrast_strength=0.15),
    ),
    (
        "v2_act5_08_frozen_rain_closeup",
        "v2_act5_08_frozen_rain_closeup_hd.png",
        "cinema",
        dict(chroma_scale=0.82, red_keep=1.06, contrast_strength=0.19),
    ),
    (
        "v2_act6_02_cold_wind_closeup",
        "v2_act6_02_cold_wind_closeup_hd.png",
        "cinema",
        dict(chroma_scale=0.74, red_keep=1.10, contrast_strength=0.18),
    ),
    (
        "v2_act6_03_deep_sea_closeup",
        "v2_act6_03_deep_sea_closeup_hd.png",
        "cinema",
        dict(chroma_scale=0.82, red_keep=1.05, contrast_strength=0.17),
    ),
    (
        "v2_act6_04_unyielding_flame_closeup",
        "v2_act6_04_unyielding_flame_closeup_hd.png",
        "cinema",
        dict(chroma_scale=0.85, red_keep=1.08, contrast_strength=0.18),
    ),
    (
        "v2_act6_05_eternal_love_closeup",
        "v2_act6_05_eternal_love_closeup_hd.png",
        "cinema",
        dict(chroma_scale=0.84, red_keep=1.03, contrast_strength=0.15),
    ),
    (
        "v2_act6_08_flowers_cosmos_closeup",
        "v2_act6_08_flowers_cosmos_closeup_hd.png",
        "cinema",
        dict(chroma_scale=0.90, red_keep=1.06, contrast_strength=0.14),
    ),
    (
        "v2_act6_09_storm_rain_rush",
        "v2_act6_09_storm_rain_rush_hd.png",
        "cinema",
        dict(chroma_scale=0.80, red_keep=1.08, contrast_strength=0.20),
    ),
    (
        "v2_act6_10_dawn_smile_closeup",
        "v2_act6_10_dawn_smile_closeup_hd.png",
        "cinema",
        dict(chroma_scale=0.86, red_keep=1.02, contrast_strength=0.14),
    ),
]


def main():
    GRADED_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_IMG_DIR.mkdir(parents=True, exist_ok=True)

    done = 0
    staged_previews: list[tuple[str, Path]] = []

    for raw_stem, dst_name, mode, kwargs in GRADE_PLAN:
        src = SRC_DIR / f"{raw_stem}.png"
        if not src.exists():
            print(f"[MISSING] {src}")
            continue
        arr = np.array(Image.open(src).convert("RGB"))
        out_arr = (
            grade_monochrome_crimson(arr, **kwargs)
            if mode == "noir"
            else grade_cinema_color(arr, **kwargs)
        )
        out_im = Image.fromarray(out_arr)
        dst = GRADED_DIR / dst_name
        out_im.save(dst, "PNG", compress_level=3)
        shutil.copy2(dst, PUBLIC_IMG_DIR / dst_name)

        prev = out_im.copy()
        prev.thumbnail((1024, 1024))
        prev_path = PREVIEW_DIR / f"{raw_stem}_graded.webp"
        prev.save(prev_path, "WEBP", quality=84)
        staged_previews.append((raw_stem, prev_path))
        done += 1
        print(f"[{done:02d}/{len(GRADE_PLAN)}] {mode.upper():6s} -> {dst_name}")

    # Build labeled 3x5 WebP contact sheet for fast visual QA
    if staged_previews:
        cols, tile_w, tile_h, pad, label_h = 3, 440, 248, 8, 22
        rows = (len(staged_previews) + cols - 1) // cols
        sheet = Image.new(
            "RGB",
            (cols * (tile_w + pad) + pad, rows * (tile_h + label_h + pad) + pad),
            (10, 11, 18),
        )
        draw = ImageDraw.Draw(sheet)
        for i, (stem, fp) in enumerate(staged_previews):
            r, c = divmod(i, cols)
            x = pad + c * (tile_w + pad)
            y = pad + r * (tile_h + label_h + pad)
            im = Image.open(fp).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
            sheet.paste(im, (x, y + label_h))
            draw.rectangle([x, y, x + tile_w, y + label_h], fill=(24, 20, 34))
            draw.text((x + 6, y + 4), f"[{i+1:02d}] {stem}", fill=(242, 238, 250))

        w, h = sheet.size
        scale = min(1.0, 1280 / max(w, h))
        if scale < 1.0:
            sheet = sheet.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
        sheet_out = PREVIEW_DIR / "v2_polish_contact_sheet.webp"
        sheet.save(sheet_out, "WEBP", quality=85)
        print(f"Saved contact sheet: {sheet_out} ({sheet.size[0]}x{sheet.size[1]})")

    print(f"\nFinished grading {done}/{len(GRADE_PLAN)} v2 polish artworks.")


if __name__ == "__main__":
    main()
