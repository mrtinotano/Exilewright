# The simulator's animal forms (the werewolf, the bear and Fury of the King's bear), made in Blender from a skeleton of points: each point a ball of
# its radius (Blender's Skin modifier), smoothed once, rigged to bones and posed for each move. Their shapes, colours and
# sizes follow the game's (its shapeshift skins' textures and meshes); the moves are the app's own.
#   blender -b --disable-autoexec --python tools/beasts.py -- app/models werewolf bear bearking writes <out>/<name>.glb
#   ... -- <dir> werewolf --render                                                            also renders each move's poses
import bpy, sys, math
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
OUT, NAMES, RENDER = args[0], [a for a in args[1:] if not a.startswith('--')], '--render' in args

def mirror(d):   # names ending in L get their R twin at -x
    out = dict(d)
    for k, v in d.items():
        if k.endswith('L'): out[k[:-1] + 'R'] = (-v[0],) + tuple(v[1:])
    return out

def mirror_list(items):
    out = list(items)
    for it in items:
        r = tuple(x[:-1] + 'R' if isinstance(x, str) and x.endswith('L') else x for x in it)
        if r != tuple(it): out.append(r)
    return out

# ---------- the werewolf: hunched on digitigrade legs, long arms with claws, a wolf's head (metres; -y is its front)
WEREWOLF = dict(
    k=.74,   # its mesh is drawn 2.37 m tall: 1.75 m, a little under your figure, as it stands in the game (its werewolf.sm, hunched lower, is 154
             # units high against the 190 of the Templar the Druid wears, the scene's 1.83 m)
    colour=(78, 78, 82), light=(150, 148, 145), claw=(225, 215, 195),   # grey, as the user asked (the game's skin is a dark brown-grey)
    pts=mirror({
        'hips': (0, .05, 1.12, .27), 'belly': (0, -.08, 1.4, .29), 'chest': (0, -.3, 1.66, .45), 'mane': (0, -.18, 1.9, .3),
        'neck': (0, -.5, 1.86, .25), 'head': (0, -.68, 1.93, .23), 'snout': (0, -.9, 1.88, .16), 'nose': (0, -1.1, 1.84, .1),
        'jaw': (0, -.88, 1.76, .11), 'earL': (.12, -.6, 2.12, .07), 'eartipL': (.16, -.55, 2.36, .015),
        'shL': (.44, -.32, 1.78, .24), 'elL': (.62, -.36, 1.3, .17), 'wrL': (.64, -.52, .88, .12), 'handL': (.64, -.6, .72, .13),
        'clawaL': (.57, -.78, .58, .025), 'clawbL': (.65, -.8, .58, .025), 'clawcL': (.73, -.76, .58, .025),
        'hipL': (.2, .05, 1.05, .23), 'kneeL': (.23, -.25, .68, .16), 'ankleL': (.23, .12, .3, .09), 'footL': (.23, -.12, .06, .085), 'toeL': (.23, -.3, .04, .05),
        'tail1': (0, .3, 1.12, .13), 'tail2': (0, .62, .95, .13), 'tail3': (0, .9, .72, .07),
    }),
    links=mirror_list([('hips', 'belly'), ('belly', 'chest'), ('chest', 'mane'), ('chest', 'neck'), ('neck', 'head'), ('head', 'snout'), ('snout', 'nose'), ('head', 'jaw'),
        ('head', 'earL'), ('earL', 'eartipL'),
        ('chest', 'shL'), ('shL', 'elL'), ('elL', 'wrL'), ('wrL', 'handL'), ('handL', 'clawaL'), ('handL', 'clawbL'), ('handL', 'clawcL'),
        ('hips', 'hipL'), ('hipL', 'kneeL'), ('kneeL', 'ankleL'), ('ankleL', 'footL'), ('footL', 'toeL'), ('hips', 'tail1'), ('tail1', 'tail2'), ('tail2', 'tail3')]),
    light_pts={'snout', 'nose', 'jaw'}, claw_pts={'clawaL', 'clawbL', 'clawcL', 'clawaR', 'clawbR', 'clawcR', 'toeL', 'toeR'},
    # bones: name, from, to, parent
    bones=mirror_list([('hips', 'hips', (0, .35, 1.12), None), ('spine', 'hips', 'belly', 'hips'), ('chest', 'belly', 'chest', 'spine'), ('neck', 'chest', 'head', 'chest'),
        ('head', 'head', 'nose', 'neck'), ('earL', 'earL', 'eartipL', 'head'),
        ('armL', 'shL', 'elL', 'chest'), ('forearmL', 'elL', 'wrL', 'armL'), ('handL', 'wrL', 'clawbL', 'forearmL'),
        ('thighL', 'hipL', 'kneeL', 'hips'), ('shinL', 'kneeL', 'ankleL', 'thighL'), ('footL', 'ankleL', 'toeL', 'shinL'),
        ('tail1', 'tail1', 'tail2', 'hips'), ('tail2', 'tail2', 'tail3', 'tail1')]),
    # moves: seconds, looped, and its poses (at a share of its time): a bone's turns in degrees on its own X (+: a limb
    # swings back, the spine bends forward, the hips pitch nose down), Y, Z; 'hips@' where the hips are (metres; +y back, +z up)
    moves={
        'idle': (2.4, True, [(0, {}), (.5, {'chest': (4, 0, 0), 'neck': (-5, 0, 0), 'armL': (-4, 0, 0), 'armR': (-4, 0, 0), 'tail1': (0, 0, 8), 'hips@': (0, 0, -.025)}), (1, {})]),
        'run': (.6, True, [
            (0, {'hips': (55, 0, 0), 'hips@': (0, 0, -.38), 'spine': (8, 0, 0), 'chest': (14, 0, 0), 'neck': (-38, 0, 0), 'head': (-12, 0, 0),
                 'armL': (-100, 0, 0), 'armR': (-92, 0, 0), 'forearmL': (-8, 0, 0), 'forearmR': (-12, 0, 0), 'handL': (30, 0, 0), 'handR': (30, 0, 0),
                 'thighL': (-25, 0, 0), 'thighR': (-32, 0, 0), 'shinL': (-10, 0, 0), 'shinR': (-6, 0, 0), 'tail1': (-30, 0, 0)}),
            (.5, {'hips': (50, 0, 0), 'hips@': (0, 0, -.3), 'spine': (6, 0, 0), 'chest': (8, 0, 0), 'neck': (-36, 0, 0), 'head': (-8, 0, 0),
                 'armL': (-40, 0, 0), 'armR': (-48, 0, 0), 'forearmL': (-40, 0, 0), 'forearmR': (-34, 0, 0), 'handL': (-20, 0, 0), 'handR': (-20, 0, 0),
                 'thighL': (-95, 0, 0), 'thighR': (-88, 0, 0), 'shinL': (30, 0, 0), 'shinR': (26, 0, 0), 'tail1': (-20, 0, 0)}),
            (1, None)]),   # None: as it starts
        'attack': (.55, False, [(0, {}), (.35, {'armR': (-125, 0, -20), 'forearmR': (-45, 0, 0), 'chest': (-6, 0, 0), 'spine': (0, 14, 0), 'head': (-10, 0, 0)}),
            (.62, {'armR': (-25, 0, 15), 'forearmR': (-10, 0, 0), 'chest': (18, 0, 0), 'spine': (0, -18, 0), 'head': (8, 0, 0)}), (1, {})]),
        'attack2': (.55, False, [(0, {}), (.35, {'armL': (-125, 0, 20), 'forearmL': (-45, 0, 0), 'chest': (-6, 0, 0), 'spine': (0, -14, 0), 'head': (-10, 0, 0)}),
            (.62, {'armL': (-25, 0, -15), 'forearmL': (-10, 0, 0), 'chest': (18, 0, 0), 'spine': (0, 18, 0), 'head': (8, 0, 0)}), (1, {})]),
        # one move per skill, as its video shows it: Cross Slash both claws up and down across each other
        'slash': (.6, False, [(0, {}), (.35, {'armL': (-150, 0, 30), 'armR': (-150, 0, -30), 'forearmL': (-30, 0, 0), 'forearmR': (-30, 0, 0), 'chest': (-12, 0, 0), 'head': (-12, 0, 0)}),
            (.6, {'armL': (-35, 0, -40), 'armR': (-35, 0, 40), 'forearmL': (-15, 0, 0), 'forearmR': (-15, 0, 0), 'chest': (22, 0, 0), 'spine': (8, 0, 0), 'head': (10, 0, 0)}), (1, {})]),
        # Lunar Assault: a wide swipe of one claw turning the body, then of the other
        'assault': (.8, False, [(0, {}), (.2, {'spine': (0, 35, 0), 'armR': (-80, 0, -70), 'forearmR': (-20, 0, 0)}),
            (.45, {'spine': (0, -40, 0), 'chest': (10, 0, 0), 'armR': (-90, 0, 40), 'forearmR': (-10, 0, 0), 'armL': (-80, 0, 70)}),
            (.7, {'spine': (0, 35, 0), 'chest': (10, 0, 0), 'armL': (-90, 0, -40), 'armR': (-30, 0, 0)}), (1, {})]),
        # Pounce: crouched, then stretched forward with both claws out (the sim moves it)
        'pounce': (.7, False, [(0, {}), (.25, {'hips@': (0, 0, -.25), 'hips': (25, 0, 0), 'thighL': (-50, 0, 0), 'thighR': (-50, 0, 0), 'shinL': (55, 0, 0), 'shinR': (55, 0, 0), 'armL': (-20, 0, 0), 'armR': (-20, 0, 0), 'chest': (15, 0, 0)}),
            (.55, {'hips': (45, 0, 0), 'thighL': (20, 0, 0), 'thighR': (10, 0, 0), 'armL': (-140, 0, 10), 'armR': (-140, 0, -10), 'neck': (-30, 0, 0), 'tail1': (-30, 0, 0)}), (1, {})]),
        # Arctic Howl / Lunar Blessing: head thrown back to howl, arms spread
        'howl': (1, False, [(0, {}), (.3, {'chest': (-18, 0, 0), 'neck': (-35, 0, 0), 'head': (-30, 0, 0), 'armL': (-30, 0, -45), 'armR': (-30, 0, 45), 'forearmL': (-20, 0, 0), 'forearmR': (-20, 0, 0)}),
            (.75, {'chest': (-20, 0, 0), 'neck': (-38, 0, 0), 'head': (-32, 0, 0), 'armL': (-32, 0, -48), 'armR': (-32, 0, 48), 'forearmL': (-20, 0, 0), 'forearmR': (-20, 0, 0)}), (1, {})]),
    },
)

