import struct
def read_wad(path):
    d=open(path,'rb').read()
    n,off=struct.unpack('<ii',d[4:12]); tex={}
    for k in range(n):
        fp,ds,sz,typ,comp,_,_,name=struct.unpack('<iiibbbb16s',d[off+32*k:off+32*k+32])
        name=name.split(b'\0')[0].decode('latin1')
        if typ!=0x43: continue
        w,h=struct.unpack('<ii',d[fp+16:fp+24]); o0=struct.unpack('<i',d[fp+24:fp+28])[0]
        o3=struct.unpack('<i',d[fp+36:fp+40])[0]
        px=d[fp+o0:fp+o0+w*h]
        p=fp+o3+(w//8)*(h//8)+2
        pal=d[p:p+768]
        tex[name.upper()]=(w,h,px,pal)
    return tex
