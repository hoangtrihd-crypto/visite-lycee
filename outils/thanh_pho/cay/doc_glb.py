import json,struct,sys,io,numpy as np
from PIL import Image
CT={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32,5120:np.int8,5122:np.int16}; N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def doc(f):
  b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+n]); B=b[28+n:]
  def acc(i):
    a=J['accessors'][i]; v=J['bufferViews'][a['bufferView']]; d=np.dtype(CT[a['componentType']]); k=N[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); s=v.get('byteStride') or d.itemsize*k
    r=np.lib.stride_tricks.as_strided(np.frombuffer(B,np.uint8,offset=o),(a['count'],d.itemsize*k),(s,1)); r=np.ascontiguousarray(r).view(d).reshape(-1,k)
    return r/np.iinfo(d).max if a.get('normalized') else r
  def img(t):
    if t is None: return None
    v=J['bufferViews'][J['images'][J['textures'][t['index']]['source']]['bufferView']]; return Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]))
  R=[]
  def di(i,M):
    n=J['nodes'][i]; T=np.eye(4)
    if 'matrix' in n: T=np.array(n['matrix']).reshape(4,4).T
    else:
      s=n.get('scale',[1,1,1]); x,y,z,w=n.get('rotation',[0,0,0,1]); T[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])@np.diag(s); T[:3,3]=n.get('translation',[0,0,0])
    M=np.eye(4) if 'skin' in n else M@T
    if 'mesh' in n:
      for p in J['meshes'][n['mesh']]['primitives']:
        a=p['attributes']; m=J['materials'][p['material']]; q=m.get('pbrMetallicRoughness',{}); bt=q.get('baseColorTexture'); uv=acc(a['TEXCOORD_0']) if 'TEXCOORD_0' in a else None
        x=(bt or {}).get('extensions',{}).get('KHR_texture_transform')
        if x and uv is not None: uv=uv*np.array(x.get('scale',[1,1]))+np.array(x.get('offset',[0,0]))
        R.append(dict(v=acc(a['POSITION'])@M[:3,:3].T+M[:3,3],f=acc(p['indices']).reshape(-1,3).astype(int),uv=uv,c=acc(a['COLOR_0'])[:,:3] if 'COLOR_0' in a else None,im=img(bt),base=q.get('baseColorFactor'),mask=m.get('alphaMode')=='MASK',ten=m.get('name')))
    for k in n.get('children',[]): di(k,M)
  for i in J['scenes'][J.get('scene',0)]['nodes']: di(i,np.eye(4))
  return R
if __name__=='__main__':
  for f in sys.argv[1:]:
    for i,m in enumerate(doc(f)): 
      print(f,i,m['ten'],len(m['f']),m['v'].min(0).round(2),m['v'].max(0).round(2),m['im'] and m['im'].size,m['uv'] is not None and (m['uv'].min(0).round(2),m['uv'].max(0).round(2)),m['c'] is not None and m['c'].mean(0).round(2),m['base'])
      if m['im']: m['im'].convert('RGBA').save(f'{f[:-4]}_{i}.png')
