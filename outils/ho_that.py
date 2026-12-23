"""v31 : hồ Bạch Đằng đúng kích thước thật + bầu trời nét, dựng thẳng.
python3 -I outils/ho_that.py <ảnh 360° gốc.jpg> <osm.xml> <thư mục tạm> <v31/ho/>   (cần opencv, scipy, pillow)

1. bờ : đường bờ hồ (OpenStreetMap, ODbL, đã so với ảnh vệ tinh) → toạ độ Hammer, cùng cách đặt với rue.py ;
   tìm mép nước bờ bên kia trong ảnh 360°, suy ra chỗ đứng chụp và độ nghiêng của máy ảnh (gần 3°).
2. trời : dựng thẳng ảnh, xoá cây / nhà / hồ, lấp bằng mây (Laplace + nửa kia lật gương) → troi.jpg.
3. rèm : hàng cây, nhà bên kia hồ có nền trong suốt, chân ở mép nước → bo_kia.webp + ho.json."""
import sys
ANH, OSM, TAM, RA = sys.argv[1:5]
TAM = TAM.rstrip('/') + '/'; RA = RA.rstrip('/') + '/'
import os; os.makedirs(TAM, exist_ok=True); os.makedirs(RA, exist_ok=True)
import xml.etree.ElementTree as _E, json as _j, cv2 as _c
_r = _E.parse(OSM).getroot(); _n = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in _r.findall('node')}
_w = next(w for w in _r.findall('way') if w.get('id') == '24427614')      # Hồ Bạch Đằng
_j.dump([_n[k.get('ref')] for k in _w.findall('nd')], open(TAM + 'lake_ll.json', 'w'))
_c.imwrite(TAM + 'pano.png', _c.imread(ANH))

# ================= 1. bờ hồ, mép nước, độ nghiêng
import json,math,numpy as np,cv2
from scipy.optimize import least_squares
from scipy.ndimage import gaussian_filter1d
q=json.load(open(TAM+'lake_ll.json'))[:-1]
K=4353300.; an=(20.941861,None)
import xml.etree.ElementTree as E
# longitude de l'ancre : carrefour Canh Nong / Thanh Nien
r=E.parse(OSM).getroot()
N={n.get('id'):(float(n.get('lat')),float(n.get('lon'))) for n in r.findall('node')}
c=[p for p in N.values() if abs(p[0]-an[0])<2e-6 and 106.335<p[1]<106.338];print('ancre',c)
lon0=c[1][1];t=math.radians(2.43);kx=K*math.cos(math.radians(20.9418))
def H(la,lo):
    e=(lo-lon0)*kx;n=(la-an[0])*K
    return 1364+e*math.cos(t)+n*math.sin(t), 1836-e*math.sin(t)+n*math.cos(t)
P=np.array([H(*p) for p in q]);json.dump(P.tolist(),open(TAM+'lake_h.json','w'))
for i,p in enumerate(P):print(i,p.round().tolist(),end='  ')
print()
im=cv2.imread(TAM+'pano.png').astype(np.float32);W=5376;D=W/360
g=im.mean(2)
kx_=[2830,3096,3584,4380,5060];ky=[1314,1315,1328,1365,1394]
xs=np.arange(2840,5060);y0=np.interp(xs,kx_,ky)
R=26;off=np.arange(-R,R+1)
gb=cv2.GaussianBlur(g,(9,1),0)
S=np.stack([gb[np.round(y0+o+5).astype(int),xs]*0+ (sum(gb[np.round(y0+o+k).astype(int),xs] for k in range(1,6))-sum(gb[np.round(y0+o-k).astype(int),xs] for k in range(0,5)))/5 for o in off]) # clair dessous - sombre dessus
S=S/ (np.abs(S).max(0)+1e-3)
C=S.copy();B=np.zeros_like(C,int)
for i in range(1,len(xs)):
    p=C[:,i-1];best=np.stack([np.roll(p,1)-.3,p,np.roll(p,-1)-.3]);best[0,0]=best[2,-1]=-1e9
    k=best.argmax(0);C[:,i]+=best.max(0);B[:,i]=np.arange(len(off))+np.array([-1,0,1])[k]
