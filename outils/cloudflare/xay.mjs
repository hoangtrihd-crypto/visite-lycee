// Dựng bản cho Cloudflare Pages : node outils/cloudflare/xay.mjs  ->  dist/
// Kho và bản GitHub Pages không đổi gì. Cloudflare chỉ nhận file tối đa 25 MiB : file to hơn được cắt thành
// nhiều phần (.p0, .p1…), và mỗi trang có thêm một đoạn nhỏ ghép các phần lại khi game tải file đó.
import fs from 'fs';
import path from 'path';
import { createHash } from 'crypto';
const GOC = path.resolve(import.meta.dirname, '../..'), RA = path.join(GOC, 'dist');
const BO = new Set(['.git', '.gitignore', '.nojekyll', 'README.md', 'outils', 'dist', 'node_modules']);
const PHAN = 20 * 1024 * 1024, GIOI_HAN = 25 * 1024 * 1024;
const CU = 'https://hoangtrihd-crypto.github.io/visite-lycee/', MOI = (process.env.DIA_CHI || 'https://cnthd.pages.dev').replace(/\/?$/, '/');
fs.rmSync(RA, { recursive: true, force: true }); fs.mkdirSync(RA);
for (const n of fs.readdirSync(GOC)) if (!BO.has(n)) fs.cpSync(path.join(GOC, n), path.join(RA, n), { recursive: true });
const tep = fs.readdirSync(RA, { recursive: true, withFileTypes: true }).filter(d => d.isFile()).map(d => path.join(d.parentPath, d.name));
const cat = {};
for (const f of tep) {
  const n = fs.statSync(f).size; if (n < GIOI_HAN) continue;
  const b = fs.readFileSync(f), so = Math.ceil(n / PHAN);
  for (let i = 0; i < so; i++) fs.writeFileSync(`${f}.p${i}`, b.subarray(i * PHAN, (i + 1) * PHAN));
  fs.rmSync(f); cat['/' + path.relative(RA, f).split(path.sep).join('/')] = [so, n];
}
const ghep = `<script>(()=>{const C=${JSON.stringify(cat)},g=window.fetch;window.fetch=function(u,o){let p;try{p=new URL(u&&u.url||u,document.baseURI)}catch{return g.apply(this,arguments)}
const c=p.origin===location.origin&&C[p.pathname];if(!c)return g.apply(this,arguments);
return(async()=>{const r=await Promise.all(Array.from({length:c[0]},(_,i)=>g(p.origin+p.pathname+'.p'+i,o)));const x=r.find(a=>!a.ok);if(x)return x;
let i=0,d=r[0].body.getReader();return new Response(new ReadableStream({async pull(k){for(;;){const{done,value}=await d.read();if(!done)return k.enqueue(value);if(++i>=r.length)return k.close();d=r[i].body.getReader()}}}),{headers:{'content-length':c[1]}})})()}})()</script>`;
let html = 0;
for (const f of tep) if (f.endsWith('.html')) {
  let t = fs.readFileSync(f, 'utf8').replaceAll(CU, MOI);
  if (Object.keys(cat).length && /<script/i.test(t)) t = t.replace(/<script/i, () => ghep + '\n<script');
  fs.writeFileSync(f, t); html++;
}
// danh sách tệp → mã nội dung (mã blob của git, 16 chữ đầu) cho sw.js : người chơi chỉ tải lại tệp đã đổi
const ma = {};
for (const d of fs.readdirSync(RA, { recursive: true, withFileTypes: true })) if (d.isFile() && !d.name.endsWith('.html')) {
  const f = path.join(d.parentPath, d.name), b = fs.readFileSync(f);
  ma[path.relative(RA, f).split(path.sep).join('/')] = createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex').slice(0, 16);
}
fs.writeFileSync(path.join(RA, 'ds-tep.json'), JSON.stringify(ma));
const cuoi = fs.readdirSync(RA, { recursive: true, withFileTypes: true }).filter(d => d.isFile());
const to = cuoi.filter(d => fs.statSync(path.join(d.parentPath, d.name)).size >= GIOI_HAN);
console.log(`${cuoi.length} file, ${html} trang html, cắt :`, cat);
if (to.length || cuoi.length > 20000) { console.error('Quá giới hạn của Cloudflare', to.map(d => d.name)); process.exit(1); }
