"""The gallery (Blender/Cycles). Blank slabs stand where the product screens go, so their shadows are real; the screens are laid on top later.
python3 gallery.py <outdir> <width> <samples> <threads> <part> <parts>   |   ... <outdir> <width> <samples> <threads> f 150 400 ..."""
import bpy,json,sys,math,os
O,W,S,TH=sys.argv[1],*map(int,sys.argv[2:5]);D=os.path.dirname(os.path.abspath(__file__));P=json.load(open(D+'/pebble.json'));C=json.load(open(D+'/work/path.json'))
L=json.load(open(D+'/layout.json'))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;r=sc.render;r.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=S;c.use_adaptive_sampling=True;c.adaptive_threshold=.08;c.use_denoising=True;c.max_bounces=4;c.diffuse_bounces=2;c.denoising_prefilter='FAST';c.denoising_quality='BALANCED';c.glossy_bounces=2;c.sample_clamp_indirect=3;c.caustics_reflective=False
r.use_persistent_data=True;r.threads_mode='FIXED';r.threads=TH;r.resolution_x=W;r.resolution_y=W*9//16;r.image_settings.file_format='PNG';sc.view_settings.view_transform=os.environ.get('VT','Khronos PBR Neutral');sc.view_settings.exposure=float(os.environ.get('EXP','-.15'))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(.93,.95,1,1);b.inputs[1].default_value=.70
def lin(h):return tuple(((v/255)/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in (int(h[i:i+2],16) for i in(0,2,4)))
def mat(col,rough,noise=0,scale=3,bump=0,coat=0,col2=None):
    m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;p=t.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*lin(col),1);p.inputs['Roughness'].default_value=rough;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.06
    if noise or bump:
        g=t.nodes.new('ShaderNodeNewGeometry');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=noise and (scale*.35,scale*2.6,scale) or (scale,)*3;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Detail'].default_value=7;t.links.new(g.outputs['Position'],mp.inputs[0]);t.links.new(mp.outputs[0],n.inputs['Vector'])
        if noise:
            rp=t.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.36;rp.color_ramp.elements[1].position=.66;rp.color_ramp.elements[0].color=(*lin(col2),1);rp.color_ramp.elements[1].color=(*lin(col),1);t.links.new(n.outputs[0],rp.inputs[0]);t.links.new(rp.outputs[0],p.inputs['Base Color'])
        if bump:bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=.02;t.links.new(n.outputs[0],bu.inputs['Height']);t.links.new(bu.outputs[0],p.inputs['Normal'])
    return m
plaster=mat('EFEBE7',.9,0,9,.25);stone=mat('E6DFD8',.5,1,1.1,.05,0,'D8CEC5');dark=mat('2A2523',.42,0,1.2,.04,.15);orange=mat('F06023',.28,0,1,0,.7);oplaster=mat('EE5F24',.85,0,9,.25);floor=mat('E2DBD4',.22,1,.9,0,.3,'D6CCC3');slab=mat('FBF9F7',.5);metal=mat('C9A287',.25);metal.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1
def add(o,m):sc.collection.objects.link(o);o.data.materials.append(m);return o
def cube(x0,x1,y0,y1,z0,z1,m,bev=.025):
    me=bpy.data.meshes.new('b');X,Y,Z=(x0,x1),(y0,y1),(z0,z1);v=[(a,b,c) for a in X for b in Y for c in Z];me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);o=add(bpy.data.objects.new('b',me),m)
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3
    return o
def shape(pts,m,z,ext,bev,x=0,y=0,fill=True,ring=0,cyc='POLY'):
    cu=bpy.data.curves.new('s','CURVE');cu.dimensions='2D' if fill else '3D';cu.fill_mode='BOTH' if fill else 'FULL'
    s=cu.splines.new(cyc);s.points.add(len(pts)-1);s.use_cyclic_u=True
    if cyc=='NURBS':s.order_u=4
    for q,(a,b) in zip(s.points,pts):q.co=(a,b,0,1)
    cu.extrude=ext;cu.bevel_depth=bev;cu.bevel_resolution=5;cu.resolution_u=8;cu.offset=-bev if fill else 0;o=add(bpy.data.objects.new('s',cu),m);o.location=(x,y,z);return o
def rrect(w,h,rad):
    p=[]
    for cx,cy,a in((w/2-rad,h/2-rad,0),(-w/2+rad,h/2-rad,90),(-w/2+rad,-h/2+rad,180),(w/2-rad,-h/2+rad,270)):p+=[(cx+rad*math.cos(math.radians(a+k*11.25)),cy+rad*math.sin(math.radians(a+k*11.25))) for k in range(9)]
    return p
peb=lambda s:[(a*s,b*s) for a,b in P[::3]]
def sph(x,y,z,rad,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=rad,location=(x,y+rad,z));o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m)
def col(x,z,rad,y0,y1,m,ribs=22):   # fluted column
    pts=[((rad+.035*math.cos(ribs*a))*math.cos(a),(rad+.035*math.cos(ribs*a))*math.sin(a)) for a in [2*math.pi*k/(ribs*8) for k in range(ribs*8)]];o=shape(pts,m,0,(y1-y0)/2,0);o.rotation_euler=(math.radians(90),0,0);o.location=(x,(y0+y1)/2,z)
