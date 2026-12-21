const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
p.on('console',m=>console.log('C:',m.text()));p.on('pageerror',e=>console.log('E:',e.message));
const [rig,seg,out]=process.argv.slice(2);
await p.goto(`http://localhost:8765/outils/personnages/labels.html?rig=${rig}&seg=${seg}`);await p.waitForFunction(()=>document.title==='done',{timeout:180000});
const o=await p.evaluate(()=>window.out);console.log(JSON.stringify({n:o.n,cnt:o.cnt,far:o.far,info:o.info}));
fs.writeFileSync(out,JSON.stringify({n:o.n,labels:o.labels}));await b.close();})();
