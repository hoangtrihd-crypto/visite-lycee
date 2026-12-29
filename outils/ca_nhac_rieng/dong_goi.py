#!/usr/bin/env python3
# Bước 2 : từ kết quả của nuong.js (thư mục NUONG) đóng gói « mô hình con » : chỉ những tam giác, ảnh, ánh sáng nhìn thấy được từ sân.
# python3 -I dong_goi.py <thư mục nuong> <thư mục ra>
import json, sys, glob, gzip, io, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
NU, RA = sys.argv[1], sys.argv[2]; GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); os.makedirs(RA, exist_ok=True)
MJ = json.load(open(GOC + '/v14/map.json')); m = json.load(open(NU + '/meta.json')); dem = sum(np.fromfile(f, np.uint32).astype(np.int64) for f in sorted(glob.glob(NU + '/dem_*.bin')))
H = np.concatenate([np.fromfile(f'{NU}/hinh_{i}.bin', np.uint8) for i in range(len(glob.glob(NU + '/hinh_*.bin')))])
KT = dict(P=(np.float32, 3), U=(np.float32, 2), N=(np.int8, 4), L=(np.float32, 2), C=(np.float32, 1), E=(np.float32, 3))
tabs = {(t['w'], t['h']): t for t in m['tabs']}
chunks, tong, giu = [], 0, 0
for c in m['chunks']:
    n = c['n']; tong += n // 3; thay = dem[c['base']:c['base'] + n // 3] > 0
    if not thay.any(): continue
    o = c['off']; A = {}
    for k, (t, w) in KT.items():
        b = n * w * np.dtype(t).itemsize; A[k] = np.frombuffer(H[o:o + b].tobytes(), t).reshape(n, w); o += b
    # giữ thêm tam giác cùng cạnh (nửa kia của tứ giác) để không hở khe
    V = np.unique(np.round(A['P'], 2), axis=0, return_inverse=True)[1].reshape(-1, 3); E = np.sort(np.stack([V[:, [0, 1]], V[:, [1, 2]], V[:, [2, 0]]], 1), 2); K = E[..., 0].astype(np.int64) << 32 | E[..., 1]
    if c['kind'] != 'arbre': thay = thay | np.isin(K, K[thay]).any(1)
    I = np.repeat(thay, 3); A = {k: v[I] for k, v in A.items()}; giu += int(thay.sum())
    a = np.concatenate([A[k].copy().view(np.uint8).reshape(I.sum(), -1) for k in A], 1); _, f, inv = np.unique(a, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    r = np.argsort(np.argsort(f)); f = np.sort(f)   # giữ thứ tự gặp lần đầu
    chunks.append(dict(c=c, A={k: v[f] for k, v in A.items()}, I=r[inv].astype(np.uint32)))
print('tam giác', tong, '->', giu, 'khối', len(chunks))
# ---------- ảnh : chỉ những lớp còn dùng, đúng cỡ game đang dùng (không thu nhỏ) ----------
dung = {}
for x in chunks:
    c = x['c']
    if c['s']: continue
    w, h = map(int, c['cle'].split('|')[1].split('x')); s = dung.setdefault((w, h), set()); s.update(np.unique(x['A']['C'][:, 0]).astype(int).tolist())
bang, lop = [], {}; nang = 0
for (w, h), s in sorted(dung.items()):
    t = tabs[(w, h)]; D = np.concatenate([np.fromfile(f'{NU}/tab_{w}x{h}_{i}.bin', np.uint8) for i in range(len(glob.glob(f'{NU}/tab_{w}x{h}_*.bin')))]).reshape(-1, h, w, 4)
    for al in (0, 1):
        ds = [i for i in sorted(s) if bool((D[i, ..., 3] < 250).any()) == bool(al)]
        if not ds: continue
        cot = max(1, min(len(ds), 4096 // w)); hang = -(-len(ds) // cot); im = np.zeros((hang * h, cot * w, 4), np.uint8); im[..., 3] = 255
        for j, i in enumerate(ds): im[(j // cot) * h:(j // cot + 1) * h, (j % cot) * w:(j % cot + 1) * w] = D[i]
        ten = f'a{w}x{h}{"t" if al else ""}.webp'; I = Image.fromarray(im) if al else Image.fromarray(im[..., :3]); I.save(f'{RA}/{ten}', quality=90, method=6, exact=True, alpha_quality=100); nang += os.path.getsize(f'{RA}/{ten}')
        bang.append(dict(f=ten, w=w, h=h, cot=cot, n=len(ds)))
        base = sum(b['n'] for b in bang[:-1] if (b['w'], b['h']) == (w, h)); lop.update({(w, h, i): base + j for j, i in enumerate(ds)})
kinh = {}
for x in chunks:
    if not x['c']['s'] or x['c']['s']['tex'] in kinh: continue
    e = MJ['textures'][x['c']['s']['tex']]; I = Image.open(os.path.join(GOC, 'v14', e['file'])).crop((e['x'], e['y'], e['x'] + e['w'], e['y'] + e['h'])); k = f'k{len(kinh)}.webp'; I.save(f'{RA}/{k}', quality=92, method=6, exact=True); kinh[x['c']['s']['tex']] = k; nang += os.path.getsize(f'{RA}/{k}')
print('ảnh', nang / 1e6, 'MB', sum(b['n'] for b in bang), 'lớp')
# ---------- hình ----------
tam, tamI = [], {}
for x in chunks:
    c, A = x['c'], x['A']
    if not c['s']:
        w, h = map(int, c['cle'].split('|')[1].split('x')); A['C'] = np.array([lop[(w, h, int(i))] for i in A['C'][:, 0]], np.uint16)
    else: A['C'] = np.zeros(len(A['P']), np.uint16)
    if c['lod']:
        e = []
        for v in A['E']:
            k = tuple(v.tolist())
            if k not in tamI: tamI[k] = len(tam); tam.append(k)
            e.append(tamI[k])
        A['E'] = np.array(e, np.uint16)
    else: A['E'] = np.zeros(len(A['P']), np.uint16)
mj = MJ; raw = gzip.open(GOC + '/v37/nhe/map.gz').read()
nuoc = []; tongV = sum(g['count'] for g in mj['groups']); d = 0
for g in mj['groups']:
    if g['tex'] == 'R4_WATER': nuoc.append(np.frombuffer(raw[12 * d:12 * (d + g['count'])], np.float32))
    d += g['count']
C = mj['collision']; cham = raw[32 * tongV:]
assert len(cham) == C['count'] * 28 + C['planes'] * 16, (len(cham), C)
tach = lambda a: np.ascontiguousarray(a).view(np.uint8).reshape(-1, np.dtype(a.dtype).itemsize).T.tobytes()   # byte cùng hạng đứng cạnh nhau : nén tốt hơn
phan = {}; du = b''
def them(k, a):
    global du
    a = np.ascontiguousarray(a).reshape(-1); phan[k] = dict(o=len(du), n=int(a.size), t=a.dtype.name); du += tach(a)
them('P', np.concatenate([x['A']['P'].T.reshape(-1) for x in chunks])); them('U', np.concatenate([x['A']['U'].T.reshape(-1) for x in chunks])); them('L', np.concatenate([x['A']['L'].T.reshape(-1) for x in chunks]))
them('N', np.concatenate([x['A']['N'][:, :3].T.reshape(-1) for x in chunks])); them('C', np.concatenate([x['A']['C'] for x in chunks])); them('E', np.concatenate([x['A']['E'] for x in chunks]))
them('I', np.concatenate([np.diff(x['I'].astype(np.int32), prepend=np.int32(0)).astype(np.int32) for x in chunks])); them('nuoc', np.concatenate(nuoc)); them('chamI', np.frombuffer(cham[:C['count'] * 28], np.int32)); them('chamP', np.frombuffer(cham[C['count'] * 28:], np.float32))
lt = mj['lightmap']
dau = dict(nang={'truong.gz': 0, 'sang.jpg': 0, **{b['f']: os.path.getsize(RA + '/' + b['f']) for b in bang}}, phan=phan, tam=tam, bang=bang, cham=dict(count=C['count'], planes=C['planes']), nuoc=[len(a) // 3 for a in nuoc], lightmap=lt, north=mj.get('north', 0), entities=[e for e in mj['entities'] if e.get('classname', '').startswith('info_player')],
  khoi=[dict(k=x['c']['cle'], v=len(x['A']['P']), i=len(x['I']), kind=x['c']['kind'], **({'lod': x['c']['lod']} if x['c']['lod'] else {}), **({'s': {**x['c']['s'], 'anh': kinh[x['c']['s']['tex']]}} if x['c']['s'] else {})) for x in chunks])
hd = json.dumps(dau, ensure_ascii=False, separators=(',', ':')).encode(); hd += b' ' * (-(len(hd) + 4) % 4)
z = gzip.compress(np.uint32(len(hd)).tobytes() + hd + du, 9, mtime=0); open(RA + '/truong.gz', 'wb').write(z); open(RA + '/truong.bin', 'wb').write(np.uint32(len(hd)).tobytes() + hd + du); print('hình', len(z) / 1e6, 'MB, thô', len(du) / 1e6)
print('mặt riêng', [(x['c']['s']['tex'], len(x['I']) // 3) for x in chunks if x['c']['s']])
# ---------- ánh sáng tính sẵn : phần không dùng tô phẳng (tệp nhỏ đi, cỡ ảnh giữ nguyên) ----------
im = Image.open(GOC + '/v29/cong/lm_i00.jpg').convert('RGB'); W, Hh = im.size; mk = Image.new('L', (W, Hh)); dr = ImageDraw.Draw(mk)
for x in chunks:
    uv = x['A']['L'] * [W, Hh]
    if x['c']['s'] and x['c']['s']['vert'] or '|' in x['c']['cle'] and not x['c']['s'] and x['c']['cle'].split('|')[3] == '1':
        for a, b in uv: dr.rectangle([a - 2, b - 2, a + 2, b + 2], fill=255)
    else:
        for t in uv[x['I']].reshape(-1, 3, 2): dr.polygon([tuple(q) for q in t], fill=255, outline=255)
M = np.asarray(mk) > 0; bl = 16; ph, pw = -(-Hh // bl), -(-W // bl); B = np.zeros((ph, pw), bool)
M = np.asarray(Image.fromarray(M.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(9))) > 0
B = np.pad(M, ((0, ph * bl - Hh), (0, pw * bl - W))).reshape(ph, bl, pw, bl).any((1, 3)); F = np.repeat(np.repeat(B, bl, 0), bl, 1)[:Hh, :W]
a = np.asarray(im).copy(); a[~F] = 60; Image.fromarray(a).save(RA + '/sang.jpg', quality=93, subsampling=2, optimize=True, progressive=False); print('ánh sáng', os.path.getsize(RA + '/sang.jpg') / 1e6, 'MB, dùng', F.mean())
# ---------- người, cửa, phòng : nén gzip (trang tự giải nén) ; cửa bỏ nan sắt 3D (đêm diễn mọi cửa đều là ảnh chụp từ bản ít mặt) ----------
def bo_luoi(b, bo):
    n = int.from_bytes(b[12:16], 'little'); j = json.loads(b[20:20 + n]); B = b[28 + n:]; J = [x for x, k in enumerate(j['meshes']) if not bo(k['name'])]
    for nd in j['nodes']:
        if 'mesh' in nd:
            if nd['mesh'] in J: nd['mesh'] = J.index(nd['mesh'])
            else: del nd['mesh']; nd['name'] = 'bo'
    j['meshes'] = [j['meshes'][x] for x in J]; acc = sorted({a for k in j['meshes'] for p in k['primitives'] for a in [*p['attributes'].values(), *([p['indices']] if 'indices' in p else [])]})
    for k in j['meshes']:
        for p in k['primitives']:
            p['attributes'] = {q: acc.index(a) for q, a in p['attributes'].items()}
            if 'indices' in p: p['indices'] = acc.index(p['indices'])
    j['accessors'] = [j['accessors'][a] for a in acc]; bv = sorted({a['bufferView'] for a in j['accessors']} | {i['bufferView'] for i in j.get('images', [])}); ra = b''; moi = []
    for i in bv:
        v = dict(j['bufferViews'][i]); o = v.get('byteOffset', 0); v['byteOffset'] = len(ra); ra += B[o:o + v['byteLength']]; ra += bytes(-len(ra) % 4); moi.append(v)
    for a in [*j['accessors'], *j.get('images', [])]: a['bufferView'] = bv.index(a['bufferView'])
    j['bufferViews'] = moi; j['buffers'] = [dict(byteLength=len(ra))]; t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
    return b'glTF' + b''.join(int(x).to_bytes(4, 'little') for x in (2, 28 + len(t) + len(ra), len(t))) + b'JSON' + t + len(ra).to_bytes(4, 'little') + b'BIN\0' + ra
for ra, f in dict(ngoi='v37/khan_gia/nguoi.bin', dung='v37/khan_dai/nguoi.bin', phong='v29/cua/phong.glb', cua='v29/cua/cua.glb').items():
    b = open(f'{GOC}/{f}', 'rb').read(); n0 = len(b)
    if ra == 'cua': b = bo_luoi(b, lambda t: 'nan' in t and t.endswith('_gan'))
    z = gzip.compress(b, 9, mtime=0); open(f'{RA}/{ra}.gz', 'wb').write(z); print(f, n0, '->', len(z))
