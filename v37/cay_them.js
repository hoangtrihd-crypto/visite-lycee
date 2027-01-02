// Các loài còn lại của phố, vẽ từng lá theo ảnh khảo sát 1.895 cây thật (02/01/2027) : mỗi dáng dưới đây là một kiểu cây đã thấy trên phố ; cây nào kiểu nào : cay_soat.js.
// Khung, lá, hoa : C() và veLa() của cay_cum.js. Ô lá dùng chung, khác nhau ở cỡ, cách mọc và sắc (SAC_THEM nhân vào màu cả cây).
import { C } from './cay_cum.js';
// lá dùng chung : nhành lá đơn so le, lá kép nhãn, lá kép sấu, lá mác, lá hai lần kép
const DON = { o: 'bang_lang_la', bo: [[0, 4], [1, 2.4], [2, 3]], dai: .36, b: .27, cum: [4, 7], phi: [1.5, .5], ru: .3, gap: .2, non: 1, pNon: .2 }, NHO = { o: 'giay_la_nhanh', bo: [[0, 3], [1, 2]], dai: .3, b: .26, cum: [5, 8], phi: [1.5, .4], ru: .35, gap: 0, non: 1, pNon: .3 };
const KEP = { o: 'nhan_la', bo: [[0, 4], [1, 2.4], [2, 3]], dai: .42, b: .29, cum: [5, 8], phi: [1.7, .6], ru: .55, gap: .2, non: 1, pNon: .2 }, TO = { o: 'sau_la', bo: [[1, 4], [4, 3], [2, 1.5]], dai: .52, b: .34, cum: [3, 6], phi: [1.9, .8], ru: .9, gap: .3, non: 2, pNon: .2 };
const MAC = { o: 'xoai_la', bo: [[0, 4], [1, 4]], dai: .26, b: .17, cum: [7, 10], phi: [1.7, .9], ru: .4, gap: 0, non: 2, pNon: .2 }, LONG = { o: 'phuong_la', bo: [[0, 4], [1, 2], [2, 4]], dai: .44, b: .3, cum: [4, 7], phi: [1.5, .8], ru: .5, gap: .2, non: 1 };

// ---------- sao đen : một trục thẳng, cành ngắn chếch lên, lá thưa thấy trời (Hồng Quang, Đoàn Kết, Thống Nhất)
const SAO = { la: DON, H: 9, rx: 1.9, n: 270, nh: 4, mu: 13, ro: .44, the: .3, duoi: .36, hinh: 'trung', cong: .05, nghieng: .05, vuot: [9, 13], doc: .9 };
export const SAO_DEN = C(2, .1, SAO, [{}, { hinh: 'non', rx: 1.7, H: 9.6, mu: 14, n: 290, duoi: .32 }, { hinh: 'cau', the: .46, duoi: .52, rx: 1.7, mu: 9, n: 210, ro: .48 }, { nghieng: .18, nga: 1, lech: .2, cong: .14, the: .36, duoi: .42, n: 250 }]);
// sao đen tán rộng, mấy cành vươn chếch, lá thành mây thưa (Quang Trung, Phạm Hồng Thái)
export const SAO_RONG = C(2, .12, { ...SAO, H: 10, rx: 3.1, n: 430, nh: 4, mu: 14, ro: .34, hinh: undefined, the: .36, duoi: .48, cong: .1, vuot: [10, 14] }, [{}, { nghieng: .22, nga: 1, lech: .24, the: .4 }, { co: 1, the: .28, duoi: .46, nh: 3, n: 390, cong: .14 }]);
// gần trụi, cành lộ rõ, lác đác lá
export const SAO_TROI = C(2, .095, { ...SAO, H: 8, rx: 2.1, n: 110, mu: 9, hinh: undefined, the: .36, duoi: .46, la: { ...DON, cum: [2, 4] }, vuot: [11, 15], co: 1 }, [{}, { nghieng: .2, nga: 1, lech: .2, n: 90 }]);

