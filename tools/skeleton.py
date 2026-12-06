# The skeleton minions' body (app/models/skeleton.glb), made in Blender on the mannequin's own rig, so the figure's code
# (app/humanoid.js) moves it with every move, weapon and stance it has. The game's summoned skeletons
# (Metadata/Monsters/Skeletons/PlayerSummoned/*.ao: FrostMageSummon.sm, BoneRabbleEagle.sm) are 189-193 units tall =
# 1.82-1.86 m, the mannequin's height; the Brute's ModelSizeMultiplier is 120. Its bone colour is the lightest 40% of
# their texture (BoneRabble_colour: 123 / 105 / 100). Each bone of it is a chain of points made into a mesh by Blender's
# Skin modifier and tied whole to the nearest bone of the rig.
#   blender -b --disable-autoexec --python tools/skeleton.py -- <out.glb> [--render]
import bpy, sys, math
from mathutils import Vector
from mathutils.geometry import intersect_point_line

args = sys.argv[sys.argv.index('--') + 1:]
OUT, RENDER = args[0], '--render' in args
HERE = __file__.replace('\\', '/').rsplit('/tools/', 1)[0]
BONE, DARK = (123, 105, 100), (22, 18, 17)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=HERE + '/app/models/mannequin.glb')
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
for o in [o for o in bpy.data.objects if o.type == 'MESH']: bpy.data.objects.remove(o)   # the mannequin's body and its rig's Icosphere (a 2 m ball)
W = rig.matrix_world
H = lambda b: W @ rig.data.bones['DEF-' + b].head_local
T = lambda b: W @ rig.data.bones['DEF-' + b].tail_local
lerp = lambda a, b, k: a + (b - a) * k

pts, links, dark = [], [], []   # dark: (where, how far) the skull's faces are black: its eye sockets and nose
def pt(p, r):
    pts.append((Vector(p), r)); return len(pts) - 1
def chain(ps, r, loop=False):
    ids = [pt(p, rr) for p, rr in zip(ps, r if isinstance(r, (list, tuple)) else [r] * len(ps))]
    links.extend(zip(ids, ids[1:] + ids[:1] if loop else ids[1:])); return ids
def bone(a, b, r, knob):   # a long bone: thin in the middle, its ends knobbed
    chain([a, lerp(a, b, .12), lerp(a, b, .5), lerp(a, b, .88), b], [knob, r * 1.2, r, r * 1.2, knob])

# the skull: its dome, cheekbones, upper jaw and jaw, black eye sockets and nose
hd, ht = H('head'), T('head'); c = hd + Vector((0, -.015, .08))
chain([c + Vector((0, .05, -.01)), c + Vector((0, .01, .03)), c + Vector((0, -.04, .0)), c + Vector((0, -.075, -.06))], [.075, .095, .085, .055])
for s in (-1, 1):
    dark.append((c + Vector((s * .035, -.12, -.03)), .045))   # eye sockets
    chain([c + Vector((s * .05, -.07, -.06)), c + Vector((s * .045, -.03, -.1)), c + Vector((s * .02, -.06, -.13))], [.025, .022, .02])   # cheek to jaw
dark.append((c + Vector((0, -.125, -.075)), .025))   # the nose hole
chain([c + Vector((-.03, -.065, -.13)), c + Vector((0, -.075, -.135)), c + Vector((.03, -.065, -.13))], .018)   # the jaw's chin
# the spine: neck, back and the bones of the pelvis
chain([H('hips') + Vector((0, .02, .02)), H('spine.001'), H('spine.002') + Vector((0, .02, 0)), H('spine.003') + Vector((0, .02, 0)), H('neck'), hd], [.03, .026, .026, .026, .022, .02])
p0 = H('hips') + Vector((0, .02, -.02))
for s in (-1, 1):
    chain([p0, p0 + Vector((s * .1, .02, .05)), p0 + Vector((s * .14, -.02, .0)), H('thigh.' + 'LR'[s > 0]) + Vector((0, 0, -.01))], [.035, .04, .03, .04])
    chain([p0 + Vector((s * .02, -.06, -.03)), H('thigh.' + 'LR'[s > 0]) + Vector((0, 0, -.01))], .025)
# the ribcage: rib hoops from the spine round to the breastbone, smaller lower down, and the breastbone
z0, z1 = H('spine.002').z - .03, H('spine.003').z + .1
for k in range(5):
    z = lerp(z0, z1, k / 4); w = (.13, .145, .15, .145, .12)[k]; d = (.095, .105, .11, .105, .09)[k]; back = H('spine.003').y + .03
    ring = [Vector((math.sin(a) * w, back - d + math.cos(a) * d, z - .02 * abs(math.sin(a)))) for a in [i * math.pi / 8 for i in range(-7, 8)]]
    chain(ring, .011)
