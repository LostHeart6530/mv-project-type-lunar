"""Batch generator for Type Lunar MV - Act 6 Finale (11 varied-angle 2560x1440 artworks).

Follows every single lyric motif closely with a 4-stage emotional escalation:
  F1: Finger Gun (same blazing blood-moon corona sky as Act 5 E12!) -> BANG into double Chorus!
  F2: Cold wind blizzard snowfield ("冷たい風の中で")
  F3: Sinking solitude deep underwater ("孤独を海に沈めてく")
  F4: Unyielding blazing power rising from darkness ("追い続けた思いを / 負けない力に")
  F5: Eternal love starlight sanctuary ("暗闇を乗り越えて / 永遠の愛を求める")
  F6: Singing toward the vast sky close-up ("私だけの歌声 / 大空を響き渡れ")
  F7: Golden sunlit sea of clouds embrace ("叢雲を飛び越えて / 優しさを手に握りしめ")
  F8: Grand blooming paradise sky of flowers ("色鮮やかに咲かせ / 幸せの花を咲かせ")
  F9: Rainbow sun-shower breakthrough ("凍てついた雨を抜け / まっすぐ前に突き進め")
  F10: Ultimate sunlit sky wing liberation ("悲しみと憂いさえ / すべてを振り払ってゆけ")
  F11: Open empty silver birdcage at dawn ("「かごめかごめ」" full-circle epilogue!)
"""

import argparse
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate_mv_art import COMFY_URL, ROOT, generate

SAVE_DIR = ROOT / "assets" / "images" / "act6"

REISEN_BASE = (
    "Reisen Udongein Inaba from Touhou Project, a slender teenage girl with waist-length "
    "straight pale lavender-purple hair, long upright pale-lavender rabbit ears, fair skin, "
    "and luminous crimson-red eyes"
)

BATTLE_DRESS = (
    "wearing a sleek lunar combat-ballerina tailcoat dress with an ivory pleated high-collar blouse, "
    "a long billowing crimson satin neck ribbon, a deep obsidian-navy velvet swallowtail corset jacket "
    "trimmed with fine silver crescent filigree and silver-laced cuffs, an asymmetrical layered sheer "
    "ivory and dark-navy battle skirt, white thigh-high stockings, and black buckled ankle boots"
)

SERENE_DRESS = (
    "wearing an ethereal lunar ballerina dress with an ivory pleated high-collar chiffon blouse, "
    "a long flowing crimson satin neck ribbon, a midnight-navy velvet corset bodice with delicate "
    "silver crescent embroidery, and an airy multi-layered sheer ivory and midnight-blue tulle skirt"
)

