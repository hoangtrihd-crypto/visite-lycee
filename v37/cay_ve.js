// Cây phố và cây công viên : mỗi loài vài DÁNG dựng bằng thuật toán (thân cong, chẻ thấp hay cao, tán lệch ra phố, cây tỉa, cây vừa cắt trụi, cây non có cọc chống),
// mỗi cây một độ nghiêng, hướng, tỉ lệ, màu riêng. Tờ lá, vỏ cây : tp/cay_la2.webp (outils/thanh_pho/cay/la_cay.py).
// Cả thành phố chỉ có MỘT lưới gộp (THREE.BatchedMesh, một lần gọi vẽ) : chọn cây gần người chơi, bốn mức chi tiết theo khoảng cách.
// Trong hình mẫu : trục x dương là phía LÒNG ĐƯỜNG (tán dài hơn), x âm là phía mặt nhà (tán bị ép mỏng). Đơn vị : mét ; cây mẫu cao cỡ 8 m rồi co theo số đo.
import * as THREE from 'three';
import { BANG, BANG_DO, BANG_RONG, BANG_DO_RONG, BANG_TO, BANG_GOC, BANG_CO, BANG_TANG, BANG_XOE, khungBang, veCum } from './cay_bang.js';   // cây bàng : từng cụm lá một
import { SAU, SAU_NON, SAU_CO, SAU_SAN, SAU_VOM, SAU_GIONG, SAU_TRON, SAU_DAY, SAU_TRUNG, SAU_NGA, SAU_LECH } from './cay_sau.js';   // cây sấu : từng lá kép
import * as CUM from './cay_cum.js'; import * as THEM from './cay_them.js'; import { SOAT } from './cay_soat.js';   // phượng, bằng lăng, nhãn, xoài, hoa giấy
const M = 39.37, T8 = 8;
const hatR = h => { h = Math.abs(Math.round(h * 7919)) % 2147483600 + 1; const R = () => (h = h * 16807 % 2147483647) / 2147483647; R(); R(); R(); return R; };

