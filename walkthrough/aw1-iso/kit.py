"""3D parts for the 2.5D film (Blender/Cycles, fixed isometric angle, no perspective).
python3 kit.py floor|stage0|stage1|<icon>[:frame] ... : pictures go to work/k. TH=threads S=samples K=scale"""
import bpy,bmesh,time,json,sys,math,random,os
from mathutils import Vector
TH=int(os.environ.get('TH','2'));SA=int(os.environ.get('S','24'));KK=float(os.environ.get('K','1'))
D=os.path.dirname(os.path.abspath(__file__));P=json.load(open(D+'/pebble.json'));OUTD=os.environ.get('OUT',D+'/work/k')
lin=lambda h:tuple(((v/255)/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in (int(h[i:i+2],16) for i in(0,2,4)))
def new():
    global sc,r,CU,M
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;r=sc.render;r.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=SA;c.use_adaptive_sampling=True;c.adaptive_threshold=.04;c.use_denoising=True;c.max_bounces=6;c.sample_clamp_indirect=4;c.sample_clamp_direct=0
    r.threads_mode='FIXED';r.threads=TH;r.image_settings.file_format='PNG';sc.view_settings.view_transform='Khronos PBR Neutral'
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(1,.84,.74,1);b.inputs[1].default_value=.20
    CU={};M={};mats()
def mat(col,rough=.6,metal=0,coat=0,em=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*lin(col),1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.06
    if em:p.inputs['Emission Color'].default_value=(*lin(col),1);p.inputs['Emission Strength'].default_value=em
    return m
def mats():
    global ground,line,black,char,cream,orange,copper,glow,hot,soft_or
    ground=mat('241F1E',.38,0,.25);line=mat('D84E18',.6,0,0,.10);black=mat('1B1716',.22,0,.9);char=mat('3A302D',.35,0,.6);cream=mat('FBF3EC',.32,0,.6);orange=mat('F05A1C',.3,0,.8);copper=mat('D08A62',.2,1);glow=mat('FF4A0C',.5,0,0,1.15);hot=mat('FF6A26',.4,0,0,.9);soft_or=mat('FFB08A',.35,0,.6)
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

def lights(k=1,area=1,gloss=True):
    su=bpy.data.lights.new('s','SUN');su.energy=2.5*k;su.angle=math.radians(9);su.color=(1,.92,.85);o=bpy.data.objects.new('s',su);sc.collection.objects.link(o);o.rotation_euler=Vector((.75,.30,-.80)).to_track_quat('-Z','Y').to_euler()
    for p,e,s,c in() if not area else(((-7,9,7),900,6,(1,.62,.42)),((9,3,9),500,7,(1,.9,.82))):
        a=bpy.data.lights.new('a','AREA');a.energy=e*k*.8;a.size=s;a.color=c;o=bpy.data.objects.new('a',a);o.visible_glossy=gloss;sc.collection.objects.link(o);o.location=p;o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
def shoot(name,x0,y0,x1,y1,px,clear):
    r.resolution_x=round((x1-x0)*px);r.resolution_y=round((y1-y0)*px);r.film_transparent=clear;r.image_settings.color_mode='RGBA' if clear else 'RGB'
    f=math.radians(54.7356);cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.clip_end=1000;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;co.rotation_euler=(f,0,math.radians(45))
    rt=Vector((.70711,.70711,0));up=Vector((-.40825,.40825,.8165));cam.ortho_scale=max(x1-x0,y1-y0);co.location=rt*((x0+x1)/2)+up*((y0+y1)/2)+rt.cross(up)*120
    t=time.time();r.filepath=f'{OUTD}/{name}.png';bpy.ops.render.render(write_still=True);print('DONE',name,round(time.time()-t),flush=True)
def floor():
    slab(0,0,-.5,200,200,1,ground)
    for i in range(-40,42,2):slab(i,0,0,.02,200,.012,line);slab(0,i,0,200,.02,.012,line)
PADS=[(-6,1),(-1.2,5.2),(1,-5.2),(5.9,-1.9)]
TR=[[(-6,1),(-3,1)],[(-1.2,5.2),(-1.2,2)],[(1,-5.2),(1,-2)],[(5.9,-1.9),(3,-1.9)]]
def trace(a,b,wd,h,m):box((a[0]+b[0])/2,(a[1]+b[1])/2,0,abs(a[0]-b[0])+wd,abs(a[1]-b[1])+wd,h,m,wd/2,.01)
def plinth(x,y,w,d,q):   # black gloss, copper edge, glowing foot
    box(x,y,.02,w+.34,d+.34,.05,glow,q+.17,.02);box(x,y,.05,w+.16,d+.16,.16,black,q+.08,.04);box(x,y,.21,w+.2,d+.2,.05,copper,q+.1,.02);box(x,y,.26,w,d,.18,black,q,.05)
def stage(n):
    floor();lights(1,1,False)
    for x in TR:trace(*x,.34,.05,black);trace(*x,.07,.07,glow)
    if n:plinth(0,0,8.6,5.4,.5);box(0,0,.44,7.9,4.7,.02,char,.36,.008)
    else:
        for s,z,h,m in((3.75,.02,.05,glow),(3.6,.06,.22,black),(3.64,.28,.05,copper),(3.5,.33,.2,black),(2.5,.53,.04,glow),(2.42,.55,.22,char),(2.46,.77,.05,copper),(2.35,.82,.16,black)):ext(peb(s),0,0,z,h,m,.02)
    for x,y in PADS:plinth(x,y,1.7,1.7,.36)
def icon(k,f):
    lights(1.05)
    if k=='ring':
        z=2.0;a=math.radians(9+f*float(os.environ.get('RSTEP','.25')))
        for s,th,e,m in((1.75,.21,.2,orange),(1.50,.035,.30,cream)):
            cu=bpy.data.curves.new('r','CURVE');cu.dimensions='3D';sp=cu.splines.new('NURBS');q=peb(s);sp.points.add(len(q)-1);sp.use_cyclic_u=True;sp.order_u=4
            for p,(u,v) in zip(sp.points,q):p.co=(u,v,0,1)
            cu.extrude=e;cu.bevel_depth=th;cu.bevel_resolution=8;o=link(bpy.data.objects.new('r',cu),m);o.location=(0,0,z);o.rotation_euler=(math.radians(90),0,a)
    elif k=='bars':
        for i,(h,m) in enumerate(((.5,char),(.85,copper),(1.2,cream),(1.75,orange))):box(-.66+i*.44,0,0,.36,.6,h,m,.08,.03)
    elif k=='donut':
        for a0,a1,m,h in((8,232,orange,.55),(240,318,cream,.42),(326,360,copper,.32)):
            n=max(4,int((a1-a0)/5));pt=lambda q,a:(q*math.cos(math.radians(a)),q*math.sin(math.radians(a)))
            ext([pt(.95,a0+(a1-a0)*i/n) for i in range(n+1)]+[pt(.48,a1-(a1-a0)*i/n) for i in range(n+1)],0,0,0,h,m,.03)
    elif k=='cloud':
        mb=bpy.data.metaballs.new('b');mb.resolution=.05;mb.render_resolution=.04;mb.threshold=.35;mb.materials.append(cream);o=bpy.data.objects.new('b',mb);sc.collection.objects.link(o)
        for x,z,q in((-.72,.42,.62),(-.2,.8,.86),(.42,.66,.74),(.82,.4,.56),(.1,.38,.7),(-.35,.36,.6)):e=mb.elements.new();e.co=(x,0,z);e.radius=q
        o.rotation_euler=(0,0,math.radians(45));box(0,0,-.32,1.35,1.35,.16,orange,.3,.04)
    elif k=='shop':
        box(0,0,0,1.7,1.3,.1,copper,.08);box(0,.05,.1,1.5,1.05,.95,black,.05);box(-.32,-.49,.3,.62,.06,.5,hot,.04,.01);box(.42,-.49,.12,.4,.06,.72,copper,.03,.01)
        for i in range(6):box(-.7+i*.28,-.42,1.02,.27,.62,.16,orange if i%2==0 else cream,.09,.04)
        box(0,.2,1.05,1.62,.8,.2,char,.06)
    elif k=='bag':
        box(0,0,0,1.15,.62,1.15,orange,.12,.05)
        cu=bpy.data.curves.new('h','CURVE');cu.dimensions='3D';sp=cu.splines.new('NURBS');pts=[(-.28,.95),(-.28,1.45),(0,1.75),(.28,1.45),(.28,.95)];sp.points.add(4);sp.use_endpoint_u=True;sp.order_u=3
        for p,(a,b) in zip(sp.points,pts):p.co=(a,-.05,b,1)
        cu.bevel_depth=.055;cu.bevel_resolution=5;link(bpy.data.objects.new('h',cu),copper);box(-.0,-.33,.35,.42,.03,.42,cream,.1,.01)
    elif k=='parcel':
        box(0,0,0,1.2,1.2,.95,soft_or,.05,.03);box(0,0,.0,.26,1.215,.96,orange,.02,.005);box(.86,-.55,0,.62,.62,.52,copper,.05,.03)
    elif k=='page':
        g=[box(0,0,0,1.35,.14,1.8,cream,.05,.03)]
        for i,(w,m) in enumerate(((.55,orange),(.95,copper),(.95,copper),(.7,copper))):box(-.5+w/2,-.09,1.4-i*.32,w,.04,.1,m,.02,.01)
        cyl(.62,-.42,0,.3,.12,orange)
    elif k=='coins':
        for x,y,n in((-.45,.3,9),(.15,-.05,6),(.62,-.55,3)):
            for i in range(n):cyl(x+math.sin(i*2.1)*.02,y+math.cos(i*1.7)*.02,i*.15,.36,.13,copper if (i+n)%4 else orange)
    elif k=='check':
        cyl(0,0,0,.95,.22,orange);cyl(0,0,.22,.8,.04,soft_or)
        cu=bpy.data.curves.new('h','CURVE');cu.dimensions='3D';sp=cu.splines.new('POLY');sp.points.add(2)
        for p,(a,b) in zip(sp.points,((-.42,.0),(-.1,-.3),(.42,.34))):p.co=(a,b,.38,1)
        cu.bevel_depth=.1;cu.bevel_resolution=6;cu.use_fill_caps=True;link(bpy.data.objects.new('h',cu),cream)
        for a,b in((-.42,.0),(-.1,-.3),(.42,.34)):ball(a,b,.28,.1,cream)
    elif k=='server':
        for i in range(4):
            box(0,0,.04+i*.42,1.3,1.1,.35,black,.12,.04);box(.24,-.56,.16+i*.42,.5,.03,.07,glow,.02,.005);box(-.42,-.56,.15+i*.42,.12,.03,.1,copper,.03,.005)
        box(0,0,1.72,1.2,1.0,.05,copper,.1,.02)
    elif k=='shield':
        q=[(0,-1.0),(.55,-.62),(.82,-.05),(.82,.62),(.42,.72),(0,.95),(-.42,.72),(-.82,.62),(-.82,-.05),(-.55,-.62)]
        for s,d,m in((1,.0,copper),(.8,-.10,orange)):
            o=ext([(a*s*.95,b*s*.95) for a,b in q],0,0,0,.2,m,.05);o.rotation_euler=(math.radians(90),0,math.radians(45));o.location=(-d*.7,d*.7,1.0)
    elif k=='tag':
        o=ext([(-.75,-.45),(.45,-.45),(.95,0),(.45,.45),(-.75,.45)],0,0,0,.2,orange,.05);o.location=(0,0,.3);cyl(.5,0,.4,.11,.04,cream);box(-.2,.1,.4,.7,.09,.03,cream,.04,.005);box(-.28,-.14,.4,.5,.09,.03,cream,.04,.005)
if __name__=='__main__':
    for a in sys.argv[1:]:
        k,_,f=a.partition(':');new()
        if k=='floor':floor();lights(1,0);shoot('floor',0,0,4*.707107,4*.408248,560*KK,False)
        elif k[:5]=='stage':stage(int(k[5:]));shoot(k,-12,-6,8,6,140*KK,False)
        elif k=='ring':icon(k,int(f));shoot(f'ring_{int(f):03d}',-2.3,-1.0,2.3,4.2,140*KK,True)
        else:icon(k,0);shoot(k,-1.5,-1.0,1.5,2.4,190*KK,True)
