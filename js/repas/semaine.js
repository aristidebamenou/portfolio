/* Ma semaine de repas : la semaine, jour par jour, et la fiche recette */
export function init(C){
const {S,D:{I,R,RB},M,T,EN,$,esc,eur,rn,inm,note,unit,STORES,CATS,CUIS,DAYS,SLOTS,DIETS,PMODES,save}=C;
const {macros,allowed,target,normF,yourFactor,others,pick,costServing,gen,shop,fitBudget,swap,restes,fits,eatenSlots}=M;
/* ---------- VUE SEMAINE ---------- */
function renderWeek(){
  $('regen').parentElement.hidden=$('infos').hidden=$('tout').hidden=!S.plan;
  if(!S.plan){$('days').innerHTML=`<p>${T.finish}</p>`;$('sum').innerHTML='';return}
  const sh=shop();
  const pct=Math.min(100,sh.pay/S.budget*100);
  let pk=0,kk=0;
  /* jours ouverts : aujourd'hui (ou le prochain jour où un repas est prévu), puis ce que vous avez ouvert ou fermé */
  const auj=(new Date().getDay()+6)%7,plis=ouverts();
  $('days').innerHTML=S.plan.map((d,di)=>{
    let k=0,p=0;const noms=[],o=plis.includes(di);
    const rows=['b','l','d','s'].map(sk=>{
      const sl=d[sk];if(!S.meals[sk][di])return'';
      if(!sl||!sl.r)return`<div class="meal off"><span class="n"><small>${SLOTS[sk]}</small>${T.noDish}</span></div>`;
      const r=RB[sl.r],f=yourFactor(r,sk,di),m=macros(r);k+=m.k*f;p+=m.p*f;noms.push(rn(r));
      const tags=[r.g&&T.gourmand,r.k&&S.kids&&T.kidT,sl.left&&T.leftT].filter(Boolean).map(t=>`<span class="tag">${t}</span>`).join('');
      return`<div class="meal">${r.ph?`<img src="${C.photo(r,1)}" width="72" height="72" loading="lazy" decoding="async" alt="">`:''}<button type="button" class="n" data-o="${di},${sk}"><small>${SLOTS[sk]} · ${sl.left?T.reheat:r.min} min</small><b>${esc(rn(r))}</b><small>${Math.round(m.k*f)} kcal · ${Math.round(m.p*f)} ${T.protein}</small>${tags}</button><button type="button" class="ic" data-s="${di},${sk}" aria-label="${T.swap}" title="${T.swap}">↻</button></div>`}).join('');
    const t=target(di);pk+=p;kk+=k;
    const tr=S.train.includes(di);
    return`<div class="day${o?' o':''}"><h3><button type="button" data-j="${di}" aria-expanded="${o}" aria-controls="j${di}"><span>${di===auj?T.today(T.daysL[di]):T.daysL[di]}${tr?` <span class="tag">${T.training}</span>`:''}${o?'':`<small>${noms.length?esc(noms.map((x,i)=>i?x[0].toLowerCase()+x.slice(1):x).join(', ')):T.out}</small>`}</span><i aria-hidden="true">${o?'−':'+'}</i></button></h3><div id="j${di}"${o?'':' hidden'}>${o?(rows||`<p class="vide">${T.out}</p>`)+(noms.length?`<p class="jour">${S.fit?`${T.you} ${Math.round(k)} / ${t.k} kcal · ${Math.round(p)} / ${t.p} g`:`${T.you} ${Math.round(k)} kcal · ${Math.round(p)} g`}</p>`:''):''}</div></div>`}).join('');
  $('tout').textContent=plis.length<7?T.openAll:T.closeAll;
  infos(sh);
  $('sum').innerHTML=`<div><small>${T.toPay}</small><strong>${eur(sh.pay)}</strong><div class="bar ${sh.pay>S.budget?'over':''}"><i style="width:${pct}%"></i></div><small>${sh.pay>S.budget?T.over(S.budget):T.under(S.budget)}</small></div>
  <div><small>${T.eaten}</small><strong>${eur(sh.eat)}</strong><small>${T.packs}</small></div>
  ${S.fit?`<div><small>${T.protAvg}</small><strong>${Math.round(pk/7)} g</strong><small>${T.target(Math.round(S.weight*1.8))}</small></div>`:`<div><small>${T.kcalAvg}</small><strong>${Math.round(kk/7)} kcal</strong><small>${['b','l','d'].every(k=>S.meals[k].every(x=>x))?T.normal:T.planned}</small></div>`}
  <div><small>${T.household}</small><strong>${S.adults+S.kids}</strong><small>${T.people(S.adults,S.kids)}</small></div>`;
}
/* ce que l'outil a dû décider : plats demandés, dîners gourmands, restes gardés */
function infos(sh){
  const o=[],over=sh.pay>S.budget,must=S.must.filter(id=>S.plan.some(d=>['l','d'].some(k=>d[k]&&d[k].r===id)));
  if(over&&must.length)o.push(T.iMust(must.length));
  if(S.info){
    if(S.info.miss.length)o.push(T.iMiss(S.info.miss.map(id=>esc(rn(RB[id]))).join(', ')));
    const g=S.plan.filter((d,i)=>S.meals.d[i]&&d.d&&d.d.r&&RB[d.d.r].g).length;if(g<S.info.want)o.push(T.iGour(g,S.info.want));
    const n=eatenSlots().filter(x=>!x.sl.left&&!fits(x.r,x.k,x.di)).length;if(n)o.push(T.iSlow(n));
  }
  const st=Object.keys(S.stock);
  $('infos').innerHTML=o.map(x=>`<p>${x}</p>`).join('')+(st.length?`<p>${T.iStock(st.length)} ${esc(st.slice(0,6).map(inm).join(', '))}${st.length>6?'…':''} <button type="button" id="nostock">${T.noStock}</button></p>`:'');
}
/* ouvrir ou fermer un jour, ou tous */
function plier(l){S.plis=l;save();renderWeek()}
const prevu=i=>['b','l','d','s'].some(k=>S.meals[k][i]);
const ouverts=()=>{if(S.plis)return S.plis;const a=(new Date().getDay()+6)%7,j=[0,1,2,3,4,5,6].map(x=>(a+x)%7).find(prevu);return[j??a]};
$('tout').onclick=()=>plier(ouverts().length<7?[0,1,2,3,4,5,6]:[]);
$('days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.j){const i=+b.dataset.j,l=ouverts();plier(l.includes(i)?l.filter(x=>x!==i):[...l,i]);document.querySelector(`[data-j="${i}"]`).focus({preventScroll:true});return}
  if(b.dataset.s){const[di,k]=b.dataset.s.split(',');swap(+di,k);S.info=null;save();renderWeek();document.querySelector(`[data-s="${di},${k}"]`)?.focus({preventScroll:true});return}
  if(b.dataset.o){const[di,k]=b.dataset.o.split(',');openRecipe(+di,k)}});