// ---------- muồng hoàng yến ven hồ : thân mảnh xám, vài cành vươn cao, lá kép to xanh non, chùm hoa vàng buông thõng dưới tán (Thanh Niên)
const HY = { o: 'muong_bong', bo: [[0, 1], [1, 1]], ti: .07, tren: .05, sang: 0, dai: .62, len: -.05, b: .2, xuong: 1, k: 1.05 }, MY = { la: TO, hoa: HY, sang: 1.25, H: 8.4, rx: 2.5, n: 300, nh: 4, mu: 11, ro: .42, the: .32, duoi: .42, hinh: 'trung', cong: .12, nghieng: .08, vuot: [8, 12], doc: 1.1 };
export const MUONG = C(1, .085, MY, [{}, { nghieng: .2, nga: 1, lech: .2, cong: .18, mu: 9, n: 270 }, { hinh: undefined, the: .4, duoi: .5, rx: 2.8, mu: 10 }, { co: 1, the: .22, duoi: .38, rx: 2.6, H: 7.4, mu: 10, n: 260 }]);
export const MUONG_HOA = C(1, .085, { ...MY, hoa: { ...HY, ti: .34 } }, [{}, { hinh: undefined, the: .36, duoi: .46, rx: 2.9, hoa: { ...HY, ti: .46 } }, { nghieng: .18, nga: 1, lech: .18, hoa: { ...HY, ti: .24 } }]);
// muồng tán dù, lá li ti từng lớp mỏng, thân cao (trước nhà thờ, Ngô Quyền)
export const MUONG_DU = C(0, .15, { la: LONG, H: 10.8, rx: 4.4, n: 480, nh: 4, mu: 17, ro: .32, det: .3, doc: .4, the: .42, duoi: .6, cong: .12, vuot: [9, 13] }, [{}, { nghieng: .2, nga: 1, lech: .22, the: .36 }, { co: 1, the: .28, duoi: .54, nh: 3, cong: .18 }]);

// ---------- xà cừ : thân to vỏ bong mảng, chẻ cao thành mấy cành lớn, tán là nhiều cụm rời
const XC = { la: KEP, H: 11.5, rx: 3.9, n: 820, nh: 4, mu: 15, ro: .34, the: .38, duoi: .48, cong: .08, co: 1, vuot: [8, 12] };
export const XA_CU = C(1, .22, XC, [{}, { nghieng: .28, nga: 1, lech: .26, cong: .16, nh: 2, mu: 13, n: 720 }, { the: .46, duoi: .54, rx: 3.5, H: 12.5, hinh: 'trung', mu: 16 }, { the: .3, duoi: .5, nh: 3, rx: 4.3, mu: 14, ro: .32, n: 760 }]);
// xà cừ bị chặt ngọn : thân cao, tán gọn từng đĩa chồng nhau
export const XA_CU_TIA = C(0, .15, { ...XC, co: 0, H: 8.4, rx: 2.2, n: 420, mu: 9, ro: .5, det: .6, the: .5, duoi: .5, hinh: 'trung', vuot: [3, 6] }, [{}, { hinh: 'cau', rx: 2, mu: 7, H: 7.6 }, { nghieng: .2, nga: 1, lech: .2, mu: 8 }]);

// ---------- long não (Tuệ Tĩnh) : thân đen cong vẹo, cành lượn, lá nhỏ xanh nhạt thành từng đám mây
const LN = { la: { ...DON, dai: .4, b: .3, cum: [6, 9], phi: [1.8, .6], ru: .5, bo: [[1, 4], [2, 2], [0, 1]], pNon: .35 }, sang: 1.12, H: 9.4, rx: 2.5, n: 540, nh: 3, mu: 14, ro: .4, the: .36, duoi: .42, hinh: 'trung', cong: .16, nghieng: .1, lech: .14, vuot: [7, 11] };
export const LONG_NAO = C(0, .125, LN, [{}, { hinh: undefined, co: 1, rx: 2.9, duoi: .46, ro: .36, nghieng: .34, nga: 1, lech: .26, cong: .3, nh: 2, mu: 12, n: 500 }, { rx: 2.2, H: 9.8, cong: .1, the: .42, duoi: .46 }, { hinh: undefined, co: 1, the: .28, duoi: .44, nh: 4, rx: 3, ro: .36, cong: .2 }]);

// ---------- cây bị cắt cụt : cành to cưa ngang, lá mới mọc từng túm ở đầu cành
const CU = { la: { ...DON, dai: .34, cum: [5, 8] }, H: 7.6, rx: 2.1, n: 105, nh: 5, mu: 7, ro: .2, the: .4, duoi: .56, co: 1, cong: .12, vuot: [0, 1] };
export const CAY_CUT = C(0, .15, CU, [{}, { mu: 9, rx: 2.5, n: 150, nh: 5, the: .32, duoi: .5, nghieng: .14 }, { mu: 5, n: 45, ro: .15, rx: 1.6, nh: 4, H: 7 }]);

// ---------- si : gốc to nhiều thân, rễ buông, tán đặc sẫm
export const DA_SI = C(1, .26, { la: { ...DON, dai: .38, b: .3, cum: [6, 9], ru: .3, gap: 0, pNon: .1 }, H: 8.6, rx: 4.1, n: 900, nh: 6, mu: 21, ro: .36, the: .16, duoi: .34, co: 1, cong: .16, re: 1, vuot: [5, 9] }, [{}, { hinh: 'cau', rx: 3.3, H: 7.8, mu: 17, n: 680 }]);

