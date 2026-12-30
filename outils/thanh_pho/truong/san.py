from truong_xem import *
_P=[];_T=[]
for g in B['groups']:
    if g.get('model') or g['tex'].startswith('OPT_DONGG'): continue
    p=pos(g).reshape(-1,3,3); m=(p[:,:,1].max(1)<60)&(p[:,:,1].min(1)>10)&(p[:,:,0].max(1)>-3600)&(p[:,:,0].min(1)<2400)
    if m.any(): _P.append(p[m]);_T+= [g['tex']]*int(m.sum())
_P=np.concatenate(_P);_T=np.array(_T)
A=_P[:,0][:,[0,2]];U=_P[:,1][:,[0,2]]-A;V=_P[:,2][:,[0,2]]-A;D=U[:,0]*V[:,1]-U[:,1]*V[:,0]
ok=np.abs(D)>1e-3;_P=_P[ok];_T=_T[ok];A=A[ok];U=U[ok];V=V[ok];D=D[ok]
def san(x,y,mx=46):
    q=np.array([x,-y])-A; s=(q[:,0]*V[:,1]-q[:,1]*V[:,0])/D; t=(U[:,0]*q[:,1]-U[:,1]*q[:,0])/D
    m=(s>=0)&(t>=0)&(s+t<=1); z=_P[:,0,1]+s*(_P[:,1,1]-_P[:,0,1])+t*(_P[:,2,1]-_P[:,0,1]); z=np.where(m&(z<mx),z,-1e9); i=z.argmax(); return (round(float(z[i])),_T[i]) if z[i]>-1e8 else (None,'')