// ---- loài : la tên ô lá, co cạnh cành lá (m), n số cành lá, dam độ sáng, vo ô vỏ cây, r bán kính thân
//      dáng : the chỗ chẻ (phần của chiều cao), nh số nhánh chính, nga góc nhánh so với phương đứng (độ), cong độ cong thân, dai nhánh dài so với chiều cao, lech tán lệch ra phố, ep phần tán còn lại phía nhà, buoc số lần chẻ
const D0 = { the: .42, nh: 4, nga: 38, cong: .1, dai: .46, lech: .12, ep: .72, vong: 1, len: .55 };
const LOAI = {
  sau: { la: 'sau', co: 1.25, n: 580, vo: 0, r: .15, dang: [{}, { the: .3, nh: 3, nga: 30, cong: .2, lech: .22 }, { the: .5, nh: 5, nga: 46, dai: .4 }, { the: .36, nh: 2, nga: 27, dai: .55, cong: .14 }, { the: .46, nh: 3, nga: 40, cong: .32, lech: .34, ep: .5 }, { the: .56, nh: 4, nga: 30, dai: .36, len: .8 }] },
  xoai: { la: 'xoai', co: 1.05, n: 567, vo: 2, r: .15, ru: .25, dang: [{ the: .26, nh: 4, nga: 42, dai: .42 }, { the: .34, nh: 3, nga: 50, dai: .4, cong: .16 }, { the: .3, nh: 5, nga: 36, dai: .4, lech: .25 }] },
  nhan: { la: 'nhan', co: 1.1, n: 580, vo: 3, r: .15, dang: [{ the: .3, nh: 4, nga: 44, dai: .42, cong: .16 }, { the: .24, nh: 2, nga: 34, dai: .5 }, { the: .38, nh: 5, nga: 40, dai: .4, lech: .25 }] },
  bang: { la: 'bang', co: 1.3, n: 513, vo: 0, r: .17, tang: 1, dang: [{ the: .34, nh: 5, nga: 74, tangs: 3 }, { the: .42, nh: 4, nga: 70, tangs: 2, cong: .22, lech: .3 }, { the: .3, nh: 6, nga: 78, tangs: 3, dai: .5 }, { the: .38, nh: 3, nga: 52, dai: .5, tangs: 0, cong: .14 }] },
  bang_lang: { la: 'bang_lang', co: 1, n: 540, vo: 3, r: .11, dang: [{ the: .26, nh: 4, nga: 26, dai: .5, len: .75 }, { the: .36, nh: 3, nga: 32, cong: .18, lech: .2 }, { the: .16, nh: 5, nga: 24, dai: .55, len: .7 }, { the: .45, nh: 4, nga: 44, dai: .4 }] },
  hoa_sua: { la: 'hoa_sua', co: 1.15, n: 567, vo: 1, r: .16, tang: 1, dang: [{ the: .4, nh: 5, nga: 62, tangs: 3, dai: .36 }, { the: .34, nh: 4, nga: 56, tangs: 2, dai: .4, cong: .16 }, { the: .5, nh: 4, nga: 46, dai: .36, tangs: 0 }, { the: .3, nh: 3, nga: 36, dai: .48, tangs: 0, cong: .24, lech: .25 }] },
  sao_den: { la: 'sao_den', co: 1, n: 486, vo: 2, r: .12, dang: [{ kieu: 'cot', the: .36, rong: .3 }, { kieu: 'cot', the: .46, rong: .36, cong: .14 }, { kieu: 'cot', the: .28, rong: .26 }, { the: .56, nh: 4, nga: 28, dai: .34, len: .8 }] },
  long_nao: { la: 'long_nao', co: 1, n: 621, vo: 0, r: .17, dang: [{ the: .3, nh: 5, nga: 44, dai: .42 }, { the: .4, nh: 4, nga: 52, dai: .4 }, { the: .25, nh: 3, nga: 36, dai: .5, cong: .16 }, { the: .34, nh: 6, nga: 40, dai: .38, lech: .22 }] },
  xa_cu: { la: 'nhan', co: 1.15, n: 648, vo: 1, r: .24, dang: [{ the: .44, nh: 4, nga: 42, dai: .42 }, { the: .5, nh: 3, nga: 36, dai: .42, cong: .1, lech: .2 }, { the: .36, nh: 5, nga: 50, dai: .46 }] },
  phuong: { la: 'phuong', co: 1.12, it: .3, n: 620, vo: 1, r: .16, hoa: 'phuong_hoa', dang: [{ the: .32, nh: 4, nga: 58, dai: .58, vong: .5, len: .3 }, { the: .24, nh: 3, nga: 50, dai: .62, cong: .3, vong: .5, len: .35, lech: .3 }, { the: .4, nh: 5, nga: 64, dai: .54, vong: .5, len: .28, cong: .2 }, { the: .3, nh: 2, nga: 44, dai: .64, cong: .36, vong: .5, len: .4, lech: .4 }] },
  muong: { la: 'phuong', co: 1, n: 520, vo: 1, r: .11, dang: [{ the: .4, nh: 4, nga: 40, dai: .42 }, { the: .3, nh: 3, nga: 46, dai: .46, cong: .22 }, { the: .5, nh: 5, nga: 50, dai: .38 }] },
  bang_dai_loan: { la: 'la_nho', co: 1.05, n: 405, vo: 1, r: .07, tang: 1, dang: [{ the: .32, nh: 6, nga: 84, tangs: 5, dai: .32 }, { the: .4, nh: 5, nga: 80, tangs: 4, dai: .34 }, { the: .26, nh: 6, nga: 86, tangs: 6, dai: .3, cong: .12 }] },
  da_si: { la: 'da_si', co: 1.15, n: 648, vo: 1, r: .3, re: 1, dang: [{ the: .22, nh: 5, nga: 52, dai: .5 }, { the: .28, nh: 4, nga: 58, dai: .52, cong: .24, lech: .2 }] },
  loc_vung: { la: 'da_si', co: 1, n: 486, vo: 2, r: .15, dang: [{ the: .3, nh: 3, nga: 50, dai: .44, cong: .3 }, { the: .22, nh: 4, nga: 46, dai: .46, cong: .18 }] },
  la_ru: { la: 'xoai', co: 1.05, n: 486, vo: 3, r: .1, ru: .5, dang: [{ kieu: 'cot', the: .3, rong: .34 }, { the: .42, nh: 4, nga: 30, dai: .36, len: .7 }, { kieu: 'cot', the: .4, rong: .4, cong: .15 }] },
  cay_non: { la: 'long_nao', co: .85, n: 121, vo: 3, r: .045, coc: 1, dang: [{ the: .45, nh: 4, nga: 32, dai: .3 }, { the: .55, nh: 3, nga: 28, dai: .28, cong: .1 }, { kieu: 'cot', the: .36, rong: .2 }] },
  cay_cut: { la: 'nhan', co: .8, n: 37, vo: 0, r: .15, dang: [{ the: .6, nh: 4, nga: 36, dai: .22, cut: 1, cong: .1 }, { the: .5, nh: 3, nga: 30, dai: .3, cut: 1, cong: .2 }, { the: .7, nh: 5, nga: 44, dai: .16, cut: 1 }] },
  hoang_nam: { la: 'hoang_nam', co: .92, n: 330, vo: 1, r: .07, dang: [{ kieu: 'nam', rong: .125 }, { kieu: 'nam', rong: .15 }, { kieu: 'nam', rong: .11, the: .1 }] },
  cau_vua: { la: 'cau', vo: 4, r: .19, kieu: 'cau', dang: [{ tau: 19, cao: .68 }, { tau: 16, cao: .72 }, { tau: 21, cao: .64 }] },
  cau_bui: { la: 'cau', vo: 5, r: .05, kieu: 'bui_cau', dang: [{ tau: 7, goc: 5 }, { tau: 6, goc: 7 }, { tau: 7, goc: 3 }] },
};
// TÁN MỚI (30/12/2026, dungTan) : thân trơn cao, cành cái vươn ngang, tán ghép từ nhiều chùm. Mỗi loài : t ô lá, co cỡ tấm lá (m), n số tấm, r bán kính thân ở cây 8 m
// dáng : the chỗ chẻ, rx bán kính tán (m, ở cây 8 m), day chỗ thấp nhất của tán, nh số cành cái, c số chùm, rc cỡ chùm, hinh cau | du | tang ; lech tán ngả ra phố, ep tán phía nhà
const T0 = { the: .46, rx: 3.1, day: .5, nh: 4, c: 24, rc: .95, hinh: 'cau', cong: .08, lech: .14, ep: .82 };
const TAN = {
  sau: { t: 't_sau', co: 1.1, n: 360, r: .114, dang: [{ hinh: 'trung', day: .43, rx: 2.8, c: 27 }, { hinh: 'trung', the: .39, nh: 3, cong: .16, lech: .26, rx: 3, day: .44 }, { hinh: 'trung', the: .48, nh: 5, day: .5, rx: 2.7 }, { the: .36, nh: 2, rx: 3.2, cong: .12, c: 20 }, { hinh: 'trung', the: .46, nh: 3, cong: .24, lech: .36, ep: .62, rx: 3, day: .47 }, { hinh: 'trung', the: .5, nh: 4, day: .52, rx: 2.4, c: 20 }] },
  xoai: { t: 't_xoai', co: 1.14, n: 345, r: .122, ru: .3, dang: [{ the: .34, nh: 4, rx: 3.1, day: .37, c: 28 }, { the: .42, nh: 3, rx: 3.1, cong: .14, day: .47 }, { the: .36, nh: 5, rx: 3.2, day: .4, lech: .24, c: 28 }] },
  nhan: { t: 't_nhan', co: 1.14, n: 345, r: .148, vo: 0, dang: [{ the: .34, nh: 4, rx: 3, day: .4, cong: .2, c: 26 }, { the: .3, nh: 2, rx: 3.2, day: .43, c: 24, cong: .14 }, { the: .42, nh: 5, rx: 3.2, day: .47, lech: .24 }] },
  bang: { t: 't_bang', co: 1.32, n: 312, r: .129, dang: [{ hinh: 'tang', tangs: 3, the: .42, rx: 3.9, nh: 5, c: 27 }, { hinh: 'tang', tangs: 2, the: .50, rx: 3.9, nh: 5, c: 22, cong: .18, lech: .28 }, { hinh: 'tang', tangs: 4, the: .39, rx: 3.7, nh: 5, c: 30 }, { the: .44, nh: 4, rx: 3.8, day: .53, c: 24, cong: .12, hinh: 'du' }] },
  bang_lang: { t: 't_bang_lang', co: .98, n: 330, r: .084, dang: [{ hinh: 'trung', the: .34, nh: 4, rx: 2.5, day: .4 }, { hinh: 'trung', the: .4, nh: 3, rx: 2.6, day: .46, cong: .16, lech: .2 }, { the: .26, nh: 5, rx: 2.6, day: .4 }, { hinh: 'trung', the: .46, nh: 4, rx: 2.7, day: .5 }] },
  hoa_sua: { t: 't_hoa_sua', co: 1.06, n: 330, r: .122, dang: [{ hinh: 'tang', tangs: 3, the: .42, rx: 2.9, nh: 5, c: 19, rc: .92, day: .46 }, { hinh: 'tang', tangs: 4, the: .38, rx: 2.9, nh: 4, c: 21, rc: .86, cong: .12, day: .43 }, { the: .5, nh: 4, rx: 2.9, day: .55, c: 17 }, { hinh: 'tang', tangs: 3, the: .40, nh: 3, rx: 3, day: .48, c: 18, cong: .18, lech: .22 }] },
  long_nao: { t: 't_long_nao', co: 1.02, n: 400, r: .129, dang: [{ hinh: 'trung', the: .34, nh: 5, rx: 3, day: .4, c: 28 }, { hinh: 'trung', the: .42, nh: 4, rx: 2.9, day: .45, c: 26 }, { the: .34, nh: 3, rx: 3.4, day: .44, cong: .14 }, { hinh: 'trung', the: .38, nh: 5, rx: 3, day: .43, lech: .22, c: 28 }] },
  xa_cu: { t: 't_xa_cu', co: 0.97, n: 434, r: .152, bk: .55, dang: [{ the: .46, nh: 5, rx: 3.1, day: .55, c: 34, rc: .92 }, { the: .52, nh: 3, rx: 3.2, day: .59, c: 30, rc: .95, cong: .08, lech: .2 }, { the: .40, nh: 4, rx: 3.5, day: .53, c: 36, rc: .92 }] },
  phuong: { t: 't_phuong', co: 1.23, n: 312, r: .122, hoa: 'phuong_hoa', it: 1, cohoa: 1.15, dang: [{ hinh: 'du', the: .42, nh: 4, rx: 4.8, day: .65, c: 26, rc: 1.2 }, { hinh: 'du', the: .36, nh: 3, rx: 4.7, day: .63, c: 25, rc: 1.2, cong: .22, lech: .26, it: 3 }, { hinh: 'du', the: .48, nh: 5, rx: 4.6, day: .69, c: 26, rc: 1.15 }, { hinh: 'du', the: .39, nh: 3, rx: 4.8, day: .61, c: 26, rc: 1.2, cong: .28, lech: .34 }] },
  muong: { t: 't_phuong', co: 1.14, n: 333, r: .099, hoa: 'muong_hoa', it: 4, cohoa: .75, dang: [{ the: .42, nh: 4, rx: 3.5, day: .5, c: 27, it: .35 }, { the: .40, nh: 3, rx: 3.5, day: .51, cong: .18, c: 26 }, { the: .52, nh: 5, rx: 3.3, day: .59, c: 26, it: 0 }] },
  da_si: { t: 't_da_si', co: 1.10, n: 423, r: .228, bk: .6, re: 1, dang: [{ the: .30, nh: 5, rx: 4.3, day: .43, c: 34 }, { the: .36, nh: 4, rx: 4.4, day: .47, c: 34, cong: .2, lech: .2 }] },
  loc_vung: { t: 't_da_si', co: .95, n: 300, r: .114, chuoi: 1, dang: [{ hinh: 'trung', the: .3, nh: 4, rx: 2.7, day: .44, cong: .2, no: 1 }, { hinh: 'trung', the: .26, nh: 5, rx: 2.8, day: .42, cong: .14 }, { the: .32, nh: 3, rx: 3, day: .45, cong: .24, no: 1 }] },
  // sao đen : thân thẳng một trục, tán hẹp hình trứng
  sao_den: { t: 't_sao_den', co: .96, n: 360, r: .1, dang: [{ hinh: 'trung', the: .44, nh: 4, rx: 2.1, day: .42, c: 25, rc: .8, cong: .03, lech: .05, meo: .06 }, { hinh: 'trung', the: .5, nh: 4, rx: 1.9, day: .47, c: 21, rc: .78, cong: .04, lech: .05 }, { hinh: 'trung', the: .38, nh: 5, rx: 2.3, day: .38, c: 27, rc: .84, cong: .04, lech: .08 }] },
};
for (const k in TAN) LOAI[k] = { ...LOAI[k], ...TAN[k], la: TAN[k].t, moi: 1 }; LOAI.cay_non.la = 't_long_nao'; LOAI.cay_cut.la = 't_nhan'; LOAI.la_ru.la = 't_xoai';
LOAI.bang = BANG; LOAI.bang_do = BANG_DO; LOAI.bang_rong = BANG_RONG; LOAI.bang_do_rong = BANG_DO_RONG; LOAI.bang_to = BANG_TO; LOAI.bang_goc = BANG_GOC; LOAI.bang_co = BANG_CO; LOAI.bang_tang = BANG_TANG; LOAI.bang_xoe = BANG_XOE; LOAI.sau_cu = LOAI.sau; LOAI.sau = SAU; LOAI.sau_non = SAU_NON; LOAI.sau_co = SAU_CO; LOAI.sau_san = SAU_SAN; LOAI.sau_vom = SAU_VOM; LOAI.sau_giong = SAU_GIONG; LOAI.sau_nga = SAU_NGA; LOAI.sau_lech = SAU_LECH;
LOAI.muong_hoa = { ...LOAI.muong, dang: LOAI.muong.dang.map(d => ({ ...d, it: 1.1 })) }; LOAI.phuong_hoa = { ...LOAI.phuong, it: 3.5, dang: LOAI.phuong.dang.map(d => ({ ...d, it: 1 })) };
LOAI.bang_lang_hoa = { ...LOAI.bang_lang, hoa: 'bang_lang_hoa', cohoa: .8, it: 3 };
for (const k of ['sau_cu', 'nhan', 'long_nao', 'bang_lang', 'hoa_sua']) LOAI[k].dang.push({ the: .4, nh: 4, nga: 34, dai: .26, tia: 1, cong: .14 });   // cây vừa tỉa : cành cụt, chùm lá ngắn quanh đầu cành
for (const k of ['phuong', 'phuong_hoa', 'bang_lang', 'bang_lang_hoa', 'nhan', 'xoai']) LOAI[k + '_cu'] = LOAI[k]; for (const k in CUM) LOAI[k.toLowerCase()] = CUM[k];   // mẫu cũ giữ lại, tên _cu
for (const K in THEM) if (K !== 'SAC_THEM') { const k = K.toLowerCase(); if (LOAI[k]) LOAI[k + '_cu'] = LOAI[k]; LOAI[k] = THEM[K]; } LOAI.sau_tron = SAU_TRON; LOAI.sau_day = SAU_DAY; LOAI.sau_trung = SAU_TRUNG;
LOAI.cha_la = { ...LOAI.cau_vua, vo: 0, r: .24, dang: [{ tau: 24, cao: .46 }, { tau: 20, cao: .54 }] };
// độ sáng, sắc lá riêng (nhân vào màu cả cây)
export const SAC = { cau_vua: [1.25, 1.3, 1.15], sau: [1.12, 1.14, 1], long_nao: [1.12, 1.16, .92], hoa_sua: [1.2, 1.2, .9], sao_den: [1.2, 1.22, 1.05], hoang_nam: [2.1, 2.3, 1.5], loc_vung: [1.35, 1.35, .95], bang_lang: [1.1, 1.12, 1], bang: [1.08, 1.2, .9], bang_do: [1.15, 1.14, 1.05] }; SAC.bang_rong = SAC.bang_to = SAC.bang_goc = SAC.bang_co = SAC.bang_tang = SAC.bang_xoe = SAC.bang; SAC.bang_do_rong = SAC.bang_do; SAC.bang_lang_cu = SAC.bang_lang; delete SAC.bang_lang; SAC.sau_cu = SAC.sau_san = SAC.sau_vom = SAC.sau_giong = SAC.sau_nga = SAC.sau_lech = SAC.sau_non = SAC.sau_co = SAC.sau;
SAC.cha_la = [1.2, 1.25, 1.1]; SAC.sau_tron = SAC.sau_day = SAC.sau_trung = SAC.sau; for (const k in THEM.SAC_THEM) { if (SAC[k]) SAC[k + '_cu'] = SAC[k]; SAC[k] = THEM.SAC_THEM[k]; }   // cây vẽ từng lá : sắc riêng
export const LOAI_CAY = LOAI;

