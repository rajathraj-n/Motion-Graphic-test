"""The stage and the six chapter emblems (Blender/Cycles).
python3 stage.py <outdir> <width> <samples> <threads> <set:frame> ...     sets 1-6 are the chapters, 0 is the opening. Frames run 0-90."""
import bpy,bmesh,json,sys,math,os,time
from mathutils import Vector,Matrix
O,W,S,TH=sys.argv[1],*map(int,sys.argv[2:5]);JOBS=[tuple(map(int,a.split(':'))) for a in sys.argv[5:]]
D=os.path.dirname(os.path.abspath(__file__));P=json.load(open(D+'/pebble.json'));os.makedirs(O,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;r=sc.render;r.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=S;c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.use_denoising=True;c.max_bounces=5;c.diffuse_bounces=2;c.glossy_bounces=4;c.transmission_bounces=4;c.sample_clamp_indirect=3;c.caustics_reflective=False;c.caustics_refractive=False
r.use_persistent_data=True;r.threads_mode='FIXED';r.threads=TH;r.resolution_x=W;r.resolution_y=W*9//16;sc.view_settings.view_transform='Khronos PBR Neutral'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.060,.050,.046,1)
lin=lambda h:tuple(((v/255)/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in (int(h[i:i+2],16) for i in(0,2,4)))
def mat(col,rough=.4,metal=0,coat=0,em=0,emc=None):
    m=bpy.data.materials.new('m');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*(lin(col) if isinstance(col,str) else col),1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.05
    if em:p.inputs['Emission Color'].default_value=(*lin(emc or col),1);p.inputs['Emission Strength'].default_value=em
    return m
copper=mat((.92,.50,.34),.20,1,.25);satin=mat((.86,.47,.32),.36,1);black=mat('1c1817',.16,.0,1);smoke=mat('2c2523',.28,.35,.8);orange=mat('F06023',.22,0,1);ivory=mat('F6EEE8',.26,0,.8);glow=mat('000000',.5,0,0,1.0,'FF5F1C');steel=mat((.62,.58,.56),.22,1)
# polished floor with the brand grid set into it
fm=mat('171312',.14,0,.9);t=fm.node_tree;n=t.nodes;p=n['Principled BSDF'];tc=n.new('ShaderNodeTexCoord');sep=n.new('ShaderNodeSeparateXYZ');t.links.new(tc.outputs['Object'],sep.inputs[0]);ln=[]
def M(op,a,b=None,v=None):
    q=n.new('ShaderNodeMath');q.operation=op;t.links.new(a,q.inputs[0])
    if b is not None:t.links.new(b,q.inputs[1])
    if v is not None:q.inputs[1].default_value=v
    return q.outputs[0]
for ax in(0,1):ln.append(M('LESS_THAN',M('ABSOLUTE',M('SUBTRACT',M('FRACT',M('DIVIDE',sep.outputs[ax],v=1.1)),v=.5)),v=.0085))
g=M('MAXIMUM',ln[0],ln[1]);dist=n.new('ShaderNodeVectorMath');dist.operation='LENGTH';t.links.new(tc.outputs['Object'],dist.inputs[0]);mr=n.new('ShaderNodeMapRange');mr.interpolation_type='SMOOTHSTEP';mr.inputs[1].default_value,mr.inputs[2].default_value,mr.inputs[3].default_value,mr.inputs[4].default_value=1.5,13,.62,0;t.links.new(dist.outputs['Value'],mr.inputs[0]);p.inputs['Emission Color'].default_value=(*lin('FF5A16'),1);t.links.new(M('MULTIPLY',g,mr.outputs[0]),p.inputs['Emission Strength'])
def ob(me,m,par=None,loc=(0,0,0),rot=(0,0,0),smooth=True,bev=0,seg=4):
    me.materials.clear();me.materials.append(m);o=bpy.data.objects.new('o',me);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;o.parent=par
    if smooth and hasattr(me,'polygons'):me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.harden_normals=False
        o.modifiers.new('n','WEIGHTED_NORMAL')
    return o
def bmesh_(f):me=bpy.data.meshes.new('m');b=bmesh.new();f(b);b.to_mesh(me);b.free();return me
def box(par,x,y,z,a,b,h,m,bev=.05,rot=(0,0,0)):   # x right, y away, z up (bottom)
    me=bmesh_(lambda q:bmesh.ops.create_cube(q,size=1,matrix=Matrix.Diagonal((a,b,h,1))));return ob(me,m,par,(x,y,z+h/2),rot,True,bev)
def cyl(par,x,y,z,rad,h,m,bev=.03,rot=(0,0,0)):return ob(bmesh_(lambda q:bmesh.ops.create_cone(q,cap_ends=True,segments=72,radius1=rad,radius2=rad,depth=h)),m,par,(x,y,z),rot,True,bev)
def ball(par,x,y,z,rad,m):return ob(bmesh_(lambda q:bmesh.ops.create_uvsphere(q,u_segments=56,v_segments=28,radius=rad)),m,par,(x,y,z))
def tube(par,pts,rad,m,cyc=False,ext=0):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';s=cu.splines.new('NURBS');s.points.add(len(pts)-1);s.use_cyclic_u=cyc;s.order_u=3 if not cyc else 4;s.use_endpoint_u=not cyc
    for q,v in zip(s.points,pts):q.co=(*v,1)
    cu.bevel_depth=rad;cu.bevel_resolution=6;cu.extrude=ext;cu.use_fill_caps=True;cu.materials.append(m);o=bpy.data.objects.new('t',cu);sc.collection.objects.link(o);o.parent=par;return o
def plate(par,pts,h,m,loc=(0,0,0),bev=.03):   # flat shape standing up, facing the viewer
    cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';s=cu.splines.new('POLY');s.points.add(len(pts)-1);s.use_cyclic_u=True
    for q,(x,z) in zip(s.points,pts):q.co=(x,z,0,1)
    cu.extrude=h/2-bev;cu.bevel_depth=bev;cu.bevel_resolution=4;cu.offset=-bev;cu.materials.append(m);o=bpy.data.objects.new('p',cu);sc.collection.objects.link(o);o.parent=par;o.location=loc;o.rotation_euler=(math.radians(90),0,0);return o
def rr(w,h,q,n=10):
    v=[]
    for cx,cy,a in((w/2-q,h/2-q,0),(-w/2+q,h/2-q,90),(-w/2+q,-h/2+q,180),(w/2-q,-h/2+q,270)):v+=[(cx+q*math.cos(math.radians(a+k*90/n)),cy+q*math.sin(math.radians(a+k*90/n))) for k in range(n+1)]
    return v
peb=[(x,y) for x,y in P[::3]]
E=[]
def emp():o=bpy.data.objects.new('e',None);sc.collection.objects.link(o);E.append(o);return o
# 0 opening: the logo outline, large
e=emp();tube(e,[(x*1.45,0,1.72+y*1.45) for x,y in peb],.17,copper,True);tube(e,[(x*1.20,0,1.72+y*1.20) for x,y in peb],.028,glow,True)
# 1 dashboard: rising bars and a trend
e=emp()
for i,h in enumerate((.75,1.15,1.6,2.25)):box(e,-1.14+i*.76,0,.02,.56,.56,h,(black,copper,black,orange)[i],.07)
tube(e,[(-1.14,-.1,1.25),(-.38,-.1,1.62),(.38,-.1,2.08),(1.14,-.1,2.78)],.045,satin);[ball(e,-1.14+i*.76,-.1,z,.12,ivory if i<3 else glow) for i,z in enumerate((1.25,1.62,2.08,2.78))]
# 2 vendors: a hub and its connections
e=emp();ball(e,0,0,1.5,.60,black);tube(e,[(.74*math.cos(a),.74*math.sin(a),1.5) for a in [k*math.pi/12 for k in range(24)]],.045,glow,True)
for k in range(6):
    a=k*math.pi/3+.25;z=1.5+(.55 if k%2 else -.5);x,y=1.42*math.cos(a),1.42*math.sin(a);tube(e,[(.45*math.cos(a),.45*math.sin(a),1.5),(x,y,z)],.05,satin);ball(e,x,y,z,.29,(copper,ivory,orange)[k%3])
# 3 products: boxes, one of them marked
e=emp()
for x,y,z,s,m in((-.62,.1,.02,1.14,black),(.62,-.05,.02,1.14,copper),(0,.05,1.18,1.14,orange)):
    box(e,x,y,z,s,s,s,m,.08);bnd=(copper,black,ivory)[(black,copper,orange).index(m)];box(e,x,y,z-.004,.2,s+.02,s+.014,bnd,.012);box(e,x,y,z-.004,s+.02,.2,s+.014,bnd,.012)
# 4 marketplace: a shop front
e=emp();box(e,0,.25,.02,2.4,1.1,1.75,black,.06);box(e,-.5,-.30,.35,.95,.04,.95,glow,.02);box(e,-.5,-.36,.33,1.05,.12,.06,satin,.02);box(e,-.5,-.35,.82,.95,.06,.035,satin,.01);[box(e,-.8+q*.3,-.36,.39,.2,.08,hh,mm,.02) for q,(hh,mm) in enumerate(((.26,ivory),(.34,black),(.22,copper)))];[box(e,-.72+q*.42,-.36,.86,.22,.08,hh,mm,.02) for q,(hh,mm) in enumerate(((.28,black),(.20,ivory)))];box(e,.66,-.31,.02,.62,.06,1.3,copper,.04);ball(e,.46,-.37,.7,.045,ivory)
for i in range(6):
    m=orange if i%2==0 else ivory;x=-1.1+i*.44;v=[(-.22,0)]+[(-.22,-.5)]+[(-.22*math.cos(k*math.pi/10),-.5-.2*math.sin(k*math.pi/10)) for k in range(1,10)]+[(.22,-.5),(.22,0)];o=plate(e,v,.07,m,(x,-.34,2.02),.02);o.rotation_euler=(math.radians(90-34),0,0);
box(e,0,.2,1.84,2.7,1.2,.2,copper,.05)
# 5 quote to cash: the signed page and the coins
e=emp();plate(e,rr(1.62,2.25,.16),.13,ivory,(-.35,.12,1.2),.04)
for z,wd,m in((1.95,.75,black),(1.62,1.08,satin),(1.36,1.08,satin),(1.10,.8,satin)):box(e,-.35-(1.08-wd)/2,.035,z,wd,.05,.09,m,.02)
box(e,.0,.035,.48,.42,.05,.16,orange,.03)
for i in range(6):cyl(e,.86,-.35,.085+i*.145,.47,.125,copper if i%2==0 else satin,.03)
o=cyl(e,.30,-.72,.50,.48,.14,copper,.03,(math.radians(78),0,math.radians(-14)));ob(bmesh_(lambda q:bmesh.ops.create_cone(q,cap_ends=True,segments=64,radius1=.33,radius2=.33,depth=.16)),orange,o,(0,0,0),(0,0,0),True,.02)
# 6 customer panel: a person on their own card
e=emp();plate(e,rr(2.5,1.75,.2),.14,black,(0,.15,1.15),.045);plate(e,rr(2.62,1.87,.24),.08,copper,(0,.2,1.15),.03);ball(e,-.62,-.02,1.5,.27,ivory);
v=[(-.45,0)]+[(-.45*math.cos(k*math.pi/20),.52*math.sin(k*math.pi/20)) for k in range(1,20)]+[(.45,0)];plate(e,v,.16,orange,(-.62,-.02,.62),.04)
for z,wd,m in((1.6,.95,ivory),(1.28,.95,satin),(1.02,.6,satin)):box(e,.52-(.95-wd)/2,.05,z,wd,.07,.11,m,.03)
box(e,.34,.05,.56,.6,.08,.24,glow,.05)
fl=ob(bmesh_(lambda q:bmesh.ops.create_grid(q,x_segments=1,y_segments=1,size=60)),fm,smooth=False)
cyl(None,0,0,-.0,2.15,.09,black,.03);tube(None,[(2.17*math.cos(a),2.17*math.sin(a),.02) for a in [k*math.pi/24 for k in range(48)]],.018,glow,True)
for o in sc.objects:
    if o.parent:pass
for o in E:o.location=(0,0,.05)
# back wall glow: a tall soft arc in the logo shape
bg=bpy.data.materials.new('bg');bg.use_nodes=True;t=bg.node_tree;n=t.nodes;n.clear();tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(0,-.07,0);mp.inputs['Scale'].default_value=(.075,.115,1);gr=n.new('ShaderNodeTexGradient');gr.gradient_type='SPHERICAL';ra=n.new('ShaderNodeValToRGB');ra.color_ramp.interpolation='EASE';q=ra.color_ramp.elements;q[0].color=(.0125,.0098,.0092,1);q[1].color=(.30,.062,.014,1);q[1].position=1;z=q.new(.45);z.color=(.030,.0125,.0090,1);em=n.new('ShaderNodeEmission');ou=n.new('ShaderNodeOutputMaterial')
t.links.new(tc.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],gr.inputs[0]);t.links.new(gr.outputs[1],ra.inputs[0]);t.links.new(ra.outputs[0],em.inputs[0]);t.links.new(em.outputs[0],ou.inputs[0])
ob(bmesh_(lambda q:bmesh.ops.create_grid(q,x_segments=1,y_segments=1,size=40)),bg,None,(0,11,3.2),(math.radians(90),0,0),False)
def area(x,y,z,tx,ty,tz,sx,sy,e,col,gl=True):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size,l.size_y=sx,sy;l.energy=e;l.color=col;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(Vector((tx,ty,tz))-o.location).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;o.visible_glossy=gl
area(-4.8,-4.4,4.6,0,0,1.3,3.2,4.2,520,(1,.94,.89));area(4.8,-1.2,3.2,0,0,1.3,1.0,4.6,300,(1,.74,.56));area(-3.6,4.2,3.4,0,0,1.6,.6,4,320,(1,.46,.20),False);area(4.4,3.6,3.0,0,0,1.6,.6,4,260,(1,.52,.26),False);area(0,-1,7.5,0,0,0,6,1.4,200,(1,.95,.9))
cam=bpy.data.cameras.new('c');cam.lens=42;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.dof.use_dof=True;cam.dof.aperture_fstop=1.6
X=float(os.environ.get('SHIFT','1.62'))   # emblem stands right of centre, leaving room for the title
eo=lambda u:1-(1-u)**3
for k,f in JOBS:
    fn=f'{O}/{k}_{f:03d}.png'
    if os.path.exists(fn):continue
    for i,o in enumerate(E):
        o.hide_render=i!=k
        for q in o.children_recursive:q.hide_render=i!=k
    u=f/90;v=eo(u);E[k].rotation_euler=(0,0,math.radians(-52+26*v+7*u));sh=-X
    co.location=(sh+.5-.5*v,-9.9+.75*v,2.45-.2*v);tgt=Vector((sh,0,1.36));co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler();cam.dof.focus_distance=(Vector((0,0,1.3))-co.location).length
    r.filepath=fn;t0=time.time();bpy.ops.render.render(write_still=True);print('SEC',k,f,round(time.time()-t0,1),flush=True)