# ---------- the bear: on all fours, a hump over its shoulders; it rears up on its hind legs to slam and roar (3.4 m
# standing, the game's bear.sm 230 units high at the werewolf's scale); the game's fur (middle 64 / 49 / 42, lightest
# 110 / 89 / 78) a little lighter, as the werewolf's, so its shape reads in the scene's light
# the bear's stance: up on its hind legs, its body leant forward, its fore paws hanging and its head level
UP = {'hips': (-22, 0, 0), 'hips@': (0, 0, -.22), 'thighL': (6, 0, 0), 'thighR': (6, 0, 0), 'shinL': (30, 0, 0), 'shinR': (30, 0, 0), 'footL': (-14, 0, 0), 'footR': (-14, 0, 0),
      'chest': (16, 0, 0), 'armL': (48, 0, -6), 'armR': (48, 0, 6), 'forearmL': (-6, 0, 0), 'forearmR': (-6, 0, 0), 'neck': (20, 0, 0), 'head': (6, 0, 0)}
def up(d): return {**UP, **d}

BEAR = dict(
    k=1.22,   # its mesh 2.8 m nose to tail, 1.8 m to the hump; the game's on all fours: 356 x 230 units = 3.4 x 2.2 m
    colour=(92, 72, 60), light=(140, 115, 100), claw=(60, 52, 46),
    pts=mirror({
        'hips': (0, .55, 1.05, .45), 'belly': (0, .02, 1.1, .55), 'chest': (0, -.5, 1.22, .58), 'hump': (0, -.42, 1.62, .42),
        'neck': (0, -.95, 1.32, .36), 'head': (0, -1.25, 1.38, .33), 'snout': (0, -1.55, 1.26, .17), 'nose': (0, -1.72, 1.23, .1),
        'jaw': (0, -1.45, 1.15, .13), 'earL': (.22, -1.12, 1.66, .1), 'eartipL': (.24, -1.1, 1.78, .05),
        'shL': (.35, -.6, 1.05, .3), 'elL': (.38, -.62, .6, .22), 'wrL': (.38, -.64, .2, .17), 'pawL': (.38, -.8, .09, .16),
        'clawaL': (.3, -.97, .05, .03), 'clawbL': (.39, -.99, .05, .03), 'clawcL': (.48, -.96, .05, .03),
        'hipL': (.33, .5, .95, .34), 'kneeL': (.35, .36, .55, .25), 'ankleL': (.35, .5, .2, .17), 'footL': (.35, .34, .08, .16), 'toeL': (.35, .2, .06, .11),
        'tail1': (0, .98, 1.05, .1), 'tail2': (0, 1.08, .98, .06),
    }),
    links=mirror_list([('hips', 'belly'), ('belly', 'chest'), ('chest', 'hump'), ('chest', 'neck'), ('neck', 'head'), ('head', 'snout'), ('snout', 'nose'), ('head', 'jaw'),
        ('head', 'earL'), ('earL', 'eartipL'),
        ('chest', 'shL'), ('shL', 'elL'), ('elL', 'wrL'), ('wrL', 'pawL'), ('pawL', 'clawaL'), ('pawL', 'clawbL'), ('pawL', 'clawcL'),
        ('hips', 'hipL'), ('hipL', 'kneeL'), ('kneeL', 'ankleL'), ('ankleL', 'footL'), ('footL', 'toeL'), ('hips', 'tail1'), ('tail1', 'tail2')]),
    light_pts={'snout', 'nose', 'jaw'}, claw_pts={'clawaL', 'clawbL', 'clawcL', 'clawaR', 'clawbR', 'clawcR'},
    bones=mirror_list([('hips', 'hips', 'tail2', None), ('spine', 'hips', 'belly', 'hips'), ('chest', 'belly', 'chest', 'spine'), ('neck', 'chest', 'head', 'chest'),
        ('head', 'head', 'nose', 'neck'), ('earL', 'earL', 'eartipL', 'head'),
        ('armL', 'shL', 'elL', 'chest'), ('forearmL', 'elL', 'wrL', 'armL'), ('handL', 'wrL', 'pawL', 'forearmL'),
        ('thighL', 'hipL', 'kneeL', 'hips'), ('shinL', 'kneeL', 'ankleL', 'thighL'), ('footL', 'ankleL', 'toeL', 'shinL')]),
    # its body is level, so a turn on X of the hips, spine or neck lifts its front (-) or lowers it (+); a leg's swings it back (+).
    # It stands as the game's does, up on its hind legs hunched, its fore paws hanging (UP), and goes on all fours to move
    moves={
        'idle': (2.6, True, [(0, UP), (.5, up({'chest': (-3, 0, 0), 'neck': (20, 0, 0), 'hips@': (0, 0, -.1)})), (1, UP)]),
        'run': (.7, True, [   # a bound: front legs together, then hind legs together
            (0, {'hips': (-6, 0, 0), 'armL': (-45, 0, 0), 'armR': (-38, 0, 0), 'forearmL': (20, 0, 0), 'forearmR': (16, 0, 0),
                 'thighL': (35, 0, 0), 'thighR': (28, 0, 0), 'shinL': (-10, 0, 0), 'shinR': (-8, 0, 0), 'neck': (6, 0, 0), 'hips@': (0, 0, .08)}),
            (.5, {'hips': (6, 0, 0), 'armL': (35, 0, 0), 'armR': (28, 0, 0), 'forearmL': (-30, 0, 0), 'forearmR': (-25, 0, 0),
                 'thighL': (-40, 0, 0), 'thighR': (-34, 0, 0), 'shinL': (30, 0, 0), 'shinR': (24, 0, 0), 'neck': (-6, 0, 0), 'hips@': (0, 0, -.04)}),
            (1, None)]),
        # a swipe of one paw from its stance, then of the other
        'attack': (.6, False, [(0, UP), (.4, up({'armR': (-60, 0, 25), 'forearmR': (-40, 0, 0), 'chest': (-6, 0, 12)})),
            (.65, up({'armR': (40, 0, -20), 'forearmR': (-10, 0, 0), 'chest': (6, 0, -14)})), (1, UP)]),
        'attack2': (.6, False, [(0, UP), (.4, up({'armL': (-60, 0, -25), 'forearmL': (-40, 0, 0), 'chest': (-6, 0, -12)})),
            (.65, up({'armL': (40, 0, 20), 'forearmL': (-10, 0, 0), 'chest': (6, 0, 14)})), (1, UP)]),
        # Furious Slam, Fury of the Mountain, Molten Crash, Rampage: up tall, paws high, then down on them on all fours
        'slam': (.9, False, [(0, UP), (.45, {'hips': (-72, 0, 0), 'thighL': (68, 0, 0), 'thighR': (68, 0, 0), 'shinL': (6, 0, 0), 'shinR': (6, 0, 0),
                'armL': (-95, 0, -15), 'armR': (-95, 0, 15), 'forearmL': (-25, 0, 0), 'forearmR': (-25, 0, 0), 'neck': (20, 0, 0), 'head': (-10, 0, 0)}),
            (.65, {'hips': (8, 0, 0), 'chest': (10, 0, 0), 'armL': (-20, 0, 0), 'armR': (-20, 0, 0), 'neck': (14, 0, 0), 'hips@': (0, 0, -.06)}), (1, UP)]),
        # Ferocious Roar: up tall, paws out, head thrown up
        'roar': (1.1, False, [(0, UP), (.3, {'hips': (-62, 0, 0), 'thighL': (58, 0, 0), 'thighR': (58, 0, 0), 'armL': (-30, 0, -40), 'armR': (-30, 0, 40),
                'neck': (-5, 0, 0), 'head': (-25, 0, 0)}),
            (.7, {'hips': (-64, 0, 0), 'thighL': (60, 0, 0), 'thighR': (60, 0, 0), 'armL': (-34, 0, -44), 'armR': (-34, 0, 44), 'neck': (-8, 0, 0), 'head': (-30, 0, 0)}), (1, UP)]),
    },
)

