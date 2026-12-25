# vách chung giữa các nhà, đo bằng giao hội từ nhiều điểm chụp Street View (chỉ góc nhìn, không giữ ảnh)
import numpy as np,math,json
from scipy.optimize import least_squares
P=dict(eD=(20.9409165,106.3348898),JH=(20.9410007,106.3348985),lJ=(20.9410918,106.3349065),YV=(20.9411848,106.3349166),eI=(20.941277,106.3349269),O3=(20.9413687,106.3349306),yr=(20.9414592,106.3349314),hQ=(20.9415276,106.3349384))
O=[ # pano, heading, pitch, {vách : (x,y)} ; vách k = phía bắc của nhà số k
('eD',60,12,{84:(645,600),86:(460,500)}),
('JH',125,15,{84:(800,600),86:(588,550),88:(205,500)}),('JH',88,12,{90:(238,550),88:(545,550),86:(900,550)}),('JH',50,15,{92:(455,520),90:(575,500),88:(845,600)}),
('lJ',88,15,{96:(122,500),94:(402,500),92:(697,500),90:(1110,500)}),
('YV',120,15,{98:(310,500),96:(682,550),94:(848,500),92:(965,500),90:(1080,510)}),('YV',70,15,{104:(208,480),102:(312,500),100:(452,500),98:(690,500)}),
('eI',120,15,{102:(553,500),100:(795,500),98:(930,500),96:(1040,510)}),('eI',65,15,{110:(228,500),108:(302,500),106:(408,500),104:(605,550),102:(1030,500)}),
('O3',120,15,{108:(405,500),106:(690,500),104:(860,500),102:(958,480),100:(1035,470)}),('O3',65,12,{110:(540,480),108:(815,480)}),
('yr',110,12,{112:(582,450),110:(830,460),108:(980,470),106:(1110,480)}),('yr',60,12,{112:(1000,500),114:(628,520)}),('hQ',140,12,{114:(530,480),112:(765,480)})]
la0,lo0=20.9412,106.33491;kx=math.cos(math.radians(la0))*111320*1.0;ky=110700
Q={k:((lo-lo0)*kx,(la-la0)*ky) for k,(la,lo) in P.items()}; ks=list(Q)
c=np.array([Q[k] for k in ks]); v=np.polyfit(c[:,1],c[:,0],1); th=math.atan(v[0]); D=np.array([math.sin(th),math.cos(th)]);R=np.array([math.cos(th),-math.sin(th)]) # D dọc phố lên bắc
S={k:np.dot(q,D) for k,q in Q.items()};L={k:np.dot(q,R)-v[1] for k,q in Q.items()}
print('phố hướng',math.degrees(th));ws=[84]+list(range(86,116,2));iw={w:i for i,w in enumerate(ws)}
def az(h,p,x,y,f):
  X,Y=x-600,380-y;p=math.radians(p);F=f*math.cos(p)-Y*math.sin(p);return math.radians(h)+math.atan2(X,F)
n=len(ws);m=len(ks)
def res(z,ra=0):
  w=z[:n];ds=z[n:n+m];dl=z[n+m:n+2*m];dh=z[n+2*m:n+3*m];f=z[-3]*100;a,b=z[-2:];r=[];ten=[]
  for k,h,p,o in O:
    i=ks.index(k)
    for t,(x,y) in o.items():
      s=w[iw[t]];d=a+b*s/50-(L[k]+dl[i]);g=az(h,p,x,y,f)-th+dh[i];r.append((math.atan2(d,s-S[k]-ds[i])-g)*40);ten.append((k,t))
  if ra:return r,ten
  return np.r_[r,ds/.5,dl/.4,dh*57/1.5,(z[-3]-3.8)/2,(a-5)/1.5,b/1]
z0=np.r_[np.linspace(-34,40,n),np.zeros(3*m),3.8,5,0]
s=least_squares(res,z0,loss='soft_l1');z=s.x;print('f',z[-3]*100,'cách',z[-2:],'ds',z[n:n+m].round(2),'dh',(z[n+2*m:n+3*m]*57).round(1))
for t,r in zip(res(z,1)[1],res(z,1)[0]):
  if abs(r)>.8:print('lệch',t,round(r,2))
w=z[:n];
for i in range(1,n):print(ws[i],round(w[i-1],2),round(w[i],2),'rộng',round(w[i]-w[i-1],2))
g=[(lo0,la0)];lat=[la0+(w_*D[1]+0)/ky for w_ in w];json.dump(dict(ws=ws,s=w.tolist(),lat=lat),open('sv_tuong.json','w'))
