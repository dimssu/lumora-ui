#!/usr/bin/env bash
# Cuts a 2x2 sheet into four icons: trim, centre on a square canvas with equal
# padding, then export 512/256/128 px as PNG and WebP.
#
# Usage: cut-sheet.sh <sheet.png> <out-dir> <id1> <id2> <id3> <id4>
# Ids are in reading order (top-left, top-right, bottom-left, bottom-right).
set -euo pipefail

[ $# -eq 6 ] || { echo "usage: $0 sheet.png out-dir id1 id2 id3 id4" >&2; exit 1; }
sheet=$1 out=$2; shift 2

read -r w h < <(magick identify -format '%w %h\n' "$sheet")
hw=$((w / 2)) hh=$((h / 2))
mkdir -p "$out/master"

# The two mid lines must be empty, or the grid was not respected.
for line in "1x${h}+${hw}+0" "${w}x1+0+${hh}"; do
  peak=$(magick "$sheet" -alpha extract -crop "$line" +repage -format '%[fx:maxima>0.5]' info:)
  [ "$peak" = "0" ] || echo "WARN sheet: artwork crosses a mid line ($line)" >&2
done

n=0
for id in "$@"; do
  x=$(((n % 2) * hw)) y=$(((n / 2) * hh))
  cell="$out/master/$id.png"
  # Alpha under 4% is generator haze: clear it so it cannot widen the trim box.
  magick "$sheet" -crop "${hw}x${hh}+${x}+${y}" +repage \
    -channel A -level 4%,100% +channel -trim +repage "$cell"
  read -r cw ch < <(magick identify -format '%w %h\n' "$cell")
  side=$((cw > ch ? cw : ch))
  # 8% padding on every side of the longest edge.
  canvas=$((side * 100 / 84))
  magick "$cell" -background none -gravity center -extent "${canvas}x${canvas}" "$cell"

  for size in 512 256 128; do
    mkdir -p "$out/png/$size" "$out/webp/$size"
    magick "$cell" -filter Lanczos -resize "${size}x${size}" -strip "$out/png/$size/$id.png"
    cwebp -quiet -q 90 -alpha_q 100 "$out/png/$size/$id.png" -o "$out/webp/$size/$id.webp"
  done

  # A side that touches the cell edge means the object was cut off.
  if [ "$cw" -ge "$hw" ] || [ "$ch" -ge "$hh" ]; then
    echo "WARN $id: touches the cell edge" >&2
  fi
  echo "$id ${cw}x${ch}"
  n=$((n + 1))
done
