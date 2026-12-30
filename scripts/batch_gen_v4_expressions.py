"""Batch generator for Type Lunar MV - v4 Expression Polish (3 artworks @ 2560x1440).

Targets (Act 6 Chorus 3 Part 1):
  01. v4_act6_02_cold_wind_smile       (04:08 F2 — smiling gently in the howling snowstorm, wingless)
  02. v4_act6_03_deep_sea_bubbles      (04:11 F3 — eyes peacefully closed underwater, exhaling rising bubbles, wingless)
  03. v4_act6_04_unyielding_flame_vb   (04:15 F4 — fierce blazing close-up with sharp v-shaped eyebrows, wingless)
"""

import argparse
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate_mv_art import COMFY_URL, ROOT, generate

SAVE_DIR = ROOT / "assets" / "images" / "v4_expressions"

REISEN_BASE = (
    "Reisen Udongein Inaba from Touhou Project, a slender teenage girl with waist-length "
    "straight pale lavender-purple hair, long upright pale-lavender rabbit ears, fair skin, "
    "and luminous crimson-red eyes"
)

COLLAR_OUTFIT = (
    "wearing an ivory pleated high-collar chiffon blouse, a flowing crimson satin neck ribbon, "
    "and a deep midnight-navy velvet bodice trimmed with fine silver crescent embroidery"
)

REISEN_CLOSED_EYES = (
    "Reisen Udongein Inaba from Touhou Project, a slender teenage girl with waist-length "
    "straight pale lavender-purple hair, long upright pale-lavender rabbit ears, fair skin, "
    "closed eyes, eyes peacefully closed with long delicate downward-curving eyelashes"
)

ARTWORKS = [
    # 01. 04:08 Act 6 F2: "冷たい風の中で" — clear warm gentle smile amidst drifting snowstorm (wingless)
    (
        "v4_act6_02_cold_wind_smile",
        406029,
        (
            f"Cinematic chest-up portrait in a wintry moonlit snowstorm. {REISEN_BASE}, {COLLAR_OUTFIT}, "
            f"smiling warmly and happily toward the viewer with a clear radiant gentle smile, visibly "
            f"upturned mouth corners, soft affectionate expression, and bright shining crimson eyes. "
            f"Brisk winter wind sweeps her pale lavender hair and vivid crimson satin ribbon across the "
            f"frame, delicate snowflakes catching on her bangs and glowing in cold silver-blue moonlight "
            f"against a deep winter sapphire sky."
        ),
    ),
    # 02. 04:11 Act 6 F3: "孤独を海に沈めてく" — eyes 100% peacefully closed underwater, exhaling bubbles!
    (
        "v4_act6_03_deep_sea_bubbles",
        406039,
        (
            f"Ethereal serene underwater chest-up portrait viewed from slightly above inside a crystal-clear "
            f"deep midnight-sapphire ocean. {REISEN_CLOSED_EYES}, {COLLAR_OUTFIT}, floating weightlessly "
            f"with her face tilted gently upward, both eyelids completely and peacefully closed in tranquil "
            f"calm, slightly parted lips gently exhaling a delicate stream of shimmering translucent silver "
            f"air bubbles rising upward from her mouth toward the sunlit surface. Shimmering cyan caustic "
            f"sunbeams ripple across her fair cheek and weightlessly billowing pale lavender hair."
        ),
    ),
    # 03. 04:15 Act 6 F4: "追い続けた思いを / 負けない力に" — blazing close-up with sharp v-shaped eyebrows!
    (
        "v4_act6_04_unyielding_flame_vb",
        406044,
        (
            f"Blazing high-tension dramatic shoulder-up close-up portrait bursting with molten-gold and "
            f"crimson firelight. {REISEN_BASE}, {COLLAR_OUTFIT}, turning in a fierce three-quarter angle "
            f"with sharp v-shaped eyebrows, intensely furrowed brows, blazing defiant ruby-red eyes "
            f"reflecting bright flames, and resolute parted lips. Swirling glowing embers, rising amber "
            f"sparks, and wind-tossed pale lavender hair catch razor-sharp golden-red rim light against "
            f"a stormy indigo and burning scarlet sky."
        ),
    ),
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--start", type=int, default=0)
    ap.add_argument("--end", type=int, default=len(ARTWORKS))
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    urllib.request.urlopen(f"{COMFY_URL}/system_stats", timeout=6.0).read()

    SAVE_DIR.mkdir(parents=True, exist_ok=True)
    subset = ARTWORKS[args.start : args.end]
    print(f"=== v4 Expression Polish Batch: [{args.start}:{args.end}] ({len(subset)} images) ===", flush=True)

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
                print("  -> Host RAM tight at 2560x1440, retrying cleanly at 2304x1296 ...", flush=True)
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
    print("\n=== v4 Expression Polish Batch Complete ===", flush=True)


if __name__ == "__main__":
    main()
