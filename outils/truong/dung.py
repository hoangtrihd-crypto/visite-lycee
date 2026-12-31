"""/v38/ : nóc trường, tường và cổng phía Chu Văn An, dãy nhà Chu Văn An nâng nền (anh LE 30/12/2026).
python3 -I dung.py <repo> <file .rmf>  → v37/truong_tex/{sua.json,sua.bin,noc_d.png,noc_i.png,noc.webp}
sua.json : bo / nang / lui = tam giác của map v14 phải bỏ, nâng, lùi ; khoi = khối va chạm ; mat = các lưới mới trong sua.bin."""
import sys,json,base64,math,os,numpy as np
from PIL import Image
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import contains_xy
import importlib.util
R,RMF=sys.argv[1:3]; O=R+'/v37/truong_tex'
sp=importlib.util.spec_from_file_location('rmf',R+'/outils/rmf.py'); rmf=importlib.util.module_from_spec(sp); sp.loader.exec_module(rmf)
m=json.load(open(R+'/v14/map.json')); buf=base64.b64decode(open(R+'/v14/map.txt','rb').read()); Gs=m['groups']
def nhom(gi):
    g=Gs[gi]; n,o=g['count'],g['offset']; P=np.frombuffer(buf,np.float32,n*3,o).reshape(-1,3,3)
    return np.stack([P[...,0],-P[...,2],P[...,1]],-1).astype(float),np.frombuffer(buf,np.float32,n*2,o+12*n).reshape(-1,3,2).astype(float),np.frombuffer(buf,np.float32,n*2,o+24*n).reshape(-1,3,2).astype(float),np.frombuffer(buf,np.int8,n*4,o+20*n).reshape(-1,3,4)
SUN=np.array([.9516541171461694,-.07280322291565508,.29841938953733976]); M=39.37
NANG=13; X0=-2384; X1=X0+1.8*M; X2=X1+12; NHA=(-168.,1600.); LUI=66     # hai bậc 16,5 cm ; thềm 1,8 m ; mặt bậc 30 cm
bo,nang,lui={},{},{}
def them(d,gi,t): d.setdefault(gi,[]).append(int(t))
def dai(l):
    l=sorted(set(l)); r=[]
    for t in l:
        if r and r[-1][0]+r[-1][1]==t: r[-1][1]+=1
        else: r.append([t,1])
    return [v for e in r for v in e]
# ---- lưới mới
MAT={}
def mat(ten,**k): return MAT.setdefault(ten,dict(k,P=[],U=[],L=[],N=[]))
def tam(mt,p,u,l):
    p=np.array(p,float); n=np.cross(p[1]-p[0],p[2]-p[0]); d=np.linalg.norm(n)
    if d<1e-6: return
    n/=d; mt['P']+=p.tolist(); mt['U']+=np.array(u,float).tolist(); mt['L']+=np.array(l,float).tolist(); mt['N']+=[n.tolist()]*3
def tu(mt,p,u,l):      # bốn góc, ngược chiều kim đồng hồ nhìn từ phía mặt
    for a in ((0,1,2),(0,2,3)): tam(mt,[p[i] for i in a],[u[i] for i in a],[l[i] for i in a])
# bảng sáng riêng : ảnh 512x256, nửa dưới là bảng màu (d ngang, i dọc), nửa trên là bóng nắng trên nóc
LW,LH=512,256; NX0,NX1,NY0,NY1=-2060,988,600,1520
D=np.zeros((LH,LW),np.float32); I=np.zeros((LH,LW,3),np.float32); D[130:]=np.linspace(0,1,LW)[None]; I[130:]=(np.linspace(0,1,LH-130)[:,None,None]*np.array([.912,.939,1.]))
def ld(d,i): return [(math.sqrt(max(0,min(1,d)))*(LW-1)+.5)/LW,(130+max(.01,min(.99,i))*(LH-131)+.5)/LH]     # d : tia nắng (tuyến tính), i : trời (mã sRGB)
def ln(x,y): return [(x-NX0)/(NX1-NX0),(y-NY0)/(NY1-NY0)*120/LH]
def sang(n,vis=1,i=None): n=np.array(n,float); return ld(max(0,n@SUN)*vis,i if i is not None else .56 if n[2]>.7 else .47+.05*n[0])
def hop(mt,lo,hi,s=64,vis=1,bo='',i=None):
    x0,y0,z0=lo;x1,y1,z1=hi
    F={'x+':([(x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1)],(1,0,0)),'x-':([(x0,y1,z0),(x0,y0,z0),(x0,y0,z1),(x0,y1,z1)],(-1,0,0)),'y+':([(x1,y1,z0),(x0,y1,z0),(x0,y1,z1),(x1,y1,z1)],(0,1,0)),
       'y-':([(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],(0,-1,0)),'z+':([(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],(0,0,1)),'z-':([(x0,y1,z0),(x1,y1,z0),(x1,y0,z0),(x0,y0,z0)],(0,0,-1))}
    for k,(p,n) in F.items():
        if k in bo.split(): continue
        u=[(q[1]/s,-q[2]/s) if n[0] else (q[0]/s,-q[2]/s) if n[1] else (q[0]/s,q[1]/s) for q in p]; tu(mt,p,u,[sang(n,vis,i)]*4)
def thanh(mt,a,b,r,l,s=16):       # thanh sắt, dây : lăng trụ ba cạnh
    a,b=np.array(a,float),np.array(b,float); d=b-a; d/=np.linalg.norm(d); e=np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]); e/=np.linalg.norm(e); f=np.cross(d,e); q=[e*r*math.cos(t)+f*r*math.sin(t) for t in (0,2.094,4.189)]
    for i in range(3): u,v=q[i],q[(i+1)%3]; tu(mt,[a+u,a+v,b+v,b+u],[(0,0)]*4,[l]*4)
# ==== 1. nóc trường
rm=rmf.parse(RMF); da=[]; cao=[]
for b in rm['brushes']:
    for f in b['faces']:
        v=np.array(f['verts'],float)
        if len(v)<3 or np.ptp(v[:,2])>.1 or f['tex']!='NULL': continue
        z=v[0,2]; a=.5*sum(v[i,0]*v[i-1,1]-v[i-1,0]*v[i,1] for i in range(len(v)))
        o=max(q[2] for g in b['faces'] for q in g['verts'])
        if z<o-.1 or v[:,0].min()<-2060 or v[:,0].max()>1000 or v[:,1].min()<600 or v[:,1].max()>1520: continue
        p=Polygon(v[:,:2]).buffer(0)
        if 494<=z<=521: da.append(p)
        elif 580<=z<=610: cao.append((p,z))
print('mảng nóc',len(da),'tum',len(cao))
ZN=512.; CAO=ZN+33
noc=unary_union([p.buffer(1.2,join_style=2) for p in da]).buffer(-1.2,join_style=2); noc=noc if noc.geom_type=='Polygon' else max(noc.geoms,key=lambda g:g.area)
# tum cầu thang : chỗ gạch đỏ cao hơn nóc
tum=[box(-1552,670,-1303,952).intersection(Polygon([(-1552,858),(-1436,952),(-1303,800),(-1303,700),(-1424,676)])),box(312,1368,456,1504)]
nen=noc.difference(unary_union([t.buffer(-.5) for t in tum])); nen=Polygon(nen.exterior if nen.geom_type=='Polygon' else max(nen.geoms,key=lambda g:g.area).exterior,[h for h in (nen.interiors if nen.geom_type=='Polygon' else []) if Polygon(h).area>9000]).simplify(1.)
print('nóc',round(nen.area/M/M),'m2',[tuple(np.round(c).astype(int)) for c in nen.exterior.coords])
import shapely
def chia(p): return [t for t in shapely.constrained_delaunay_triangles(p).geoms] if hasattr(shapely,'constrained_delaunay_triangles') else [t for t in shapely.ops.triangulate(p) if p.contains(t.representative_point())]
NOC=mat('noc',anh='noc'); LC=mat('lan_can',anh='lan_can'); XM=mat('xi_mang',anh='xi_mang')
def phang(mt,p,z,s=230.):       # s : bề rộng một ảnh gạch như nóc nhà thấp
    for t in chia(p):
        c=np.array(t.exterior.coords)[:3]
        if np.cross(np.r_[c[1]-c[0],0],np.r_[c[2]-c[0],0])[2]<0: c=c[::-1]
        tam(mt,[(x,y,z) for x,y in c],[(x/s,-y/s) for x,y in c],[ln(x,y) for x,y in c])
GO=[(-1268,300),(468,952)]; BAC=1352.     # gờ xi măng dọc nóc, phía bắc gờ nền cao hơn (ảnh xua11)
dai_bac=unary_union([box(a,BAC+16,b,1432) for a,b in GO]).intersection(nen); goc=unary_union([box(a,BAC,b,BAC+16) for a,b in GO])
phang(NOC,nen.difference(dai_bac).difference(goc),ZN)
for g in (dai_bac.geoms if dai_bac.geom_type!='Polygon' else [dai_bac]): phang(NOC,g,ZN+10)
for a,b in GO:
    hop(XM,(a,BAC,ZN),(b,BAC+16,ZN+13),72)
    for x,n in ((a,-1),(b,1)): hop(XM,(min(x,x+n*3),BAC+16,ZN),(max(x,x+n*3),1432,ZN+13),72)
