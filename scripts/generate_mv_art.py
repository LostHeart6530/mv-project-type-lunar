import argparse
import copy
import json
import random
import time
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image

COMFY_URL = "http://127.0.0.1:8188"
ROOT = Path(r"c:\Users\65132\Documents\chat\type-lunar-mv")
WORKFLOW_PATH = ROOT / "scripts" / "mv_workflow_api.json"
PREVIEW_DIR = ROOT / "assets" / "images" / "previews"


def http_json(url: str, data: dict | None = None, timeout: float = 30.0) -> dict:
    if data is not None:
        raw = json.dumps(data).encode("utf-8")
        req = urllib.request.Request(
            url, data=raw, headers={"Content-Type": "application/json"}, method="POST"
        )
    else:
        req = urllib.request.Request(url, method="GET")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def http_bytes(url: str, timeout: float = 60.0) -> bytes:
    with urllib.request.urlopen(url, timeout=timeout) as resp:
        return resp.read()


def clean_workflow(wf: dict) -> dict:
    cleaned = {}
    for node_id, node in wf.items():
        node_copy = {k: copy.deepcopy(v) for k, v in node.items() if k != "is_changed"}
        cleaned[node_id] = node_copy
    return cleaned


def generate(
    prompt: str,
    save_dir: Path,
    filename: str,
    width: int = 2560,
    height: int = 1440,
    seed: int | None = None,
) -> dict:
    if width % 16 != 0 or height % 16 != 0:
        raise ValueError(f"Width/height must be multiples of 16: {width}x{height}")
    if width * height > 4_000_000:
        raise ValueError(f"Resolution exceeds 4.00 MP hard limit: {width*height}")

    raw_wf = json.loads(WORKFLOW_PATH.read_text(encoding="utf-8"))
    wf = clean_workflow(raw_wf)

    if seed is None or seed < 0:
        seed = random.randint(1, 2**50 - 1)

    wf["6"]["inputs"]["value"] = prompt
    wf["2"]["inputs"]["width"] = width
    wf["2"]["inputs"]["height"] = height
    wf["2"]["inputs"]["seed"] = seed
    wf["3"]["inputs"]["filename_prefix"] = f"TypeLunarMV_{filename}"

    t0 = time.time()
    resp = http_json(f"{COMFY_URL}/prompt", {"prompt": wf})
    prompt_id = resp["prompt_id"]
    print(f"Queued prompt_id={prompt_id} ({width}x{height}, seed={seed})", flush=True)

    # Poll /history until finished
    history_entry = None
    while True:
        time.sleep(2.0)
        hist = http_json(f"{COMFY_URL}/history/{prompt_id}")
        if prompt_id in hist:
            entry = hist[prompt_id]
            status = entry.get("status", {})
            if status.get("status_str") == "error":
                raise RuntimeError(f"ComfyUI error: {json.dumps(status, ensure_ascii=False)}")
            if entry.get("outputs"):
                history_entry = entry
                break
        if time.time() - t0 > 600:
            raise TimeoutError("Timed out waiting for ComfyUI generation (>600s)")

    # Locate output image
    out_img_meta = None
    for _, out in history_entry["outputs"].items():
        imgs = out.get("images")
        if imgs:
            out_img_meta = imgs[0]
            break
    if not out_img_meta:
        raise RuntimeError("No output images returned by ComfyUI")

    qs = urllib.parse.urlencode(
        {
            "filename": out_img_meta["filename"],
            "subfolder": out_img_meta.get("subfolder", ""),
            "type": out_img_meta.get("type", "output"),
        }
    )
    img_bytes = http_bytes(f"{COMFY_URL}/view?{qs}")

    save_dir.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)

    out_png = save_dir / f"{filename}.png"
    out_json = save_dir / f"{filename}.json"
    out_png.write_bytes(img_bytes)

    meta = {
        "filename": filename,
        "width": width,
        "height": height,
        "seed": seed,
        "duration_sec": round(time.time() - t0, 2),
        "style_source": "ResultMoss_00271_.png",
        "prompt": prompt,
    }
    out_json.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")

    # Save <=1024px WebP preview
    im = Image.open(out_png)
    im.thumbnail((1024, 1024))
    prev_path = PREVIEW_DIR / f"{filename}.webp"
    im.save(prev_path, "WEBP", quality=84)

    result = {
        "status": "ok",
        "image_path": str(out_png),
        "preview_path": str(prev_path),
        "seed": seed,
        "width": width,
        "height": height,
        "duration_sec": meta["duration_sec"],
    }
    print(json.dumps(result, ensure_ascii=False, indent=2), flush=True)
    return result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--filename", required=True)
    ap.add_argument("--save-dir", default=str(ROOT / "assets" / "images" / "act1_v2"))
    ap.add_argument("--width", type=int, default=2560)
    ap.add_argument("--height", type=int, default=1440)
    ap.add_argument("--seed", type=int, default=-1)
    ap.add_argument("--prompt-file", required=True)
    args = ap.parse_args()

    prompt = Path(args.prompt_file).read_text(encoding="utf-8").strip()
    generate(
        prompt=prompt,
        save_dir=Path(args.save_dir),
        filename=args.filename,
        width=args.width,
        height=args.height,
        seed=args.seed if args.seed >= 0 else None,
    )


if __name__ == "__main__":
    main()
