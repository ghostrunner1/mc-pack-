import time;T0=time.time()
import bpy,sys,math,mathutils,bmesh,json
a=sys.argv[sys.argv.index('--')+1:]; KEY,OUT,TARGET,RES=a[0],a[1],int(a[2]),int(a[3])
def key(o): return ' '.join(o.name.replace('·',' ').split())
roots=[o for o in bpy.data.objects if not o.parent and o.children and key(o).startswith(KEY+' ')]; print('INS корень',[o.name for o in roots]); R=roots[0]
def fam(o):
    out=[o]
    for c in o.children: out+=fam(c)
    return out
F=[o for o in fam(R) if o.type in('MESH','CURVE','FONT')]
def dy(o):
    y=[(o.matrix_world@mathutils.Vector(c)).y for c in o.bound_box]; return max(y)-min(y)
F=[o for o in F if not (o.name.split('.')[0] in('Crown highlight','Clasp bead') and dy(o)>20)]
keep=set(F)
for o in list(bpy.data.objects):
    if o not in keep and o.type in('MESH','CURVE','FONT'): bpy.data.objects.remove(o)
def flat(o,nobev):
    st=[];segs=[]
    if nobev:
        for m in o.modifiers:
            if m.type=='WEIGHTED_NORMAL': m.show_viewport=False; st.append(m)
            if m.type=='BEVEL': segs.append((m,m.segments)); m.segments=1
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); e=o.evaluated_get(dg)
    me=bpy.data.meshes.new_from_object(e,preserve_all_data_layers=True,depsgraph=dg)
    for m in st: m.show_viewport=True
    for m,q in segs: m.segments=q
    n=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(n); n.matrix_world=o.matrix_world.copy(); return n
low=[flat(o,True) for o in F]
bpy.context.view_layer.update()
pts=[n.matrix_world@v.co for n in low for v in n.data.vertices]
mn=mathutils.Vector(map(min,zip(*pts))); mx=mathutils.Vector(map(max,zip(*pts))); L=max(mx-mn); print('INS габарит',[round(x,2) for x in mx-mn],'мин',[round(x,2) for x in mn])
cam=[o for o in bpy.data.objects if o.type=='CAMERA'][0]; print('INS камера смотрит',[round(x,2) for x in cam.matrix_world.to_quaternion()@mathutils.Vector((0,0,-1))])
def tri(me): me.calc_loop_triangles(); return len(me.loop_triangles)
P=[]
for n in low:
    bb=[n.matrix_world@v.co for v in n.data.vertices]
    if not bb: bpy.data.objects.remove(n); continue
    d=sorted((max(c)-min(c)) for c in zip(*bb))
    if d[2]<0.010*L or (d[1]<0.003*L and d[2]<0.05*L): bpy.data.objects.remove(n); continue
    n.data.transform(n.matrix_world); n.matrix_world.identity()
    bm=bmesh.new(); bm.from_mesh(n.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=L*0.0003)
    bmesh.ops.dissolve_limit(bm,angle_limit=math.radians(2.5),verts=bm.verts,edges=bm.edges); bmesh.ops.triangulate(bm,faces=bm.faces)
    ar=sum(f.calc_area() for f in bm.faces); bm.to_mesh(n.data); bm.free(); P.append((n,ar,tri(n.data)))
S=sum(p[1]**.6 for p in P); print('INS деталей',len(P),'после чистки',sum(p[2] for p in P))
for n,ar,t in P:
    b=max(12,TARGET*ar**.6/S)
    if t>b: 
        m=n.modifiers.new('d','DECIMATE'); m.ratio=b/t
        dg=bpy.context.evaluated_depsgraph_get(); dg.update(); me=bpy.data.meshes.new_from_object(n.evaluated_get(dg)); n.modifiers.clear(); n.data=me
bpy.ops.object.select_all(action='DESELECT')
for n,_,_ in P: n.data.materials.clear(); n.select_set(True)
A=P[0][0]; bpy.context.view_layer.objects.active=A; bpy.ops.object.join(); A.name='LOW'; print('INS low треуг',tri(A.data))
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=0.004,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
from mathutils.bvhtree import BVHTree
import random; random.seed(1)
dg=bpy.context.evaluated_depsgraph_get(); hv=[];ht=[]
for o in F:
    e=o.evaluated_get(dg); m_=e.to_mesh(); b0=len(hv); hv+=[o.matrix_world@v.co for v in m_.vertices]; m_.calc_loop_triangles(); ht+=[tuple(b0+i for i in t_.vertices) for t_ in m_.loop_triangles]; e.to_mesh_clear()