# tường lan can chạy theo mép nóc, trừ mép sát tum
co=np.array(nen.exterior.coords); T_=unary_union(tum).buffer(3); KH=[]; cot=[]
ccw=nen.exterior.is_ccw
for i in range(len(co)-1):
    a,b=(co[i],co[i+1]) if ccw else (co[i+1],co[i]); d=b-a; l=np.hypot(*d)
    if l<14 or T_.contains(LineString([a,b]).interpolate(.5,normalized=True)): continue
    d/=l; w=np.array([-d[1],d[0]]); tr=w*.6; ng=-w*8.4                    # w : vào phía trong nóc
    p0,p1,q0,q1=a+tr,b+tr,a+ng,b+ng; nt=(w[0],w[1],0); u=l/118.
    vi=1. if w[0]>.3 else .8
    tu(LC,[(*p1,ZN),(*p0,ZN),(*p0,CAO),(*p1,CAO)],[(u,1),(0,1),(0,0),(u,0)],[sang(nt,vi)]*4)
    tu(XM,[(*q1,ZN+20),(*q1,CAO),(*q0,CAO),(*q0,ZN+20)][::1] if np.cross(np.r_[(q1-q0),0],[0,0,1])@np.r_[-w,0]<0 else [(*q0,ZN+20),(*q1,ZN+20),(*q1,CAO),(*q0,CAO)],[(0,.4),(u,.4),(u,0),(0,0)],[sang((-w[0],-w[1],0))]*4)
    tu(XM,[(*q0,CAO),(*q1,CAO),(*p1,CAO),(*p0,CAO)],[(0,0),(l/72,0),(l/72,.12),(0,.12)],[sang((0,0,1))]*4)
    n=max(1,round(l/108)); 
    for k in range(n):
        c=a+d*l*(k+.5)/n+w*3.6; e=d*3.2; f=w*3.2; q=[c-e-f,c+e-f,c+e+f,c-e+f]; z1=CAO+3; z2=CAO+7
        for j in range(4):
            s,t=q[j],q[(j+1)%4]; o=np.r_[(t-s)[1],-(t-s)[0],0]/np.hypot(*(t-s)); tu(LC,[(*s,ZN),(*t,ZN),(*t,z1),(*s,z1)],[(.1,1),(.16,1),(.16,0),(.1,0)],[sang(o,vi)]*4)
            g=c+(s-c)*.55; h=c+(t-c)*.55; tu(LC,[(*s,z1),(*t,z1),(*h,z2),(*g,z2)],[(.1,.1),(.16,.1),(.15,0),(.11,0)],[sang((0,0,1),.6)]*4)
        g=[(*(c+(s-c)*.55),z2) for s in q]; tu(LC,g,[(.1,0),(.13,0),(.13,.05),(.1,.05)],[sang((0,0,1))]*4)
        if k%2==0: cot.append((*(c-w*4),l)); thanh(mat('sat',mau='#33261d'),(*(c-w*5.5),CAO-2),(*(c-w*5.5),CAO+44),.45,sang((.6,0,.3)))
    e0=a-w*5.5; e1=b-w*5.5; thanh(mat('sat',mau='#33261d'),(*e0,CAO+6),(*e1,CAO+6),.3,sang((.4,0,.4)))
    KH.append((np.array([p0,p1,q1,q0]),ZN-10,CAO))
for t in chia(nen): KH.append((np.array(t.exterior.coords)[:3],ZN-20,ZN))
# nóc hai tum
for p,z in cao: phang(NOC,p,z+.3)
# bóng nắng trên nóc : tường lan can (cao 33 hoặc 13) và tum (cao 96) che
gx=NX0+(np.arange(LW)+.5)*(NX1-NX0)/LW; gy=NY0+(np.arange(120)+.5)*(NY1-NY0)/120; dem=np.zeros((120,LW)); SS=3
vach=[(LineString([k[0][0],k[0][1]]),33.) for k in KH if len(k[0])==4]+[(t.exterior,96.) for t in tum]+[(LineString([(a,BAC),(b,BAC)]),13.) for a,b in GO]
he=SUN[:2]/np.hypot(*SUN[:2]); tg=SUN[2]/np.hypot(*SUN[:2])
bong=[]
for g,h in vach:
    c=np.array(g.coords); s=-he*h/tg
    for i in range(len(c)-1): bong.append(Polygon([c[i],c[i+1],c[i+1]+s,c[i]+s]).buffer(.01))
bong=unary_union(bong)
for a in range(SS):
    for b in range(SS):
        X,Y=np.meshgrid(gx+((a+.5)/SS-.5)*(NX1-NX0)/LW,gy+((b+.5)/SS-.5)*(NY1-NY0)/120); dem+=~contains_xy(bong,X,Y)
D[:120]=np.sqrt(dem/SS/SS*SUN[2]); D[120:130]=0
X,Y=np.meshgrid(gx,gy); kc=shapely.distance(shapely.points(X,Y),nen.exterior); I[:120]=(.40+.14*np.clip(kc/60,0,1))[...,None]*np.array([.912,.939,1.])
Image.fromarray(np.dstack([D*255,I[...,0]*255,I[...,1]*255,I[...,2]*255]).round().astype(np.uint8)[...,0]).save(O+'/noc_d.png'); Image.fromarray((I*255).round().astype(np.uint8)).save(O+'/noc_i.png')
e=m['textures']['SANGACHDO2_256']; Image.open(R+'/v14/'+e['file']).convert('RGB').crop((e['x'],e['y'],e['x']+256,e['y']+256)).save(O+'/noc.webp',quality=88)
# ==== 2. dãy nhà Chu Văn An
XOA_T={'H43_COUR','HB_T083','M91_TROT','SOL_CARROUGE','SOL_HEXGRIS','SOL_HEXROUGE','RUE_BORDURE','B912_PAVING','PH_EDGE','T2391A43517EF','SILO2_WET1B'}
nen_cu=[]; cat=[]
def trong(lo,hi):      # khối (hoặc tam giác) thuộc dãy nhà
    c=(lo+hi)/2; return lo[0]>-2660 and hi[0]<-2262 and (c[0]>-2626) and c[1]>NHA[0]-3 and (c[1]<NHA[1]+1 or (hi[1]<1656 and lo[2]>100)) and hi[2]>24.6
for gi,g in enumerate(Gs):
    P,U,L,N=nhom(gi); lo,hi=P.min(1),P.max(1)
    if g.get('runs'):
        t=0
        for k,c in g['runs']:
            q=m['lodc'][k]; x,y=q[0],-q[2]
            if -2626<x<-2270 and NHA[0]<y<NHA[1]:
                for j in range(t,t+c): them(nang,gi,j)
                if y<-8: [them(lui,gi,j) for j in range(t,t+c)]
            t+=c
        continue
    for t in np.nonzero((lo[:,0]>-2660)&(hi[:,0]<-2262)&(hi[:,1]>-172)&(lo[:,1]<1660))[0]:
        T=g['tex']
        if g['model'] and T.startswith('MDL:models/rue/cot_dien'): continue
        if T=='SILO2_WET1B':
            if lo[t,1]<-700: them(bo,gi,t); cat.append((gi,P[t],U[t],L[t]))
            elif lo[t,0]>-2340 and hi[t,2]<31: them(bo,gi,t)
            continue
        if hi[t,2]<24.6 and hi[t,1]<1600.5 and (T in XOA_T or T=='M_ANG_SOL') and hi[t,0]>-2380:
            if N[t,0,1]>100 and T not in('HB_T083','PH_EDGE','T2391A43517EF','B912_PAVING','A45_STEP'): nen_cu.append((T,gi,P[t],U[t],L[t]))
            them(bo,gi,t); continue
        if trong(lo[t],hi[t]):
            them(nang,gi,t)
            if hi[t,1]<-7: them(lui,gi,t)
# vỉa hè cũ bị cắt : giữ phần phía nam y = -168
GMOI={}    # nhóm texture map cũ → đỉnh
def cu(gi,p,u,l,hai=0):
    p=np.array(p,float); n=np.cross(p[1]-p[0],p[2]-p[0]); n/=np.linalg.norm(n); G=GMOI.setdefault(gi,[]); G+=[[*map(float,a),*map(float,b),*map(float,c),*map(float,n)] for a,b,c in zip(p,u,l)]
def cu4(gi,p,u,l):
    for a in ((0,1,2),(0,2,3)): cu(gi,[p[i] for i in a],[u[i] for i in a],[l[i] for i in a])
for gi,p,u,l in cat:
    v=[np.r_[p[i],u[i],l[i]] for i in range(3)]; r=[]
    for i in range(3):
        a,b=v[i],v[(i+1)%3]; ia,ib=a[1]<=NHA[0],b[1]<=NHA[0]
        if ia: r.append(a)
        if ia!=ib: r.append(a+(b-a)*(NHA[0]-a[1])/(b[1]-a[1]))
    for i in range(1,len(r)-1): q=np.array([r[0],r[i],r[i+1]]); cu(gi,q[:,:3],q[:,3:5],q[:,5:7])
# ba nhà không có nền gạch ở cao độ 24 (nền cũ thấp hơn) : lấy gạch của nhà khác
def nen_them(T,gi,lay,y0,y1):
    P,U,L,N=nhom(gi); t=next(t for t in range(len(P)) if N[t,0,1]>100 and lay(P[t].min(0),P[t].max(0))); p=P[t].copy(); d=0
    if not(p[:,1].min()-1<=y0 and p[:,1].max()+1>=y1): d=(y0+y1)/2-(p[:,1].min()+p[:,1].max())/2; p[:,1]+=d
    nen_cu.append((T,gi,p,U[t],L[t],y0,y1))
