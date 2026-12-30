"""Batch generator for Type Lunar MV - Act 5 (12 varied-angle 2560x1440 artworks).

Supports resume (skips existing PNGs unless --force) and range selection (--start / --end)
so we can generate cleanly in controlled batches against local ComfyUI.
"""

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate_mv_art import ROOT, generate

SAVE_DIR = ROOT / "assets" / "images" / "act5"

REISEN_BASE = (
    "Reisen Udongein Inaba from Touhou Project, a slender teenage girl with waist-length "
    "straight pale lavender-purple hair, long upright pale-lavender rabbit ears, fair skin, "
    "and luminous crimson-red eyes"
)

LUNAR_DRESS = (
    "wearing a bespoke lunar gothic-ballerina dress with an ivory pleated high-collar chiffon blouse, "
    "a long fluttering crimson satin neck ribbon, a midnight-navy velvet corset bodice with delicate "
    "silver crescent embroidery, an asymmetrical sheer ivory and midnight-navy layered tulle skirt, "
    "sheer flared sleeves with silver filigree cuffs, white thigh-high stockings, and black strap shoes"
)

BATTLE_DRESS = (
    "wearing a sleek lunar combat-ballerina tailcoat dress with an ivory pleated high-collar blouse, "
    "a long billowing crimson satin neck ribbon, a deep obsidian-navy velvet swallowtail corset jacket "
    "trimmed with fine silver crescent filigree and silver-laced cuffs, an asymmetrical layered sheer "
    "ivory and dark-navy battle skirt, white thigh-high stockings, and black buckled ankle boots"
)

WINGS_BASE = (
    "sculpted multi-layered pale silver-white feathered angel wings spreading from her back, "
    "with delicate loose luminous white and crimson-tipped feathers drifting in the air"
)

