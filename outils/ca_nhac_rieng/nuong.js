// đọc hình đã dựng của v37 (link chi), tính tam giác nào nhìn thấy từ sân, ghi /tmp/t/nuong/
const {chromium}=require('playwright'),fs=require('fs'),zlib=require('zlib');const OUT='/tmp/t/nuong';fs.mkdirSync(OUT,{recursive:true});const R=+process.argv[2]||1024,BUOC=+process.argv[3]||190,[MA,MB]=(process.argv[4]||'0/1').split('/').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const c=await b.newContext({viewport:{width:320,height:180}});const p=await c.newPage();
await p.route(/firebasedatabase|identitytoolkit|securetoken|youtube/,r=>r.abort());p.on('pageerror',e=>console.log('[err]',e.stack.slice(0,300)));
await p.route(/\/v37\/game\.js/,async r=>{let t=fs.readFileSync('/home/user/visite-lycee/v37/game.js','utf8');const th=(a,b)=>{if(!t.includes(a))throw Error('thieu '+a);t=t.replace(a,b)};
 th("tx.onUpdate = () => { tx.image.data = null; };","tx.dulieu = data;");
 th("window.__game = {","window.__b = { CHUNKS, TABLEAUX, LM, meta, mapBuf: () => mapBuf, COT, EAUX, MATS: 0, world, HO_BO, HO_REM, REM_CHAN, texCache };\nwindow.__game = {");
 r.fulfill({body:t,contentType:'text/javascript'})});
