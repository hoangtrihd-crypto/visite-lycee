// node outil.js tronc tronc.glb H pts.json   |  node outil.js fusion tronc.glb H feuilles.glb sortie.glb
// cây bàng (tronc debout, fût rallongé de LEVE m) : LEVE=1.5 ETIRE=1.9 GARDE=0.5 TEINTE=0.55,0.36,0.24 node outil.js tronc|fusion ...
const { chromium } = require('playwright'); const fs=require('fs');
const [mode,f,H,a,b]=process.argv.slice(2);
(async()=>{
 const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await br.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:8765/outil.html'); await p.waitForFunction('window.pret');
 if(process.env.TEINTE) await p.evaluate(t=>{window.TEINTE=t.split(',').map(Number);},process.env.TEINTE);
 const L=process.env.LEVE; const pts=await p.evaluate(([f,H,L,E,G])=>L!==undefined?troncDroit(f,+H,+L,+E,+G):tronc(f,+H),[f,H,L,process.env.ETIRE||1,process.env.GARDE||1]);
 if(mode==='tronc'){fs.writeFileSync(a,JSON.stringify(pts));console.log(pts.length,'points');}
 else {const s=await p.evaluate(f2=>fusion(f2),a); fs.writeFileSync(b,Buffer.from(s,'base64')); console.log(b, fs.statSync(b).size);}
 await br.close();
})();
