"""Bàn ghế lớp học tự dựng (không Tripo): python3 ban_ghe.py <thư mục ra>
Đơn vị mét, Y lên, học sinh ngồi phía +Z (ngăn bàn hở về +Z)."""
import sys,json,struct,io
import numpy as np
from scipy.ndimage import gaussian_filter as G
from PIL import Image,ImageDraw,ImageFont
out=sys.argv[1]; R=np.random.default_rng(4)
def noise(h,w,sy,sx):
    n=G(R.standard_normal((h,w)),(sy,sx),mode='wrap'); return n/n.std()
def wood(h,w,cols,worn=0.,scr=0,var=1.):
    t=.5+var*(.13*noise(h,w,1.0,45)+.09*noise(h,w,.6,14)+.16*noise(h,w,14,160)+.05*noise(h,w,.5,2))
    t=np.clip(t,0,1)[...,None]; c=np.array(cols,float)
    a=np.where(t<.5,c[0]+(c[1]-c[0])*t*2,c[1]+(c[2]-c[1])*(t*2-1))
    if worn:
        p=np.clip((noise(h,w,14,45)+.45*noise(h,w,1.2,14)-(2.3-worn))*1.3,0,1)[...,None]*.75
        a=a*(1-p)+np.array([186,158,128])*p
    im=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(im,'RGBA')
    for _ in range(scr):
        x,y=R.integers(0,w),R.integers(0,h); l=R.integers(10,70); s=R.uniform(-.35,.35)
        d.line([x,y,x+l,y+l*s],fill=(215,190,160,60) if R.random()<.6 else (25,10,6,90),width=1)
    return im
DK=[(48,20,13),(92,42,26),(128,66,40)]; MD=[(84,38,18),(146,76,38),(184,108,58)]; SH=[(22,12,10),(46,26,19),(66,38,27)]
A=Image.new('RGB',(2048,1024),(90,45,28))
def put(n,im,x,y): A.paste(im,(x,y)); REG[n]=(x,y,im.width,im.height)
REG={}
def edge(im,k=26,s=.45):   # tối dần ở mép (bụi, bóng)
    a=np.asarray(im,float); h,w=a.shape[:2]; y,x=np.mgrid[:h,:w]
    m=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y)); return Image.fromarray((a*(1-s*np.exp(-m/k))[...,None]).astype('uint8'))
top=wood(332,1024,DK,worn=.75,scr=90); d=ImageDraw.Draw(top)
for y in(112,221): d.line([0,y,1024,y+1],fill=(26,11,7),width=2)
put('top',edge(top,10,.3),0,0)
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSansBoldOblique.ttf',s)
def paint(im,txt,xy,s):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).text(xy,txt,font=F(s),fill=215)
    m=np.asarray(m,float)*np.clip(.75+.3*noise(im.height,im.width,2,3),0,1)
    im.paste((176,24,20),(0,0),Image.fromarray(m.astype('uint8'))); return im
put('front',paint(edge(wood(118,1024,MD,scr=14),14,.3),'10V',(400,22),62),0,336)
put('side',paint(edge(wood(118,300,MD,scr=5),14,.35),'B84',(88,30),46),0,458)
put('side2',edge(wood(118,300,MD,scr=5),14,.35),304,458)
put('leg',wood(216,1024,MD,scr=30),0,580)
put('shelf',edge(wood(220,1024,SH),40,.5),0,800)
put('seat',edge(wood(190,1000,DK,worn=.5,scr=50),8,.3),1028,0)
put('bleg',edge(wood(300,400,MD,scr=10),16,.35),1028,194)
put('rail',wood(120,1000,DK,scr=14),1028,498)
P=[];N=[];U=[];I=[]
def quad(ps,uv,n=None):
    ps=np.array(ps,float); n=np.cross(ps[1]-ps[0],ps[2]-ps[0]); n/=np.linalg.norm(n); b=len(P)
    P.extend(ps);N.extend([n]*len(ps));U.extend(uv)
    for k in range(1,len(ps)-1): I.extend([b,b+k,b+k+1])
