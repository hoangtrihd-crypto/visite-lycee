"""giai.py : đọc lưới thành phố (xuat.js), tính lại cột, biển, dây, đèn, cờ → v37/tp/cot_sua.json + bảng đã soi"""
import soi,json,math,collections,sys,numpy as np
from soi import *
from scipy.spatial import cKDTree
from shapely import STRtree,Polygon,LineString,Point,points,union_all
REPO='/home/user/visite-lycee/'; X=json.load(open(O+'cot.json')); COT=X['cot']['cot']; DAY=X['cot']['day']; MM=X['mm']; HE=28.
VIA=json.load(open(REPO+'v37/tp/via.json')); khoa=lambda c:','.join(str(v) for v in c[:3])
MCK=collections.defaultdict(dict)
for k,x,y,rx,ry,q,kk in X['mc']: MCK[k][json.dumps(q,sort_keys=True)]=kk
kho=lambda c:next((m[6] for m in X['mc'] if m[0]==c[0] and m[1]==c[1] and m[2]==c[2]),None)
KK=[None]*len(COT); _d={(m[0],m[1],m[2]):m[6] for m in X['mc']}
for i,c in enumerate(COT): KK[i]=_d.get(tuple(c[:3]))
S=dict(cot={},them=[],day_bo=[],day=[],nha=[],tn={},co=[]); GHI=[]
# ---- mặt hè, đường, cây
tri=lambda L:[Polygon([(t[i],t[i+1]),(t[i+2],t[i+3]),(t[i+4],t[i+5])]) for t in L for i in range(0,len(t)-5,6)]
_h=[p for p in tri([*VIA['he'].values(),*(e[1] for e in VIA['xam']),*(e[2] for e in VIA['lat']),VIA['dao']['vien'],VIA['dao']['co']]) if p.area>1]; THE=STRtree(_h)
_b=[LineString(np.array(p,float).reshape(-1,2)) for p in [*VIA['bo'],*VIA['dao']['bo']] if len(p)>3]; TBO=STRtree(_b); NBO=len(VIA['bo'])
_r=[LineString(np.array(p[2] if False else p,float).reshape(-1,2)) for p in []]
CAY=cKDTree([[c[0],c[1]] for c in VIA['that']])
tren_he=lambda x,y:len(THE.query(Point(x,y),'intersects'))>0
def gan_bo(x,y):
  P=Point(x,y); j=TBO.nearest(P); l=_b[j]; q=l.interpolate(l.project(P)); return j,np.array([q.x,q.y]),l.distance(P)
xy=np.array([c[1:3] for c in COT],float)
# ---- cột : điểm lưới của mẫu
def canh(i,p=None,r=None,k0=.25):
  c=COT[i]; G=MM[KK[i]][0]; V=np.array(G,'f8').reshape(-1,3); x,y=p if p is not None else c[1:3]; a,b=r if r is not None else c[3:5]
  W=np.stack([x+(V[:,0]*a+V[:,2]*b)*M,HE+V[:,1]*M,-(y+(V[:,0]*b-V[:,2]*a)*M)],1).reshape(-1,3,3); W=W[W[:,:,1].max(1)>HE+k0*M]
  return np.concatenate([W[:,0],W[:,1],W[:,2]]),np.concatenate([W[:,1],W[:,2],W[:,0]])
MEM=('rao_cay','bui','cay')
def dem(A,B):
  t,_=cham(A,B); return t>=0
_mem=set(i for i,m in enumerate(meta) if m['ten'].startswith(MEM)); memF=np.array([q in _mem for q in ten])
def cham_cung(A,B):
  t,_=cham(A,B); k=t>=0; k[k]=~memF[t[k]]; return k
LOAIBO={'bang_ron','cot_song','rao_tru','rao_mui_ten','cay_cut','coc_tre','bia_da','led_lon','kiosk','bot_xanh','nha_cho','pa_no_nho','bon_hoa','cot_co','den_pha'}
moi=xy.copy(); huong=np.array([c[3:5] for c in COT],float); bo=np.zeros(len(COT),bool); xau=[]
soat=[i for i in range(len(COT)) if COT[i][0] not in LOAIBO and KK[i]]
A=[];B=[];I=[]
for i in soat: a,b=canh(i); A.append(a);B.append(b);I+= [i]*len(a)
h=cham_cung(np.concatenate(A),np.concatenate(B)); n=collections.Counter(np.array(I)[h].tolist())
DD=collections.defaultdict(list)
for i in soat:
  x,y=xy[i]; he=tren_he(x,y); j,q,d=gan_bo(x,y)
  if n.get(i,0)>0: DD[i].append('chạm nhà')
  if not he and d<400: DD[i].append('dưới lòng đường')      # d lớn : chỗ không vẽ hè
  if he and d<.28*M: DD[i].append('sát mép bó vỉa')
  if CAY.query([x,y])[0]<.45*M: DD[i].append('trùng thân cây')
