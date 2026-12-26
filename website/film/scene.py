import bpy, sys, math, random
from mathutils import Vector
shot=sys.argv[1]; frames=eval(sys.argv[2]); W,H,S=int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); out=sys.argv[6]
N=52
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=S; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
c.use_denoising=True; c.max_bounces=10; c.transmission_bounces=10; c.caustics_reflective=False; c.caustics_refractive=False
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.use_persistent_data=True; sc.render.threads_mode='FIXED'; sc.render.threads=int(sys.argv[7]) if len(sys.argv)>7 else 4
sc.view_settings.view_transform='AgX'
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='BW'
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND')
def world(v): bg.inputs[0].default_value=(v,v,v,1)
def mat(col,rough=.5,metal=0,trans=0,ior=1.45,bump=0,scale=20,coat=0,sss=0):
    m=bpy.data.materials.new('m'); m.use_nodes=True; nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(col,col,col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['IOR'].default_value=ior
    b.inputs['Transmission Weight'].default_value=trans; b.inputs['Coat Weight'].default_value=coat; b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Coat Roughness'].default_value=.05
    if bump:
        t=nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=8
        co=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(co.outputs['Object'],t.inputs['Vector'])
        bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.02; nt.links.new(t.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    return m
def obj(verts,faces,m,smooth=True,sub=0,name='o'):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); me.materials.append(m)
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
def lathe(prof,m,seg=96,sub=1,loc=(0,0,0)):
    v=[];f=[]
    for r,z in prof:
        for i in range(seg): a=2*math.pi*i/seg; v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(seg): k=(i+1)%seg; f.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    o=obj(v,f,m,sub=sub); o.location=loc; return o
def tube(pts,rad,m,seg=20,cyc=False):
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=6; cu.resolution_u=16; cu.use_fill_caps=True
    s=cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=4
    for p,q,r in zip(s.points,pts,rad if isinstance(rad,list) else [rad]*len(pts)): p.co=(*q,1); p.radius=r
    o=bpy.data.objects.new('t',cu); cu.materials.append(m); sc.collection.objects.link(o); return o
def area(loc,target,sx,sy,e):
    l=bpy.data.lights.new('l','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location=loc; look(o,target); return o
def look(o,t): o.rotation_euler=(Vector(t)-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam
def camera(loc,t,lens,focus,f): cam.location=loc; look(cam,t); cam.data.lens=lens; cam.data.sensor_fit='VERTICAL'; cam.data.sensor_height=36; cam.data.dof.use_dof=True; cam.data.dof.focus_distance=(Vector(focus)-Vector(loc)).length; cam.data.dof.aperture_fstop=f
def grid(nx,ny,sx,sy,fn,m):
    v=[];f=[]
    for j in range(ny):
        for i in range(nx): x=(i/(nx-1)-.5)*sx; y=(j/(ny-1)-.5)*sy; v.append((x,y,fn(x,y)))
    for j in range(ny-1):
        for i in range(nx-1): f.append((j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i))
    return obj(v,f,m)
upd=None
# Maße in Dezimetern
if shot=='a':   # Milch fließt in Kaffee
    world(.012)
    cer=mat(.82,.32,coat=.5,bump=.04,scale=30); stone=mat(.035,.5,bump=.5,scale=9)
    obj([(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],stone,False)
    lathe([(0,.05),(.3,.05),(.32,.08),(.5,.1),(.78,.17),(.8,.19),(.78,.2),(.5,.13),(.32,.12),(0,.12)],cer)
    lathe([(0,.13),(.24,.13),(.27,.16),(.3,.2),(.42,.36),(.5,.58),(.53,.8),(.525,.815),(.505,.8),(.475,.58),(.4,.37),(.27,.22),(0,.2)],cer)
    tube([(.5,0,.72),(.66,0,.76),(.8,0,.66),(.78,0,.48),(.62,0,.36),(.44,0,.36)],.045,cer)
    cof=bpy.data.materials.new('cof'); cof.use_nodes=True; nt=cof.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value=.04; b.inputs['Coat Weight'].default_value=1
    at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='milk'; nt.links.new(at.outputs['Color'],b.inputs['Base Color'])
    seg,rings=160,90; R=.497; px,py=-.1,-.06; v=[(0,0,.7)];f=[]
    for j in range(1,rings+1):
        for i in range(seg): a=2*math.pi*i/seg; v.append((R*j/rings*math.cos(a),R*j/rings*math.sin(a),.7))
    for i in range(seg): f.append((0,1+i,1+(i+1)%seg))
    for j in range(rings-1):
        for i in range(seg): k=(i+1)%seg; f.append((1+j*seg+i,1+(j+1)*seg+i,1+(j+1)*seg+k,1+j*seg+k))
    liq=obj(v,f,cof); col=liq.data.color_attributes.new('milk','FLOAT_COLOR','POINT')
    milk=mat(.9,.18,coat=.6,sss=.15); st=tube([(px+.55,py+.25,2.6),(px+.3,py+.14,2.1),(px+.08,py+.04,1.4),(px+.01,py,.95),(px,py,.69)],[.05,.042,.032,.026,.038],milk)
    area((-2.6,1.8,2.6),(0,0,.6),1.2,3,230); area((2.8,2.2,1.4),(0,0,.6),.5,2.6,120); area((0,-3,3.6),(0,0,.6),2,1,18)
    def upd(t):
        s=t*N/24
        from mathutils import noise
        zs=[];cs=[]
        for x,y,_ in v:
            d=math.hypot(x-px,y-py); a=math.atan2(y-py,x-px)
            z=.70+.012*math.sin(48*d-15*s)*math.exp(-4.6*d)*min(1,d/.05)+.012*math.exp(-(d/.05)**2)+.0025*math.sin(26*math.hypot(x-.4,y-.1)+9*s)
            rad=.13+.17*t
            n=noise.fractal(Vector((x*5+math.cos(a+d*9-s*1.5)*.5,y*5+math.sin(a+d*9-s*1.5)*.5,s*.5)),1,2,5)
            m=max(0,min(1,(rad-d+n*.13)/.035)); sw=max(0,min(1,(math.sin(d*62-s*4+a*2+n*5)*.5+.35)))
            m=m*(.55+.45*(1-sw)) ; cs+= [.008+.62*m]*3+[1]; zs+=[x,y,z]
        liq.data.vertices.foreach_set('co',zs); col.data.foreach_set('color',cs); liq.data.update()
        for p,q in zip(st.data.splines[0].points,range(5)): p.radius=[.05,.042,.032,.026,.038][q]*(1+.13*math.sin(q*2.3-s*14))
        camera((.35-.35*t,-2.35+.25*t,2.35-.12*t),(-.03,-.02,.74),62,(px,py-.05,.72),1.6)
elif shot=='b':   # Flakon mit wanderndem Licht
    world(.004)
    stone=mat(.02,.3,bump=.08,scale=5); obj([(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],stone,False)
    def rbox(sx,sy,z0,z1,m,b):
        x,y=sx/2,sy/2; o=obj([(-x,-y,z0),(x,-y,z0),(x,y,z0),(-x,y,z0),(-x,-y,z1),(x,-y,z1),(x,y,z1),(-x,y,z1)],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
        q=o.modifiers.new('b','BEVEL'); q.width=b; q.segments=8; return o
    gl=mat(1,0,trans=1,ior=1.48); liqm=mat(.5,0,trans=1,ior=1.36); met=mat(.55,.18,metal=1); capm=mat(.012,.16,coat=1)
    g=[rbox(.9,.42,.0,1.18,gl,.07),rbox(.8,.33,.09,.84,liqm,.05),lathe([(0,1.17),(.17,1.17),(.17,1.3),(0,1.3)],met,sub=0),rbox(.44,.36,1.31,1.78,capm,.035)]
    txt=bpy.data.curves.new('x','FONT'); txt.body='deins'; txt.align_x='CENTER'; txt.size=.2; txt.extrude=.002; tm=mat(.95,.35); tb=next(n for n in tm.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); tb.inputs['Emission Color'].default_value=(1,1,1,1); tb.inputs['Emission Strength'].default_value=.75; txt.materials.append(tm); area((-1.2,-3.5,3.2),(0,0,.9),1.5,1.5,16); to=bpy.data.objects.new('x',txt); sc.collection.objects.link(to); to.location=(0,-.216,.46); to.rotation_euler=(math.pi/2,0,0); g.append(to)
    pv=bpy.data.objects.new('p',None); sc.collection.objects.link(pv)
    for o in g: o.parent=pv
    k=area((-3,.6,1.9),(0,0,.8),.7,2.6,150); r=area((2.4,1.6,1.9),(0,0,.8),.35,2.6,90); bk=area((0,4,2.2),(0,0,.9),2.2,1.6,40); bk.visible_transmission=False
    for q in (k,r,bk): q.visible_diffuse=True
    for q in (k,r): q.data.spread=math.radians(70)
    def upd(t):
        pv.rotation_euler=(0,0,math.radians(-26+44*t)); a=math.radians(200-75*t); k.location=(3*math.cos(a),-2.4*math.sin(a)*-1 if False else 1.6*math.sin(a)+1.2,2.0); look(k,(0,0,.8)); bk.location=(-1.8+3.6*t,4,2.2); look(bk,(0,0,.9))
        camera((0,-5.0+.5*t,1.05),(0,0,.88),60,(0,-.2,.8),2.2)
else:   # Vasen im wandernden Blattschatten
    world(.05)
    wall=mat(.62,.9,bump=.25,scale=6); obj([(-9,1.1,-1),(9,1.1,-1),(9,1.1,12),(-9,1.1,12)],[(0,1,2,3)],wall,False); obj([(-9,-9,0),(9,-9,0),(9,1.1,0),(-9,1.1,0)],[(0,1,2,3)],mat(.55,.8,bump=.25,scale=6),False)
    m1=mat(.7,.75,bump=.35,scale=22); m2=mat(.045,.55,bump=.35,scale=26)
    lathe([(0,0),(.3,0),(.36,.05),(.55,.4),(.6,.75),(.48,1.15),(.2,1.45),(.15,1.7),(.2,1.9),(.17,1.9),(.12,1.7),(.16,1.5),(0,1.4)],m1,loc=(-.28,.1,0))
    lathe([(0,0),(.26,0),(.42,.12),(.46,.36),(.38,.62),(.2,.74),(.19,.8),(.23,.86),(.2,.86),(.16,.78),(0,.7)],m2,loc=(.56,-.35,0))
    random.seed(4); tw=mat(.12,.8)
    for i in range(5):
        a=random.uniform(-.5,.5); h=random.uniform(1.1,1.8); p=[(-.28,.1,1.6),(-.28+a*.15,.1,2.1),(-.28+a*.6,.12,1.9+h*.6),(-.28+a*1.1,.1,1.9+h)]; tube(p,[.014,.012,.01,.006],tw)
        for k in range(9):
            u=.35+k*.075; x=-.28+a*1.1*u**1.4; z=1.7+(h+.2)*u; s=lathe([(0,-.06),(.03,-.03),(.036,.01),(.02,.05),(0,.07)],mat(.8,.8),seg=12,loc=(x+random.uniform(-.09,.09),.1+random.uniform(-.09,.09),z)); s.rotation_euler=(random.uniform(-1,1),random.uniform(-1,1),0)
    sun=bpy.data.lights.new('s','SUN'); sun.energy=5.2; sun.angle=.018; so=bpy.data.objects.new('s',sun); sc.collection.objects.link(so); so.location=(-6,-6,6); look(so,(0,1,1.2))
    d=(Vector((0,1,1.2))-Vector((-6,-6,6))).normalized(); piv=bpy.data.objects.new('g',None); sc.collection.objects.link(piv); piv.location=Vector((-.4,.6,2.6))-d*4.2; piv.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); blk=mat(0,1)
    for fr,(ox,oy,ro) in enumerate([(-1.7,-.6,.5),(1.7,1.0,2.6)]):
        for i in range(15):
            u=i/14; L=1.25*math.sin(.5+u*2.4)
            for sgn in (-1,1):
                an=ro+sgn*(1.15-.55*u); bx=ox+math.cos(ro)*u*2.4; by=oy+math.sin(ro)*u*2.4+.25*u*u; dx,dy=math.cos(an),math.sin(an); nx,ny=-dy,dx; q=.062
                o=obj([(bx,by,0),(bx+dx*L*.4+nx*q,by+dy*L*.4+ny*q,0),(bx+dx*L,by+dy*L,0),(bx+dx*L*.4-nx*q,by+dy*L*.4-ny*q,0)],[(0,1,2,3)],blk,False); o.parent=piv; o.visible_camera=False
    base=piv.rotation_euler.copy(); bl=piv.location.copy()
    def upd(t):
        s=t*N/24; piv.rotation_euler=(base[0]+.03*math.sin(2*s),base[1]+.04*math.sin(1.5*s+1),base[2]+.12*math.sin(1.9*s)); piv.location=bl+Vector((.35*t,0,.12*math.sin(1.7*s)))
        camera((-.35+.7*t,-6.0,1.55),(.08,0,1.45),58,(-.2,-.3,1.2),2.8)
for f in frames:
    upd(f/(N-1)); sc.render.filepath=f'{out}/{shot}{f:03d}.png'; bpy.ops.render.render(write_still=True)