ten=lambda T:next(i for i,g in enumerate(Gs) if g['tex']==T)
nc=lambda y:(lambda a,b:abs(a[1]-y)<1 and abs(a[0]+2384)<1)
nen_them('A45',ten('SOL_HEXROUGE'),nc(152),672.,832.); nen_them('A47',ten('SOL_HEXGRIS'),nc(-8),832.,1000.); nen_them('M39',ten('SOL_CARROUGE'),nc(492),1160.,1320.)
def aff(p,v): A=np.c_[p[:,:2],np.ones(3)]; return np.linalg.lstsq(A,v,rcond=None)[0]
xong=set(); ZT=24.+NANG; ZB=24.+NANG/2; ben=[]
gr=next(i for i,g in enumerate(Gs) if g['tex']=='RUE_MARCHE_GR'); Pg,Ug,Lg,Ng=nhom(gr); kg=next(t for t in range(len(Pg)) if Ng[t,0,1]>100); ag=aff(Pg[kg],Ug[kg])
for T,gi,p,u,l,*yy in nen_cu:
    y0,y1=yy or (p[:,1].min(),p[:,1].max()); k=(T,round(y0))
    if k in xong: continue
    xong.add(k); ben.append((y0,y1,T)); au,al=aff(p,u),aff(p,l); xa,xb=p[:,0].min()+3,p[:,0].max()-3; ya,yb=y0+3,y1-3
    uv=lambda x,y,a=au:np.array([x,y,1])@a; lv=lambda x,y:np.array([min(max(x,xa),xb,-2356.),min(max(y,ya),yb),1])@al      # xa hơn nữa là bóng gờ cũ, tối đen
    xs=[-2402.,xa,min(xb,X1),X1] if xb<X1 else [-2402.,xa,X1]
    for a,b in zip(xs,xs[1:]):
        if b-a>.1: q=[(a,y0,ZT),(b,y0,ZT),(b,y1,ZT),(a,y1,ZT)]; cu4(gi,q,[uv(x,y) for x,y,_ in q],[lv(x,y) for x,y,_ in q])
    # hai bậc đá : cổ bậc trên, mặt bậc, cổ bậc dưới
    for (xa_,za),(xb_,zb) in (((X1,ZT),(X1,ZB)),((X1,ZB),(X2,ZB)),((X2,ZB),(X2,23.))):
        q=[(xa_,y0,za),(xb_,y0,zb),(xb_,y1,zb),(xa_,y1,za)]; tu(mat('he',anh='he'),q,[((x+ZT-z)/118,y/118) for x,y,z in q],[ld(.09,.52) if za==zb else ld(.05,.42)]*4)
print('thềm',sorted(ben))
# lòng đường chỗ hè cũ
gp=next(i for i,g in enumerate(Gs) if g['tex']=='PAVEMENT001'); Pp,Up,Lp,Np=nhom(gp)
for t in range(len(Pp)):
    lo,hi=Pp[t].min(0),Pp[t].max(0)
    if abs(lo[0]+2304)<1 and abs(hi[0]+2096)<1 and lo[1]<-700 and Np[t,0,1]>100:
        au,al=aff(Pp[t],Up[t]),aff(Pp[t],Lp[t])
        for y in []: q=[(X2-1,y,24.12),(-2244,y,24.12),(-2244,y+221,24.12),(X2-1,y+221,24.12)]; cu4(gp,q,[np.array([a,b,1])@au for a,b,_ in q],[np.array([-2232,b,1])@al for k,(a,b,_) in enumerate(q)])
        break
# bệ kín phía dưới (hai đầu dãy) và đầu vỉa hè cũ
hop(XM,(-2624,NHA[0],16),(X1,NHA[1]-.3,ZT-.4),72,0,'z+ z- x+'); hop(XM,(X1-1,NHA[0],16),(X2,NHA[1]-.3,ZB-.4),72,0,'z+ z- x+ x-'); hop(XM,(X2-.2,NHA[0]-.4,16),(-2272,NHA[0]-.2,30),72,0,'z- x+ x- y-',.45)
hop(XM,(-2592,1600,24),(-2542,1612,37),72,0,'z- y-')       # bậc cửa nhà góc ra Canh Nông
C=m['collision']; raw=np.frombuffer(buf,np.float32,C['count']*7,C['offset']).reshape(-1,7)
knang,klui,kbo=[],[],[]
for i in range(C['count']):
    lo,hi=raw[i,:3].astype(float),raw[i,3:6].astype(float)
    if lo[0]>-2662 and hi[0]<-2262 and hi[1]>-172 and lo[1]<1656:
        if hi[2]<31 and hi[1]<1600.5 and hi[0]>-2390 and lo[0]>-2540 and not(hi[0]<-2370 and hi[2]>24.6): kbo.append(i)
        elif trong(lo,hi):
            knang.append(i)
            if hi[1]<-7: klui.append(i)
    if abs(lo[0]+2336)<1 and lo[1]<-700 and hi[1]>1500 and hi[2]<31: kbo.append(i); HE_CU=(lo,hi)
KMOI=[]
def hk(lo,hi): KMOI.append([list(map(float,lo)),list(map(float,hi)),[[1,0,0,hi[0]],[-1,0,0,-lo[0]],[0,1,0,hi[1]],[0,-1,0,-lo[1]],[0,0,1,hi[2]],[0,0,-1,-lo[2]]]])
hk((-2336,-768,16),(-2272,NHA[0],30)); hk((-2624,NHA[0],0),(X1,NHA[1],ZT)); hk((X1,NHA[0],0),(X2,NHA[1],ZB)); hk((-2592,1600,0),(-2542,1612,37))
# ==== 3. tường, cổng, vỉa hè phía trường
XT,ZT2,ZH=-2064.,122.,32.
GT={'OPT_BON_HOA','CUWLLT','{OPT_4','SILO2_WET1B'}
sh=[]
for gi,g in enumerate(Gs):
    if g['tex'] not in GT: continue
    P,U,L,N=nhom(gi); lo,hi=P.min(1),P.max(1)
    for t in np.nonzero((lo[:,0]>-2097)&(hi[:,0]<-2047)&(lo[:,1]>-769)&(hi[:,1]<1609))[0]:
        if g['tex']=='SILO2_WET1B' and lo[t,1]<-700:
            them(bo,gi,t); v=[np.r_[P[t,i],U[t,i],L[t,i]] for i in range(3)]; r=[]
            for i in range(3):
                a,b=v[i],v[(i+1)%3]; ia,ib=a[1]<=-172,b[1]<=-172
                if ia: r.append(a)
                if ia!=ib: r.append(a+(b-a)*(-172-a[1])/(b[1]-a[1]))
            for i in range(1,len(r)-1): q=np.array([r[0],r[i],r[i+1]]); cu(gi,q[:,:3],q[:,3:5],q[:,5:7])
        elif g['tex']!='SILO2_WET1B' and lo[t,1]>-41 and hi[t,2]>19: them(bo,gi,t)
W_=sang((-1,0,0),0,.60); E_=ld(.30,.50)
def tuong(ten,y0,y1,dao):     # ảnh : trái → phải nhìn từ ngoài đường = bắc → nam ; tường nam nhìn từ đường cũng bắc → nam
    mt=mat(ten,anh=ten); n=max(1,round((y1-y0)/200))
    for k in range(n):
        a,b=y0+(y1-y0)*k/n,y0+(y1-y0)*(k+1)/n; ua,ub=1-(a-y0)/(y1-y0),1-(b-y0)/(y1-y0)
        tu(mt,[(XT,b,ZH-8),(XT,a,ZH-8),(XT,a,ZT2),(XT,b,ZT2)],[(ub,1),(ua,1),(ua,0),(ub,0)],[W_]*4)
        tu(mt,[(XT+8,a,ZH-12),(XT+8,b,ZH-12),(XT+8,b,ZT2),(XT+8,a,ZT2)],[(ua,1),(ub,1),(ub,0),(ua,0)],[E_]*4)
    hop(XM,(XT-1.2,y0,ZH-8),(XT+.2,y1,ZH+13),72,0,'z- x+ y+ y-',.5); hop(XM,(XT-.8,y0,ZT2-1),(XT+8.8,y1,ZT2+1.5),72,.7,'z-')
    hk((XT,y0,0),(XT+8,y1,ZT2))
TN_,TB_=(-40.,226.),(466.,1608.)
tuong('tuong_bac',*TB_,0); tuong('tuong_nam',*TN_,0)
# mặt tường quay ra Canh Nông : đầu tường
hop(mat('vua_cam',anh='vua_cam'),(XT,TB_[1]-.5,ZH-8),(XT+8,TB_[1]+.3,ZT2),70,0,'z+ z- x+ x- y-'); hop(mat('vua_cam',anh='vua_cam'),(XT,TN_[0]-.3,ZH-8),(XT+8,TN_[0]+.5,ZT2),70,0,'z+ z- x+ x- y+')
# dây thép gai trên cọc sắt nghiêng ra đường
SAT=mat('sat',mau='#33261d'); rng=np.random.default_rng(3); ls=sang((0,0,1),.4)
for y0,y1 in (TB_,TN_):
    n=round((y1-y0)/62); Y=[y0+6+(y1-y0-12)*k/n+rng.uniform(-3,3) for k in range(n+1)]; TOP=[]
    for y in Y: d=rng.uniform(-6,6); a=(XT+4,y,ZT2); b=(XT-5,y+d,ZT2+17); thanh(SAT,a,b,.75,ls); TOP.append((np.array(a),np.array(b)))
    for f in (.35,.66,.97):
        for (a0,b0),(a1,b1) in zip(TOP,TOP[1:]):
            p,q=a0+(b0-a0)*f,a1+(b1-a1)*f; c=(p+q)/2-[0,0,rng.uniform(1,3)]; thanh(SAT,p,c,.22,ls); thanh(SAT,c,q,.22,ls)
            for k in range(1,6): s=p+(q-p)*k/6-[0,0,1.2]; g=rng.normal(0,1,3); g*=1.7/np.linalg.norm(g); thanh(SAT,s-g,s+g,.14,ls)