chain([Vector((0, H('spine.003').y + .03 - 2 * .105, z0 + .01)), Vector((0, H('spine.003').y + .03 - 2 * .11, z1))], .018)
# the collarbones and shoulder blades, arms and hands with their fingers
for S, s in (('L', 1), ('R', -1)):
    sh = H('upper_arm.' + S)
    chain([H('neck') + Vector((s * .02, -.06, -.02)), sh + Vector((0, -.02, .02))], .016)
    chain([sh + Vector((-s * .02, .05, 0)), sh + Vector((-s * .1, .07, -.06)), sh + Vector((-s * .06, .07, -.16))], [.02, .02, .015])
    bone(sh, H('forearm.' + S), .02, .034)
    el, wr = H('forearm.' + S), H('hand.' + S)
    for o in (-.012, .012): chain([el + Vector((0, o, 0)), wr + Vector((0, o, 0))], [.017, .013])   # its two bones
    chain([wr, T('hand.' + S) + Vector((s * .03, 0, 0))], [.022, .02])
    for f in ('f_index', 'f_middle', 'f_ring', 'f_pinky', 'thumb'):
        chain([H(f + '.01.' + S), H(f + '.02.' + S), H(f + '.03.' + S), T(f + '.03.' + S)], [.009, .008, .007, .006])
    bone(H('thigh.' + S), H('shin.' + S), .026, .045)
    for j, k in (('forearm', .03), ('hand', .022), ('shin', .042), ('foot', .03)): pt(H(j + '.' + S), k)   # elbow, wrist, knee and ankle
    kn, an = H('shin.' + S), H('foot.' + S)
    chain([kn + Vector((0, .012, 0)), an + Vector((0, .012, 0))], [.024, .018]); chain([kn + Vector((s * .03, .02, -.03)), an + Vector((s * .02, .02, 0))], [.014, .012])
    chain([an + Vector((0, 0, -.02)), T('foot.' + S) + Vector((0, 0, .01)), T('toe.' + S) + Vector((0, 0, .005))], [.04, .025, .012])
    for x in (-.025, .025): chain([T('foot.' + S) + Vector((x, 0, .01)), T('toe.' + S) + Vector((x, .01, .005))], .009)

# the mesh: each point's sphere joined to its links (the Skin modifier), smoothed
me = bpy.data.meshes.new('Skeleton'); me.from_pydata([p for p, r in pts], links, [])
ob = bpy.data.objects.new('Skeleton', me); bpy.context.scene.collection.objects.link(ob)
sk = ob.modifiers.new('skin', 'SKIN'); sk.use_smooth_shade = True
for i, (p, r) in enumerate(pts): me.skin_vertices[0].data[i].radius = (r, r)
up = list(range(len(pts)))   # one root for each separate piece (the Skin modifier needs it)
def top(i):
    while up[i] != i: i = up[i]
    return i
for a, b in links: up[top(a)] = top(b)
for i in range(len(pts)): me.skin_vertices[0].data[i].use_root = top(i) == i
ob.modifiers.new('sub', 'SUBSURF').levels = 1
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
for m in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
for key, col in (('bone', BONE), ('dark', DARK)):
    m = bpy.data.materials.new(key); m.diffuse_color = (*[(x / 255) ** 2.2 for x in col], 1); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = m.diffuse_color; b.inputs['Roughness'].default_value = .8
    ob.data.materials.append(m)
for f in me.polygons:
    f.material_index = 1 if any((f.center - q).length < r for q, r in dark) else 0

# rigid weights: each vertex to the nearest bone (the segment from its head to its tail) of the rig
segs = [(b.name, W @ b.head_local, W @ b.tail_local) for b in rig.data.bones if b.name.startswith('DEF-')]
def near(v):
    best = None
    for n, a, b in segs:
        q, k = intersect_point_line(v, a, b); q = a if k < 0 else b if k > 1 else q; d = (v - q).length
        if best is None or d < best[1]: best = (n, d)
    return best[0]
groups = {n: ob.vertex_groups.new(name=n) for n, a, b in segs}
for v in me.vertices: groups[near(ob.matrix_world @ v.co)].add([v.index], 1, 'REPLACE')
ob.parent = rig; ob.matrix_parent_inverse = rig.matrix_world.inverted(); ob.modifiers.new('rig', 'ARMATURE').object = rig
print('BUILT skeleton', [round(x, 2) for x in ob.dimensions], len(me.vertices), 'verts')

if RENDER:
    sc = bpy.context.scene; cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam)
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.2; sc.camera = cam
    sc.world = bpy.data.worlds.new('w'); sc.world.color = (.8, .8, .8); rig.animation_data.action = None
    for b in rig.pose.bones: b.matrix_basis.identity()
    sc.render.engine = 'BLENDER_WORKBENCH'; sc.display.shading.light = 'STUDIO'; sc.display.shading.color_type = 'MATERIAL'; sc.render.resolution_x = sc.render.resolution_y = 480
    for name, loc, rot in (('front', (0, -4, .95), (90, 0, 0)), ('side', (4, 0, .95), (90, 0, 90)), ('34', (2.6, -3, 1.3), (80, 0, 40))):
        cam.location = loc; cam.rotation_euler = [math.radians(x) for x in rot]; sc.render.filepath = OUT.rsplit('.', 1)[0] + '_' + name + '.png'
        bpy.ops.render.render(write_still=True)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animation_mode='ACTIONS', export_force_sampling=True, export_yup=True, export_cameras=False, export_lights=False)