// ---- khung cành và chùm lá của tán mới : que (ống), chum [tâm, bán kính, hướng ra ngoài]
function dungTan(L, D, R, V, que) {
  const H = T8, r0 = L.r, C = [], N = [], nut = (p, cha, goc) => N.push({ p, cha, w: 0, goc }) - 1, hc = H * D.the, dinhT = H * .94;
  // thân : cong nhẹ, trơn tới chỗ chẻ ; cây sát nhà (chat) ngả dần ra phía lòng đường
  const c0 = R() * 6.3, cx = Math.cos(c0) * D.cong, cz = Math.sin(c0) * D.cong, nr = D.ngaRa || 0; let cu = -1; for (let i = 0; i <= 7; i++) { const t = i / 7, s = Math.sin(t * 3.1416) * hc * .22; cu = nut(V(cx * s + nr * hc * t ** 1.5 + (R() - .5) * .04, -.08 + t * (hc + .08), cz * s + (R() - .5) * .04), cu, 1); }
  // tầm với của tán theo hướng : không tròn đều, có hướng vươn dài, có hướng hụt ; ngắn về phía nhà, dài về phía đường
  const c1 = R() * 6.3, meo = D.meo ?? .17, goc = cu, G = N[goc].p, bk = (x, z) => { const a = x / (Math.hypot(x, z) || 1), t = Math.atan2(z, x); return D.rx * (a < 0 ? 1 - (1 - D.ep) * -a : 1 + D.lech * a) * (1 + meo * Math.sin(t + c1) * (D.chat ? .4 : 1) + .09 * Math.sin(t * 3 + c0)); };
  const tang = D.hinh === 'tang', du = D.hinh === 'du', trung = D.hinh === 'trung', y0 = H * (tang ? D.day : Math.max(D.day, D.the + (trung ? .04 : .1))), y1 = dinhT - D.rc * .45;
  // cành : cong, dốc đứng lúc đầu rồi ngả dần ra (doc = độ dốc)
  const noi = (a, b, n, len) => { const A = N[a].p, d = A.distanceTo(b); let t = a; for (let i = 1; i <= n; i++) { const u = i / n, p = A.clone().lerp(b, u); p.y += Math.sin(u * 3.1416) * d * len; if (i < n) p.add(V((R() - .5) * d * .1, (R() - .5) * d * .05, (R() - .5) * d * .1)); t = nut(p, t); } return t; };
  const vuon = (a, b, n, doc) => { const A = N[a].p, d = A.distanceTo(b), q = V(A.x + (b.x - A.x) * (1 - doc) * .5, A.y + (b.y - A.y) * (.5 + doc * .35), A.z + (b.z - A.z) * (1 - doc) * .5); let t = a; for (let i = 1; i <= n; i++) { const u = i / n, p = A.clone().multiplyScalar((1 - u) ** 2).addScaledVector(q, 2 * u * (1 - u)).addScaledVector(b, u * u); if (i < n) p.add(V((R() - .5) * d * .09, (R() - .5) * d * .06, (R() - .5) * d * .09)); t = nut(p, t); } return t; };
  const t0 = R() * 6.3;
  if (tang) {   // bàng, hoa sữa : một trục giữa, mỗi tầng một vòng cành gần nằm ngang, giữa hai tầng để hở
    const TG = [goc]; let k = goc; for (let j = 1; j < D.tangs; j++) { const y = y0 + (y1 - y0) * j / (D.tangs - 1); k = noi(k, V(G.x + cx * .5 * j / D.tangs + (R() - .5) * .12, Math.max(y - .15, N[k].p.y + .4), G.z + cz * .5 * j / D.tangs), 2, 0); TG.push(k); }
    for (let j = 0; j < D.tangs; j++) { const u = j / Math.max(1, D.tangs - 1), e = N[TG[j]].p, m = Math.max(3, D.nh - Math.round(u * 1.5)), r1 = 1 - .52 * u ** 1.2; for (let i = 0; i < m; i++) { const t = t0 + j * 1.1 + (i + (R() - .5) * .7) / m * 6.283, x = Math.cos(t), z = Math.sin(t), l = bk(x, z) * r1 * (.74 + R() * .34); if (l < .7) continue; const dau = V(e.x + x * (l - D.rc * .5), e.y + .12 + l * .07 + (R() - .5) * .22, e.z + z * (l - D.rc * .5)); vuon(TG[j], dau, 4, .1); const nc = l > 2.6 ? 3 : 2; for (let c = 0; c < nc; c++) { const f = 1 - c * .36, ng = (R() - .5) * l * .34 * (c ? 1.5 : .5); C.push([V(e.x + (dau.x - e.x) * f - z * ng, dau.y - (1 - f) * .1 + R() * .12, e.z + (dau.z - e.z) * f + x * ng), D.rc * (.74 + R() * .4)]); } } }
    C.push([V(N[TG[D.tangs - 1]].p.x, y1 + .05, N[TG[D.tangs - 1]].p.z), D.rc * .8]);
  } else {   // các loài khác : vài cành cái to, mỗi cành mang một khối tán riêng, giữa các khối có khe hở
    const K = [], m = D.nh;
    for (let j = 0; j < m; j++) { const t = t0 + (j + (R() - .5) * .8) / m * 6.283, x = Math.cos(t), z = Math.sin(t), w = du ? .52 + R() * .22 : trung ? .5 + R() * .22 : .56 + R() * .2, l = bk(x, z) * w, y = du ? y0 + (y1 - y0) * (.5 + R() * .3) : y0 + (y1 - y0) * ((trung ? .16 : .24) + ((j * .618) % 1) * .42 + R() * .08), rl = Math.min(D.rx * (du ? .5 : .4) * (.8 + R() * .42), bk(x, z) * 1.1); if (l > .35) K.push([V(G.x + x * l, y, G.z + z * l), rl]); }
    if (!du) K.push([V(G.x + cx * .5 + (R() - .5) * .7 + nr * H * .25, y1 - D.rx * .24, G.z + cz * .5 + (R() - .5) * .7), D.rx * (trung ? .43 : .48)]);
    const thu = () => { for (let lan = 0; lan < 60; lan++) { const [c, rl] = K[Math.floor(R() * K.length)], t = R() * 6.283, v = R() * 2 - 1, q = (.45 + .55 * Math.cbrt(R())) * rl, k = Math.sqrt(1 - v * v), p = V(c.x + Math.cos(t) * k * q, c.y + v * q * (du ? .42 : .8), c.z + Math.sin(t) * k * q), dx = p.x - G.x, dz = p.z - G.z, d = Math.hypot(dx, dz), u = (p.y - y0) / (y1 - y0);
      const e = du ? Math.sqrt(Math.max(.03, 1.04 - .9 * Math.max(0, u) ** 1.6)) : trung ? (u < .3 ? .8 + .2 * Math.sin(Math.max(0, u) / .3 * 1.57) : 1 - .8 * ((u - .3) / .75) ** 1.7) : Math.sqrt(Math.max(.05, 1 - Math.abs(u - .36) ** 2.2 / .43)); if (u > -.06 && u < 1.06 && d < (bk(dx, dz) - D.rc * .5) * e) { p.kh = v * q / rl; return p; } } return null; };
    for (let k = 0; k < D.c; k++) { let tot = null, xa = -1; for (let j = 0; j < 9; j++) { const p = thu(); if (!p) continue; const d = C.reduce((a, c) => Math.min(a, Math.hypot(c[0].x - p.x, (c[0].y - p.y) * 1.25, c[0].z - p.z)), 9); if (d > xa) { xa = d; tot = p; } } if (tot) C.push([tot, D.rc * (.68 + R() * .58)]); }
    K.forEach(([c, rl], j) => vuon(Math.max(0, goc - (j % 3 === 2 ? 1 : 0)), V(c.x, c.y - rl * .2, c.z), 5, du ? .3 : .62));
  }
  // cành nhánh : mỗi chùm nối vào nút gần nhất (ưu tiên nút thấp hơn chùm, xa thân), chùm gần trước
  const thuTu = C.map((c, i) => i).sort((a, b) => C[a][0].distanceTo(G) - C[b][0].distanceTo(G));
  for (const i of thuTu) { const p = C[i][0]; let tot = goc, g = 1e9; for (let j = goc; j < N.length; j++) { const q = N[j].p, d = q.distanceTo(p) + Math.max(0, q.y - p.y + .1) * 1.6; if (d < g) { g = d; tot = j; } } const e = noi(tot, p.clone().add(V(0, -C[i][1] * .15, 0)), N[tot].p.distanceTo(p) > 1.2 ? 3 : 2, .08); C[i][2] = e; for (let k = 0; k < 2; k++) { const t = R() * 6.3; noi(e, p.clone().add(V(Math.cos(t) * C[i][1] * .6, C[i][1] * .2 * R(), Math.sin(t) * C[i][1] * .6)), 1, 0); } }
  // cỡ cành theo số ngọn nuôi
  const con = N.map(() => []); N.forEach((n, i) => n.cha >= 0 && con[n.cha].push(i)); for (let i = N.length - 1; i >= 0; i--) { if (!con[i].length) N[i].w = 1; if (N[i].cha >= 0) N[N[i].cha].w += N[i].w; }
  const W = N[0].w, cb = i => N[i].goc ? r0 * (1 - .28 * i / goc) : Math.max(.011, r0 * .92 * Math.pow(N[i].w / W, L.bk || .46)), di = (i, P, a) => { let j = i, nhon = 0; for (;;) { P.push(N[j].p); const k = con[j].sort((a, b) => N[b].w - N[a].w); if (!k.length) break; for (const z of k.slice(1)) nhanhCho.push([j, z]); j = k[0]; const gap = N[j].cha > goc && N[N[j].cha].cha >= 0 && N[j].p.clone().sub(N[N[j].cha].p).normalize().dot(N[N[j].cha].p.clone().sub(N[N[N[j].cha].cha].p).normalize()) < .3; const het = N[i].goc && !N[j].goc; if (het || gap || P.length > 8 && !N[i].goc) { nhon = gap && !het; nhanhCho.push([N[j].cha, j]); break; } } que.push({ P, a, b: cb(j) * (nhon ? .3 : 1), goc: N[i].goc && i === 0 ? 1 : 0 }); };
  const nhanhCho = []; di(0, [], r0); que[0].b = r0 * .72; while (nhanhCho.length) { const [a, b] = nhanhCho.pop(), P = [N[a].p]; di(b, P, cb(b)); }
  // cành phía nhà bị cưa : vài mẩu cụt
  if (D.chat) for (let i = 0; i < 2 + (R() < .5 ? 1 : 0); i++) { const t = 3.1416 + (R() - .5) * 1.5, a = N[goc - i].p, l = .3 + R() * .35, e = a.clone().add(V(Math.cos(t) * l, l * (.5 + R() * .5), Math.sin(t) * l)), q = r0 * (.34 + R() * .16); que.push({ P: [a.clone(), a.clone().lerp(e, .5).add(V(0, .04, 0)), e], a: q * 1.1, b: q }, { P: [e, e.clone().add(V(Math.cos(t) * .015, .015, Math.sin(t) * .015))], a: q, b: .001 }); }
  return C;
}

