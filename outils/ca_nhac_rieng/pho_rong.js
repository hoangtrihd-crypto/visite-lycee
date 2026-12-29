// link ca nhạc riêng : không có thành phố (thay thanh_pho.js và cong_trinh/thanh_nien.js khi gom mã)
export const taiThanhPho = () => Promise.reject(new Error('không có thành phố')), dungThanhPho = () => {}, boVe = () => false, boCham = () => false, boCay = () => false;
export const taiDoi = async () => ({ tam: {}, khoi: [] }), doiHinh = () => new Map(), doiKhoi = () => {}, cachTruong = () => 0, VUNG_TRUONG = [[-3430, 1100, -900, 3400], [240, 2900, -5300, 7600]];
export function hop(x, y, w, d, a, z0, z1) { return [[x - w / 2, y - d / 2, z0], [x + w / 2, y + d / 2, z1], [[1, 0, 0, x + w / 2], [-1, 0, 0, w / 2 - x], [0, 1, 0, y + d / 2], [0, -1, 0, d / 2 - y], [0, 0, 1, z1], [0, 0, -1, -z0]]]; }