# hai trụ cổng : thân vữa cam, hốc trang trí xi măng, ô biển, khấc chữ V trên đỉnh (ảnh toàn cảnh)
VC=mat('vua_cam',anh='vua_cam')
for y0,y1 in ((226.,248.),(440.,466.)):
    c=(y0+y1)/2; r=(y1-y0)/2; x0,x1=-2068.,-2047.; z1=140.
    hop(VC,(x0,y0,24),(x1,y1,z1),70,.5,'z-'); hop(XM,(x0-1.5,y0-1,24),(x1+1,y1+1,38),72,.3,'z-')
    for s in (-1,1):          # hai sừng vát vào giữa
        a,b=c+s*r,c+s*r*.12
        for x,n in ((x0,-1),(x1,1)):
            p=[(x,a,z1),(x,b,z1),(x,a,z1+13)]; p=p if (s*n)<0 else p[::-1]; tam(VC,p,[(q[1]/70,-q[2]/70) for q in p],[sang((n,0,0),.5)]*3)
        p=[(x0,a,z1+13),(x1,a,z1+13),(x1,b,z1),(x0,b,z1)]; p=p if s<0 else p[::-1]; p=p[::-1] if np.cross(np.subtract(p[1],p[0]),np.subtract(p[2],p[0]))[2]<0 else p; tu(XM,p,[(q[0]/72,q[1]/72) for q in p],[sang((0,0,1))]*4)
        p=[(x0,a,z1),(x1,a,z1),(x1,a,z1+13),(x0,a,z1+13)]; p=p if s<0 else p[::-1]; tu(VC,p,[(q[0]/70,-q[2]/70) for q in p],[sang((0,s,0))]*4)
    for s in (-1,1): hop(XM,(x0-4,c+s*5-2.2,38),(x0+.2,c+s*5+2.2,z1-14),72,0,'x+ z-')       # hai gờ đứng, khe tối ở giữa
    hop(mat('toi',mau='#1c1613'),(x0-.5,c-2.8,38),(x0+.2,c+2.8,z1-16),72,0,'x+ z-'); hop(XM,(x0-4.4,c-7.4,z1-14),(x0+.2,c+7.4,z1-9),72,0,'x+')
    R_=15. if y0>400 else 12.5
    hop(XM,(x0-7,c-R_,84),(x0+.2,c+R_,104),72,0,'x+'); hop(XM,(x0-8.4,c-R_-1,103.5),(x0+.2,c+R_+1,107),72,0,'x+')
    if y0>400:       # trụ trái nhìn từ ngoài đường : biển « Sở Giáo dục Đào tạo, Trường Phổ thông năng khiếu Hải Hưng », ảnh thật IMG_1484
        q=[(x0-7.3,c+R_,84),(x0-7.3,c-R_,84),(x0-7.3,c-R_,104),(x0-7.3,c+R_,104)]; tu(mat('bien_truong',anh='bien_truong'),q,[(0,1),(1,1),(1,0),(0,0)],[ld(0,.62)]*4)
    else: hop(mat('toi',mau='#1c1613'),(x0-7.3,c-R_+2.4,87),(x0-6.8,c+R_-2.4,101),72,0,'x+')
    hk((x0-4,y0,0),(x1,y1,z1+4))
# vỉa hè xi măng nhạt rộng 1,2 m, bó vỉa thấp
XV=-2112.; HE=mat('he',anh='he')
for y in np.arange(-172,1608,178.):
    q=[(XV+5,y,ZH),(XT+1,y,ZH),(XT+1,y+178,ZH),(XV+5,y+178,ZH)]; tu(HE,q,[(a/118,b/118) for a,b,_ in q],[ld(0,.50),ld(0,.40),ld(0,.40),ld(0,.50)])
hop(HE,(XV,-172,22),(XV+5,1608,ZH),118,0,'z- x+',.52)
q=[(XV+5,-172,ZH-9),(XV+5,-172,ZH),(XT,-172,ZH),(XT,-172,ZH-9)]; hop(HE,(XV+5,-172,20),(XT,-171.8,ZH-.1),118,0,'z- z+ x+ x- y+',.45); hop(HE,(XV+5,1607.8,20),(XT,1608,ZH-.1),118,0,'z- z+ x+ x- y-',.45)
q=[(XT+1,248,ZH),(XT+18,248,23.5),(XT+18,440,23.5),(XT+1,440,ZH)]; tu(HE,q,[(a/118,b/118) for a,b,_ in q],[ld(.15,.5)]*4)     # dốc xi măng dưới cổng, xuống sân
hk((-2096,-768,14),(-2064,-172,32)); hk((XV,-172,0),(-2064,1608,32))
for i in range(C['count']):
    lo,hi=raw[i,:3],raw[i,3:6]
    if lo[0]>-2097 and hi[0]<-2046 and lo[1]>-769 and hi[1]<1609 and not(abs(lo[0]+2059)<1 and hi[2]<113): kbo.append(i)
# ==== 4. sơn lại đầu hồi (xanh nhạt), nhà nhỏ sau tường (vàng) : giữ ánh sáng cũ
for ten,cho in (('xanh_nhat',[('TUONGHANHLANG02',lambda a,b:a[0]>-2041 and b[0]<-1685 and a[1]>715 and b[1]<1150 and b[2]-a[2]>400),('TUONG_HANH_LANG',lambda a,b:a[0]>-1720 and b[0]<-1500 and a[1]>1040 and b[1]<1346 and b[2]-a[2]>400)]),('vang',[('CUWLLM',lambda a,b:a[0]>-1947 and b[0]<-1670 and a[1]>1260 and b[1]<1510 and a[2]>20)])):
    mt=mat(ten,anh=ten,atlas=1)
    for gi,g in enumerate(Gs):
        for T,f in cho:
            if g['tex']!=T: continue
            P,U,L,N=nhom(gi)
            for t in range(len(P)):
                if not f(P[t].min(0),P[t].max(0)): continue
                them(bo,gi,t); p=P[t]; n=np.cross(p[1]-p[0],p[2]-p[0]); n/=np.linalg.norm(n); h=np.array([-n[1],n[0]]) if abs(n[2])<.7 else np.array([1,0])
                sc=200. if ten=='xanh_nhat' else 90.; tam(mt,p,[((q[:2]@h)/sc,-q[2]/sc) for q in p],L[t])
# ==== 5. ba cầu thang : thanh sắt vàng giữa bệ và tay vịn (ảnh xua10)
VG=mat('sat_vang',mau='#c08c26'); xien=[]
for b in rm['brushes']:
    F=[np.array(f['verts'],float) for f in b['faces'] if len(f['verts'])>2]
    if not F or not all(f['tex'].lower()=='opt_bacthang' for f in b['faces']): continue
    v=np.concatenate(F); lo,hi=v.min(0),v.max(0)
    if 60<hi[2]-lo[2]<70 and 50<max(hi[0]-lo[0],hi[1]-lo[1])<130 and any(.8<abs(np.cross(f[1]-f[0],f[2]-f[0])[2])/np.linalg.norm(np.cross(f[1]-f[0],f[2]-f[0]))<.95 for f in F): xien.append((F,lo,hi))
def cat_dung(F,x,y):       # đoạn thẳng đứng qua khối
    z=[]
    for f in F:
        n=np.cross(f[1]-f[0],f[2]-f[0]); n/=np.linalg.norm(n)
        if abs(n[2])>.02 and Polygon(f[:,:2]).buffer(.05).contains(Point(x,y)): z.append(f[0,2]-(n[0]*(x-f[0,0])+n[1]*(y-f[0,1]))/n[2])
    return (min(z),max(z)) if len(z)>1 else None
nv=0; vt=0
for F,lo,hi in xien:
    for F2,lo2,hi2 in xien:
        if not(28<lo2[2]-lo[2]<32 and np.abs((lo+hi-lo2-hi2)[:2]).max()<8): continue
        v=np.concatenate(F)[:,:2]; c=v.mean(0); w,V=np.linalg.eigh(np.cov((v-c).T)); d=V[:,1]; s=(v-c)@d; vt+=1
        for k in range(1,12):
            q=c+d*(s.min()+(s.max()-s.min())*k/12); a,b=cat_dung(F,*q),cat_dung(F2,*q)
            if a and b and b[0]-a[1]>3: thanh(VG,(*q,a[1]-.6),(*q,b[0]+.6),.42,ld(.05,.46)); nv+=1
print('vế thang',vt,'thanh',nv)
# ==== 6. bồn tròn của hai cây bằng lăng hai bên cổng (ảnh cây) : vòng bê tông ngoài 2,1 m, dày 17 cm, cao 22 cm
CAY_CONG=[(-2010.,75.),(-2014.,555.)]; LK=mat('la_kho',anh='la_kho'); K=40
for cx,cy in CAY_CONG:
    c=[(math.cos(2*math.pi*k/K),math.sin(2*math.pi*k/K)) for k in range(K+1)]; r0,r1,z0,z1=34.,41.,21.,31.
    for k in range(K):
        (a,b),(e,f)=c[k],c[k+1]; o=lambda r,z,u,v:(cx+r*u,cy+r*v,z); s0=2*math.pi*r1*k/K/72; s1=2*math.pi*r1*(k+1)/K/72; n=((a+e)/2,(b+f)/2,0); up=ld(.10,.50); ng_=sang(n,.12,.46); tr=sang((-n[0],-n[1],0),.05,.36)
        tu(XM,[o(r1,z0,a,b),o(r1,z0,e,f),o(r1,z1-1,e,f),o(r1,z1-1,a,b)],[(s0,.14),(s1,.14),(s1,0),(s0,0)],[ng_]*4)
        tu(XM,[o(r1,z1-1,a,b),o(r1,z1-1,e,f),o(r0,z1,e,f),o(r0,z1,a,b)],[(s0,0),(s1,0),(s1,.1),(s0,.1)],[up]*4)
        tu(XM,[o(r0,z1,a,b),o(r0,z1,e,f),o(r0,z0,e,f),o(r0,z0,a,b)],[(s0,0),(s1,0),(s1,.1),(s0,.1)],[tr]*4)
        p=[(cx,cy,30.),o(r0,28.5,a,b),o(r0,28.5,e,f)]; tam(LK,p,[(q[0]/75,-q[1]/75) for q in p],[ld(.08,.46)]*3)
    KMOI.append([[cx-r1,cy-r1,0],[cx+r1,cy+r1,z1],[[round(math.cos(math.pi*k/4),6),round(math.sin(math.pi*k/4),6),0,round(cx*math.cos(math.pi*k/4)+cy*math.sin(math.pi*k/4)+r1,3)] for k in range(8)]+[[0,0,1,z1],[0,0,-1,0]]])
