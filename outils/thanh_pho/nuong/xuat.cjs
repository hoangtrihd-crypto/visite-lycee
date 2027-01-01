// Xuất hình khối cả thành phố cho máy nướng : node xuat.cjs (srv.cjs phải đang chạy), khoảng 8 phút. Ghi vào /tmp/n/dump/
// Thứ tự : node xuat.cjs → python3 nuong.py co → node xuat.cjs mat → python3 nuong.py luoi → python3 nuong.py o
// node xuat.cjs lai : xuất lại danh sách mặt, giữ hình khối đã có
const L=require('./lib.cjs');(async()=>{const{b,p}=await L.mo('&nuong=1');await p.waitForTimeout(6000);
console.log(await p.evaluate(async([chiMat,co])=>{const G=__game;let nh;G.scene.traverse(m=>{if(m.name==='thanh_pho')nh=m});const D=await import('/v37/nuong_du.js'),TV=await import('/v37/nha/thu_vien.js');
const gui=(t,a)=>fetch('/'+t,{method:'POST',body:a});
if(!chiMat){const H=TV.veHinh(),tai=t=>new Promise(k=>{const a=new Image();a.onload=()=>k(a);a.src='/v37/nha/'+t});TV.thayWad(H.data,await tai('wad.webp'));TV.thayVat(H.data,await tai('vat_lieu.webp'));
const S=H.S,lopTb=[],LA=new Uint8Array(S*S*H.n);
for(let l=0;l<H.n;l++){let r=0,g=0,b=0,n=0,g1=0;for(let i=0;i<S*S;i++){const q=(l*S*S+i)*4,a=H.data[q+3];LA[l*S*S+i]=a;if(a>100){r+=(H.data[q]/255)**2;g+=(H.data[q+1]/255)**2;b+=(H.data[q+2]/255)**2;g1+=H.data[q+1]/255;n++}}lopTb.push([2*r/n,2*g/n,2*b/n,1.25*g1/n].map(v=>v||.5))}
await gui('lop.u8',LA);
const N=400000;let P=new Float32Array(N*9),UV=new Float32Array(N*6),AL=new Float32Array(N*3),TX=new Int32Array(N*2),c=0,phan=0,tong=0;
const xa=async()=>{if(!c)return;const k=String(phan++).padStart(3,'0');await gui('p'+k+'.f32',P.slice(0,c*9));await gui('uv'+k+'.f32',UV.slice(0,c*6));await gui('al'+k+'.f32',AL.slice(0,c*3));await gui('tx'+k+'.i32',TX.slice(0,c*2));tong+=c;c=0};
const tex=new Map(),TL=[],bo={},srgb=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const layTex=(mt,gan)=>{const k=mt.map;if(!k||!k.image)return -1;if(tex.has(k))return tex.get(k);const I=k.image,w=Math.min(512,I.width||0);if(!w)return -1;const h=Math.max(1,Math.round(I.height*w/I.width)),cv=new OffscreenCanvas(w,h),g=cv.getContext('2d',{willReadFrequently:true});
 try{g.drawImage(I,0,0,w,h)}catch{return -1}const d=g.getImageData(0,0,w,h).data,id=TL.length;TL.push({w,h,d,flip:k.flipY,tep:gan?gan.tep:null,at:mt.alphaTest});tex.set(k,id);return id};
const BO=/^(xe_|bong_xe|den_|vet_|goc_cay|day_|co_nha|ma_nha|nha_xa|cot_dien_xa|cot_day|cay_pho$|ngoai)/;
nh.updateWorldMatrix(true,true);const M4=G.camera.matrix.constructor,DS=[];nh.traverse(m=>{if(m.isMesh&&!BO.test(m.name)&&!BO.test(m.parent.name)&&!(m.userData.lod===2))DS.push(m)});
for(const m of DS){const Ms=[].concat(m.material);if(Ms[0].transparent)continue;
 const g=m.geometry,A=g.attributes,ps=A.position,ix=g.index?g.index.array:null,uv=A.uvn||A.uv,co=A.color,n1=A.m1,n2=A.m2;
 const la=/^cay|_la$|cay_leo/.test(m.name),dat=!co&&!n1,ti=n1?-1:layTex(Ms[0],m.userData.gan),I=TL[ti];let n=0;const q=new Float64Array(9),w=new Float64Array(6);
 const mot=async(i0,i1,mt)=>{const e=mt&&mt.elements;for(let t=i0;t+2<i1;t+=3){if(c===N)await xa();let y0=1e9,y1=-1e9,mx=0,v0=0;
  for(let k=0;k<3;k++){const v=ix?ix[t+k]:t+k;if(!k)v0=v;const x=ps.getX(v),y=ps.getY(v),z=ps.getZ(v);if(e){q[k*3]=e[0]*x+e[4]*y+e[8]*z+e[12];q[k*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];q[k*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}else{q[k*3]=x;q[k*3+1]=y;q[k*3+2]=z}w[k*2]=uv?uv.getX(v):0;w[k*2+1]=uv?uv.getY(v):0;y0=Math.min(y0,q[k*3+1]);y1=Math.max(y1,q[k*3+1]);mx=Math.max(mx,Math.abs(q[k*3]),Math.abs(q[k*3+2]))}
  if(mx>400000||y1-y0>8000){bo['LỚN '+m.name]=Math.round(mx);continue}P.set(q,c*9);UV.set(w,c*6);
  let r=.5,gg=.5,b=.5,tx=-1;
  if(n1){const l=n1.array[v0*4+3],V=n2.array[v0*4+3]>127,T=lopTb[l];r=(n1.array[v0*4]/255)**2*(V?T[0]:T[3]);gg=(n1.array[v0*4+1]/255)**2*(V?T[1]:T[3]);b=(n1.array[v0*4+2]/255)**2*(V?T[2]:T[3]);tx=1000+l}
  else{if(co){r=co.getX(v0);gg=co.getY(v0);b=co.getZ(v0)}
   if(I){const u=(w[0]+w[2]+w[4])/3,vv=(w[1]+w[3]+w[5])/3;let s0=0,s1=0,s2=0,k=0;
    for(let j=0;j<4;j++){let x=j?(u+w[j*2-2])/2:u,y=j?(vv+w[j*2-1])/2:vv;x-=Math.floor(x);y-=Math.floor(y);if(I.flip)y=1-y;const o=(Math.min(I.h-1,Math.floor(y*I.h))*I.w+Math.min(I.w-1,Math.floor(x*I.w)))*4;if(I.d[o+3]>100){s0+=srgb(I.d[o]/255);s1+=srgb(I.d[o+1]/255);s2+=srgb(I.d[o+2]/255);k++}}
    if(k){r*=s0/k;gg*=s1/k;b*=s2/k}if(Ms[0].alphaTest)tx=ti}
   else if(!co){r=gg=.35;b=.36}}
  AL[c*3]=r;AL[c*3+1]=gg;AL[c*3+2]=b;TX[c*2]=tx;TX[c*2+1]=la?1:dat?3:0;c++;n++}};
 const het=ix?ix.length:ps.count;
 if(m.isBatchedMesh){for(let i=0;i<m._instanceInfo.length;i++){const J=m._instanceInfo[i];if(!J.active)continue;const mt=new M4();m.getMatrixAt(i,mt);const r=m.getGeometryRangeAt(J.geometryIndex);await mot(r.start,r.start+r.count,mt)}}
 else if(m.isInstancedMesh){for(let i=0;i<m.count;i++){const mt=new M4();m.getMatrixAt(i,mt);await mot(0,het,mt)}}
 else await mot(0,het,null);
 const k=(m.name||'?').replace(/\d+/g,'#');bo[k]=(bo[k]||0)+n}
// cây phố : mọi cây của cả thành phố, mức chi tiết thứ hai
let B;nh.traverse(m=>{if(m.name==='cay_pho')B=m});let cay=0;if(B){const g=B.geometry,ps=g.attributes.position,uv=g.attributes.uv,co=g.attributes.color,ix=g.index.array,ti=layTex([].concat(B.material)[0]);for(const e of B.userData.ds){const r=B.getGeometryRangeAt(B.userData.gid[e.id[1]]),E=e.m.elements;cay++;for(let t=r.start;t+2<r.start+r.count;t+=3){if(c===N)await xa();for(let k=0;k<3;k++){const v=ix[t+k],x=ps.getX(v),y=ps.getY(v),z=ps.getZ(v);P[c*9+k*3]=E[0]*x+E[4]*y+E[8]*z+E[12];P[c*9+k*3+1]=E[1]*x+E[5]*y+E[9]*z+E[13];P[c*9+k*3+2]=E[2]*x+E[6]*y+E[10]*z+E[14];UV[c*6+k*2]=uv.getX(v);UV[c*6+k*2+1]=uv.getY(v)}AL[c*3]=.1*e.c[0];AL[c*3+1]=.15*e.c[1];AL[c*3+2]=.05*e.c[2];TX[c*2]=ti;TX[c*2+1]=1;c++}}}
await xa();
for(let i=0;i<TL.length;i++){const t=TL[i];if(!t.at)continue;const A=new Uint8Array(t.w*t.h);for(let j=0;j<A.length;j++)A[j]=t.d[j*4+3];await gui('t'+i+'.u8',A)}
await gui('meta.json',JSON.stringify({S,n:H.n,phan,tex:TL.map(({w,h,flip,tep,at})=>({w,h,flip,tep,at}))}));
globalThis.__sx=Object.entries(bo).sort((a,b)=>b[1]-a[1]).slice(0,25);globalThis.__so=[tong,phan,cay]}
// các mặt cần nướng, theo ô ; lần đầu ghi mặt trần cho nuong.py co, lần « mat » xếp vào trang theo cờ
const O=new Map(),thay=new Set();let trung=0,luoi=0,o=0;for(const m of D.layMat(nh)){const k=D.khoa(m);if(thay.has(k)){trung++;continue}thay.add(k);luoi++;for(const[e,H]of D.xep(m,co?c=>co[c]?.[k]:null)){let l=O.get(e);if(!l)O.set(e,l=[]);l.push([k,H,m])}}
const J={};let QP=[],QI=[],nq=0,trang=0;const qf=[],qi=[],C=co?'':'_tran';
for(const e of [...O.keys()].sort()){if(O.get(e).every(q=>!q[2].name))continue;   /* ô chỉ có khối lót, chưa vẽ phố : dùng lưới điểm */
 const l=O.get(e).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0),r={};let pg=0,y=0;const q0=nq;
 for(const[k,H,m]of l){const a=m.geometry.attributes.position.array,mat=(A,B,C,E)=>{const X=[a[A*3],a[A*3+1],a[A*3+2]],Y=[a[B*3],a[B*3+1],a[B*3+2]],W=[a[C*3],a[C*3+1],a[C*3+2]];QP.push(...X,...Y,...W,...(E>=0?[a[E*3],a[E*3+1],a[E*3+2]]:X.map((v,i)=>v+W[i]-Y[i])));nq++};
  if(!co){r[k]=[nq,H.length];for(const q of H)mat(q[0],q[1],q[2],q[3]);continue}
  if(!H.length)continue;if(y+H[0].h>D.TR){pg++;y=0}r[k]=[pg,y,co[e][k]];
  [pg,y]=D.dat(H,pg,y,(q,p,yy)=>{for(const[A,B,C,E,x,w,h,hai,,f]of q){mat(A,B,C,E);QI.push(p,x,yy,w,h,f)}})}
 J[e]={n:pg+1,q0,q1:nq,muc:r};trang+=pg+1;o++;if(QP.length>3e6){qf.push(new Float32Array(QP));qi.push(new Int32Array(QI));QP=[];QI=[]}}
qf.push(new Float32Array(QP));qi.push(new Int32Array(QI));await gui('qp'+C+'.f32',new Blob(qf));if(co)await gui('qi.i32',new Blob(qi));await gui('o'+C+'.json',JSON.stringify(J));
return JSON.stringify({o,trang,mat:nq,luoi,trung,so:globalThis.__so,sx:globalThis.__sx})},[!!process.argv[2],process.argv[2]==='mat'?JSON.parse(require('fs').readFileSync('/tmp/n/dump/co.json')):null]));await b.close()})()
