#!/usr/bin/env python3
"""Nén dữ liệu map trường cho v37, không mất gì : python3 outils/thanh_pho/nhe.py   (chạy từ gốc kho)
v14/map.txt (base64, 61 MB) → v37/nhe/map.gz (6 MB) : cùng từng byte, xếp lại theo từng loại số rồi nén ; game.js (giaiMap) giải ngược."""
import base64
import gzip
import json
import os

import numpy as np

RA = 'v37/nhe'
os.makedirs(RA, exist_ok=True)


def ban_do():
    b = np.frombuffer(base64.b64decode(open('v14/map.txt', 'rb').read()), np.uint8)
    nhom = json.load(open('v14/map.json'))['groups']
    o0 = 0
    for g in nhom:                                   # các nhóm phải nối nhau, 32 byte một đỉnh
        assert g['offset'] == o0
        o0 += 32 * g['count']
    lay = lambda a, c: np.concatenate([b[g['offset'] + a * g['count']:g['offset'] + c * g['count']] for g in nhom])
    vi_tri, uv, phap, lm = lay(0, 12), lay(12, 20), lay(20, 24), lay(24, 32)
    d = lm.reshape(-1, 8).copy().view(np.uint32)     # lm : hiệu với đỉnh trước, rồi tách từng byte
    d[1:] -= d[:-1].copy()
    lm2 = d.view(np.uint8).reshape(-1, 8).T
    than = b''.join(np.ascontiguousarray(x).tobytes() for x in (vi_tri, uv, phap, lm2, b[o0:]))
    assert len(than) == len(b)
    z = gzip.compress(than, 9, mtime=0)
    open(f'{RA}/map.gz', 'wb').write(z)
    print('map', len(b), '→', len(z))


if __name__ == '__main__':
    ban_do()
