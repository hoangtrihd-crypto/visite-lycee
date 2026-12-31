// Bước 4 : tách trang thành một kho đứng riêng (link không có tên kho của bản đồ trường).  node tach.mjs <thư mục ra>
// Chép đúng các tệp trong tep.txt (ghi lại khi chạy thật) và cả du_lieu ; index.html nằm ở gốc, các thư mục khác giữ nguyên tên.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const DAY = path.dirname(fileURLToPath(import.meta.url)), GOC = path.join(DAY, '../..'), RA = path.resolve(process.argv[2]);
const thay = (t, a, b) => { if (!t.includes(a)) throw Error('không thấy « ' + a + ' »'); return t.replaceAll(a, b); };
const T = new Set(fs.readFileSync(DAY + '/tep.txt', 'utf8').split('\n').filter(f => f && !f.endsWith('/')).map(f => decodeURIComponent(f)));
for (const f of fs.readdirSync(GOC + '/happy-new-year/du_lieu')) T.add('happy-new-year/du_lieu/' + f);
// danh sách nhạc : anh LE tự sửa trong kho happy-new-year, bản đó là bản đúng. Không bao giờ ghi đè, chỉ chép ngược về đây.
const DS = [GOC + '/happy-new-year/danh_sach.txt', RA + '/danh_sach.txt']; if (fs.existsSync(DS[1])) fs.copyFileSync(DS[1], DS[0]); else fs.copyFileSync(DS[0], DS[1]);
for (const f of ['happy-new-year/trang.js']) T.add(f); T.delete('happy-new-year/index.html');
let nang = 0; for (const f of T) { const d = path.join(RA, f.replace(/^happy-new-year\//, 'nhac/')); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(GOC, f), d); nang += fs.statSync(d).size; }
// thẻ base trỏ vào v37/ nên « ../ » là gốc kho ; riêng chỗ tính từ địa chỉ trang thì đổi thành « ./ »
let h = fs.readFileSync(GOC + '/happy-new-year/trang.html', 'utf8');
h = thay(h, '<base href="../v37/">', '<base href="./v37/">'); h = thay(h, "new URL('../' + p, location.href)", "new URL('./' + p, location.href)"); h = thay(h, 'happy-new-year/', 'nhac/'); h = thay(h, '../v7/personnage.html', '#');
fs.writeFileSync(RA + '/index.html', h);
let j = fs.readFileSync(RA + '/nhac/trang.js', 'utf8'); j = thay(j, '../happy-new-year/danh_sach.txt', '../danh_sach.txt'); j = j.replaceAll('../happy-new-year/', '../nhac/'); j = j.replace(/new URL\("\.\.\/([^"]*)", ?location\.href\)/g, 'new URL("./$1",location.href)'); fs.writeFileSync(RA + '/nhac/trang.js', j);
fs.writeFileSync(RA + '/.nojekyll', ''); fs.writeFileSync(RA + '/README.md', '# Happy New Year\n\nĐêm ca nhạc trường Chuyên Nguyễn Trãi Hải Dương. \n\nDanh sách bài có sẵn : sửa tệp [danh_sach.txt](danh_sach.txt), mỗi dòng một bài : link, tempo, tên bài.\n');
for (const [t, n] of [[h, 'index.html'], [j, 'trang.js']]) if (/visite-lycee/.test(t)) throw Error(n + ' còn nhắc tới kho gốc');
console.log(T.size + 1, 'tệp,', (nang / 1e6).toFixed(1), 'MB');
