#!/usr/bin/env bash
# Make a short, silent, portrait looping clip (like img/inside.mp4) from a landscape phone video. Needs ffmpeg.
# Usage: tools/make-clip.sh input.mp4 img/name.mp4 [start_seconds] [length_seconds] [crop_x]
# crop_x = left edge of the portrait crop in the 1280x720 source (460 centres it on the door in the original video).
set -euo pipefail
IN="${1:?input video}"; OUT="${2:?output mp4}"; SS="${3:-0}"; T="${4:-7}"; X="${5:-437}"
ffmpeg -v error -y -ss "$SS" -t "$T" -i "$IN" -an \
  -vf "crop=405:720:${X}:0,scale=404:720,fps=30,format=yuv420p" \
  -c:v libx264 -crf 27 -preset veryfast -movflags +faststart "$OUT"
ffmpeg -v error -y -ss "$SS" -i "$IN" -frames:v 1 -vf "crop=405:720:${X}:0" -c:v libwebp -quality 72 "${OUT%.mp4}-poster.webp"
echo "made $OUT and its poster"
