// kiểm tra ánh sáng nướng hiện khắp thành phố : mỗi ô có phố đã nướng, đứng ở giữa ô, đợi, đọc uDu
const L=require('./lib.cjs');(async()=>{const{b,p}=await L.mo('&nuong=1',[320,200]);const M=await p.evaluate(()=>fetch('/v37/tp/nuong/muc.json').then(r=>r.json()));
const CE=4031.488,ks=Object.keys(M.o),nhom=new Map();for(const k of ks){const[i,j]=k.split('_').map(Number);const g=Math.floor(i/8)+'_'+Math.floor(j/8);if(!nhom.has(g))nhom.set(g,[i,j])}
const loi=[];for(const[g,[i,j]]of nhom){const x=(i+.5)*CE,z=(j+.5)*CE;await p.evaluate(([x,z])=>{const G=__game;G.P.fly=true;G.teleporter([x,-z,400],0);G.render()},[x,z]);let u=0;for(let n=0;n<60&&u<.99;n++){await p.evaluate(()=>__game.render());await p.waitForTimeout(50);u=await p.evaluate(()=>__du.UN.uDu.value)}console.log(g,i+'_'+j,u.toFixed(2));if(u<.99)loi.push(g)}
console.log('NHOM',nhom.size,'LOI',JSON.stringify(loi));await b.close()})()
