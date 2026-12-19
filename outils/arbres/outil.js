// node outil.js tronc tronc.glb H pts.json [pas]   |  node outil.js fusion tronc.glb H feuilles.glb sortie.glb
const { chromium } = require('playwright'); const fs=require('fs');
const [mode,f,H,a,b]=process.argv.slice(2);
(async()=>{
 const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await br.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:8765/outil.html'); await p.waitForFunction('window.pret');
 const pts=await p.evaluate(([f,H,pas])=>tronc(f,+H,pas),[f,H,mode==="tronc"&&b?+b:3]);
 if(mode==='tronc'){fs.writeFileSync(a,JSON.stringify(pts));console.log(pts.length,'points');}
 else {const s=await p.evaluate(f2=>fusion(f2),a); fs.writeFileSync(b,Buffer.from(s,'base64')); console.log(b, fs.statSync(b).size);}
 await br.close();
})();
