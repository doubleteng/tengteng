"""Render one project from its published glTF in the gallery's common comparison view."""

import argparse
import shutil
import subprocess
import tempfile
from pathlib import Path

from encode import encode

root = Path(__file__).resolve().parent
models = root.parents[2] / "teaching/id3/models"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("model", type=Path, help="Registered project .glb or .glb.gz")
parser.add_argument("output", type=Path, help="Output .webp")
parser.add_argument(
    "--assets",
    type=Path,
    default=models,
    help="Directory containing the production Kerrytown GLBs and foliage texture",
)
parser.add_argument("--blender", default="blender", help="Blender executable")
parser.add_argument("--threads", type=int, default=4)
args = parser.parse_args()
if not args.model.is_file() or args.output.suffix.lower() != ".webp":
    parser.error("Supply an existing .glb or .glb.gz and a .webp output path.")
for name in (
    "urban-core-materials.glb",
    "urban-near.glb",
    "urban-outer.glb",
    "foliage-86e71ddf75.png",
):
    if not (args.assets / name).is_file():
        parser.error(f"Missing district asset {name} in {args.assets}")
with tempfile.TemporaryDirectory(prefix="id3-cover-") as tmp:
    raw = Path(tmp) / "scene.png"
    subprocess.run(
        [
            args.blender,
            "-b",
            "-t",
            str(args.threads),
            "--python-exit-code",
            "1",
            "-P",
            str(root / "scene.py"),
            "--",
            str(args.model.resolve()),
            str(raw),
            "--assets",
            str(args.assets.resolve()),
        ],
        check=True,
    )
    encode(raw, args.output)