# ==== 7. bậc thang đầu hồi (4 bậc xoay chéo) : lan can hai bên và dốc dắt xe ở giữa (ảnh IMG_1485)
bt=np.concatenate([np.array(f['verts'],float) for f in rm['brushes'][4341]['faces'] if len(f['verts'])>2]); bt=bt[bt[:,2]>31]
O_=bt[np.argmin(bt[:,0])][:2]; E1=bt[np.argmin(bt[:,1])][:2]-O_; BR=np.hypot(*E1); E1/=BR; S1=np.array([-E1[1],E1[0]]); K8=8/21.9     # E1 : dọc mặt bậc ; S1 : hướng lên
S1=S1 if S1@(bt[:,:2].mean(0)-O_)>0 else -S1
W=lambda s,t,z:(*(O_+S1*s+E1*t),z)
def lang(tren,canh,pf,t0,t1,lt,lc,ku,kx=72.):    # khối kéo dài theo chiều rộng bậc : pf = hình bên (s, z), ngược chiều kim đồng hồ ; tren : vật liệu mặt trên
    P2=Polygon(pf); s0,z0,s1,z1=P2.bounds
    for t,d in ((t0,-1),(t1,1)):
        n=np.r_[E1*d,0]
        for q in chia(P2):
            q=[W(a,t,b) for a,b in list(q.exterior.coords)[:3]]; q=q if np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0]))@n>0 else q[::-1]
            tam(canh,q,[ku((np.array(v[:2])-O_)@S1,v[2]) for v in q],[lc]*3)
    for (a,b),(c,d) in zip(pf,pf[1:]+pf[:1]):
        l=math.hypot(c-a,d-b); n=np.r_[S1*(d-b),-(c-a)]
        if n[2]<-.01: continue
        q=[W(a,t0,b),W(c,t0,d),W(c,t1,d),W(a,t1,b)]; f=(t1-t0)/kx; u=[(0,0),(l/kx,0),(l/kx,f),(0,f)]
        if np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0]))@n<0: q,u=q[::-1],u[::-1]
        tu(tren,q,u,[lt if n[2]>.01 else lc]*4)
mui=lambda s:32+K8*s
for t0 in (0.,BR-4.6):
    kd=lambda s,z:((s+6)/94,1-max(0,min(1,(z-(mui(s) if s>5 else 34)-2)/28)))
    lang(XM,mat('lan_can_do',anh='lan_can_do'),[(4.5,21.5),(4.5,36.),(88.,mui(88)+3),(88.,mui(88)+30),(8.,mui(8)+30),(-6.,mui(8)+30),(-6.,21.5)],t0,t0+4.6,ld(0,.6),ld(0,.52),kd)
    lang(XM,XM,[(88.,mui(88)+30),(88.,mui(88)+32),(8.,mui(8)+32),(-6.8,mui(8)+32),(-6.8,mui(8)+30),(8.,mui(8)+30)],t0-.8,t0+5.4,ld(0,.6),ld(0,.5),lambda s,z:(s/72,z/72))
    for s in (31.,53.,75.): lang(XM,XM,[(s,mui(s)-7),(s+5,mui(s)-7),(s+5,mui(s)+6),(s,mui(s)+6)],t0+.5,t0+4.1,ld(0,.5),ld(0,.45),lambda s,z:(s/72,z/72))
    e=np.r_[E1,0]; g=[[*map(float,E1),0,float(O_@E1+t0+4.6)],[*map(float,-E1),0,float(-(O_@E1+t0))],[*map(float,S1),0,float(O_@S1+88)],[*map(float,-S1),0,float(-(O_@S1-6))],[0,0,-1,0]]; nz=np.array([*(-S1*K8),1.]); nz/=np.linalg.norm(nz); g.append([*map(float,nz),float(nz@np.array(W(0,0,64.)))])
    v=np.array([W(a,b,0) for a in(-6,88) for b in(t0,t0+4.6)]); KMOI.append([[float(v[:,0].min()),float(v[:,1].min()),0],[float(v[:,0].max()),float(v[:,1].max()),97.],g])
s0=(22-32.8)/K8; t0,t1=BR/2-9.5,BR/2+9.5; DX=mat('doc_xe',anh='doc_xe'); q=[W(s0,t0,22.1),W(88,t0,32.8+K8*88),W(88,t1,32.8+K8*88),W(s0,t1,22.1)]; u=[(0,1),(0,0),(1,0),(1,1)]
if np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0]))[2]<0: q,u=q[::-1],u[::-1]
tu(DX,q,u,[ld(0,.6)]*4)
for t,d in ((t0,-1),(t1,1)):
    for p in ([W(s0,t,22.1),W(88,t,20),W(88,t,32.8+K8*88)],):
        p=p if np.cross(np.subtract(p[1],p[0]),np.subtract(p[2],p[0]))@np.r_[E1*d,0]>0 else p[::-1]; tam(XM,p,[((v[0]-v[1])/90,v[2]/72) for v in p],[ld(0,.45)]*3)
g=[[*map(float,E1),0,float(O_@E1+t1)],[*map(float,-E1),0,float(-(O_@E1+t0))],[*map(float,S1),0,float(O_@S1+88)],[*map(float,-S1),0,float(-(O_@S1+s0))],[0,0,-1,0]]; g.append([*map(float,nz),float(nz@np.array(W(0,0,32.8)))])
v=np.array([W(a,b,0) for a in(s0,88) for b in(t0,t1)]); KMOI.append([[float(v[:,0].min()),float(v[:,1].min()),0],[float(v[:,0].max()),float(v[:,1].max()),65.],g])
# ==== 8. Canh Nông : bỏ dải bê tông cũ giữa đường, nhựa và gạch như các phố khác, hè liền hai bên, đầu ngõ ; tường hai bên cổng nhà xanh, tường nhà vàng (anh LE 31/12/2026)
tx=lambda T:next(i for i,g in enumerate(Gs) if g['tex']==T)
CNY=1908.; NG0,NG1=-2964.,-2877.      # bó vỉa bắc ; ngõ nhỏ 2,2 m giữa nhà dân và tòa nhà xanh
BO_CN={'RUE_BORDURE','RUE_TROTTOIR','SOL_BETON','SOL_CARBRUN','SOL_CARROUGE','SOL_HEXGRIS','SOL_HEXROUGE','B912_PAVING'}
for gi,g in enumerate(Gs):
    if g['tex'] not in BO_CN: continue
    P,U,L,N=nhom(gi); lo,hi=P.min(1),P.max(1)
    for t in np.nonzero((lo[:,0]>-2880)&(hi[:,0]<1100)&(lo[:,1]>1700)&(hi[:,1]<2236)&(hi[:,2]<31))[0]: them(bo,gi,t)
P13,U13,L13,N13=nhom(gp)
def bien(gi,t):      # ánh sáng cũ của một tấm sàn : (x, y) → lmuv, kẹp trong tấm
    P,U,L,N=nhom(gi); q=np.concatenate([P[t],P[t+1]]); l=np.concatenate([L[t],L[t+1]]); return aff(P[t],L[t]),q[:,:2].min(0)+3,q[:,:2].max(0)-3
def lay(b,x,y):
    a,lo,hi=b[:3]
    if len(b)>3 and y<b[3]: y=2*b[3]-y      # soi gương : dưới dải bê tông cũ không có ánh sáng in sẵn
    return np.array([min(max(x,lo[0]),hi[0]),min(max(y,lo[1]),hi[1]),1])@a
def nen(ten,p,z,b,ti,**k):      # mặt nằm ngang z theo đa giác p ; ti : bề rộng một ảnh
    mt=mat(ten,atlas=1,**k)
    for g in (p.geoms if hasattr(p,'geoms') else [p]):
        if g.area<4: continue
        for t in chia(g):
            c=np.array(t.exterior.coords)[:3]
            if np.cross(np.r_[c[1]-c[0],0],np.r_[c[2]-c[0],0])[2]<0: c=c[::-1]
            tam(mt,[(x,y,z) for x,y in c],[(x/ti,y/ti) for x,y in c],[lay(b,x,y) for x,y in c])
g28=tx('SOL_BETON'); dai_cu=bien(g28,18); nh=bien(gp,36); T12=12*M
nh=(nh[0],np.array([-3069.,1691.]),np.array([1189.,1980.])); nh_giua=(nh[0],np.array([-3069.,1808.]),np.array([1189.,1900.]))
# nhựa : mọi tấm PAVEMENT001 của Canh Nông, Chu Văn An, ngõ cạnh trường
for t in (0,1,18,19,20,21,22,23,28,29,32,33,36,37): them(bo,gp,t)
CN_=dict(pho='cn'); CV_=dict(pho='cva')
nh2=(nh[0],np.array([-3069.,1691.]),np.array([1189.,1896.]),1800.)
for x0,x1 in ((-3072,-2064),(-2064,1192)):
    nen('nhua_cn',box(x0,1688,x1,1800),24,nh2,T12,**CN_); nen('nhua_cn',box(x0,1800,x1,1984),24,nh2,T12,**CN_)
cv=bien(gp,0); cvt=(cv[0],np.array([-2232.,-765.]),np.array([-2099.,1560.]))
for y in range(-768,1688,614): nen('nhua_cva',box(-2302,y,-2096,min(1688,y+614)),24,cvt,T12,**CV_)
nen('nhua_cva',box(-2344,1600,-2302,1688),24,bien(gp,28),T12,**CV_); nen('nhua_cva',box(-2096,1664,-2056,1688),24,bien(gp,18),T12,**CV_)
nen('nhua_cva',box(-3072,-128,-2688,1600),24,bien(gp,20),T12,**CV_); nen('nhua_cva',box(-3072,-256,-2336,-128),24,bien(gp,22),T12,**CV_); nen('nhua_cva',box(-3072,1600,-2880,1688),24,bien(gp,32),T12,**CV_)
nen('nhua_cn',box(NG1,1984,-1700,2092),24,nh2,T12,**CN_)
# vạch vàng đứt giữa Canh Nông (3 m, cách 6 m), tim đường bẻ cong nhẹ lên bắc ở ngã ba Chu Văn An, vạch trắng đứt giữa Chu Văn An (ảnh 7/2017)
VV=mat('vach_vang',mau='#b8944a'); VT=mat('vach_trang',mau='#b7b5ae')
TIM=[(-3080,1840),(-2880,1866),(-2600,1890),(-2300,1886),(-2000,1845),(-1725,1808),(-1500,1798),(1200,1798)]      # cùng số với xe_truong.js
from scipy.interpolate import PchipInterpolator
tim=PchipInterpolator(*map(list,zip(*TIM)))
for x in np.arange(-3010,1090,354.):
    for a,b in ((x,x+59),(x+59,x+118)):
        ya,yb=float(tim(a)),float(tim(b)); tu(VV,[(a,ya-3,24.35),(b,yb-3,24.35),(b,yb+3,24.35),(a,ya+3,24.35)],[(0,0)]*4,[ld(.22,.54)]*4)
