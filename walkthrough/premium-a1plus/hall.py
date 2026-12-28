"""The hall: copper rings in the shape of the logo outline, fluted walls, polished floor. The camera moves one ring spacing, so the frames loop.
python3 hall.py <outdir> <width> <samples> <frames in loop> <first> <step> [threads]"""
import bpy,bmesh,json,sys,math,os
from mathutils import Vector
O,W,S,N,A,ST=sys.argv[1],*map(int,sys.argv[2:7]);TH=int(sys.argv[7]) if len(sys.argv)>7 else 4
D=os.path.dirname(os.path.abspath(__file__));P=json.load(open(D+'/pebble.json'));GAP=3.4;FL=-1.86
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;r=sc.render;r.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=S;c.use_adaptive_sampling=True;c.adaptive_threshold=.04;c.use_denoising=True;c.max_bounces=5;c.glossy_bounces=4;c.diffuse_bounces=2;c.sample_clamp_indirect=3;c.caustics_reflective=False
r.use_persistent_data=True;r.threads_mode='FIXED';r.threads=TH;r.resolution_x=W;r.resolution_y=W*9//16;r.image_settings.file_format='PNG';sc.view_settings.view_transform='Khronos PBR Neutral';sc.view_settings.exposure=float(os.environ.get('EXP','0'))
DARK=(.0105,.0085,.0082,1);w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.016,.0145,1)
def mat(fade,build):   # everything sinks into a warm haze with distance
    m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;n=t.nodes;n.clear();out=n.new('ShaderNodeOutputMaterial');sh=build(n,t)
    if fade:
        q=n.new('ShaderNodeCameraData');k=n.new('ShaderNodeMapRange');k.interpolation_type='SMOOTHSTEP';k.inputs[1].default_value,k.inputs[2].default_value=fade;b=n.new('ShaderNodeEmission');b.inputs[0].default_value=(.052,.0165,.0085,1);x=n.new('ShaderNodeMixShader')
        t.links.new(q.outputs['View Distance'],k.inputs[0]);t.links.new(k.outputs[0],x.inputs[0]);t.links.new(sh,x.inputs[1]);t.links.new(b.outputs[0],x.inputs[2]);sh=x.outputs[0]
    t.links.new(sh,out.inputs[0]);return m
def pbr(col,rough,metal=0,coat=0):
    def f(n,t):p=n.new('ShaderNodeBsdfPrincipled');p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.06;return p.outputs[0]
    return f
def glow(col,k):
    def f(n,t):e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=k;return e.outputs[0]
    return f
F=(9,34);copper=mat(F,pbr((.90,.52,.36),.22,1,.2));black=mat(F,pbr((.030,.024,.022),.30,.0,.8));flute=mat(F,pbr((.078,.062,.056),.36,.5,.25));trim=mat(F,pbr((.80,.40,.24),.3,1));line=mat((12,36),glow((1,.135,.012),1.15));base=mat((12,36),glow((1,.15,.018),1.0));floor=mat(None,pbr((.012,.0098,.0092),.13,0,1))
def add(cu,m,z):cu.materials.append(m);o=bpy.data.objects.new('r',cu);sc.collection.objects.link(o);o.location=(0,.12,z)
def ring(scale,depth,bev,m,zs):
    cu=bpy.data.curves.new('r','CURVE');cu.dimensions='3D';s=cu.splines.new('NURBS');q=P[::2];s.points.add(len(q)-1);s.use_cyclic_u=True;s.order_u=4
    for a,(x,y) in zip(s.points,q):a.co=(x*scale,y*scale,0,1)
    cu.extrude=depth;cu.bevel_depth=bev;cu.bevel_resolution=5;cu.resolution_u=6
    cu.materials.append(m)
    for z in zs:o=bpy.data.objects.new('r',cu);sc.collection.objects.link(o);o.location=(0,.12,z)
Z=[i*GAP for i in range(-11,3)]
ring(1.70,.17,.075,black,Z);ring(1.70,.012,.092,copper,[z+.20 for z in Z]);ring(1.70,.012,.092,copper,[z-.20 for z in Z]);ring(1.612,.02,.012,line,Z)
def mesh(v,f,m,smooth=False):
    me=bpy.data.meshes.new('m');me.from_pydata(v,[],f);me.materials.append(m)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new('m',me);sc.collection.objects.link(o);return o
def bx(x,y,z,a,b,d,m):
    me=bpy.data.meshes.new('b');q=bmesh.new();bmesh.ops.create_cube(q,size=1);q.to_mesh(me);q.free();me.materials.append(m);o=bpy.data.objects.new('b',me);sc.collection.objects.link(o);o.location=(x,y,z);o.scale=(a,b,d)