T0=cKDTree(xy)
for i,j in T0.query_pairs(.45*M):
  if i in soat and j in soat: DD[j].append('trùng cột khác')
DAY_CO={a for e in DAY for a in e[:2]}
for i,j in T0.query_pairs(1.6*M):
  if COT[i][0]==COT[j][0] and COT[i][0] not in LOAIBO and COT[i][0] not in('tu_lon','tu_nho','hop_nho'):
    k=j if j not in DAY_CO else i if i not in DAY_CO else None
    if k is not None and not bo[k]: bo[k]=True; DD.pop(k,None); GHI.append([khoa(COT[k]),['hai cột giống nhau đứng cạnh nhau'],'bỏ một'])
print('bỏ cột trùng',int(bo.sum()))
print('cột, biển phải sửa',len(DD),collections.Counter(v for e in DD.values() for v in e))
kq=collections.Counter()
for i,ly in DD.items():
  x0,y0=xy[i]; r0=huong[i]; hay=None
  j,q,d=gan_bo(x0,y0); v=np.array([x0,y0])-q; v=v/(np.hypot(*v)+1e-9)
  ung=[]
  for R_ in np.arange(0,10 if 'dưới lòng đường' in ly else 4.6,.3):
    for t in np.linspace(0,2*np.pi,1 if R_==0 else max(8,int(R_*8)),endpoint=False): ung.append((R_,x0+math.cos(t)*R_*M,y0+math.sin(t)*R_*M))
  tot=1e9
  for R_,x,y in ung:
    if R_>tot: break
    if not tren_he(x,y): continue
    j,q,d=gan_bo(x,y)
    if d<.33*M or CAY.query([x,y])[0]<.6*M: continue
    dd,jj=T0.query([x,y],k=4); 
    if any(a<.7*M and b!=i and (not bo[b]) and np.hypot(*(moi[b]-[x,y]))<.7*M for a,b in zip(dd,jj)): continue
    diem=R_+(d/M-.5)*.15
    if diem>=tot: continue
    a,b=canh(i,(x,y)); 
    if cham_cung(a,b).any(): continue
    tot=diem; hay=(x,y)
  if hay: moi[i]=hay; kq['dời']+=1; GHI.append([khoa(COT[i]),ly,'dời %.1f m'%(math.hypot(hay[0]-x0,hay[1]-y0)/M)])
  else:
    # hè hẹp : chọn chỗ ít chạm nhất trên hè, trong 3 m
    best=(n.get(i,0) if 'dưới lòng đường' not in ly else 1e6,x0,y0)
    for R_,x,y in ung:
      if R_>3 or not tren_he(x,y) or gan_bo(x,y)[2]<.2*M or CAY.query([x,y])[0]<.4*M: continue
      s=cham_cung(*canh(i,(x,y))).sum()+R_*.5
      if s<best[0]: best=(s,x,y)
    moi[i]=best[1:]; xau.append((i,COT[i][:3],ly,round(float(best[0]),1),n.get(i,0))); kq['chưa hết']+=1
print(kq); 
for e in xau: print('  còn',e)
# ---- biển báo quay mặt về phía xe chạy tới (đường đi bên phải)
MOTMAT={'bien_do','bien_tai','bien_nguoc','bien_di_bo','bien_cam_coi','bien_cam_do','bien_go','bien_giao','bien_cam_re','bien_cam_oto','bien_hop_cho','bien_p_tron','bien_tre_em','bien_lung'}; xoay=0
for i,c in enumerate(COT):
  if c[0] not in MOTMAT: continue
  j,q,d=gan_bo(*moi[i]); 
  if j>=NBO or d>3.5*M or not tren_he(*moi[i]) : continue
  t=q-moi[i]; t/=np.hypot(*t)+1e-9; k=float(huong[i]@t)
  if k>-.8: huong[i]=-t; xoay+=1; GHI.append([khoa(c),['mặt biển quay sai hướng xe chạy'],'xoay lại'])
