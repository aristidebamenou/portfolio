/* Ma semaine de repas : le moteur (menu de la semaine, produits choisis, liste et budget).
   Module pur : il lit les données D et l'état S qu'on lui donne, sans page ni navigateur ;
   les tests (tests/repas.test.mjs) l'utilisent tels quels. S est modifié en place, jamais remplacé. */
export function creerMoteur(D, S) {
const { I, R, RB, STAPLE, SHARE, ALG } = D;
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function macros(r){let k=0,p=0;for(const[id,g]of r.i){k+=I[id].m[0]*g/100;p+=I[id].m[1]*g/100}return{k,p}}
function okDiet(r){const fl=new Set(r.i.flatMap(([id])=>I[id].fl));const d=S.diet;
  if(d==='vegan')return!['meat','fish','dairy','egg','honey'].some(f=>fl.has(f));
  if(d==='veg')return!fl.has('meat')&&!fl.has('fish');
  if(d==='pesc')return!fl.has('meat');return true}
function okDis(r){return!r.i.some(([id])=>S.dis.includes(id))}
function okAlg(r){return!r.i.some(([id])=>S.allergy.some(a=>ALG[a].includes(id)))}
/* la whey n'entre dans les plats que si vous en avez déjà */
function allowed(r){return okDiet(r)&&okDis(r)&&okAlg(r)&&(S.pantry.includes('whey')||!r.i.some(([id])=>id==='whey'))}
function target(day){if(!S.fit)return{k:2000,p:60};const tr=S.train.includes(day);return{k:Math.round(S.weight*(tr?34:31)*(1+S.goal/100)),p:Math.round(S.weight*1.8)}}
/* portion normale : un adulte autour de 2 000 kcal par jour, réparties entre les repas */
function normF(r,slot){const m=macros(r).k||1;return Math.min(1.6,Math.max(.6,2000*SHARE[slot]/m))}
function yourFactor(r,slot,day){if(!S.fit)return normF(r,slot);const m=macros(r).k||1;let f=target(day).k*SHARE[slot]/m;return Math.min(1.6,Math.max(.7,f))}
function others(){return Math.max(0,S.adults-1)*.9+S.kids*.6}

/* le produit retenu pour un ingrédient */
function pick(id){const o=I[id].o;
  if(S.ovr[id]!=null&&o[S.ovr[id]])return S.ovr[id];
  const ppk=x=>x[3]/x[2]*1000;
  /* seulement les magasins cochés ; sinon tous */
  let ix=o.map((x,i)=>i).filter(i=>S.stores.includes(o[i][0]));if(!ix.length)ix=o.map((x,i)=>i);
  let best=ix[0];
  if(S.pmode==='quality'){for(const i of ix)if(o[i][4]>o[best][4]||(o[i][4]===o[best][4]&&ppk(o[i])<ppk(o[best])))best=i;return best}
  if(S.pmode==='value'){const mn=Math.min(...ix.map(i=>ppk(o[i])));let bs=-1;for(const i of ix){const v=o[i][4]/Math.pow(ppk(o[i])/mn,1.3);if(v>bs){bs=v;best=i}}return best}
  for(const i of ix)if(ppk(o[i])<ppk(o[best]))best=i;return best}
function costServing(r){let c=0;for(const[id,g]of r.i){if(S.pantry.includes(id))continue;const x=I[id].o[pick(id)];c+=x[3]/x[2]*g}return c}

/* ---------- SEMAINE ---------- */
function eatenSlots(){const out=[];if(!S.plan)return out;S.plan.forEach((d,di)=>{for(const k of['b','l','d','s']){const sl=d[k];if(sl&&!sl.off&&sl.r&&S.meals[k][di])out.push({di,k,r:RB[sl.r],sl})}});return out}
function gen(seed){
  const rnd=rng(seed||Date.now());
  const pool=t=>R.filter(r=>r.t===t&&allowed(r));
  const plan=Array.from({length:7},()=>({}));
  const used={};
  const w=r=>{let x=1;if(S.cuis.length&&S.cuis.includes(r.cu))x*=3;if(S.kids&&r.k)x*=2;if(r.i.some(([id])=>S.pantry.includes(id)&&!STAPLE.includes(id)))x*=1.5;const u=used[r.id]||0;x*=u===0?1:u===1?.05:0;return x};
  const draw=(list,ex)=>{const c=list.filter(r=>!ex||!ex(r));let L=c.map(r=>[r,w(r)]).filter(a=>a[1]>0);if(!L.length)L=c.map(r=>[r,1]);if(!L.length)return null;let t=L.reduce((a,b)=>a+b[1],0)*rnd();for(const[r,x]of L){t-=x;if(t<=0)return r}return L[L.length-1][0]};
  const mains=pool('m');
  /* les dîners d'abord : plats demandés, nombre de dîners gourmands, le week-end en premier */
  const dDays=[0,1,2,3,4,5,6].filter(i=>S.meals.d[i]);
  const gOrder=[4,5,6,2,3,1,0].filter(i=>dDays.includes(i));
  const gSet=new Set(gOrder.slice(0,S.gourmand));
  const must=S.must.map(id=>RB[id]).filter(r=>r&&allowed(r));
  const order=[...dDays].sort((a,b)=>gSet.has(b)-gSet.has(a));
  for(const di of order){
    const want=gSet.has(di);
    let mi=must.findIndex(m=>!!m.g===want);if(mi<0&&must.length>=order.length-order.indexOf(di))mi=0;
    let r=mi>=0?must.splice(mi,1)[0]:null;
    if(!r)r=draw(mains,x=>!!x.g!==want)||draw(mains);
    if(r){used[r.id]=(used[r.id]||0)+1;plan[di].d={r:r.id}}
  }
  /* déjeuners */
  for(let di=0;di<7;di++){
    if(!S.meals.l[di])continue;
    const prev=di>0?plan[di-1].d:null;
    if(S.left&&prev&&prev.r&&S.meals.d[di-1]){plan[di].l={r:prev.r,left:1};continue}
    const quick=S.quick&&di<5;
    const r=draw(mains,x=>(quick&&x.min>20)||!!x.g)||draw(mains);
    if(r){used[r.id]=(used[r.id]||0)+1;plan[di].l={r:r.id}}
  }
  /* petits-déjeuners : 2 ou 3 qui tournent */
  const bs=pool('b');const bpick=[];for(let i=0;i<3&&bs.length;i++){const r=draw(bs,x=>bpick.includes(x));if(r){bpick.push(r);used[r.id]=0}}
  for(let di=0;di<7;di++)if(S.meals.b[di]&&bpick.length){let r=bpick[di%bpick.length];if(r.g&&di<5)r=bpick.find(x=>!x.g)||r;plan[di].b={r:r.id}}
  /* collations */
  const ss=pool('s');
  for(let di=0;di<7;di++)if(S.meals.s[di]&&ss.length){const tr=S.train.includes(di);const c=ss.filter(x=>tr?x.tr:true);const r=c[Math.floor(rnd()*c.length)]||ss[0];plan[di].s={r:r.id}}
  S.plan=plan;S.done={};
}
/* courses */
function shop(){
  const need={};
  for(const{di,k,r}of eatenSlots()){
    const f=yourFactor(r,k,di)+others()*normF(r,k);
    for(const[id,g]of r.i){need[id]=(need[id]||0)+g*f}
  }
  const items=[];let pay=0,eat=0;const home=[];
  for(const id in need){
    const ing=I[id];let g=need[id];
    if(ing.u)g=Math.ceil(g/ing.u[0]-.15)*ing.u[0];
    if(S.pantry.includes(id)){home.push(id);continue}
    const oi=pick(id),o=ing.o[oi];
    const packs=Math.max(1,Math.ceil(g/o[2]-.05));
    const p=packs*o[3];pay+=p;eat+=o[3]/o[2]*g;
    items.push({id,g,oi,o,packs,p});
  }
  return{items,pay,eat,home};
}
function fitBudget(){
  for(let it=0;it<40;it++){
    const s=shop();if(s.pay<=S.budget)return true;
    /* le repas frais le plus cher par portion est remplacé par un plat permis moins cher */
    let worst=null;
    S.plan.forEach((d,di)=>['l','d'].forEach(k=>{const sl=d[k];if(!sl||sl.off||sl.left||!sl.r||!S.meals[k][di])return;const c=costServing(RB[sl.r]);if(!worst||c>worst.c)worst={di,k,c}}));
    if(!worst)return false;
    const use={};S.plan.forEach(d=>['l','d'].forEach(k=>{const sl=d[k];if(sl&&!sl.left&&sl.r)use[sl.r]=(use[sl.r]||0)+1}));
    const base=R.filter(r=>r.t==='m'&&allowed(r)&&costServing(r)<worst.c-.05).sort((a,b)=>costServing(a)-costServing(b));
    let cands=base.filter(r=>!use[r.id]);if(!cands.length)cands=base.filter(r=>(use[r.id]||0)<2);
    if(!cands.length)return false;
    const pickR=cands[Math.min(cands.length-1,Math.floor(Math.random()*Math.min(3,cands.length)))];
    setSlot(worst.di,worst.k,pickR.id);
  }
  return shop().pay<=S.budget;
}
function setSlot(di,k,rid){
  S.plan[di][k]={r:rid};
  if(k==='d'&&S.left&&di<6&&S.plan[di+1].l&&S.plan[di+1].l.left)S.plan[di+1].l={r:rid,left:1};
}
function swap(di,k){
  const cur=S.plan[di][k];if(!cur)return;
  const t=k==='b'?'b':k==='s'?'s':'m';
  let c=R.filter(r=>r.t===t&&allowed(r)&&r.id!==cur.r);
  if(k==='s'&&S.train.includes(di))c=c.filter(r=>r.tr);
  if(!c.length)return;
  const r=c[Math.floor(Math.random()*c.length)];
  if(cur.left){S.plan[di][k]={r:r.id}}else setSlot(di,k,r.id);
}
return { rng, macros, okDiet, okDis, okAlg, allowed, target, normF, yourFactor, others, pick, costServing, eatenSlots, gen, shop, fitBudget, setSlot, swap };
}
