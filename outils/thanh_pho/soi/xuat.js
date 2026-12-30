// xuat.js : xuất lưới thành phố + đường dây ra /home/user/kt/luoi/
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const O=process.argv[2]||'/home/user/kt/luoi';fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O,{recursive:true});
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--max-old-space-size=8000']});
const p=await b.newPage({viewport:{width:320,height:200}});p.on('console',m=>{if(/xuat|error/.test(m.type()+m.text())&&!/ERR_/.test(m.text()))console.log(m.text().slice(0,300))});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/firebasedatabase|identitytoolkit|securetoken/,r=>r.abort());
let meta=[],off=0;const fd=fs.openSync(O+'/v.bin','w');
const sv=require('http').createServer((q,r)=>{r.setHeader('Access-Control-Allow-Origin','*');r.setHeader('Access-Control-Allow-Headers','*');if(q.method==='OPTIONS')return r.end();const c=[];q.on('data',d=>c.push(d));q.on('end',()=>{const d=Buffer.concat(c),h=q.headers;fs.writeSync(fd,d);meta.push({ten:decodeURIComponent(h['x-ten']),off,n:d.length/12,cha:decodeURIComponent(h['x-cha']||'')});off+=d.length;r.end('ok')})}).listen(8124);
await p.route(/v37\/cot\.js/,async r=>{let t=fs.readFileSync('/home/user/visite-lycee/v37/cot.js','utf8');const k=t.length;
if(!t.includes('__day'))t=t.replace("const day = (a, b, r, vong, m = DEN) => {","const day = (a, b, r, vong, m = DEN) => { window.__day.push([...window.__now, a, b, r, vong]);").replace("for (const [i, j, k] of D.day) {","for (const [i, j, k] of D.day) { window.__now = [i, j, k];").replace("for (const [i, x, y, z] of D.nha || []) {","for (const [i, x, y, z] of D.nha || []) { window.__now = [i, -1, 'nha'];");
t=t.replace('if (k !== \'cot_song\') { const X = layXa(x, y);','(window.__mc ||= []).push([k, x, y, rx, ry, q, kk]); (window.__mm ||= {})[kk] ||= [K[2].filter((_, i) => i % 11 < 3), K[1]]; if (k !== \'cot_song\') { const X = layXa(x, y);').replace('export function suaCot(D, S) {','export function suaCot(D, S) { window.__cot = JSON.parse(JSON.stringify(D));');if(t.length<k+100)console.log('KHONG GAN DUOC');await r.fulfill({body:t,contentType:'text/javascript'})});
if(process.argv[3]==='tho')await p.route(/cot_sua\.json/,r=>r.fulfill({body:'{}',contentType:'application/json'}));
await p.addInitScript(()=>{window.__noLoop=1;window.__day=[]});
await p.goto('http://localhost:8123/v37/?khu=pho',{timeout:120000});
await p.waitForFunction(()=>window.__game&&window.__game.TPh?.J?.o&&!document.querySelector('#go')?.disabled,{timeout:200000,polling:500});await p.waitForTimeout(8000);
const n=await p.evaluate(async()=>{const G=__game,N=G.TPh.nhom;N.updateWorldMatrix(true,true);let k=0;const ds=[];N.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&!m.isBatchedMesh)ds.push(m)});
 for(const m of ds){const g=m.geometry,q=g.attributes.position,ix=g.index,n=ix?ix.count:q.count;const e=m.matrixWorld.elements;const A=new Float32Array(n*3);for(let i=0;i<n;i++){const j=ix?ix.getX(i):i,x=q.getX(j),y=q.getY(j),z=q.getZ(j);A[i*3]=e[0]*x+e[4]*y+e[8]*z+e[12];A[i*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];A[i*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];}
  const mt=[].concat(m.material)[0];await fetch('http://127.0.0.1:8124/',{method:'POST',body:A.buffer,headers:{'x-ten':encodeURIComponent(m.name||('?'+(mt.map?'map':'')+(mt.vertexColors?'vc':''))),'x-cha':encodeURIComponent(m.parent?.name||'')}});k++;}
 return [k,window.__day,{mc:window.__mc,mm:window.__mm,cot:window.__cot},G.TPh.NHA.map(e=>[e.ma||e.so||'',e.p,e.h,e.mt||null,e.K?[e.K.a,e.K.u,e.K.r,e.w]:null])]});
fs.closeSync(fd);fs.writeFileSync(O+'/meta.json',JSON.stringify(meta));fs.writeFileSync(O+'/nha.json',JSON.stringify(n[3]));fs.writeFileSync(O+'/cot.json',JSON.stringify(n[2]));fs.writeFileSync(O+'/day.json',JSON.stringify(n[1]));console.log('xuat',n[0],off/36e6,'M tam giac');
await b.close();sv.close()})()
