import json,sys,math,numpy as np
sys.path.insert(0,'/home/user/hd/vt');import mai_lan1 as M,nha
T=json.load(open('sv_pho.json'))['tuong'];S=lambda v:.00155*110700-(v-380)*.13943+1.25
KQ={};ra={}
for b,L,N in (('W',M.W,nha.W),('E',M.E,nha.E)):
    w={'w9K':0};w=[(t,s) for t,s,x in T[b] if t!='w9K']; ph={t:(s,w[i+1][1]) for i,(t,s) in enumerate(w[:-1])}
    H=[(k,n,t,c,tm,*ph[k]) for k,n,t,c,tm in N]; R=[(S(r[0]),S(r[1]),r) for r in L]
    if b=='E': R=[r for r in R if not 88<(r[0]+r[1])/2<158]
    chinh=lambda h:max(range(len(R)),key=lambda i:min(h[5],R[i][0])-max(h[6],R[i][1])); m={}
    for h in H:
        i=chinh(h); 
        if min(h[5],R[i][0])-max(h[6],R[i][1])>.3*(h[5]-h[6]): m.setdefault(i,[]).append(h)
    mot=[(h[0],R[i][2],h[0]) for i,h in m.items() if len(h)==1]; sai=[(R[i][0]-R[i][1])-(h[0][5]-h[0][6]) for i,h in m.items() if len(h)==1]
    print(b,'nhà thật',len(H),'mái vệ tinh',len(R),'khớp 1-1',len(mot),'gộp',{i+1:[x[1] if x[1]!='?' else x[0] for x in h] for i,h in m.items() if len(h)>1},'mái thừa',len(R)-len(m),'không thấy',[h[0] for h in H if not any(h in v for v in m.values())])
    print(' sai bề ngang : giữa',round(np.median(np.abs(sai)),2),'tb',round(np.mean(sai),2),'≤0.7m',np.mean(np.abs(sai)<.7).round(2))
    ra[b]=[(h[2],r[2]*.13943) for h,r,_ in mot if r[5]]; KQ[b]=[(h,max(R,key=lambda r:min(h[5],r[0])-max(h[6],r[1]))[2]) for h in H]
    ds=[(h[5]-h[6]) for h in H]; print(' ngang trung vị',np.median(ds).round(2))
A=[(t,1,0,u) for t,u in ra['E']]+[(t,0,1,u) for t,u in ra['W']];A=np.array(A);c,_,_,_=np.linalg.lstsq(A[:,:3],A[:,3],rcond=None);print('mái lệch đông mỗi tầng',c[0].round(2),'m ; gốc',c[1:].round(2),'dư',(A[:,3]-A[:,:3]@c).std().round(2))
for t in range(1,6): print(t,'tầng : E',np.round([u for q,u in ra['E'] if q==t],1),'W',np.round([u for q,u in ra['W'] if q==t],1))
if __name__=='__main__': json.dump({b:[[list(h),[abs(r[3]-r[2])*.13943,r[4]]] for h,r in v] for b,v in KQ.items()},open('ghep_nha.json','w'))