print('biển xoay lại',xoay)
# ---- dây
MAC=lambda i:MM[KK[i]][1] if KK[i] else []
def mac(i):
  x,y=moi[i];a,b=huong[i]; return [[(x+(p[0]*a+p[2]*b)*M)/M,HE/M+p[1],-(y+(p[0]*b-p[2]*a)*M)/M] for p in MAC(i)]
def nhip(i,j,k):
  a,b=mac(i),mac(j); 
  if not a or not b: return None
  l=math.hypot(a[0][0]-b[0][0],a[0][2]-b[0][2]); m=min(len(a),len(b)); D=[]
  if k=='trung': return [duong(a[q],b[q],l*.018) for q in range(m)]
  if k=='ha' and m>5: D+=[duong(a[q],b[q],l*.022*s) for q in range(4) for s in(.8,1.3)]
  c0=4 if m>5 else 0
  D+=[duong(u,v,l*s) for u in a[c0:] for v in b[c0:] for s in(.02,.045)]; return D
def xuyen(D): return [bool(z) for z in (lambda P:(lambda t,k:[t[k==q].any() for q in range(len(P))])(cham_cung(np.concatenate([p[:-1] for p in P]),np.concatenate([p[1:] for p in P])),np.concatenate([[q]*(len(p)-1) for q,p in enumerate(P)])))(D)]
la_cot=lambda i:len(MAC(i))>0; DN=[]; bo_day=0
for a,b,k in DAY:
  if not la_cot(a) or not la_cot(b): DN.append((a,b,k,'không có chỗ mắc',1)); continue
  l=np.hypot(*(moi[a]-moi[b]))/M; f=np.mean(xuyen(nhip(a,b,k))); DN.append((a,b,k,round(l),round(float(f),2)))
hong=[e for e in DN if e[4]>0]; print('nhịp dây hỏng',len(hong)); 
for e in hong: print('  ',COT[e[0]][:3],COT[e[1]][:3],e[2:])

# ---- sửa nhịp hỏng : thêm cột giữa trên hè, không được thì bỏ nhịp
TTU={'cot_vuong','cot_tron','cot_goc','cot_den','tram','cot_trung_the','cot_kem'}
KM=json.dumps({'hop':2},sort_keys=True); kv=next(k for k in MM if k.startswith('cot_vuong') and '"hop":2}' in k)
def them_cot(x,y,r):
  COT.append(['cot_vuong',round(x),round(y),round(r[0],3),round(r[1],3),{'hop':2}]); KK.append(kv); return len(COT)-1
nhip_moi=[]; nhip_bo=[]; con=[]
def thap(P): return min(p[:,1].min() for p in P)/M
def on(a,b,k):
  D=nhip(a,b,k); return D is not None and not any(xuyen(D)) and (k=='trung' or thap(D)>4.3)
def sua_nhip(a,b,k,sau=0):
  global moi,huong,bo
  if on(a,b,k): return [(a,b,k)]
  if sau>1: return None
  g=(moi[a]+moi[b])/2; l=np.hypot(*(moi[b]-moi[a])); u=(moi[b]-moi[a])/l; v=np.array([-u[1],u[0]]); ung=[]
  for e in np.arange(-14,14.1,1):
    for t in (0,-.12,.12,-.25,.25):
      p=g+v*e*M+u*t*l
      if tren_he(*p) and gan_bo(*p)[2]>.4*M and gan_bo(*p)[2]<1.6*M and CAY.query(p)[0]>.8*M and np.min(np.hypot(*(moi-p).T))>1.2*M: ung.append((abs(e)+abs(t)*8,p))
  for _,p in sorted(ung,key=lambda e:e[0])[:60]:
    j,q,d=gan_bo(*p); r=(q-p)/(np.hypot(*(q-p))+1e-9); c=them_cot(*p,r); m0,h0,b0=moi,huong,bo; moi=np.vstack([moi,[COT[c][1:3]]]);huong=np.vstack([huong,[COT[c][3:5]]]);bo=np.append(bo,False)
    if not cham_cung(*canh(c)).any():
      if sau==0 and on(a,c,k) and on(c,b,k): return [(a,c,k),(c,b,k)]
    COT.pop();KK.pop(); moi,huong,bo=m0,h0,b0
  return None