ARTWORKS = [
    (
        "act6_01_finger_gun_bang",
        106011,
        (
            f"Extreme dramatic 24mm foreshortened close-up matching a monumental burning blood-red full moon "
            f"ringed by a radiant golden-white solar corona filling the entire dark sky behind her. "
            f"{REISEN_BASE}, {BATTLE_DRESS}, with huge glowing silver-white feathered wings spread wide behind "
            f"her shoulders and crimson-gold embers swirling upward. Looking directly into the camera with a "
            f"fearless, commanding, slightly proud smirk and fiercely glowing crimson eyes, she aims her right "
            f"hand straight toward the viewer in a crisp iconic finger-gun pose — thumb raised upright, index "
            f"finger pointing directly forward at the lens, remaining three fingers curled cleanly into her palm — "
            f"with a bright concentrated spark of crimson-gold lunar energy igniting right at her pointing fingertip. "
            f"Blazing red-gold backlight, swirling luminous white and scarlet feathers."
        ),
    ),
    (
        "act6_02_cold_wind_blizzard",
        106022,
        (
            f"Sweeping wide cinematic shot across a vast desolate snowfield under a howling nocturnal blizzard. "
            f"{REISEN_BASE}, {BATTLE_DRESS}, standing resolute near the center-left in ankle-deep windswept snow, "
            f"her large pale silver-white feathered wings half-spread to brace against the biting gale. Her long "
            f"pale lavender hair, long crimson satin ribbon, and sheer layered skirt whip fiercely horizontally "
            f"across the frame in the freezing wind. Diagonal torrents of luminous snowflakes, swirling icy mist, "
            f"and distant dark silhouette pine peaks under a cold silver-blue winter moon sky, dramatic stark "
            f"contrast between pristine snow, deep slate shadows, and her vivid crimson ribbon and eyes."
        ),
    ),
    (
        "act6_03_sinking_solitude_abyss",
        106033,
        (
            f"Ethereal serene underwater wide-medium shot deep beneath a crystal-clear midnight-blue ocean. "
            f"Shafts of shimmering silver-cyan sunlight pierce down from the distant rippled water surface far above. "
            f"{REISEN_BASE}, {SERENE_DRESS}, suspended gracefully weightless in mid-water as she rises gently upward "
            f"toward the light, her lavender hair, translucent sheer skirt, and soft white feathered wings floating "
            f"buoyantly around her. Opening her palms peacefully, she releases shattered fragments of a broken silver "
            f"birdcage, dark chains, and dusky feathers that sink silently downward into the pitch-black ocean abyss "
            f"below. Streams of glistening silver air bubbles and tiny bioluminescent particles drift upward around her."
        ),
    ),
    (
        "act6_04_unyielding_flame_rise",
        106044,
        (
            f"Explosive low-angle dynamic action shot bursting upward from parted dark ocean mist into a blazing "
            f"twilight sky. {REISEN_BASE}, {BATTLE_DRESS}, surging skyward in a powerful ascending arc as water "
            f"droplets around her transform into luminous golden-crimson sparks. Her massive multi-layered white "
            f"feathered wings blaze with radiant white-gold and scarlet aura at every feather edge, her crimson eyes "
            f"burning with unbreakable resolve as she gazes fiercely upward. Columns of rising amber and crimson "
            f"light beams shatter the dark storm clouds overhead, dramatic cinematic energy trails and flying feathers."
        ),
    ),
    (
        "act6_05_eternal_love_starlight",
        106055,
        (
            f"Poetic intimate medium shot framed against a breathtaking endless starry nebula where deep night sky "
            f"melts into warm rose-gold dawn. {REISEN_BASE}, {SERENE_DRESS}, standing upon a shimmering reflective "
            f"celestial mirror of starlight, her translucent luminous silver-white feathered wings softly embracing "
            f"her in a gentle glowing halo. Turning gracefully toward the camera with tender, deeply emotional crimson "
            f"eyes filled with longing and devotion, she cradles a small warm glowing sphere of rose-gold starlight "
            f"gently near her heart with both hands. Cascading stardust rivers, soft luminous bokeh, transcendent warmth."
        ),
    ),
    (
        "act6_06_singing_heaven_closeup",
        106066,
        (
            f"Breathtaking emotional upward close-up portrait capturing pure musical ecstasy. {REISEN_BASE}, "
            f"{SERENE_DRESS}, tilting her face slightly upward toward a vast luminous dawn sky with parted lips "
            f"singing passionately from the bottom of her heart, bright radiant crimson eyes shimmering with joyous "
            f"emotion. Wind sweeps her pale lavender hair across the frame while her gleaming white feathered wings "
            f"frame the lower edges. Delicate ribbons of glowing golden light, shimmering musical starlight rings, "
            f"and drifting ivory feathers radiate outward from her into the boundless sapphire and gold heaven."
        ),
    ),
    (
        "act6_07_golden_clouds_embrace",
        106077,
        (
            f"Radiant warm golden-hour medium-wide shot floating peacefully above an infinite gleaming ocean of "
            f"sunlit cream and rose-gold clouds. {REISEN_BASE}, {SERENE_DRESS}, hovering effortlessly in warm morning "
            f"sunbeams with her magnificent grand pure-white feathered wings fully spread wide like an angel catching "
            f"the sunrise. She clasps both hands tenderly over her heart with a genuinely radiant, carefree, luminous "
            f"smile, her crimson ribbon fluttering gently in the warm breeze. Brilliant golden sunbeams break over "
            f"the horizon behind her, bathing every feather and strand of lavender hair in celestial rim light."
        ),
    ),
    (
        "act6_08_paradise_flowers_cosmos",
        106088,
        (
            f"Grand ecstatic wide panoramic climax in a boundless floating sky paradise overflowing with millions of "
            f"blooming flowers suspended in radiant sunlight. {REISEN_BASE}, {SERENE_DRESS}, dancing freely mid-air "
            f"with her arms open wide and immense gleaming white feathered wings fully outstretched in pure liberation. "
            f"Vast swirling waves of vivid crimson spider lilies, ivory lilies, lavender hydrangeas, golden roses, "
            f"and glowing sakura blossoms burst across the entire sunlit azure and peach-gold sky, with prismatic lens "
            f"flares, shimmering pollen stardust, and soaring white feathers celebrating total freedom."
        ),
    ),
    (
        "act6_09_rainbow_rain_breakthrough",
        106099,
        (
            f"High-speed exhilarating dynamic diagonal shot bursting forward through a glittering sunlit rainbow "
            f"sun-shower. {REISEN_BASE}, {BATTLE_DRESS}, surging straight forward with tremendous momentum and joyful "
            f"determination, her gleaming silver-white feathered wings slicing cleanly through a curtain of sparkling "
            f"raindrops illuminated by brilliant golden sunlight. Every shattered raindrop refracts into dazzling "
            f"prismatic rainbow light arcs and diamond-bright water mist against a clearing cobalt sky with a vivid "
            f"double rainbow spanning the horizon."
        ),
    ),
    (
        "act6_10_final_liberation_wings",
        106101,
        (
            f"Monumental ultra-wide sunlit sky panorama seen from below as {REISEN_BASE}, {SERENE_DRESS}, ascends "
            f"high into the brilliant open heavens, her colossal luminous pure-white feathered wings spanning triumphantly "
            f"across the radiant blue-and-gold sky. Behind her trailing wake, the very last wisps of dark crimson mist "
            f"dissolve completely into sparkling golden dust and drifting snow-white feathers. Pure soaring serenity, "
            f"crystalline morning light, vast joyful open horizon."
        ),
    ),
    (
        "act6_11_empty_open_cage_dawn",
        106112,
        (
            f"Quiet, poetic, hauntingly beautiful wide cinematic epilogue echoing the very first scene. Inside a "
            f"tranquil bamboo grove bathed in soft pale silver-rose dawn light after the long night, an ornate antique "
            f"silver wrought-iron birdcage sits resting gently on a mossy stone pedestal at center-left — its wrought-iron "
            f"door swung completely wide open, the cage entirely empty. Inside the open cage floor rests only a single "
            f"luminous pure-white feather with a delicate crimson tip beside one blooming red spider lily. Gentle streams "
            f"of loose white feathers drift upward from the open door toward a clear luminous dawn sky where a faint "
            f"distant silhouette of bright white wings fades peacefully into the horizon. Serene stillness, silver mist, "
            f"poetic full-circle closure."
        ),
    ),
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--start", type=int, default=0)
    ap.add_argument("--end", type=int, default=len(ARTWORKS))
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    # Fast 2-second preflight connectivity check so sandbox block fails cleanly & immediately
    urllib.request.urlopen(f"{COMFY_URL}/system_stats", timeout=2.0).read()

    SAVE_DIR.mkdir(parents=True, exist_ok=True)
    subset = ARTWORKS[args.start : args.end]
    print(f"=== Act 6 Finale Batch Generation: [{args.start}:{args.end}] ({len(subset)} images) ===", flush=True)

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
    print("\n=== Act 6 Batch Complete ===", flush=True)


if __name__ == "__main__":
    main()