// hè chật : cành phía mặt tiền bị chặt, cây vươn ra lòng đường tìm nắng ; cat : chỗ còn lại phía nhà (m)
const hepHe = (d, L, cat) => { const rx = d.rx || T0.rx, ep = Math.min(.9, Math.max(.1, (cat + .15) / rx)); return { ep, lech: (d.lech ?? .12) + .5 * (1 - ep), ngaRa: .16 * (1 - ep), chat: 1 }; };

// ---- dựng một dáng : trả về bốn mức [{ pos, uv, col, idx }]
export function dungMau(L, d, hat, O_, cat = 0) {   // cat : mét, tán chỉ được lùi về phía nhà (−x) chừng đó, phần vượt quá thì bỏ (dáng khác giữ nguyên)
  const R = hatR(hat), V = (x, y, z) => new THREE.Vector3(x, y, z), H = T8, r0 = L.r, D = { ...(L.cum ? 0 : L.moi && !d.tia ? T0 : D0), ...d, ...(cat && !d.tia ? hepHe(d, L, cat) : 0) }, que = [], ngon = [], len1 = V(0, 1, 0);
  // đường cong : điểm đầu, hướng, dài ; keo > 0 vươn lên trời, < 0 rủ
  const cay = (p, h, l, a, b, k, keo, run) => { const P = [p.clone()]; h = h.clone().normalize(); for (let i = 0; i < k; i++) { h.add(V((R() - .5) * run, (R() - .5) * run * .5 + keo / k, (R() - .5) * run)).normalize(); P.push(P[i].clone().addScaledVector(h, l / k)); } que.push({ P, a, b }); return { P, h, b }; };
  const ngang = (t, nghieng) => V(Math.cos(t) * Math.sin(nghieng), Math.cos(nghieng), Math.sin(t) * Math.sin(nghieng));
  const eoNha = h => { const x = h.x + D.lech * .5; return x < 0 ? D.ep + (1 - D.ep) * (1 + x) : 1 + D.lech * x; };   // nhánh về phía nhà ngắn hơn
  const nhanh = (p, h, l, r, cap) => {   // nhánh rồi chẻ tiếp
    const c = cay(p, h, l, r, r * .5, cap ? 3 : 5, (cap ? .25 : D.len) * .9, .34); if (D.cut && !cap) { for (let i = 0; i < 3; i++) ngon.push([c.P[c.P.length - 1].clone().add(V((R() - .5) * .15, -R() * .5, (R() - .5) * .15)), ngang(R() * 6.3, .5 + R() * .5)]); return; }
    if (D.tia && cap === 1) { const e = c.P[c.P.length - 1]; for (let i = 0; i < 5; i++) ngon.push([e.clone().lerp(c.P[1], R() * .6), ngang(R() * 6.3, .2 + R() * 1.1)]); return; }
    const m = cap >= 2 ? 0 : cap ? 3 : 4; if (cap >= 1) for (let i = 1; i < c.P.length; i++) for (let j = 0; j < (cap > 1 ? 2 : 1); j++) ngon.push([c.P[i], c.h.clone().multiplyScalar(.6).add(ngang(R() * 6.3, .3 + R() * 1.3).multiplyScalar(.9)).normalize()]);
    for (let i = 0; i < m; i++) { const q = cap ? 1 + Math.floor(R() * 2) + (i ? 0 : 0) : 1 + i, u = c.P[Math.min(q + (cap ? 1 : 1), c.P.length - 1)], t = R() * 6.283, e = c.h.clone().addScaledVector(V(Math.cos(t), .1 + R() * .3, Math.sin(t)), D.vong === 1 ? .95 : .7).normalize(); nhanh(u, e, l * (.52 + R() * .2) * eoNha(e), r * .5, cap + 1); } };
  let tau = [], chum = null;
  if (L.kieu === 'cau') { const h = H * D.cao, c = cay(V(0, -.05, 0), V((R() - .5) * .08, 1, 0), h, r0 * 1.25, r0 * .62, 9, .02, .035), e = c.P[9]; que.push({ P: [e, e.clone().add(V(0, .7, 0)), e.clone().add(V(0, 1.4, 0))], a: r0 * .74, b: r0 * .36, xanh: 1 }); const g = e.clone().add(V(0, 1.25, 0)); for (let i = 0; i < D.tau; i++) tau.push([g, i * 2.4 + R() * .4, 1.15 - 1.5 * i / D.tau + (R() - .5) * .2, 2.6 + R() * .7]); }
  else if (L.kieu === 'bui_cau') for (let j = 0; j < D.goc; j++) { const t = j * 2.4 + R(), h = H * (.3 + R() * .32), c = cay(V(Math.cos(t) * .3, -.05, Math.sin(t) * .3), V(Math.cos(t) * .28, 1, Math.sin(t) * .28), h, r0 * 1.2, r0 * .7, 5, .05, .08), e = c.P[5]; for (let i = 0; i < D.tau; i++) tau.push([e, i * 2.4 + R() * .5, 1.25 - 1.15 * i / D.tau, 2.1 + R() * .8]); }
  else if (L.cum) ngon.push(...khungBang(L, D, R, V, que));
  else if (L.moi && !D.tia) { chum = dungTan(L, D, R, V, que); const cT = chum.reduce((a, c) => a.add(c[0]), V(0, 0, 0)).divideScalar(chum.length); chum.forEach(([p, rc], ci) => { const ra = p.clone().sub(cT).setY(0).multiplyScalar(.28), sac = R(); for (let i = 0, m = Math.ceil(L.n / chum.length); i < m; i++) { const t = i * 2.4 + ci, u = 1 - (i + .5) / m * 1.45, k = Math.sqrt(Math.max(0, 1 - u * u)), h = V(Math.cos(t) * k, u, Math.sin(t) * k), q = p.clone().add(V(h.x * rc * .62, h.y * rc * .42, h.z * rc * .62)); ngon.push([q, h.clone().add(ra).add(V(0, .22, 0)).normalize(), p.kh === undefined ? u : u * .75 + p.kh * .55, sac]); } });
    if (L.re) {   // đa, si : rễ phụ ôm quanh thân, xoè ở gốc ; rễ buông từ cành, có chỗ chụm đôi chụm ba, cái chạm đất cái chưa
      const than = que[0].P, hc = H * D.the, tim = y => { const u = Math.min(6.99, Math.max(0, (y + .08) / (hc + .08) * 7)), i = Math.floor(u); return than[i].clone().lerp(than[Math.min(than.length - 1, i + 1)], u - i); };
      for (let i = 0; i < 11; i++) { const t = i / 11 * 6.283 + R() * .4, g = r0 * (1.75 + R() * .9), h = hc * (.55 + R() * .5), P = []; for (let k = 0; k <= 5; k++) { const u = k / 5, a = t + (R() - .5) * .3 + u * .5, q = tim(u * h), c = r0 * .82 + (g - r0 * .82) * (1 - u) ** 2.6; P.push(V(q.x + Math.cos(a) * c, u * h - .06, q.z + Math.sin(a) * c)); } que.push({ P, a: r0 * (.24 + R() * .22), b: r0 * .13 }); }
      const canh = que.filter(e => !e.goc && e.a > .035 && e.P.some(p => p.y > hc * .95)).flatMap(e => e.P).filter(p => { const d = Math.hypot(p.x, p.z); return d > .5 && d < 1.9 && p.y > hc * .9; });
      if (canh.length) for (let i = 0; i < 9; i++) { const c = canh[Math.floor(R() * canh.length)], cham = R() < .5, m = 1 + Math.floor(R() * 3); for (let j = 0; j < m; j++) { const x = c.x + (R() - .5) * .3, z = c.z + (R() - .5) * .3, y1 = cham ? -.05 : c.y * (.25 + R() * .45), P = []; for (let k = 0; k <= 4; k++) { const u = k / 4; P.push(V(x + (c.x - x) * (1 - u) + (R() - .5) * .1, c.y + (y1 - c.y) * u, z + (c.z - z) * (1 - u) + (R() - .5) * .1)); } que.push({ P, a: cham ? .03 + R() * .03 : .028, b: cham ? .04 + R() * .04 : .008 }); } }
    } }
  else if (D.kieu === 'nam') {   // hoàng nam : nón hẹp, nhọn, lá dài rủ sát thân từ gần gốc
    cay(V(0, -.08, 0), V(0, 1, 0), H * .95, r0, .02, 8, .02, .02); que[0].goc = 1; const m = 150;
    for (let i = 0; i < m; i++) { const u = (i + R()) / m, v = 1 - Math.pow(1 - u, .8), t = i * 2.4 + R() * .6, g = H * D.rong * Math.min(1, .55 + v * 2.2) * (1.05 - v) ** .6 * (.62 + R() * .38), y = H * ((D.the === .42 ? .05 : D.the) + .06 + (.9 - (D.the === .42 ? .05 : D.the)) * v); ngon.push([V(Math.cos(t) * g, y, Math.sin(t) * g), V(Math.cos(t) * .5, v > .93 ? 1 : -1, Math.sin(t) * .5).normalize()]); } }
  else {
    const cot = D.kieu === 'cot', hc = H * (cot ? .97 : D.the), c = cay(V(0, -.08, 0), V((R() - .4) * D.cong * 2, 1, (R() - .5) * D.cong * 2), hc, r0, cot ? r0 * .15 : r0 * .72, cot ? 12 : 7, D.cong * .8, D.cong * .9 + .04), n = c.P.length - 1; que[0].goc = 1;
    if (cot) { const m = L.la === 'hoang_nam' ? 60 : 34; for (let i = 0; i < m; i++) { const u = D.the + (1 - D.the) * ((i + R()) / m), f = u * n, k = Math.min(n - 1, Math.floor(f)), p = c.P[k].clone().lerp(c.P[k + 1], f - k), v = (u - D.the) / (1 - D.the), rg = H * D.rong * (D.chop ? 1 - v * .93 : Math.sin(Math.PI * (.16 + .82 * v)) ** .7) * (.75 + R() * .5), t = i * 2.4 + R(), e = ngang(t, L.ru === 1 ? 1.7 : .95 + .4 * (1 - v)); const q = cay(p, e, rg * eoNha(e), r0 * .22 * (1.1 - v), r0 * .06, 3, L.ru === 1 ? -.5 : .35, .3); for (let j = 1; j < 4; j++) { ngon.push([q.P[j], q.h.clone().add(ngang(R() * 6.3, 1).multiplyScalar(.7)).normalize()]); if (R() < .6) ngon.push([q.P[j], ngang(R() * 6.3, .7 + R() * .6)]); } } }
    else {
      const tangs = D.tangs ?? (L.tang ? 2 : 0), e = c.P[n], nga = D.nga * Math.PI / 180;
      if (tangs) { const g = cay(e, c.h, H * (.9 - D.the), r0 * .7, r0 * .14, 7, D.cong * .4, D.cong * .7 + .05); for (let k = 0; k < tangs; k++) { const u = k / tangs * 6.2, i = Math.floor(u), p = g.P[i].clone().lerp(g.P[Math.min(7, i + 1)], u - i), tl = 1 - .62 * k / tangs, m = Math.max(3, D.nh - (k > 1 ? 1 : 0)), t0 = R() * 6; for (let j = 0; j < m; j++) { const h = ngang(t0 + (j + R() * .5) / m * 6.283, nga * (.85 + R() * .25) * (1 - .25 * k / tangs)); nhanh(p, h, H * D.dai * tl * (.72 + R() * .4) * eoNha(h), r0 * .42 * tl, L.la === 'la_nho' ? 1 : 0); } } nhanh(g.P[7], len1, H * .14, r0 * .14, 1); }
      else { const t0 = R() * 6; for (let j = 0; j < D.nh; j++) { const h = ngang(t0 + (j + R() * .55) / D.nh * 6.283, nga * (.7 + R() * .5)); nhanh(e.clone().lerp(c.P[n - 1], R() * .7), h, H * D.dai * (.78 + R() * .4) * eoNha(h), r0 * (.62 - .05 * D.nh + R() * .1), 0); } }
    }
  }
  // cây sát nhà : bỏ chùm lá, tàu lá, khúc cành vượt mặt nhà ; tiLe : phần lá còn lại, để bớt tam giác theo
  let tiLe = 1; const tamTan = ngon.length ? ngon.map(e => e[0]) : null;
  if (cat) {
    const n0 = ngon.length || 1, giu = ngon.filter(([p, h]) => p.x + Math.min(0, h.x) * L.co * .55 > .2 - cat); tiLe = giu.length / n0; ngon.splice(0, 1e9, ...giu); tau = tau.filter(([p, t, , l]) => p.x + Math.cos(t) * l * .8 > -cat);
    for (let i = que.length - 1; i >= 0; i--) { const e = que[i], P = e.P; if (e.goc) continue; const k = P.findIndex(p => p.x < -cat + e.a); if (k < 0) continue; if (k === 0) { que.splice(i, 1); continue; } const a = P[k - 1], b = P[k], u = (a.x + cat - e.a) / (a.x - b.x || 1); e.b = e.a + (e.b - e.a) * (k - 1 + u) / (P.length - 1); e.P = [...P.slice(0, k), a.clone().lerp(b, Math.max(.05, u))]; }
  }
  // gom tán, chia mức
  let y0 = 1e9, y1 = 0; const tr = V(0, 0, 0); for (const p of tamTan || []) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); tr.add(p); } tr.divideScalar(tamTan?.length || 1); let rg = .5; for (const p of tamTan || []) rg = Math.max(rg, Math.hypot(p.x - tr.x, p.z - tr.z));
  const tron = ngon.map(e => [R(), e]).sort((a, b) => a[0] - b[0]).map(e => e[1]), muc = [], u8 = (o, dem = 2.5) => { const x = o % 8 * 256 + dem, y = Math.floor(o / 8) * 256 + dem, w = 256 - 2 * dem; return [x / 2048, y / 2048, w / 2048]; };
  for (const [iv, [ty, to]] of [[1, 1], [.42, 1.42], [.16, 2.1], [.05, 3.1]].entries()) {
    const Q = hatR(hat + 5 + iv), P = [], U = [], C = [], I = [], dinh = (p, u, v, k, m = 1, sac = .5) => { P.push(p.x * M, p.y * M, p.z * M); U.push(u, v); const g = Math.max(0, Math.min(1, k)); const g2 = Math.pow(g, 2.2) * 255; C.push(g2 * (m === 1 ? .92 + .08 * sac : .78), g2 * (m === 1 ? .84 + .08 * sac : 1), g2 * (m === 1 ? .97 - .1 * sac : .6)); return P.length / 3 - 1; };
    // thân cành : ống, vỏ cây lặp gương theo chiều dài
    const [vx, vy, vw] = u8(O_.vo[L.vo], 1);
    que.forEach((e, qi) => { const beMin = (L.cum ? [0, .015, .035, .08] : [.012, .028, .055, .1])[iv]; if (e.a < beMin) return; const m = [e.a > .09 ? 9 : e.a > .04 ? 6 : L.cum && e.a < .022 ? 3 : 4, e.a > .08 ? 6 : 4, 4, 3][iv], buoc = iv < 1 ? (L.cum && e.a < .012 ? 2 : 1) : iv < 2 ? 2 : 99, S = e.P.filter((_, i) => i % buoc === 0 || i === e.P.length - 1); if (iv > 1 && !e.goc) S.splice(1, S.length - 2); const n = S.length - 1, K = []; let Xt = null;
      for (let i = 0; i <= n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], d = b.clone().sub(a).normalize(), X = Xt ? Xt.clone().addScaledVector(d, -Xt.dot(d)) : V(d.y, -d.x, 0); if (X.lengthSq() < 1e-4) X.set(0, d.z, -d.y); X.normalize(); Xt = X; const Y = d.clone().cross(X); let r = e.a + (e.b - e.a) * i / n; const goc = e.goc && i === 0; for (let j = 0; j <= m; j++) { const t = j / m * 6.2832, k = r * (goc ? 1.55 + .3 * Math.sin(t * 3 + hat) : 1) * (1 + .06 * Math.sin(t * 2 + i)), p = S[i].clone().addScaledVector(X, Math.cos(t) * k).addScaledVector(Y, Math.sin(t) * k); K.push(dinh(p, vx + vw * (j / m), vy + vw * (i & 1 ? .02 : .98), (.86 + .22 * Math.cos(t - 1)) * (e.goc ? 1 : .86) * (p.y > y0 + .5 ? .82 : 1), e.xanh ? 2 : 1)); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; I.push(K[a], K[a + 1], K[a + m + 2], K[a], K[a + m + 2], K[a + m + 1]); } });
    if (iv < 2 && L.kieu !== 'bui_cau') { const c0 = dinh(V(0, .05, 0), vx + vw * .5, vy + vw * .5, .5), K = []; for (let i = 0; i < 9; i++) { const t = i * .69813 + .2, r = (.36 + .1 * Math.sin(i * 2.7 + hat)) * (r0 > .1 ? 1.15 : .8); K.push(dinh(V(Math.cos(t) * r, .015, Math.sin(t) * r), vx + vw * (.5 + .45 * Math.cos(t)), vy + vw * (.5 + .45 * Math.sin(t)), .46)); } for (let i = 0; i < 9; i++) I.push(c0, K[(i + 1) % 9], K[i]); }   // đất quanh gốc
    if (L.coc && iv < 2) { const [cx, cy, cw] = u8(O_.vo[3], 1); for (let i = 0; i < 3; i++) { const t = i * 2.1 + .4, a = V(Math.cos(t) * .62, 0, Math.sin(t) * .62), b = V(Math.cos(t) * -.05, 2.3, Math.sin(t) * -.05), w = .028; for (const [ex, ez] of [[1, 0], [0, 1]]) { const k = [[a, -1], [a, 1], [b, 1], [b, -1]].map(([p, s], j) => dinh(V(p.x + ex * s * w, p.y, p.z + ez * s * w), cx + (s > 0 ? .02 : 0), cy + (j > 1 ? cw : 0), .95)); I.push(k[0], k[1], k[2], k[0], k[2], k[3]); } } }
    // cành lá : tấm có gốc ở cành, ngọn hướng ra ngoài, gập giữa cho cong ; càng vào trong, càng thấp càng tối
    const tamLa = (p, h, co, o, k, ru, lat, sac, A0) => { const [x, y, w] = u8(o); h = h.clone(); const A = A0 || h.clone().cross(V(Q() - .5, Q() - .5, Q() - .5)).normalize(), h2 = h.clone().add(V(0, -ru, 0)).normalize(), g = p.clone().addScaledVector(h, co * .5), n = g.clone().addScaledVector(h2, co * .5), b = co * .5, l = lat ? -1 : 1, q = (c, s, v, kk) => dinh(c.clone().addScaledVector(A, s * b), x + w * (s * l + 1) / 2, y + w * (1 - v), kk, 1, sac);
      if (iv === 0 && !chum) { const k0 = [q(p, -1, 0, k * .8), q(p, 1, 0, k * .8), q(g, 1, .5, k), q(g, -1, .5, k), q(n, 1, 1, k * 1.1), q(n, -1, 1, k * 1.1)]; I.push(k0[0], k0[1], k0[2], k0[0], k0[2], k0[3], k0[3], k0[2], k0[4], k0[3], k0[4], k0[5]); } else { const k0 = [q(p, -1, 0, k * .84), q(p, 1, 0, k * .84), q(n, 1, 1, k * 1.08), q(n, -1, 1, k * 1.08)]; I.push(k0[0], k0[1], k0[2], k0[0], k0[2], k0[3]); } };
    const N = Math.min(Math.round((D.cut ? L.n : L.n * ty) * tiLe), D.cut ? Math.round(ngon.length * 2) : 1e9), o = O_[L.la], sang = p => { const ho = Math.min(1, Math.hypot(p.x - tr.x, p.z - tr.z) / rg), cao = (p.y - y0) / (y1 - y0 + .01); return .40 + .30 * cao ** 1.2 + .26 * ho * (.6 + .4 * cao); };
    if (L.cum) (L.ve || veCum)({ iv, ngon: tron, D0: D, o: O_, u8, dinh, I, Q, V });
    else if (tron.length) for (let i = 0; i < N; i++) { const [p, h0] = tron[i % tron.length], h = chum ? h0.clone().add(V((Q() - .5) * .6, (Q() - .5) * .5 - (L.ru || 0) * .5, (Q() - .5) * .6)).normalize() : h0.clone().add(V((Q() - .5) * .9, (Q() - .4) * .7 - (L.ru || 0) * .6, (Q() - .5) * .9)).normalize(), s = L.co * (D.tia ? .85 : 1) * to * (.72 + Q() * .5), g = p.clone().add(V((Q() - .5) * .4, (Q() - .5) * .35, (Q() - .5) * .4)).addScaledVector(h, -s * .3); if (chum) { const ho = Math.min(1, Math.hypot(p.x - tr.x, p.z - tr.z) / rg), cao = (p.y - y0) / (y1 - y0 + .01), u = tron[i % tron.length][2]; let h1 = h, A0 = null, tam = p.clone().addScaledVector(h, -s * .34); if (i % 5 < 3) { const t = V(Q() - .5, .25 + Q() * .5 - (L.ru || 0) * 1.6, Q() - .5); t.addScaledVector(h, -t.dot(h) * .85).normalize(); h1 = t; A0 = t.clone().cross(h).normalize(); tam = p.clone().addScaledVector(h, Q() * .2).addScaledVector(t, -s * .5); }
      tamLa(tam, h1, s, o[Math.floor(Q() * o.length)], (.68 + .29 * Math.max(-1, Math.min(1, u)) + .12 * cao + .09 * ho) * (.9 + Q() * .2), (L.ru || 0) + .08 + Q() * .3, Q() < .5, tron[i % tron.length][3], A0); } else tamLa(g, h, s, o[Math.floor(Q() * o.length)], sang(p) * (.94 + Q() * .3), (L.ru || 0) * .9 + .12 + Q() * .35, Q() < .5); }
    if (L.hoa && iv < 3) { const oh = O_[L.hoa], T = tron.filter(([p]) => p.y > y0 + (y1 - y0) * (L.hoa === 'muong_hoa' ? .3 : .5) || Math.hypot(p.x - tr.x, p.z - tr.z) > rg * .7).filter(e => !chum || L.hoa === 'bang_lang_hoa' || e[2] > .1), n = Math.round([34, 22, 10][iv] * (L.it || 1) * (D.it ?? 1)); if (T.length) for (let i = 0; i < n; i++) { const [p, h0] = T[Math.floor(Q() * T.length)], s = (L.cohoa || .8) * (.8 + Q() * .5) * (1 + iv * .3), v = L.hoa === 'muong_hoa', h = v ? V((Q() - .5) * .5, -1, (Q() - .5) * .5).normalize() : h0.clone().add(V(0, .9, 0)).normalize(); tamLa(v ? p.clone().addScaledVector(h0, .5).add(V(0, s * .75, 0)) : p.clone().addScaledVector(h, L.hoa === 'phuong_hoa' ? .2 : .25), h, s, oh[Math.floor(Q() * oh.length)], 1.02, 0, Q() < .5); } }
    if (L.chuoi && D.no && iv < 3 && tron.length) { const [x, y, w] = u8(O_.phuong_hoa[0]); for (let i = 0; i < [90, 60, 26][iv]; i++) { const [p] = tron[Math.floor(Q() * tron.length)], t = Q() * 6.3, b = [.035, .055, .1][iv], l = .5 + Q() * .5, a = Math.cos(t) * b, c = Math.sin(t) * b, k = [dinh(V(p.x - a, p.y - .3, p.z - c), x + w * .3, y + w * .3, .95), dinh(V(p.x + a, p.y - .3, p.z + c), x + w * .6, y + w * .3, .95), dinh(V(p.x + a, p.y - .3 - l, p.z + c), x + w * .6, y + w * .7, .9), dinh(V(p.x - a, p.y - .3 - l, p.z - c), x + w * .3, y + w * .7, .9)]; I.push(k[0], k[1], k[2], k[0], k[2], k[3]); } }   // chuỗi hoa đỏ rủ của lộc vừng
    // tàu cau, dừa : bốn đoạn cong xuống, hai nửa phiến gập chữ V
    if (iv < 3 || tau.length) tau.filter((_, i) => iv < 2 || i % 2 === 0).forEach(([p, t, a, l], ti) => { const [x, y, w] = u8(O_.cau[ti % 2]), ra = V(Math.cos(t), 0, Math.sin(t)), be = V(-Math.sin(t), 0, Math.cos(t)), k = iv < 2 ? 4 : 2, rong = l * .27 * (iv < 2 ? 1 : 1.5), G = [p.clone()]; let g = a; for (let i = 0; i < k; i++) { G.push(G[i].clone().addScaledVector(ra, Math.cos(g) * l / k).add(V(0, Math.sin(g) * l / k, 0))); g -= 1.7 / k; }
      for (const s of [-1, 1]) for (let i = 0; i < k; i++) { const q = (j, m) => dinh(G[j].clone().addScaledVector(be, m * s * rong).add(V(0, -m * rong * .45, 0)), x + w * (.5 + s * m * .5), y + w * (1 - j / k), .78 + .2 * j / k), e = [q(i, 0), q(i, 1), q(i + 1, 1), q(i + 1, 0)]; I.push(e[0], e[1], e[2], e[0], e[2], e[3]); } });
    muc.push({ P, U, C, I });
  }
  // cỡ thật của mẫu : cao = đỉnh lá, tán = bề rộng ở phân vị 95
  const Pm = muc[0].P; let cao = 0; const X = []; for (let i = 0; i < Pm.length; i += 3) { cao = Math.max(cao, Pm[i + 1] / M); X.push(Math.hypot(Pm[i], Pm[i + 2]) / M); } X.sort((a, b) => a - b); const pv = (k, d) => { const Y = []; for (let i = 0; i < Pm.length; i += 3) Y.push(d * Pm[i + k] / M); return Y.sort((a, b) => a - b)[Math.floor(Y.length * .985)]; }; return { muc, cao, tan: 2 * X[Math.floor(X.length * .93)], sau: pv(0, -1), ben: Math.max(pv(2, 1), pv(2, -1)) };
}

