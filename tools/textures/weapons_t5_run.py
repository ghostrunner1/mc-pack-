# Модели Foundry T5 через модуль bpy (pip install bpy): выравнивает наклон, запускает weapons3d_bake.py или рисует иконку.
# weapons_t5_run.py <blend> <скрипт> <ключ> <out> <треуг> <рес> [выбросить: ось:доля:сторона]
import bpy, sys, mathutils
blend, script, KEY, OUT, T, RES = sys.argv[1:7]; CUT = sys.argv[7] if len(sys.argv) > 7 else ''
bpy.ops.wm.open_mainfile(filepath=blend, load_ui=False, use_scripts=False)
R = [o for o in bpy.data.objects if not o.parent and o.type == 'EMPTY' and o.name.startswith(KEY + ' ')][0]
print('INS поворот', [round(x, 2) for x in R.rotation_euler]); TILT = R.matrix_world.copy()
def cut():
    if not CUT: return
    ax, k, side = CUT.split(':'); i = 'xyz'.index(ax); k = float(k)
    M = [o for o in R.children_recursive if o.type in ('MESH', 'CURVE', 'FONT')]
    B = {o: [(o.matrix_world @ mathutils.Vector(c))[i] for c in o.bound_box] for o in M}
    lo, hi = min(min(b) for b in B.values()), max(max(b) for b in B.values()); t = lo + (hi - lo) * k; n = 0
    for o, b in B.items():
        c = (min(b) + max(b)) / 2
        if (c > t) == (side == '+'): bpy.data.objects.remove(o); n += 1
    print('INS выброшено', n)
if script == 'icon':
    R.rotation_euler = (0.175, -0.008, 0.262) if 'barrel' not in OUT else R.rotation_euler
    save = R.rotation_euler.copy(); R.rotation_euler = (0, 0, 0); bpy.context.view_layer.update(); cut(); R.rotation_euler = save; bpy.context.view_layer.update()
    keep = set(R.children_recursive)
    for o in list(bpy.data.objects):
        if o not in keep and o != R and o.type in ('MESH', 'CURVE', 'FONT'): bpy.data.objects.remove(o)
    s = bpy.context.scene; cam = s.camera; q = cam.matrix_world.to_quaternion(); dg = bpy.context.evaluated_depsgraph_get()
    P = [q.inverted() @ (o.evaluated_get(dg).matrix_world @ mathutils.Vector(c)) for o in keep if o.type in ('MESH', 'CURVE', 'FONT') for c in o.bound_box]
    a = [min(p[i] for p in P) for i in range(3)]; b = [max(p[i] for p in P) for i in range(3)]
    cam.parent = None; cam.constraints.clear(); cam.animation_data_clear()
    cam.matrix_world = mathutils.Matrix.Translation(q @ mathutils.Vector(((a[0]+b[0])/2, (a[1]+b[1])/2, b[2] + 60))) @ q.to_matrix().to_4x4()
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(b[0]-a[0], b[1]-a[1]) * 1.1; cam.data.shift_x = cam.data.shift_y = 0; cam.data.clip_end = 1000
    s.render.engine = 'CYCLES'; s.cycles.samples = 24; s.cycles.use_denoising = True; s.render.film_transparent = True; s.render.use_compositing = False
    s.render.resolution_x = s.render.resolution_y = 320; s.render.resolution_percentage = 100; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.render.filepath = OUT; bpy.ops.render.render(write_still=True); print('INS иконка')
else:
    R.rotation_euler = (0, 0, 0); bpy.context.view_layer.update(); cut()
    sys.argv = ['x', '--', KEY, OUT, T, RES]
    src = open(script).read().replace("pass_filter={'DIRECT','INDIRECT','DIFFUSE','GLOSSY'}", "pass_filter={'DIRECT','INDIRECT','DIFFUSE','GLOSSY','EMIT'}")
    exec(compile(src, script, 'exec'))
