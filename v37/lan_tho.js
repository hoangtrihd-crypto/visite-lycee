// Lập bảng làn đường ở luồng phụ (hơn nửa giây tính, điện thoại lâu hơn) để game không khựng lại. xe.js gửi dữ liệu phố, nhận lại mạng đường.
import { dungMang } from './lan_duong.js';
onmessage = e => { const MG = dungMang(e.data); for (const v of MG.vong) for (const k in v) if (typeof v[k] === 'function') v[k] = null; postMessage(MG); };
