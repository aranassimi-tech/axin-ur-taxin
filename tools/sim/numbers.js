// Axin' ur Taxin' first-playable number check (Gus). Run: node tools/sim/numbers.js. Keep N in sync with docs/game-design.md.
const N={start:70,max:100,refStart:45,refBack:9,clean:2,mistake:-5,slowPer:-1,slowCap:-3,unfinished:-3,
 dayBonus:4,refuse:{happy:0,normal:-2,grim:-4},bendNow:5,audit:-15,happyAuditMult:0.5,ownUp:-5};
const moods=d=>d<=3?[20,70,10]:d<=7?[15,55,30]:[10,45,45];
const notes={0:0,1:1,2:2};
function roll(w){let r=Math.random()*w.reduce((a,b)=>a+b),i=0;for(;i<w.length;i++){r-=w[i];if(r<0)return i}return 2}
function game(p,ref,cap=20){let s=ref?N.refStart:N.start,refDebt=ref?N.start-N.refStart:0,pend=[],min=s,dmin=99;
 for(let d=1;d<=cap;d++){const m=roll(moods(d));const tasks=Math.min(3+d,10);
  // audits land
  pend=pend.map(x=>x-1);const due=pend.filter(x=>x<=0).length;pend=pend.filter(x=>x>0);
  s+=due*N.audit*(m==0?N.happyAuditMult:1); let clean=true;
  const mp=p.mis*(1+0.08*(d-1));
  for(let t=0;t<tasks;t++){ if(Math.random()<p.unf*(d/5)){s+=N.unfinished;clean=false;continue}
   if(Math.random()<mp){s+=N.mistake;clean=false}else s+=N.clean;
   if(Math.random()<p.slow)s+=-1-Math.floor(Math.random()*3); }
  let nn=notes[m]; if(d<=3&&nn>1)nn=1;
  for(let k=0;k<nn;k++){ if(Math.random()<p.bend){s+=N.bendNow;clean=false;pend.push(1+Math.floor(Math.random()*3))} else s+=N.refuse[['happy','normal','grim'][m]] }
  if(clean){s+=N.dayBonus;if(refDebt>0){const b=Math.min(N.refBack,refDebt);s+=b;refDebt-=b}}
  s=Math.min(N.max,s); if(s<=0)return d;
 } return cap+1;}
const P={careful:{mis:.05,slow:.1,unf:.02,bend:0},average:{mis:.12,slow:.2,unf:.05,bend:.4},sloppy:{mis:.22,slow:.35,unf:.1,bend:.8},bender:{mis:.06,slow:.1,unf:.02,bend:1}};
for(const ref of [false,true])for(const k in P){const r=[];for(let i=0;i<4000;i++)r.push(game(P[k],ref));r.sort((a,b)=>a-b);
 const fired=r.filter(x=>x<=20).length/r.length;console.log((ref?'REF ':'    ')+k.padEnd(8),'fired by d20',(fired*100).toFixed(0)+'%','median day',r[2000]>20?'>20':r[2000],'p10',r[400]>20?'>20':r[400]);}
