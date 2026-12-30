"""Render the original hero sculpture in Blender 4.3 with Cycles.
blender -b -t 2 -P art/sculpture.py -- 1660 56 20 -13 -10 157
Arguments: width samples index, then any number of XYZ Euler angle triplets.
"""
import bpy, sys
from math import sin, cos, pi, radians
from mathutils import Vector, Euler
args = [int(x) for x in sys.argv[sys.argv.index('--')+1:]]
size, samples, start = args[:3]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=samples
sc.cycles.use_denoising=False
sc.cycles.max_bounces=4
sc.cycles.diffuse_bounces=2
sc.cycles.sample_clamp_indirect=2.5
sc.render.film_transparent=True
sc.render.resolution_percentage=100
sc.view_settings.view_transform='Khronos PBR Neutral'
sc.world=bpy.data.worlds.new('Studio')
sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.48,.56,.93,1)
sc.world.node_tree.nodes['Background'].inputs[1].default_value=.22
tau=2*pi
ribs=216
N=ribs*(22 if size>700 else 12)
sides=160 if size>700 else 80
def point(t):
    return Vector((sin(t)+2.01*sin(t*2),cos(t)-2.01*cos(t*2),-1.11*sin(t*3)))
verts=[]
faces=[]
for i in range(N):
    t=i*tau/N
    center=point(t)
    tangent=(point(t+.0001)-point(t-.0001)).normalized()
    u=tangent.cross(Vector((0,0,1))).normalized()
    v=tangent.cross(u)
    groove=(.5+.5*cos(ribs*t))**3.8
    radius=.745+.075*cos(t*3+.6)-.024*groove
    for j in range(sides):
        a=j*tau/sides
        verts.append(center+radius*(u*cos(a)+v*sin(a)))
        a0=i*sides+j
        a1=i*sides+(j+1)%sides
        faces.append((a0,a1,(a1+sides)%(N*sides),(a0+sides)%(N*sides)))
mesh=bpy.data.meshes.new('Continuous Loop')
mesh.from_pydata(verts,[],faces)
mesh.update()
obj=bpy.data.objects.new('Kevalyn',mesh)
sc.collection.objects.link(obj)
for poly in mesh.polygons: poly.use_smooth=True
mat=bpy.data.materials.new('Satin cobalt')
mat.use_nodes=True
shader=mat.node_tree.nodes['Principled BSDF']
shader.inputs['Base Color'].default_value=(.003,.074,.87,1)
shader.inputs['Roughness'].default_value=.36
shader.inputs['Metallic'].default_value=.48
shader.inputs['Coat Weight'].default_value=.055
shader.inputs['Coat Roughness'].default_value=.36
obj.data.materials.append(mat)
def light(loc,power,w,h,color=(1,1,1)):
    bpy.ops.object.light_add(type='AREA', location=loc)
    ob=bpy.context.object
    ob.data.shape='RECTANGLE'
    ob.data.size=w
    ob.data.size_y=h
    ob.data.energy=power
    ob.data.color=color
    ob.rotation_euler=(-ob.location).to_track_quat('-Z','Y').to_euler()
light((-4,6,6),965,6,3)
light((5,3,2),620,2,6,(.64,.85,1))
light((1,4,-5),1050,5,2)
light((-6,-3,1),460,1.5,6,(.3,.55,1))
light((1,-5,-2),190,4,4,(.14,.27,1))
bpy.ops.object.camera_add(location=(0,0,15))
cam=sc.camera=bpy.context.object
cam.data.type='ORTHO'
for n in range(3,len(args),3):
    obj.rotation_euler=Euler(tuple(radians(x) for x in args[n:n+3]),'XYZ')
    sc.view_layers[0].update()
    points=[obj.matrix_world @ v for v in verts[::3]]
    x=[v.x for v in points]
    y=[v.y for v in points]
    cam.location=((max(x)+min(x))/2,(max(y)+min(y))/2,15)
    width=(max(x)-min(x))*1.018
    height=(max(y)-min(y))*1.018
    cam.data.ortho_scale=max(width,height)
    sc.render.resolution_x=size
    sc.render.resolution_y=int(size*height/width)
    import os
    sc.render.filepath=os.path.abspath(f'.render/knot{start+(n-3)//3}.png')
    bpy.ops.render.render(write_still=True)
