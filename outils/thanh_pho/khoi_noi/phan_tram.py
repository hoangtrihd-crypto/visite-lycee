"""Chỗ lồi lõm, cửa, mái che, ban công của từng mặt tiền, ghi bằng PHẦN TRĂM bề rộng, bề cao của <mã>_tuong.webp trong <phố>.txt (bảng PHO). chatgpt.py gọi ap(NHA,NOI,KHO).
« E01 .1 » mở một nhà (số = cả mặt tiền thò ra bao nhiêu m so với hàng nhà) ; các dòng sau :
  C x0:x1,… y0 [sâu]          cửa tầng trệt, từ y0 (đỉnh cửa) xuống đất, thụt vào .45 m nếu không ghi. y0 dùng để giữ cửa cao 2,2 đến 3 m (LE, 30/12/2026, đo từ chân cửa lên đỉnh)
  <sâu><kiểu> x… y0:y1,…      ô thụt vào (âm) hoặc thò ra (dương), kiểu như trong noi_pnl.py
  B x0:x1 y0:y1 yv ra         mái bạt đã vẽ trên ảnh : cắt ra, dựng 3D (yv = hàng gãy giữa mặt mái và diềm)
  M kiểu màu[,màu2] ra y [r]  mái che dựng thêm, mép trên ở hàng y, r = phần bề ngang
  X x0:x1 y0:y1               xoá, tô màu tường (số điện thoại…)
  R x0:x1 y0:y1               lan can vẽ phẳng trên ảnh tường : xoá, chép lật phần ngay phía trên xuống (rồi dựng lan can thật bằng L)
  L tầng x0:x1 ra khoá        ban công 3D trên các tầng ghi (tầng 2 = lầu một), khoá trong LC, hoặc @mã = lan can riêng của nhà đó"""
import os,re
from PIL import Image
PHO={'MT':'mac_thi_buoi.txt','NG':'ngan_son.txt','TM':'truong_my.txt','BM':'binh_minh.txt','DC':'doi_can.txt','BT':'tran_binh_trong.txt','NLB':'nguyen_luong_bang_bac.txt','NLN':'nguyen_luong_bang_nam.txt','LW':'nhu_dinh_hien.txt','NM':'le_chan.txt','HV':'hoang_van_thu.txt','DX':'dong_xuan.txt','LN':'le_thanh_nghi.txt','MK':'minh_khai.txt','DK':'doan_ket.txt','TP':'tran_phu.txt','TB':'thanh_nien_bac.txt','TU':'tue_tinh.txt','NY':'nguyen_trai.txt','NB':'ngan_son_nam.txt','MB':'mac_thi_buoi_nam.txt','BC':'bui_thi_cuc.txt','KV':'bo_ho.txt','TO':'tuy_hoa.txt','HT':'hoang_hoa_tham.txt','A':'an_ninh.txt','H':'hong_quang.txt','YD':'chuong_duong.txt','YT':'thong_nhat.txt','QB':'quang_trung_bac.txt'}
CU=[('A','hai_ba_trung'),('T','tran_hung_dao'),('Q','quang_trung'),('H','pham_hong_thai'),('B','bac_son'),('K','canh_nong'),('N','nguyen_van_to'),('M','ho_chi_minh'),('E','ho_chi_minh_tay'),('C','cho_con'),('P','pham_su_menh')]   # các phố vẽ trước, ban công đã dựng trong tệp .mjs của phố : chỉ thêm cửa, cửa sổ thụt vào, gờ và biển nổi (thư mục cu/)
LC={'ngang':('LW91',39,.95,'#c0c4c4'),'tien':('DE001',124,.9,'#e0e0dc'),'toi':('AE04',67,.9,'#303236'),'kinh':('HE50',119,.95,'#9aa4a6'),'kem':('DK14',81,.9,'#e0d0a8'),'cam':('DK14',81,.95,'#d8c890'),'inox':('DE088',109,.9,'#c0c4c4'),'den':('LW22',98,.9,'#2c2c30'),'dung':('LW46',104,.9,'#b8bcbe'),'vang':('HE16',90,.85,'#d8c070')}
def nhat(m,k): return '#%02x%02x%02x'%tuple(min(255,round(int(m[i:i+2],16)*k)) for i in(1,3,5))
def ap(NHA,NOI,KHO):
    here=os.path.dirname(os.path.abspath(__file__))
    for dau,f in [*PHO.items(),*((d,f'cu/{t}.txt') for d,t in CU)]:
        if not os.path.exists(f'{here}/{f}'): continue
        for khoi in re.split(r'\n(?==?\w+ -?[\d.]+\s*\n)',open(f'{here}/{f}').read()):
            L=[l.split() for l in khoi.strip().splitlines() if l.strip() and l[0]!='#']
            if not L: continue
            ma=L[0][0][1:] if L[0][0][0]=='=' else dau+L[0][0]; H=NHA[ma]; w,h=Image.open(f'{KHO}/{ma}_tuong.webp').size; c=H['cat']; O=[]; cua=[]; bat=[]
            X=lambda s:[tuple(round(float(v)*w/100) for v in q.split(':')) for q in s.split(',') if q]; Y=lambda s:[tuple(round(float(v)*h/100) for v in q.split(':')) for q in s.split(',') if q]
            for p in L[1:]:
                if p[0]=='C':
                    y=round(float(p[2])*h/100); cua.append(y)
                    for x0,x1 in X(p[1]): O.append((float(p[3]) if len(p)>3 and float(p[3])<0 else -.45,'',0,x0,x1,y,h,0))
                elif p[0]=='B': (x0,x1),(y0,y1)=X(p[1])[0],Y(p[2])[0]; bat.append((x0,y0,x1,y1,round(float(p[3])*h/100),float(p[4])))
                elif p[0]=='X': H.setdefault('xoa',[]).append((*X(p[1])[0][:1],Y(p[2])[0][0],X(p[1])[0][1],Y(p[2])[0][1]))
                elif p[0]=='R': H.setdefault('keo',[]).extend((a,b,u-round(.013*h),v) for a,b in X(p[1]) for u,v in Y(p[2]))
                elif p[0]=='M':
                    m,m2=(p[2].split(',')+[None])[:2]; H['mai_y']=float(p[4])*h/100; H.setdefault('t1',{})['mai']={'k':p[1],'m':m,**({'m2':m2,'soc':1} if m2 else {}),'ra':float(p[3]),**({'r':float(p[5])} if len(p)>5 else {})}
                elif p[0]=='L':
                    k,v,cao,song=LC[p[4]] if p[4][0]!='@' else (p[4][1:],Image.open(f'{KHO}/{p[4][1:]}_vien.webp').height,.92,'#a8a8a4');   # « @TPW72 » : lan can GPT vẽ riêng cho nhà đó
                    x0,x1=(float(q)/100 for q in p[2].split(':'))
                    for t in map(int,p[1].split(',')): H['l'][t-2]=dict(lc=(k+'_lc',1,cao),dac=(k+'_vien',0,v,.2),gam=k+'_gam',ra=float(p[3]),vien=nhat(H['mau'],1.06),song=song,**({} if (x0,x1)==(0,1) else {'s':[x0,x1]}))
                else:
                    d,ki,v=re.match(r'(-?[\d.]+)([vtgd]?)(\d*)$',p[0]).groups(); O+=[(float(d),ki,round(float(v or 0)*h/100),x0,x1,y0,y1,0) for x0,x1 in X(p[1]) for y0,y1 in Y(p[2])]
            if bat: H['bat']=bat
            NOI[ma]=(float(L[0][1]),O)
            if cua:   # cửa cao quá 3 m thì hạ ; phần biển phía trên không giãn quá 1,3 lần, còn thừa thì hạ cả tầng trệt
                y=min(cua); b,a=H['hang'][0] if 'hang' in H else (c[-2],c[-1]); H['cua']=y; m=H['cao'][0]; t=(a-y)/(a-b)*m
                if t>3: g=2.75+sum(i*ord(v) for i,v in enumerate(ma))*7%20/100; H['cao']=[round(max(g+.25,min(m,g+1.3*max(.2,m-t))),2)]+H['cao'][1:]; H['cua_m']=g