$('regen').onclick=()=>{S.plis=null;gen(Date.now());fitBudget();save();renderWeek()};
/* semaine suivante : les restes des paquets sortent de la liste, et les plats qui les utilisent reviennent plus souvent */
$('nextw').onclick=()=>{S.stock=restes();S.plis=null;gen(Date.now());fitBudget();save();C.renderAll('week');C.haut()};
$('infos').onclick=e=>{if(e.target.id==='nostock'){S.stock={};save();renderWeek()}};
$('fitb').onclick=()=>{const ok=fitBudget();save();renderWeek();$('fitb').textContent=ok?T.fit:T.fitFail};

function openRecipe(di,k){
  const sl=S.plan[di][k],r=RB[sl.r];const f=yourFactor(r,k,di),o=others(k,di),m=macros(r);
  let tot=f+o*normF(r,k,di);const nx=k==='d'&&di<6&&S.plan[di+1].l&&S.plan[di+1].l.left&&S.meals.l[di+1];if(nx)tot+=yourFactor(r,'l',di+1)+others('l',di+1)*normF(r,'l',di+1);
  $('dt').textContent=rn(r);
  $('ds').textContent=`${T.daysL[di]} · ${SLOTS[k]}${r.cu?' · '+CUIS[r.cu]:''}${r.k?' · '+T.kidT:''} · ${r.min} min`+(sl.left?' · '+T.fromYesterday:'');
  const qty=(id,g)=>{const u=I[id].u;if(u){const n=Math.max(1,Math.round(g/u[0]));return n+' '+unit(u,n)}return C.qte(id,g,5)};
  /* photo d'un plat ressemblant, quand il y en a une ; retirée si elle ne se charge pas */
  const ph=$('dph');ph.hidden=!r.ph;if(r.ph){ph.onerror=()=>{ph.hidden=true};ph.src=C.photo(r)}else ph.removeAttribute('src');
  $('db').innerHTML=`${r.ap?`<p class="aps"><small>${T.apR}</small> ${r.ap.map(l=>`<span class="st">${l.filter(a=>S.ap.includes(a)).map(a=>T.aps[a]).join(T.ou)}</span>`).join(' ')}</p>`:''}<div class="mac"><span>${T.portion} <b>${Math.round(m.k*f)} kcal</b></span><span><b>${Math.round(m.p*f)}</b> ${T.protein}</span>${S.fit?`<span>${T.xPortion(f.toFixed(2))}</span>`:''}</div>
  ${nx?`<p class="hint">${T.cookHalf}</p>`:''}<table><tr><td><b>${T.ingr}</b> (${S.adults+S.kids>1?T.forAll:T.forYou})</td><td></td></tr>${r.i.map(([id,g])=>`<tr><td>${esc(inm(id))}${S.pantry.includes(id)||S.stock[id]?` <span class="tag">${T.atHome}</span>`:''}</td><td>${qty(id,g*tot)}</td></tr>`).join('')}</table>
  ${S.diet==='halal'&&r.i.some(([id])=>I[id].fl.includes('meat'))?`<p class="hint">${T.halalMeat}</p>`:''}
  <h3>${T.steps}</h3><ol id="dsteps" aria-busy="true"></ol>${r.ph||r.src?`<p class="hint">${[r.src==='METRO'&&T.metro,r.ph&&T.photoN].filter(Boolean).join(' ')}</p>`:''}`;
  $('dlg').showModal();$('dlg').scrollTop=0;
  /* les étapes arrivent à part (repas/data/etapes-fr.json ou -en.json), une seule fois */
  const ol=$('dsteps');
  C.etapes().then(st=>{ol.innerHTML=st[r.id].map(x=>`<li>${esc(x)}</li>`).join('')},()=>{ol.innerHTML=`<li>${T.loadFail}</li>`}).finally(()=>ol.removeAttribute('aria-busy'));
}
$('dclose').onclick=()=>$('dlg').close();
C.renderWeek=renderWeek;
}
