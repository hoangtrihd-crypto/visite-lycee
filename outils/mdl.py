"""GoldSrc studio model (.mdl v10) -> triangles in model space (Z up), pose = sequence 0, frame 0."""
import struct, math
from PIL import Image

def _i(d, o): return struct.unpack_from('<i', d, o)[0]

def angle_quat(a):
    sr, cr = math.sin(a[0] / 2), math.cos(a[0] / 2)
    sp, cp = math.sin(a[1] / 2), math.cos(a[1] / 2)
    sy, cy = math.sin(a[2] / 2), math.cos(a[2] / 2)
    return (sr*cp*cy - cr*sp*sy, cr*sp*cy + sr*cp*sy, cr*cp*sy - sr*sp*cy, cr*cp*cy + sr*sp*sy)

def quat_mat(q, t):
    x, y, z, w = q
    return [[1-2*y*y-2*z*z, 2*x*y-2*w*z, 2*x*z+2*w*y, t[0]],
            [2*x*y+2*w*z, 1-2*x*x-2*z*z, 2*y*z-2*w*x, t[1]],
            [2*x*z-2*w*y, 2*y*z+2*w*x, 1-2*x*x-2*y*y, t[2]]]

def mul(a, b):
    r = [[0]*4 for _ in range(3)]
    for i in range(3):
        for j in range(4):
            r[i][j] = sum(a[i][k]*b[k][j] for k in range(3)) + (a[i][3] if j == 3 else 0)
    return r

def xf(m, v, w=1):
    return tuple(m[i][0]*v[0] + m[i][1]*v[1] + m[i][2]*v[2] + (m[i][3] if w else 0) for i in range(3))

def load(path):
    d = open(path, 'rb').read()
    assert d[:4] == b'IDST'
    numbones, boneindex = _i(d, 140), _i(d, 144)
    numseq, seqindex = _i(d, 164), _i(d, 168)
    numtex, texindex = _i(d, 180), _i(d, 184)
    numskinref, numskinfam, skinindex = _i(d, 192), _i(d, 196), _i(d, 200)
    numbody, bodyindex = _i(d, 204), _i(d, 208)
    # bones + frame 0 of sequence 0
    bones = []
    for b in range(numbones):
        o = boneindex + 112 * b
        parent = _i(d, o + 32)
        value = list(struct.unpack_from('<6f', d, o + 64))
        scale = struct.unpack_from('<6f', d, o + 88)
        bones.append([parent, value, scale])
    if numseq and _i(d, seqindex + 156) == 0:  # seqgroup 0 -> anims in this file
        animindex = _i(d, seqindex + 124)
        for b, (parent, value, scale) in enumerate(bones):
            offs = struct.unpack_from('<6H', d, animindex + 12 * b)
            for j in range(6):
                if offs[j]:
                    p = animindex + 12 * b + offs[j]
                    valid = d[p]
                    if valid > 0:
                        value[j] += struct.unpack_from('<h', d, p + 2)[0] * scale[j]
    mats = []
    for parent, value, scale in bones:
        m = quat_mat(angle_quat(value[3:6]), value[0:3])
        mats.append(mul(mats[parent], m) if parent >= 0 else m)
    # textures
    texs = []
    for t in range(numtex):
        o = texindex + 80 * t
        name = d[o:o+64].split(b'\0')[0].decode('latin1')
        flags, w, h, idx = struct.unpack_from('<4i', d, o + 64)
        px = d[idx:idx + w*h]; pal = bytearray(d[idx + w*h: idx + w*h + 768])
        masked = bool(flags & 0x40)
        if masked:
            cnt = [0, 0, 0, 0]
            for i in px:
                if i != 255: cnt[0] += pal[3*i]; cnt[1] += pal[3*i+1]; cnt[2] += pal[3*i+2]; cnt[3] += 1
            if cnt[3]: pal[765:768] = bytes(c // cnt[3] for c in cnt[:3])
        im = Image.frombytes('P', (w, h), px); im.putpalette(bytes(pal))
        if masked: im.info['transparency'] = 255; im = im.convert('RGBA')
        else: im = im.convert('RGB')
        texs.append(dict(name=name, w=w, h=h, masked=masked, additive=bool(flags & 0x20), image=im))
    skins = [list(struct.unpack_from('<%dh' % numskinref, d, skinindex + 2 * numskinref * f)) for f in range(max(1, numskinfam))]
    bodyparts = []
    for bp in range(numbody):
        o = bodyindex + 76 * bp
        nummodels, base, modelindex = _i(d, o + 64), _i(d, o + 68), _i(d, o + 72)
        bodyparts.append((nummodels, base, modelindex))

    def geometry(body=0, skin=0):
        """-> {texture index: [(pos, normal, uv) * 3 per triangle]}"""
        skin = skins[skin if skin < len(skins) else 0]
        out = {}
        for nummodels, base, modelindex in bodyparts:
            sub = (body // max(1, base)) % max(1, nummodels)
            mo = modelindex + 112 * sub
            nummesh, meshindex, numverts, vinfo, vindex, numnorms, ninfo, nindex = struct.unpack_from('<8i', d, mo + 72)
            vb = d[vinfo:vinfo + numverts]; nb = d[ninfo:ninfo + numnorms]
            V = [xf(mats[vb[i]], struct.unpack_from('<3f', d, vindex + 12*i)) for i in range(numverts)]
            N = [xf(mats[nb[i]], struct.unpack_from('<3f', d, nindex + 12*i), 0) for i in range(numnorms)]
            for m in range(nummesh):
                numtris, triindex, skinref, _, _ = struct.unpack_from('<5i', d, meshindex + 20*m)
                ti = skin[skinref] if skinref < len(skin) else skinref
                tex = texs[ti]; lst = out.setdefault(ti, [])
                p = triindex
                while True:
                    n = struct.unpack_from('<h', d, p)[0]; p += 2
                    if n == 0: break
                    fan = n < 0; n = abs(n)
                    pts = []
                    for _ in range(n):
                        vi, ni, s, t = struct.unpack_from('<4h', d, p); p += 8
                        pts.append((V[vi], N[ni], ((s + .5) / tex['w'], (t + .5) / tex['h'])))
                    for k in range(2, n):
                        if fan: tri = (pts[0], pts[k-1], pts[k])
                        elif k % 2: tri = (pts[k-1], pts[k-2], pts[k])
                        else: tri = (pts[k-2], pts[k-1], pts[k])
                        # GoldSrc winding is clockwise seen from outside: reverse for CCW
                        lst.append((tri[0], tri[2], tri[1]))
        return out
    return dict(textures=texs, geometry=geometry, skins=len(skins))
