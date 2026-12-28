"""
Builds Ganesh's original golden-hour retro scooter and exports it as a GLB.
Run inside Blender 4.5 (via Blender MCP or `blender --background --python`):

    exec(open(r".../scripts/blender/build-scooter.py", encoding="utf-8").read())

Everything is generated from primitive geometry — no third-party assets.
Output: public/clone/models/scooter.glb
"""

import math
import os

import bpy
from mathutils import Vector

OUT = r"C:\Users\gbm24\OneDrive\Desktop\portfolio\public\clone\models\scooter.glb"


# --------------------------------------------------------------------------- #
#  Scene reset
# --------------------------------------------------------------------------- #
def reset_scene():
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for item in list(block):
            if item.users == 0:
                block.remove(item)


reset_scene()
collection = bpy.context.scene.collection


# --------------------------------------------------------------------------- #
#  Materials
# --------------------------------------------------------------------------- #
def mat(name, color, metallic=0.0, roughness=0.5, emission=None, emission_strength=0.0, alpha=1.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        m.surface_render_method = "DITHERED"
    return m


MAT_BODY = mat("ScooterCream", (0.86, 0.68, 0.31), metallic=0.25, roughness=0.32)
MAT_BODY_DARK = mat("ScooterCreamDark", (0.62, 0.45, 0.19), metallic=0.25, roughness=0.4)
MAT_CREAM = mat("ScooterIvory", (0.93, 0.85, 0.66), metallic=0.1, roughness=0.45)
MAT_LEATHER = mat("ScooterLeather", (0.29, 0.14, 0.08), metallic=0.0, roughness=0.62)
MAT_LEATHER_LIGHT = mat("ScooterLeatherLight", (0.42, 0.22, 0.13), metallic=0.0, roughness=0.58)
MAT_TIRE = mat("ScooterTire", (0.035, 0.03, 0.045), metallic=0.0, roughness=0.88)
MAT_DARK = mat("ScooterDarkMetal", (0.07, 0.06, 0.09), metallic=0.55, roughness=0.42)
MAT_CHROME = mat("ScooterChrome", (0.82, 0.8, 0.88), metallic=1.0, roughness=0.16)
MAT_RIM = mat("ScooterRim", (0.88, 0.83, 0.72), metallic=0.6, roughness=0.32)
MAT_LAMP = mat("ScooterHeadlight", (1.0, 0.86, 0.6), roughness=0.2, emission=(1.0, 0.78, 0.45), emission_strength=4.5)
MAT_TAIL = mat("ScooterTailLight", (0.9, 0.14, 0.1), roughness=0.25, emission=(0.95, 0.16, 0.1), emission_strength=3.0)
MAT_AMBER = mat("ScooterIndicator", (1.0, 0.55, 0.18), roughness=0.25, emission=(1.0, 0.5, 0.14), emission_strength=2.0)


# --------------------------------------------------------------------------- #
#  Primitive helpers
# --------------------------------------------------------------------------- #
def finish(obj, material, smooth=True, bevel=0.0, bevel_segments=3):
    obj.data.materials.append(material)
    if bevel > 0:
        mod = obj.modifiers.new("Soft edges", "BEVEL")
        mod.width = bevel
        mod.segments = bevel_segments
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(35)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if smooth:
        for poly in obj.data.polygons:
            poly.use_smooth = True
        obj.data.update()
    return obj


def sphere(name, loc, scale, material, segments=32, rings=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=1.0, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, material)


def cube(name, loc, dims, material, rot=(0, 0, 0), bevel=0.04, smooth=True):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    obj.scale = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, material, smooth=smooth, bevel=bevel, bevel_segments=4)


def cylinder(name, loc, radius, depth, material, rot=(0, 0, 0), verts=28, bevel=0.0, smooth=True):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    return finish(obj, material, smooth=smooth, bevel=bevel)


def torus(name, loc, major, minor, material, rot=(0, 0, 0), major_seg=40, minor_seg=14, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major,
        minor_radius=minor,
        major_segments=major_seg,
        minor_segments=minor_seg,
        location=loc,
        rotation=rot,
    )
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, material)


def cone(name, loc, r1, r2, depth, material, rot=(0, 0, 0), verts=28):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    return finish(obj, material)


def empty(name):
    obj = bpy.data.objects.new(name, None)
    collection.objects.link(obj)
    return obj


