# tờ ảnh ba tòa quảng trường Độc Lập : Agribank, Bưu điện, VietinBank ; ghi luôn tọa độ từng mẩu vào v37/cong_trinh/doc_lap.js (dòng const DLA)
from PIL import Image
import numpy as np, json, re
D='/mnt/user-data/uploads/anh_chatgpt/nha_dep_2/'; o=lambda n:Image.open(D+n+'.png').convert('RGB')
AG,AT,BD,BT,VS,VT=map(o,['agri_de','agri_thap_truoc','bd_de','bd_thap','vtb_mat_ben','vtb_mat_truoc'])
# tháp Bưu điện : bỏ hộp quảng cáo (dựng 3D riêng) bằng lưới kính hai bên, chỉnh về đúng màu xám của tường 3D
L=BT.crop((300,530,485,900)); BT.paste(L,(485,530)); BT.paste(BT.crop((770,530,870,900)),(670,530))
a=np.asarray(BT).astype(float); m=a[560:900,240:285].mean((0,1)); BT=Image.fromarray((a*np.array([180,183,184])/m).clip(0,255).astype('uint8'))
c=lambda I,*b,s=1:I.crop(b).resize((round((b[2]-b[0])*s),round((b[3]-b[1])*s)),Image.LANCZOS)
M=[('ag',AG)]
M+=[('bt',c(BT,225,185,1030,960)),('btc',c(BT,18,152,143,215,s=1.5)),('btt',c(BT,152,70,222,940)),('btb',c(BT,272,128,978,186)),('vk1',c(VT,313,255,557,908)),('vk2',c(VT,977,255,1221,908)),('vtg',c(VS,20,40,140,660))]
M+=[('bdc',c(BD,70,393,240,773)),('bdt',c(BD,560,95,1110,385)),('bdd',c(BD,650,655,838,885)),('vc',c(VT,613,722,918,905)),('vl',c(VT,613,358,740,455,s=1.5)),('vb',c(VT,300,72,1250,182)),('vth',c(VS,155,43,328,678))]
M+=[('vs%d'%i,c(VS,*b)) for i,b in enumerate([(736,105,1019,216),(1050,105,1330,216),(1360,322,1616,438),(736,565,1019,672),(1050,322,1330,438),(1360,565,1616,672)])]
M+=[('vd',c(VS,1200,745,1355,880))]
M+=[('ak%d'%i,c(AT,*b,s=1.4)) for i,b in enumerate([(184,35,250,150),(320,35,389,150),(764,35,823,150),(184,193,250,305),(320,193,389,305),(628,193,696,305),(764,193,823,305)])]
M+=[('atr',c(AT,268,193,316,350,s=1.4)),('atp',c(AT,320,152,389,192,s=1.4))]
R={}; P=[]; rong=2048; ke=[]   # xếp kệ
for k,i in sorted(M,key=lambda q:-q[1].height):
    w,h=i.width+4,i.height+4
    for s in ke:
        if s[2]>=h and s[1]+w<=rong: break
    else: s=[sum(q[2] for q in ke),0,h]; ke.append(s)
    P.append((i,s[1],s[0])); R[k]=[s[1]+1,s[1]+i.width-1,s[0]+1,s[0]+i.height-1]; s[1]+=w
H=sum(q[2] for q in ke); W=Image.new('RGB',(rong,H),(150,150,150)); [W.paste(i,(x,y)) for i,x,y in P]
W.save('v37/cong_trinh/anh/doc_lap.webp',quality=86,method=6); print(W.size)
f='v37/cong_trinh/doc_lap.js'; s=open(f).read(); d='const DLA = '+re.sub(r'"(\w+)"',r'\1',json.dumps(dict(cao=H,**R)))+';   // to_anh/doc_lap.py\n'
s=re.sub(r'const DLA = .*\n',lambda _:d,s) if 'const DLA = ' in s else s.replace("const M = 39.37,",d+"const M = 39.37,",1); open(f,'w').write(s)
