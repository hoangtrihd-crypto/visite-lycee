import json
exec(open('soi_nha.py').read().split("print(collections.Counter(meta")[0])
S=json.load(open('/home/user/visite-lycee/v37/tp/cot_sua.json'));import math
A=a[k];B=b[k];P=A+(B-A)*(d[k]/np.linalg.norm(B-A,axis=1))[:,None]
n=0;H=collections.Counter()
for q,_ in c.most_common(134):
  aa,u,r,w=N[q][4]; tn=S['tn'].get(f"{math.floor(aa[0]+.5)},{math.floor(aa[1]+.5)}"); X=P[np.array(i)==q]; v=np.stack([X[:,0]-aa[0],-X[:,2]-aa[1]],1)/M; s=v@np.array(u);o=v@np.array(r);z=X[:,1]/M-28/M
  zt=tn[0]+(tn[1]-tn[0])*s/w if tn else z*0
  loai='bien' if (np.minimum(s,w-s)<.35).mean()>.6 else 'giua'; loai+= ' duoi' if tn and (z-zt).mean()<-.6 else ' tren' if tn and (z-zt).mean()>.6 else ' bo'; H[loai]+=1
  if n<16: print(N[q][0],round(w,1),tn and tn[:5],'s',np.percentile(s,[0,50,100]).round(2),'z',np.percentile(z,[0,50,100]).round(2),'o',np.percentile(o,[0,50,100]).round(2),len(X),loai)
  n+=1
print(H)
