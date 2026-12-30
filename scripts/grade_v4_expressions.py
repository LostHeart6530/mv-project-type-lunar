"""Color-grade & stage the 3 v4 Expression Polish artworks into Remotion public/images/."""

import shutil
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from grade_cinema_color import grade_cinema_color

ROOT = Path(r"c:\Users\65132\Documents\chat\type-lunar-mv")
SRC_DIR = ROOT / "assets" / "images" / "v4_expressions"
GRADED_DIR = ROOT / "assets" / "images" / "v4_expressions_graded"
PREVIEW_DIR = ROOT / "assets" / "images" / "previews" / "v4_expressions_graded"
PUBLIC_IMG_DIR = ROOT / "remotion" / "public" / "images"

GRADE_PLAN = [
    (
        "v4_act6_02_cold_wind_smile",
        "v4_act6_02_cold_wind_smile_hd.png",
        dict(chroma_scale=0.76, red_keep=1.10, contrast_strength=0.17),
    ),
    (
        "v4_act6_03_deep_sea_bubbles",
        "v4_act6_03_deep_sea_bubbles_hd.png",
        dict(chroma_scale=0.82, red_keep=1.05, contrast_strength=0.17),
    ),
    (
        "v4_act6_04_unyielding_flame_vb",
        "v4_act6_04_unyielding_flame_vb_hd.png",
        dict(chroma_scale=0.85, red_keep=1.08, contrast_strength=0.19),
    ),
]


def main():
    GRADED_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_IMG_DIR.mkdir(parents=True, exist_ok=True)

    done = 0
    staged_previews: list[tuple[str, Path]] = []

    for raw_stem, dst_name, kwargs in GRADE_PLAN:
        src = SRC_DIR / f"{raw_stem}.png"
        if not src.exists():
            print(f"[MISSING] {src}")
            continue
        arr = np.array(Image.open(src).convert("RGB"))
        out_arr = grade_cinema_color(arr, **kwargs)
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
        print(f"[{done:02d}/{len(GRADE_PLAN)}] CINEMA -> {dst_name}")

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
        sheet_out = PREVIEW_DIR / "v4_expressions_contact_sheet.webp"
        sheet.save(sheet_out, "WEBP", quality=88)
        print(f"Saved contact sheet: {sheet_out} ({sheet.size[0]}x{sheet.size[1]})")

    print(f"\nFinished grading {done}/{len(GRADE_PLAN)} v4 expression artworks.")


if __name__ == "__main__":
    main()