NG=len(COT); thieu=collections.defaultdict(list)
for a,b,k,*z in DN:
  ca,cb=la_cot(a),la_cot(b)
  if not ca or not cb:
    nhip_bo.append((a,b)); w,g=(a,b) if not ca else (b,a)
    if la_cot(g): thieu[(w,k)].append(g)
    continue
  if bo[a] or bo[b]: nhip_bo.append((a,b)); continue
  if on(a,b,k): continue
  r=sua_nhip(a,b,k); nhip_bo.append((a,b))
  if r: nhip_moi+=r; GHI.append([khoa(COT[a]),['dây xuyên nhà hoặc quá thấp'],'thêm cột giữa'])
  else: con.append((a,b,k)); GHI.append([khoa(COT[a]),['dây xuyên nhà'],'bỏ nhịp dây này'])
for (w,k),g in thieu.items():
  if len(g)==2:
    r=sua_nhip(g[0],g[1],k)
    if r: nhip_moi+=r; GHI.append([khoa(COT[g[0]]),['dây nối nhầm vào biển báo'],'nối thẳng hai cột'])
print('nhịp sửa',len(nhip_moi),'bỏ',len(nhip_bo),'không cứu được',[(COT[a][:3],COT[b][:3],k) for a,b,k in con],'cột thêm',len(COT)-NG)
# cột không có dây nào : nối với cột có dây gần nhất
co=lambda:{a for e in DAY for a in e[:2] if (e[0],e[1]) not in set(nhip_bo)}|{a for e in nhip_moi for a in e[:2]}
TNH=cKDTree([np.mean(e[1],0) for e in json.load(open(O+'nha.json'))]); MN=[e[0] for e in json.load(open(O+'nha.json'))]
C_=co(); le=[i for i in range(len(COT)) if COT[i][0] in('cot_vuong','cot_tron','cot_goc') and i not in C_ and not bo[i]]; noi_=0; cum=[]; PHO_LE=collections.Counter(); ph=lambda i:MN[TNH.query(moi[i])[1]]
for i in le:
  if ph(i).startswith(('THD','77 T')): continue      # Trần Hưng Đạo : dây đi ngầm
  C_=co(); Q=[j for j in range(len(COT)) if not ph(j).startswith('THD') and COT[j][0] in('cot_vuong','cot_tron','cot_goc') and j!=i and not bo[j] and 8*M<np.hypot(*(moi[j]-moi[i]))<48*M]; Q.sort(key=lambda j:np.hypot(*(moi[j]-moi[i])))
  n=0; huong0=None
  for j in Q[:6]:
    if any(set(e[:2])=={i,j} for e in nhip_moi): n+=1; huong0=(moi[j]-moi[i]); continue
    v=moi[j]-moi[i]
    if huong0 is not None and v@huong0>0: continue
    if on(i,j,'ha'): nhip_moi.append((i,j,'ha')); n+=1; noi_+=1; huong0=v
    if n>=2: break
  PHO_LE[MN[TNH.query(moi[i])[1]].split('_')[0]]+=1
  if not n: cum.append(COT[i][:3])
print('cột mồ côi',len(le),'nhịp nối thêm',noi_,'vẫn đứng riêng',len(cum),cum[:8],PHO_LE)
# ---- bề mặt mặt tiền : bắn tia từ ngoài phố vào
NHA=[e for e in json.load(open(O+'nha.json')) if e[4]]; NV=len(NHA)
def do_sau(e,S_,Z_,xa=3.2):
  a,u,r,w=e[4]; s,z=np.meshgrid(S_,Z_,indexing='ij'); s=s.ravel();z=z.ravel(); P=np.stack([a[0]+(u[0]*s+r[0]*xa)*M,HE+z*M,-(a[1]+(u[1]*s+r[1]*xa)*M)],1); D=np.tile([-r[0]*(xa+.6)*M,0,r[1]*(xa+.6)*M],(len(s),1)); return P,P+D
Z=np.arange(3.4,6.65,.1); GR=[];A=[];B=[];L=[]
for e in NHA:
  w=e[4][3]; s=np.linspace(.04,max(.05,w-.04),max(3,int(w/.22)+1)); a,b=do_sau(e,s,Z); GR.append(s); A.append(a);B.append(b);L.append(len(a))
