"""Render Kevalyn's angled mark in Blender 4.3. Run from the repository root.
blender -b -P art/monogram.py -- 1600 24
"""
import os
import sys
from math import radians

import bpy
from mathutils import Euler, Vector

width, samples = map(int, sys.argv[sys.argv.index("--") + 1:][:2])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.render.film_transparent = True
scene.cycles.samples = samples
scene.cycles.max_bounces = 5
scene.cycles.use_denoising = True
scene.cycles.sample_clamp_indirect = 3
scene.view_settings.view_transform = "Khronos PBR Neutral"
scene.world = bpy.data.worlds.new("Softbox")
scene.world.use_nodes = True
sky = scene.world.node_tree.nodes["Background"]
sky.inputs[0].default_value = (.55, .67, 1., 1.)
sky.inputs[1].default_value = .55

# The two silhouettes are independent solids so the cut between them stays open.
outlines = [
    [(0, 91), (87, 6), (122, 6), (55, 75), (121, 145), (87, 145), (36, 93), (15, 113), (0, 99)],
    [(68, 75), (75, 67), (165, 67), (144, 92), (85, 92)],
]


def enamel(name, rgb, metal, roughness, gradient=False):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    shader = nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = (*rgb, 1.)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Coat Weight"].default_value = .35
    shader.inputs["Coat Roughness"].default_value = .16
    if gradient:
        coords = nodes.new("ShaderNodeTexCoord")
        dot = nodes.new("ShaderNodeVectorMath")
        dot.operation = "DOT_PRODUCT"
        dot.inputs[1].default_value = (.27, .73, 0)
        ramp = nodes.new("ShaderNodeValToRGB")
        colors = ramp.color_ramp.elements
        colors[0].color = (.002, .013, .29, 1.)
        colors[1].color = (.058, .31, 1., 1.)
        colors.new(.42).color = (.001, .039, .96, 1.)
        colors.new(.8).color = (.017, .142, 1., 1.)
        link = material.node_tree.links.new
        link(coords.outputs["Generated"], dot.inputs[0])
        link(dot.outputs["Value"], ramp.inputs[0])
        link(ramp.outputs[0], shader.inputs["Base Color"])
    return material


blue = enamel("Cobalt enamel", (.005, .04, .92), .42, .26, True)
edge = enamel("Blue anodised edge", (.009, .066, .68), .68, .19)
silver = enamel("Polished aluminium", (.63, .76, 1.), .84, .16)
midnight = enamel("Ultramarine", (.003, .014, .18), .54, .28)
ice = enamel("Opal", (.32, .61, 1.), .26, .23)
rotation = Euler(tuple(map(radians, (-24, -27, 9))), 'XYZ')
bounds = []


def layer(outline, z, depth, bevel, surface, side):
    xy = [((x - 82) / 24, (75 - y) / 24) for x, y in reversed(outline)]
    count = len(xy)
    points = [(x, y, z + d) for d in (-depth / 2, depth / 2) for x, y in xy]
    faces = [list(reversed(range(count))), list(range(count, 2 * count))]
    for i in range(count):
        j = (i + 1) % count
        faces.append((i, j, j + count, i + count))
    mesh = bpy.data.meshes.new("Profile")
    mesh.from_pydata(points, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(surface.name, mesh)
    scene.collection.objects.link(obj)
    obj.rotation_euler = rotation
    mesh.materials.append(surface)
    mesh.materials.append(side)
    for face in mesh.polygons:
        face.material_index = int(face.index > 1)
        face.use_smooth = True
    rim = obj.modifiers.new("Milled bevel", 'BEVEL')
    rim.width, rim.segments, rim.harden_normals = bevel, 10, True
    normal = obj.modifiers.new("Flat faces", 'WEIGHTED_NORMAL')
    normal.keep_sharp = True
    bounds.extend(rotation.to_matrix() @ Vector(p) for p in points)


for outline in outlines:
    layer(outline, .63, .72, .145, blue, edge)
    layer(outline, .225, .07, .027, silver, silver)
    layer(outline, .065, .235, .051, midnight, midnight)
    layer(outline, -.132, .12, .035, ice, ice)
    layer(outline, -.265, .12, .032, silver, silver)
    layer(outline, -.64, .57, .105, blue, edge)


def panel(place, energy, w, h, color=(1., 1., 1.)):
    bpy.ops.object.light_add(type='AREA', location=place)
    light = bpy.context.object
    light.data.shape = 'RECTANGLE'
    light.data.size, light.data.size_y = w, h
    light.data.energy, light.data.color = energy, color
    light.rotation_euler = (-light.location).to_track_quat('-Z', 'Y').to_euler()


panel((-5, 6, 7), 940, 5, 3)
panel((5, 4, 2), 830, 2, 7, (.68, .82, 1.))
panel((2, -6, 1), 480, 5, 1, (.35, .57, 1.))
panel((-3, -1, -5), 660, 3, 6, (.52, .7, 1.))
panel((1, 6, -4), 900, 6, 2)
panel((-7, -3, 3), 360, .7, 6)
bpy.ops.object.camera_add(location=(0, 0, 17))
cam = scene.camera = bpy.context.object
cam.data.type = 'ORTHO'
x, y = [p.x for p in bounds], [p.y for p in bounds]
cam.location = ((min(x) + max(x)) / 2, (min(y) + max(y)) / 2, 17)
cam.data.ortho_scale = max(max(x) - min(x), (max(y) - min(y)) / .93) * 1.048
scene.render.resolution_x = width
scene.render.resolution_y = round(width * .93)
scene.render.resolution_percentage = 100
scene.render.filepath = os.path.abspath(".render/monogram.png")
bpy.ops.render.render(write_still=True)
