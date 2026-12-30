"""Color-grade & stage the 3 v3 Precision Redraw artworks into Remotion public/images/.

Preserves every earlier v1/v2 asset on disk so replaced shots can still be recycled cleanly.
"""

import shutil
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from grade_lunar_crimson import grade_monochrome_crimson
from grade_cinema_color import grade_cinema_color

ROOT = Path(r"c:\Users\65132\Documents\chat\type-lunar-mv")
SRC_DIR = ROOT / "assets" / "images" / "v3_fixes"
GRADED_DIR = ROOT / "assets" / "images" / "v3_fixes_graded"
PREVIEW_DIR = ROOT / "assets" / "images" / "previews" / "v3_fixes_graded"
PUBLIC_IMG_DIR = ROOT / "remotion" / "public" / "images"

GRADE_PLAN = [
    (
        "v3_act3_02_mirror_phantom",
        "v3_act3_02_mirror_phantom_hd.png",
        "noir",
        dict(other_sat_keep=0.14, red_sat_boost=1.24, contrast_strength=0.22, black_crush=0.03),
    ),
    (
        "v3_act5_03_regret_tears",
        "v3_act5_03_regret_tears_hd.png",
        "noir",
        dict(other_sat_keep=0.15, red_sat_boost=1.22, contrast_strength=0.20, black_crush=0.025),
    ),
    (
        "v3_act6_05_dark_night_love",
        "v3_act6_05_dark_night_love_hd.png",
        "cinema",
        dict(chroma_scale=0.80, red_keep=1.10, contrast_strength=0.22),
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
        if raw_stem == "v3_act3_02_mirror_phantom":
            # Cleanly remove stray vertical artifact letters in the smooth lower-right dark water
            h, w = arr.shape[:2]
            mask = np.zeros((h, w), dtype=np.uint8)
            mask[int(h * 0.64) : int(h * 0.91), int(w * 0.805) : int(w * 0.845)] = 255
            arr = cv2.inpaint(arr, mask, 7, cv2.INPAINT_TELEA)
        out_arr = (
            grade_monochrome_crimson(arr, **kwargs)
            if mode == "noir"
            else grade_cinema_color(arr, **kwargs)
        )
        if raw_stem == "v3_act6_05_dark_night_love":
            # Deepen dark-night mood ("暗闇を乗り越えて") via shadow-weighted gamma curve
            # while preserving luminous horizon dawn crack, red ribbon, and crimson eye glow
            f = out_arr.astype(np.float32) / 255.0
            f = np.power(np.clip(f, 0.0, 1.0), 1.38) * 0.90
            out_arr = np.clip(f * 255.0, 0, 255).astype(np.uint8)
        out_im = Image.fromarray(out_arr)
        dst = GRADED_DIR / dst_name
        out_im.save(dst, "PNG", compress_level=3)
        shutil.copy2(dst, PUBLIC_IMG_DIR / dst_name)

        prev = out_im.copy()
        prev.thumbnail((1024, 1024))
        prev_path = PREVIEW_DIR / f"{raw_stem}_graded.webp"
        prev.save(prev_path, "WEBP", quality=86)
        staged_previews.append((raw_stem, prev_path))
        done += 1
        print(f"[{done:02d}/{len(GRADE_PLAN)}] {mode.upper():6s} -> {dst_name}")

    if staged_previews:
        cols, tile_w, tile_h, pad, label_h = 3, 440, 248, 8, 22
        sheet = Image.new(
            "RGB",
            (cols * (tile_w + pad) + pad, tile_h + label_h + 2 * pad),
            (10, 11, 18),
        )
        draw = ImageDraw.Draw(sheet)
        for i, (stem, fp) in enumerate(staged_previews):
            x = pad + i * (tile_w + pad)
            y = pad
            im = Image.open(fp).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
            sheet.paste(im, (x, y + label_h))
            draw.rectangle([x, y, x + tile_w, y + label_h], fill=(24, 20, 34))
            draw.text((x + 6, y + 4), f"[{i+1:02d}] {stem}", fill=(242, 238, 250))

        w, h = sheet.size
        scale = min(1.0, 1280 / max(w, h))
        if scale < 1.0:
            sheet = sheet.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
        sheet_out = PREVIEW_DIR / "v3_fixes_contact_sheet.webp"
        sheet.save(sheet_out, "WEBP", quality=88)
        print(f"Saved contact sheet: {sheet_out} ({sheet.size[0]}x{sheet.size[1]})")

    print(f"\nFinished grading {done}/{len(GRADE_PLAN)} v3 precision artworks.")


if __name__ == "__main__":
    main()