def cua(H,BD):   # giữ đỉnh cửa trong khoảng 2,2 đến 3 m : dời hàng « đỉnh cửa » trong bản đồ hàng của tầng trệt
    import numpy as np
    if 'cua' not in H: return BD
    c,m,Y=H['cat'],H['cao'][0],BD[0]; r=H['cua']-(H['hang'][0][0] if 'hang' in H else c[-2])
    if r<4: return BD
    t=(1-Y[r])*m; g=H.get('cua_m') or (t if 2.2<=t<=3 else 2.3 if t<2.2 else 2.9)
    if abs(g-t)<.01: return BD
    k=1-g/m; Z=Y.copy(); Z[:r+1]=Y[:r+1]*k/Y[r]; Z[r:]=k+(Y[r:]-Y[r])*(1-k)/(1-Y[r]); return [Z]+BD[1:]
def cao_do(H,BD,y):   # hàng điểm ảnh → mét trên nền nhà
    import numpy as np
    q=0; c=H['cat']; n=len(H['cao'])
    for i in range(n):
        b,a=c[n-i],c[n-i+1]
        if y>=b or i==n-1: return q+(1-float(np.interp(y-b,np.arange(len(BD[i])),BD[i])))*H['cao'][i]
        q+=H['cao'][i]
if __name__=='__main__':
    import sys; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from cg_nha import NHA; N={}; cu={k:H['cao'][0] for k,H in NHA.items()}; ap(NHA,N,os.path.dirname(os.path.abspath(__file__))+'/../tu_lieu_cg')
    for m in N:
        H=NHA[m]; c=H['cat']
        if 'cua' in H: t=(c[-1]-H['cua'])/(c[-1]-c[-2])*cu[m]; print(m,'cửa %.2f'%t,'→ %.2f, trệt %.2f → %.2f'%(H['cua_m'],cu[m],H['cao'][0]) if 'cua_m' in H else '!! thấp' if t<2.2 else '')
    print(len(N))
