#!/usr/bin/env bash
# usage: tools/render_all.sh <outDir> <totalFrames=1919> <workers=6> [shot=dmshot.mjs] ; run from anywhere (shot = the video's <name>shot.mjs)
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT/engine3d"
OUT="${1:-out/final}"; NF="${2:-1919}"; W="${3:-6}"; SHOT="${4:-dmshot.mjs}"; mkdir -p "$OUT"
per=$(( (NF + W - 1) / W ))
for i in $(seq 0 $((W-1))); do a=$((i*per)); b=$((a+per-1)); [ $b -ge $NF ] && b=$((NF-1)); node "$SHOT" "$OUT" 1 $a-$b $((8400+i)) > "$OUT/w$i.log" 2>&1 & done; wait
echo "frames: $(ls "$OUT"/f*.png | wc -l)"
