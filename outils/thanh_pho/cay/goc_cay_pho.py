# Kiểu gốc cây chính của từng phố, đọc bằng mắt trên ảnh phố (chỉ ghi kết luận, không có ảnh) → v37/goc_cay_pho.js
# python3 goc_cay_pho.py O.json ra.js   (O.json : [[phố, ảnh, …, x cây, y cây, …]], làm bằng releve/via_he/theo_anh)
import json,sys,collections
DA='dat 28 la 30 co_goc 20 co 14 bon_da 4 khe 4'
K={ **dict.fromkeys(['tran_hung_dao_dong','thd_xa','hong_quang','thong_nhat','quang_trung_bac','le_thanh_nghi','nguyen_luong_bang'],DA),
 'ngo_quyen':'dat 20 la 20 co_goc 20 co 15 bon_da 25', 'tran_hung_dao':'vo 45 khe 20 co_goc 15 dat 15 xm 5',
 'hoang_hoa_tham':'vo 50 khe 25 co_goc 15 xm 10','tam_giang':'vo 45 khe 25 co_goc 15 xm 10 bon_da 5','dien_bien_phu':'vo 45 khe 30 co_goc 10 xm 10 bon_da 5',
 'pham_su_menh':'bon_da 65 khe 20 co_goc 15','tue_tinh':'bon_da 45 co_goc 20 khe 15 co 12 vo 8','k1_kv':'bon_gach 50 vong 20 khe 20 vo 10','cho_con':'bon_gach 45 khe 30 vo 25',
 'pham_ngu_lao':'khe 60 vo 15 xm 15 co_goc 10','hao_thanh':'khe 60 xm 20 vo 20','nguyen_thien_thuat':'khe 60 vo 25 xm 15','hai_ba_trung':'xm 70 khe 20 vo 10','chuong_duong':'xm 50 khe 30 co_goc 20' }
P=collections.defaultdict(list)
for o in json.load(open(sys.argv[1])):
    x,y=o[7],o[8]
    if o[0] in K and all((x-a)**2+(y-b)**2>(18*39.37)**2 for a,b in P[o[0]]): P[o[0]].append((x,y))
s='// Máy ghi (outils/thanh_pho/cay/goc_cay_pho.py) : kiểu gốc cây theo phố đã xem ảnh. [tỉ lệ từng kiểu, x, y, x, y, … điểm mốc dọc phố]\nexport const PHO_GOC = {\n'
for k,v in K.items():
    w=v.split(); s+=f"  {k}: [[{', '.join(f'''['{a}', {b}]''' for a,b in zip(w[::2],w[1::2]))}], {', '.join(f'{int(a)}, {int(b)}' for a,b in P[k])}],\n"
open(sys.argv[2],'w').write(s+'};\n'); print({k:len(v) for k,v in P.items()})