# fluted walls: half-round ribs, broken in every bay by a pier with a copper edge
R=.17
for sx in(-1,1):
    X=sx*3.95
    for zc in Z:
        n=8;ribs=[];v=[];f=[]
        for k in range(n):
            z0=zc+GAP*.5+(k-(n-1)/2)*2*R*1.0
            for j in range(13):a=math.pi*j/12;v+=[(X-sx*R*math.sin(a),FL,z0-R*math.cos(a)),(X-sx*R*math.sin(a),3.6,z0-R*math.cos(a))]
        for j in range(len(v)//2-1):f.append((2*j,2*j+1,2*j+3,2*j+2))
        mesh(v,f,flute,True)
        bx(X-sx*.12,.9,zc,.55,5.6,.60,black);bx(X-sx*.40,.9,zc+.30,.035,5.6,.035,trim);bx(X-sx*.40,.9,zc-.30,.035,5.6,.035,trim)
        bx(X-sx*.30,FL+.05,zc+GAP*.5,.03,.03,2.6,base)
for z in Z:   # light: a long soft box over each bay, warm fill grazing the walls
    for x,y,e,sz,rx,ry,col in((-.9,3.4,120,(2.4,1.0),-90,0,(1,.90,.82)),):
        l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size,l.size_y=sz;l.energy=e;l.color=col;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=(x,y,z+GAP*.55);o.rotation_euler=Vector((.35,-1,-.25)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False
    for sx in(-1,1):
        l=bpy.data.lights.new('b','AREA');l.shape='RECTANGLE';l.size=2.4;l.size_y=.12;l.energy=26;l.color=(1,.50,.24);o=bpy.data.objects.new('b',l);sc.collection.objects.link(o);o.location=(sx*3.35,FL+.12,z+GAP*.5);o.rotation_euler=Vector((sx*.42,1,0)).to_track_quat('-Z','X').to_euler();o.visible_camera=False;o.visible_glossy=False
# sunrise at the end of the hall
gm=bpy.data.materials.new('g');gm.use_nodes=True;t=gm.node_tree;n=t.nodes;n.clear();tc=n.new('ShaderNodeTexCoord');gr=n.new('ShaderNodeTexGradient');gr.gradient_type='SPHERICAL';ra=n.new('ShaderNodeValToRGB');ra.color_ramp.interpolation='EASE';q=ra.color_ramp.elements;q[0].color=(.052,.0165,.0085,1);q[1].color=(1.0,.50,.26,1);q[1].position=.98;z=q.new(.62);z.color=(.55,.105,.018,1);e=n.new('ShaderNodeEmission');e.inputs[1].default_value=1.25;ou=n.new('ShaderNodeOutputMaterial')
t.links.new(tc.outputs['Object'],gr.inputs[0]);t.links.new(gr.outputs[1],ra.inputs[0]);t.links.new(ra.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],ou.inputs[0])
gp=mesh([(-2,-2,0),(2,-2,0),(2,2,0),(-2,2,0)],[(0,1,2,3)],gm);gp.scale=(4.3,3.4,1)
mesh([(-40,FL,-80),(40,FL,-80),(40,FL,20),(-40,FL,20)],[(0,3,2,1)],floor);mesh([(-40,3.62,-80),(40,3.62,-80),(40,3.62,20),(-40,3.62,20)],[(0,1,2,3)],mat(F,pbr((.012,.010,.0095),.8)))
Z1=os.environ.get('DEPTH')
if Z1:   # exact distance of every pixel, used by between.py
    m=bpy.data.materials.new('d');m.use_nodes=True;t=m.node_tree;n=t.nodes;n.clear();q=n.new('ShaderNodeCameraData');e=n.new('ShaderNodeEmission');u=n.new('ShaderNodeOutputMaterial');t.links.new(q.outputs['View Z Depth'],e.inputs[1]);t.links.new(e.outputs[0],u.inputs[0])
    for o in list(sc.objects):
        if o.type=='LIGHT':bpy.data.objects.remove(o)
    sc.view_layers[0].material_override=m;c.samples=1;c.use_denoising=False;c.use_adaptive_sampling=False;c.max_bounces=0;c.pixel_filter_type='BOX';c.filter_width=.01;w.node_tree.nodes['Background'].inputs[1].default_value=0;r.image_settings.file_format='OPEN_EXR';r.image_settings.color_depth='32';r.image_settings.exr_codec='ZIP';c.sample_clamp_direct=0;c.sample_clamp_indirect=0
cam=bpy.data.cameras.new('c');cam.lens=25;cam.clip_end=300;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;os.makedirs(O,exist_ok=True)
for f in range(A,N,ST):
    fn=f"{O}/s{f:03d}{".exr" if Z1 else ".png"}"
    if os.path.exists(fn):continue
    co.location=(0,-.10,4.75-GAP*f/N);co.rotation_euler=(math.radians(.9),0,0);gp.location=(0,.1,co.location.z-33);r.filepath=fn;import time;t0=time.time();bpy.ops.render.render(write_still=True);print('SEC',f,round(time.time()-t0,1),flush=True)
