"""The isometric world (Blender/Cycles, fixed angle, no perspective). One big picture is enough: every camera move is a pan or zoom over it.
python3 world.py <out.png> <pixels per unit> <samples> <x0> <y0> <x1> <y1> [threads]     x/y = screen units (right, up)"""
import bpy,bmesh,time,json,sys,math,random,os
OUT,PX,S=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]);X0,Y0,X1,Y1=map(float,sys.argv[4:8]);TH=int(sys.argv[8]) if len(sys.argv)>8 else 4
D=os.path.dirname(os.path.abspath(__file__));P=json.load(open(D+'/pebble.json'));random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;r=sc.render;r.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=S;c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.use_denoising=True;c.max_bounces=5;c.diffuse_bounces=3;c.sample_clamp_indirect=3
r.threads_mode='FIXED';r.threads=TH;r.resolution_x=round((X1-X0)*PX);r.resolution_y=round((Y1-Y0)*PX);r.image_settings.file_format='PNG';sc.view_settings.view_transform='Khronos PBR Neutral';sc.view_settings.exposure=float(os.environ.get('EXP','0'))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(1,.87,.79,1);b.inputs[1].default_value=.46
lin=lambda h:tuple(((v/255)/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in (int(h[i:i+2],16) for i in(0,2,4)))
def mat(col,rough=.6,metal=0,coat=0,em=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*lin(col),1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.1
    if em:p.inputs['Emission Color'].default_value=(*lin(col),1);p.inputs['Emission Strength'].default_value=em
    return m
ground=mat('352E2C',.5,0,.25);g2=mat('453B38',.5,0,.2);g3=mat('564A45',.55);ink=mat('231F1F',.3,0,.5);cream=mat('F7F1EB',.5);sand=mat('D9C6B5',.6);orange=mat('F06023',.38,0,.5);bronze=mat('C98A62',.28,1);glow=mat('F4581A',.4,0,0,.95);line=mat('E0561E',.6,0,0,.08);screen=mat('FFE9DC',.4,0,0,.3)
def link(o,m):sc.collection.objects.link(o);o.data.materials.append(m);return o
def rr(w,h,q,n=6):
    p=[];q=min(q,w/2-.001,h/2-.001)
    for cx,cy,a in((w/2-q,h/2-q,0),(-w/2+q,h/2-q,90),(-w/2+q,-h/2+q,180),(w/2-q,-h/2+q,270)):p+=[(cx+q*math.cos(math.radians(a+k*90/n)),cy+q*math.sin(math.radians(a+k*90/n))) for k in range(n+1)]
    return p
CU={}
def ext(pts,x,y,z0,h,m,bev=.03):
    k=(tuple(round(v,4) for q in pts for v in q),round(h,4),m.name,bev)
    if k not in CU:
        cu=bpy.data.curves.new('s','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';p=cu.splines.new('POLY');p.points.add(len(pts)-1);p.use_cyclic_u=True
        for q,(a,b2) in zip(p.points,pts):q.co=(a,b2,0,1)
        bv=min(bev,h/2.2);cu.extrude=h/2-bv;cu.bevel_depth=bv;cu.bevel_resolution=2;cu.offset=-bv;cu.materials.append(m);CU[k]=cu
    o=bpy.data.objects.new('s',CU[k]);sc.collection.objects.link(o);o.location=(x,y,z0+h/2);return o
box=lambda x,y,z0,w,d,h,m,q=.12,bev=.03:ext(rr(w,d,q),x,y,z0,h,m,bev)
peb=lambda s:[(a*s,b2*s) for a,b2 in P[::2]]
def ring(x,y,z,s,th,dep,m,inner=None):   # logo outline, standing, turned to the camera
    for rad,mm,e,zz in((s,m,dep,0),)+(((s-th*1.25,inner,dep*.35,dep*.75),) if inner else ()):
        cu=bpy.data.curves.new('r','CURVE');cu.dimensions='3D';sp=cu.splines.new('NURBS');q=peb(rad);sp.points.add(len(q)-1);sp.use_cyclic_u=True;sp.order_u=4
        for a,(u,v) in zip(sp.points,q):a.co=(u,v,0,1)
        cu.extrude=e;cu.bevel_depth=th if rad==s else th*.3;cu.bevel_resolution=6;o=link(bpy.data.objects.new('r',cu),mm);o.location=(x+zz*.7,y-zz*.7,z);o.rotation_euler=(math.radians(90),0,math.radians(45))
M={}
def mesh(key,m,build):   # repeated shapes share one mesh
    k=(key,m.name)
    if k not in M:me=bpy.data.meshes.new('m');build(me);me.materials.append(m);M[k]=me
    o=bpy.data.objects.new('m',M[k]);sc.collection.objects.link(o);return o
def bm(f):
    def g(me):b2=bmesh.new();f(b2);b2.to_mesh(me);b2.free()
    return g
def cyl(x,y,z,rad,h,m):
    def f(b2):bmesh.ops.create_cone(b2,cap_ends=True,segments=40,radius1=rad,radius2=rad,depth=h);bmesh.ops.bevel(b2,geom=[e for e in b2.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-6],offset=.014,segments=2,affect='EDGES')
    mesh(('c',rad,h),m,bm(f)).location=(x,y,z+h/2)
def ball(x,y,z,rad,m):
    def f(b2):
        bmesh.ops.create_uvsphere(b2,u_segments=48,v_segments=24,radius=1)
        for q in b2.faces:q.smooth=True
    o=mesh('ball',m,bm(f));o.location=(x,y,z+rad);o.scale=(rad,)*3
def slab(x,y,z,a,b3,h,m):o=mesh('cube',m,bm(lambda b2:bmesh.ops.create_cube(b2,size=1)));o.location=(x,y,z);o.scale=(a,b3,h)
slab(20,20,-.5,300,300,1,ground)
for i in range(-50,95,2):   # orange grid
    slab(i-1,20,0,.016,300,.012,line);slab(20,i-1,0,300,.016,.012,line)
# the route
ST=[(0,0),(14,0),(14,14),(28,14),(28,28),(42,28),(42,35),(42,42),(42,49)]
OFF=float(os.environ.get('OFF','0'))
def seg(a,b2,wd,h,m,z=0):
    x=(a[0]+b2[0])/2;y=(a[1]+b2[1])/2;box(x,y,z,abs(a[0]-b2[0])+wd,abs(a[1]-b2[1])+wd,h,m,wd/2,.02)
R=[(-30,0),(14,0),(14,14),(28,14),(28,28),(42,28),(42,80)]
for a,b2 in zip(R,R[1:]):seg(a,b2,.92,.10,ink);seg(a,b2,.16,.135,glow)
# scenery: a low city that leaves room around the stops and the route
def free(x,y,pad):
    for a,b2 in zip(R,R[1:]):
        if min(a[0],b2[0])-pad<x<max(a[0],b2[0])+pad and min(a[1],b2[1])-pad<y<max(a[1],b2[1])+pad:return False
    for i,(sx,sy) in enumerate(ST):
        hw,hd=((6.4,5.2) if i<5 else (4.2,3.4))
        if abs(x-sx)<hw and abs(y-sy)<hd:return False
    return True
def stack(x,y,k):
    n=random.random()
    if n<.42:   # plain tiles
        z=0;s=random.choice([1.2,1.4,1.6,1.7])
        for j in range(random.choice([1,1,2,3])):h=random.choice([.14,.22,.34]);box(x,y,z,s,s,h,random.choice([g2,g3,g2,ink]) if j==0 else random.choice([g3,sand,g2]),.2);z+=h;s*=.74
    elif n<.60:   # servers
        for j in range(random.choice([3,4,5,6])):
            box(x,y,.05+j*.3,1.25,1.05,.25,ink,.1);box(x+.2,y-.53,.13+j*.3,.55,.03,.06,glow,.01,.005)
    elif n<.70:   # coins
        for j in range(3):
            for q in range(random.choice([2,4,6,8])):cyl(x-.42+j*.42,y+.3-j*.3,q*.085,.2,.075,bronze)
    elif n<.80:   # bar chart
        box(x,y,0,1.6,1.1,.12,g3,.12)
        for j in range(4):box(x-.54+j*.36,y,.12,.24,.5,.25+.28*j*random.uniform(.6,1.1),orange if j==3 else sand,.05)
    elif n<.88:   # parcels
        box(x,y,0,.8,.8,.7,sand,.05);box(x,y,.0,.82,.16,.715,orange,.03);box(x+.62,y-.5,0,.5,.5,.45,bronze,.05)
    elif n<.94:ball(x,y,.0,random.uniform(.3,.5),random.choice([cream,orange,bronze]))
    else:box(x,y,0,1.3,1.3,random.choice([1.0,1.3,1.6,1.9]),cream if random.random()<.45 else g3,.22)
n=0
for gx in range(-44,92,2):
    for gy in range(-44,92,2):
        sx,sy=.7071*(gx+gy),.4082*(gy-gx)
        if -14<sx<80 and -29<sy<29 and free(gx,gy,1.35) and random.random()<(.60 if -11<sy<8.5 else .30):
            near=min(abs(gx-a)+abs(gy-b2) for a,b2 in ST);stack(gx+random.uniform(-.12,.12),gy+random.uniform(-.12,.12),near);n+=1
# stops
def pad(x,y,w2,d,top=cream):box(x,y,0,w2+1.0,d+1.0,.16,g3,.5,.04);box(x,y,.16,w2+.5,d+.5,.20,orange,.36,.04);box(x,y,.36,w2+.16,d+.16,.24,top,.25,.04)
box(-.6,1.0,0,8.4,6.6,.18,g3,.6,.04);box(-.6,1.0,.18,7.8,6.0,.22,ink,.5,.04);box(-.6,1.9,.40,5.6,3.6,.34,cream,.4,.04);box(-.6,2.1,.74,4.4,2.5,.2,orange,.3,.04);ring(-.6,2.1,2.85,1.72,.2,.22,cream,glow)
pad(14,0,8.0,4.5);pad(14,14,8.6,5.4,sand)
for i in range(5):box(14,14+1.95-i*.98,.60,8.7,.9,1.30-i*.28,cream if i<4 else orange,.08)
box(28,14.6,0,9,7.4,.18,g3,.6,.04);box(28,14.6,.18,8.4,6.8,.22,orange,.5,.04);box(28,15.6,.40,5.6,3.4,.34,ink,.4,.04);ring(28,15.6,2.75,1.8,.24,.3,orange,screen)
pad(28,28,8.4,5.2,ink)
for i,(x,y) in enumerate(ST[5:]):box(x,y,0,4.4,5.6,.16,g3,.4,.04);box(x,y,.16,3.6,5.0,.22,orange if i%2==0 else sand,.34,.04);box(x-.5,y,.38,1.3,4.6,.26,cream,.2,.04)
su=bpy.data.lights.new('s','SUN');su.energy=3.3;su.angle=math.radians(7);su.color=(1,.93,.86);so=bpy.data.objects.new('s',su);sc.collection.objects.link(so)
from mathutils import Vector
so.rotation_euler=Vector((.75,.30,-.78)).to_track_quat('-Z','Y').to_euler()
f=math.radians(54.7356);cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.clip_end=1000;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;co.rotation_euler=(f,0,math.radians(45))
rt=Vector((.70711,.70711,0));up=Vector((-.40825,.40825,.8165));fw=rt.cross(up);cam.ortho_scale=max(X1-X0,Y1-Y0);co.location=rt*((X0+X1)/2)+up*((Y0+Y1)/2)+fw*120
T0=time.time();print('built',flush=True);r.filepath=OUT;bpy.ops.render.render(write_still=True);print('objects',n,'render',round(time.time()-T0),'s')