// ---------- bàng Đài Loan : trục thẳng, từng tầng cành ngang mỏng, lá tí hon
const BL = { la: { ...DON, dai: .32, b: .32, cum: [5, 8], phi: [1.6, 1.1], ru: .15, gap: 0 }, mu: 0, tach: 1, tangs: 6, H: 9, rx: 2.6, n: 700, nh: 6, the: .36, duoi: .42, tren: 1, vom: .55, cong: .03, nghieng: .03, lech: .05, ep: .95, vuot: [4, 7] };
export const BANG_DAI_LOAN = C(1, .085, BL, [{}, { tangs: 5, rx: 3, vom: .35, n: 640, the: .44, duoi: .5 }, { tangs: 7, rx: 2.1, H: 9.6, the: .28, duoi: .32, vom: .7 }]);

// ---------- hoàng nam : cột lá nhọn, lá dài rủ sát thân
export const HOANG_NAM = C(1, .075, { la: { ...MAC, dai: .34, b: .13, cum: [9, 13], phi: [2.6, 1.7], ru: .7 }, sang: 1.15, H: 9, rx: .85, n: 330, nh: 2, mu: 22, ro: 1.05, det: 1.1, the: .1, duoi: .07, tren: 1.02, hinh: 'non', cong: .02, nghieng: .02, lech: 0, ep: 1, vuot: [0, 2] }, [{}, { rx: 1.05, n: 360 }, { H: 8, rx: .75, n: 270, mu: 18 }]);

// ---------- hoa sữa : lá mác mọc vòng, xếp thành từng tầng đặc, thân xám
export const HOA_SUA = C(1, .14, { la: { ...MAC, dai: .28, b: .19, cum: [8, 11], phi: [1.6, .9] }, sang: 1.1, H: 8.8, rx: 2.8, n: 560, nh: 4, mu: 15, det: .42, ro: .42, the: .36, duoi: .42, hinh: 'trung', cong: .05, vuot: [5, 8], doc: .6 }, [{}, { hinh: undefined, the: .44, duoi: .5, rx: 3.1, mu: 14 }, { nghieng: .2, nga: 1, lech: .2, n: 480, mu: 12 }]);

// ---------- bách tán, thông : nón nhiều tầng hở, cành ngang hơi rủ
export const BACH_TAN = C(0, .11, { la: { ...LONG, dai: .46, b: .24, cum: [5, 8], ru: .5, bo: [[2, 1]], non: 2 }, mu: 0, tach: 1, tangs: 9, H: 9.4, rx: 2, n: 600, nh: 6, the: .14, duoi: .18, tren: 1.1, vom: .84, cong: .02, nghieng: .02, lech: 0, ep: 1, vuot: [0, 0] }, [{}, { rx: 1.7, tangs: 8, H: 8.4, n: 420 }]);

// ---------- lộc vừng : thân cong nhiều cành, lá to chùm đầu cành
export const LOC_VUNG = C(1, .13, { la: { ...DON, dai: .44, b: .32, cum: [5, 8] }, H: 7, rx: 2.7, n: 420, nh: 4, mu: 12, ro: .4, the: .24, duoi: .4, co: 1, cong: .24, vuot: [7, 10] }, [{}, { nghieng: .26, nga: 1, lech: .24, n: 360 }]);

// ---------- cây mới trồng : thân mảnh, một túm lá thon hoặc tròn trên ngọn
const NON = { la: { ...DON, cum: [4, 6] }, sang: 1.1, H: 5.6, rx: 1.05, n: 85, nh: 3, mu: 6, ro: .5, the: .42, duoi: .48, hinh: 'trung', cong: .08, nghieng: .05, vuot: [3, 6] };
export const CAY_NON = C(3, .045, NON, [{}, { hinh: 'cau', rx: 1.15, the: .52, duoi: .56, la: { ...KEP, dai: .36 } }, { H: 6.4, rx: .85, mu: 10, n: 150, duoi: .36, the: .32, la: NHO }, { n: 45, rx: .9, nghieng: .14, la: { ...KEP, dai: .36 } }]);

export const SAC_THEM = { sao_den: [.98, 1.02, .9], sao_rong: [1, 1.05, .9], sao_troi: [1, 1, .88], muong: [1.16, 1.16, .8], muong_hoa: [1.18, 1.14, .78], muong_du: [.95, 1, .95], xa_cu: [1, 1.06, .95], xa_cu_tia: [1, 1.08, .92], long_nao: [1.14, 1.16, .84], cay_cut: [1.06, 1.1, .86], da_si: [.84, .94, .84], bang_dai_loan: [.8, .96, .82], hoang_nam: [1, 1.12, .9], hoa_sua: [1.06, 1.1, .92], bach_tan: [.66, .8, .74], loc_vung: [1.1, 1.08, .8], cay_non: [1.12, 1.14, .88] };