t,d=cham(np.concatenate(A),np.concatenate(B)); d=np.where(t>=0,3.2-d/M,-.6); SAU=[]; k=0
for s,l in zip(GR,L): SAU.append(d[k:k+l].reshape(len(s),len(Z))); k+=l
# xếp dãy như xepDay
kd=cKDTree([e[4][0] for e in NHA]); sau_={}; truoc=set()
for i,e in enumerate(NHA):
  a,u,r,w=e[4]; p=np.array(a)+np.array(u)*w*M; q=[(np.hypot(*(np.array(NHA[j][4][0])-p)),j) for j in kd.query_ball_point(p,1.8*M) if j!=i and j not in truoc and np.dot(NHA[j][4][2],r)>.9]
  if q: _,j=min(q); sau_[i]=j; truoc.add(j)
import os; TAT=set(json.load(open('/home/user/kt/tat.json'))) if os.path.exists('/home/user/kt/tat.json') else set()
DAYN=[]; PHAT=json.load(open('/home/user/kt/phat.json')) if os.path.exists('/home/user/kt/phat.json') else {}
for i in range(NV):
  if i not in truoc:
    q=[];f=i
    while f is not None and f not in q: q.append(f); f=sau_.get(f)
    DAYN.append(q)
ZL=np.arange(4.1,5.95,.12); nz=len(ZL); TN=[None]*NV; kho_=0
for D in DAYN:
  cp=[]
  for i in D:
    s=GR[i];w=NHA[i][4][3];S_=SAU[i]; c=np.zeros((nz,nz))
    for x in range(nz):
      for y in range(nz):
        zz=ZL[x]+(ZL[y]-ZL[x])*s/w; lo=np.searchsorted(Z,zz-.42-.12*min(1,w/6)); hi=np.searchsorted(Z,zz+.4); c[x,y]=max(S_[a,lo[a]:hi[a]].max() for a in range(len(s)))
    cp.append(np.maximum(c+.13,.28)+PHAT.get(NHA[i][0],0))
  DP=np.abs(ZL-4.75)*.1; vet=[]
  for c in cp:
    q=DP[:,None]+c**1.5+.35*np.abs(ZL[:,None]-ZL[None])+.06*np.abs(ZL-4.75)[None]; vet.append(q.argmin(0)); DP=q.min(0)
  z=[int(DP.argmin())]
  for v in reversed(vet): z.append(int(v[z[-1]]))
  z=z[::-1]
  for n_,i in enumerate(D): TN[i]=[round(float(ZL[z[n_]]),2),round(float(ZL[z[n_+1]]),2),round(float(cp[n_][z[n_],z[n_+1]]),2)]; kho_+=TN[i][2]>1.9
print('nhà',NV,'dãy',len(DAYN),'cách tường tb',np.mean([t[2] for t in TN]).round(2),'quá xa tường',kho_)
# dây men dọc mép tường + chỗ mắc dây vào nhà
RE=[]; A=[];B=[];L=[];ZM=np.arange(4.2,11.7,.12)
for e in NHA:
  w=e[4][3]
  for s in(.07,w-.07): a,b=do_sau(e,np.array([s]),ZM); A.append(a);B.append(b)
t,d=cham(np.concatenate(A),np.concatenate(B)); d=np.where(t>=0,3.2-d/M,-.6).reshape(NV,2,len(ZM))
for i,e in enumerate(NHA):
  H=[]
  for b_ in(0,1):
    z0=TN[i][b_]; ok=(d[i,b_]<.045)&(d[i,b_]>-.12); j=np.searchsorted(ZM,z0); q=j
    while q<len(ZM) and ok[q]: q+=1
    H.append(round(float(min(ZM[q-1]-.15 if q>j else 0,e[2]/M-.7)),2) if q-j>12 else 0)
  TN[i]+=H; s=GR[i]; w=e[4][3]; S_=SAU[i]; zg=(TN[i][0]+TN[i][1])/2
  for m_,nua in enumerate(((.1,.4),(.6,.9))):
    U_=[(abs(S_[a,q])*1.5+abs(Z[q]-zg-.1)+((a*7+q*3+i)%5)*.1,s[a],Z[q],S_[a,q]+.02) for a in range(len(s)) if nua[0]*w<=s[a]<=nua[1]*w for q in range(len(Z)) if abs(Z[q]-zg)<1 and S_[a,q]>-.12 and S_[a,q]<TN[i][2]-.06]
    for v,s1,z1,o1 in sorted(U_)[::3][:14]: RE.append((i,m_,s1,z1,o1))
