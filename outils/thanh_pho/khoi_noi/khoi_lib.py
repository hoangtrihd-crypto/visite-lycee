# thư viện cắt mặt tiền ChatGPT thành mảng nổi (THEM.khoi trong v37/nha/nha.js) ; mỗi nhà một tệp riêng gọi vào đây
import re,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as N
K='outils/thanh_pho/tu_lieu_cg/'
class Nha:
    def __init__(s,ma,I,x0,x1,y_nen,rong,V=1.): s.ma,s.I,s.x0,s.y0,s.P,s.V=ma,I,x0,y_nen,(x1-x0)/rong,V; s.rong=rong; s.W={}; s.D=[]
    def S(s,x): return round((x-s.x0)/s.P,3)
    def Z(s,y): return round((s.y0-y)/s.P*s.V,3)
    def tep(s,n,J,x,y): J.save(K+f'{s.ma}_{n}.webp',quality=92,method=4,exact=True); s.W[f'{s.ma}_{n}']=(round(x/s.P,2),round(y/s.P*s.V,2)); return f'cg_{s.ma}_{n}'
    def hop(s,n,x0,y0,x1,y1,o,m,J=None,anh=1,**q):   # hộp chữ nhật, mặt trước cắt từ ảnh
        e={'s':[s.S(x0),s.S(x1)],'z':[s.Z(y1),s.Z(y0)],'o':o,'m':m,**q}
        if anh: e['a']=s.tep(n,J or s.I.crop((x0,y0,x1,y1)),x1-x0,y1-y0)
        s.D.append(e); return e
    def dg(s,n,V,o,m,lo=(),J=None,**q):   # đa giác (điểm ảnh, theo chiều nào cũng được), lo = các ô khoét
        chieu=lambda L:L if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(L,L[1:]+L[:1]))<0 else L[::-1]   # y ảnh hướng xuống : diện tích âm = ngược kim đồng hồ
        V=chieu(list(V)); lo=[chieu(list(l)) for l in lo]; X=[p[0] for p in V];Y=[p[1] for p in V];x0,x1,y0,y1=min(X),max(X),min(Y),max(Y)
        J=(J or s.I).crop((x0,y0,x1,y1)).convert('RGBA'); M=Image.new('L',(J.width*3,J.height*3)); d=ImageDraw.Draw(M); c=lambda L:[((x-x0)*3,(y-y0)*3) for x,y in L]
        d.polygon(c(V),fill=255); [d.polygon(c(l),fill=0) for l in lo]; J.putalpha(M.resize(J.size,Image.LANCZOS)); pt=lambda L:[[s.S(x),s.Z(y)] for x,y in L]
        e={'v':pt(V),'s':[s.S(x0),s.S(x1)],'z':[s.Z(y1),s.Z(y0)],'o':o,'m':m,'a':s.tep(n,J,x1-x0,y1-y0),**q}
        if lo: e['lo']=[pt(l) for l in lo]
        s.D.append(e); return e
    def ghi(s,dong):
        f='outils/thanh_pho/cg_nha.py';t=open(f).read();t=re.sub(r"(?m)^ '%s':.*\n"%s.ma,'',t);i=t.rindex('\n}')
        L=f" '{s.ma}':dict({dong},roi={s.W!r},them=[{{'k':'khoi','w':{s.rong},'ds':{s.D!r}}}]),\n"; open(f,'w').write(t[:i+1]+L+t[i+1:])
def cung(x0,x1,yb,yt,n=12): # cung vòm từ (x0,yb) qua đỉnh yt tới (x1,yb)
    return [(round(x0+(x1-x0)*i/n,1),round(yb-(yb-yt)*math.sin(math.pi*i/n)**.75,1)) for i in range(n+1)]