# ---------- Fury of the King's bear (the game's VesselOfWrathBalrog: a beast of dark rock and lava, spikes along its back,
# horns, a long tail; 528 x 240 units with its tail = 5.1 x 2.3 m): the bear's body and moves, with its spikes, horns and tail
# glowing as its lava does
KING = dict(BEAR,
    k=1.2, colour=(46, 38, 36), light=(255, 118, 36), claw=(30, 26, 25), glow=True,
    pts={**BEAR['pts'], **mirror({
        'tail1': (0, .98, 1.02, .22), 'tail2': (0, 1.55, .85, .16), 'tail3': (0, 2.1, .62, .09), 'tail4': (0, 2.5, .45, .03),
        'hornL': (.2, -1.12, 1.62, .07), 'horntipL': (.34, -.95, 2.0, .02),
        'spk1L': (.16, -.78, 2.05, .02), 'spk2L': (.2, -.42, 2.25, .02), 'spk3L': (.2, -.05, 1.95, .02), 'spk4L': (.16, .32, 1.72, .02),
        'sb1L': (.13, -.7, 1.6, .07), 'sb2L': (.16, -.4, 1.92, .07), 'sb3L': (.15, -.05, 1.55, .07), 'sb4L': (.12, .3, 1.38, .06),
        'tspk1': (0, 1.42, 1.3, .015), 'tspk2': (0, 1.98, 1.02, .015), 'tsb1': (0, 1.48, 1.0, .05), 'tsb2': (0, 2.02, .76, .04),
    })},
    links=[l for l in BEAR['links'] if l != ('tail1', 'tail2')] + mirror_list([('tail1', 'tail2'), ('tail2', 'tail3'), ('tail3', 'tail4'), ('head', 'hornL'), ('hornL', 'horntipL'),
        ('chest', 'sb1L'), ('sb1L', 'spk1L'), ('hump', 'sb2L'), ('sb2L', 'spk2L'), ('belly', 'sb3L'), ('sb3L', 'spk3L'), ('hips', 'sb4L'), ('sb4L', 'spk4L'),
        ('tail2', 'tsb1'), ('tsb1', 'tspk1'), ('tail3', 'tsb2'), ('tsb2', 'tspk2')]),
    light_pts={'horntipL', 'horntipR', 'spk1L', 'spk2L', 'spk3L', 'spk4L', 'spk1R', 'spk2R', 'spk3R', 'spk4R', 'tspk1', 'tspk2', 'nose'},
    bones=[('hips', 'hips', 'tail1', None)] + [b for b in BEAR['bones'] if b[0] != 'hips'] + [('tail', 'tail1', 'tail3', 'hips'), ('tail2', 'tail3', 'tail4', 'tail')],
)

