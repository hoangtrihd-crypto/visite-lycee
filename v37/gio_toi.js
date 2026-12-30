// Giờ buổi tối, dùng chung cho mọi thứ đổi theo giờ (đèn cửa hàng, xe máy cất vào nhà…).
//   GIO.dem = đang là buổi tối ; GIO.gio = giờ lẻ (18 → 23,5 ; 19.5 = 19 giờ 30), chỉ có nghĩa khi GIO.dem
//   addEventListener('gio-toi', …) : gọi mỗi khi buổi hoặc giờ đổi
export const GIO = { dem: false, gio: 19.5 };
export function datGio(dem, gio = GIO.gio) {
  gio = Math.max(18, Math.min(23.5, +gio || 19.5)); if (dem === GIO.dem && gio === GIO.gio) return;
  GIO.dem = dem; GIO.gio = gio; dispatchEvent(new CustomEvent('gio-toi', { detail: GIO }));
}
// phần xe máy còn dựng ngoài hè : 1 lúc 18 giờ, vơi dần từ 19 giờ, 0 từ 21 giờ ; ban ngày luôn 1
export const conXe = () => !GIO.dem ? 1 : Math.max(0, Math.min(1, (21 - GIO.gio) / 2));