def uvr(reg,a,b,sa,sb,off=(0,0)):  # a,b in mét -> uv ; a dọc thớ gỗ
    x,y,w,h=REG[reg]; return ((x+1+min(max(a*sa+off[0],0),1)*(w-2))/2048,(y+1+min(max(b*sb+off[1],0),1)*(h-2))/1024)
def box(c0,c1,reg,grain,skip='',regs={},off=0.,fit=False):
    c0,c1=np.array(c0,float),np.array(c1,float)
    for ax in range(3):
        for s in(0,1):
            nm='xyz'[ax]+'-+'[s]
            if nm in skip: continue
            u,v=[(1,2),(2,0),(0,1)][ax]; q=[]
            for a,b in([(0,0),(1,0),(1,1),(0,1)] if s else [(0,0),(0,1),(1,1),(1,0)]):
                p=c0.copy(); p[ax]=(c0,c1)[s][ax]; p[u]=(c0,c1)[a][u]; p[v]=(c0,c1)[b][v]; q.append(p)
            g=grain if grain in(u,v) else u; o=v if g==u else u
            rg=regs.get(nm,reg); full=nm in regs or fit; L=c1-c0; uv=[]
            for p in q:
                a,b=p[g]-c0[g],p[o]-c0[o]
                if full:
                    fa=a/L[g]; fb=b/L[o]
                    if o==1: fb=1-fb
                    if (nm in('z-','x+') and g!=1): fa=1-fa
                    uv.append(uvr(rg,fa,fb,1,1))
                else: uv.append(uvr(rg,a,b,1/1.3,1/.27,(off*.37%.35,off%.75)))
            quad(q,uv)
def arch(x0,x1,z0,z1,y0,y1,rise,reg):  # tấm hông: mép dưới cong
    zs=np.linspace(z0,z1,9); f=lambda z:y0+rise*(1-((z-(z0+z1)/2)/((z1-z0)/2))**4)
    U_=lambda z,y,s:uvr(reg,(1-(z-z0)/(z1-z0)) if s else (z-z0)/(z1-z0),1-(y-y0)/(y1-y0),1,1)
    for a,b in zip(zs,zs[1:]):
        quad([(x1,f(a),a),(x1,y1,a),(x1,y1,b),(x1,f(b),b)],[U_(a,f(a),1),U_(a,y1,1),U_(b,y1,1),U_(b,f(b),1)])
        quad([(x0,f(a),a),(x0,f(b),b),(x0,y1,b),(x0,y1,a)],[U_(a,f(a),0),U_(b,f(b),0),U_(b,y1,0),U_(a,y1,0)])
        quad([(x0,f(a),a),(x1,f(a),a),(x1,f(b),b),(x0,f(b),b)],[U_(a,f(a),0)]*2+[U_(b,f(b),0)]*2)
def ban():
    L,D,H=1.30,.42,.76; t=.022; l=.055; x=L/2-.03; z=D/2-.02; yt=H-t
    box((-L/2,yt,-D/2),(L/2,H,D/2),'leg',0,regs={'y+':'top'},off=.3)
    k=0
    for sx in(-1,1):
        for sz in(-1,1):
            a,b=sorted((sx*x,sx*(x-l))); c,d_=sorted((sz*z,sz*(z-l))); k+=1
            box((a,0,c),(b,yt,d_),'leg',1,'y+',off=k*.21)
        a,b=sorted((sx*(x-.012),sx*(x-.032)))
        arch(a,b,-z+l,z-l,yt-.17,yt,.03,'side' if sx>0 else 'side2')
        box((a,.10,-z+l),(b,.14,z-l),'leg',2,'z-z+',off=.5)
    xi=x-l; zf=-z+.012
    box((-xi,yt-.15,zf),(xi,yt,zf+.018),'shelf',0,'y+',regs={'z-':'front'})      # ván trước
    box((-xi-.02,yt-.15,zf+.018),(xi+.02,yt-.135,z-.01),'shelf',0,regs={'y+':'shelf','z+':'rail'}) # đáy ngăn
    box((-xi,yt-.17,z-.03),(xi,yt-.135,z-.008),'leg',0,off=.62)                       # nẹp ngăn
    box((-.009,yt-.135,zf+.018),(.009,yt,z-.03),'leg',2,'y+y-',off=.1)                # vách giữa
    box((-xi-.01,.10,-.02),(xi+.01,.14,.005),'rail',0,off=.2)                             # thanh giằng
