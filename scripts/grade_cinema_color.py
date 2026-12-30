"""Refined Theatrical Full-Color Cinema Grade for Type Lunar MV Chorus Unlock.

Tames raw high-saturation digital blue/magenta slightly (to ~82% chroma while
preserving vivid crimson ribbon/eyes and luminous highlights) and adds a subtle
cinema S-curve so full-color Chorus 1 feels cohesive with the Noir-Crimson Acts 1-3.
"""

import argparse
from pathlib import Path
import cv2
import numpy as np
from PIL import Image


def smoothstep(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def grade_cinema_color(
    rgb_u8: np.ndarray,
    chroma_scale: float = 0.80,
    red_keep: float = 1.02,
    contrast_strength: float = 0.16,
    black_crush: float = 0.02,
) -> np.ndarray:
    rgb = rgb_u8.astype(np.float32) / 255.0
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]

    # Protect noble crimson accents (ribbon/eyes/petals) slightly more than sky blue
    d_pos = (H - 357.0) % 360.0
    d_neg = (357.0 - H) % 360.0
    is_orange = d_pos <= 180.0
    hue_w = np.where(is_orange, 1.0 - smoothstep(12.0, 26.0, d_pos), 1.0 - smoothstep(20.0, 40.0, d_neg))
    red_mask = np.clip(hue_w * smoothstep(0.28, 0.50, S), 0.0, 1.0)

    # Luminance-preserving gentle chroma taming (no bright washed-out artifacts!)
    lum = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
    gray = np.stack([lum, lum, lum], axis=-1)
    scale_map = (chroma_scale * (1.0 - red_mask) + red_keep * red_mask)[..., None]
    graded = np.clip(gray + (rgb - gray) * scale_map, 0.0, 1.0)

    # Subtle theatrical film S-curve contrast
    lum2 = 0.2126 * graded[..., 0] + 0.7152 * graded[..., 1] + 0.0722 * graded[..., 2]
    lum_c = np.clip((lum2 - black_crush) / (1.0 - black_crush), 0.0, 1.0)
    lum_s = np.clip(lum_c - contrast_strength * np.sin(2.0 * np.pi * lum_c) / (2.0 * np.pi), 0.0, 1.0)
    ratio = np.clip((lum_s + 1e-4) / (lum2 + 1e-4), 0.65, 1.30)
    graded = np.clip(graded * ratio[..., None], 0.0, 1.0)

    return (graded * 255.0 + 0.5).astype(np.uint8)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--dst", required=True)
    ap.add_argument("--preview-dir", default="")
    ap.add_argument("--chroma", type=float, default=0.80)
    args = ap.parse_args()

    src = Path(args.src)
    dst = Path(args.dst)
    im = Image.open(src).convert("RGB")
    out_arr = grade_cinema_color(np.array(im), chroma_scale=args.chroma)
    dst.parent.mkdir(parents=True, exist_ok=True)
    out_im = Image.fromarray(out_arr)
    out_im.save(dst, "PNG", compress_level=3)

    if args.preview_dir:
        pdir = Path(args.preview_dir)
        pdir.mkdir(parents=True, exist_ok=True)
        prev = out_im.copy()
        prev.thumbnail((1024, 1024))
        prev_path = pdir / f"{dst.stem}_cinema.webp"
        prev.save(prev_path, "WEBP", quality=84)
        print(f"Cinema graded: {dst} ({out_im.size}) | Preview: {prev_path}")
    else:
        print(f"Cinema graded: {dst} ({out_im.size})")


if __name__ == "__main__":
    main()