A=[];B=[]
for i,m_,s1,z1,o1 in RE:
  a,u,r,w=NHA[i][4]; zb=TN[i][0]+(TN[i][1]-TN[i][0])*s1/w; V=lambda s,o,z:[(a[0]+(u[0]*s+r[0]*o)*M)/M,HE/M+z,-(a[1]+(u[1]*s+r[1]*o)*M)/M]
  for ds_ in(-.02,.02): P=duong(V(s1+ds_,TN[i][2],zb),V(s1+ds_,o1,z1),.02); A.append(P[[0,2]]);B.append(P[[2,-1]])
h=cham_cung(np.concatenate(A),np.concatenate(B)).reshape(len(RE),-1).any(1); xr=set()
for g_,(i,m_,s1,z1,o1) in enumerate(RE):
  if not h[g_] and (i,m_) not in xr: xr.add((i,m_)); TN[i]+=[round(float(v),2) for v in(s1,z1,o1)]
print('dây rẽ vào nhà',len(xr),'/',NV*2)
S['tn']={f"{math.floor(e[4][0][0]+.5)},{math.floor(e[4][0][1]+.5)}":(TN[i] if TN[i][2]<=1.95 and e[0] not in TAT else 0) for i,e in enumerate(NHA)}
# ---- dây từ cột vào nhà
C_=co(); TR=[i for i in range(len(COT)) if i in C_ and not bo[i] and COT[i][0] in('cot_vuong','cot_tron','cot_goc') ]; TC=cKDTree(moi[TR]); so=collections.Counter(); UN=[]
for i,e in enumerate(NHA):
  a,u,r,w=e[4]
  for j in range(5,len(TN[i])-2,3):
    s,z,o=TN[i][j:j+3]; X_=np.array(a)+(np.array(u)*s+np.array(r)*o)*M
    for dd,k in zip(*TC.query(X_,k=min(3,len(TR)))):
      k=TR[k]; v=moi[k]-X_
      if dd<16*M and v@np.array(r)>.35*dd: UN.append((dd,k,i,z,X_,j))
UN.sort(key=lambda e:e[0]); xongN=set(); A=[];B=[];W=[];KU=[]
for dd,k,i,z,X_,j in UN:
  mk=mac(k)
  for q in(len(mk)-1,len(mk)-3,4 if len(mk)>5 else 0):
    vg=.12+dd/M*.012; P=duong(mk[q],[X_[0]/M,HE/M+z,-X_[1]/M],vg); A.append(P[:-1]);B.append(P[1:]);W+= [len(KU)]*(len(P)-1);KU.append((k,i,z,X_,q,vg))
h=set(np.array(W)[cham_cung(np.concatenate(A),np.concatenate(B))].tolist()); ben=collections.Counter()
for n_,(k,i,z,X_,q,vg) in enumerate(KU):
  if n_ in h or i in xongN or so[k]>=4: continue
  xongN.add(i); so[k]+=1; S['nha'].append([k,round(float(X_[0]),1),round(float(X_[1]),1),z,q,round(vg,2)])
print('dây vào nhà',len(S['nha']),'từ',len(so),'cột')
# ---- đèn gắn cột bê tông ở chỗ chưa có cột đèn riêng
DENR=[moi[i] for i in range(NG) if COT[i][0].startswith('den_') and 'tin' not in COT[i][0] or COT[i][0]=='cot_den']; DS=list(DENR); gan=[]
CT=[i for i in range(len(COT)) if not bo[i] and COT[i][0] in('cot_vuong','cot_tron','cot_goc')]
CT.sort(key=lambda i:-min(np.hypot(*(np.array(DENR)-moi[i]).T)))
for i in CT:
  if min(np.hypot(*(np.array(DS)-moi[i]).T))>19*M: gan.append(i); DS.append(moi[i])