for y in np.arange(-700,1560,236.): tu(VT,[(-2208,y,24.35),(-2203,y,24.35),(-2203,y+79,24.35),(-2208,y+79,24.35)],[(0,0)]*4,[ld(.08,.5)]*4)
# vỉa hè bắc, một mặt phẳng cao 10 cm ; ngõ nhỏ phía tây và ngõ cạnh hàng photo : bó vỉa lượn tròn
CX0,CX1=-2190.,-1725.; CONG=[(CX0+(CX1-CX0)*t,2092-(2092-CNY)*t*t*(3-2*t)) for t in np.linspace(0,1,25)]      # anh LE 31/12/2026 : trước tòa nhà xanh không có hè, mép đường lượn ra tới cột cũ
ZN8=28.; HB=unary_union([Polygon([*CONG,(-1725,2016),(-1778,2016),(-1778,2092)]),box(-1778,CNY,-912,2016),box(-920,CNY,-480,2032),box(-480,CNY,-413,2232),box(-162,CNY,-16,2032),box(-16,CNY,128,2024),box(128,CNY,528,2038),box(528,CNY,784,2046),box(784,CNY,1096,2034)])
def luon(p,x,y,sx,sy,r):      # vát tròn một góc ; sx, sy : phía trong hè
    o=box(min(x,x+sx*r),min(y,y+sy*r),max(x,x+sx*r),max(y,y+sy*r)); return p.difference(o.difference(Point(x+sx*r,y+sy*r).buffer(r,quad_segs=8)))
HB=luon(HB,-413.,CNY,-1,1,50.); HB=luon(HB,-162.,CNY,1,1,50.); HB=luon(HB,1096.,CNY,-1,1,40.)
SAN_CU=[('SOL_CARROUGE',8,-2877,-2387),('SOL_HEXROUGE',18,-2387,-2187),('SOL_HEXROUGE',28,-2187,-1780),('SOL_HEXGRIS',24,-1780,-1480),('SOL_HEXGRIS',34,-1480,-1220),('SOL_HEXGRIS',44,-1220,-920),('B912_PAVING',0,-920,-480),('B912_PAVING',2,-480,-413),(None,36,-413,-16),('SOL_CARBRUN',8,-16,128),('SOL_HEXGRIS',14,128,384),('SOL_CARBRUN',18,384,528),('SOL_CARBRUN',28,528,784),('SOL_BETON',8,784,960),('SOL_HEXROUGE',8,960,1100)]
T3=3*M; GACH=dict(gach='cn')
for T,t,x0,x1 in SAN_CU: nen('he_cn',HB.intersection(box(x0,1900,x1,2240)),ZN8,bien(tx(T),t) if T else nh,T3,**GACH)
# vỉa hè nam : giữ mặt cũ (cao 32), thay gạch
P8,U8,L8,N8=nhom(608)
for t in range(len(P8)):
    lo,hi=P8[t].min(0),P8[t].max(0)
    if N8[t,0,1]>100 and lo[1]>1595 and hi[1]<1725 and lo[0]>-2890 and hi[0]<1190: them(bo,608,t); (t in (4,5,6,7,19,20,21,22)) or tam(mat('he_cn',atlas=1,**GACH),P8[t],[(x/T3,y/T3) for x,y,_ in P8[t]],L8[t])
# bó vỉa nam cũ tối đen : cùng viên bó vỉa sáng như phía bắc
for gi,ds in ((tx('SILO2_WET1B'),[12,13,14,*range(20,26),*range(28,32),*range(60,73)]),(gp,[2,3,24,25,26,27])):
    P,U,L,N=nhom(gi)
    for t in ds:
        p=P[t]; n=np.cross(p[1]-p[0],p[2]-p[0]); n/=np.linalg.norm(n); them(bo,gi,t)
        if gi!=gp and t not in (68,69,70,71,72) or gi==gp and t in (2,3,26,27): continue      # góc bó cong, vẽ lại bên dưới
        if abs(n[2])>.7: tam(mat('xi_mang',anh='xi_mang'),p,[(x/72,(y%8)/60) for x,y,_ in p],[ld(.2,.54)]*3)
        else: h=np.array([-n[1],n[0]]); tam(mat('xi_mang',anh='xi_mang'),p,[(q[:2]@h/72,.1*(34-q[2])/10) for q in p],[ld(max(0,n@SUN)*.5,.47)]*3)
# hai góc hè ở miệng Chu Văn An bó cong (anh LE 31/12/2026) : cắt góc cũ, viên bó vỉa theo cung
CUNG=lambda x,y,a,b,t0,t1:[(x+a*math.cos(t),y+b*math.sin(t)) for t in np.linspace(t0,t1,17)]
VT_T=[(-2496.,1728.),*CUNG(-2480,1600,150,128,math.pi/2,0)]; VT_D=[*CUNG(-1990,1600,106,88,math.pi,math.pi/2),(1192.,1688.)]
GIU_T=Polygon([*VT_T,(-2496,1600)]); GIU_D=Polygon([*VT_D,(1192,1600)])
def cat_goc(gi,t,g,z=None):      # giữ phần tam giác nằm trong g, vân và ánh sáng nội suy
    P,U,L,N=nhom(gi); Au,Al=aff(P[t],U[t]),aff(P[t],L[t]); p=Polygon(P[t][:,:2]).intersection(g)
    for q in (p.geoms if hasattr(p,'geoms') else [p]):
        if q.geom_type!='Polygon' or q.area<1: continue
        for e in chia(q):
            c=np.array(e.exterior.coords)[:3]; c=c if np.cross(np.r_[c[1]-c[0],0],np.r_[c[2]-c[0],0])[2]>0 else c[::-1]
            tam(mat('he_cn',atlas=1,**GACH),[(x,y,P[t][0,2]) for x,y in c],[(x/T3,y/T3) for x,y in c],[np.r_[x,y,1]@Al for x,y in c])
for g,ds in ((GIU_T,(19,20,21,22)),(GIU_D,(4,5,6,7))):
    for t in ds: cat_goc(608,t,g)
for V_ in (VT_T,VT_D):
    c=np.array(V_); D_=np.diff(c,axis=0); D_/=np.linalg.norm(D_,axis=1)[:,None]; n=np.stack([-D_[:,1],D_[:,0]],1); nn=np.vstack([n[:1],n[:-1]+n[1:],n[-1:]]); nn/=np.linalg.norm(nn,axis=1)[:,None]; tr=c-nn*8; s0=0
    for i in range(len(c)-1):
        a,b,l=c[i],c[i+1],np.linalg.norm(c[i+1]-c[i])/72; li=ld(max(0,np.r_[n[i],0]@SUN)*.5,.47)
        tu(XM,[(*b,23.),(*a,23.),(*a,34.),(*b,34.)],[(s0+l,.1),(s0,.1),(s0,0),(s0+l,0)],[li]*4)
        tu(XM,[(*tr[i],34.),(*tr[i+1],34.),(*b,34.),(*a,34.)],[(s0,.12),(s0+l,.12),(s0+l,0),(s0,0)],[ld(.2,.54)]*4)
        tu(XM,[(*tr[i],31.),(*tr[i+1],31.),(*tr[i+1],34.),(*tr[i],34.)],[(s0,.05),(s0+l,.05),(s0+l,0),(s0,0)],[ld(.1,.45)]*4); s0+=l
        hk((min(a[0],b[0]),1600,0),(max(a[0],b[0]),max(a[1],b[1]) if i not in (0,len(c)-2) or abs(a[1]-b[1])<1 else (a[1]+b[1])/2,33))
nen('nhua_cva',box(-2420,1600,-2300,1690),24.12,cvt,T12,**CV_); nen('nhua_cva',box(-2097,1600,-1985,1690),24.12,cvt,T12,**CV_)
hk((NG1,1984,0),(-1700,2092,24)); [them(bo,608,t) for t in [23,24,25,26]]; [them(bo,595,t) for t in (12,13,14,15,18,19)]; [them(bo,tx('MARKETWALL02_TO'),t) for t in (188,189)]      # mặt đứng bó vỉa góc cũ còn sót
kbo+=[580,589,514,515,709]      # hè, bó vỉa góc cũ ; cột điện cũ của map ở góc tây
for gi,g in enumerate(Gs):
    if 'cot_dien' not in (g['tex'] or ''): continue
    P,U,L,N=nhom(gi)
    for t in np.nonzero((P[:,:,0].min(1)>-2420)&(P[:,:,0].max(1)<-2280)&(P[:,:,1].min(1)>1590)&(P[:,:,1].max(1)<1710))[0]: them(bo,gi,t)
# bó vỉa bắc : mặt đứng và viên trên
GB=mat('xi_mang',anh='xi_mang')
for g in (HB.geoms if hasattr(HB,'geoms') else [HB]):
    c=np.array(g.exterior.coords); c=c if g.exterior.is_ccw else c[::-1]
    for a,b in zip(c,c[1:]):
        m_=(a+b)/2; d=b-a; l=np.hypot(*d)
        if l<.5 or not (m_[1]<CNY+52 and not (m_[1]>CNY+1 and abs(m_[0]+16)<2) or (abs(m_[0]+413)<1) or (abs(m_[0]+162)<1) or (CX0-1<m_[0]<CX1+1 and m_[1]<2091 and abs(d[0])>1)) or (m_[1]>2010 and abs(m_[0]+1752)<27): continue
        d/=l; w=np.array([-d[1],d[0]])*7; s0=(a@d)/72; s1=s0+l/72; o=(d[1],-d[0],0); li=ld(max(0,np.array(o)@SUN)*.6,.5)
        tu(GB,[(*a,23.),(*b,23.),(*b,ZN8+.4),(*a,ZN8+.4)],[(s0,.1),(s1,.1),(s1,0),(s0,0)],[li]*4); tu(GB,[(*a,ZN8+.4),(*b,ZN8+.4),(*(b+w),ZN8+.4),(*(a+w),ZN8+.4)],[(s0,0),(s1,0),(s1,.12),(s0,.12)],[ld(.2,.54)]*4)
