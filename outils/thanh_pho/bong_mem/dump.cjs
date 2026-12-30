const L=require('./lib.cjs');(async()=>{const{b,p}=await L.mo();await L.den(p,[-10600,-11900,90],180);await p.waitForTimeout(6000);
console.log(await p.evaluate(async()=>{const G=__game;let nh;G.scene.traverse(m=>{if(m.name==='thanh_pho')nh=m});
const Z=[-13600,-7200,8700,14300],BO=/^(xe_|bong_xe|den_|vet_ban|goc_cay$|cot_|day_|co_nha|ma_nha|bien_hieu|nha_xa|rao_cay|cay_leo|thien_tue)/;
const S=[],W=[];let bo={};
const t9=[];const day=(P,w)=>{const x0=Math.min(P[0],P[3],P[6]),x1=Math.max(P[0],P[3],P[6]),z0=Math.min(P[2],P[5],P[8]),z1=Math.max(P[2],P[5],P[8]);if(x1<Z[0]||x0>Z[1]||z1<Z[2]||z0>Z[3])return 0;for(let i=0;i<9;i++)S.push(P[i]);W.push(w);return 1};
nh.traverse(m=>{if(!m.isMesh||BO.test(m.name)||BO.test(m.parent.name))return;const M=[].concat(m.material)[0];if(M.transparent)return;const g=m.geometry,a=g.attributes.position.array,ix=g.index?.array;
 const w=/^cay|_la$/.test(m.name)?128:/anh_cua/.test(m.name)?128:255;let n=0;
 const mot=(i0,i1,mt)=>{const P=new Array(9),e=mt&&mt.elements;for(let t=i0;t+2<i1;t+=3){for(let k=0;k<3;k++){const v=(ix?ix[t+k]:t+k)*3,x=a[v],y=a[v+1],z=a[v+2];if(e){P[k*3]=e[0]*x+e[4]*y+e[8]*z+e[12];P[k*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[k*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}else{P[k*3]=x;P[k*3+1]=y;P[k*3+2]=z}}n+=day(P,w)}};
 const T=G.camera.matrix.constructor;const het=ix?ix.length:a.length/3;
 if(m.isBatchedMesh){const N=m.instanceCount??m._instanceInfo.length;for(let i=0;i<m._instanceInfo.length;i++){const I=m._instanceInfo[i];if(!I.active)continue;const mt=new T();m.getMatrixAt(i,mt);const x=mt.elements[12],z=mt.elements[14];if(x<Z[0]-400||x>Z[1]+400||z<Z[2]-400||z>Z[3]+400)continue;const r=m.getGeometryRangeAt(I.geometryIndex);mot(r.start,r.start+r.count,mt)}}
 else if(m.isInstancedMesh){for(let i=0;i<m.count;i++){const mt=new T();m.getMatrixAt(i,mt);mot(0,het,mt)}}
 else mot(0,het,null);
 if(n)bo[m.name||'?']=(bo[m.name||'?']||0)+n});
await fetch('/tri.f32',{method:'POST',body:new Float32Array(S)});await fetch('/w.u8',{method:'POST',body:new Uint8Array(W)});
return JSON.stringify([W.length,bo])}));await b.close()})()