# chỗ vẫn tối : thêm cột đèn mạ kẽm trên hè trước nhà
ndt=0; kd_='den_kem'; KD_=next(k for k in MM if k.startswith('den_kem'))
for e in sorted((e for e in NHA),key=lambda e:e[4][0]):
  a,u,r,w=e[4]; g=np.array(a)+np.array(u)*w*M/2
  if min(np.hypot(*(np.array(DS)-g).T))<25*M: continue
  hay=None
  for t in(0,2,-2,4,-4,6,-6):
    for o in np.arange(1.,5,.3):
      p=g+(np.array(u)*t+np.array(r)*o)*M
      if hay is None and tren_he(*p) and .4*M<gan_bo(*p)[2]<.9*M and CAY.query(p)[0]>1.2*M and np.min(np.hypot(*(moi-p).T))>1.5*M:
        COT.append([kd_,round(p[0]),round(p[1]),round(r[0],3),round(r[1],3)]);KK.append(KD_)
        if cham_cung(*canh(len(COT)-1)).any(): COT.pop();KK.pop()
        else: hay=p; moi=np.vstack([moi,[COT[-1][1:3]]]);huong=np.vstack([huong,[COT[-1][3:5]]]);bo=np.append(bo,False)
  if hay is not None: DS.append(hay); ndt+=1
print('cột đèn thêm',ndt)
tr=cKDTree(DS); xaN=[(tr.query(np.array(e[4][0])+np.array(e[4][1])*e[4][3]*M/2)[0]/M,e[0]) for e in NHA]; print('gắn đèn vào',len(gan),'cột ; nhà cách đèn quá 25 m :',sum(v>25 for v,_ in xaN),collections.Counter(m.split('_')[0] for v,m in xaN if v>25))
# ---- cờ trước nhà
R_=lambda i,j:((i*2654435761+j*40503)%4294967296*2246822519%4294967296)/4294967296
CA,VA=1.55,(.84,.56); q2=math.sqrt(.5); TP_=cKDTree(moi); nco=0; tren=len(NHA)
A=[];B=[];W=[];KU=[]
def co_canh(a,u,r,s,z,o,b):
  V=lambda oo,hh,ss:[a[0]+(u[0]*s+r[0]*(o+oo)-r[1]*ss)*M,HE+(z+hh)*M,-(a[1]+(u[1]*s+r[1]*(o+oo)+r[0]*ss)*M)]
  P=[V(t*q2,t*q2,0) for t in(.03,.8,CA)]; L_=[(P[0],P[1]),(P[1],P[2])]
  for v in(0,.5,1):
    t=CA-.03-v*VA[1]; E=[V(t*q2+x*VA[0]*.16,t*q2-x*VA[0]*.62-x*x*.06,b*x*VA[0]*.72) for x in(0,.5,1)]; L_+=[(E[0],E[1]),(E[1],E[2])]
  E=[[V((CA-.03-v*VA[1])*q2+x*VA[0]*.16,(CA-.03-v*VA[1])*q2-x*VA[0]*.62,b*x*VA[0]*.72) for v in(0,1)] for x in(.5,1)]; return L_+[tuple(e) for e in E]
for i,e in enumerate(NHA):
  if R_(i+1,int(abs(e[4][0][0])))>.3 or e[4][3]<2.2: continue
  a,u,r,w=e[4]; s_=GR[i]; S_=SAU[i]; n0=len(KU); zb=min(TN[i][:2])
  for z in(3.5,3.7,3.9,3.4,4.1,5.7,6.0):
    if z<4.6 and z+1.1>zb-.35 and False: continue
    for ben_ in((.12,1),(w-.12,-1),(.3,1),(w-.3,-1)):
      s,b=ben_; k=int(np.argmin(abs(s_-s))); zi=int(np.argmin(abs(Z-z))); o=S_[k,zi]
      if -.06<o<.6: KU.append((i,s,z,float(o),b)); L_=co_canh(a,u,r,s,z,o,b); A+=[p for p,_ in L_];B+=[p for _,p in L_];W+=[len(KU)-1]*len(L_)
