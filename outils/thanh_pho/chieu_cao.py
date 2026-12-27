"""Chiều cao tầng đo trên dãy ảnh mặt phố (thước mét) → trường « cao », số tầng « t » trong quy_hoach.json.
python3 chieu_cao.py <doc.txt> [--ghi]   (chạy lại sau mỗi lần sinh lại quy_hoach.json, trước quy_hoach.mjs)
doc.txt, mỗi phố một dòng : DAU_ MÃ z1 z2 …|MÃ z1 …   z : cao độ sàn từng tầng tính từ mặt hè (m), đọc trên mặt phẳng tường ; « ! » cuối : đã thấy đến mái, số giá trị = số tầng ; « = » : giữ đúng số đo, không kéo về khoảng thường gặp (ki ốt một tầng có diềm biển cao).
Tầng không thấy trên ảnh (cây, dây điện che) thì bỏ trống : tang.mjs tính theo loại nhà."""
import json,sys,os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'quy_hoach.json'); J=json.load(open(P)); MAY=2.5   # MAY : máy ảnh cao 2,5 m
def noi(T,d):
  if d<=T[0][0]: return T[0][1]
  for a,b in zip(T,T[1:]):
    if d<=b[0]: return a[1]+(b[1]-a[1])*(d-a[0])/((b[0]-a[0]) or 1)
  return T[-1][1]
def mem(v,lo,hi,k): return lo-(lo-v)*.3 if v<lo else hi+(v-hi)*k if v>hi else v   # quá cao : giảm dần chứ không chặn ngang, để không có dãy nhà bằng chằn chặn
DOC={}
for s in open(sys.argv[1]):
  dau,_,r=s.strip().partition(' ')
  for q in r.split('|'):
    v=q.split()
    if len(v)>1: DOC[dau,v[0]]=([float(x) for x in v[1:] if x not in('!','=')],'!' in v,'=' in v)
dung=set(); G=[]
for p in J['pho']:
  for ben,R in p['nha'].items():
    for r in R:
      r.pop('cao',None); k=(p['dau'],r['ma'].removeprefix(p['dau']))
      if k not in DOC: continue
      dung.add(k); z,het,dung_so=DOC[k]
      if het and len(z)!=r['t']: print('số tầng',k,r['t'],'→',len(z)); r['t']=len(z); r['l']=(r['l']+(r['l'][-1:] or 'c')*9)[:r['t']-1]
      z=z[:r['t']]; D=noi(p['mat'][ben],(r['a']+r['b'])/2); D=D if D>4 else 9; F=[0]
      for i,v in enumerate(z):   # sàn tầng i+2 là mép ban công, gần máy ảnh hơn mặt tường ; nhà lùi sau sân thì xa hơn
        nhan=(D+r['lui']-(.85 if i<r['t']-1 and r['l'][i] in 'tsib' else 0))/D; F.append(MAY+(v-MAY)*nhan)
      r['cao']=[round(20*(b-a if dung_so else mem(b-a,3.1 if r['t']>1 else 2.8,4.9,.45) if i==0 else mem(b-a,2.9,3.9,.4)))/20 for i,(a,b) in enumerate(zip(F,F[1:]))]; G.append(r['cao'][0])
print(len(dung),'nhà có số đo ; không tìm thấy :',sorted(set(DOC)-dung)[:20]); print('tầng 1 : %.2f … %.2f, trung bình %.2f'%(min(G),max(G),sum(G)/len(G)))
if '--ghi' in sys.argv:
  json.dump(J,open(P,'w'),ensure_ascii=False,separators=(',',':'))
