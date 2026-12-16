"""Parse Worldcraft/Hammer RMF (v2.2) -> dict of brushes/entities."""
import struct, sys, json

class R:
    def __init__(s, d): s.d=d; s.p=0
    def take(s,n): b=s.d[s.p:s.p+n]; s.p+=n; return b
    def i(s): return struct.unpack('<i',s.take(4))[0]
    def f(s): return struct.unpack('<f',s.take(4))[0]
    def fs(s,n): return struct.unpack('<%df'%n,s.take(4*n))
    def b(s): return s.take(1)[0]
    def ns(s):
        n=s.b(); return s.take(n).split(b'\0')[0].decode('latin1')
    def fixed(s,n): return s.take(n).split(b'\0')[0].decode('latin1')

def read_face(r):
    tex=r.fixed(256); r.f()
    ua=r.fs(3); us=r.f(); va=r.fs(3); vs=r.f()
    rot=r.f(); usc=r.f(); vsc=r.f(); r.take(16)
    n=r.i(); verts=[r.fs(3) for _ in range(n)]
    plane=r.fs(9)
    return dict(tex=tex,ua=ua,us=us,va=va,vs=vs,usc=usc,vsc=vsc,verts=verts,plane=plane)

def read_obj(r, out, ent):
    t=r.ns()
    vis=r.i(); col=r.take(3)
    if t=='CMapSolid':
        r.i()  # children
        nf=r.i(); faces=[read_face(r) for _ in range(nf)]
        out['brushes'].append(dict(ent=ent,faces=faces))
    elif t=='CMapEntity':
        nb=r.i(); eid=len(out['entities']); out['entities'].append(None)
        for _ in range(nb): read_obj(r,out,eid)
        cls=r.ns(); r.take(4); flags=r.i(); nkv=r.i()
        kv={}
        for _ in range(nkv):
            k=r.ns(); v=r.ns(); kv[k]=v
        r.take(14); org=r.fs(3); r.take(4)
        out['entities'][eid]=dict(classname=cls,flags=flags,kv=kv,origin=org)
    elif t=='CMapGroup':
        n=r.i()
        for _ in range(n): read_obj(r,out,ent)
    else:
        raise ValueError('unknown %s at %d'%(t,r.p))

def parse(path):
    r=R(open(path,'rb').read())
    ver=r.f(); assert r.take(3)==b'RMF'
    nvg=r.i(); r.take(140*nvg)
    out=dict(brushes=[],entities=[])
    assert r.ns()=='CMapWorld'
    r.i(); r.take(3); n=r.i()
    for _ in range(n): read_obj(r,out,None)
    cls=r.ns(); r.take(4); flags=r.i(); nkv=r.i(); kv={}
    for _ in range(nkv):
        k=r.ns(); v=r.ns(); kv[k]=v
    out['world']=kv
    return out

if __name__=='__main__':
    m=parse(sys.argv[1])
    json.dump(m,open(sys.argv[2],'w'))
