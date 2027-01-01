# phần chung : mặt trời 15/9 tại trường (giống máy nướng của game), trời, máy Cycles
import bpy,math,mathutils
def mattroi(h,DOY=258):
    la=math.radians(20.941625);dec=math.radians(23.44)*math.sin(2*math.pi*(284+DOY)/365);B=2*math.pi*(DOY-81)/364
    eot=9.87*math.sin(2*B)-7.53*math.cos(B)-1.5*math.sin(B);H=math.radians((h+(4*(106.336191-105)+eot)/60-12)*15)
    el=math.asin(math.sin(la)*math.sin(dec)+math.cos(la)*math.cos(dec)*math.cos(H));az=math.atan2(math.sin(H),math.cos(H)*math.sin(la)-math.tan(dec)*math.cos(la))
    x,y,z=-math.sin(az)*math.cos(el),math.sin(el),math.cos(az)*math.cos(el)   # three : x đông, y lên, z nam
    return mathutils.Vector((x,-z,y)),el,az   # blender : x đông, y bắc, z lên
def canh(gio,mau=64,gpu=True):
    S=bpy.context.scene;S.render.engine='CYCLES';c=S.cycles;c.samples=mau;c.use_denoising=False;c.max_bounces=4;c.diffuse_bounces=3;c.glossy_bounces=1;c.transparent_max_bounces=8
    dev='CPU'
    if gpu:
        pr=bpy.context.preferences.addons['cycles'].preferences
        for t in('OPTIX','CUDA','HIP','ONEAPI','METAL'):
            try:
                pr.compute_device_type=t;pr.get_devices();ds=[d for d in pr.devices if d.type==t]
                if ds:
                    for d in pr.devices: d.use=(d.type==t)
                    dev=t;break
            except Exception: pass
    c.device='GPU' if dev!='CPU' else 'CPU'
    d,el,az=mattroi(gio)
    for o in [o for o in S.objects if o.type=='LIGHT']: bpy.data.objects.remove(o)
    L=bpy.data.lights.new('nang','SUN');L.energy=3.2;L.angle=math.radians(.53);L.color=(1,.93,.82) if gio<8 else (1,.97,.92)
    o=bpy.data.objects.new('nang',L);S.collection.objects.link(o);o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    W=S.world or bpy.data.worlds.new('troi');S.world=W;W.use_nodes=True;nt=W.node_tree;nt.nodes.clear();out=nt.nodes.new('ShaderNodeOutputWorld');bg=nt.nodes.new('ShaderNodeBackground');nt.links.new(bg.outputs[0],out.inputs[0])
    try:
        sk=nt.nodes.new('ShaderNodeTexSky')
        for ty in('NISHITA','MULTIPLE_SCATTERING','SINGLE_SCATTERING'):
            try: sk.sky_type=ty;break
            except Exception: pass
        sk.sun_disc=False;sk.sun_elevation=el;sk.sun_rotation=math.pi/2-az if False else math.atan2(d.x,d.y);sk.altitude=20
        nt.links.new(sk.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.35
    except Exception as e: bg.inputs[0].default_value=(.45,.6,.85,1);bg.inputs[1].default_value=1.
    try: S.view_settings.view_transform='AgX'
    except Exception: S.view_settings.view_transform='Filmic'
    S.view_settings.look='None';S.view_settings.exposure=0
    return dev
