"""Full LoRA-upgrade batch regenerator for Type Lunar MV (v5 new LoRA).

Uses updated scripts/mv_workflow_api.json:
  - m2_mys1-220.safetensors @ strength 0.4
  - m2_kid-lycoris (1).safetensors @ strength 0.4

Exclusions (left untouched):
  - act4_00_* (Hitchcock Vertigo layers)
  - act6_11_empty_open_cage_dawn_hd.png
  - act5_10_acid_lunatic_profile_hd.png
  - act2_03_crimson_moon_singing_hd.png
  - act5_03 / v3_act5_03 (replaced by user's hand-picked output image)

Reads exact original prompts & seeds from existing metadata JSONs under assets/images/
and supports seamless resume across runs.
"""

import argparse
import json
import sys
import time
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate_mv_art import COMFY_URL, ROOT, generate

IMG_ROOT = ROOT / "assets" / "images"
PUBLIC_DIR = ROOT / "remotion" / "public" / "images"
SAVE_DIR = IMG_ROOT / "v5_new_lora"

SKIP_PUBLIC_FILES = {
    "act4_00_anata_nanoka_point_hd.png",
    "act4_00_bg_sky.png",
    "act4_00_fg_reisen.png",
    "act6_11_empty_open_cage_dawn_hd.png",
    "act5_10_acid_lunatic_profile_hd.png",
    "act2_03_crimson_moon_singing_hd.png",
    "act5_03_regret_hand_macro_hd.png",
    "v3_act5_03_regret_tears_hd.png",
}


def discover_jobs() -> list[dict]:
    # Build stem -> metadata json map (excluding v5_new_lora itself)
    json_map: dict[str, Path] = {}
    for jp in sorted(IMG_ROOT.rglob("*.json")):
        if SAVE_DIR in jp.parents:
            continue
        json_map[jp.stem] = jp
        if jp.stem.endswith("_hd"):
            json_map[jp.stem.removesuffix("_hd")] = jp

    jobs = []
    for pub_png in sorted(PUBLIC_DIR.glob("*.png")):
        if pub_png.name in SKIP_PUBLIC_FILES:
            continue
        stem = pub_png.stem.removesuffix("_hd")
        jp = json_map.get(stem) or json_map.get(pub_png.stem)
        if not jp:
            raise FileNotFoundError(f"No metadata JSON found for {pub_png.name}")
        meta = json.loads(jp.read_text(encoding="utf-8"))
        prompt = meta["prompt"]
        # Prevent MOSS from drawing stray vertical letters in the mirror lake
        if stem == "v3_act3_02_mirror_phantom":
            prompt = prompt.replace(" for vertical typography", "")
        jobs.append(
            {
                "public_name": pub_png.name,
                "stem": stem,
                "seed": int(meta["seed"]),
                "width": int(meta.get("width", 2560)),
                "height": int(meta.get("height", 1440)),
                "prompt": prompt,
                "source_json": str(jp.relative_to(ROOT)),
            }
        )
    return jobs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--start", type=int, default=0)
    ap.add_argument("--end", type=int, default=-1)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    jobs = discover_jobs()
    end = len(jobs) if args.end < 0 else min(args.end, len(jobs))
    subset = jobs[args.start : end]

    print(f"=== v5 New-LoRA Rerun: [{args.start}:{end}] of {len(jobs)} total jobs ===", flush=True)
    if args.dry_run:
        for i, j in enumerate(subset, start=args.start + 1):
            print(f"  [{i:02d}/{len(jobs)}] {j['public_name']:46s} seed={j['seed']} ({j['width']}x{j['height']})")
        return

    urllib.request.urlopen(f"{COMFY_URL}/system_stats", timeout=6.0).read()
    SAVE_DIR.mkdir(parents=True, exist_ok=True)

    t_batch = time.time()
    done_now = 0
    for idx, j in enumerate(subset, start=args.start):
        stem = j["stem"]
        out_png = SAVE_DIR / f"{stem}.png"
        if out_png.exists() and not args.force:
            print(f"[{idx+1:02d}/{len(jobs)}] SKIP existing: {stem}.png", flush=True)
            continue

        print(f"\n[{idx+1:02d}/{len(jobs)}] Generating {stem} (seed={j['seed']}, {j['width']}x{j['height']}) ...", flush=True)
        try:
            generate(
                prompt=j["prompt"],
                save_dir=SAVE_DIR,
                filename=stem,
                width=j["width"],
                height=j["height"],
                seed=j["seed"],
            )
        except RuntimeError as e:
            if "not enough host memory" in str(e):
                print("  -> Host RAM tight at 2560x1440, retrying cleanly at 2304x1296 ...", flush=True)
                generate(
                    prompt=j["prompt"],
                    save_dir=SAVE_DIR,
                    filename=stem,
                    width=2304,
                    height=1296,
                    seed=j["seed"],
                )
            else:
                raise
        done_now += 1
        elapsed = time.time() - t_batch
        remaining_count = sum(1 for k in subset[idx - args.start + 1 :] if not (SAVE_DIR / f"{k['stem']}.png").exists() or args.force)
        eta_min = (elapsed / done_now) * remaining_count / 60.0
        print(f"  Progress: {idx+1}/{len(jobs)} | elapsed {elapsed/60:.1f}m | est remaining {eta_min:.1f}m", flush=True)

    print(f"\n=== v5 New-LoRA Rerun Complete ({done_now} newly generated) ===", flush=True)


if __name__ == "__main__":
    main()
