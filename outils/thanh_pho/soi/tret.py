import re,json,numpy as np
from PIL import Image,ImageDraw
import sys
D='/home/user/visite-lycee/v37/nha/';s=open(D+'anh2.js').read()
T=json.loads(re.search(r'TO_ANH2 = (\[\[.*?\]\]);',s,re.S)[1]);E={m[0]:json.loads('['+m[1]+']') for m in re.findall(r'"?(cg_\w+_tret)"?: \[([^\]]*)\]',s)}
print(len(E)); K=sorted(E); im={}
def cat(k):
  x,y,w,h,*r=E[k];t=r[-1]
  if t not in im: im[t]=Image.open(D+T[t-1][0].split('?')[0]).convert('RGB')
  return im[t].crop((x,y,x+w,y+h))
if __name__=='__main__':
  K.sort(key=lambda k:(E[k][-1],k)); n=0;C=16;R=20;S=None
  for i,k in enumerate(K):
    if i%(C*R)==0:
      if S: S.save(f'/home/user/kt/tr_{n}.jpg',quality=80); n+=1
      S=Image.new('RGB',(C*120,R*92)); d=ImageDraw.Draw(S)
    a=cat(k); a.thumbnail((118,90)); q=i%(C*R); X,Y=q%C*120,q//C*92; S.paste(a,(X,Y)); d.text((X+2,Y+1),str(i),fill='yellow',stroke_width=2,stroke_fill='black')
    im={t:v for t,v in im.items() if t==E[k][-1]}
  S.save(f'/home/user/kt/tr_{n}.jpg',quality=80); json.dump(K,open('/home/user/kt/tret_k.json','w')); print(n)
