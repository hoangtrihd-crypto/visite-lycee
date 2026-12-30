# Tìm tán cây trên ảnh vệ tinh đã nắn (5 đơn vị một điểm ảnh, gốc x 300, y 22000) → cay.json : [x, y, bề rộng tán m]
# python3 cay_ve_tinh.py <ảnh> <kq.pkl của so_do.py> <cay.json>
import sys,json,pickle,cv2,numpy as np,random
I=cv2.imread(sys.argv[1]); I=cv2.resize(I,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); K=pickle.load(open(sys.argv[2],'rb'))
g=cv2.GaussianBlur(I,(0,0),1.2).astype(np.float32); L=g.mean(2); b,gr,r=g[...,0],g[...,1],g[...,2]
sd=np.sqrt(np.maximum(0,cv2.blur(L*L,(15,15))-cv2.blur(L,(15,15))**2)); xanh=(gr>r*1.06)&(L<105); m=((xanh&(sd>5.5))|((L<48)&(b>r)))
q=lambda c:np.array([[(x-300)/10,(22000-y)/10] for x,y in c]).round().astype(np.int32); Z=np.zeros(L.shape,np.uint8)
for p in getattr(K['V'],'geoms',[K['V']]): cv2.fillPoly(Z,[q(p.exterior.coords)]+[q(h.coords) for h in p.interiors],1)
m=(m&(Z>0)).astype(np.uint8); m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); cv2.imwrite('/tmp/bd/mat.jpg',m*255)
# chỗ sáng nhất cục bộ của ảnh mờ = đỉnh tán ; cách nhau ít nhất theo cỡ tán
S=cv2.GaussianBlur(L,(0,0),9)+cv2.distanceTransform(m,cv2.DIST_L2,5).clip(0,25)*1.2; ys,xs=np.nonzero(m); o=np.argsort(-S[ys,xs]); R=random.Random(5); cay=[]; O={}
co=[5.6,6.6,7.4,8.4,9.6,11]
for i in o:
  x,y=xs[i],ys[i]; k=(x//40,y//40); t=co[(int(x)*7+int(y)*13)//29%6]; ok=True
  for a in(-1,0,1):
    for c in(-1,0,1):
      for u,v,w in O.get((k[0]+a,k[1]+c),[]):
        if (u-x)**2+(v-y)**2<((t+w)/2*.76*3.94)**2: ok=False; break
      if not ok: break
    if not ok: break
  if ok: O.setdefault(k,[]).append((x,y,t)); cay.append([int(300+x*10+R.random()*10),int(22000-y*10-R.random()*10),t])
json.dump(cay,open(sys.argv[3],'w'),separators=(',',':')); print(len(cay),'cây')
