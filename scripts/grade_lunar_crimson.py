"""Selective Monochrome + Pure Crimson ('Noir Silver Bleach Bypass') grading for Type Lunar MV.

Uses Rec.709 perceptual luminance (NOT HSV V) for desaturation so deep nocturnal blues
turn into true obsidian charcoal shadows while silver wings, pale hair, and highlights
gleam crisp ivory-silver—and noble blood-crimson burns vividly in isolation.
"""

import argparse
from pathlib import Path
import cv2
import numpy as np
from PIL import Image


def smoothstep(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def grade_monochrome_crimson(
    rgb_u8: np.ndarray,
    other_sat_keep: float = 0.12,
    red_sat_boost: float = 1.16,
    contrast_strength: float = 0.24,
    black_crush: float = 0.03,
    cool_shadow_tint: float = 0.025,
    red_hue_center: float = 356.0,
) -> np.ndarray:
    rgb = rgb_u8.astype(np.float32) / 255.0
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]

    # Convert RGB -> HSV strictly for accurate hue/sat mask & crimson hue unification
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    H = hsv[..., 0]
    S = hsv[..., 1]
    V = hsv[..., 2]

    # 1. Precision crimson hue mask (centered near 357 deg: scarlet, ruby, blood crimson)
    # Tight cutoff on orange/peach skin side (10..22 deg) and violet/lavender side (315..336 deg)
    d_pos = (H - 357.0) % 360.0
    d_neg = (357.0 - H) % 360.0
    is_orange_side = d_pos <= 180.0

    hue_weight_orange = 1.0 - smoothstep(10.0, 22.0, d_pos)
    hue_weight_rose = 1.0 - smoothstep(20.0, 42.0, d_neg)
    hue_mask = np.where(is_orange_side, hue_weight_orange, hue_weight_rose)

    # 2. Saturation + red-dominance gate: keeps porcelain skin clean, locks eyes/ribbons/moon/spider lilies
    sat_gate = smoothstep(0.24, 0.45, S)
    val_gate = smoothstep(0.06, 0.20, V)
    red_dom = smoothstep(0.06, 0.20, R - np.maximum(G, B * 0.90))

    red_mask = np.clip(hue_mask * sat_gate * val_gate * (0.40 + 0.60 * red_dom), 0.0, 1.0)

    # 3. Build unified noble-crimson RGB version (nudge magenta/pinkish reds toward true blood-red)
    shift_mask = red_mask * smoothstep(316.0, 336.0, H) * (1.0 - smoothstep(353.0, 359.0, H))
    H_red = np.mod(H + (red_hue_center - H) * (0.60 * shift_mask), 360.0)
    S_red = np.clip(S * red_sat_boost, 0.0, 1.0)
    # Slightly deepen overly bright pink-red highlights so blood moon & eyes feel rich & saturated
    V_red = np.clip(V * (1.0 - 0.06 * shift_mask), 0.0, 1.0)
    rgb_crimson = cv2.cvtColor(np.stack([H_red, S_red, V_red], axis=-1).astype(np.float32), cv2.COLOR_HSV2RGB)

    # 4. Build Rec.709 perceptual luminance monochrome base (deep blue stays DARK obsidian ink!)
    # Slight extra blue-channel weighting drop (classic B&W red-filter cinema look: deepens night skies!)
    lum_mono = np.clip(0.26 * R + 0.68 * G + 0.06 * B, 0.0, 1.0)
    gray_rgb = np.stack([lum_mono, lum_mono, lum_mono], axis=-1)

    # Blend subtle original color residue (e.g. 12%) for airy cool-silver/pale-lavender depth
    mono_with_residue = gray_rgb * (1.0 - other_sat_keep) + rgb * other_sat_keep

    # 5. Composite monochrome base + preserved noble crimson
    graded = mono_with_residue * (1.0 - red_mask[..., None]) + rgb_crimson * red_mask[..., None]

    # 6. Cinema Noir S-curve contrast + subtle toe black-point anchor on luminance
    lum = 0.2126 * graded[..., 0] + 0.7152 * graded[..., 1] + 0.0722 * graded[..., 2]
    lum_crushed = np.clip((lum - black_crush) / (1.0 - black_crush), 0.0, 1.0)
    lum_curve = np.clip(
        lum_crushed - contrast_strength * np.sin(2.0 * np.pi * lum_crushed) / (2.0 * np.pi),
        0.0,
        1.0,
    )
    ratio = (lum_curve + 1e-4) / (lum + 1e-4)
    ratio = np.clip(ratio, 0.55, 1.32)
    graded = np.clip(graded * ratio[..., None], 0.0, 1.0)

    # 7. Whisper-subtle cool obsidian moonlight tint in deep non-red shadows only
    shadow_w = (1.0 - smoothstep(0.03, 0.42, lum_curve)) * (1.0 - red_mask)
    graded[..., 0] = np.clip(graded[..., 0] - cool_shadow_tint * 0.50 * shadow_w, 0.0, 1.0)
    graded[..., 1] = np.clip(graded[..., 1] - cool_shadow_tint * 0.10 * shadow_w, 0.0, 1.0)
    graded[..., 2] = np.clip(graded[..., 2] + cool_shadow_tint * 0.90 * shadow_w, 0.0, 1.0)

    return (np.clip(graded, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)


def process_file(
    src: Path,
    dst: Path,
    preview_dir: Path | None,
    other_sat_keep: float,
    red_sat_boost: float,
    contrast_strength: float,
    black_crush: float,
):
    im = Image.open(src).convert("RGB")
    arr = np.array(im)
    out_arr = grade_monochrome_crimson(
        arr,
        other_sat_keep=other_sat_keep,
        red_sat_boost=red_sat_boost,
        contrast_strength=contrast_strength,
        black_crush=black_crush,
    )
    dst.parent.mkdir(parents=True, exist_ok=True)
    out_im = Image.fromarray(out_arr)
    out_im.save(dst, "PNG", compress_level=3)

    if preview_dir is not None:
        preview_dir.mkdir(parents=True, exist_ok=True)
        prev = out_im.copy()
        prev.thumbnail((1024, 1024))
        prev_path = preview_dir / f"{dst.stem}_graded.webp"
        prev.save(prev_path, "WEBP", quality=84)
        print(f"Graded: {dst} ({out_im.size}) | Preview: {prev_path}")
    else:
        print(f"Graded: {dst} ({out_im.size})")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--dst", required=True)
    ap.add_argument("--preview-dir", default="")
    ap.add_argument("--other-sat", type=float, default=0.12)
    ap.add_argument("--red-boost", type=float, default=1.16)
    ap.add_argument("--contrast", type=float, default=0.24)
    ap.add_argument("--black-crush", type=float, default=0.03)
    args = ap.parse_args()

    process_file(
        src=Path(args.src),
        dst=Path(args.dst),
        preview_dir=Path(args.preview_dir) if args.preview_dir else None,
        other_sat_keep=args.other_sat,
        red_sat_boost=args.red_boost,
        contrast_strength=args.contrast,
        black_crush=args.black_crush,
    )


if __name__ == "__main__":
    main()