def parent_to(obj, root):
    obj.parent = root
    return obj


ROOT = empty("Scooter")
ROOT["asset"] = "Ganesh BM — original golden-hour scooter"
ROOT["license"] = "Original procedural geometry (no third-party assets)"

parts = []


def add(obj):
    parts.append(parent_to(obj, ROOT))
    return obj


# --------------------------------------------------------------------------- #
#  Wheels (front at +X, rear at -X)
# --------------------------------------------------------------------------- #
WHEEL_Z = 0.48
WHEEL_R = 0.48
REAR_X = -0.86
FRONT_X = 0.94
ROT_WHEEL = (math.radians(90), 0, 0)  # torus normal -> Y axis

for label, x in (("Rear", REAR_X), ("Front", FRONT_X)):
    add(torus(f"{label}_Tire", (x, 0, WHEEL_Z), 0.345, 0.135, MAT_TIRE, rot=ROT_WHEEL))
    add(cylinder(f"{label}_RimOuter", (x, 0, WHEEL_Z), 0.285, 0.13, MAT_RIM, rot=ROT_WHEEL, bevel=0.03))
    add(cylinder(f"{label}_RimInner", (x, 0, WHEEL_Z), 0.22, 0.145, MAT_BODY, rot=ROT_WHEEL, bevel=0.02))
    add(cylinder(f"{label}_Hub", (x, 0, WHEEL_Z), 0.095, 0.19, MAT_CHROME, rot=ROT_WHEEL, bevel=0.025))
    for i in range(6):
        angle = i * math.pi / 3
        spoke = cylinder(
            f"{label}_Spoke{i}",
            (x + math.cos(angle) * 0.0, 0, WHEEL_Z),
            0.018,
            0.40,
            MAT_CREAM,
            rot=(0, angle, 0),
        )
        # spokes lie in the XZ plane, centred on the hub
        add(spoke)
    # hub cap studs
    add(sphere(f"{label}_CapNear", (x, 0.105, WHEEL_Z), (0.075, 0.035, 0.075), MAT_CHROME, 20, 12))
    add(sphere(f"{label}_CapFar", (x, -0.105, WHEEL_Z), (0.075, 0.035, 0.075), MAT_CHROME, 20, 12))

# mudguard arches over both wheels (slightly flattened half-shells)
for label, x, yaw in (("Rear", REAR_X, 0.0), ("Front", FRONT_X, 0.0)):
    arch = torus(f"{label}_Fender", (x, 0, WHEEL_Z), 0.5, 0.075, MAT_BODY, rot=ROT_WHEEL, scale=(1, 1, 1))
    # cut lower half by moving it up behind the wheel body — visually reads as a fender
    arch.location.z = WHEEL_Z + 0.06
    add(arch)
    add(cube(f"{label}_FenderLip", (x, 0, WHEEL_Z + 0.605), (0.34, 0.2, 0.06), MAT_CREAM, bevel=0.025))


# --------------------------------------------------------------------------- #
#  Body panels
# --------------------------------------------------------------------------- #
# rear engine cowl — big friendly bubble
add(sphere("RearCowl", (-0.66, 0, 0.88), (0.66, 0.37, 0.38), MAT_BODY))
add(sphere("RearCowlLower", (-0.5, 0, 0.63), (0.58, 0.33, 0.24), MAT_BODY_DARK))
add(sphere("RearCowlCheekL", (-0.7, 0.27, 0.82), (0.42, 0.16, 0.26), MAT_BODY))
add(sphere("RearCowlCheekR", (-0.7, -0.27, 0.82), (0.42, 0.16, 0.26), MAT_BODY))

# side cowl vents (three chrome pips per side)
for side in (-1, 1):
    for i in range(3):
        add(sphere(f"CowlVent_{side}_{i}", (-0.86 + i * 0.14, side * 0.34, 0.84), (0.028, 0.03, 0.055), MAT_DARK, 16, 10))
    add(sphere(f"RearCowlBadge_{side}", (-0.56, side * 0.36, 0.94), (0.11, 0.022, 0.045), MAT_CHROME, 20, 10))

