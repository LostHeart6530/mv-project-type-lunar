"""Batch generator for Type Lunar MV - v2 Master Polish Set (13 artworks @ 2560x1440).

Strictly obeys:
  - Project-local ResultMoss_00271_.png workflow (no global plugin modification)
  - Wing Restraint Rule: wings ONLY on v2_act1_01_silver_cage (literal caged bird),
    clean wingless portraits/action shots on all other 12 shots
  - No pink-inner-ear drift, no foreshortened fist/hand traps
  - Preserves all v1 raw files untouched in their original folders (saves here to assets/images/v2_polish/)
"""

import argparse
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate_mv_art import COMFY_URL, ROOT, generate

SAVE_DIR = ROOT / "assets" / "images" / "v2_polish"

REISEN_BASE = (
    "Reisen Udongein Inaba from Touhou Project, a slender teenage girl with waist-length "
    "straight pale lavender-purple hair, long upright pale-lavender rabbit ears, fair skin, "
    "and luminous crimson-red eyes"
)

COLLAR_OUTFIT = (
    "wearing an ivory pleated high-collar chiffon blouse, a flowing crimson satin neck ribbon, "
    "and a deep midnight-navy velvet bodice trimmed with fine silver crescent embroidery"
)

FULL_DRESS = (
    "wearing a lunar ballerina dress with an ivory pleated high-collar blouse, a flowing crimson "
    "satin neck ribbon, a deep midnight-navy velvet corset bodice with silver crescent embroidery, "
    "an airy multi-layered sheer ivory and midnight-blue skirt, white stockings, and black buckled shoes"
)

