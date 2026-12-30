const L=require('./lib.cjs');(async()=>{const{b,p}=await L.mo('&nang='+(process.argv[2]||8));await L.den(p,[-10500,-11550,85],100);for(let i=0;i<12;i++){await p.evaluate(()=>__game.render());await p.waitForTimeout(400)}
console.log(await p.evaluate(async()=>{const G=__game;let nh;G.scene.traverse(m=>{if(m.name==='thanh_pho')nh=m});const D=await import('/v37/nuong_du.js'),TV=await import('/v37/nha/thu_vien.js');
const gui=(t,a)=>fetch('/'+t,{method:'POST',body:a});
// lớp vật liệu của nhà
const H=TV.veHinh(),tai=t=>new Promise(k=>{const a=new Image();a.onload=()=>k(a);a.src='/v37/nha/'+t});TV.thayWad(H.data,await tai('wad.webp'));TV.thayVat(H.data,await tai('vat_lieu.webp'));
const S=H.S,lopTb=[],LA=new Uint8Array(S*S*H.n);
for(let l=0;l<H.n;l++){let r=0,g=0,b=0,n=0,g1=0;for(let i=0;i<S*S;i++){const q=(l*S*S+i)*4,a=H.data[q+3];LA[l*S*S+i]=a;if(a>100){r+=(H.data[q]/255)**2;g+=(H.data[q+1]/255)**2;b+=(H.data[q+2]/255)**2;g1+=H.data[q+1]/255;n++}}lopTb.push([2*r/n,2*g/n,2*b/n,1.25*g1/n].map(v=>v||.5))}
await gui('lop.u8',LA);
const P=[],UV=[],AL=[],TX=[],tex=new Map(),TL=[],bo={};
const srgb=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const layTex=(mt,gan)=>{const k=mt.map;if(!k||!k.image)return -1;if(tex.has(k))return tex.get(k);const I=k.image,w=Math.min(1024,I.width||0);if(!w)return -1;const h=Math.max(1,Math.round(I.height*w/I.width)),c=new OffscreenCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true});
 try{g.drawImage(I,0,0,w,h)}catch{return -1}const d=g.getImageData(0,0,w,h).data,id=TL.length;TL.push({w,h,d,flip:k.flipY,tep:gan?gan.tep:null,at:mt.alphaTest,rep:k.wrapS===1000});tex.set(k,id);return id};
const Z=[-13600,-7200,8700,14300],BO=/^(bong_xe|den_|vet_ban|goc_cay$|day_|co_nha|ma_nha|bien_hieu|nha_xa|cot_dien_xa|cot_day)/;
nh.updateWorldMatrix(true,true);const T=G.camera.matrix.constructor;
nh.traverse(m=>{
 if(!m.isMesh||BO.test(m.name)||BO.test(m.parent.name)&&m.parent.name!=='xe_dung')return;
 const Ms=[].concat(m.material);if(Ms[0].transparent)return;
 const g=m.geometry,A=g.attributes,a=A.position.array,ps=A.position,ix=g.index?g.index.array:null,uv=A.uvn||A.uv,co=A.color,n1=A.m1,n2=A.m2;
 const la=/^cay|_la$|cay_leo/.test(m.name),xe=/^xe_/.test(m.name),dat=!co&&!n1&&!xe;const ti=n1?-1:layTex(Ms[0],m.userData.gan),I=TL[ti];let n=0;
 const mot=(i0,i1,mt)=>{const e=mt&&mt.elements;for(let t=i0;t+2<i1;t+=3){
  const q=[],v=[0,1,2].map(k=>ix?ix[t+k]:t+k);
  for(const k of v){const x=ps.getX(k),y=ps.getY(k),z=ps.getZ(k);if(e)q.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);else q.push(x,y,z)}
  if(Math.max(q[0],q[3],q[6])<Z[0]||Math.min(q[0],q[3],q[6])>Z[1]||Math.max(q[2],q[5],q[8])<Z[2]||Math.min(q[2],q[5],q[8])>Z[3])continue;
  if(Math.max(...q)>60000||Math.min(...q)<-60000||Math.max(q[1],q[4],q[7])-Math.min(q[1],q[4],q[7])>4000){bo['LỚN '+m.name+' '+ps.constructor.name]=q.map(Math.round).join();continue}for(const x of q)P.push(x);const w=[];for(const k of v)w.push(uv?uv.getX(k):0,uv?uv.getY(k):0);UV.push(...w);
  let c=[.5,.5,.5],tx=-1;
  if(n1){const l=n1.array[v[0]*4+3],V=n2.array[v[0]*4+3]>127;c=[0,1,2].map(j=>(n1.array[v[0]*4+j]/255)**2*(V?lopTb[l][j]:lopTb[l][3]));tx=1000+l}
  else{
   if(co)c=[co.getX(v[0]),co.getY(v[0]),co.getZ(v[0])];
   if(I){const u=(w[0]+w[2]+w[4])/3,y0=(w[1]+w[3]+w[5])/3,s=[0,0,0];let k=0;
    for(const [x0,yy] of [[u,y0],[(u+w[0])/2,(y0+w[1])/2],[(u+w[2])/2,(y0+w[3])/2],[(u+w[4])/2,(y0+w[5])/2]]){let x=x0-Math.floor(x0),y=yy-Math.floor(yy);if(I.flip)y=1-y;const o=(Math.min(I.h-1,Math.floor(y*I.h))*I.w+Math.min(I.w-1,Math.floor(x*I.w)))*4;if(I.d[o+3]>100){for(let j=0;j<3;j++)s[j]+=srgb(I.d[o+j]/255);k++}}
    if(k)c=c.map((q,j)=>q*s[j]/k);if(Ms[0].alphaTest)tx=ti}
   else if(!co)c=[.35,.35,.36]}
  AL.push(...c);TX.push(tx,la?1:xe?2:dat?3:0);n++}};
 const het=ix?ix.length:ps.count;
 if(m.isBatchedMesh){for(let i=0;i<m._instanceInfo.length;i++){const J=m._instanceInfo[i];if(!J.active||!J.visible)continue;const mt=new T();m.getMatrixAt(i,mt);const x=mt.elements[12],z=mt.elements[14];if(x<Z[0]-400||x>Z[1]+400||z<Z[2]-400||z>Z[3]+400)continue;const r=m.getGeometryRangeAt(J.geometryIndex);mot(r.start,r.start+r.count,mt)}}
 else if(m.isInstancedMesh){for(let i=0;i<m.count;i++){const mt=new T();m.getMatrixAt(i,mt);mot(0,het,mt)}}
 else mot(0,het,null);
 if(n)bo[m.name||'?']=(bo[m.name||'?']||0)+n});
const QP=[],QI=[],J={W:D.VUNG.W,H:0,luoi:{}};let so=0,trung=0;
for(const m of D.layMat(nh)){const k=D.khoa(m);if(k in J.luoi){trung++;continue}const{q,cao}=D.xep(m);if(!q.length)continue;J.luoi[k]=J.H;
 const a=m.geometry.attributes.position.array,p=i=>[a[i*3],a[i*3+1],a[i*3+2]];
 for(const [A,B,C,E,x,y,w,h,hai] of q){const X=p(A),Y=p(B),W=p(C);QP.push(...X,...Y,...W,...(E>=0?p(E):X.map((v,i)=>v+W[i]-Y[i])));QI.push(x,J.H+y,w,h,hai)}
 J.H+=cao;so++}
J.H=Math.ceil(J.H/4)*4;
await gui('p.f32',new Float32Array(P));await gui('uv.f32',new Float32Array(UV));await gui('al.f32',new Float32Array(AL));await gui('tx.i32',new Int32Array(TX));await gui('qp.f32',new Float32Array(QP));await gui('qi.i32',new Int32Array(QI));
for(let i=0;i<TL.length;i++){const t=TL[i];if(!t.at)continue;const A=new Uint8Array(t.w*t.h);for(let j=0;j<A.length;j++)A[j]=t.d[j*4+3];await gui('t'+i+'.u8',A)}
await gui('thd.json',JSON.stringify(J));await gui('meta.json',JSON.stringify({S,n:H.n,tex:TL.map(({w,h,flip,tep,at,rep})=>({w,h,flip,tep,at,rep}))}));
return JSON.stringify({tam:TX.length/2,o:QI.length/5,luoi:so,trung,H:J.H,bo})}));await b.close()})()
