"""RMF + WADs -> web assets (map.bin, map.json, tex/*.png) for the Three.js viewer.
Usage: python3 -I build.py <map.rmf> <outdir> <wad1> [wad2 ...]"""
import sys, os, json, struct, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rmf import parse
from wad import read_wad
from PIL import Image

NODRAW = {'NULL','CLIP','AAATRIGGER','ORIGIN','SKIP','HINT','SKY','BEVEL','SOLIDHINT','BLACK_HIDDEN'}
NOSOLID_CLASSES = ('trigger_', 'func_illusionary', 'env_', 'func_ladder')

def sub(a,b): return (a[0]-b[0],a[1]-b[1],a[2]-b[2])
def dot(a,b): return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def norm(a):
    l=math.sqrt(dot(a,a)) or 1; return (a[0]/l,a[1]/l,a[2]/l)
def newell(vs):
    n=[0,0,0]
    for i in range(len(vs)):
        a=vs[i]; b=vs[(i+1)%len(vs)]
        n[0]+=(a[1]-b[1])*(a[2]+b[2]); n[1]+=(a[2]-b[2])*(a[0]+b[0]); n[2]+=(a[0]-b[0])*(a[1]+b[1])
    return norm(n)

def main(rmf, out, wads, cstrike=None):
    m=parse(rmf); T={}
    for w in wads: T.update(read_wad(w))
    MT={}  # textures des modèles : nom -> image PIL
    E=m['entities']
    os.makedirs(out+'/tex', exist_ok=True)
    groups={}   # key -> lists
    coll=[]     # (aabb, planes)
    for b in m['brushes']:
        e=E[b['ent']] if b['ent'] is not None else None
        cls=e['classname'] if e else 'worldspawn'
        kv=e['kv'] if e else {}
        if cls.startswith('trigger_'): continue
        solid = not cls.startswith(NOSOLID_CLASSES) and kv.get('zhlt_noclip')!='1'
        texs={f['tex'].upper() for f in b['faces']}
        if texs<= {'AAATRIGGER','ORIGIN','HINT','SKIP'}: solid=False
        opacity=1.0
        if kv.get('rendermode') in ('1','2','3') : opacity=max(0.15,int(kv.get('renderamt','255'))/255)
        allv=[v for f in b['faces'] for v in f['verts']]
        if not allv: continue
        c=tuple(sum(v[i] for v in allv)/len(allv) for i in range(3))
        planes=[]
        for f in b['faces']:
            vs=[tuple(v) for v in f['verts']]
            if len(vs)<3: continue
            n=newell(vs)
            if dot(n,sub(vs[0],c))<0: vs=vs[::-1]; n=(-n[0],-n[1],-n[2])
            planes.append((n,dot(n,vs[0])))
            t=f['tex'].upper()
            if t in NODRAW or t not in T: continue
            w,h=T[t][0],T[t][1]
            key=t+('|a%.2f'%opacity if opacity<1 else '')
            g=groups.setdefault(key,dict(tex=t,opacity=opacity,pos=[],nrm=[],uv=[]))
            ua,va=f['ua'],f['va']; us,vs_=f['usc'] or 1,f['vsc'] or 1
            def uv(p): return ((dot(p,ua)/us+f['us'])/w, (dot(p,va)/vs_+f['vs'])/h)
            for i in range(1,len(vs)-1):
                for p in (vs[0],vs[i],vs[i+1]):
                    g['pos'].append((p[0],p[2],-p[1])); g['nrm'].append((n[0],n[2],-n[1])); g['uv'].append(uv(p))
        if solid and len(planes)>=4:
            mn=[min(v[i] for v in allv) for i in range(3)]; mx=[max(v[i] for v in allv) for i in range(3)]
            # axial bevels
            for i in range(3):
                a=[0,0,0]; a[i]=1; planes.append((tuple(a),mx[i]))
                a=[0,0,0]; a[i]=-1; planes.append((tuple(a),-mn[i]))
            coll.append((mn,mx,planes))
    if cstrike: add_models(m, cstrike, groups, MT)
    # textures : regroupées en planches (JPEG pour les opaques, PNG pour les transparentes '{')
    # car l'hébergeur limite le nombre de fichiers ; le jeu découpe chaque texture dans sa planche.
    used=sorted({g['tex'] for g in groups.values()})
    texinfo={}
    def rgba(t):
        if t in MT: return MT[t]
        w,h,px,pal=T[t]; pal=bytearray(pal)
        if t.startswith('{'):
            cnt=[0,0,0,0]
            for i in px:
                if i!=255: cnt[0]+=pal[3*i]; cnt[1]+=pal[3*i+1]; cnt[2]+=pal[3*i+2]; cnt[3]+=1
            if cnt[3]: pal[765:768]=bytes(c//cnt[3] for c in cnt[:3])
        im=Image.frombytes('P',(w,h),px); im.putpalette(bytes(pal))
        if t.startswith('{'):
            im.info['transparency']=255; return im.convert('RGBA')
        return im.convert('RGB')
    SHEET=2048
    for alpha in (False,True):
        dim=lambda t: MT[t].size if t in MT else (T[t][0],T[t][1])
        isA=lambda t: MT[t].mode=='RGBA' if t in MT else t.startswith('{')
        items=sorted([t for t in used if isA(t)==alpha], key=lambda t:(-dim(t)[1],-dim(t)[0]))
        sheets=[]; x=y=rowh=0; cur=None
        for t in items:
            w,h=dim(t)
            if cur is None or x+w>SHEET:
                x=0; y+=rowh; rowh=0
            if cur is None or y+h>SHEET:
                cur=[]; sheets.append(cur); x=y=rowh=0
            cur.append((t,x,y)); x+=w; rowh=max(rowh,h)
        for si,sh in enumerate(sheets):
            W=max(x+dim(t)[0] for t,x,y in sh); H=max(y+dim(t)[1] for t,x,y in sh)
            img=Image.new('RGBA' if alpha else 'RGB',(W,H))
            fn='tex/%s%d.%s'%('alpha' if alpha else 'opaque',si,'png' if alpha else 'jpg')
            for t,x,y in sh:
                img.paste(rgba(t),(x,y)); texinfo[t]=dict(file=fn,x=x,y=y,w=dim(t)[0],h=dim(t)[1],alpha=alpha,model=t in MT)
            if alpha: img.save(out+'/'+fn)
            else: img.save(out+'/'+fn,quality=92,subsampling=0)
    # binary: positions f32, normals i8x4, uv f32 per group; then collision
    buf=bytearray(); meta_groups=[]
    for key,g in sorted(groups.items()):
        n=len(g['pos']); o=len(buf)
        buf+=struct.pack('<%df'%(3*n),*[x for p in g['pos'] for x in p])
        buf+=struct.pack('<%df'%(2*n),*[x for p in g['uv'] for x in p])
        buf+=struct.pack('<%db'%(4*n),*[x for q in g['nrm'] for x in (round(q[0]*127),round(q[1]*127),round(q[2]*127),0)])
        meta_groups.append(dict(tex=g['tex'],opacity=g['opacity'],offset=o,count=n,model=g.get('model',False),additive=g.get('additive',False)))
        if g.get('lod'): meta_groups[-1].update(lod=g['lod'],runs=g['runs'])
    co=len(buf); np_=sum(len(p) for _,_,p in coll)
    for mn,mx,pl in coll: buf+=struct.pack('<6fi',*mn,*mx,len(pl))
    po=len(buf)
    for mn,mx,pl in coll:
        for n,d in pl: buf+=struct.pack('<4f',*n,d)
    # l'hébergeur n'accepte pas les .bin : géométrie + collisions en base64 dans un .txt
    import base64; open(out+'/map.txt','wb').write(base64.b64encode(bytes(buf)))
    ents=[dict(classname=e['classname'],origin=e['origin'],kv=e['kv']) for e in E
          if e['classname'] in ('info_player_start','info_player_deathmatch','light_environment')]
    sky=None
    sn=m['world'].get('skyname')
    if cstrike and sn and os.path.exists(os.path.join(cstrike,'gfx','env',sn+'up.tga')):
        sky=dict(faces={})
        for f in ('rt','lf','bk','ft','up','dn'):
            Image.open(os.path.join(cstrike,'gfx','env',sn+f+'.tga')).convert('RGB').save(out+'/tex/sky_'+f+'.jpg',quality=90)
            sky['faces'][f]='tex/sky_'+f+'.jpg'
    json.dump(dict(sky=sky,north=0,groups=meta_groups,textures=texinfo,collision=dict(offset=co,count=len(coll),planeOffset=po,planes=np_),
                   entities=ents,world=m['world'],**(dict(lodc=LODC) if LOD else {})),open(out+'/map.json','w'))
    print('groups',len(meta_groups),'verts',sum(g['count'] for g in meta_groups),'coll brushes',len(coll),'bytes',len(buf),'tex',len(used))

LOD=False        # v14 : rue.py --v14 met True (bản ít mặt pour les modèles de plus de LOD_MIN triangles)
LOD_MIN=150
LODC=[]          # centres des modèles à deux versions (repère three.js)
LODCACHE={}

def add_models(m, cstrike, groups, MT):
    """Place les modèles .mdl des entités (cycler…) dans le monde, en géométrie fixe."""
    import mdl
    cache={}; placed=0; missing=set(); LODC.clear()
    for e in m['entities']:
        mp=e['kv'].get('model','').replace('\\','/')
        if not mp.lower().endswith('.mdl') or e['classname'].startswith(('trigger_','func_')): continue
        path=os.path.join(cstrike,mp)
        if not os.path.exists(path):
            alt=[f for f in os.listdir(os.path.dirname(path))] if os.path.isdir(os.path.dirname(path)) else []
            alt=[f for f in alt if f.lower()==os.path.basename(path).lower()]
            if not alt: missing.add(mp); continue
            path=os.path.join(os.path.dirname(path),alt[0])
        if path not in cache: cache[path]=mdl.load(path)
        M=cache[path]; body=int(float(e['kv'].get('body','0') or 0)); skin=int(float(e['kv'].get('skin','0') or 0))
        geo=M['geometry'](body,skin)
        a=[float(x) for x in (e['kv'].get('angles','0 0 0').split()+['0','0','0'])[:3]]
        pi,ya,ro=[math.radians(x) for x in a]
        cp,sp,cy,sy,cr,sr=math.cos(pi),math.sin(pi),math.cos(ya),math.sin(ya),math.cos(ro),math.sin(ro)
        R=[[cp*cy, sr*sp*cy-cr*sy, cr*sp*cy+sr*sy],[cp*sy, sr*sp*sy+cr*cy, cr*sp*sy-sr*cy],[-sp, sr*cp, cr*cp]]
        o=e['origin']; sc=float(e['kv'].get('scale','1') or 1)   # v14 : échelle facultative (petits arbres)
        rot=lambda v:(R[0][0]*v[0]+R[0][1]*v[1]+R[0][2]*v[2],R[1][0]*v[0]+R[1][1]*v[1]+R[1][2]*v[2],R[2][0]*v[0]+R[2][1]*v[1]+R[2][2]*v[2])
        opacity=1.0
        if e['kv'].get('rendermode') in ('1','2','3'): opacity=max(0.15,int(float(e['kv'].get('renderamt','255') or 255))/255)
        versions=[(geo,'',None)]
        if LOD and opacity>=1 and not any(M['textures'][ti]['additive'] for ti in geo) and sum(len(t) for t in geo.values())>=LOD_MIN:
            # v14 : bản nhiều mặt (gần, < 20 m) + bản ít mặt (xa), cùng một chỉ số cây/đồ vật pour le jeu
            import lod
            lk=(path,body,skin)
            if lk not in LODCACHE: LODCACHE[lk]=lod.loin(geo,{ti:M['textures'][ti]['masked'] for ti in geo},len(LODCACHE))
            inst=len(LODC); versions=[(geo,'|pres','pres'),(LODCACHE[lk],'|loin','loin')]
            pts=[rot(v) for tris in geo.values() for tri in tris for v,n,uv in tri]
            c=[sum(p[i] for p in pts)/len(pts)*sc+o[i] for i in range(3)]
            LODC.append([round(c[0],1),round(c[2],1),round(-c[1],1)])
        for gv,suf,tag in versions:
          for ti,tris in gv.items():
            tx=M['textures'][ti]; name='MDL:'+mp.lower()+':'+str(ti)
            MT[name]=tx['image']
            key=name+('|a%.2f'%opacity if opacity<1 else '')+suf
            g=groups.setdefault(key,dict(tex=name,opacity=opacity,pos=[],nrm=[],uv=[],model=True,additive=tx['additive']))
            if tag: g['lod']=tag; g.setdefault('runs',[]).append([inst,len(tris)])
            for tri in tris:
                for v,n,uv in tri:
                    w=rot(v); w=(w[0]*sc+o[0],w[1]*sc+o[1],w[2]*sc+o[2])
                    # feuillages (textures masquées) : normale vers le ciel, éclairage homogène des deux faces
                    nn=(0.0,0.0,1.0) if tx['masked'] else norm(rot(n))
                    g['pos'].append((w[0],w[2],-w[1])); g['nrm'].append((nn[0],nn[2],-nn[1])); g['uv'].append(uv)
        placed+=1
    print('modèles placés',placed,'types',len(cache),'manquants',sorted(missing))

if __name__=='__main__':
    a=sys.argv[1:]; cs=None
    if '--cstrike' in a: i=a.index('--cstrike'); cs=a[i+1]; del a[i:i+2]
    main(a[0],a[1],a[2:],cs)