ARTWORKS = [
    # 01. Act 1 opening cage redraw — feet & legs cleanly curled ENTIRELY INSIDE the birdcage!
    (
        "v2_act1_01_silver_cage",
        201011,
        (
            f"Wide cinematic nocturnal scene inside a silent dark moonlit bamboo forest veiled in silver mist. "
            f"Suspended near the center-left hangs a large, spacious ornate antique silver wrought-iron birdcage "
            f"with curved vertical bars and a domed filigree top. {REISEN_BASE}, {FULL_DRESS}, sits completely "
            f"enclosed inside the spacious round base of the birdcage, curling her knees up gently toward her chest "
            f"with both black buckled shoes, white stockings, and her flowing skirt tucked neatly and entirely inside "
            f"the cage interior behind the silver bars, hands resting lightly on her knees. Her luminous pale "
            f"silver-white feathered wings fold softly inward around her shoulders inside the dome of the cage. "
            f"Cold silver moonlight slants diagonally down through dark bamboo silhouettes, casting delicate cage-bar "
            f"shadows across her face and dress, while loose silver-white and crimson-tipped feathers drift silently "
            f"in the dark night air around the cage."
        ),
    ),
    # 02. R-01: Act 4 負けない力に — fierce close-up portrait, NO wings, NO awkward fist!
    (
        "v2_act4_02_unyielding_closeup",
        204022,
        (
            f"Dramatic razor-sharp shoulder-up close-up portrait seen from a slight heroic low angle against a "
            f"turbulent cobalt-blue and deep indigo night sky torn by luminous crimson-gold sparks. {REISEN_BASE}, "
            f"{COLLAR_OUTFIT}, turning her head decisively toward the camera with fiercely glowing ruby-red eyes, "
            f"resolute brows, and determined parted lips. Gale-force wind sweeps her waist-length pale lavender hair "
            f"and long crimson satin ribbon dynamically across the frame, crisp silver-cyan backlight tracing her "
            f"cheek, jaw, collar, and upright pale-lavender rabbit ears while glowing scarlet energy trails streak "
            f"through the dark sky behind her."
        ),
    ),
    # 03. R-10: Act 5 生きている現在こそ / 戦う時になる — dynamic wingless battle-rise close-medium!
    (
        "v2_act5_04_battle_rise_closeup",
        205044,
        (
            f"Dynamic Dutch-angle medium-close action portrait surging upward from dark twilight shadows into a "
            f"breaking crimson-and-cobalt dawn sky. {REISEN_BASE}, {COLLAR_OUTFIT}, leaning forward with fierce "
            f"awakened determination and intensely glowing crimson eyes fixed ahead. Her pale lavender hair and long "
            f"crimson satin neck ribbon whip dramatically across the frame in rushing wind, while luminous silver "
            f"crescent light rings, fine glowing scarlet sparks, and crisp golden-red rim light ignite around her "
            f"shoulders against the clearing storm clouds."
        ),
    ),
    # 04. R-07: Act 5 共に歩もう愛おしい / あなたとなら — warm golden-dawn shoulder-up smile, NO messy hands!
    (
        "v2_act5_05_reach_warm_closeup",
        205055,
        (
            f"Intimate warm golden-dawn shoulder-up close-up portrait bathed in luminous morning sunshine. "
            f"{REISEN_BASE}, {COLLAR_OUTFIT}, glancing gently back over her shoulder directly toward the viewer "
            f"with a tender, affectionate, heartfelt smile and soft shimmering crimson eyes. Radiant golden sunrise "
            f"beams filter through drifting strands of pale lavender hair and her fluttering scarlet satin ribbon, "
            f"with warm peach-gold clouds, soft pearlescent light flares, and dreamy golden bokeh glowing behind her."
        ),
    ),
    # 05. R-08: Act 5 色鮮やかに咲かせ / 幸せの花を — lush blooming flowers close-up portrait, NO wings!
    (
        "v2_act5_07_flowers_bloom_closeup",
        205077,
        (
            f"Sumptuous sunlit close-up portrait framed through a rich foreground veil of blooming vivid crimson "
            f"spider lilies, pure ivory lilies, delicate lavender blossoms, and softly out-of-focus drifting flower "
            f"petals. {REISEN_BASE}, {COLLAR_OUTFIT}, smiling radiantly slightly off-center with bright joyful "
            f"crimson eyes and wind-kissed pale lavender hair illuminated by warm golden backlight. Sparkling "
            f"sunlit pollen dust and colorful petals dance across a luminous pastel azure and warm peach morning sky."
        ),
    ),
    # 06. R-11: Act 5 凍てついた雨を抜け — crisp high-speed ice-rain medium-close dash, NO wings!
    (
        "v2_act5_08_frozen_rain_closeup",
        205088,
        (
            f"Exhilarating high-speed 24mm dynamic medium-close shot plunging straight forward through a torrential "
            f"freezing rainstorm. {REISEN_BASE}, {COLLAR_OUTFIT}, surging fearlessly toward the camera with sharp "
            f"focused crimson eyes and unwavering resolve, damp pale lavender hair and vivid scarlet neck ribbon "
            f"streaming furiously backward in the rushing gale. Crystalline icy raindrops, razor-sharp diagonal rain "
            f"streaks, and flashing silver-blue water spray explode radially past the lens against a stormy sapphire sky."
        ),
    ),
    # 07. R-02: Act 6 04:08 冷たい風の中で — extreme blizzard close-up portrait (NO wings)!
    (
        "v2_act6_02_cold_wind_closeup",
        206022,
        (
            f"Breathtaking extreme emotional close-up portrait in the middle of a howling nocturnal snowstorm. "
            f"{REISEN_BASE}, {COLLAR_OUTFIT}, framed closely from chest up as biting icy wind sweeps pale lavender "
            f"hair strands and her vivid crimson ribbon across her cheek. Tiny glistening snowflakes rest on her "
            f"bangs and long eyelashes, her luminous ruby-red eyes reflecting cold silver starlight with quiet "
            f"unbroken strength. Swirling luminous snow crystals, frosted mist, and crisp cold moonlight carve "
            f"dramatic highlights across her face against a deep winter sapphire sky."
        ),
    ),
    # 08. R-03: Act 6 04:11 孤独を海に沈めてく — ethereal underwater upward close-up portrait (NO wings)!
    (
        "v2_act6_03_deep_sea_closeup",
        206033,
        (
            f"Ethereal serene underwater close-up portrait viewed from slightly above as {REISEN_BASE}, "
            f"{COLLAR_OUTFIT}, floats weightlessly beneath a crystal-clear deep midnight-sapphire ocean. "
            f"Shimmering silver-cyan caustic sunlight ribbons ripple delicately across her fair cheek, bangs, and "
            f"wide glistening crimson eyes gazing peacefully upward toward the distant water surface. Weightless "
            f"pale lavender hair billows softly around her face alongside rising streams of luminous silver air "
            f"bubbles and glowing cyan water motes."
        ),
    ),
    # 09. R-04: Act 6 04:14 追い続けた思いを / 負けない力に — blazing crimson-gold close-up portrait (NO wings)!
    (
        "v2_act6_04_unyielding_flame_closeup",
        206044,
        (
            f"Blazing high-tension dramatic close-up portrait bursting with triumphant crimson and molten-gold "
            f"firelight. {REISEN_BASE}, {COLLAR_OUTFIT}, lifting her face in a commanding three-quarter angle with "
            f"vivid ruby-red eyes reflecting brilliant golden-crimson flames and fierce unbreakable willpower. "
            f"Swirling glowing embers, rising amber sparks, and wind-tossed pale lavender hair catch razor-sharp "
            f"warm golden-red rim lighting against a deep stormy indigo and glowing scarlet sky."
        ),
    ),
    # 10. R-09: Act 6 04:21 暗闇を乗り越えて / 永遠の愛を求める — starry galaxy intimate close-up (NO wings)!
    (
        "v2_act6_05_eternal_love_closeup",
        206055,
        (
            f"Transcendent intimate close-up portrait framed against a breathtaking endless indigo starry galaxy "
            f"melting gently into warm rose-gold dawn mist. {REISEN_BASE}, {COLLAR_OUTFIT}, gazing directly into "
            f"the lens with tender, deeply emotional, slightly glistening crimson eyes and a soft devoted smile. "
            f"Tiny shooting stars and shimmering silver stardust reflect inside her irises while gentle rose-gold "
            f"celestial rim light illuminates her cheek, fluttering pale lavender hair, and silver crescent collar."
        ),
    ),
    # 11. R-12: Act 6 04:40 色鮮やかに咲かせ / 幸せの花を咲かせ — ecstatic blooming flowers close-medium (NO wings)!
    (
        "v2_act6_08_flowers_cosmos_closeup",
        206088,
        (
            f"Ecstatic radiant low-angle medium-close portrait enveloped in a boundless sky overflowing with "
            f"millions of airborne blooming flowers in brilliant morning sunlight. {REISEN_BASE}, {COLLAR_OUTFIT}, "
            f"tilting her head joyfully skyward with a radiant sunlit smile and sparkling crimson eyes as her pale "
            f"lavender hair and scarlet ribbon dance in the breeze. Vivid crimson spider lilies, ivory lilies, "
            f"golden roses, lavender hydrangeas, and luminous sakura petals swirl dramatically across both foreground "
            f"bokeh and the clear azure-and-peach sky."
        ),
    ),
    # 12. R-05: Act 6 04:47 凍てついた雨を抜け / まっすぐ前に突き進め — dark freezing rainstorm + crack of dawn!
    (
        "v2_act6_09_storm_rain_rush",
        206099,
        (
            f"Gripping dramatic medium-close action portrait surging fiercely forward through a dark freezing "
            f"downpour beneath heavy slate-blue storm clouds. {REISEN_BASE}, {COLLAR_OUTFIT}, charging straight ahead "
            f"with intense resolute crimson eyes, rain-slicked pale lavender hair and vivid crimson ribbon whipping "
            f"wildly in the icy gale as dense diagonal sheets of silver freezing rain slash across the frame. "
            f"Directly ahead of her gaze, a dramatic sharp fissure splits the dark storm clouds, pouring a brilliant "
            f"shaft of warm golden dawn light across her wet cheek and eyes."
        ),
    ),
    # 13. R-06: Act 6 04:53 悲しみと憂いさえ / すべてを振り払ってゆけ — ultimate dawn smile close-up!
    (
        "v2_act6_10_dawn_smile_closeup",
        206101,
        (
            f"Unforgettable transcendent close-up portrait at radiant sunrise high above a luminous sea of sunlit "
            f"morning clouds. {REISEN_BASE}, {COLLAR_OUTFIT}, facing the camera with the purest, gentlest, serene "
            f"tear-free smile of total liberation as soft golden morning breeze lifts her pale lavender hair and "
            f"flowing crimson satin ribbon. Warm golden-rose sunrise rim light illuminates her eyelashes, fair cheek, "
            f"and clear luminous crimson eyes, while a few delicate translucent white feathers drift peacefully out "
            f"of focus across the glowing dawn horizon behind her."
        ),
    ),
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--start", type=int, default=0)
    ap.add_argument("--end", type=int, default=len(ARTWORKS))
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    # Fast 2-second preflight connectivity check
    urllib.request.urlopen(f"{COMFY_URL}/system_stats", timeout=2.0).read()

    SAVE_DIR.mkdir(parents=True, exist_ok=True)
    subset = ARTWORKS[args.start : args.end]
    print(f"=== v2 Master Polish Batch: [{args.start}:{args.end}] ({len(subset)} images) ===", flush=True)

    for idx, (name, seed, prompt) in enumerate(subset, start=args.start):
        out_png = SAVE_DIR / f"{name}.png"
        if out_png.exists() and not args.force:
            print(f"[{idx+1}/{len(ARTWORKS)}] SKIP existing: {name}.png", flush=True)
            continue
        print(f"\n[{idx+1}/{len(ARTWORKS)}] Generating {name} (seed={seed}) ...", flush=True)
        generate(
            prompt=prompt,
            save_dir=SAVE_DIR,
            filename=name,
            width=2560,
            height=1440,
            seed=seed,
        )
    print("\n=== v2 Master Polish Batch Complete ===", flush=True)


if __name__ == "__main__":
    main()
