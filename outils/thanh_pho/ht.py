import json,glob,os,numpy as np,rasterio,time
from rasterio.windows import Window
from pyproj import Transformer
os.environ['CURL_CA_BUNDLE']=os.path.expanduser('~/.ccr/ca-bundle.crt')
T=Transformer.from_crs(4326,32648,always_xy=True)
Z=json.load(open('/home/user/hd/data/zone.json')); P=[T.transform(*p) for p in Z]
x0,x1=min(p[0] for p in P)-100,max(p[0] for p in P)+100; y0,y1=min(p[1] for p in P)-100,max(p[1] for p in P)+100
x0=int(x0)//2*2; y1=int(y1)//2*2; R=1.0
w,h=int(x1-x0),int(y1-y0); out=np.zeros((3,h,w),np.float32); print(x0,y1,w,h)
for f in glob.glob('/home/user/hd/data/man_*.json'):
  m=json.load(open(f))
  for ts in m['tilesets']:
    for s in ts['sources']:
      a=s['affineTransform']; X,Y=a['translateX'],a['translateY']; r=a['scaleX']; W,H=s['dimensions']['width']*r,s['dimensions']['height']*r
      ax,bx=max(X,x0),min(X+W,x0+w); ay,by=max(Y-H,y1-h),min(Y,y1)
      if ax>=bx or ay>=by: continue
      u='/vsicurl/'+m['uriPrefix'].replace('gs://','https://storage.googleapis.com/')+s['uris'][0]
      t=time.time()
      with rasterio.open(u) as d:
        if t: print(u[-60:],d.count,d.dtypes,d.descriptions,d.res,d.block_shapes[0],d.overviews(1),d.nodata)
        k=d.res[0]
        A=d.read(window=Window((ax-X)/k,(Y-by)/k,(bx-ax)/k,(by-ay)/k),out_shape=(d.count,int(by-ay),int(bx-ax)))
      A=np.nan_to_num(A.astype(np.float32))
      s_=out[:,int(y1-by):int(y1-ay),int(ax-x0):int(bx-x0)]; np.maximum(s_,A[:3],out=s_); print(time.time()-t,flush=True)
np.savez_compressed('/home/user/hd/data/ht.npz',a=out,x0=x0,y1=y1)
for i in range(3): print(np.percentile(out[i],[50,90,99,100]))