# seat
add(sphere("Seat", (-0.32, 0, 1.19), (0.62, 0.245, 0.105), MAT_LEATHER))
add(sphere("SeatRearPillion", (-0.62, 0, 1.235), (0.33, 0.22, 0.11), MAT_LEATHER_LIGHT))
add(cube("SeatPipe", (-0.32, 0, 1.105), (1.12, 0.34, 0.06), MAT_CREAM, bevel=0.03))
# stitching
for i in range(5):
    add(sphere(f"SeatStud{i}", (-0.78 + i * 0.23, 0.1, 1.3), (0.018, 0.018, 0.018), MAT_CREAM, 12, 8))

# grab rail
rail = torus("GrabRail", (-0.95, 0, 1.12), 0.21, 0.028, MAT_CHROME, rot=(math.radians(90), 0, 0))
add(rail)
add(cylinder("GrabRailStem", (-1.13, 0, 1.03), 0.024, 0.28, MAT_CHROME, rot=(0, math.radians(8), 0)))

# floorboard
add(cube("Floorboard", (0.16, 0, 0.47), (0.98, 0.44, 0.075), MAT_BODY_DARK, bevel=0.035))
add(cube("FloorboardMat", (0.16, 0, 0.512), (0.84, 0.36, 0.022), MAT_DARK, bevel=0.012))
for i in range(8):
    add(cube(f"FloorRib{i}", (0.14 + i * 0.09, 0, 0.528), (0.032, 0.32, 0.016), MAT_BODY, bevel=0.01))
add(cube("FloorChromeStripL", (0.16, 0.215, 0.465), (0.95, 0.03, 0.055), MAT_CHROME, bevel=0.015))
add(cube("FloorChromeStripR", (0.16, -0.215, 0.465), (0.95, 0.03, 0.055), MAT_CHROME, bevel=0.015))

# leg shield (slightly raked back)
add(cube("LegShield", (0.71, 0, 0.93), (0.17, 0.56, 0.92), MAT_BODY, rot=(0, math.radians(-14), 0), bevel=0.08))
add(cube("LegShieldInner", (0.625, 0, 0.9), (0.06, 0.42, 0.7), MAT_CREAM, rot=(0, math.radians(-14), 0), bevel=0.03))
add(sphere("LegShieldBadge", (0.795, 0, 1.02), (0.05, 0.12, 0.12), MAT_CHROME, 24, 14))
add(sphere("LegShieldBadgeCore", (0.827, 0, 1.02), (0.035, 0.075, 0.075), MAT_BODY_DARK, 24, 14))

# nose (headset nacelle)
add(sphere("Nose", (0.73, 0, 1.3), (0.24, 0.24, 0.2), MAT_BODY))
add(sphere("HeadlightBezel", (0.925, 0, 1.31), (0.105, 0.19, 0.19), MAT_CHROME, 28, 18))
add(sphere("HeadlightLens", (0.955, 0, 1.31), (0.07, 0.155, 0.155), MAT_LAMP, 28, 18))
add(sphere("HeadlightGlint", (0.995, 0.04, 1.37), (0.02, 0.04, 0.04), MAT_CREAM, 14, 8))
for side in (-1, 1):
    add(sphere(f"IndicatorFront_{side}", (0.84, side * 0.255, 1.24), (0.05, 0.055, 0.055), MAT_AMBER, 16, 10))

# steering column and handlebars
add(cylinder("SteeringColumn", (0.64, 0, 1.47), 0.055, 0.5, MAT_CHROME, rot=(0, math.radians(-16), 0)))
add(cylinder("Handlebar", (0.56, 0, 1.65), 0.036, 0.72, MAT_CHROME, rot=(math.radians(90), 0, 0)))
add(sphere("HandlebarClamp", (0.56, 0, 1.65), (0.09, 0.1, 0.085), MAT_BODY, 20, 12))
for side in (-1, 1):
    add(cylinder(f"Grip_{side}", (0.56, side * 0.375, 1.65), 0.052, 0.2, MAT_LEATHER, rot=(math.radians(90), 0, 0), bevel=0.02))
    add(sphere(f"GripEnd_{side}", (0.56, side * 0.478, 1.65), (0.058, 0.026, 0.058), MAT_CHROME, 16, 10))
    # mirrored stalks
    add(cylinder(f"MirrorStalk_{side}", (0.56, side * 0.31, 1.78), 0.014, 0.27, MAT_CHROME, rot=(side * math.radians(-24), 0, 0)))
    add(sphere(f"MirrorHead_{side}", (0.56, side * 0.40, 1.935), (0.085, 0.075, 0.058), MAT_CHROME, 24, 14))
    add(sphere(f"MirrorGlass_{side}", (0.568, side * 0.40, 1.932), (0.072, 0.062, 0.045), MAT_DARK, 24, 14))

