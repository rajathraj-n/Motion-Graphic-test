"""Renders the studio: glossy floor and a line of rings shaped like the logo outline. The camera flies exactly one ring spacing,
so the frames loop. Usage: python3 studio.py <outdir> <width> <samples> <frames in loop> <first> <last+1> [threads]"""
import bpy,json,sys,math,os
O,W,S,N,A,B=sys.argv[1],*map(int,sys.argv[2:7]);TH=int(sys.argv[7]) if len(sys.argv)>7 else 4
D=os.path.dirname(os.path.abspath(__file__));P=json.load(open(D+'/pebble.json'));GAP=3.1;LK=float(os.environ.get('LK','2.2'))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=S;c.use_denoising=True;c.max_bounces=6;c.sample_clamp_indirect=4
sc.render.threads_mode='FIXED';sc.render.threads=TH;sc.render.resolution_x=W;sc.render.resolution_y=W*9//16;sc.render.image_settings.file_format='PNG';sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.017,.0125,.011,1)
def mat(name,fade,build):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;n=t.nodes;n.clear();out=n.new('ShaderNodeOutputMaterial');sh=build(n,t)
    if fade:   # everything sinks into the dark with distance
        cam=n.new('ShaderNodeCameraData');r=n.new('ShaderNodeMapRange');r.inputs[1].default_value,r.inputs[2].default_value,r.inputs[3].default_value,r.inputs[4].default_value=fade[0],fade[1],0,1;r.interpolation_type='SMOOTHSTEP'
        bk=n.new('ShaderNodeEmission');bk.inputs[0].default_value=(.017,.0125,.011,1);bk.inputs[1].default_value=1;mx=n.new('ShaderNodeMixShader');t.links.new(cam.outputs['View Distance'],r.inputs[0]);t.links.new(r.outputs[0],mx.inputs[0]);t.links.new(sh,mx.inputs[1]);t.links.new(bk.outputs[0],mx.inputs[2]);sh=mx.outputs[0]
    t.links.new(sh,out.inputs[0]);return m
def pbr(col,rough,metal,coat=0):
    def f(n,t):
        p=n.new('ShaderNodeBsdfPrincipled');p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.08;return p.outputs[0]
    return f
def glow(col,k):
    def f(n,t):e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=k;return e.outputs[0]
    return f
metal=mat('metal',(8,27),pbr((.34,.27,.235),.33,1,.3));line=mat('line',(9,28),glow((1,.12,.012),LK));floor=mat('floor',None,pbr((.022,.018,.017),.2,0,1))
def ring(z,scale,depth,bev,m,x=0):
    cu=bpy.data.curves.new('r','CURVE');cu.dimensions='3D';s=cu.splines.new('NURBS');s.points.add(len(P)//3-1);s.use_cyclic_u=True;s.order_u=4
    for q,(px,py) in zip(s.points,P[::3]):q.co=(px*scale,py*scale,0,1)
    cu.extrude=depth;cu.bevel_depth=bev;cu.bevel_resolution=5;cu.resolution_u=8;cu.materials.append(m);o=bpy.data.objects.new('r',cu);sc.collection.objects.link(o);o.location=(0,0,z);return o
for i in range(-9,3):
    z=i*GAP;ring(z,1.56,.26,.05,metal);ring(z+.10,1.508,0,.009,line)
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=2.6;l.size_y=1.1;l.energy=150;l.color=(1,.86,.76);o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=(-1.2,3.0,z+GAP*.62);o.rotation_euler=(math.radians(-90),0,math.radians(0));o.rotation_euler=(math.radians(-68),math.radians(-28),0);o.visible_camera=False
# a warm light far down the line
gm=bpy.data.materials.new('g');gm.use_nodes=True;t=gm.node_tree;n=t.nodes;n.clear();tc=n.new('ShaderNodeTexCoord');gr=n.new('ShaderNodeTexGradient');gr.gradient_type='SPHERICAL';ra=n.new('ShaderNodeValToRGB');ra.color_ramp.interpolation='EASE';ra.color_ramp.elements[0].color=(.017,.0125,.011,1);ra.color_ramp.elements[1].color=(.62,.13,.025,1);ra.color_ramp.elements[1].position=1.0;e=n.new('ShaderNodeEmission');ou=n.new('ShaderNodeOutputMaterial')
t.links.new(tc.outputs['Object'],gr.inputs[0]);t.links.new(gr.outputs[1],ra.inputs[0]);t.links.new(ra.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],ou.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=2,location=(0,0,0));glowplane=bpy.context.object;glowplane.scale=(12,8.5,1);glowplane.data.materials.append(gm)
bpy.ops.mesh.primitive_plane_add(size=80,location=(0,-1.40,0),rotation=(math.radians(-90),0,0));bpy.context.object.data.materials.append(floor)
cam=bpy.data.cameras.new('c');cam.lens=30;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.dof.use_dof=False
for f in range(A,B,int(os.environ.get("STEP","1"))):
    if os.path.exists(f"{O}/s{f:03d}.png"):continue
    co.location=(0,-.05,4.3-GAP*f/N);glowplane.location=(0,.3,co.location.z-29);co.rotation_euler=(math.radians(.6),0,0);sc.render.filepath=f'{O}/s{f:03d}.png';bpy.ops.render.render(write_still=True)
