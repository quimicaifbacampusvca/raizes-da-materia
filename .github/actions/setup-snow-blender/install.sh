#!/usr/bin/env bash
set -euo pipefail
version=4.5.3
file="blender-${version}-linux-x64.tar.xz"
cache="${RUNNER_TEMP:?}/snow-blender-${version}"
manifest="$cache/blender-${version}.sha256"
archive="$cache/$file"
mkdir -p "$cache"
urls=(https://mirror.blender.org/release/Blender4.5 https://download.blender.org/release/Blender4.5)
fetch() {
  curl --fail --location --retry 3 --retry-all-errors --retry-delay 3 \
    --connect-timeout 25 --max-time 1200 --proto '=https' --proto-redir '=https' \
    --output "$2" "$1"
}
read_digest() {
  awk -v file="$file" '$2==file || $2=="*"file {print $1; exit}' "$1"
}
verify() {
  local digest
  [[ -f "$manifest" && -f "$archive" ]] || return 1
  digest=$(read_digest "$manifest")
  [[ "$digest" =~ ^[[:xdigit:]]{64}$ ]] || return 1
  printf '%s  %s\n' "$digest" "$archive" | sha256sum --check --status
}
if ! verify; then
  rm -f "$manifest" "$archive"
  for base in "${urls[@]}"; do
    if fetch "$base/blender-${version}.sha256" "$manifest.part"; then
      digest=$(read_digest "$manifest.part")
      if [[ "$digest" =~ ^[[:xdigit:]]{64}$ ]]; then mv "$manifest.part" "$manifest"; break; fi
    fi
  done
  [[ -f "$manifest" ]] || { echo 'Official SHA-256 manifest unavailable'; exit 1; }
  for base in "${urls[@]}"; do
    if fetch "$base/$file" "$archive.part"; then
      mv "$archive.part" "$archive"
      if verify; then break; fi
      rm -f "$archive"
    fi
  done
  rm -f "$manifest.part" "$archive.part"
fi
verify || { echo 'Blender archive unavailable or SHA-256 mismatch'; exit 1; }
# Preserve the installation path already used by Snow workflows.
mkdir -p /tmp/blender
tar -xJf "$archive" -C /tmp/blender --strip-components=1
version_output=$(/tmp/blender/blender --version)
printf '%s\n' "$version_output"
first_line=$(printf '%s\n' "$version_output" | sed -n '1p')
if [[ ! "$first_line" =~ ^Blender[[:space:]]+4\.5\.3([[:space:]]|$) ]]; then
  echo "Unexpected Blender version: $first_line" >&2
  exit 1
fi