def ghe():
    L,D,H=1.24,.22,.44; t=.028
    box((-L/2,H-t,-D/2),(L/2,H,D/2),'rail',0,regs={'y+':'seat'},off=.1)
    ys=np.linspace(0,H-t,8); f=lambda y:.095-.035*np.sin(np.pi*min(y/(H-t)*.95,1))+(.012 if y<.02 else 0)
    for sx in(-1,1):
        a,b=sorted((sx*(L/2-.13),sx*(L/2-.10)))
        u=lambda y,z:uvr('bleg',y/(H-t),(z+.11)/.22,1,1)
        for p,q in zip(ys,ys[1:]):
            w,v=f(p),f(q)
            quad([(b,p,w),(b,p,-w),(b,q,-v),(b,q,v)],[u(p,w),u(p,-w),u(q,-v),u(q,v)])
            quad([(a,p,-w),(a,p,w),(a,q,v),(a,q,-v)],[u(p,-w),u(p,w),u(q,v),u(q,-v)])
            quad([(a,p,w),(b,p,w),(b,q,v),(a,q,v)],[u(p,w),u(p,w-.03),u(q,v-.03),u(q,v)])
            quad([(b,p,-w),(a,p,-w),(a,q,-v),(b,q,-v)],[u(p,-w),u(p,.03-w),u(q,.03-v),u(q,-v)])
    box((-L/2+.13,.13,-.014),(L/2-.13,.185,.014),'rail',0,'x-x+',off=.4)
def lay():
    m=[np.array(P,'<f4'),np.array(N,'<f4'),np.array(U,'<f4'),np.array(I,'<u2')]; [q.clear() for q in(P,N,U,I)]; return m
def save(name,meshes):   # nhiều vật trong một GLB, chung một ảnh gỗ
    b=io.BytesIO(); A.save(b,'JPEG',quality=85); bv=[];acc=[];ms=[];B=b''
    def add(x):
        nonlocal B; x+=b'\0'*(-len(x)%4); bv.append(dict(buffer=0,byteOffset=len(B),byteLength=len(x))); B+=x; return len(bv)-1
    for n,(p,no,uv,ix) in meshes.items():
        a=len(acc); c=len(p)
        acc+=[dict(bufferView=add(p.tobytes()),componentType=5126,count=c,type='VEC3',min=p.min(0).tolist(),max=p.max(0).tolist()),dict(bufferView=add(no.tobytes()),componentType=5126,count=c,type='VEC3'),
          dict(bufferView=add(uv.tobytes()),componentType=5126,count=c,type='VEC2'),dict(bufferView=add(ix.tobytes()),componentType=5123,count=len(ix),type='SCALAR')]
        ms.append(dict(name=n,primitives=[dict(attributes=dict(POSITION=a,NORMAL=a+1,TEXCOORD_0=a+2),indices=a+3,material=0)])); print(n,len(ix)//3,'tam giác')
    im=add(b.getvalue())
    g=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(ms))))],nodes=[dict(mesh=k,name=m['name']) for k,m in enumerate(ms)],meshes=ms,
     materials=[dict(name='go',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.62))],
     textures=[dict(source=0)],images=[dict(bufferView=im,mimeType='image/jpeg')],buffers=[dict(byteLength=len(B))],bufferViews=bv,accessors=acc)
    j=json.dumps(g).encode(); j+=b' '*(-len(j)%4)
    open(f'{out}/{name}.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(B))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(B),b'BIN\0')+B)
ban(); m1=lay(); ghe(); m2=lay()
save('ban_ghe_lop',{'ban':m1,'ghe':m2})
A.crop((0,0,1024,332)).save(f'{out}/mat_ban.jpg',quality=88)