# instrument dial
add(cylinder("SpeedoRim", (0.635, 0, 1.535), 0.11, 0.035, MAT_CHROME, rot=(0, math.radians(57), 0), bevel=0.01))
add(cylinder("SpeedoFace", (0.65, 0, 1.545), 0.088, 0.03, MAT_CREAM, rot=(0, math.radians(57), 0)))
add(cylinder("SpeedoNeedle", (0.668, 0.012, 1.548), 0.012, 0.02, MAT_TAIL, rot=(0, math.radians(57), 0)))

# rear light, plate and exhaust
add(sphere("TailLight", (-1.29, 0, 0.93), (0.075, 0.15, 0.095), MAT_TAIL, 24, 14))
add(sphere("TailLightBezel", (-1.27, 0, 0.93), (0.07, 0.18, 0.12), MAT_CHROME, 24, 14))
add(cube("NumberPlate", (-1.27, 0, 0.64), (0.035, 0.32, 0.17), MAT_CREAM, rot=(0, math.radians(-12), 0), bevel=0.02))
for i in range(6):
    add(cube(f"PlateChar{i}", (-1.296, -0.1 + i * 0.04, 0.64), (0.012, 0.02, 0.07), MAT_DARK, bevel=0.005))

add(cylinder("ExhaustHeader", (-0.18, 0.28, 0.36), 0.048, 0.62, MAT_CHROME, rot=(0, math.radians(80), 0)))
add(cylinder("ExhaustMuffler", (-0.77, 0.32, 0.35), 0.085, 0.68, MAT_CHROME, rot=(0, math.radians(86), 0), bevel=0.03))
add(cylinder("ExhaustTip", (-1.115, 0.345, 0.325), 0.055, 0.14, MAT_DARK, rot=(0, math.radians(86), 0)))
add(cylinder("ExhaustShield", (-0.6, 0.33, 0.48), 0.03, 0.52, MAT_BODY_DARK, rot=(0, math.radians(86), 0), bevel=0.012))

# centre stand (parked pose)
add(cylinder("CentreStandBar", (-0.18, 0, 0.06), 0.035, 0.56, MAT_DARK, rot=(math.radians(90), 0, 0)))
for side in (-1, 1):
    add(cylinder(f"CentreStandLeg_{side}", (-0.2, side * 0.2, 0.22), 0.03, 0.36, MAT_DARK, rot=(0, math.radians(-34), 0)))

# front fork
for side in (-1, 1):
    add(cylinder(f"Fork_{side}", (0.8, side * 0.15, 0.68), 0.038, 0.62, MAT_CHROME, rot=(0, math.radians(16), 0)))

# rear suspension
add(cylinder("RearShock", (-0.93, 0.24, 0.52), 0.045, 0.42, MAT_CHROME, rot=(0, math.radians(18), 0)))
add(cylinder("RearShockSpring", (-0.93, 0.24, 0.52), 0.066, 0.26, MAT_BODY_DARK, rot=(0, math.radians(18), 0)))

# small brown leather saddle bag for the Bengaluru → Mysuru ride
add(cube("SaddleBag", (-1.0, 0.34, 0.82), (0.34, 0.18, 0.3), MAT_LEATHER_LIGHT, rot=(0, 0, math.radians(4)), bevel=0.06))
add(cube("SaddleBagFlap", (-1.0, 0.425, 0.9), (0.34, 0.035, 0.16), MAT_LEATHER, bevel=0.035))
add(sphere("SaddleBagClasp", (-1.0, 0.445, 0.84), (0.035, 0.02, 0.04), MAT_CHROME, 16, 10))


# --------------------------------------------------------------------------- #
#  Export
# --------------------------------------------------------------------------- #
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.object.select_all(action="DESELECT")
ROOT.select_set(True)
for obj in parts:
    obj.select_set(True)
bpy.context.view_layer.objects.active = ROOT

# Move pivot to ground centre for easy placement in three.js
ROOT.location = (0, 0, 0)

bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_materials="EXPORT",
    export_cameras=False,
    export_lights=False,
)

print(f"[build-scooter] exported {OUT} ({os.path.getsize(OUT) / 1024:.1f} KB), {len(parts)} parts")
