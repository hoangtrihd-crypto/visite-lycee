"""Thay khối thô của một nhà bằng hình khối chi tiết (o_pho/nha_chi_tiet.py) ; chạy SAU CÙNG, chạy lại được nhiều lần.

python3 chi_tiet.py <v37/tp/khoi_do.json>
Mỗi nhà nhận thêm ct = [[màu, đa giác mặt trước, đa giác mặt sau]…] (toạ độ map) ; p, so, mt giữ nguyên nên biển số và bản đồ nhìn từ trên cao không đổi."""
import sys, json, math, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'o_pho'))
from nha_chi_tiet import NHA
U = 39.37; T = sys.argv[1]; D = json.load(open(T))
for so, n in NHA.items():
    e, = [e for e in D['da'] if e.get('so') == so and 'mt' in e]
    ax, ay, bx, by = e['mt']; l = math.hypot(bx - ax, by - ay); ux, uy = (bx - ax) / l, (by - ay) / l
    cx, cy = (sum(q[i] for q in e['p']) / len(e['p']) for i in (0, 1))
    if -uy * (cx - ax) + ux * (cy - ay) < 0: ax, ay, ux, uy = bx, by, -ux, -uy      # u : trái → phải khi nhìn từ phố vào
    k = l / n['rong']                                  # khớp bề ngang đã vẽ của dãy phố
    diem = lambda s, o, z: [round(ax + ux * s * k + uy * o * U, 1), round(ay + uy * s * k - ux * o * U, 1), round(z * U, 1)]
    e['ct'] = [[m, [diem(s, max(o), z) for s, z in q], [diem(s, min(o), z) for s, z in q]] for _, m, o, q in n['khoi']]
    e['h'] = round(n['cao'] * U, 1); e['bz'] = [round(3.62 * U, 1), round(.12 * U, 1)]     # biển số : cao, nhô ra
    print(so, len(e['ct']), 'khối, cao', n['cao'], 'm')
json.dump(D, open(T, 'w'), ensure_ascii=False, separators=(',', ':'))
