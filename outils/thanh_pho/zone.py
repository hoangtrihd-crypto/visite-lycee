from PIL import Image; import numpy as np, math, json
from scipy import ndimage as nd
import shapely
im=np.asarray(Image.open('/mnt/user-data/uploads/cc54d882-1798135540287.jpeg').convert('RGB')).astype(int)
r,g,b=im[...,0],im[...,1],im[...,2]
m=(r>190)&(g<95)&(b>180); m=nd.binary_dilation(m,iterations=5)
lab,n=nd.label(~m); L=lab[1300,1000//1]; reg=lab==lab[1500,700]
print(reg.sum(), np.argwhere(reg).min(0),np.argwhere(reg).max(0), im.shape)
reg=nd.binary_dilation(reg,iterations=8)
cy,cx=nd.center_of_mass(reg); pts=[]
for a in np.linspace(0,2*np.pi,240,endpoint=False):
  t=np.arange(0,1400); x=(cx+t*np.cos(a)).astype(int).clip(0,1439); y=(cy+t*np.sin(a)).astype(int).clip(0,2830)
  k=np.nonzero(reg[y,x])[0].max(); pts.append((x[k]/1.416,y[k]/1.416))
W,N,K=106.265,20.985,1600/.12
mer=lambda la: math.degrees(math.log(math.tan(math.pi/4+math.radians(la)/2)))
inv=lambda m: math.degrees(2*math.atan(math.exp(math.radians(m)))-math.pi/2)
ll=[(W+(x*1.24+113.8)/K, inv(mer(N)-(y*1.24-585.6)/K)) for x,y in pts]
json.dump(ll,open('/home/user/hd/data/zone.json','w')); print(shapely.Polygon(ll).bounds)
