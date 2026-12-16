#!/usr/bin/env bash
# Run from a checkout with Node 24+, Python 3.11+, and a C++17 compiler.
set -euo pipefail
tools_dir="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$tools_dir/../.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf -- "$work"' EXIT
cd "$work"
ln -s "$root/teaching/id3/morphology/enclosure/handbook" hb
mkdir -p unified/{raw,solids,components}
export OPENBLAS_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1 OUT=unified/raw
jobs="${JOBS:-3}"
g++ -std=c++17 -fPIC -O3 -shared "$tools_dir/contact.cpp" -o unified/c.so
node "$tools_dir/dump.mjs"
batch() {
  local script="$1"
  shift
  printf '%s\0' "$@" | xargs -0 -P "$jobs" -n 1 python "$tools_dir/$script"
}
printf '%s\0' unified/raw/*.json | xargs -0 -P "$jobs" -n 1 python "$tools_dir/solve.py" go
batch split.py unified/solids/*.json
python "$tools_dir/alexander.py"
python "$tools_dir/springsteen.py"
python "$tools_dir/calgary.py"
python "$tools_dir/crac.py"
python "$tools_dir/erie.py"
for variant in a1 d4; do python "$tools_dir/ateliers.py" "$variant"; done
batch verify_all.py unified/components/*.json
batch bearing.py unified/components/*.json
python "$tools_dir/euravenir-check.py"
python "$tools_dir/evergreen-check.py"
python "$tools_dir/hsib-check.py"
python "$tools_dir/jumex-check.py"
python "$tools_dir/archives-check.py"
python "$tools_dir/pavillon-check.py"
python "$tools_dir/osu-check.py"
python "$tools_dir/mountain-check.py"
python "$tools_dir/taubman-check.py"
python "$tools_dir/barnes-check.py"
python "$tools_dir/olver-check.py" unified/components/olver.json
batch pack.py unified/components/*.json
python "$tools_dir/alexander-check.py" --packed
python "$tools_dir/ateliers-check.py"
python "$tools_dir/calgary-check.py" unified/components/calgary-library_building.json
node "$tools_dir/olver-routes.mjs"
batch intersection.py hb/installed/*.js
python "$tools_dir/routes.py"
node "$tools_dir/check.mjs"
cd "$root"
python "$tools_dir/stamp.py"
