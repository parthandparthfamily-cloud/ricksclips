#!/usr/bin/env bash
# Clone and build Forma, BoneDry and Jolteon at the commits this pipeline was tested with.
# Needs git and a Rust toolchain (cargo). Binaries end up in forma3d/tools/bin (gitignored).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$here/tools/bin"
build() {  # name repo commit cargo-args... binary
  local name=$1 repo=$2 commit=$3 bin=${@: -1}; shift 3
  local dir="$here/tools/$name"
  [ -d "$dir/.git" ] || git clone "https://github.com/wrong-nebula/$repo.git" "$dir"
  git -C "$dir" fetch --quiet origin "$commit" 2>/dev/null || true
  git -C "$dir" checkout --quiet "$commit"
  (cd "$dir" && cargo build --release "${@:1:$#-1}")
  cp "$dir/target/release/$bin" "$here/tools/bin/"
}
build forma   forma   48d3a9879a6b3662c47b7647edee0e91d1ef3d6c                   forma
build bonedry bonedry a2cc2080ae9579c3edbedaa7efab5283cbfd6b0f                   bonedry
build jolteon jolteon 446504e82af04ff28f8a9e9d8e98923c5c8955d5 --bin jolteon     jolteon
echo "built: $(ls "$here/tools/bin" | tr '\n' ' ')"