j=C[:,-1].argmax();path=[]
for i in range(len(xs)-1,-1,-1):path.append(off[j]);j=B[j,i]
yw=y0+np.array(path[::-1]);yw=gaussian_filter1d(yw,2)
np.save(TAM+'yw.npy',np.stack([xs,yw]))
# position + cap : pano x -> azimut (repere map, 0=+Y, vers +X)
F=[(2818,P[38]*.5+P[39]*.5),(3096,P[47]),(5068,P[26])]
def az(p,X,Y):return np.degrees(np.arctan2(p[0]-X,p[1]-Y))
f=lambda v:[(((x-v[2])/D-az(p,v[0],v[1])+180)%360-180) for x,p in F]
s=least_squares(f,[2900,1900,2850]);print('P',s.x,s.fun)
s2=least_squares(lambda v:f(v)+[(v[0]-2830)/200,(v[1]-1880)/200],[2900,1900,2850]);print('P2',s2.x,f(s2.x))
X,Y,XN=s2.x
def dist(a):
    d=np.array([math.sin(a),math.cos(a)]);b=1e9
    for i in range(len(P)):
        A,Bb=P[i],P[(i+1)%len(P)];e=Bb-A;den=d[0]*e[1]-d[1]*e[0]
        if abs(den)<1e-9:continue
        w=A-[X,Y];t=(w[0]*e[1]-w[1]*e[0])/den;u=(w[0]*d[1]-w[1]*d[0])/den
        if 0<=u<=1 and t>300:b=min(b,t)
    return b
a=np.radians((xs-XN)/D);d=np.array([dist(v) for v in a]);el=(1344-yw)/D
fn=lambda v:v[0]*np.cos(a)+v[1]*np.sin(a)+v[3]-np.degrees(np.arctan(v[2]/d))-el
r=least_squares(fn,[0,0,100,0],loss='soft_l1',f_scale=.05);print('tilt cos,sin,h,c',r.x,'rms',np.sqrt((r.fun**2).mean()),'px',D)
r2=least_squares(lambda v:fn([v[0],v[1],v[2],0]),[0,0,100],loss='soft_l1',f_scale=.05);print(r2.x,np.abs(fn([*r2.x,0])).max(),np.sqrt((fn([*r2.x,0])**2).mean()))
json.dump(dict(X=X,Y=Y,XN=XN,tc=r2.x[0],ts=r2.x[1],h=r2.x[2]),open(TAM+'fit.json','w'))
v=im.copy()
for x_,y_ in zip(xs,yw):v[int(round(y_)),int(x_)]=(0,0,255)
v=v[1250:1430,2816:];v=np.vstack([v[:,i*640:(i+1)*640].repeat(3,0).repeat(3,1) for i in range(4)]);cv2.imwrite(TAM+'yw.jpg',v)

# ================= 2. bầu trời
import json,math,sys,numpy as np,cv2
from scipy.ndimage import gaussian_filter1d
S=TAM;F=json.load(open(S+'fit.json'));W=5376;D=W/360
im=cv2.imread(S+'pano.png')
# --- redressement
EB=-3.;Hh=int(round((90-EB)*D))
az=(np.arange(W)+.5)/W*2*np.pi;el=np.radians(90-(np.arange(Hh)+.5)/D)
A,EL=np.meshgrid(az,el);d=np.stack([np.sin(A)*np.cos(EL),np.cos(A)*np.cos(EL),np.sin(EL)],-1)
w=np.radians([F['tc'],-F['ts'],0]);R,_=cv2.Rodrigues(np.array(w));s=d@R.T
def src(s):
    x=(np.degrees(np.arctan2(s[...,0],s[...,1]))*D+F['XN'])%W;y=(90-np.degrees(np.arcsin(np.clip(s[...,2],-1,1))))*D-.5
    return x.astype(np.float32),y.astype(np.float32)
pad=np.hstack([im[:,-8:],im,im[:,:8]])
def samp(im_,s,inter=cv2.INTER_LANCZOS4):
    x,y=src(s);return cv2.remap(im_,x+8-.5,y,inter,borderMode=cv2.BORDER_REPLICATE)
