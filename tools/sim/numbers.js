// Axin' ur Taxin' quick number check (Gus; endless tray model by Dex). Run: node tools/sim/numbers.js.
// Keep N in sync with js/game.js and docs/game-design.md. The full checks are tools/sim/play.js (real game code)
// and tools/sim/dex-tuning.js (phone-player timing model).
const N={start:70,max:100,refStart:45,refBack:9,clean:2,mistake:-6,slowPer:-1,slowCap:-3,unfinished:-2,unfinishedCap:-9,
 dayBonus:4,refuse:{happy:0,normal:-2,grim:-4},bendNow:5,audit:-15,happyAuditMult:1,ownUp:-9,refClean:3,refillAt:3,refillN:3};
const moods=d=>d<=3?[20,70,10]:d<=7?[15,55,30]:[10,45,45];
const notes={0:0,1:1,2:2};
function roll(w){let r=Math.random()*w.reduce((a,b)=>a+b),i=0;for(;i<w.length;i++){r-=w[i];if(r<0)return i}return 2}
// Endless tray: the player stamps fpd forms a day and more keep arriving. At 17:00 the forms left are the in-tray
// (refillAt+1 .. refillAt+refillN after a refill) plus the open one, at `unfinished` each, capped at unfinishedCap a day.
// A clean day = no mistakes and no bends (leftovers only cost points).
const leftover=()=>N.refillAt+Math.floor(Math.random()*N.refillN)+1;
function game(p,ref,cap=20){let s=ref?N.refStart:N.start,refDebt=ref?N.start-N.refStart:0,refC=0,pend=[];
 for(let d=1;d<=cap;d++){const m=roll(moods(d));
  pend=pend.map(x=>x-1);const due=pend.filter(x=>x<=0).length;pend=pend.filter(x=>x>0);
  s+=due*Math.round(N.audit*(m==0?N.happyAuditMult:1)); if(s<=0)return d;
  let clean=true; const mp=p.mis*(1+0.08*(d-1));
  let nn=notes[m]; if(d<=3&&nn>1)nn=1;
  for(let t=0;t<p.fpd;t++){
   if(t<nn){ if(Math.random()<p.bend){s+=N.bendNow;clean=false;pend.push(1+Math.floor(Math.random()*3))} else s+=N.clean+N.refuse[['happy','normal','grim'][m]] }
   else if(Math.random()<mp){s+=N.mistake;clean=false}else s+=N.clean;
   if(Math.random()<p.slow)s+=-1-Math.floor(Math.random()*3);
   s=Math.min(N.max,s); if(s<=0)return d; }
  s+=Math.max(N.unfinishedCap,leftover()*N.unfinished);
  if(clean){s+=N.dayBonus;if(refDebt>0){const b=Math.min(N.refBack,refDebt);s+=b;refDebt-=b;if(++refC>=N.refClean)refDebt=0}}
  s=Math.min(N.max,s); if(s<=0)return d;
 } return cap+1;}
// Gus's players (mistakes grow 8% a day as rules pile up, no rechecks), stamping fpd forms a day.
const P={careful:{mis:.05,slow:.1,bend:0,fpd:14},average:{mis:.12,slow:.2,bend:.4,fpd:14},sloppy:{mis:.22,slow:.35,bend:.8,fpd:14},bender:{mis:.06,slow:.1,bend:1,fpd:14}};
for(const ref of [false,true])for(const k in P){const r=[];for(let i=0;i<4000;i++)r.push(game(P[k],ref));r.sort((a,b)=>a-b);
 const fired=r.filter(x=>x<=20).length/r.length;console.log((ref?'REF ':'    ')+k.padEnd(8),'fired by d20',(fired*100).toFixed(0)+'%','median day',r[2000]>20?'>20':r[2000],'p10',r[400]>20?'>20':r[400]);}