def P(spec, k):   # a point in metres at the game's size
    v = spec['pts'][k] if isinstance(k, str) else k
    return Vector(v[:3]) * spec['k']

def build(name, spec):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    names = list(spec['pts'])
    me = bpy.data.meshes.new(name); me.from_pydata([P(spec, n) for n in names], [(names.index(a), names.index(b)) for a, b in spec['links']], [])
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    sk = ob.modifiers.new('skin', 'SKIN'); sk.use_smooth_shade = True
    for i, n in enumerate(names): r = spec['pts'][n][3] * spec['k']; me.skin_vertices[0].data[i].radius = (r, r); me.skin_vertices[0].data[i].use_root = n == names[0]
    ob.modifiers.new('sub', 'SUBSURF').levels = 2
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    for m in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    # colours: each face takes the material of the skeleton's point nearest to it
    mats = []
    for key, c in (('main', spec['colour']), ('light', spec['light']), ('claw', spec['claw'])):
        m = bpy.data.materials.new(key); m.diffuse_color = (*[(x / 255) ** 2.2 for x in c], 1); m.roughness = .85; m.use_nodes = True
        m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = m.diffuse_color; m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .85
        if key == 'light' and spec.get('glow'): m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = m.diffuse_color; m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 3
        ob.data.materials.append(m)
    pts = [(n, P(spec, n)) for n in names]
    for f in ob.data.polygons:
        n = min(pts, key=lambda p: (p[1] - f.center).length)[0]
        f.material_index = 2 if n in spec['claw_pts'] else 1 if n in spec['light_pts'] else 0
    # the rig: each bone's Z turned so its own X is the world's X (a turn on X bends it front to back)
    arm = bpy.data.armatures.new(name + '_rig'); rig = bpy.data.objects.new(name + '_rig', arm); bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
    for bn, a, b, par in spec['bones']:
        e = arm.edit_bones.new(bn); e.head, e.tail = P(spec, a), P(spec, b)
        d = (e.tail - e.head).normalized(); z = Vector((1, 0, 0)).cross(d)
        if z.length > .2: e.align_roll(z)
        if par: e.parent = arm.edit_bones[par]
    bpy.ops.object.mode_set(mode='OBJECT')
    ob.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    # a piece the automatic weights left out (a ball not joined to the rest) follows its nearest bone
    from mathutils.geometry import intersect_point_line
    segs = [(b.name, b.head_local, b.tail_local) for b in arm.bones]
    def near(co):
        def d(sg): t = max(0, min(1, intersect_point_line(co, sg[1], sg[2])[1])); return (co - sg[1].lerp(sg[2], t)).length
        return min(segs, key=d)[0]
    for v in ob.data.vertices:
        if sum(g.weight for g in v.groups) < 1e-3: ob.vertex_groups[near(v.co)].add([v.index], 1, 'REPLACE')
    return ob, rig

