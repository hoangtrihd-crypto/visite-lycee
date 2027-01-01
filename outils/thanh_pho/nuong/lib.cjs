const {chromium}=require('playwright');
exports.mo=async(q='',v=[1280,800])=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:v[0],height:v[1]}});
p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n').slice(0,5).join('|')));p.on('console',m=>{if(/error/.test(m.type())&&!/ERR_|Failed to load/.test(m.text())||/^NUONG/.test(m.text()))console.log(m.text().slice(0,900))});
await p.route(/firebasedatabase|identitytoolkit|securetoken/,r=>r.abort());await p.addInitScript(()=>{window.__noLoop=1;0});
const t=Date.now();await p.goto('http://localhost:8123/v37/?khu=pho'+q);await p.waitForFunction(()=>window.__game&&!document.querySelector('#go')?.disabled,null,{timeout:400000,polling:500});console.log('load',Date.now()-t);await p.waitForTimeout(9000);return{b,p}};
exports.den=(p,o,y,pi=0)=>p.evaluate(([o,y,pi])=>{const G=__game;G.P.fly=true;G.P.pitch=pi;G.teleporter([o[0],o[1],o[2]-28],y);G.P.eyeZ=o[2]-28;G.render()},[o,y,pi]);
