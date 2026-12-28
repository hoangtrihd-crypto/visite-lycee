import re,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy import ndimage as N
K='outils/thanh_pho/tu_lieu_cg/';U='/mnt/user-data/uploads/anh_chatgpt/bach_dang/bach_dang_E041_'
I=Image.open(U+'mat_tien_phang.png').convert('RGB');P=167;V=1.1
d=ImageDraw.Draw(I);d.rectangle((362,990,408,1021),fill=(24,82,58));d.rectangle((364,992,406,1019),outline=(225,232,225));d.text((385,1006),'139',font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17),fill='white',anchor='mm')
S=lambda x:round((x-98)/P,3);Z=lambda y:round((1400-y)/P*V,3)
W,D={},[]
def tep(n,J): J.save(K+f'DE041_{n}.webp',quality=92,method=4,exact=True)
def o(n,x0,y0,x1,y1,oo,m,anh=1,J=None,**q):
    e={'s':[S(x0),S(x1)],'z':[Z(y1),Z(y0)],'o':oo,'m':m,**q}
    if anh: tep(n,J or I.crop((x0,y0,x1,y1)));W['DE041_'+n]=(round((x1-x0)/P,2),round((y1-y0)/P*V,2));e['a']='cg_DE041_'+n
    D.append(e)
# tường trong lô gia : bỏ song sắt sáng, mảnh (mở ảnh hình thái), kéo dài cửa xuống sàn
A=np.asarray(I);g=A[252:616,142:876];mo_=np.stack([N.grey_opening(g[:,:,c],(9,9)) for c in range(3)],-1)
def tr(a,x0,x1,n): # lấp cột trắng bằng mảnh bên cạnh
    a[:,x0:x1]=a[:,n:n+x1-x0]
tr(mo_,90,124,54);tr(mo_,616,650,580);mo_[:58]=mo_[60:118];T=Image.fromarray(mo_).filter(ImageFilter.GaussianBlur(1.2))
bc=Image.open(U+'ban_cong.png').convert('RGB')
v=np.asarray(I.crop((160,640,860,790)).resize((827,309),Image.LANCZOS)).astype(float);v=np.vstack([v[::-1],v]);v=v*np.array([.72,.62,.5]);v[:200]*=np.array([.92,.86,.72])
trong=Image.fromarray(np.clip(v,0,255).astype('uint8'));e=ImageDraw.Draw(trong)
for x in range(75,760,62): e.rectangle((x,152,x+26,186),fill=(22,18,14));e.line((x,186,x+26,186),fill=(150,120,70),width=2)
for x0,x1,n in ((140,330,2),(458,732,3)):
    e.rectangle((x0-8,216,x1+8,618),fill=(96,88,76));e.rectangle((x0,224,x1,618),fill=(34,36,36))
    for j in range(n):
        u=x0+(x1-x0)*j/n;w=(x1-x0)/n;e.rectangle((u+3,227,u+w-3,618),outline=(70,72,68),width=5)
        for y in range(262,618,44): e.line((u+8,y,u+w-8,y),fill=(74,76,72),width=3)
        e.line((u+w/2,230,u+w/2,618),fill=(74,76,72),width=3)
trong=trong.filter(ImageFilter.GaussianBlur(.8))
nen=Image.new('RGB',(827,618+557));nen.paste(trong,(0,0));nen.paste(I.crop((98,843,925,1400)),(0,618));nen.save(K+'DE041_tuong.webp',quality=92,method=4)
# tầng trệt : tường có hai ô cửa thụt vào 25 cm
C=[(195,915,353,1396),(420,915,811,1396)]
J=I.crop((98,909,925,1400)).convert('RGBA')
for x0,y0,x1,y1 in C: J.paste((0,0,0,0),(x0-98,y0-909,x1-98,y1-909))
o('tret',98,909,925,1400,[-1.3,0],'#b9b3a6',J=J,lo=[[S(a),S(c),Z(e),Z(b)] for a,b,c,e in C])
for i,c in enumerate(C): o(f'cua{i}',*c,[-1.3,-.25],'#3a3632')
o('gam_dam',98,843,925,872,[-1.3,.08],'#6a5c50')          # dải lỗ thoáng dưới ban công, thụt
o('o_vang',98,872,925,909,[-1.3,.42],'#8a7a6c')           # ô văng che cửa
# ban công : bản sàn, tường thấp, hàng song, mái, tường mái, hai vách bên
G=bc.crop((225,830,1320,970))
tep('gam',G);W['DE041_gam']=(4.4,1.2)
o('san',146,808,876,843,[-1.3,.62],'#8d8474',duoi='cg_DE041_gam')
o('lan',146,617,876,808,[.5,.6],'#c9a24e')
X=A[252:632,146:876].astype(int);sang=X.min(2)-np.stack([N.grey_opening(X[:,:,c],(9,9)) for c in range(3)],-1).min(2)
al=(sang>26);al[41:57]=1
for a,b in ((90,118),(614,642)): al[:366,a:b]=1
al[:41,268:287]=1;al[365:]=1
al[60:365]&=(X[60:365].min(2)>105);al=N.binary_opening(al,np.ones((3,1)))|N.binary_opening(al,np.ones((1,3)));lb,k=N.label(al,np.ones((3,3)));sz=N.sum(al,lb,range(k+1));al=al&(sz[lb]>120)
g2=N.binary_dilation(al,np.ones((3,3)));ix=N.distance_transform_edt(~al,return_distances=False,return_indices=True);X=X[ix[0],ix[1]];al=g2
R=np.dstack([X.astype('uint8'),al.astype('uint8')*255]);o('song',146,252,876,632,[.48,.52],'#cfc6b4',J=Image.fromarray(R),phang=1)
for a,b in ((236,262),(762,786)): o('',a,252,b,617,[.38,.5],'#cdc4b2',0)
o('mai',146,202,876,225,[-1.3,.68],'#4c453d')
o('tuong_mai',146,80,876,202,[.4,.62],'#6e6353')
o('v0',98,21,146,843,[-1.3,.72],'#574d41');o('v1',876,21,925,843,[-1.3,.72],'#574d41')
rong=round(827/P,2)
L=f" 'DE041':dict(ten='Nhà cũ hai tầng tường vàng, lô gia song sắt',rong={rong},mau='#b89a58',mau_hong='#6b6050',cu=.8,cat=[0,0,618,1175],cao=[{Z(843)},{round(Z(225)-Z(843),3)}],gm=.15,dinh=0,chan=0,t1={{'lui':1.3}},roi={W!r},them=[{{'k':'khoi','w':{rong},'ds':{D!r}}}],l=[None]),\n"
f='outils/thanh_pho/cg_nha.py';s=open(f).read();s=re.sub(r"(?m)^ 'DE041':.*\n",'',s);i=s.rindex('\n}');s=s[:i+1]+L+s[i+1:];open(f,'w').write(s)
Image.fromarray(R).save('/tmp/s_song.png');o2=Image.new('RGB',(1600,700),(120,160,220));r=Image.fromarray(R);o2.paste(r,(0,0),r);o2.paste(trong,(760,0));o2.save('/tmp/s5.jpg')