await p.addInitScript(()=>{window.__noLoop=true});await p.goto('http://127.0.0.1:8123/v37/?ca=yt%3A3Uo0JAUWijM&chi=1&lap=1&reseau=local');
await p.waitForFunction(()=>window.__game?.SK?.ct,null,{timeout:90000});await p.waitForTimeout(6000);
console.log(await p.evaluate(()=>{const {CHUNKS,TABLEAUX}=__b;let t=0,k={};for(const c of CHUNKS){const n=c.mesh.geometry.attributes.position.count/3;t+=n;const q=c.kind+(c.lod||'')+(c.loai||'')+(c.cle.startsWith('S|')?'S':'');(k[q]||=[0,0]);k[q][0]++;k[q][1]+=n}return JSON.stringify([CHUNKS.length,t,k,[...TABLEAUX.values()].map(t=>[t.w,t.h,t.noms.length]),__b.COT.an])}));
await p.exposeFunction('ghi',(f,s)=>fs.writeFileSync(OUT+'/'+f,Buffer.from(s,'base64')));
const r=await p.evaluate(async([R,BUOC,MA,MB])=>{const G=__game,T=G.THREE,{CHUNKS,TABLEAUX}=__b,rd=G.renderer;const sc=new T.Scene();let base=1;const tabM=new Map();for(const t of TABLEAUX.values())tabM.set(t.w+'x'+t.h,t);const ds=[];
 for(const c of CHUNKS){const n=c.mesh.geometry.attributes.position.count/3;c.base=base;base+=n;if(c.loai==='|doi')continue;const s=c.cle.startsWith('S|'),tb=!s&&tabM.get(c.cle.split('|')[1]),al=!s&&c.cle.split('|')[2]==='1',M=c.mesh.material;
  const m=new T.ShaderMaterial({glslVersion:T.GLSL3,side:al||M.side===T.DoubleSide?T.DoubleSide:M.side,uniforms:{uB:{value:c.base},tT:{value:al?tb.tex:null},uC:{value:new T.Vector3()},uL:{value:c.lod==='pres'?1:c.lod?2:0}},defines:{...(al?{AL:''}:{}),...(c.lod?{LOD:''}:{})},
   vertexShader:`in float couche; out vec3 vT; flat out int vI;
   #ifdef LOD
   in vec3 centre;
   #endif
   uniform vec3 uC; uniform int uL; void main(){vT=vec3(uv,couche);vI=gl_VertexID/3;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0);
   #ifdef LOD
   if(uL==1&&distance(centre,uC)>420.0)gl_Position=vec4(2.,2.,2.,1.);
   #endif
   }`,fragmentShader:`precision highp float;precision highp int;precision highp sampler2DArray;uniform int uB;uniform sampler2DArray tT;in vec3 vT;flat in int vI;out vec4 o;void main(){
   #ifdef AL
   if(texture(tT,vT).a<.5)discard;
   #endif
   int i=uB+vI;o=vec4(float(i&255),float((i>>8)&255),float((i>>16)&255),255.)/255.;}`});
  if(s){m.depthWrite=false;}   // kính, phủ : không che
  const q=new T.Mesh(c.mesh.geometry,m);q.frustumCulled=true;q.renderOrder=s?2:al?1:0;sc.add(q);ds.push(m);}
 // vật khác cần biết có thấy không : mặt hồ, rèm bờ kia
 const them=[];__b.world.traverse(o=>{if(o.isMesh&&!CHUNKS.some(c=>c.mesh===o)){const id=16000000+them.length;them.push([o.name,o.geometry.attributes.position.count/3]);const m=new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,uniforms:{uB:{value:id}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'precision highp float;precision highp int;uniform int uB;out vec4 o;void main(){o=vec4(float(uB&255),float((uB>>8)&255),float((uB>>16)&255),255.)/255.;}'});if(o.isInstancedMesh||o.isSkinnedMesh)return;const q=new T.Mesh(o.geometry,m);q.matrixAutoUpdate=false;q.matrix.copy(o.matrixWorld);q.matrixWorld.copy(o.matrixWorld);q.renderOrder=3;sc.add(q)}});
 const rt=new T.WebGLRenderTarget(R,R,{generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});const buf=new Uint8Array(R*R*4),u=new Uint32Array(buf.buffer);const dem=new Uint32Array(base);const dt=new Uint32Array(them.length);
 const cam=new T.PerspectiveCamera(90,1,3,45000);const eye=[];for(let x=-1700;x<=-340;x+=BUOC)for(let y=200;y<=1330;y+=BUOC)for(const z of [105,185])eye.push([x,y,z]);for(const [x,y] of [[-1300,865],[-1240,930],[-1190,1000],[-1320,930],[-1400,1000],[-1165,1090],[-1300,1050]])eye.push([x,y,304]);for(let x=-1720;x<=-1240;x+=120)for(const y of [-385,-250,-118])eye.push([x,y,448]);eye.push([-1318,456,118]);
 {const c=eye.pop(),l=eye.filter((_,i)=>i%MB===MA);eye.length=0;eye.push(...l);if(!MA)eye.push(c)}const W=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]];let k=0;const cc=rd.getClearColor(new T.Color()).clone(),ca=rd.getClearAlpha();rd.setClearColor(0,1);window.__tien='';
 for(const [x,y,z] of eye){const E=G.H2T(x,y,z);for(const m of ds)m.uniforms.uC.value.copy(E);for(const d of W){cam.position.copy(E);cam.up.set(0,Math.abs(d[1])?0:1,Math.abs(d[1])?1:0);cam.lookAt(E.x+d[0],E.y+d[1],E.z+d[2]);cam.updateMatrixWorld();rd.setRenderTarget(rt);rd.clear();rd.render(sc,cam);rd.readRenderTargetPixels(rt,0,0,R,R,buf);
  let tr=0;for(let i=0;i<u.length;i++){const v=u[i]&0xffffff;if(v===tr&&i%R)continue;tr=v;if(!v)continue;if(v>=16000000)dt[v-16000000]++;else dem[v]++;}}
  k++;window.__tien=k+'/'+eye.length;if(k%8===0)await new Promise(r=>setTimeout(r));}
 rd.setRenderTarget(null);window.__dem=dem;window.__ds=null;
 const b64=a=>{const v=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<v.length;i+=32768)s+=String.fromCharCode.apply(null,v.subarray(i,i+32768));return btoa(s)};
 await ghi('dem_'+MA+'.bin',b64(dem));await ghi('them_'+MA+'.json',btoa(JSON.stringify([...dt])));if(MA)return [eye.length];const meta=[];const f=[];let off=0;
 for(const c of CHUNKS){const g=c.mesh.geometry.attributes,n=g.position.count,M=c.mesh.material;const o={cle:c.cle,kind:c.kind,lod:c.lod||null,loai:c.loai||null,base:c.base,n,off,s:c.cle.startsWith('S|')?{tex:c.mesh.name,alphaTest:M.alphaTest,side:M.side,transparent:M.transparent,blending:M.blending,opacity:M.opacity,depthWrite:M.depthWrite,vert:!!M.defines?.LMVERT}:null};meta.push(o);
  const nr=new Int8Array(n*4),N=g.normal;for(let i=0;i<n;i++){nr[i*4]=Math.round(N.getX(i)*127);nr[i*4+1]=Math.round(N.getY(i)*127);nr[i*4+2]=Math.round(N.getZ(i)*127)}
  const A=[g.position.array,g.uv.array,nr,g.lmuv.array,g.couche?.array||new Float32Array(n),g.centre?.array||new Float32Array(3*n)];for(const a of A){const v=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);f.push(v.slice());off+=v.length}}
 const all=new Uint8Array(off);let q=0;for(const v of f){all.set(v,q);q+=v.length}
 for(let i=0,j=0;i<all.length;i+=30e6,j++)await ghi('hinh_'+j+'.bin',b64(all.subarray(i,i+30e6)));
 const tabs=[];for(const t of TABLEAUX.values()){const nm=`tab_${t.w}x${t.h}.bin`;tabs.push({w:t.w,h:t.h,noms:t.noms});const d=t.tex.dulieu;for(let i=0,j=0;i<d.length;i+=30e6,j++)await ghi(`tab_${t.w}x${t.h}_${j}.bin`,b64(d.subarray(i,i+30e6)))}
 await ghi('meta.json',btoa(unescape(encodeURIComponent(JSON.stringify({chunks:meta,tabs,them:them.map((t,i)=>[...t,dt[i]])})))));
 return [eye.length,base,them.map((t,i)=>[...t,dt[i]].join()).join(' | ')]},[R,BUOC,MA,MB]);
console.log(JSON.stringify(r));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
