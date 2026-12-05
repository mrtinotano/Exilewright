# The simulator's animal forms (the werewolf), made in Blender from a skeleton of points: each point a ball of
# its radius (Blender's Skin modifier), smoothed once, rigged to bones and posed for each move. Their shapes, colours and
# sizes follow the game's (its shapeshift skins' textures and meshes); the moves are the app's own.
#   blender -b --disable-autoexec --python tools/beasts.py -- app/models werewolf              writes <out>/<name>.glb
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

def P(spec, k):
    v = spec['pts'][k] if isinstance(k, str) else k
    return Vector(v[:3])

def build(name, spec):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    names = list(spec['pts'])
    me = bpy.data.meshes.new(name); me.from_pydata([P(spec, n) for n in names], [(names.index(a), names.index(b)) for a, b in spec['links']], [])
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    sk = ob.modifiers.new('skin', 'SKIN'); sk.use_smooth_shade = True
    for i, n in enumerate(names): r = spec['pts'][n][3]; me.skin_vertices[0].data[i].radius = (r, r); me.skin_vertices[0].data[i].use_root = n == names[0]
    ob.modifiers.new('sub', 'SUBSURF').levels = 2
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    for m in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    # colours: each face takes the material of the skeleton's point nearest to it
    mats = []
    for key, c in (('main', spec['colour']), ('light', spec['light']), ('claw', spec['claw'])):
        m = bpy.data.materials.new(key); m.diffuse_color = (*[(x / 255) ** 2.2 for x in c], 1); m.roughness = .85; m.use_nodes = True
        m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = m.diffuse_color; m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .85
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
def animate(rig, moves):
    rig.animation_data_create(); bones = rig.pose.bones
    for name, (dur, loop, keys) in moves.items():
        act = bpy.data.actions.new(name); rig.animation_data.action = act
        for t, k in keys:
            k = keys[0][1] if k is None else k
            f = 1 + round(t * dur * FPS)
            for b in bones:
                b.rotation_mode = 'XYZ'; r = k.get(b.name, (0, 0, 0)); b.rotation_euler = [math.radians(x) for x in r]
                b.location = k.get(b.name + '@', (0, 0, 0)) if b.parent is None else (0, 0, 0)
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
        spec = {'werewolf': WEREWOLF}[n]
        ob, rig = build(n, spec)
        animate(rig, spec['moves'])
        if RENDER:
            shot(OUT + '/' + n + '_side.png'); shot(OUT + '/' + n + '_34.png', False)
            for mv in spec['moves']:
                for t in (.35, .6): pose_at(rig, mv, t); shot(OUT + '/%s_%s_%d.png' % (n, mv, t * 100), False)
            rig.animation_data.action = None
        bpy.ops.object.select_all(action='SELECT')
        bpy.ops.export_scene.gltf(filepath=OUT + '/' + n + '.glb', export_format='GLB', export_animation_mode='ACTIONS', export_force_sampling=True, export_yup=True, export_cameras=False, export_lights=False, use_selection=False)
        print('BUILT', n, len(ob.data.vertices), 'verts', len(rig.data.bones), 'bones', [g.name for g in ob.vertex_groups][:5])

main()
