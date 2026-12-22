#!/usr/bin/env bash
set -euo pipefail
# Original generated key pose atlases, cut and assembled at whole pixels.
# Input file paths: idle PNG, move atlas, skill/burst atlas, KO/revive atlas, victory atlas, contact atlas.
# Usage: bash build_phase8_pilot.sh idle.png move.png skill.png ko.png victory.png contact.png output-dir
idle=$1; move=$2; skill=$3; ko=$4; victory=$5; contact=$6; out=$7
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
mkdir -p "$out"
# Coordinates crop the actual isolated silhouettes, not an assumed equal grid.
# Pose scale preserves aspect ratio, then anchors the bottom of each sprite to y=88.
pose(){
 local src=$1 crop=$2 scale=$3 x=$4 bottom=$5 name=$6
 convert "$src" -crop "$crop" +repage -channel A -threshold 65% +channel -filter point -resize "$scale%" PNG32:"$tmp/crop.png"
 local h y
 h=$(identify -format '%h' "$tmp/crop.png"); y=$((bottom+1-h))
 convert -size 96x96 xc:none "$tmp/crop.png" -geometry "$(printf '%+d%+d' "$x" "$y")" -compose over -composite PNG32:"$tmp/$name.png"
}
convert "$idle" -crop 96x96+0+0 +repage -channel A -threshold 50% +channel PNG32:"$tmp/I.png"
# Dash, land, brake, recoil.
pose "$move" 315x342+82+131 21 9 88 M0
pose "$move" 431x370+505+103 19 2 88 M1
pose "$move" 446x374+1035+43 19 4 78 M2
pose "$move" 446x374+1035+43 19 7 76 M3
pose "$move" 377x361+47+616 20 5 88 M4
pose "$move" 422x393+557+584 19 2 88 M5
pose "$move" 399x401+1085+577 20 6 88 H1
pose "$move" 399x401+1085+577 20 4 88 H0
# Gather, wind-up, thrust, overhead, strike and follow through.
pose "$skill" 282x354+71+43 23 10 88 S0
pose "$skill" 334x333+468+64 23 5 88 S1
pose "$skill" 316x355+882+42 23 8 88 S2
pose "$skill" 482x312+1275+85 18 2 88 S3
pose "$skill" 268x410+79+444 21 12 88 B0
pose "$skill" 310x376+421+478 22 1 88 B1
# Upright separately generated contact sprite, calibrated near prescribed weapon-tip anchors.
pose "$contact" 721x666+104+130 10 7 88 S4
pose "$contact" 721x666+104+130 10.5 1 88 B2
pose "$contact" 724x664+940+130 12 3 88 B4
pose "$skill" 407x309+1311+545 20 4 88 B3
# Collapse and recovery.
pose "$ko" 296x383+144+88 21 10 88 K0
pose "$ko" 357x318+582+151 22 5 88 K1
pose "$ko" 409x362+1039+127 20 5 88 K2
pose "$ko" 435x161+47+785 19 5 88 K3
pose "$ko" 288x335+584+616 23 8 88 R0
pose "$ko" 330x419+1081+535 20 12 88 R1
# Victory raise and glint.
pose "$victory" 502x456+103+68 17 5 88 V0
pose "$victory" 433x484+753+40 17 7 88 V1
pose "$victory" 394x567+143+583 15 13 88 V2
pose "$victory" 399x567+790+583 15 13 88 V3
# Contact poses have approximate source-image tip coordinates; exact anchor QA in handoff.
# Single horizontal rows; held key poses are deliberate. Exact recover/KO transitions use same normalized frame.
sheet(){ local name=$1; shift; local args=(); for k in "$@"; do args+=("$tmp/$k.png"); done; convert "${args[@]}" +append -strip PNG32:"$out/t1_$name.png"; }
sheet move M0 M1 M2 M3 M4 M5
sheet skill I S0 S1 B4 S2 S4 B3 I
sheet burst I S1 B0 M1 M2 B0 B1 S2 B2 B3 S0 I
sheet hurt H0 H1 I
sheet ko K0 K1 K2 K3 K3 K3
sheet victory I V0 V1 V1 V2 V3 V3 V2
sheet revive K3 K3 K2 K1 R0 R1 S0 I
# One palette across the seven strips, including normalized idle and held KO frames.
convert "$out"/t1_{move,skill,burst,hurt,ko,victory,revive}.png +append -dither None -colors 25 -unique-colors PNG32:"$tmp/palette.png"
for f in "$out"/t1_{move,skill,burst,hurt,ko,victory,revive}.png; do
 convert "$f" -dither None -remap "$tmp/palette.png" -strip PNG32:"$tmp/mapped.png"
 mv "$tmp/mapped.png" "$f"
done