// ---- gió : cả cây đung đưa nhẹ (càng cao càng nhiều, mỗi cây một nhịp, thỉnh thoảng có cơn mạnh hơn), chùm lá rung thêm ; tính trong shader nên không thêm tam giác, không thêm lần vẽ.
// Chỉ cho lưới gộp cây phố (USE_BATCHING) : chậu cây, dây leo dùng chung vật liệu thì đứng yên. Vỏ cây (hàng ô 5, 6 của tờ lá) không rung.
const GIO = { value: 0 }, GIO_K = { value: 1 };
export const gioCay = { bat: v => { GIO_K.value = v ? 1 : 0; }, U: { t: GIO, k: GIO_K } };
function ganGio(m) {
  const cu = m.onBeforeCompile, k = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { cu?.call(m, sh, r); sh.uniforms.uGio = GIO; sh.uniforms.uGioK = GIO_K;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uGio, uGioK;').replace('#include <project_vertex>', `
#if defined(USE_BATCHING) && defined(USE_MAP)
{ vec3 g = batchingMatrix[3].xyz; float xa = distance(g.xz, cameraPosition.xz), gan = 1. - smoothstep(3500., 6000., xa); if (gan > 0. && uGioK > 0.) {
  float ph = dot(g.xz, vec2(.0031, .0047)), h = max(0., position.y - 60.) / 255., con = .55 + .45 * sin(uGio * .23 + g.x * .00021) * sin(uGio * .37 + g.z * .00017);
  vec2 lay = vec2(sin(uGio * 1.05 + ph) + .45 * sin(uGio * 2.3 + ph * 1.7 + position.z * .012), .7 * sin(uGio * .83 + ph * 1.3) + .4 * sin(uGio * 1.9 + position.x * .012));
  vec3 d = vec3(lay.x, 0., lay.y) * h * h * 3.4 * con; d.y += sin(uGio * 1.4 + ph + position.x * .02 + position.z * .017) * h * 1.3 * con;
  bool vo = vMapUv.y > .75 || (vMapUv.y > .625 && vMapUv.x > .374 && vMapUv.y < .75) ; vo = vo && !(vMapUv.y > .75 && (vMapUv.x > .124 || vMapUv.y > .875));
  if (!vo) d += vec3(sin(uGio * 4.1 + position.y * .11 + position.x * .07), sin(uGio * 4.9 + position.z * .09), cos(uGio * 3.7 + position.x * .1)) * .9 * con;
  transformed += d * uGioK * gan; } }
#endif
#include <project_vertex>`);
    // lá thu nhỏ theo khoảng cách không bị rụng dần (mipmap làm alpha loãng)
    sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', `#ifdef USE_MAP
{ vec2 q = vMapUv * vec2(textureSize(map, 0)), a = dFdx(q), b = dFdy(q); diffuseColor.a *= 1. + .1 * max(0., .5 * log2(max(dot(a, a), dot(b, b)))); }
#endif
#include <alphatest_fragment>`); };
  m.customProgramCacheKey = () => k.call(m) + '_gio'; return m;
}

// bụi rậm ven đường ray, bờ sông : lá sát đất, tán tròn thấp (cao 1 đến 3 m)
LOAI.cay_bui = { ...LOAI.long_nao_cu, co: 1.7, n: 190, r: .05, vo: 0, dang: [{ the: .1, nh: 5, rx: 4.4, day: .06, c: 17, rc: 1.35, hinh: 'cau' }, { the: .08, nh: 6, rx: 5, day: .04, c: 19, rc: 1.3, hinh: 'cau', lech: .2 }, { the: .14, nh: 4, rx: 3.8, day: .06, c: 15, rc: 1.35, hinh: 'trung', cong: .1 }] };
// ---- loài khi chưa đọc được trên ảnh (cây tự rải ngoài vùng khảo sát) : theo kiểu cũ 0, 1, 2 của via.json
const TU_RAI = [['sau', 'bang_dai_loan', 'hoa_sua', 'bang_lang', 'sao_den', 'xoai'], ['long_nao', 'sau', 'nhan', 'bang', 'xa_cu', 'bang_lang_hoa'], ['cay_non', 'bang_lang', 'xoai', 'nhan', 'cay_non']];
// V.that : [x, y, loài, cao m, tán m, độ dày 0-2, _, { h hướng ra đường (độ, map), n [nghiêng đông, bắc] m trên m, d dáng, g hệ số thân, nhe 1 : rừng cây dày (công viên hồ), mọi ngưỡng đổi mức gần lại 2,2 lần }] ; phần cuối có thể thiếu (cây các file cong_trinh thêm vào)
// cây đo riêng theo ảnh LE gửi : [loài, cao, tán] ; gốc ở chỗ đã khảo sát (via.json)
const CAY_DO = { '-14899,-8851': ['bang_to', 14.5, 12], '-12397,-11077': ['bang_goc', 10.5, 10], '-56154,-49206': ['bang_xoe', 12, 12], '-64560,-21326': ['sau_nga', 7.6, 8], '-63526,-28728': ['sau_lech', 10, 8] };   // Lê Lợi, cạnh Hiệu sách Nhân dân : đo bằng cửa sổ của hiệu sách ; góc Quang Trung, Nguyễn Du ; góc Lê Thanh Nghị, Trường Chinh
const DANG = new Map(); for (const k in SOAT) for (let i = 0; i < SOAT[k].length; i += 2) DANG.set(SOAT[k][i] + ',' + SOAT[k][i + 1], k);   // dáng từng cây thật đã xem ảnh
export function trongCay(V, { vl, them, maxAniso, HE, MOBILE }) {
  const { la2, o2: O_ } = V.mauThat; la2.flipY = false; la2.colorSpace = THREE.SRGBColorSpace; la2.anisotropy = Math.min(4, maxAniso); la2.needsUpdate = true; const cu0 = V.mauThat.la; cu0.flipY = false; cu0.colorSpace = THREE.SRGBColorSpace; cu0.anisotropy = la2.anisotropy; cu0.needsUpdate = true;   // tờ lá cũ : cây già nhà thờ, sân uỷ ban
  const vat = vl(new THREE.MeshBasicMaterial({ map: la2, vertexColors: true, alphaTest: .32, side: THREE.DoubleSide }), 1.12), kho = new Map(), ds = [], luoi = [];
  // nhà đủ cao để tán đâm vào : ô lưới 800 → [mins, maxs, các mặt đứng]
  const ON = 800, oNha = new Map(); for (const [lo, hi, mat] of V.khoiNha || []) { if (hi[2] < HE + 80 || lo[2] > HE + 900 || Math.min(hi[0] - lo[0], hi[1] - lo[1]) < 30 || Math.max(hi[0] - lo[0], hi[1] - lo[1]) < 60) continue; const e = [lo, hi, mat.filter(q => !q[2])]; for (let i = Math.floor((lo[0] - 240) / ON); i <= Math.floor((hi[0] + 240) / ON); i++) for (let j = Math.floor((lo[1] - 240) / ON); j <= Math.floor((hi[1] + 240) / ON); j++) { const k = i + ',' + j; (oNha.get(k) || oNha.set(k, []).get(k)).push(e); } }
  const nhaGan = (x, y, cao, R) => { const kq = []; for (const [lo, hi, mat] of oNha.get(Math.floor(x / ON) + ',' + Math.floor(y / ON)) || []) { if (x < lo[0] - R || x > hi[0] + R || y < lo[1] - R || y > hi[1] + R) continue; let d = -1e9, m = null; for (const q of mat) { const v = q[0] * x + q[1] * y - q[3]; if (v > d) { d = v; m = q; } } if (d < 0 ? lo[2] < HE + 60 : d < R && hi[2] > HE + cao * M * .42 + 20 && lo[2] < HE + cao * M) kq.push([d, m[0], m[1]]); } return kq.sort((a, b) => a[0] - b[0]); };
  const MUC_CAT = [.4, 1, 1.7, 2.5], dem = { trongNha: 0, cat: 0, bop: 0 };
  const lay = (k, d, cat = 0) => { const L = LOAI[k], i = d % L.dang.length, key = k + i, kc = cat ? key + '|' + cat : key; let m = kho.get(kc); if (!m) { m = dungMau(L, L.dang[i], key.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), O_, cat); const nheHon = MOBILE && L.cum; m.id = m.muc.slice(nheHon ? 1 : 0).map(g => luoi.push(g) - 1); if (nheHon) m.id.unshift(m.id[0]); kho.set(kc, m); } return m; };
  ganGio(vat);
  const m4 = new THREE.Matrix4();
  const trong = (x, y, loai, cao, tan, day, e, r) => {
    const soat = DANG.get(e.cu || x + ',' + y); if (soat) { loai = soat; if (loai === 'giay_hong') { cao = 4.4; tan = 3.4; } else if (loai === 'cay_chau') { loai = 'nhan'; cao = 3.6; tan = 2.6; } else if (loai === 'cha_la') cao = Math.min(cao, 5.5); }
    if (CAY_DO[x + ',' + y]) [loai, cao, tan] = CAY_DO[x + ',' + y];
    if (loai === 'bang' && !e.xanh && r * 61 % 1 < .3) loai = 'bang_do';   // chừng ba phần mười số bàng đang mùa lá đỏ, tán thưa ; giữ một cây xanh : { xanh: 1 }
    // bàng trên vỉa hè : cao 10,5 đến 12 m, thân ngả ra lòng đường, tán gọn 6 đến 7 m (cây non giữ cỡ đo) ; bàng ở sân, công viên, bờ hồ : dáng xòe rộng
    let gD = e.h; if (loai === 'bang' || loai === 'bang_do') { if (gD === undefined) { const q = nhaGan(x, y, cao, 4 * M)[0]; if (q && q[0] > 0) gD = Math.atan2(q[2], q[1]) * 180 / Math.PI; } if (gD === undefined) loai = loai === 'bang' && cao >= 11 ? 'bang_co' : loai + '_rong';
      else if (!soat && loai === 'bang' && cao >= 7.5 && r * 37 % 1 < .5 && !nhaGan(x, y, cao, 4.5 * M).length) { loai = 'bang_tang'; cao = 9.3 + r * 71 % 1; }   // hè rộng, xa nhà : một nửa là cây tán xếp tầng
      else if (cao >= 7.5) cao = Math.max(cao > 12 ? 12 : cao, 10.5 + (r * 71 % 1)); }
    // sấu : trên hè dáng phố ngả ra đường, cây cao tán rộng thành vòm ; ở sân, công viên tán tròn thấp, cây lớn thành cổ thụ ; nhỏ là cây non, cây giống
    if (loai === 'sau') { if (gD === undefined) { const q = nhaGan(x, y, cao, 4 * M)[0]; if (q && q[0] > 0) gD = Math.atan2(q[2], q[1]) * 180 / Math.PI; }
      loai = soat ? 'sau' : cao < 3 ? 'sau_giong' : cao >= 11.5 && tan >= 8.5 ? (gD === undefined && r * 29 % 1 < .6 ? 'sau_co' : 'sau_vom') : cao < 5 || r * 29 % 1 < .1 ? 'sau_non' : cao < 7.2 && r * 43 % 1 < .5 ? 'sau_tron' : gD === undefined ? (r * 43 % 1 < .4 ? 'sau_day' : 'sau_san') : 'sau'; }
    if (!soat) { if (loai === 'sao_den' && cao > 8.5 && r * 43 % 1 < .5) loai = 'sao_rong'; else if (loai === 'xa_cu' && cao < 8.5) loai = 'xa_cu_tia'; }
    // phượng : phần nở rộ, phần thưa ; xoài : phần ra đọt non ; cây ngả thì ngả ra xa nhà gần nhất
    if (loai === 'phuong') loai = cao < 6.5 || r * 29 % 1 < .12 ? 'phuong_thua' : r * 29 % 1 < .42 ? 'phuong_hoa' : 'phuong'; else if (loai === 'xoai' && r * 29 % 1 < .2) loai = 'xoai_dot';
    if (gD === undefined && LOAI[loai]?.ve && !/^sau/.test(loai)) { const q = nhaGan(x, y, cao, 4 * M)[0]; if (q && q[0] > 0) gD = Math.atan2(q[2], q[1]) * 180 / Math.PI; }
    const L = LOAI[loai]; if (!L) return; const dg = e.d ?? Math.floor(r * 97); let id = 0; const m = lay(loai, dg), sy = cao / m.cao, sx = (L.khung ? sy * Math.min(1.18, Math.max(.9, tan / m.tan / sy)) : L.dang[0].H ? sy : Math.min(sy * 1.7, Math.max(sy * .5, tan / m.tan))) * (.95 + .1 * (r * 13 % 1)), sz0 = sx * (.86 + .3 * (r * 31 % 1)) * (r * 7 % 1 < .5 ? -1 : 1), n = e.n ? [...e.n] : [(r * 17 % 1 - .5) * .09, (r * 23 % 1 - .5) * .09];
    let g = (gD !== undefined ? gD + (r - .5) * 46 : r * 360) * Math.PI / 180, sz = sz0; id = m.id;
    // cây sát nhà : quay lưng vào tường, tán cắt bằng mặt nhà ; gốc nằm trong nhà thì bỏ ; nhà thứ hai bên hông thì bóp ngang
    const gan = nhaGan(x, y, cao, Math.max(m.sau * sx, m.ben * Math.abs(sz0)) * M); if (gan.length) {
      const [d0, nx, ny] = gan[0]; if (d0 < 0) { dem.trongNha++; return; }
      const cho = (d0 / M - .4) / sx; if (cho < m.sau) { const day = L.cum, k = (day ? [.4, 1.7] : MUC_CAT).findLast(q => q <= cho) ?? MUC_CAT[0]; id = lay(loai, day && (m.cao > 11 || L.ve && !/^(sau|bang)/.test(loai)) ? 0 : dg % L.dang.length % 2, k).id; g = Math.atan2(ny, nx) + (r - .5) * .1; dem.cat++; const v = n[0] * nx + n[1] * ny; if (v < 0) { n[0] -= v * nx; n[1] -= v * ny; } }
      const b = gan.find(q => Math.abs(q[1] * Math.cos(g) + q[2] * Math.sin(g)) < .6); if (b) { const w = Math.max(.45, (b[0] / M - .1) / (m.ben * Math.abs(sz))); if (w < 1) { sz *= w; dem.bop++; } }
    }
    const c = Math.cos(g), s = Math.sin(g);
    // trục x mẫu → (c, s) trên bản đồ (z = -y) ; nghiêng : đẩy ngang theo chiều cao
    m4.set(c * sx, n[0] * sy, s * sz, x, 0, sy, 0, HE - 2, -s * sx, -n[1] * sy, c * sz, -y, 0, 0, 0, 1);
    const f = .9 + (r * 41 % 1) * .2, v = (r * 53 % 1 - .5) * .14, q = SAC[loai] || [1, 1, 1]; ds.push({ x, y, k: loai, h: cao * M, m: m4.clone(), id, c: [f * (1 + v) * q[0], f * q[1], f * (1 - v * .9) * q[2]], thua: day < 1 ? 1 : 0, nhe: e.nhe || 0, lon: L.cum ? 1.7 : 1 });
  };
  const ng = (x, y, k) => { const v = Math.sin(x * 12.9898 + y * 78.233 + k) * 43758.5453; return v - Math.floor(v); };
  for (const [x, y, k, cao, tan, day, , e] of V.that || []) trong(x, y, k, cao, tan, day, e || {}, ng(x, y, 1));
  for (const [x, y, k, r] of V.cay) { const q = ng(x, y, r), B = TU_RAI[k] || TU_RAI[0], l = B[Math.floor(ng(x, y, 3) ** 1.3 * B.length)], cao = [5.8, 6.8, 4.4][k] * (.75 + ng(x, y, 5) * .75) * (l === 'xa_cu' ? 1.4 : l === 'cay_non' ? .85 : 1); trong(x, y, l, cao, cao * (.55 + ng(x, y, 7) * .35), 2, {}, q); }
  // lưới gộp
  let nv = 0, ni = 0; for (const g of luoi) { nv += g.P.length / 3; ni += g.I.length; }
  const MAX = Math.min(ds.length, MOBILE ? 2200 : 4200), B = new THREE.BatchedMesh(MAX, nv, ni, vat); B.name = 'cay_pho'; B.sortObjects = true; B.frustumCulled = false;
  let uN = 0, uX = 1;
  const GID = luoi.map(({ P, U, C, I }) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(Uint16Array.from(U, u => { if (u < 0) { uN = Math.min(uN, u); return 0; } if (u > 1) { uX = Math.max(uX, u); return 65535; } return Math.round(u * 65535); }), 2, true)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(C), 3, true)); g.setIndex(I); return B.addGeometry(g); }); luoi.length = 0; if (uN < -.001 || uX > 1.001) console.warn('cây phố : uv ngoài tờ', uN, uX);   // uv gói 16 bit cho nhẹ bộ nhớ
  const mau = new THREE.Color(); for (let i = 0; i < MAX; i++) { B.addInstance(GID[0]); B.setColorAt(i, mau.setRGB(1, 1, 1)); B.setVisibleAt(i, false); }
  // ô lưới để tìm cây gần
  const O = 3000, o = new Map(); for (const e of ds) { const k = Math.floor(e.x / O) + ',' + Math.floor(e.y / O); (o.get(k) || o.set(k, []).get(k)).push(e); }
  // ô 30 m cho phép bỏ vẽ cây bị nhà che (che_khuat.js đo hộp của từng ô, thanh_pho.js nối vào qua B.userData.oCay / an)
  const OC = new Map(); for (const e of ds) { const k = Math.floor(e.x / 1181) + ',' + Math.floor(e.y / 1181), r = e.h * .45; let c = OC.get(k); if (!c) OC.set(k, c = { m: B, hbL: new THREE.Box3(), xaOk: false, x: e.x, y: e.y }); c.hbL.union(new THREE.Box3(new THREE.Vector3(e.x - r, HE - 2, -e.y - r), new THREE.Vector3(e.x + r, HE - 2 + e.h, -e.y + r))); e.oc = c; }
  B.userData.ds = ds; B.userData.gid = GID;   // máy nướng ánh sáng đọc (outils/thanh_pho/nuong)
  const OCs = B.userData.oCay = [...OC.values()];
  const NGUONG = MOBILE ? [1100, 2900, 6200] : [1900, 4600, 8600], cu = new THREE.Vector3(1e9, 0, 0); let dung = new Set(); const TRONG = Array.from({ length: MAX }, (_, i) => MAX - 1 - i);   // chỗ trống trong BatchedMesh ; mỗi cây giữ chỗ của nó khi còn hiện (khỏi gửi lại cả bảng ma trận lên card mỗi lần chọn)
  B.chon = p => {   // p : chỗ mắt nhìn ; làm lại khi đã đi quá 4 m
    const N0 = window.__lod?.uLodR.value || NGUONG[0], NG = [N0, Math.max(NGUONG[1], N0 * 1.6), Math.max(NGUONG[2], N0 * 2.4)];   // N0 : Cài đặt → Hiệu năng « Vẽ mô hình đầy đủ trong vòng »
    const an = B.userData.an; let sig = 7; if (an) for (let i = 0; i < OCs.length; i++) if (OCs[i].xaOk && an(OCs[i])) sig = (sig * 31 + i) % 1e9;
    const doi = cu.distanceToSquared(p) >= 160 * 160 || N0 !== B.userData.n0; if (!doi && sig === B.userData.sig) return; B.userData.sig = sig; if (doi) cu.copy(p); B.userData.n0 = N0; const x = cu.x, y = -cu.z, z = Math.max(0, cu.y - 700), XA = Math.min(36000, 11000 + z * 3), L = [];
    if (doi) for (const c of OCs) c.xaOk = Math.hypot(c.x - x, c.y - y) < XA + 1500;
    for (let i = Math.floor((x - XA) / O); i <= Math.floor((x + XA) / O); i++) for (let j = Math.floor((y - XA) / O); j <= Math.floor((y + XA) / O); j++) for (const e of o.get(i + ',' + j) || []) { if (an && an(e.oc)) continue; const d = Math.hypot(e.x - x, e.y - y, z); if (d < XA) { e.k = d * (e.h > 420 ? .8 : 1); if (e.nhe) e.k *= 2.2; L.push(e); } }
    if (L.length > MAX) L.sort((a, b) => a.k - b.k).length = MAX;
    const moi = new Set(L); for (const e of dung) if (!moi.has(e)) { B.setVisibleAt(e.cho, false); TRONG.push(e.cho); e.cho = -1; e.g = -1; }
    for (const e of L) { const q = e.k * e.lon, k = q < NG[0] ? 0 : q < NG[1] ? 1 : q < NG[2] ? 2 : 3,   // lon : cây vẽ từng cụm lá nặng hơn, đổi sang bản nhẹ sớm hơn ; vẫn theo thanh kéo
      g = GID[e.id[Math.min(3, k)]]; if (!(e.cho >= 0)) { e.cho = TRONG.pop(); B.setMatrixAt(e.cho, e.m); B.setColorAt(e.cho, mau.setRGB(...e.c)); B.setVisibleAt(e.cho, true); e.g = -1; } if (e.g !== g) { B.setGeometryIdAt(e.cho, g); e.g = g; } } dung = moi;
  };
  const goc = B.onBeforeRender, q = new THREE.Vector3(); B.onBeforeRender = function (r, sc, cam, ...a) { GIO.value = window.__gio ?? performance.now() / 1000 % 3600; if (cam.isPerspectiveCamera) this.chon(q.setFromMatrixPosition(cam.matrixWorld)); goc.call(this, r, sc, cam, ...a); };
  B.userData.so = { cay: ds.length, dang: kho.size, dinh: nv, tamgiac: ni / 3, ...dem }; V.khoiNha = null;
  them(B, 1e12, new THREE.Sphere(new THREE.Vector3(), 1e12)); return vat;
}
