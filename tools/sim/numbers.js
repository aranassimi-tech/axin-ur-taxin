// Axin' ur Taxin' quick number check (Gus; endless tray model by Dex; auditor rework by Theo). Run: node tools/sim/numbers.js.
// Mirrors: N.mistake -12 (21 Dec 2026). For the full rules use tools/sim/phone.js (Dex), which runs the real game code.
// Keep N in sync with js/game/rules.js and docs/rework-spec.md section 6. The full checks are tools/sim/play.js (real game code)
// and tools/sim/dex-tuning.js (phone-player timing model).
const N={start:70,max:100,refStart:45,refBack:9,clean:2,mistake:-12,slowPer:-1,slowCap:-3,unfinished:-2,unfinishedCap:-7,
 dayBonus:5,refuse:{happy:0,normal:-2,grim:-4},bendNow:5,audit:-15,happyAuditMult:1,ownUp:-9,refClean:3,refillAt:3,refillN:3,
 par:60,parPer:16,badP:.45,revP:.3,revDay:6,
 // Pay and bills (mirrors N,21 Dec 2026; not modelled here: tools/sim/phone.js runs the real money code)
 cashStart:20,wage:10,payPer:2,payDock:5,payClean:6,fine:6,fineOwn:3,billFood:5,billCat:2,billHeat:3,billRent:10,rentEvery:1,redMax:3,cashAfterEvict:0,sumOffMin:3,sumW:1.5,signSmile:.9,signOk:.6};
const moods=d=>d<=3?[20,70,10]:d<=7?[15,55,30]:[10,45,45];
const notes={0:0,1:1,2:2};
const checks=d=>d>=4?5:d>=3?4:d>=2?3:2;   // names+sum day 1, signature 2, dates 3, filed 4
function roll(w){let r=Math.random()*w.reduce((a,b)=>a+b),i=0;for(;i<w.length;i++){r-=w[i];if(r<0)return i}return 2}
// Endless tray: the player handles apd audits a day and more keep arriving. At 17:00 the audits left are the in-tray
// (refillAt+1 .. refillAt+refillN after a refill) plus the open one, at `unfinished` each, capped at unfinishedCap a day.
// A clean day = no mistakes and no bends (leftovers only cost points). Stickies: bend = obey (PASS a faulty one or,
// from revDay, REJECT a clean one), refuse = right call + mood cost.
const leftover=()=>N.refillAt+Math.floor(Math.random()*N.refillN)+1;
function game(p,ref,cap=20){let s=ref?N.refStart:N.start,refDebt=ref?N.start-N.refStart:0,refC=0,pend=[];
 for(let d=1;d<=cap;d++){const m=roll(moods(d));
  pend=pend.map(x=>x-1);const due=pend.filter(x=>x<=0).length;pend=pend.filter(x=>x>0);
  s+=due*Math.round(N.audit*(m==0?N.happyAuditMult:1)); if(s<=0)return d;
  let clean=true,rc=0; const mp=p.mis+p.misChk*(checks(d)-2);
  let nn=notes[m]; if(d<=3&&nn>1)nn=1;
  for(let t=0;t<p.apd;t++){
   if(t<nn){ if(Math.random()<p.bend){s+=N.bendNow;clean=false;pend.push(1+Math.floor(Math.random()*3))} else s+=N.clean+N.refuse[['happy','normal','grim'][m]] }
   else if(Math.random()<mp){ if(!rc&&Math.random()<p.re){rc=1;s+=N.clean} else {s+=N.mistake;clean=false} }else s+=N.clean;   // re: the once-a-day recheck catches it
   if(Math.random()<p.slow)s+=N.slowPer;   // a distraction (~30 s) runs about one slowStep past par (par is long now)
   s=Math.min(N.max,s); if(s<=0)return d; }
  s+=Math.max(N.unfinishedCap,leftover()*N.unfinished);
  if(clean){s+=N.dayBonus;if(refDebt>0){const b=Math.min(N.refBack,refDebt);s+=b;refDebt-=b;if(++refC>=N.refClean)refDebt=0}}
  s=Math.min(N.max,s); if(s<=0)return d;
 } return cap+1;}
// Players (same as play.js): re = chance the daily recheck catches a mistake; mis = wrong call per audit with 2 checks, +misChk per extra check; apd = audits handled a day (about 7, from play.js).
const P={careful:{mis:.03,misChk:.004,slow:.1,bend:0,re:.5,apd:7},average:{mis:.08,misChk:.01,slow:.2,bend:.4,re:.3,apd:7},sloppy:{mis:.18,misChk:.015,slow:.4,bend:.8,re:.1,apd:7},bender:{mis:.04,misChk:.004,slow:.1,bend:1,re:0,apd:7}};
for(const ref of [false,true])for(const k in P){const r=[];for(let i=0;i<4000;i++)r.push(game(P[k],ref));r.sort((a,b)=>a-b);
 const fired=r.filter(x=>x<=20).length/r.length;console.log((ref?'REF ':'    ')+k.padEnd(8),'fired by d20',(fired*100).toFixed(0)+'%','median day',r[2000]>20?'>20':r[2000],'p10',r[400]>20?'>20':r[400]);}
