"""Chọn những gì v6 dựng thêm ở phía tây (Canh Nông → Quang Trung → Nguyễn Văn Tố) để lùi về đúng chỗ thật.
python3 -I doi.py <repo> <v37/tp/>  → doi.json : tam giác (từng đoạn theo nhóm) và khối va chạm phải lùi, phép quay + dời"""
import json,base64,sys,numpy as np,math,collections
REPO,O=sys.argv[1:3]
def load(v):
  R=f'{REPO}/{v}/'; return json.load(open(R+'map.json')),base64.b64decode(open(R+'map.txt').read())
A,a=load('v5'); B,b=load('v14')
def key(r): return tuple(np.round(r).astype(int))
old=set()
for g in A['groups']:
  p=np.frombuffer(a,np.float32,g['count']*3,g['offset']).reshape(-1,9)
  for r in p[p[:,0]<-2300]: old.add(key(r))
LC=np.array(B['lodc']); runs={}; st=collections.Counter(); giu=collections.Counter(); H=[]
def vung(x,y): return x<-3526 or (y>1980 and x<-2875) or (y<1684 and y>1000 and x<-3140)
for gi,g in enumerate(B['groups']):
  p=np.frombuffer(b,np.float32,g['count']*3,g['offset']).reshape(-1,9); q=np.nonzero(p[:,[0,3,6]].min(1)<-2870)[0]
  if not len(q): continue
  if g.get('lod'): inst=np.repeat([r[0] for r in g['runs']],[r[1] for r in g['runs']])
  if not g.get('model') and (g['tex'].startswith('R7_GRASS')): continue
  s=[]
  for t in q:
    r=p[t]
    if g.get('lod'): c=LC[inst[t]]; ok=vung(c[0],-c[2])
    elif g.get('model'): ok=vung(r[0::3].mean(),-r[2::3].mean()) and key(r) not in old
    else: ok=key(r) not in old and max(r[0::3])<-2870
    (st if ok else giu)[(g['tex'],bool(g.get('model')))]+=1
    if ok: s.append(int(t)); H.append((bool(g.get('model')),r))
  if s:
    R=[];d=s[0];c=d
    for t in s[1:]+[None]:
      if t!=(c+1): R+=[d,c-d+1]; d=t
      c=t
    runs[gi]=R
C=B['collision']; I=np.frombuffer(b,np.float32,C['count']*7,C['offset']).reshape(-1,7)[:,:6]
D=A['collision']; oc={key(r) for r in np.frombuffer(a,np.float32,D['count']*7,D['offset']).reshape(-1,7)[:,:6]}
bao=lambda r:r[3]-r[0]>5000 and (r[5]-r[2]<100 or r[5]>1000) and not(r[2]==0 and r[5]<40) or r[0]<-14500   # sàn, trần, tường trời của map : không dời
kh=[i for i,r in enumerate(I) if r[3]<-2870 and r[0]>-5e4 and key(r) not in oc and not bao(r)]
bo=[i for i,r in enumerate(I) if r[0]<-3000 and key(r) not in oc and bao(r)]
print('khối',len(kh),'bao',[I[i].round().tolist() for i in bo]); print('max x khối',sorted((I[i].round().tolist() for i in kh),key=lambda r:-r[3])[:3])
LO=sorted({int(k) for gi in runs if B['groups'][gi].get('lod') for k in np.repeat([r[0] for r in B['groups'][gi]['runs']],[r[1] for r in B['groups'][gi]['runs']])[np.concatenate([np.arange(x,x+n) for x,n in zip(runs[gi][::2],runs[gi][1::2])])]})
json.dump(dict(goc=[-6246,1836],toi=[-8993,2511],quay=-4,tam=runs,khoi=kh,lod=LO),open(O+'/doi.json','w'),separators=(',',':'))
import os; print('KB',os.path.getsize(O+'/doi.json')/1e3,'tam giác',sum(st.values()),'lod',len(LO))
print('dời, không phải R*:',[x for x in st.most_common() if not x[0][0].lstrip('{').startswith('R')][:40]); print('giữ lại',giu.most_common(25))