BT,FL=L['bench'],-2.35
cube(-30,90,FL-.2,FL,-12,30,floor,0);cube(-30,90,FL,9,-2.4,-2.0,plaster,0)
for a,b2 in((-6,6),(5.2,22.3),(31.7,62)):
    if a>0:cube(a,b2,FL,BT-.035,-1.1,.62,stone,.03);cube(a,b2,BT-.035,BT,-1.1,.632,orange,.008)
# title: the logo outline as a relief, with a pebble sculpture
shape(peb(2.05),plaster,-1.78,.2,.05,0,.32,False,0,'NURBS');shape(peb(1.86),orange,-1.72,0,.028,0,.32,False,0,'NURBS')
cube(2.75,4.35,FL,-1.15,-1.2,.1,stone);shape(peb(.62),orange,-.55,.13,.09,3.5,-.53);cube(-4.6,-3.1,FL,-1.5,-1.4,-.2,stone);sph(-3.85,-1.5,-.8,.42,stone);col(-5.2,-1.2,.42,FL,8,plaster)
# colour room for the chapter
cube(22.3,31.7,FL,9,-1.95,-1.55,oplaster,0);cube(22.3,22.62,FL,9,-1.6,.75,oplaster,.02);cube(31.38,31.7,FL,9,-1.6,.75,oplaster,.02)
shape(peb(2.05),oplaster,-1.42,.16,.05,27,.32,False,0,'NURBS');cube(29.6,30.9,FL,-1.3,-1.3,-.1,oplaster);sph(30.25,-1.3,-.7,.46,plaster);cube(23.0,24.6,FL,-1.6,-1.4,0,oplaster);shape(peb(.5),plaster,-.7,.1,.08,23.8,-1.08)
# sculptures between the exhibits
sph(5.75,BT,-.55,.34,stone);col(12.75,-1.35,.36,BT,8,plaster);shape(peb(.44),orange,-.75,.1,.07,13.6,BT+.45);col(21.1,-1.3,.36,BT,8,plaster);sph(14.35,BT,-.3,.24,stone);sph(39.75,BT,-.6,.36,stone);col(32.6,-1.35,.36,BT,8,plaster);col(40.9,-1.35,.36,BT,8,plaster);shape(peb(.4),orange,-.8,.1,.07,41.9,BT+.41);sph(60.6,BT,-.5,.4,stone)
for i,q in L['slabs'].items():
    shape(rrect(q['w'],q['h'],q['r']),dark if q.get('dark') else slab,q['z']-q.get('d',.07)/2,q.get('d',.07)/2-.008,.008,q['x'],q['y'])
    if q.get('ledge'):cube(q['x']-q['w']/2-.12,q['x']+q['w']/2+.12,q['y']-q['h']/2-.06,q['y']-q['h']/2-.005,-2.0,q['z']+.1,orange if q['ledge']==2 else stone,.012)
# sun through tall windows
su=bpy.data.lights.new('s','SUN');su.energy=4.6;su.angle=math.radians(1.6);su.color=(1,.945,.875);so=bpy.data.objects.new('s',su);sc.collection.objects.link(so);from mathutils import Vector
d=Vector((.62,-.60,-.72)).normalized();so.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
blk=mat('201c1a',1)
for k in range(-3,22):
    x=k*4.6-13
    for x0,x1,y0,y1 in((x,x+1.25,-3,24),(x+2.85,x+2.98,-3,24)):o=cube(x0,x1,y0,y1,13,13.1,blk,0);o.visible_camera=False;o.visible_diffuse=False;o.visible_glossy=False
o=cube(-60,100,11.4,11.65,13,13.1,blk,0);o.visible_camera=False;o.visible_diffuse=False;o.visible_glossy=False
cam=bpy.data.cameras.new('c');cam.lens=35;cam.sensor_width=36;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
if os.environ.get('DEPTH'):   # exact distance of every pixel, used by between.py
    m=bpy.data.materials.new('z');m.use_nodes=True;t=m.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');q=t.nodes.new('ShaderNodeCameraData');u=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(q.outputs['View Z Depth'],e.inputs[1]);t.links.new(e.outputs[0],u.inputs[0])
    bpy.context.view_layer.material_override=m;c.samples=1;c.use_denoising=False;c.use_adaptive_sampling=False;c.max_bounces=0;c.sample_clamp_direct=0;c.pixel_filter_type='BOX';c.filter_width=.01;r.image_settings.file_format='OPEN_EXR';r.image_settings.color_depth='32'
EX='.exr' if os.environ.get('DEPTH') else '.png'
os.makedirs(O,exist_ok=True);F=list(map(int,sys.argv[6:])) if sys.argv[5]=='f' else (list(range(102,1098)) if sys.argv[5]=='all' else [0]) if sys.argv[5]=='all' else json.load(open(D+'/work/keys.json'))[int(sys.argv[5])::int(sys.argv[6])]
for f in F:
    n=f'{O}/g{f:04d}'+EX
    if os.path.exists(n):continue
    x,y,z,a=C[f];co.location=(x,y,z);co.rotation_euler=(0,math.radians(a),0);r.filepath=n;import time;_=time.time();bpy.ops.render.render(write_still=True);print('FT',f,round(time.time()-_,1),flush=True)