hb=BVHTree.FromPolygons(hv,ht)
bm=bmesh.new(); bm.from_mesh(A.data)
def far(p): 
    r=hb.find_nearest(p); return r[3] if r[0] else 9
kill=[f for f in bm.faces if max([far(f.calc_center_median())]+[far((e.verts[0].co+e.verts[1].co)/2) for e in f.edges]+[far(v.co) for v in f.verts])>0.02*L]
print('INS улетевших граней',len(kill)); bmesh.ops.delete(bm,geom=kill,context='FACES')
lb=BVHTree.FromBMesh(bm); DD=[]
while len(DD)<40: DD.append(mathutils.Vector([random.gauss(0,1) for _ in range(3)]).normalized())
fl=[]
for f in bm.faces:
    if f.calc_area()<1e-12: continue
    n=f.normal; c=f.calc_center_median(); a_=b_=0
    for d in DD:
        q=d.dot(n)
        if lb.ray_cast(c+n*L*(1e-4 if q>0 else -1e-4),d)[0] is None:
            if q>0:a_+=1
            else:b_+=1
    if b_>a_+2: fl.append(f)
print('INS вывернутых',len(fl)); bmesh.ops.reverse_faces(bm,faces=fl); bm.to_mesh(A.data); bm.free(); A.data.update()
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
sc=bpy.context.scene; W=sc.world
print('INS мир',W.name,[(n.type,getattr(getattr(n,'image',None),'name',None)) for n in W.node_tree.nodes],[ (l.name,l.data.type,round(l.data.energy,1)) for l in bpy.data.objects if l.type=='LIGHT'])
for o in bpy.data.objects:
    if o.type=='LIGHT': o.hide_render=True
# металл оставляем, но не зеркальный: блик запекается в текстуру
for m in bpy.data.materials:
    if m.use_nodes:
        for nd in m.node_tree.nodes:
            if nd.type=='BSDF_PRINCIPLED':
                s_=nd.inputs['Metallic']; 
                if not s_.is_linked: s_.default_value=min(s_.default_value,0.55)
                r=nd.inputs['Roughness']
                if not r.is_linked: r.default_value=max(r.default_value,0.42)
nt=W.node_tree; bg=[n for n in nt.nodes if n.type=='BACKGROUND'][0]; 
sun=bpy.data.lights.new('s','SUN'); sun.energy=1.1; sun.angle=0.6; so=bpy.data.objects.new('s',sun); so.rotation_euler=(math.radians(28),math.radians(-18),0); sc.collection.objects.link(so)
img=bpy.data.images.new('bake',RES*2,RES*2); mt=bpy.data.materials.new('low'); mt.use_nodes=True; t=mt.node_tree.nodes.new('ShaderNodeTexImage'); t.image=img; mt.node_tree.nodes.active=t; A.data.materials.append(mt)
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=10; sc.cycles.use_denoising=False; sc.view_settings.view_transform='Standard'
import numpy as np
H=[]; dg=bpy.context.evaluated_depsgraph_get()
for o in F:
    e=o.evaluated_get(dg); me=bpy.data.meshes.new_from_object(e,preserve_all_data_layers=True,depsgraph=dg); n=len(me.vertices)
    if not n: continue
    cc=sum((v.co for v in me.vertices),mathutils.Vector())/n
    if 'far side' in o.name and sum((f.center-cc).dot(f.normal)<0 for f in me.polygons)>.8*len(me.polygons): me.flip_normals(); print('INS вывернут в исходнике',o.name)
    co=np.empty(n*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); lo=co.min(0); sz=np.maximum(co.max(0)-lo,1e-6)
    for nm,v in (('oc_',co),('gc_',(co-lo)/sz)):
        a=me.attributes.new(nm,'FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',v.astype(np.float32).ravel())
    h=bpy.data.objects.new('h',me); h.matrix_world=o.matrix_world.copy(); sc.collection.objects.link(h); H.append(h)
