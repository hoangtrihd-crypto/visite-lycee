// Dữ liệu chung cho các bài thử xe cộ : node outils/xe/thu_lan.mjs, node outils/xe/thu_xe.mjs
import fs from 'fs';
import { goRao } from '../../v37/lan_duong.js';
import { TRUONG, HOP, camVong } from '../../v37/xe_truong.js';
const R = new URL('../../v37/tp/', import.meta.url);
const doc = f => JSON.parse(fs.readFileSync(new URL(f, R)));
export const J = doc('thanh_pho.json'), V = doc('via.json');
export const bo = [...V.bo, ...V.dao.bo];
const rao = goRao(doc('cot.json').cot);
export const vao = { rao, cam: camVong(J.ten), duong: J.duong, bo, hop: HOP, truong: TRUONG() };