ARTWORKS = [
    (
        "act5_01_archive_prism_interlude",
        105011,
        (
            f"Tilted wide-angle architectural composition inside an endless obsidian-dark hall of floating "
            f"shattered glass mirrors and silver astronomical wireframe rings. {REISEN_BASE}, {LUNAR_DRESS}, "
            f"with {WINGS_BASE}. She is suspended mid-turn at a dynamic diagonal tilt among dozens of sharp "
            f"floating mirror shards that reflect cold silver moonlight and glowing crimson lunar arcs. Her "
            f"long crimson ribbon whips forward toward the camera in strong foreshortening while pale feathers "
            f"scatter across the dark mirrored floor. Stark nocturnal studio rim lighting, sharp silver highlights "
            f"and deep crimson reflections against pure obsidian shadows."
        ),
    ),
    (
        "act5_02_abyss_cliff_wide",
        105022,
        (
            f"Steep high-angle bird's-eye panoramic shot looking down over the crumbling stone edge of a vast "
            f"midnight abyss filled with sunken ruined silver birdcages and fractured antique clock faces. "
            f"Small and solitary near the left cliff rim, {REISEN_BASE}, {LUNAR_DRESS}, with her pale silver-white "
            f"feathered wings folded tightly and drooping around her shoulders as she sits with knees drawn up, "
            f"looking down into the dark chasm. Far below in the misty black abyss, a fractured blood-red crescent "
            f"moon reflects faintly on still dark water. Cold nocturnal mist, drifting pale feathers, deep melancholy "
            f"negative space across the upper right."
        ),
    ),
    (
        "act5_03_regret_hand_macro",
        105033,
        (
            f"Extreme intimate 85mm close-up portrait framed tightly on the face of {REISEN_BASE}. "
            f"She tilts her head slightly in quiet sorrow, raising one slender pale hand with delicate fingers "
            f"lightly covering her left cheek and left eye. Wind-tousled strands of pale lavender hair fall across "
            f"her nose bridge and fingers. Her uncovered right crimson-red eye glows vividly with raw vulnerability "
            f"and unshed grief, a single clear silver tear rolling down her lower lashes, reflecting faint crimson "
            f"moonlight and tiny glass glints. Softly blurred dark midnight background with an out-of-focus white "
            f"feather drifting across the foreground edge, delicate cool silver rim light."
        ),
    ),
    (
        "act5_04_present_battle_rise",
        105044,
        (
            f"Dramatic low-angle 24mm worm's-eye view with intense foreshortening as {REISEN_BASE} leaps skyward "
            f"in fierce awakening, {BATTLE_DRESS}. Her enormous multi-layered pale silver-white feathered wings "
            f"explode wide open behind her, wingtips igniting with glowing crimson and warm amber-gold dawn rim light. "
            f"With a resolute fearless gaze looking down toward the camera, she sweeps one graceful arm diagonally "
            f"forward, tracing a blazing ring of intricate crimson geometric lunar sigils and light trails across the "
            f"air. Storm clouds part behind her into deep indigo sky and burning gold-crimson sunrise shafts, loose "
            f"glowing feathers bursting outward radially."
        ),
    ),
    (
        "act5_05_reach_hand_warm",
        105055,
        (
            f"Intimate first-person close-up bathed in warm golden dawn backlight. {REISEN_BASE}, {BATTLE_DRESS}, "
            f"with soft glowing pale silver-white feathered wings catching warm amber sunbeams behind her shoulders. "
            f"Leaning gently forward with a tender, relieved, radiant smile and bright crimson eyes filled with warmth "
            f"and trust, she extends her slender right hand palm-up gracefully toward the viewer in natural relaxed "
            f"foreshortening, inviting the viewer to take her hand, while her left hand brushes windblown lavender hair "
            f"beside her cheek. Luminous golden-peach morning clouds, sunlit floating white feathers, sparkling dust "
            f"motes, soft cinematic halation."
        ),
    ),
    (
        "act5_06_soar_clouds_wide",
        105066,
        (
            f"Sweeping ultra-wide aerial Dutch-angle panorama high above a vast ocean of towering indigo and silver "
            f"cumulonimbus storm clouds splitting open to reveal a radiant sunrise horizon. {REISEN_BASE}, {BATTLE_DRESS}, "
            f"with magnificent fully outstretched silver-white feathered wings soaring steeply upward and diagonally across "
            f"the cloud peaks like a comet. Her long lavender hair, flowing crimson satin ribbon, and sheer layered skirt "
            f"stream dynamically behind her in the rushing high-altitude wind. Dramatic shafts of warm golden sunlight "
            f"pierce through the breaking clouds, illuminating trails of sparkling white feathers and silver stardust "
            f"across the immense sky."
        ),
    ),
    (
        "act5_07_flowers_bloom_closeup",
        105077,
        (
            f"Dynamic swirling slightly overhead medium close-up surrounded by an exuberant vortex of blooming flowers "
            f"suspended in bright sunlit air. {REISEN_BASE}, {BATTLE_DRESS}, with soft luminous white feathered wings "
            f"framing her in a crescent arc. She opens her arms slightly and looks upward with a joyful serene expression "
            f"as vivid crimson spider lilies, ivory camellias, pale lavender hyacinths, golden-centered blossoms, and "
            f"dew-kissed petals spiral vibrantly around the foreground and frame edges. Clear azure and warm sunrise sky "
            f"behind her, rich crystalline daylight, sparkling pollen motes, joyful blooming splendor."
        ),
    ),
    (
        "act5_08_frozen_rain_dash",
        105088,
        (
            f"Extreme 20mm wide-angle foreshortened head-on aerial dash straight toward the camera through a tempest "
            f"of slashing luminous freezing rain. {REISEN_BASE}, {BATTLE_DRESS}, leaning low in an aerodynamic full-speed "
            f"forward charge directly at the viewer, her large pale silver-white wings swept sharply backward like sleek "
            f"blades slicing the gale. Rain-glossed strands of lavender hair and her crimson satin ribbon whip furiously "
            f"behind her, her luminous crimson eyes locked forward with fierce unwavering determination. Millions of "
            f"slanted ice-blue crystal rain streaks shatter into glowing prismatic spray rings and shockwave mist "
            f"around her shoulders against a dramatic deep slate-blue storm sky."
        ),
    ),
    (
        "act5_09_sweep_sorrow_wings",
        105099,
        (
            f"Wide high-energy sweeping action medium shot catching a powerful mid-air turn. {REISEN_BASE}, {BATTLE_DRESS}, "
            f"pivoting dynamically in the center of a parting tempest as she sweeps her arms and immense silver-white "
            f"feathered wings in a grand horizontal arc. The shockwave of her wing-sweep shatters lingering dark shadows, "
            f"crimson thorns, and rain curtains on the left side of the frame into dissolving silver stardust, while "
            f"revealing a blazing crimson-gold and clear twilight sky breaking wide open on the right. Dramatic motion "
            f"lines of wind, ribbons, and luminous feathers."
        ),
    ),
    (
        "act5_10_acid_lunatic_profile",
        105101,
        (
            f"Razor-sharp avant-garde fashion-editorial close-up side profile against a pure pitch-black void. "
            f"{REISEN_BASE}, wearing the high-collar ivory chiffon blouse and crimson satin ribbon, pale silver feathers "
            f"rising behind her shoulder. Captured in crisp side profile with one intensely luminous crimson eye glancing "
            f"sharply sideways toward the camera, fine concentric crimson light rings glowing inside her iris. Floating "
            f"around her profile are razor-thin shattered mirror triangles, crisp glowing crimson geometric arc reticles, "
            f"and drifting ivory feathers. Stark high-contrast chiaroscuro silver rim lighting and vivid isolated crimson "
            f"accents."
        ),
    ),
    (
        "act5_11_zero_gravity_prism",
        105112,
        (
            f"Surreal inverted zero-gravity wide-medium shot in an infinite nocturnal starlit space traversed by fine "
            f"luminous silver 3D coordinate grid lines. {REISEN_BASE}, {LUNAR_DRESS}, floating weightlessly upside-down "
            f"at a graceful diagonal angle as if adrift in deep lunar space, her waist-length pale lavender hair, crimson "
            f"ribbon, and translucent tulle skirt billowing freely outward in zero gravity, pale silver-white feathered "
            f"wings floating open in serene suspension. Glowing ruby-red crescent prisms, antique silver clockwork rings, "
            f"and suspended luminous water droplets drift gently around her in the dark cosmos."
        ),
    ),
    (
        "act5_12_crimson_moon_oath",
        105123,
        (
            f"Monumental low-angle heroic close-up filled with overwhelming dramatic scale. An immense burning blood-red "
            f"full moon ringed by a radiant golden-white solar corona fills the entire sky behind her. Silhouetted by "
            f"brilliant red-gold rim light at the center foreground, {REISEN_BASE}, {BATTLE_DRESS}, stands tall looking "
            f"fiercely upward and slightly toward the camera, pressing one slender hand firmly over her heart while her "
            f"massive silver-white feathered wings spread wide to both edges of the frame, glowing crimson and gold along "
            f"every feather tip. A tempest of luminous white and scarlet feathers spirals upward into the blazing sky."
        ),
    ),
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--start", type=int, default=0, help="Start index (inclusive, 0-based)")
    ap.add_argument("--end", type=int, default=len(ARTWORKS), help="End index (exclusive)")
    ap.add_argument("--force", action="store_true", help="Overwrite existing images")
    args = ap.parse_args()

    SAVE_DIR.mkdir(parents=True, exist_ok=True)
    subset = ARTWORKS[args.start : args.end]
    print(f"=== Act 5 Batch Generation: indices [{args.start}:{args.end}] ({len(subset)} images) ===", flush=True)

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
    print("\n=== Batch Complete ===", flush=True)


if __name__ == "__main__":
    main()
