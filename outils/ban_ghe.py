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

# ---------- v30 (anh LE) : bàn giáo viên phủ khăn ca-rô xanh + ghế gỗ nệm da, theo hai ảnh. +Z = phía học sinh ----------
R=np.random.default_rng(11); A=Image.new('RGB',(2048,1024),(60,34,22)); REG={}; C=[]   # C : màu từng đỉnh (sáng tối, tính sẵn)
PX,O=850,40   # khăn : px mỗi mét, cỡ một ô (4,7 cm)
def khan(w,h):
    im=Image.new('RGB',(w,h),(66,108,190)); d=ImageDraw.Draw(im)
    for j in range(h//O+1):
        for i in range(w//O+1):
            x,y=i*O,j*O
            if (i+j)%2==0:
                d.rectangle([x+3,y+3,x+O-4,y+O-4],fill=(232,236,240)); cx,cy=x+O//2,y+O//2; k=R.integers(0,4); b=(74,96,140)   # hình nhỏ : tách, hoa quả, lọ, lá
                if k==0: d.rectangle([cx-6,cy-3,cx+4,cy+7],fill=b); d.arc([cx+1,cy-2,cx+9,cy+5],-90,90,fill=b,width=2)
                elif k==1: d.ellipse([cx-6,cy-4,cx+6,cy+7],fill=b); d.line([cx,cy-4,cx+3,cy-10],fill=b,width=2)
                elif k==2: d.polygon([(cx-3,cy-8),(cx+3,cy-8),(cx+6,cy+7),(cx-6,cy+7)],fill=b)
                else: d.line([cx-7,cy+6,cx+7,cy-6],fill=b,width=3); d.ellipse([cx-8,cy-1,cx,cy+7],fill=b)
            else: d.rectangle([x+2,y+2,x+O-3,y+O-3],fill=(78,122,202))
            d.rectangle([x-4,y-4,x+3,y+3],fill=(36,64,142))
    a=np.asarray(im,float); return Image.fromarray(np.clip(a+3*noise(h,w,3,3)[...,None],0,255).astype('uint8'))
put('khan',khan(1160,1000),0,0)
put('leg',wood(200,860,[(84,48,30),(128,82,52),(160,112,76)],scr=16),1180,0)
NAU=[(30,11,9),(62,24,19),(92,40,30)]
put('rail',wood(200,860,NAU,scr=8),1180,210); put('seat',edge(wood(200,300,NAU),20,.3),1180,420)
da=np.full((330,240,3),(96,26,28),float); y,x=np.mgrid[:330,:240]
da*=(.75+.45*np.exp(-((x-95)/40)**2-((y-150)/130)**2)+.02*noise(330,240,1.2,1.2))[...,None]
put('da',edge(Image.fromarray(np.clip(da,0,255).astype('uint8')),9,.5),1490,420)
def uvk(u,v): return ((u*PX+.5)/2048,(v*PX+.5)/1024)
def khan_ban(L,D,H,F):
    """khăn : mặt trên, rồi vạt rủ quanh bàn ; trước rủ dài F, hai đầu và sau rủ ngắn, dài dần về góc trước"""
    nx=28; h=H+.004; xs=np.linspace(-L/2,L/2,nx+1)
    quad([(-L/2,h,D/2),(L/2,h,D/2),(L/2,h,-D/2),(-L/2,h,-D/2)],[uvk(0,D),uvk(L,D),uvk(L,0),uvk(0,0)])
    P0=[]   # đường viền ngược chiều kim đồng hồ nhìn từ trên : trước (trái → phải), đầu phải, sau, đầu trái ; (x, z, hướng ra, độ rủ, u, v0)
    N1,N2,N3=40,18,14
    ngan=lambda z:.075+.015*np.sin(z*23)+(F-.075)*np.clip((z-(D/2-.13))/.10,0,1)**1.5
    for i in range(N1): t=i/N1; P0.append((-L/2+L*t,D/2,(0,1),F+.008*np.sin(t*19),L*t,D))
    for i in range(N2): t=i/N2; z=D/2-D*t**1.4; P0.append((L/2,z,(1,0),ngan(z),L/2+(D/2-z),2*O/PX))
    for i in range(N3): t=i/N3; P0.append((L/2-L*t,-D/2,(0,-1),.08+.01*np.sin(t*17),L*(1-t),2*O/PX))
    for i in range(N2): t=1-(1-i/N2)**1.4 if i else 0; z=-D/2+D*t; P0.append((-L/2,z,(-1,0),ngan(z),D/2+z,2*O/PX))
    n=len(P0); m=9; G_=np.zeros((m+1,n,3)); UV=np.zeros((m+1,n,2))
    # hướng ra được làm mượt quanh góc
    out_=np.array([p[2] for p in P0],float); o2=(np.roll(out_,1,0)+out_*2+np.roll(out_,-1,0)); o2/=np.linalg.norm(o2,axis=1)[:,None]
    s=np.cumsum([0]+[np.hypot(P0[(i+1)%n][0]-P0[i][0],P0[(i+1)%n][1]-P0[i][1]) for i in range(n-1)])
    for i,(x,z,_,d_,u,v) in enumerate(P0):
        for j in range(m+1):
            q=j/m; dy=d_*q; w=min(dy/.35,1)
            r=.004+.004*min(j,1)+w*(.012+.011*np.sin(s[i]*21+1.1*np.sin(s[i]*7))+.006*np.sin(s[i]*47+2))
            G_[j,i]=(x+o2[i,0]*r,h-dy,z+o2[i,1]*r); UV[j,i]=uvk(min(u,L+.03),v+dy)
    b=len(P); nn=np.zeros_like(G_)
    for j in range(m+1):
        for i in range(n):
            a=G_[j,(i+1)%n]-G_[j,(i-1)%n]; c=G_[min(j+1,m),i]-G_[max(j-1,0),i]; k=np.cross(c,a); nn[j,i]=k/(np.linalg.norm(k)+1e-9)
    u0=len(UV)
    for i in range(n):   # mỗi cạnh có uv riêng nên không nối vòng ở góc
        i2=(i+1)%n; doi=P0[i][2]!=P0[i2][2]
        for j in range(m):
            q=[(j,i),(j+1,i),(j+1,i2),(j,i2)]; bb=len(P)
            for J,K in q:
                P.append(G_[J,K]); N.append(nn[J,K]); t=UV[J,K].copy()
                if K==i2 and doi: t=UV[J,i].copy(); t[0]+=np.hypot(P0[i2][0]-P0[i][0],P0[i2][1]-P0[i][1])*PX/2048*(-1 if P0[i][2]==(0,-1) else 1)
                U.append(tuple(t))
            I.extend([bb,bb+1,bb+2,bb,bb+2,bb+3])
def sang(cao,tren=.0):
    """sáng tối từng đỉnh : hướng mặt, độ cao, gầm bàn tối"""
    p=np.array(P); n=np.array(N); k=.66+.34*np.clip(n[:,1],0,1)-.30*np.clip(-n[:,1],0,1)+.14*n[:,2]-.05*np.abs(n[:,0])+.10*n[:,0]*np.sign(n[:,2]+1e-6)
    k*=.72+.28*np.clip(p[:,1]/cao,0,1); return np.clip(k,.12,1.05)
def lay2(cao): 
    k=sang(cao); m=[np.array(P,'<f4'),np.array(N,'<f4'),np.array(U,'<f4'),np.array(I,'<u2'),np.repeat(k[:,None],3,1).astype('<f4')]; [q.clear() for q in(P,N,U,I)]; return m
def ban_gv():
    L,D,H=1.20,.60,.76; l=.062; x,z=L/2-.02,D/2-.02
    khan_ban(L,D,H,.47)
    box((-L/2+.004,H-.024,-D/2+.004),(L/2-.004,H,D/2-.004),'leg',0,'y+')
    for k,(sx,sz) in enumerate([(-1,-1),(-1,1),(1,-1),(1,1)]):
        a,b=sorted((sx*x,sx*(x-l))); c,d_=sorted((sz*z,sz*(z-l))); box((a,0,c),(b,H-.024,d_),'leg',1,'y+',off=k*.23)
    for sz in(-1,1): c,d_=sorted((sz*(z-.012),sz*(z-.034))); box((-x+l,H-.125,c),(x-l,H-.024,d_),'leg',0,'x-x+y+',off=.4)
    for sx in(-1,1): a,b=sorted((sx*(x-.012),sx*(x-.034))); box((a,H-.125,-z+l),(b,H-.024,z-l),'leg',2,'z-z+y+',off=.6)
def nghieng(f):   # nghiêng / uốn phần vừa thêm
    global _moc
    for i in range(_moc,len(P)): P[i]=np.array(f(*P[i]))
    _moc=len(P)
_moc=0
def ghe_gv():
    """ghế : ngồi nhìn về +Z ; lưng ở -Z, ngả nhẹ ra sau"""
    global _moc; _moc=0; W_,S,t=.42,.45,.034; zb,zf=-.20,.21; HB=1.0
    for sx in(-1,1):
        a,b=sorted((sx*W_/2,sx*(W_/2-t))); box((a,0,zf-t),(b,S-.03,zf),'rail',1,off=.1)           # chân trước
        box((a,.17,zb+t),(b,.20,zf-t),'rail',2,'z-z+',off=.3); box((a,S-.085,zb+t),(b,S-.03,zf-t),'rail',2,'z-z+',off=.5)
    box((-W_/2+t,S-.085,zf-t+.004),(W_/2-t,S-.03,zf-.006),'rail',0,'x-x+',off=.2); box((-W_/2+t,S-.085,zb+.006),(W_/2-t,S-.03,zb+t),'rail',0,'x-x+',off=.7)
    box((-W_/2+t,.24,zb+.008),(W_/2-t,.27,zb+t-.004),'rail',0,'x-x+',off=.4)
    box((-W_/2-.008,S-.03,zb+t),(W_/2+.008,S,zf+.012),'rail',0,regs={'y+':'seat'},off=.1)
    _moc=len(P)
    for sx in(-1,1):      # trụ sau : liền từ chân lên lưng, chia hai khúc để ngả
        a,b=sorted((sx*W_/2,sx*(W_/2-t)))
        box((a,0,zb),(b,S,zb+t),'rail',1,'y+',off=.15); box((a,S,zb),(b,HB,zb+t),'rail',1,'y-',off=.35)
        for x0 in(.085,.128): c,d_=sorted((sx*x0,sx*(x0+.020))); box((c,S,zb+.009),(d_,HB-.09,zb+.025),'rail',1,'y-y+',off=.6)
    n=12; xs=np.linspace(-W_/2+t,W_/2-t,n+1); f=lambda x:HB-.045+.028*np.cos(x/(W_/2-t)*np.pi)      # thanh trên lượn : giữa cao, hai bên võng
    za,zc=zb+.004,zb+t-.004
    for x0,x1 in zip(xs,xs[1:]):
        u=lambda x,q:uvr('rail',(x+.2)*.8,q,1,1); q0,q1=HB-.105,HB-.105
        quad([(x0,q0,zc),(x1,q1,zc),(x1,f(x1),zc),(x0,f(x0),zc)],[u(x0,.4),u(x1,.4),u(x1,.1),u(x0,.1)])
        quad([(x1,q1,za),(x0,q0,za),(x0,f(x0),za),(x1,f(x1),za)],[u(x1,.4),u(x0,.4),u(x0,.1),u(x1,.1)])
        quad([(x0,f(x0),zc),(x1,f(x1),zc),(x1,f(x1),za),(x0,f(x0),za)],[u(x0,.1),u(x1,.1),u(x1,.05),u(x0,.05)])
        quad([(x0,q0,za),(x1,q1,za),(x1,q1,zc),(x0,q0,zc)],[u(x0,.4),u(x1,.4),u(x1,.45),u(x0,.45)])
    ys=np.linspace(S,HB-.10,8); r=lambda y:.047+.026*((y-S)/(HB-.1-S))**1.6      # nệm da : trên rộng, dưới thon, phồng nhẹ
    for y0,y1 in zip(ys,ys[1:]):
        for (za_,s_) in((zb+.030,1),(zb+.004,-1)):
            ph=[-1,-.5,0,.5,1]
            for a,b in zip(ph,ph[1:]):
                g=lambda k,y:(k*r(y),y,za_+s_*.012*(1-k*k)*np.sin(np.pi*np.clip((y-S)/(HB-.1-S),.05,.95))**.5)
                q=[g(a,y0),g(b,y0),g(b,y1),g(a,y1)]; v=lambda k,y:uvr('da',(k+1)/2,1-(y-S)/(HB-.1-S),1,1); uv=[v(a,y0),v(b,y0),v(b,y1),v(a,y1)]
                quad(q if s_>0 else q[::-1],uv if s_>0 else uv[::-1])
    nghieng(lambda x,y,z:(x,y,z-.16*max(0,y-S)**1.25-.05*max(0,S*.6-y)))
def save2(name,meshes):
    b=io.BytesIO(); A.save(b,'JPEG',quality=87); bv=[];acc=[];ms=[];B=b''
    def add(x):
        nonlocal B; x+=b'\0'*(-len(x)%4); bv.append(dict(buffer=0,byteOffset=len(B),byteLength=len(x))); B+=x; return len(bv)-1
    for n,(p,no,uv,ix,c) in meshes.items():
        a=len(acc); k=len(p); f=lambda x,t,**o:dict(bufferView=add(x.tobytes()),componentType=5126,count=k,type=t,**o)
        acc+=[f(p,'VEC3',min=p.min(0).tolist(),max=p.max(0).tolist()),f(no,'VEC3'),f(uv,'VEC2'),f(c,'VEC3'),dict(bufferView=add(ix.tobytes()),componentType=5123,count=len(ix),type='SCALAR')]
        ms.append(dict(name=n,primitives=[dict(attributes=dict(POSITION=a,NORMAL=a+1,TEXCOORD_0=a+2,COLOR_0=a+3),indices=a+4,material=0)])); print(n,len(ix)//3,'tam giác')
    im=add(b.getvalue())
    g=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(ms))))],nodes=[dict(mesh=k,name=m['name'],translation=[0,0,-.42 if k else 0]) for k,m in enumerate(ms)],meshes=ms,
     materials=[dict(name='go_khan',doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.6))],
     textures=[dict(source=0)],images=[dict(bufferView=im,mimeType='image/jpeg')],buffers=[dict(byteLength=len(B))],bufferViews=bv,accessors=acc)
    j=json.dumps(g).encode(); j+=b' '*(-len(j)%4)
    open(f'{out}/{name}.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(B))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(B),b'BIN\0')+B)
ban_gv(); g1=lay2(.76); ghe_gv(); g2=lay2(1.0)
save2('ban_giao_vien',{'ban_gv':g1,'ghe_gv':g2})
