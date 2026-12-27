"""Đặt mặt tiền ChatGPT (cg_nha.py, mã A + số nhà) vào v37/nha/hai_ba_trung.json : giữ số nhà, góc phố, sân, tường hông của dòng cũ ; thay phần còn lại.
python3 hai_ba_trung/dat_cg.py <repo>   (sau chatgpt.py ; chạy lại được)"""
import json,re,sys
R=sys.argv[1]; P=f'{R}/v37/nha/hai_ba_trung.json'
# mái che đo trên ảnh khảo sát : loại, màu, màu 2, nhô (m), độ cao treo (m, ngay dưới biển)
BAT={
  'HĐ3':('bat', '#2f6fb8', '#e8eef4', 1.2, 2.4),
  '114':('bat', '#2a62b8', '#dfe6ec', 1.8, 3.48),
  '112':('ngoi', '#8a3a30', None, 1.2, 3.75),
  '104':('bat', '#2a62b0', None, 1, 3.53),
  '84':('bat', '#2a68c0', None, 1.3, 3.08),
  '82':('bat', '#8a6f50', '#ece2cc', 1.1, 2.84),
  '76':('bat', '#35598a', '#c0bcb0', 0.9, 4.02),
  '74':('bat', '#35506f', '#b8b4a8', 1.6, 4.11),
  '72B':('bat', '#2f62b0', None, 1.4, 2.47),
  'HĐ12':('ton', '#d5d8d8', None, 0.9, 2.8),
  'HĐ14':('bat', '#2a68c8', None, 1.3, 3.37),
  'HĐ21':('bat', '#2a5fc8', '#a8b8a4', 1.3, 2.99),
  'HĐ22':('bat', '#2f7a5a', '#2a5fc0', 1.4, 3.65),
  'HĐ23':('ton', '#2a5a98', None, 1.3, 2.47),
  'HĐ24':('ton', '#c4c6c0', None, 1.1, 2.92),
  'HĐ25':('bat', '#2a6ab8', None, 1.2, 3.01),
  '52':('ton', '#1f7a54', None, 1.1, 2.92),
  '46':('bat', '#2458b8', None, 1.2, 3.93),
  '42':('bat', '#35b04a', None, 1, 3.28),
  '40':('bat', '#3f9a58', None, 1, 2.57),
  '36':('ton', '#d8cf98', None, 0.7, 3.64),
  'HT47':('bat', '#2a62c0', None, 1.8, 3.55),
  'HT52':('ngoi', '#a8485a', None, 0.7, 2.85),
  'HT54':('ton', '#a8a294', None, 1.4, 3.4),
  'HT55':('bat', '#cfc8b8', None, 1.3, 2.75),
  'HT56':('bat', '#d8d4d8', None, 1.6, 3.2),
  'HT58':('bat', '#d8ccb8', '#efe8dc', 1.4, 3.45),
  '9B':('bat', '#a8b0ac', '#e8ece8', 1.1, 3.75),
  '3':('bat', '#2464b8', None, 1.2, 3.55),
  '1B':('bat', '#4a90c4', '#eceff2', 1.2, 3.9),
  '1':('bat', '#3f84c8', None, 1.1, 3.8),
  'HT71':('bat', '#2fa85c', None, 1.2, 3.85),
  '77B':('ton', '#b8b4a8', None, 1, 4.1),
  '17':('bat', '#2f5f8a', None, 1.3, 3.75),
  '33':('nhua', '#d8d4c4', None, 1.8, 3.8),
  '35':('bat', '#2f6b50', '#dfe6e0', 1.3, 3.6),
  '53':('bat', '#2f6fb8', None, 1.4, 3.6),
  '55':('bat', '#3f86d8', None, 1.6, 4.25),
  '91':('bat', '#33a548', '#f0f2ee', 1.3, 4.3),
  '99':('bat', '#2d7fc0', '#e8eef4', 1.4, 2.75),
  '103':('ton', '#2f6b50', None, 1.2, 3.75),
  '105':('ton', '#2f6b50', None, 1.2, 4.15),
  '51':('bat', '#2f6fc0', None, 1.3, 3.95),
}
MAI={'92':{'k':'ngoi','m':'#a8553a'},'62':None,'34':None,'HĐ21':None,'HĐ22':{'k':'ton','m':'#5f8fb4','ra':.5},'HT53':{'k':'ton','m':'#3f6a60','ra':0},'HT55':None,'HT56':None,'HT67':None,'3':None,'1B':None}   # mái khác mái bằng ; None : giữ mái của dòng cũ
CG={m[1]:json.loads(m[2])[1] for m in re.finditer(r'^  cg_A(\S+): (\[.*\]),$',open(f'{R}/v37/nha/mau_cg.js').read(),re.M)}
CAO=json.load(open(f'{R}/outils/thanh_pho/hai_ba_trung/cao.json'))   # cao từng tầng (m), đo trên dãy ảnh ; tầng bị che : tính theo tỉ lệ ảnh hoặc loại nhà. Nhà có ảnh : cùng số trong cg_nha.py
s=open(P).read(); i=s.index('"nha":[')+8; D=json.loads(s); d=0
for j,N in enumerate(D['nha']):
  k=str(N.get('ma') or N['so']); N['cao']=CAO.get(k,N['cao']); N['t']=len(N['cao']); N['l']=N['l'][:N['t']-1]; M=CG.get(k.replace(' THĐ','THD').replace('HĐ','HD'))
  if not M: continue
  M=json.loads(json.dumps(M)); H={q:N[q] for q in('so','ma') if q in N}; H.update(M); H.update({q:N[q] for q in('goc','theo','san','hong','tphu') if q in N}); d+=1
  if k in BAT: b=BAT[k]; H['t1']['mai']={'k':b[0],'m':b[1],**({'m2':b[2],'soc':1} if b[2] else {}),'ra':b[3],'z':b[4]}
  if k in MAI: H['mai']={**(MAI[k] or N['mai']),**({'anh':M['mai']['anh']} if 'anh' in M['mai'] else {})}
  D['nha'][j]=H
open(P,'w').write(s[:i]+',\n'.join(json.dumps(N,ensure_ascii=False,separators=(',',':')) for N in D['nha'])+'\n]}\n'); print(d,'nhà Hai Bà Trưng có ảnh')