h=set(np.array(W)[cham_cung(np.array(A),np.array(B))].tolist()); xg=set()
Q_=[np.array(P) for k,x,y,z,q,vg in S['nha'] for P in [duong(mac(k)[q],[x/M,HE/M+z,-y/M],vg)]]
_bo=set(nhip_bo)
for a,b,k in [e for e in DAY if (e[0],e[1]) not in _bo]+nhip_moi: Q_+=nhip(a,b,k) or []
Q_=[np.concatenate([p[:-1]+(p[1:]-p[:-1])*f for f in np.arange(0,1,.1)]) for p in Q_]
TD_=cKDTree(np.concatenate(Q_)); PC=np.array(A).reshape(-1,3); WC=np.array(W); gd=TD_.query(np.concatenate([PC,np.array(B)]))[0]/M
GD=np.full(len(KU),9.); np.minimum.at(GD,np.concatenate([WC,WC]),gd)
for n_,(i,s,z,o,b) in enumerate(KU):
  if n_ in h or i in xg or GD[n_]<.28: continue
  a,u,r,w=NHA[i][4]; X_=np.array(a)+(np.array(u)*s+np.array(r)*o)*M; T_=X_+np.array(r)*1.1*M
  if CAY.query(T_)[0]<1.4*M or TP_.query(T_)[0]<1.*M: continue
  # tránh bó dây dọc nhà : lá cờ phải nằm hẳn dưới hoặc trên bó dây
  zt=TN[i][0]+(TN[i][1]-TN[i][0])*s/w; od=TN[i][2]; zc=z+(od-o) if od-o<1.2 else z+1.1
  if S['tn'][f"{math.floor(a[0]+.5)},{math.floor(a[1]+.5)}"] and -1.05<z-zt+.0<.35 and od-o<1.25 and (abs(zc-zt)<.6 or z+1.1-zt<.5 and z+1.1>zt-.1) : continue
  xg.add(i); S['co'].append([round(float(X_[0]),1),round(float(X_[1]),1),z,round(r[0],3),round(r[1],3),b])
print('cờ',len(S['co']),'nhà muốn treo',len({q[0] for q in KU}))
# ---- băng rôn : hai đầu dây buộc đúng vào thân cây hoặc cột đèn gần nhất
CX=np.array([[c[0],c[1]] for c in VIA['that']],float); BR={}
CD_=np.array([moi[i] for i in range(len(COT)) if not bo[i] and (COT[i][0].startswith('den_') or COT[i][0] in TTU)])
for i in range(NG):
  c=COT[i]
  if c[0]!='bang_ron': continue
  p=xy[i]; u=np.array(c[3:5]); q=p+u*c[5]['dai']*M; E=[]
  for e in(p,q):
    a,b=CX[np.hypot(*(CX-e).T).argmin()],CD_[np.hypot(*(CD_-e).T).argmin()]; da,db=np.hypot(*(a-e)),np.hypot(*(b-e)); E.append(a if da<=db and da<2*M else b if db<2*M else e)
  v=E[1]-E[0]; L=np.hypot(*v); moi[i]=E[0]; huong[i]=v/L; BR[i]={'dai':round(float(L/M),2)}; GHI.append([khoa(c),['băng rôn buộc vào không khí'],'buộc lại vào cây, cột hai bên']); print('băng rôn',c[:3],'→',E[0],E[1],BR[i])
# ---- ghi
ten_=lambda i:khoa(COT[i]) if i<NG else 'm%d'%(i-NG)
for i in range(NG):
  q={}
  if bo[i]: q['bo']=1
  if np.hypot(*(moi[i]-xy[i]))>1: q['p']=[round(float(v)) for v in moi[i]]
  if abs(huong[i]-np.array(COT[i][3:5])).max()>.01: q['r']=[round(float(v),3) for v in huong[i]]
  if i in gan: q['den']=1
  if i in BR: q['o']=BR[i]
  if q: S['cot'][khoa(COT[i])]=q
for i in range(NG,len(COT)): S['them'].append([ten_(i),*COT[i][:5],dict(COT[i][5] if len(COT[i])>5 else {},**({'den':1} if i in gan else {}))])
S['day_bo']=[[ten_(a),ten_(b)] for a,b in nhip_bo]; S['day']=[[ten_(a),ten_(b),k] for a,b,k in nhip_moi]; S['nha']=[[ten_(e[0]),*e[1:]] for e in S['nha']]
json.dump(S,open(REPO+'v37/tp/cot_sua.json','w'),ensure_ascii=False,separators=(',',':')); json.dump(dict(ghi=GHI,moi=[[COT[i][0],*map(float,moi[i])] for i in range(len(COT))]),open('/home/user/kt/ghi.json','w'),ensure_ascii=False)
import os; print({k:len(v) for k,v in S.items()},os.path.getsize(REPO+'v37/tp/cot_sua.json')//1024,'KB')
