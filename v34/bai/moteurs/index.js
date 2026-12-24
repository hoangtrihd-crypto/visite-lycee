// v18 : các game bài, cùng một giao diện : moi(n, opts, seed), choi(s, ghế, hành động), may(s, ghế), ai(s), hanhDong(s, ghế)
import tienlen from './tienlen.js';
import tan from './tan.js';
import phom from './phom.js';
import bocphet from './bocphet.js';
import poker from './poker.js';

export const MOTEURS = { tienlen, tan, phom, bocphet, poker };
export const DS = [
  { id: 'tienlen', ic: '🂡', nom: 'Tiến lên', ngan: 'Tiến lên miền Nam' },
  { id: 'phom', ic: '🃏', nom: 'Phỏm', ngan: 'Phỏm (tá lả)' },
  { id: 'tan', ic: '🛡', nom: 'Tấn', ngan: 'Tấn (đánh – đỡ)' },
  { id: 'bocphet', ic: '🤥', nom: 'Bốc phét', ngan: 'Bốc phét (nói dối)' },
  { id: 'poker', ic: '♠', nom: 'Poker', ngan: 'Poker Texas Hold\'em' },
];
