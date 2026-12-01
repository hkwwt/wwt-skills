#!/bin/bash
set -euo pipefail
if [[ $# != 2 ]]; then
  echo 'Usage: bash prepare-presenter.sh INPUT_VIDEO NEW_OUTPUT_DIRECTORY' >&2
  exit 2
fi
if [[ ! -f "$1" || -e "$2" ]]; then
  echo 'Choose a readable video and a new output directory.' >&2
  exit 2
fi
input=$1
destination=$2
script_dir=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$(dirname "$destination")"
work=$(mktemp -d "$(dirname "$destination")/.wwt-presenter.XXXXXX")
trap 'rm -rf "$work"' EXIT
mkdir "$work/frames" "$work/matte" "$work/pair"
ffmpeg -nostdin -v error -i "$input" -t 20 -an -vf 'fps=30,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1' "$work/frames/%06d.png"
swift "$script_dir/person-matte.swift" "$work/frames" "$work/matte"
ffmpeg -nostdin -v error -framerate 30 -i "$work/frames/%06d.png" -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart "$work/pair/backdrop.mp4"
ffmpeg -nostdin -v error -framerate 30 -i "$work/matte/%06d.png" -c:v libvpx-vp9 -b:v 0 -crf 22 -pix_fmt yuva420p -auto-alt-ref 0 "$work/pair/person-alpha.webm"
mv "$work/pair" "$destination"
