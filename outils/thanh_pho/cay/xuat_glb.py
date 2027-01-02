# Bước 2 xuất GLB cây phố : python3 xuat_glb.py <json của xuat_glb.js> <thư mục ra>  → nang/ (mức gần nhất trong game), nhe/ (mức cách 50 đến 120 m, ảnh lá nhỏ một nửa)
# Mét, gốc cây ở (0, 0, 0), y lên trời, x dương là phía lòng đường. Mỗi tệp chỉ mang các ô lá, vỏ nó dùng (PNG trong tệp).
import json,sys,os,io,struct,math,numpy as np
from PIL import Image
G=os.path.abspath(os.path.dirname(__file__)+'/../../..');C=json.load(open(sys.argv[1]));RA=sys.argv[2];TO=np.array(Image.open(G+'/v37/tp/cay_la2.webp').convert('RGBA'))
# tên tệp, cao, tán (m) : trung vị đang dùng trong thành phố
TEN={'sau':('cay_sau',10,0),'sau_non':('cay_sau_non',8,0),'sau_co':('cay_sau_gia',12.5,0),'sau_san':('cay_sau_san_truong',7.4,0),'sau_vom':('cay_sau_vom_duong',13.5,0),'sau_nga':('cay_sau_re_canh_thap',7.6,0),'sau_lech':('cay_sau_lech_ra_duong',10,0),'sau_cu':('cay_sau_mau_cu',8.8,7),'xoai':('cay_xoai',7.6,6.7),'nhan':('cay_nhan',7.2,6.1),'bang':('cay_bang',11,0),'bang_do':('cay_bang_la_do',11,0),'bang_rong':('cay_bang_tan_rong',9.4,8.8),'bang_do_rong':('cay_bang_la_do_tan_rong',9.4,8.8),'bang_to':('cay_bang_to',14.5,0),'bang_goc':('cay_bang_goc_nga_tu',10.5,0),'bang_co':('cay_bang_co_thu',15,0),'bang_tang':('cay_bang_xep_tang',9.8,0),'bang_xoe':('cay_bang_xoe_rong',12,0),'bang_lang':('cay_bang_lang',7.85,6),'bang_lang_hoa':('cay_bang_lang_co_hoa',7.9,6.3),'hoa_sua':('cay_hoa_sua',7.8,7),'sao_den':('cay_sao_den',9.8,5.4),'long_nao':('cay_long_nao',7.9,6.9),'xa_cu':('cay_xa_cu',11,9),'phuong':('cay_phuong',7.45,8),'muong_hoa':('cay_muong_hoa_vang',8.4,7),'da_si':('cay_da_si',9,9),'loc_vung':('cay_loc_vung',7.8,6.9),'hoang_nam':('cay_hoang_nam',11,2.6),'cau_vua':('cay_cau_vua',9.55,5),'bang_dai_loan':('cay_bang_dai_loan',9.5,5),'cay_non':('cay_non_co_coc',4.8,3.2),'phuong':('cay_phuong',9.5,0),'phuong_hoa':('cay_phuong_no_ro',9.5,0),'phuong_thua':('cay_phuong_thua',8,0),'bang_lang':('cay_bang_lang',7,0),'bang_lang_hoa':('cay_bang_lang_hoa',8.4,0),'nhan':('cay_nhan',7,0),'xoai':('cay_xoai',8,0),'xoai_dot':('cay_xoai_dot_non',8,0),'giay_hong':('cay_hoa_giay_hong',3.4,0),'giay_cam':('cay_hoa_giay_cam',3.4,0),'giay_trang':('cay_hoa_giay_trang',3.4,0),'giay_do':('cay_hoa_giay_do',3.4,0),'giay_phan':('cay_hoa_giay_phan',3.4,0)}
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4); sr=lambda v:np.where(v<=.0031308,v*12.92,1.055*np.clip(v,0,None)**(1/2.4)-.055)
def anh(o,sac,nho):
    n=2 if len(o)<=4 else 4; A=np.zeros((n*256,n*256,4),np.uint8)
    for i,t in enumerate(o):
        q=TO[t//8*256:t//8*256+256,t%8*256:t%8*256+256].copy(); f=lin(q[...,:3]/255)*np.array(sac)*1.12; q[...,:3]=np.round(np.clip(sr(np.clip(f,0,1)),0,1)*255); A[i//n*256:i//n*256+256,i%n*256:i%n*256+256]=q
    if nho: A=np.array(Image.fromarray(A).resize((n*128,n*128),Image.LANCZOS))
    b=io.BytesIO(); Image.fromarray(A).save(b,'PNG',optimize=True); return n,b.getvalue()
def ghi(f,ten,P,N,U,K,I,png):
    J={'asset':{'version':'2.0','generator':'visite-lycee xuat_glb.py'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':ten}],'meshes':[{'name':ten,'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2,'COLOR_0':3},'indices':4,'material':0}]}],
      'materials':[{'name':ten,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':1},'alphaMode':'MASK','alphaCutoff':.32,'doubleSided':True,'extensions':{'KHR_materials_unlit':{}}}],'extensionsUsed':['KHR_materials_unlit'],
      'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],'images':[{'bufferView':5,'mimeType':'image/png'}],'accessors':[],'bufferViews':[]}
    B=b''; 
    for a,ct,ty,tg in [(P.astype('<f4'),5126,'VEC3',34962),(N.astype('<f4'),5126,'VEC3',34962),(U.astype('<f4'),5126,'VEC2',34962),(K,5121,'VEC4',34962),(I.reshape(-1).astype('<u2' if len(P)<65535 else '<u4'),5123 if len(P)<65535 else 5125,'SCALAR',34963)]:
        d=a.tobytes(); J['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(d),'target':tg}); e={'bufferView':len(J['bufferViews'])-1,'componentType':ct,'count':len(a),'type':ty}
        if ct==5121: e['normalized']=True
        if not J['accessors']: e['min'],e['max']=[float(v) for v in a.min(0)],[float(v) for v in a.max(0)]
        J['accessors'].append(e); B+=d+b'\0'*(-len(d)%4)
    J['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(png)}); B+=png+b'\0'*(-len(png)%4); J['buffers']=[{'byteLength':len(B)}]
    j=json.dumps(J,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); open(f,'wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(j)+len(B),len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+B)
for k,(ten,cao,tan) in TEN.items():
    if len(sys.argv)>3 and k not in sys.argv[3].split(','): continue   # chỉ vài loài : thêm tên cách nhau dấu phẩy
    m=C[k]; 
    for muc,thu in ((0,'nang'),(1,'nhe')):
        g=m['muc'][muc]; P=np.array(g['P'],float).reshape(-1,3)/39.37; U=np.array(g['U'],float).reshape(-1,2); K=np.array(g['C'],float).reshape(-1,3); I=np.array(g['I'],int).reshape(-1,3)
        sy=cao/m['cao']; sx=min(sy*1.7,max(sy*.5,tan/m['tan'])) if tan else sy; P*=[sx,sy,sx]
        t=np.floor(U[I].mean(1)*8).astype(int); t=t[:,1]*8+t[:,0]; tv=np.zeros(len(P),int); tv[I]=t[:,None]; assert (tv[I]==t[:,None]).all(),k
        o=sorted(set(t.tolist())); n,png=anh(o,m['sac'],thu=='nhe'); vt=np.array([o.index(q) if q in o else 0 for q in tv]); U=(U*8-np.stack([tv%8,tv//8],1)+np.stack([vt%n,vt//n],1))/n
        fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); N=np.zeros_like(P); [np.add.at(N,I[:,i],fn) for i in range(3)]
        la=(tv<43)|(tv>48); c=(P[la].min(0)+P[la].max(0))/2; q=P-c; N[la]=q[la]; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); N[np.linalg.norm(N,axis=1)<.5]=[0,1,0]
        K=np.hstack([np.clip(np.round(K),0,255),np.full((len(K),1),255)]).astype(np.uint8); os.makedirs(f'{RA}/{thu}',exist_ok=True); f=f'{RA}/{thu}/{ten}_{thu}.glb'; ghi(f,ten+'_'+thu,P,N,U,K,I,png); print(f'{ten}_{thu}',len(I),'tam giác',round(os.path.getsize(f)/1024),'KB')
