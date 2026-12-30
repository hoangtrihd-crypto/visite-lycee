// Dữ liệu chung cho các bài thử xe cộ : node outils/xe/thu_lan.mjs, node outils/xe/thu_xe.mjs.  BAN=38 trước lệnh : thử bản /v38/ (đường đôi trước cổng)
import fs from 'fs';
import { goRao } from '../../v37/lan_duong.js';
globalThis.__ban = +process.env.BAN || 37;
const R = new URL('../../v37/tp/', import.meta.url), tho = f => JSON.parse(fs.readFileSync(new URL(f, R)));
const { TRUONG, HOP, camVong } = await import('../../v37/xe_truong.js'), ban = await import('../../v37/ban.js'), F = globalThis.fetch;
globalThis.fetch = async f => ({ ok: true, json: async () => tho(f.split('/').pop()) }); await ban.tai(); globalThis.fetch = F;
const doc = (ten, f) => ban.tra(ten, tho(f));
export const J = doc('thanh_pho', 'thanh_pho.json'), V = doc('via', 'via.json');
export const bo = [...V.bo, ...V.dao.bo];
const rao = goRao(doc('cot', 'cot.json').cot);
export const vao = { rao, cam: camVong(J.ten), duong: J.duong, bo, hop: HOP, truong: TRUONG() };