for x0,y0,x1,y1 in (*[(a[0],b[1],b[0]+1,2092 if b[0]<-1777 else 2016) for a,b in zip(CONG,CONG[1:]) if b[1]<2085],(-1725,CNY,-912,2016),(-920,CNY,-430,2032),(-480,CNY+30,-413,2232),(-147,CNY,-16,2032),(-162,CNY+30,-16,2032),(-16,CNY,128,2024),(128,CNY,528,2038),(528,CNY,784,2046),(784,CNY,1090,2034)): hk((x0,y0,0),(x1,y1,ZN8))
# ngõ nhỏ : bê tông, dốc lên từ mặt đường, chạy vào trong
NGO=mat('ngo',gach='xm')
for y0,y1,z0,z1,i in ((1912,1985,24.2,28.4,.54),(1985,2110,28.4,28.4,.5),(2110,3060,28.4,28.4,.40)):
    q=[(NG0,y0,z0),(NG1,y0,z0),(NG1,y1,z1),(NG0,y1,z1)]; tu(NGO,q,[(a/T3,b/T3) for a,b,_ in q],[ld(.14 if y0<2100 else .02,i)]*4)
hk((NG0,1985,0),(NG1,3060,28.4))
for q in ([(NG1,1912,24.2),(NG1+36,1985,24.2),(NG1,1985,28.4)],[(NG1,1985,28.4),(NG1+36,1985,24.2),(NG1+36,2089,24.2)],[(NG1,1985,28.4),(NG1+36,2089,24.2),(NG1,2089,28.4)]): tam(NGO,q,[(a/T3,b/T3) for a,b,_ in q],[ld(.14,.5)]*3)
for x0,x1 in ((NG1+36,-2560),(-2560,-2381),(-2381,-2204),(-2204,-2150)):      # dải xi măng sát chân tường (ảnh 7/2017)
    q=[(x0,2050,24.3),(x1,2050,24.3),(x1,2089,24.3),(x0,2089,24.3)]; tu(NGO,q,[(a/T3,b/T3) for a,b,_ in q],[ld(.14,.46)]*4)
q=[(-2381,2089,24.3),(-2211,2089,24.3),(-2211,2125,16.2),(-2381,2125,16.2)]; tu(NGO,q,[(a/T3,b/T3) for a,b,_ in q],[ld(.14,.46)]*4)      # dốc qua cổng
# tường hai bên cổng nhà xanh cao thêm 14 u (36 cm)
CAO_T=14.; g64,g47=tx('CN_LOWALL'),tx('B6_WHITE')
for gi in (g64,g47):
    P,U,L,N=nhom(gi)
    for t in range(len(P)):
        lo,hi=P[t].min(0),P[t].max(0)
        if lo[0]>-2879 and hi[0]<-1765 and lo[1]>2086 and hi[1]<2098 and hi[2]<83 and lo[2]>7:
            them(bo,gi,t); p=P[t].copy(); p[p[:,2]>70,2]+=CAO_T; u=U[t].copy(); cu(gi,p,u,L[t])
        elif lo[1]>1977 and hi[1]<1990 and lo[0]>-1782 and hi[0]<-906 and hi[2]<99: them(bo,gi,t); p=P[t].copy(); p[:,1]+=34.; cu(gi,p,U[t],L[t])      # tường trước dãy nhà vàng lùi 34 u
TV,W2=34.,-1778.
P4,U4,L4,N4=nhom(g64); kt=next(t for t in range(4,6)); uw=np.ptp(U4[4:6].reshape(-1,2)[:,0])/868; vw=np.ptp(U4[4:6].reshape(-1,2)[:,1])/86; v0=U4[4:6].reshape(-1,2)[P4[4:6].reshape(-1,3)[:,2]>90][0][1]
lw=L4[4:6].reshape(-1,2).mean(0)
def tuong_noi(x0,x1,y0,y1,zt,mui):      # đoạn tường vữa vàng dọc trục y, cùng vân tường cũ
    lm=lw
    for x,s in ((x0,-1),(x1,1)):
        q=[(x,y1,8),(x,y0,8),(x,y0,zt),(x,y1,zt)]; q=q if s<0 else [q[1],q[0],q[3],q[2]]; cu4(g64,q,[(y*uw,v0+(zt-z)*vw) for _,y,z in q],[lm]*4)
    hop(XM,(x0-2,y0-1,zt),(x1+2,y1+1,zt+4),72,.6,'')
    hk((x0,y0,0),(x1,y1,zt+4))
tuong_noi(W2,W2+7,1980+TV+7,2089,94,4)      # đóng kín đầu tường phía Chu Văn An, nối vào góc nhà
tuong_noi(NG1,NG1+7,2095,2190,78+CAO_T,4)   # tường nối bên ngõ nhỏ
hk((-1778,2014,0),(-910,2021,98)); hk((-2876,2089,0),(-2388,2095,96)); hk((-2204,2089,0),(-1768,2095,96))
# cột cũ của map trên Canh Nông : ảnh 2017 chỉ còn hai cột phía bắc
for T,f in (('HB6_CON128',lambda a,b:a[1]>1900 and b[1]<1930 and a[0]>-1810 and b[0]<-890),('B8_GRAY',lambda a,b:a[1]>1905 and b[1]<1935 and a[2]>180 and b[0]-a[0]<30),('RUE_POTEAU',lambda a,b:a[1]>1905 and b[1]<1925),('RUE_GRIS',lambda a,b:a[1]>1900 and b[1]<1912 and a[0]>-90 and b[0]<-50)):
    gi=tx(T); P,U,L,N=nhom(gi)
    for t in range(len(P)):
        if f(P[t].min(0),P[t].max(0)): them(bo,gi,t)
# bao xi măng (dongximang.mdl) trong Chu Văn An
for gi,g in enumerate(Gs):
    if 'dongximang' not in (g['tex'] or ''): continue
    t=0
    for k,c in g['runs']:
        q=m['lodc'][k]
        if -2170<q[0]<-2040 and 600<-q[2]<900: [them(bo,gi,j) for j in range(t,t+c)]
        t+=c
CB={(-1803,1921),(-903,1921),(-76,1910)}
for i in range(C['count']):
    lo,hi=raw[i,:3],raw[i,3:6]
    if lo[0]>-2880 and hi[0]<1100 and lo[1]>1700 and hi[1]<2236 and hi[2]<30.5 and lo[2]<23 and hi[1]-lo[1]>50 and lo[1]<1950: kbo.append(i)      # mặt hè cũ, dải bê tông cũ
    elif (round(float(lo[0])),round(float(lo[1]))) in CB: kbo.append(i)
    elif lo[1]>1977 and hi[1]<2098 and hi[2]<99 and hi[2]>77 and lo[0]>-2880 and hi[0]<-906 and hi[0]-lo[0]>400: kbo.append(i)
print('khối bỏ',len(set(kbo)))
# ==== 9. tòa nhà xanh, mặt nhìn ra ngõ nhỏ : cửa sổ, ô văng, gờ sàn theo ảnh 5 Canh Nông 7/2017 (vị trí tính theo phối cảnh, m từ góc trước)
XB=-2868.; GO=mat('go_cs',mau='#5a3423'); GOS=mat('go_nan',mau='#6d4330'); TOI=mat('toi'); SAT=mat('sat')
def cua_so(d0,d1,z0,z1,song=0,mui=16,mo=0):
    a,b=2192+d0*M,2192+d1*M; L_=.44
    for lo,hi in (((XB-3,a-3,z0-3),(XB+1,a,z1+3)),((XB-3,b,z0-3),(XB+1,b+3,z1+3)),((XB-3,a,z1),(XB+1,b,z1+3)),((XB-3,a,z0-3),(XB+1,b,z0))): hop(GO,lo,hi,64,.5,'x+')
    tu(TOI,[(XB-.5,b,z0),(XB-.5,a,z0),(XB-.5,a,z1),(XB-.5,b,z1)],[(0,0)]*4,[ld(0,L_)]*4)
    n=2; w=(b-a)/n
    for i in range(n):
        if mo and i==0: continue      # một cánh mở, thấy tối bên trong
        y0,y1=a+i*w+.6,a+(i+1)*w-.6
        for lo,hi in (((XB-2,y0,z0),(XB-.6,y0+3,z1)),((XB-2,y1-3,z0),(XB-.6,y1,z1)),((XB-2,y0+3,z1-4),(XB-.6,y1-3,z1)),((XB-2,y0+3,z0),(XB-.6,y1-3,z0+4)),((XB-2,y0+3,(z0+z1)/2-2),(XB-.6,y1-3,(z0+z1)/2+2))): hop(GO,lo,hi,64,.5,'x+')
        for z in np.arange(z0+5,z1-6,4.4):      # nan chớp nghiêng
            if abs(z+2-(z0+z1)/2)<3.4: continue
            tu(GOS,[(XB-1.9,y1-3,z),(XB-1.9,y0+3,z),(XB-.7,y0+3,z+3.6),(XB-.7,y1-3,z+3.6)],[(0,0)]*4,[ld(.12,.5)]*4)
    hop(XM,(XB-5,a-5,z0-7),(XB+1,b+5,z0-3),72,.6,'x+')      # bậu
    if mui: hop(XM,(XB-mui,a-9,z1+6),(XB+1,b+9,z1+10),72,.6,'x+')      # ô văng bê tông
    if song:      # chuồng sắt nhô ra
        for y in np.linspace(a-2,b+2,9): thanh(SAT,(XB-11,y,z0-4),(XB-11,y,z1+4),.55,ld(.1,.42))
        for z in (z0-4,(z0+z1)/2,z1+4):
            thanh(SAT,(XB-11,a-2,z),(XB-11,b+2,z),.6,ld(.1,.42))
            for y in (a-2,b+2): thanh(SAT,(XB-11,y,z),(XB,y,z),.6,ld(.1,.42))
