import json,struct,io,glob,os,numpy as np
from PIL import Image
D='/mnt/user-data/uploads/Thanh-Nien-Rebuild/'
F={os.path.basename(f)[7:9]:f for f in glob.glob(D+'*/V4/Maison-*-V4.glb')};F.update({'01':D+'01-Welcome/Maison.glb','02':D+'02-Gray-Balconies/V3-fiche-validee/Maison-02-V3.glb','20':D+'20-Green-Glass/Maison.glb','03':'/tmp/tn/g/03.glb'})
TY={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3}
def doc(k):   # → [(tên, P n×3×3, N, UV, màu tuyến tính, ảnh|None, kiểu alpha)], trục glTF, mét
  if k=='19':
    j=json.load(open('/tmp/tn/g/19.json'));A=j['a'];at=j['p']['attributes'];ix=np.array(A[j['p']['indices']],int).ravel()
    n=next(q for q in j['n'] if 'mesh' in q);P=np.array(A[at['POSITION']],float)*n.get('scale',[1]*3)+n.get('translation',[0]*3);UV=np.array(A[at['TEXCOORD_0']],float);t=j['m'][0]['pbrMetallicRoughness']['baseColorTexture'].get('extensions',{}).get('KHR_texture_transform',{});UV=UV*t.get('scale',[1,1])+t.get('offset',[0,0])
    assert 'rotation' not in n; return [('19',P[ix].reshape(-1,3,3),np.array(A[at['NORMAL']],float)[ix].reshape(-1,3,3),UV[ix].reshape(-1,3,2),np.ones(4),Image.open('/tmp/tn/g/19.img'),None)]
  b=open(F[k],'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
  def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];assert 'byteStride' not in v;return np.frombuffer(B,TY[a['componentType']],a['count']*NC[a['type']],v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,NC[a['type']])
  IM=[Image.open(io.BytesIO(B[(v:=j['bufferViews'][i['bufferView']]).get('byteOffset',0):][:v['byteLength']])) for i in j.get('images',[])]
  R=[]
  def di(i,M):
    q=j['nodes'][i];T=np.eye(4)
    if 'matrix' in q:T=np.array(q['matrix']).reshape(4,4).T
    else:
      x,y,z,w=q.get('rotation',[0,0,0,1]);r=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);T[:3,:3]=r*np.array(q.get('scale',[1,1,1]));T[:3,3]=q.get('translation',[0,0,0])
    M=M@T
    if 'mesh' in q:
      for p in j['meshes'][q['mesh']]['primitives']:
        a=p['attributes'];ix=acc(p['indices']).ravel().astype(int);P=acc(a['POSITION'])@M[:3,:3].T+M[:3,3];N=acc(a['NORMAL'])@np.linalg.inv(M[:3,:3]);N=N/np.linalg.norm(N,axis=1,keepdims=True);m=j['materials'][p['material']];pb=m.get('pbrMetallicRoughness',{});t=pb.get('baseColorTexture')
        ix=ix.reshape(-1,3); ix=ix[:,::-1] if np.linalg.det(M[:3,:3])<0 else ix
        R.append((q.get('name','')+'/'+m.get('name',''),P[ix],N[ix],(acc(a['TEXCOORD_0'])[ix].astype(float) if 'TEXCOORD_0' in a else np.zeros(ix.shape+(2,))),np.array(pb.get('baseColorFactor',[1,1,1,1])),IM[j['textures'][t['index']]['source']] if t else None,m.get('alphaMode')))
    for c in q.get('children',[]):di(c,M)
  for i in j['scenes'][0]['nodes']:di(i,np.eye(4))
  return R
if __name__=='__main__':
  for k in sorted(list(F)+['19']):
    R=doc(k);P=np.concatenate([r[1].reshape(-1,3) for r in R]);print('==',k,P.min(0).round(2),P.max(0).round(2))
    for n,p,_,u,c,im,al in R:print('  ',n[:60],len(p),im and im.size,im and im.mode,al,c.round(2).tolist(),'uv',u.reshape(-1,2).min(0).round(2),u.reshape(-1,2).max(0).round(2),'z',p[...,2].min().round(2),p[...,2].max().round(2)) if im else print('  ',n[:60],len(p),al,c.round(2).tolist())
