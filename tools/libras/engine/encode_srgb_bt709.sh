#!/usr/bin/env bash
set -euo pipefail
# Input is display-referred sRGB PNG (not raw linear EXR).
# Convert transfer, matrix and range, then signal all four explicitly.
fps="$1"; input="$2"; output="$3"
ffmpeg -hide_banner -loglevel warning -y -framerate "$fps" -i "$input" \
  -vf 'format=gbrp,zscale=matrixin=gbr:transferin=iec61966-2-1:primariesin=709:rangein=full:matrix=709:transfer=709:primaries=709:range=limited,format=yuv420p' \
  -c:v libx264 -crf 16 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart "$output"