used=set()
for m in {sl.material for h in H for sl in h.material_slots if sl.material}:
    nt=m.node_tree
    for nd in list(nt.nodes):
        if nd.type=='TEX_COORD':
            for out in nd.outputs:
                if out.links:
                    used.add(out.name); 
                    if out.name in('Object','Generated'):
                        at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='oc_' if out.name=='Object' else 'gc_'
                        for l in list(out.links): t_=l.to_socket; nt.links.new(at.outputs['Vector'],t_)
print('INS координаты',used)
bpy.ops.object.select_all(action='DESELECT')
for h in H: h.select_set(True)
bpy.context.view_layer.objects.active=H[0]; bpy.ops.object.join(); HI=H[0]
for o in F: o.hide_render=True
F=[HI]
bpy.ops.object.select_all(action='DESELECT')
for o in F: o.hide_render=False; o.hide_set(False); o.select_set(True)
A.select_set(True); bpy.context.view_layer.objects.active=A
sc.render.bake.use_selected_to_active=True; sc.render.bake.cage_extrusion=0.012*L; sc.render.bake.max_ray_distance=0.03*L; sc.render.bake.margin=6
A.visible_shadow=False; A.visible_diffuse=False
print('INS до запекания',round(time.time()-T0));bpy.ops.object.bake(type='COMBINED',pass_filter={'DIRECT','INDIRECT','DIFFUSE','GLOSSY','EMIT'}); print('INS после',round(time.time()-T0));img.scale(RES,RES); img.filepath_raw=OUT+'.png'; img.file_format='PNG'; img.save()
em=mt.node_tree.nodes.new('ShaderNodeEmission'); mt.node_tree.links.new(t.outputs[0],em.inputs[0]); mt.node_tree.links.new(em.outputs[0],[n for n in mt.node_tree.nodes if n.type=='OUTPUT_MATERIAL'][0].inputs[0])
# масштаб в блок 0..1

if 'gun_barrel' in OUT:
    import numpy as np
    V=np.array([v.co[:] for v in A.data.vertices]); _,vec=np.linalg.eigh(np.cov((V-V.mean(0)).T)); ax=mathutils.Vector(vec[:,-1].tolist())
    if ax.z<0: ax=-ax
    A.data.transform(ax.rotation_difference(mathutils.Vector((-1,0,0))).to_matrix().to_4x4())
q=[v.co for v in A.data.vertices]; mn=mathutils.Vector(map(min,zip(*q))); mx=mathutils.Vector(map(max,zip(*q))); L=max(mx-mn)
c=(mn+mx)/2; A.data.transform(mathutils.Matrix.Translation(-c)); A.data.transform(mathutils.Matrix.Scale(1/L,4)); print('INS итог размер',[round(x/L,2) for x in mx-mn],'треуг',tri(A.data)); json.dump({'size':[(mx-mn)[i]/L for i in range(3)]},open(OUT+'.json','w'))
bpy.ops.object.select_all(action='DESELECT'); A.select_set(True)
bpy.ops.wm.obj_export(filepath=OUT+'.obj',export_selected_objects=True,export_materials=False,export_normals=True,export_uv=True,forward_axis='NEGATIVE_Z',up_axis='Y',export_triangulated_mesh=True)
# превью
for o in F: o.hide_render=True
for o in bpy.data.objects:
    if o.type=='LIGHT': o.hide_render=True
sc.render.resolution_x=600; sc.render.resolution_y=400; sc.render.film_transparent=True; sc.render.resolution_percentage=100; sc.render.filepath=OUT+'_prev.png'; pass
cd=bpy.data.cameras.new('c'); cd.type='ORTHO'; cd.ortho_scale=1.12; co=bpy.data.objects.new('c',cd); sc.collection.objects.link(co)
v=(cam.matrix_world.to_quaternion()@mathutils.Vector((0,0,1))); v=(v+mathutils.Vector((0.35,0,0.35))).normalized(); co.location=v*4; co.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler(); sc.camera=co; sc.cycles.samples=16; bpy.ops.render.render(write_still=True)

print('INS конец',round(time.time()-T0))
