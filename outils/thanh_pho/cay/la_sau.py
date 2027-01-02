"""Lá sấu (Dracontomelon duperreanum) cho v37/cay_sau.js : vẽ đè ô 0, 1, 2 của tp/cay_la2.webp, không đụng ô khác.
python3 la_sau.py <v37/tp/>  (la_cay.py tự gọi ở cuối)
Mỗi ô HAI lá kép lông chim lẻ, gốc ở giữa cạnh dưới : trục lá dài 82 % ô, 6 hoặc 7 đôi lá chét so le, thuôn, đầu nhọn, lá chét giữa dài nhất."""
import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import distance_transform_edt
O=sys.argv[1]; C=256; S=6; rg=np.random.default_rng(11)   # vẽ to gấp S
def la(m,m2,doi=7,rong=.45,cong=.025,loang=.3):
    W,H=C//2*S,C*S; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); k=rg.choice([-1,1])*cong
    truc=lambda t:(W*(.5+k*np.sin(t*2.6)),H*(1-.01-t*.66)); huong=lambda t:np.arctan2(*(np.subtract(truc(t+.01),truc(t-.01))[::-1]))
    def chet(p,g,l,b,sang):   # một lá chét : gốc p, góc g, dài l, rộng b
        n=26; u=np.linspace(0,1,n); r=b*(np.sin(np.pi*u**.72)**.8)*(1-.25*u); c,s=np.cos(g),np.sin(g); uon=.07*l*np.sin(u*3)*rg.choice([-1,1])
        q=lambda a,v:(p[0]+a*c-v*s,p[1]+a*s+v*c); tr=[q(a*l,w+x) for a,w,x in zip(u,uon,r)]; du=[q(a*l,w-x) for a,w,x in zip(u,uon,r)]; tim=[q(a*l,w) for a,w in zip(u,uon)]
        q0=np.clip(rg.normal(loang,.25),0,1); mau=(np.array(m)*(1-q0)+np.array(m2)*q0)*sang*rg.uniform(.9,1.1); f=lambda x:tuple(int(v) for v in np.clip(mau*x,0,255))+(255,)
        d.polygon(tr+du[::-1],fill=f(1.06)); d.polygon(du+tim[::-1],fill=f(.86))   # hai nửa phiến sáng tối khác nhau
        for a in np.linspace(.14,.84,8):   # gân bên
            i=int(a*(n-1)); j=min(n-1,i+4)
            for bien in(tr,du): e=(tim[j][0]+(bien[j][0]-tim[j][0])*.86,tim[j][1]+(bien[j][1]-tim[j][1])*.86); d.line([tim[i],e],fill=f(1.2),width=3)
        d.line(tim,fill=tuple(int(v) for v in np.clip(mau*.6+np.array([205,215,130])*.5,0,255))+(255,),width=7)
    for i in range(doi):
        t=.14+.86*i/doi; h=huong(t); l=W*rong*(.6+.44*((i+.4)/(doi-.6))**.65)*rg.uniform(.95,1.05); mo=np.radians(80-26*i/doi)   # lá chét gần cuống ngắn, càng ra ngọn càng dài (ảnh lá của LE)
        for b in(-1,1): p=truc(t+b*.016); chet(p,h+b*(mo+rg.normal(0,.06)),l,l*.178,.84+.2*i/doi)
    chet(truc(1),huong(.99),W*rong*1.02,W*rong*.18,1.08)
    d.line([truc(t) for t in np.linspace(-.01,1,30)],fill=(128,138,62,255),width=11,joint='curve')
    return im.resize((C//2,C),Image.LANCZOS)
BO=[la((48,104,44),(74,134,50)),la((66,130,48),(96,156,56),6,.46),la((128,170,54),(160,192,74),7,.45),la((206,176,52),(222,142,44),6,.45,loang=.4),la((58,118,46),(92,148,54),7,.45,.03),la((94,148,52),(184,176,58),6,.45,loang=.35)]
TO=Image.open(O+'/cay_la2.webp').convert('RGBA')
def loang_mau(im): A=np.asarray(im).copy(); i=distance_transform_edt(A[...,3]<60,return_distances=False,return_indices=True); A[...,:3]=A[i[0],i[1],:3]; return Image.fromarray(A)
for k in range(3):
    o=Image.new('RGBA',(C,C)); [o.paste(loang_mau(BO[k*2+j]),(j*C//2,0)) for j in(0,1)]; TO.paste(o,(k*C,0))
J=json.load(open(O+'/cay_la2.json')); J['sau_la']=[0,1,2]
TO.save(O+'/cay_la2.webp',quality=88,exact=True); json.dump(J,open(O+'/cay_la2.json','w'),separators=(',',':'))
b=Image.new('RGBA',(768,256),(190,205,225,255)); b.alpha_composite(TO.crop((0,0,768,256))); b.convert('RGB').resize((1536,512)).save('/tmp/sau_la.jpg',quality=92)
