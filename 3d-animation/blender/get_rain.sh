#!/usr/bin/env bash
# Download Blender Studio's "Rain" character rig (v4, CC-BY 4.0) into assets/ and verify it.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$here/assets"
f="$here/assets/rain.blend"
url="https://studio.blender.org/download-source/files/ec/a3/eca33a5611bd4ac174e6e03c4e5f4c7d-4.blend"
sum="b146bdfe74ead7d80468325a4fb410eb785b6a7c880ad39a69eafb52bf32784d"
[ -f "$f" ] || curl -fL -o "$f" "$url"
echo "$sum  $f" | sha256sum -c -