FPS = 30
def animate(rig, moves, K):
    rig.animation_data_create(); bones = rig.pose.bones
    for name, (dur, loop, keys) in moves.items():
        act = bpy.data.actions.new(name); rig.animation_data.action = act
        for t, k in keys:
            k = keys[0][1] if k is None else k
            f = 1 + round(t * dur * FPS)
            for b in bones:
                b.rotation_mode = 'XYZ'; r = k.get(b.name, (0, 0, 0)); b.rotation_euler = [math.radians(x) for x in r]
                b.location = [x * K for x in k.get(b.name + '@', (0, 0, 0))] if b.parent is None else (0, 0, 0)
                b.keyframe_insert('rotation_euler', frame=f)   # every bone in every move: one it leaves alone stays at rest
                if b.parent is None: b.keyframe_insert('location', frame=f)
        act.use_fake_user = True
    rig.animation_data.action = None
    for b in bones: b.rotation_euler = (0, 0, 0); b.location = (0, 0, 0)

def pose_at(rig, move, t):   # the rig at a share of a move (for its pictures)
    rig.animation_data.action = bpy.data.actions[move]; bpy.context.scene.frame_set(1 + round(t * rig.animation_data.action.frame_range[1] - 1))

def shot(path, side=True):   # a picture of the model as it stands (for checking its shape and poses)
    sc = bpy.context.scene
    cam = bpy.data.objects.get('cam') or bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    if cam.name not in sc.collection.objects: sc.collection.objects.link(cam)
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 4; sc.camera = cam
    cam.location = (6, 0, 1.2) if side else (3.5, -4.5, 2.2); cam.rotation_euler = (math.radians(90), 0, math.radians(90)) if side else (math.radians(78), 0, math.radians(38))
    sc.render.engine = 'BLENDER_WORKBENCH'; sc.display.shading.light = 'STUDIO'; sc.display.shading.color_type = 'MATERIAL'
    sc.render.resolution_x, sc.render.resolution_y = 480, 480; sc.render.filepath = path
    bpy.ops.render.render(write_still=True)

def main():
    for n in NAMES:
        spec = {'werewolf': WEREWOLF, 'bear': BEAR, 'bearking': KING}[n]
        ob, rig = build(n, spec)
        animate(rig, spec['moves'], spec['k'])
        if RENDER:
            shot(OUT + '/' + n + '_side.png'); shot(OUT + '/' + n + '_34.png', False)
            for mv in spec['moves']:
                pose_at(rig, mv, .5); bpy.context.view_layer.update(); e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
                print('POSE', n, mv, 'height %.2f m' % (max(v[2] for v in e.bound_box) - min(v[2] for v in e.bound_box)))
                for t in (.35, .6): pose_at(rig, mv, t); shot(OUT + '/%s_%s_%d.png' % (n, mv, t * 100), False)
            rig.animation_data.action = None
        bpy.ops.object.select_all(action='SELECT')
        bpy.ops.export_scene.gltf(filepath=OUT + '/' + n + '.glb', export_format='GLB', export_animation_mode='ACTIONS', export_force_sampling=True, export_yup=True, export_cameras=False, export_lights=False, use_selection=False)
        print('BUILT', n, 'size (m)', [round(x, 2) for x in ob.dimensions])

main()
