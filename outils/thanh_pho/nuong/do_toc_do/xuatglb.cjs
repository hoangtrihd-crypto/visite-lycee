// xuất khu Ngã Sáu đã cắt ra GLB (đơn vị inch như game)
const L=require('./lib.cjs');(async()=>{const{b,p}=await L.mo('&vung=ngasau&nuong=0',[800,500]);
await L.den(p,[-39250,-17850,85],0,0);for(let i=0;i<40;i++){await p.evaluate(()=>__game.render());await p.waitForTimeout(100)}
const r=await p.evaluate(async()=>{const {GLTFExporter}=await import('/lib/_tmp/GLTFExporter.js');const G=__game,T=G.THREE,C=new T.Vector3(-39250,0,17850),R=3300;
 const keep=new T.Group(),bb=new T.Box3(),st={m:0,tri:0,skip:{}};
 const vis=o=>{for(let q=o;q;q=q.parent)if(!q.visible)return false;return true};
 G.scene.updateMatrixWorld(true);
 G.scene.traverse(o=>{if(o.isBatchedMesh&&vis(o)){const g=o.geometry,pa=g.attributes.position,ix=g.index,mm=new T.Matrix4(),v=new T.Vector3(),P=[],U=[],Cc=[],sh=new T.Matrix4().makeTranslation(-C.x,0,-C.z),nI=o.instanceCount??o._instanceInfo?.length??0;let nt=0;
   for(let i=0;i<(o._instanceInfo?o._instanceInfo.length:nI);i++){if(o._instanceInfo&&(!o._instanceInfo[i].active||!o._instanceInfo[i].visible))continue;o.getMatrixAt(i,mm);mm.premultiply(o.matrixWorld);v.setFromMatrixPosition(mm);if(Math.hypot(v.x-C.x,v.z-C.z)>R)continue;mm.premultiply(sh);
    const gid=o.getGeometryIdAt(i),rg=o.getGeometryRangeAt(gid);const s0=ix?rg.indexStart:rg.vertexStart,cn=ix?rg.indexCount:rg.vertexCount;
    for(let k=0;k<cn;k++){const vi=ix?ix.getX(s0+k):s0+k;v.fromBufferAttribute(pa,vi).applyMatrix4(mm);P.push(v.x,v.y,v.z);if(g.attributes.uv)U.push(g.attributes.uv.getX(vi),g.attributes.uv.getY(vi));if(g.attributes.color)Cc.push(g.attributes.color.getX(vi),g.attributes.color.getY(vi),g.attributes.color.getZ(vi))}nt+=cn/3}
   if(nt){const g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(P,3));if(U.length)g2.setAttribute('uv',new T.Float32BufferAttribute(U,2));if(Cc.length)g2.setAttribute('color',new T.Float32BufferAttribute(Cc,3));const c2=new T.Mesh(g2,o.material);c2.name=o.name;keep.add(c2);st.m++;st.tri+=nt;(st.batch=st.batch||[]).push(o.name+':'+nt)}return}
  if(!(o.isMesh)||!vis(o)||o.isSkinnedMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];if(mats.some(m=>m.isShaderMaterial)){st.skip.sh=(st.skip.sh||0)+1;return}
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
  if(o.isInstancedMesh){}else{const c=bb.getCenter(new T.Vector3());const s=bb.getSize(new T.Vector3());if(s.x>20000||s.z>20000){const g0=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g0.applyMatrix4(o.matrixWorld);const pa=g0.attributes.position,n=pa.count/3,keepT=[];for(let t=0;t<n;t++){const x=(pa.getX(3*t)+pa.getX(3*t+1)+pa.getX(3*t+2))/3,z=(pa.getZ(3*t)+pa.getZ(3*t+1)+pa.getZ(3*t+2))/3;if(Math.hypot(x-C.x,z-C.z)<R)keepT.push(t)}if(!keepT.length||keepT.length===n&&n<50){(st.bign=st.bign||[]).push((o.name||o.parent?.name)+":"+n);return}const g2=new T.BufferGeometry();for(const[k,a]of Object.entries(g0.attributes)){const w=a.itemSize,arr=new a.array.constructor(keepT.length*3*w);keepT.forEach((t,i)=>{arr.set(a.array.subarray(3*t*w,3*t*w+3*w),3*i*w)});g2.setAttribute(k,new T.BufferAttribute(arr,w,a.normalized))}g2.translate(-C.x,0,-C.z);const c2=new T.Mesh(g2,o.material);c2.name=o.name||o.parent?.name||'';keep.add(c2);st.m++;st.tri+=keepT.length;st.cat=(st.cat||0)+1;(st.catn=st.catn||[]).push(c2.name+":"+keepT.length);return}}
  if(bb.distanceToPoint(new T.Vector3(C.x,bb.min.y,C.z))>R&&!o.isInstancedMesh){return}
  let c;if(o.isInstancedMesh){c=new T.InstancedMesh(o.geometry,o.material,0);const mm=new T.Matrix4(),v=new T.Vector3(),L=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,mm);mm.premultiply(o.matrixWorld);v.setFromMatrixPosition(mm);if(Math.hypot(v.x-C.x,v.z-C.z)<R)L.push(mm.clone())}if(!L.length)return;c=new T.InstancedMesh(o.geometry,o.material,L.length);const sh=new T.Matrix4().makeTranslation(-C.x,0,-C.z);L.forEach((m,i)=>c.setMatrixAt(i,m.premultiply(sh)));st.tri+=L.length*(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3}
  else{const g2=o.geometry.clone();g2.applyMatrix4(new T.Matrix4().makeTranslation(-C.x,0,-C.z).multiply(o.matrixWorld));
   if(g2.attributes.m1){const a=g2.attributes.m1,b=g2.attributes.m2,u=g2.attributes.uvn,n=a.count,cc=new Float32Array(n*3);for(let i=0;i<n;i++){const w=u&&u.itemSize>1?0:0;for(let k=0;k<3;k++){const x=a.getComponent(i,k),y=b?b.getComponent(i,k):x;cc[3*i+k]=Math.min(1,(x*x*.7+y*y*.3)*1.05)}}g2.setAttribute('color',new T.BufferAttribute(cc,3));st.nhaMau=(st.nhaMau||0)+1;g2.userData.mauNha=1}c=new T.Mesh(g2,g2.userData.mauNha?new T.MeshBasicMaterial({vertexColors:true,side:o.material.side}):o.material);st.tri+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3}
  c.name=o.name||o.parent?.name||'';keep.add(c);st.m++});
 const cache=new Map(),dm={};
 const fix=t=>{if(!t)return null;if(cache.has(t))return cache.get(t);let r=null;const im=t.image;
  try{if(t.isCompressedTexture||t.isDataArrayTexture||t.isData3DTexture||!im)r=null;
   else if(im instanceof HTMLImageElement||im instanceof HTMLCanvasElement||im instanceof OffscreenCanvas)r=t;
   else if(typeof ImageBitmap!=='undefined'&&im instanceof ImageBitmap){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);r=t.clone();r.image=c;r.flipY=t.flipY}
   else if(t.isDataTexture&&im.data){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d'),d=x.createImageData(im.width,im.height);const src=im.data;if(src.length===im.width*im.height*4&&src instanceof Uint8Array||src instanceof Uint8ClampedArray){d.data.set(src)}else r=null;x.putImageData(d,0,0);r=t.clone();r.image=c}
  }catch(e){r=null}
  cache.set(t,r);return r};
 keep.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];o.material=mats.map(m=>{if(dm[m.uuid])return dm[m.uuid];const n=new T.MeshBasicMaterial({color:m.userData?.mau||m.color||0xffffff,map:fix(m.map),vertexColors:!!m.vertexColors,side:m.side,alphaTest:m.alphaTest,transparent:false});n.name=(m.map?'tex':'col')+'_'+(o.name||'');if(m.map&&!n.map)st.nomap=(st.nomap||0)+1;dm[m.uuid]=n;return n});if(o.material.length===1)o.material=o.material[0]});
 keep.updateMatrixWorld(true);
 const sun=G.sunDisc.position.clone().sub(G.camera.position).normalize();
 const buf=await new GLTFExporter().parseAsync(keep,{binary:true,maxTextureSize:2048});
 const bl=new Blob([buf]);await fetch('/up/ngasau.glb',{method:'POST',body:bl});return {...st,bytes:buf.byteLength,sun:sun.toArray()}});
console.log(JSON.stringify(r));await b.close()})()