cua_so(1.3,2.7,212,280,mui=0); cua_so(6.3,8.1,206,282,song=1); cua_so(12.2,13.7,210,282,mo=1); cua_so(15.6,17.1,210,282); cua_so(18.9,20.4,210,282)
cua_so(14.4,15.8,82,146,mui=0); cua_so(17.,18.4,82,146,mui=0,song=1)
hop(XM,(XB-13,2192+1.1*M,167),(XB+1,3056,172),72,.6,'x+')      # gờ bê tông chạy suốt ngang sàn tầng hai
# ==== 10. ngõ sau dãy Chu Văn An (x -3142 … -2792) : nhà hai bên cao lên hai bậc, không vỉa hè, sân bê tông (anh LE 31/12/2026)
TAY10,DONG10=(-128.,1523.),(104.,1600.); XW,XE=-3142.,-2792.; BT=(62.,12.),(54.,12.)      # sân, bậc
GIU10=('HB6_CON128','HB6_METER','HB_METAL','HB_TRIM','HB6_PARTY','HB6_STAR','PL_GREEN','HB_T083','PH_EDGE','PH_ROAD1','PAVEMENT001','88','OPT_DONGGACH')
def ben10(lo,hi):
    c=(lo+hi)/2
    return (lo[0]>-3420 and hi[0]<-3060 and lo[1]>TAY10[0]-2 and hi[1]<TAY10[1]+2) or (lo[0]>-2882 and c[0]<-2626.5 and hi[0]<-2560 and lo[1]>DONG10[0]-4 and hi[1]<DONG10[1]+2)
for gi,g in enumerate(Gs):
    T=g['tex'] or ''; P,U,L,N=nhom(gi); lo,hi=P.min(1),P.max(1); co=set(nang.get(gi,[]))|set(bo.get(gi,[]))
    for t in np.nonzero((lo[:,0]>-3420)&(hi[:,0]<-2560)&(lo[:,1]>-140)&(hi[:,1]<1610))[0]:
        if int(t) in co: continue
        if T in('HB_T083','PH_EDGE') and lo[t,0]>-2880 and hi[t,2]<24.6: them(bo,gi,t); continue
        if hi[t,2]<24.6 and (T.startswith('SOL_') or T in('RUE_BORDURE','RUE_DALLE')) and lo[t,0]>-3150 and hi[t,0]<-3060: them(bo,gi,t); continue
        if g['model'] or g.get('runs') or T in GIU10 or hi[t,2]<24.6: continue
        if ben10(lo[t],hi[t]): them(nang,gi,t)
da_nang=set(knang)|set(kbo)
for i in range(C['count']):
    lo,hi=raw[i,:3].astype(float),raw[i,3:6].astype(float)
    if i in da_nang or hi[2]<24.6: continue
    if hi[2]>250 and max(hi[0]-lo[0],hi[1]-lo[1])<20: continue      # cột
    if ben10(lo,hi): knang.append(i)
kbo.append(1551)
ZB10=24.+NANG/2; NHA_T=(-128,167,327,540,904,1160,1341,1523); NHA_D=(104,264,424,584,708,978,1138,1250,1375,1490,1600)
for x,h,ys,(w,b) in ((XW,1,NHA_T,BT[0]),(XE,-1,NHA_D,BT[1])):
    def mat10(xa,xb,y0,y1,z,l): a,c=min(xa,xb),max(xa,xb); q=[(a,y0,z),(c,y0,z),(c,y1,z),(a,y1,z)]; tu(NGO,q,[(p/T3,o/T3+y0*.37) for p,o,_ in q],[l]*4)
    for k,(y0,y1) in enumerate(zip(ys,ys[1:])):
        i=.40+.025*((k*7)%4-1.5)
        mat10(x-h*8,x+h*w,y0+.4,y1-.4,24+NANG,ld(.02,i)); mat10(x+h*w,x+h*(w+b),y0,y1,ZB10,ld(.02,i+.02))
        for xx,z0,z1 in ((x+h*w,ZB10,24+NANG),(x+h*(w+b),23.,ZB10)):
            q=[(xx,y0,z0),(xx,y1,z0),(xx,y1,z1),(xx,y0,z1)]; q=q if h>0 else [q[1],q[0],q[3],q[2]]; tu(XM,q,[(o/72,(24+NANG-z)/72) for _,o,z in q],[ld(.02,i-.06)]*4)
    a,c=sorted((x,x+h*w)); a2,c2=sorted((x+h*w,x+h*(w+b)))
    hop(XM,(a,ys[0],20),(c,ys[-1],24+NANG-.3),72,0,'x+ x- z+ z-',.4); hop(XM,(a2,ys[0],20),(c2,ys[-1],ZB10-.3),72,0,'x+ x- z+ z-',.4)
    hk((a,ys[0],0),(c,ys[-1],24+NANG)); hk((a2,ys[0],0),(c2,ys[-1],ZB10))
q=[(-3230,1500,30.),(-3062,1500,30.),(-3062,1604,30.),(-3230,1604,30.)]; tu(NGO,q,[(a/T3,b/T3) for a,b,_ in q],[ld(.02,.4)]*4)      # khe đen cạnh nhà góc
gf=tx('F2_ENDUIT'); Pf,Uf,Lf,Nf=nhom(gf); kf=max((t for t in range(len(Pf)) if abs(Pf[t][:,1].max()-Pf[t][:,1].min())<1 and np.ptp(Pf[t][:,2])>60 and Pf[t][:,2].min()>100),key=lambda t:np.ptp(Pf[t][:,0])*np.ptp(Pf[t][:,2]))
af=np.linalg.lstsq(np.c_[Pf[kf][:,0],Pf[kf][:,2],np.ones(3)],Uf[kf],rcond=None)[0]; lf=Lf[kf].mean(0)
q=[(-2618,1600.6,24),(-2798,1600.6,24),(-2798,1600.6,182),(-2618,1600.6,182)]; cu4(gf,q,[np.array([a,c,1])@af for a,_,c in q],[lf]*4)      # đầu hồi trống phía Canh Nông
# ==== 11. phía nam trường : bỏ khối số 1, khối số 2 (thay bằng nhà ống của thành phố, chu_van_an.js : themNha)
KHOI11=[((-2064,-768,24),(-512,-640,640)),((-3072,-768,20),(-2400,-256,640))]
for gi,g in enumerate(Gs):
    P,U,L,N=nhom(gi); lo,hi=P.min(1),P.max(1)
    for a,b in KHOI11:
        k=np.nonzero((lo>np.array(a)-3).all(1)&(hi<np.array(b)+3).all(1)&(hi[:,2]>60))[0]
        if len(k): print('khối nam bỏ',g['tex'],len(k)); [them(bo,gi,t) for t in k]
kbo+=[2890,610,611]
gh=tx('GACHHOA01_256B'); [them(bo,gh,t) for t in range(len(nhom(gh)[0])) if nhom(gh)[0][t][:,0].min()>-2405 and nhom(gh)[0][t][:,0].max()<-2330]
gs=tx('SILO2_WET1B'); Ps=nhom(gs)[0]; [them(bo,gs,t) for t in range(len(Ps)) if Ps[t][:,0].min()>-2405 and Ps[t][:,0].max()<-2330 and Ps[t][:,1].max()<-250 and Ps[t][:,2].max()>32.5]
q=[(-2404,-768,32),(-2334,-768,32),(-2334,-256,32),(-2404,-256,32)]; tu(NGO,q,[(a/T3,b/T3) for a,b,_ in q],[ld(.05,.46)]*4); q=[(-2334,-768,20),(-2334,-256,20),(-2334,-256,32),(-2334,-768,32)]; tu(XM,q,[(b/72,c/72) for _,b,c in q],[ld(.1,.42)]*4)
hop(XM,(-2404,-256.3,20),(-2334,-256,32),72,.1,'x+ x- z+ z- y-',.42); hk((-2404,-768,0),(-2334,-256,32))
# ==== ghi
ra=b''; ds=[]
for k,v in MAT.items():
    if not v['P']: continue
    a=np.array(v['P'],np.float32); a=np.stack([a[:,0],a[:,2],-a[:,1]],-1); n=np.array(v['N'],np.float32); n=np.stack([n[:,0],n[:,2],-n[:,1]],-1); c=np.c_[a,n,np.array(v['U'],np.float32),np.array(v['L'],np.float32)].astype(np.float32)
    ds.append({'ten':k,'n':len(a),'o':len(ra),**{q:v[q] for q in('anh','mau','atlas','pho','gach') if q in v}}); ra+=c.tobytes()
gm=[]
for gi,v in GMOI.items(): c=np.array(v,np.float32); c=np.c_[c[:,0],c[:,2],-c[:,1],c[:,7],c[:,9],-c[:,8],c[:,3:7]].astype(np.float32); gm.append([gi,len(c),len(ra)]); ra+=c.tobytes()
for p,z0,z1 in KH:      # khối nóc, lan can
    if Polygon(p).exterior.is_ccw is False: p=p[::-1]
    pl=[[0,0,1,z1],[0,0,-1,-z0]]
    for i in range(len(p)): d=p[(i+1)%len(p)]-p[i]; n=np.array([d[1],-d[0]])/np.hypot(*d); pl.append([float(n[0]),float(n[1]),0,float(n@p[i])])
    a,b=p.min(0),p.max(0); pl+=[[1,0,0,float(b[0])],[-1,0,0,-float(a[0])],[0,1,0,float(b[1])],[0,-1,0,-float(a[1])]]; KMOI.append([[*map(float,a),z0],[*map(float,b),z1],pl])
lam=lambda o:json.loads(json.dumps(o),parse_float=lambda s:round(float(s),3))
json.dump(lam({'nang':NANG,'dLui':LUI,'bo':{k:dai(v) for k,v in bo.items()},'nangT':{k:dai(v) for k,v in nang.items()},'luiT':{k:dai(v) for k,v in lui.items()},'kNang':knang,'kLui':klui,'kBo':sorted(set(kbo)),'khoi':KMOI,'mat':ds,'nhom':gm}),open(O+'/sua.json','w'),separators=(',',':'))
open(O+'/sua.bin','wb').write(ra); print({d['ten']:d['n']//3 for d in ds},'bin',len(ra),'json',os.path.getsize(O+'/sua.json'),'khối',len(KMOI),len(knang),len(kbo))
