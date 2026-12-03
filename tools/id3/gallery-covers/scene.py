"""Create comparison plates from the registered exhibition GLBs with one locked camera."""

from pathlib import Path
import argparse, gzip, math, shutil, sys, tempfile, json
import bpy
from mathutils import Vector

root = Path(__file__).resolve().parent
camera_spec = json.loads((root / "camera.json").read_text())
parser = argparse.ArgumentParser()
parser.add_argument("input", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--assets", type=Path, required=True)
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
assets = args.assets.resolve()
sys.path.insert(0, str(root.parents[2] / "scripts/id3-film"))
sys.dont_write_bytecode = True
from render_film import prepare_glass, light_scene


def meshes():
    return [o for o in bpy.context.scene.objects if o.type == "MESH"]


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
with tempfile.TemporaryDirectory(prefix="exhibition-cover-") as temp:
    folder = Path(temp)
    # The author-provided materials, textures and registered coordinates travel with each model.
    if args.input.suffix == ".gz":
        model = folder / args.input.stem
        with gzip.open(args.input, "rb") as src, model.open("wb") as dst:
            shutil.copyfileobj(src, dst)
    else:
        model = args.input.resolve()
    bpy.ops.import_scene.gltf(filepath=str(model))
    for name in ["urban-core-materials.glb", "urban-near.glb", "urban-outer.glb"]:
        bpy.ops.import_scene.gltf(filepath=str(assets / name))
    # Match the viewer's default visibility, including the district's hidden source underlays.
    for obj in meshes():
        ancestor = obj
        while ancestor:
            if ancestor.get("initialHidden"):
                obj.hide_render = True
                break
            ancestor = ancestor.parent
    prepare_glass()
    light_scene(scene, "gallery-comparison")
    scene.world.node_tree.nodes.get("Background").inputs[1].default_value = 0.42
    for obj in scene.objects:
        if obj.type == "LIGHT" and obj.data.type == "SUN":
            obj.data.angle = math.radians(6)
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 5
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.cycles.transparent_max_bounces = 8
    scene.cycles.sample_clamp_indirect = 3
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.exposure = 0.18
    # Fixed orthographic camera. Coordinates are measured in the shared city's Y-up metre frame.
    target_web = camera_spec["targetWeb"]
    target = Vector((target_web[0], -target_web[2], target_web[1]))
    az, el = map(math.radians, [camera_spec["azimuth"], camera_spec["elevation"]])
    direction = Vector(
        (math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el))
    )
    bpy.ops.object.camera_add()
    cam = bpy.context.object
    scene.camera = cam
    cam.location = target + direction * camera_spec["distanceMeters"]
    cam.rotation_euler = (-direction).to_track_quat("-Z", "Y").to_euler()
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = camera_spec["orthographicWidthMeters"]
    cam.data.clip_start = 0.1
    cam.data.clip_end = 1250
    scene.render.resolution_x, scene.render.resolution_y = camera_spec["resolution"]
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"
    scene.render.image_settings.compression = 10
    scene.render.film_transparent = False
    args.output.parent.mkdir(parents=True, exist_ok=True)
    scene.render.filepath = str(args.output.resolve())
    bpy.context.view_layer.update()
    bpy.ops.render.render(write_still=True)
