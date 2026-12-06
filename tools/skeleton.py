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
def chain(ps, r):
    ids = [pt(p, rr) for p, rr in zip(ps, r if isinstance(r, (list, tuple)) else [r] * len(ps))]
    links.extend(zip(ids, ids[1:])); return ids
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
def bind(ob, only=None):   # each vertex to the nearest bone, of `only` if given (a skirt to the hips alone, so it does not tear)
    use = [s for s in segs if only is None or s[0][4:] in only]
    def nb(v):
        best = None
        for n, a, b in use:
            q, k = intersect_point_line(v, a, b); q = a if k < 0 else b if k > 1 else q; d = (v - q).length
            if best is None or d < best[1]: best = (n, d)
        return best[0]
    groups = {n: ob.vertex_groups.new(name=n) for n, a, b in segs}
    for v in ob.data.vertices: groups[nb(ob.matrix_world @ v.co)].add([v.index], 1, 'REPLACE')
    ob.parent = rig; ob.matrix_parent_inverse = rig.matrix_world.inverted(); ob.modifiers.new('rig', 'ARMATURE').object = rig
bind(ob)
print('BUILT skeleton', [round(x, 2) for x in ob.dimensions], len(me.vertices), 'verts')

# What each summoned skeleton wears (Metadata/Monsters/Skeletons/PlayerSummoned/<type>/*.ao and its attachments), one
# object each, named p_<part>: the page shows the parts of the skeleton it draws (SKEL_LOOK in app/scene.js). Their sizes
# are their meshes' (the .smd's pieces, in the game's units: 189 = the skeleton's height = 1.75 m here; a piece on a joint
# is measured from that joint: chest 141, hips 105); their colours are the main ones of their textures. The eyes are
# eye_glow.ao's glow, its colour (eye_glow_render.mat's Hue: .7 / 1 / .8).
G = 1.75 / 189
TORSO, HEAD = ('hips', 'spine.001', 'spine.002', 'spine.003'), ('head', 'neck')
class Piece:
    def __init__(s): s.v, s.f = [], []
    def ring(s, c, d, rx, ry, n):
        d = Vector(d).normalized(); u = Vector((1, 0, 0)) if abs(d.z) > .9 else d.cross(Vector((0, 0, 1))).normalized(); w = d.cross(u)
        if abs(d.z) > .9: u, w = Vector((1, 0, 0)), Vector((0, 1, 0))
        s.v += [Vector(c) + u * math.sin(a) * rx + w * math.cos(a) * ry for a in [i * 2 * math.pi / n for i in range(n)]]
    def loft(s, rings, d=(0, 0, 1), n=20):   # rings: (centre, rx, ry) along d, an open tube through them
        b = len(s.v)
        for c, rx, ry in rings: s.ring(c, d, rx, ry, n)
        for k in range(len(rings) - 1):
            for i in range(n): j = (i + 1) % n; s.f.append((b + k * n + i, b + k * n + j, b + (k + 1) * n + j, b + (k + 1) * n + i))
        return s
    def sleeve(s, bn, f0, f1, r0, r1, n=14):   # a tube on a limb's bone from f0 to f1 of its length
        a, t = H(bn), T(bn); return s.loft([(lerp(a, t, f), r, r) for f, r in ((f0, r0), (f1, r1))], t - a, n)
    def ell(s, c, r, cut=lambda p: False, nu=24, nv=14):   # an ellipsoid; cut: the points left out (a hood's face)
        b = len(s.v); idx = {}
        for i in range(1, nv):
            for j in range(nu):
                th, ph = math.pi * i / nv, 2 * math.pi * j / nu; p = Vector(c) + Vector((math.sin(th) * math.sin(ph) * r[0], -math.sin(th) * math.cos(ph) * r[1], math.cos(th) * r[2]))
                if not cut(p): idx[i, j] = len(s.v); s.v.append(p)
        for i in range(1, nv - 1):
            for j in range(nu):
                q = [(i, j), (i, (j + 1) % nu), (i + 1, (j + 1) % nu), (i + 1, j)]
                if all(k in idx for k in q): s.f.append(tuple(idx[k] for k in q))
        return s
    def box(s, c, d):
        b = len(s.v); s.v += [Vector(c) + Vector((x * d[0], y * d[1], z * d[2])) / 2 for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
        s.f += [tuple(b + k for k in q) for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]; return s
    def make(s, name, col, only=None, emit=False):
        me = bpy.data.meshes.new('p_' + name); me.from_pydata(s.v, [], s.f); me.validate()
        o = bpy.data.objects.new('p_' + name, me); bpy.context.scene.collection.objects.link(o)
        m = bpy.data.materials.new(name); m.diffuse_color = (*[(x / 255) ** 2.2 for x in col], 1); m.use_nodes = True; m.use_backface_culling = False
        b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = m.diffuse_color; b.inputs['Roughness'].default_value = .85
        if emit: b.inputs['Emission Color'].default_value = m.diffuse_color; b.inputs['Emission Strength'].default_value = 1
        me.materials.append(m); [setattr(p, 'use_smooth', True) for p in me.polygons]; bind(o, only)

z = lambda u: u * G   # the game's height (units off the ground) here
CH, HP = H('spine.003').z, H('hips').z + .015   # the chest and hip joints (the game's 141 and 105)
# the eyes: a glow in each socket
for s in (-1, 1): Piece().ell(c + Vector((s * .035, -.105, -.03)), (.017, .012, .015), nu=10, nv=6).make('eye' + 'LR'[s < 0], (179, 255, 204), HEAD, True)
def hood(top, bottom, w, d):   # a hood over the skull, open at the face, and the cape under it down to `bottom`
    hc = c + Vector((0, .025, top - c.z - .15))
    P = Piece().ell(hc, (.135, .15, .15), lambda p: p.y < hc.y - .05 and p.z < hc.z + .06 or p.z < hc.z - .1)
    P.loft([((0, .02, hc.z - .08), .12, .12), ((0, -.05, CH + .12), w * .9, d), ((0, -.06, bottom), w, d)]); return P
def tunic(top, bottom, w, d):   # a sleeveless tunic from the neck down
    return Piece().loft([((0, -.02, top), .08, .08), ((0, -.06, top - .07), w * .85, d * .9), ((0, -.07, CH - .05), w, d), ((0, -.04, bottom), w * 1.05, d * 1.05)])
def skirt(top, bottom, w, d, flare=1.25):
    return Piece().loft([((0, .0, top), w * .9, d * .9), ((0, .0, HP - .05), w, d), ((0, -.01, bottom), w * flare, d * flare)])
def helm():   # a helmet over the skull to above it (196), open at the eyes but for its nose guard
    hc = Vector((0, -.015, z(196) - .15))
    return Piece().ell(hc, (.118, .13, .15), lambda p: p.z < z(163) or p.y < hc.y - .03 and z(165) < p.z < hc.z + .045 and abs(p.x) > .018)
def pads(r, c0):   # a plate on each shoulder, tied to the upper arm
    for S, s in (('L', 1), ('R', -1)): Piece().ell(H('upper_arm.' + S) + Vector((s * .02, .03, .05)), r, lambda p: p.z < H('upper_arm.' + S).z - .02).make(c0[0] + 'Pad' + S, c0[1], ('upper_arm.' + S,))
IRON, WIRON = (72, 62, 53), (63, 53, 43)
# Sniper (BoneRabbleEagle: its hood and scarf 126-193, its robe 81-109; arm cuffs on both forearms 108-129)
hood(z(193), z(126), .16, .14).make('sniperHood', (53, 42, 32), TORSO + HEAD)
skirt(z(109), z(81), .17, .12, 1.1).make('sniperRobe', (45, 36, 28), ('hips',))
for S in 'LR': Piece().sleeve('forearm.' + S, .3, .95, .045, .042).make('cuff' + S, IRON, ('forearm.' + S,))
# Reaver (BoneRabbleSquire: its scarf 126-163, its robe 81-109; shoulder pads 147-163)
tunic(z(163), z(126), .16, .13).make('reaverTop', (49, 32, 20), TORSO)
skirt(z(109), z(81), .17, .12, 1.1).make('reaverRobe', (40, 27, 18), ('hips',))
pads((.085, .085, .06), ('reaver', IRON))
# Warrior (WarriorSkeletonArmour: its plate 109-162 with mail under it, its helmet 165-196)
tunic(z(162), z(109), .21, .15).make('warriorPlate', (74, 62, 50), TORSO)
helm().make('warriorHelm', (55, 50, 45), HEAD)
# Brute (BruteWarriorSkeletonArmour: plate 107-162, collar 131-175, shoulders 140-166, bracers and greaves, one thigh plate 60-92, helmet 163-196)
tunic(z(175), z(107), .22, .16).make('brutePlate', (79, 65, 54), TORSO)
helm().make('bruteHelm', (55, 50, 45), HEAD)
pads((.12, .11, .09), ('brute', IRON))
for S in 'LR': Piece().sleeve('forearm.' + S, .35, .95, .05, .048).make('bracer' + S, WIRON, ('forearm.' + S,)); Piece().sleeve('shin.' + S, .1, .85, .055, .05).make('greave' + S, WIRON, ('shin.' + S,))
Piece().sleeve('thigh.R', .2, .6, .085, .075).make('bruteThigh', IRON, ('thigh.R',))
# Frost Mage (FrostMageHood: chest -52..16; FrostMageSummonToga: chest -23..60; its skirt: hips -21..73; its bangle on the casting arm 106-129)
hood(CH + 52 * G, CH - 16 * G, .2, .16).make('frostHood', (67, 71, 75), TORSO + HEAD)
tunic(CH + 23 * G, CH - 60 * G, .19, .15).make('frostToga', (56, 60, 64), TORSO)
skirt(HP + 21 * G, HP - 73 * G, .19, .12).make('frostSkirt', (41, 45, 50), ('hips',))
Piece().sleeve('forearm.R', .4, .95, .045, .042).sleeve('forearm.R', .85, 1, .05, .05).make('frostBangle', (95, 99, 103), ('forearm.R',))
# Storm Mage (the same toga, skirt and bangle in LightningMageSkeleton's colours)
tunic(CH + 23 * G, CH - 60 * G, .19, .15).make('stormToga', (59, 57, 71), TORSO)
skirt(HP + 21 * G, HP - 73 * G, .19, .12).make('stormSkirt', (43, 39, 49), ('hips',))
Piece().sleeve('forearm.R', .4, .95, .045, .042).sleeve('forearm.R', .85, 1, .05, .05).make('stormBangle', (79, 80, 100), ('forearm.R',))
# Arsonist (its mantle: chest -51..17, 0.6 m across; its sack on the back -12..50, behind it to 26; its skirt: hips -16..36)
hood(CH + 51 * G, CH - 17 * G, .3, .17).make('arsMantle', (57, 48, 39), TORSO + HEAD)
Piece().ell((0, .19, CH - 19 * G), (.23, .13, .29)).make('arsSack', (82, 77, 65), ('spine.003', 'spine.002'))
skirt(HP + 16 * G, HP - 36 * G, .16, .12, 1.15).make('arsSkirt', (31, 21, 13), ('hips',))
# Cleric (ClericSummonMantle: hood -52..17, cape -24..7, its stole down to 39 below the chest; chains on the sceptre's forearm 109-126; its book in the other hand)
hood(CH + 52 * G, CH - 17 * G, .23, .17).make('clericHood', (160, 156, 147), TORSO + HEAD)
Piece().box((.07, -.155, CH - 10 * G), (.07, .012, .5)).box((-.07, -.155, CH - 10 * G), (.07, .012, .5)).make('clericStole', (119, 119, 115), TORSO)
Piece().sleeve('forearm.R', .3, .95, .046, .044).make('clericChains', (93, 92, 89), ('forearm.R',))
Piece().box(T('hand.L') + Vector((-.01, -.06, 0)), (.18, .05, .24)).make('clericBook', (77, 72, 61), ('hand.L',))

if RENDER:
    sc = bpy.context.scene; cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam)
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.2; sc.camera = cam
    sc.world = bpy.data.worlds.new('w'); sc.world.color = (.8, .8, .8); rig.animation_data.action = None
    for b in rig.pose.bones: b.matrix_basis.identity()
    sc.render.engine = 'BLENDER_WORKBENCH'; sc.display.shading.light = 'STUDIO'; sc.display.shading.color_type = 'MATERIAL'; sc.render.resolution_x = sc.render.resolution_y = 480
    LOOKS = {'warrior': 'warrior', 'reaver': 'reaver', 'brute': 'brute|bracer|greave', 'sniper': 'sniper|cuff', 'frost': 'frost', 'storm': 'storm', 'arsonist': 'ars', 'cleric': 'cleric'}
    import re
    for look, pat in LOOKS.items():
        for o in bpy.data.objects:
            if o.name.startswith('p_'): o.hide_render = not (o.name.startswith('p_eye') or re.match('p_(' + pat + ')', o.name))
        for name, loc, rot in (('front', (0, -4, .95), (90, 0, 0)), ('34', (2.6, -3, 1.3), (80, 0, 40))):
            cam.location = loc; cam.rotation_euler = [math.radians(x) for x in rot]; sc.render.filepath = OUT.rsplit('.', 1)[0] + '_' + look + '_' + name + '.png'
            bpy.ops.render.render(write_still=True)
    for o in bpy.data.objects: o.hide_render = False
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animation_mode='ACTIONS', export_force_sampling=True, export_yup=True, export_cameras=False, export_lights=False)
