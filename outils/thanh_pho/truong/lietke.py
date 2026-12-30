from truong_xem import *
import json
from scipy.sparse.csgraph import connected_components
from scipy.sparse import coo_matrix
g=[g for g in B['groups'] if g['tex']=='OPT_DONGGACH'];p=np.concatenate([pos(q) for q in g]).reshape(-1,3,3)
def ngoai(x,y): return y>1560 or x<-2060 or x>1090
c=p.mean(1);m=np.array([ngoai(a,-z) for a,_,z in c]);print(m.sum(),len(m))
q=p[m];w=np.stack([q[:,:,0].min(1),-q[:,:,2].max(1),q[:,:,1].min(1),q[:,:,0].max(1),-q[:,:,2].min(1),q[:,:,1].max(1)],1)
bo=[]
for b in I:
    if b[3]-b[0]>330 or b[4]-b[1]>330 or b[5]-b[2]>200: continue
    # moi mat gach nam tron trong khoi, khoi vua khit
    k=(w[:,0]>=b[0]-3)&(w[:,3]<=b[3]+3)&(w[:,1]>=b[1]-3)&(w[:,4]<=b[4]+3)&(w[:,2]>=b[2]-10)&(w[:,5]<=b[5]+3)
    if k.sum()>=3 and abs(w[k,0].min()-b[0])<4 and abs(w[k,3].max()-b[3])<4 and abs(w[k,4].max()-b[4])<4: bo.append([round(float(v),1) for v in b])
print(len(bo));print(bo)
cay=[0,36,43,52,53,54,55,56,57,58,59,60,61,62,6,9,13,5,29,45]
for i in cay:
    x,y=LC[i][0],-LC[i][2]
    print(i,round(x),round(y),[[round(float(v)) for v in b] for b in I if abs((b[0]+b[3])/2-x)<45 and abs((b[1]+b[4])/2-y)<45 and b[3]-b[0]<90 and b[4]-b[1]<90 and b[5]>60 and b[2]<60])
json.dump(bo,open('gach.json','w'))