L=samp(pad,s);cv2.imwrite(S+'level.png',L)
# --- masque non-ciel
f=cv2.GaussianBlur(L,(0,0),1).astype(np.float32);lum=f.mean(2);b,g,r=f[...,0],f[...,1],f[...,2]
hp=np.abs(lum-cv2.GaussianBlur(lum,(0,0),12))
ns=(lum<140)|(g>b+4)|(hp>14)
rr=np.arange(Hh);e=90-(rr+.5)/D
ns&=(e<25)[:,None]
ns=cv2.morphologyEx(ns.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)))
ns[e<0]=1
n,lab=cv2.connectedComponents(ns);ns=lab==lab[-1,0]
top=ns.argmax(0);M=np.arange(Hh)[:,None]>=top[None]
M=cv2.dilate(np.hstack([M[:,-60:],M,M[:,:60]]).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(33,33)))[:,60:-60]>0
v=L.copy();v[M]=v[M]//2;cv2.imwrite(S+'mask.jpg',cv2.resize(v[700:],(1792,230)))
def lisse(I,M,it=4000):
    """prolonge I dans M : Laplace en 1/8, bords haut/côtés connus, bas libre ; pyramide pour converger vite"""
    k=8;h,w_=I.shape[:2];hs,ws=h//k,w_//k
    kn=(~M).astype(np.float32);num=cv2.resize(I*kn[...,None],(ws,hs),interpolation=cv2.INTER_AREA);den=cv2.resize(kn,(ws,hs),interpolation=cv2.INTER_AREA)
    K=den>.35;V=num/np.maximum(den,1e-3)[...,None]
    U=np.zeros_like(V);lev=[]
    def solve(V,K,n):
        if min(V.shape[:2])>8:
            h2,w2=V.shape[0]//2,V.shape[1]//2
            kk=cv2.resize(K.astype(np.float32),(w2,h2),interpolation=cv2.INTER_AREA);vv=cv2.resize(V*K[...,None],(w2,h2),interpolation=cv2.INTER_AREA)/np.maximum(kk,1e-3)[...,None]
            U=cv2.resize(solve(vv,kk>0,n),(V.shape[1],V.shape[0]),interpolation=cv2.INTER_LINEAR)
        else:U=np.broadcast_to(V[K].mean(0),V.shape).copy()
        U[K]=V[K]
        for _ in range(n):
            p=np.concatenate([U[:1],U,U[-1:]],0);p=np.concatenate([p[:,-1:],p,p[:,:1]],1)
            N=(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/4;U=np.where(K[...,None],V,N)
        return U
    U=solve(V.astype(np.float32),K,300)
    p=np.hstack([U[:,-2:],U,U[:,:2]]);P=cv2.resize(p,((ws+4)*k,h),interpolation=cv2.INTER_CUBIC)[:,2*k:-2*k]
    return P
def melange(I,M,B):
    m=cv2.GaussianBlur(np.hstack([M[:,-60:],M,M[:,:60]]).astype(np.float32),(0,0),7)[:,60:-60]
    m=np.clip((m-.5)*2,0,1)[...,None]      # fondu à l'intérieur du masque seulement
    return I*(1-m)+B*m
I=L.astype(np.float32)
B1=melange(I,M,lisse(I,M))                 # 1er passage : lisse partout
# 2e passage, secteur ouest : nuages repris en miroir du secteur est, raccordés par Poisson (champ de différence lissé)
Ws=np.zeros(W,bool);a=np.degrees(az);Ws[(a>184)&(a<356)]=1
M2=M&Ws[None]
mir=B1[:,::-1]
B2=melange(B1,M2,mir+lisse(I-mir,M))
rng=np.random.default_rng(1);B2+=np.where(M[...,None],rng.normal(0,1.2,(Hh,W,1)),0)
B2=np.clip(B2,0,255);np.save(S+'fond.npy',B2.astype(np.float32))
cv2.imwrite(S+'fond.jpg',cv2.resize(B2,(1792,463)))
np.save(S+'M.npy',M)

# ================= 3. bờ bên kia
import json,math,numpy as np,cv2,os
from scipy.ndimage import gaussian_filter1d
S=TAM;F=json.load(open(S+'fit.json'));W=5376;D=W/360;EB=-3.
L=cv2.imread(S+'level.png').astype(np.float32);B=np.load(S+'fond.npy');Hh=L.shape[0]
P=np.array(json.load(open(S+'lake_h.json')));X,Y,XN=F['X'],F['Y'],F['XN']
OUT=RA;os.makedirs(OUT,exist_ok=True)
# --- ligne d'eau mesurée, en élévation redressée, par azimut (degrés)
tilt=lambda a:F['tc']*np.cos(np.radians(a))+F['ts']*np.sin(np.radians(a))
xs,yw=np.load(S+'yw.npy');xs=np.concatenate([[2640,2703,2818],xs,[5068,5375,5376+127,5376+190]]);yw=np.concatenate([[1321,1317,1314],yw,[1394.5,1401,1402.5,1403]])
aw=(xs-XN)/D;ew=gaussian_filter1d((1344-yw)/D-tilt(aw),3)
E0=lambda a:np.interp(a,aw,ew)
print('ligne eau redressee : min %.2f max %.2f'%(ew.min(),ew.max()))
# --- texture : colonnes a0..a1, lignes = ligne d'eau .. +HT degrés
a0,a1,HT=-11.,187.,7.5
TW,TH=4096,192
a=a0+(np.arange(TW)+.5)/TW*(a1-a0);h=HT*(1-(np.arange(TH)+.5)/TH)
A,Hm=np.meshgrid(a,h);EE=E0(a)[None]+Hm
mx=((A%360)*D-.5+16).astype(np.float32);my=((90-EE)*D-.5).astype(np.float32)
wr=lambda I:np.hstack([I[:,-16:],I,I[:,:16]])
sm=lambda I:cv2.remap(wr(I),mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
C=sm(L);G=sm(B)
C=np.clip(C+.45*(C-cv2.GaussianBlur(C,(0,0),1.6)),0,255)
df=np.abs(cv2.GaussianBlur(C,(0,0),.7)-G).max(2)
al=np.clip((df-14)/26,0,1)
# trous : tout ce qui est sous un pixel franchement opaque (arbres, façades claires) est opaque
sol=(al>.9).astype(np.uint8);sol=cv2.morphologyEx(sol,cv2.MORPH_CLOSE,np.ones((11,7)))
nl,lab,st,_=cv2.connectedComponentsWithStats(sol)
bas=set(np.unique(lab[int(TH*.86):]))-{0}
for i in range(1,nl):
    if i not in bas:sol[lab==i]=0
al=np.maximum(np.where(cv2.dilate(sol,np.ones((3,3)))>0,al,0),sol.astype(np.float32))
al[int(TH*(1-1.0/HT)):]=1
al=cv2.GaussianBlur(al,(0,0),.6);al[-6:]=1
al[:3]=0
rgba=np.dstack([C,al*255]).clip(0,255).astype(np.uint8)
from PIL import Image
im=Image.fromarray(rgba[...,[2,1,0,3]]);im.save(OUT+'bo_kia.webp',quality=93,alpha_quality=95,exact=True)
chk=np.full((TH,TW,3),(200,0,255),np.float32);v=chk*(1-al[...,None])+C*al[...,None];cv2.imwrite(S+'bo.jpg',np.vstack([v[:,i*1024:(i+1)*1024] for i in range(4)]))
# --- rideaux (x, y, u, dist) : base au niveau de l'eau, sommet = d·tan(HT)
u=lambda az:(az-a0)/(a1-a0)
def azP(p):return math.degrees(math.atan2(p[0]-X,p[1]-Y))
def dens(ps,pas=130):
    o=[]
    for A_,B_ in zip(ps[:-1],ps[1:]):
        n=max(1,int(np.hypot(*(np.array(B_)-A_))//pas));o+=[np.array(A_)+(np.array(B_)-A_)*k/n for k in range(n)]
    return o+[np.array(ps[-1])]
def photo(ps):
    r=[]
    for p in dens(ps):
        z=azP(p);z=z+360 if z<-100 else z;d=math.hypot(p[0]-X,p[1]-Y);r.append([round(float(p[0]),1),round(float(p[1]),1),round(u(z),5),round(d*math.tan(math.radians(HT)),1)])
    return r
def tuile(ps,za=128.,zb=149.,d0=14500.):
    """rive que la photo ne montre pas : même rangée d'arbres, à la même échelle (mètres), en aller-retour"""
    r=[];l=0;q=dens(ps);Lg=math.radians(zb-za)*d0
    for i,p in enumerate(q):
        if i:l+=math.hypot(*(p-q[i-1]))
        t=l/Lg%2;t=t if t<1 else 2-t
        r.append([round(float(p[0]),1),round(float(p[1]),1),round(u(za+t*(zb-za)),5),round(d0*math.tan(math.radians(HT))*.9,1)])
    return r
idx=lambda *k:[P[i%58] for i in k]
print('az',{i:round(azP(P[i]),1) for i in (8,9,10,26,29,30,36,37,38,39,43,44,46,47,48,49,51)})
far=[*range(43,58),*range(0,10)]
R=[tuile(idx(9,10,11,12,13)),tuile(idx(39,40,41,42,43)),photo(idx(*far))]
json.dump(dict(R=R,P=P.tolist(),HT=HT),open(S+'rideaux.json','w'))
# --- terres : bán đảo vuông phía nam, bán đảo tròn phía bắc (quai + herbe, z = 38)
p=lambda *k:[[round(float(v),1) for v in P[i%58]] for i in k]
dat=[[[2380,-4480],[2630,-4500],*p(29,28,27,26,25,24,23,22,21,20,19,18),[2380,-7528],[300,-7528],[300,-5310],[2380,-5310]],
     [[2060,6880],[2340,6950],*p(37),[2800,7330],*p(38),[2985,8000],*p(39),[2700,8720],*p(40,41,42),[700,14000],[700,7640],[2060,7640]]]
X9=lambda z,y:X+(y-Y)*math.tan(math.radians(z))
def fondu(r,bout):                        # le bord de la photo s'efface devant la rangée d'arbres derrière
    n=len(r);[r[k if bout==0 else n-1-k].append(v) for k,v in ((0,0),(1,.45),(2,.85))];return r
R.append(tuile([np.array([700,8000]),np.array([X9(-4.5,7910),7910])],d0=6500.))
R.append(fondu(photo([np.array([X9(-7.6,7900),7900]),np.array([X9(-.4,7900),7900])]),0))
R.append(tuile([np.array([3000,-7010]),np.array([300,-7010])],d0=7500.))
R.append(fondu(photo([np.array([6650,-5300]),np.array([5900,-6300]),np.array([4400,-6900]),np.array([X9(186.5,-7000),-7000])]),1))
nuoc=[*p(*range(38,58)),*p(*range(0,30)),[3000,-4760],[3000,7300]]
json.dump(dict(nuoc=nuoc,bo=R,dat=dat),open(OUT+'ho.json','w'),separators=(',',':'))
def aire(q):
    q=np.array(q);x,y=q.T;return abs(np.dot(x,np.roll(y,-1))-np.dot(y,np.roll(x,-1)))/2
print('lac OSM ha',aire(P)/39.37**2/1e4,'ext m',(P.max(0)-P.min(0))/39.37)
# --- dôme : ciel + rangée d'arbres lointaine côté ville (ouest), que la photo cachait derrière son parc
T=B.copy();Z=(np.arange(W)+.5)/D
e=90-(np.arange(Hh)+.5)/D
za,zb,k=128.,149.,.55
t=((Z-184)/k/(zb-za))%2;t=np.where(t<1,t,2-t);zs=za+t*(zb-za)
hh=(e+.25)/k
mx=np.broadcast_to(((zs-a0)/(a1-a0)*TW-.5)[None],(Hh,W)).astype(np.float32);my=np.broadcast_to(((1-np.clip(hh,.7,HT)/HT)*TH-.5)[:,None],(Hh,W)).astype(np.float32)
c=cv2.remap(C.astype(np.float32),mx,my,cv2.INTER_AREA if 0 else cv2.INTER_LINEAR);m=cv2.remap(al.astype(np.float32),mx,my,cv2.INTER_LINEAR)
c=c*.8+T*.2                               # un peu de brume
c=np.where((e<.15)[:,None,None],np.array([92,112,100],np.float32),c)
f_=np.clip((Z-184)/2,0,1)*np.clip((349-Z)/2,0,1)
m=(np.where((e<.15)[:,None],1,m)*f_[None])[...,None]
T=T*(1-m)+c*m
cv2.imwrite(OUT+'troi.jpg',T.clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,93,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
cv2.imwrite(S+'dome.jpg',cv2.resize(T[900:].astype(np.float32),(1792,166)))
