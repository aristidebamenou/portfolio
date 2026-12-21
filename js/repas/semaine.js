/* Ma semaine de repas : la semaine, jour par jour, et la fiche recette */
export function init(C){
const {S,D:{I,R,RB},M,T,EN,$,esc,eur,rn,inm,note,unit,STORES,CATS,CUIS,DAYS,SLOTS,DIETS,PMODES,save}=C;
const {macros,allowed,target,normF,yourFactor,others,pick,costServing,gen,shop,fitBudget,swap,restes,fits,eatenSlots}=M;
/* ---------- VUE SEMAINE ---------- */
function renderWeek(){
  $('regen').parentElement.hidden=$('infos').hidden=!S.plan;
  if(!S.plan){$('days').innerHTML=`<p>${T.finish}</p>`;$('sum').innerHTML='';return}
  const sh=shop();
  const pct=Math.min(100,sh.pay/S.budget*100);
  let pk=0,kk=0;
  $('days').innerHTML=S.plan.map((d,di)=>{
    let k=0,p=0;
    const rows=['b','l','d','s'].map(sk=>{
      const sl=d[sk];
      if(!S.meals[sk][di]||!sl||!sl.r)return`<div class="meal off"><span class="t">${SLOTS[sk]}</span><span class="n"><small>${S.meals[sk][di]&&!R.some(r=>r.t===(sk==='b'||sk==='s'?sk:'m')&&allowed(r))?T.noDish:T.out}</small></span></div>`;
      const r=RB[sl.r];const f=yourFactor(r,sk,di);const m=macros(r);k+=m.k*f;p+=m.p*f;
      return`<div class="meal"><span class="t">${SLOTS[sk]}</span><button type="button" class="n" data-o="${di},${sk}"><b>${esc(rn(r))}${r.g?`<span class="tag">${T.gourmand}</span>`:''}${r.k&&S.kids?`<span class="tag">${T.kidT}</span>`:''}${sl.left?`<span class="tag">${T.leftT}</span>`:''}</b><small>${Math.round(m.k*f)} kcal · ${Math.round(m.p*f)} ${T.protein} · ${sl.left?T.reheat:r.min} min</small></button><button type="button" class="ic" data-s="${di},${sk}" aria-label="${T.swap}" title="${T.swap}">↻</button></div>`}).join('');
    const t=target(di);pk+=p;kk+=k;
    const tr=S.train.includes(di);
    return`<div class="day"><h3><span>${DAYS[di]} ${tr?`<span class="tag">${T.training}</span>`:''}</span><small>${S.fit?`${T.you} ${Math.round(k)} / ${t.k} kcal · ${Math.round(p)} / ${t.p} g`:`${T.you} ${Math.round(k)} kcal · ${Math.round(p)} g`}</small></h3>${rows}</div>`}).join('');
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
$('days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.s){const[di,k]=b.dataset.s.split(',');swap(+di,k);S.info=null;save();renderWeek();return}
  if(b.dataset.o){const[di,k]=b.dataset.o.split(',');openRecipe(+di,k)}});
$('regen').onclick=()=>{gen(Date.now());fitBudget();save();renderWeek()};
/* semaine suivante : les restes des paquets sortent de la liste, et les plats qui les utilisent reviennent plus souvent */
$('nextw').onclick=()=>{S.stock=restes();gen(Date.now());fitBudget();save();C.renderAll('week');C.haut()};
$('infos').onclick=e=>{if(e.target.id==='nostock'){S.stock={};save();renderWeek()}};
$('fitb').onclick=()=>{const ok=fitBudget();save();renderWeek();$('fitb').textContent=ok?T.fit:T.fitFail};

function openRecipe(di,k){
  const sl=S.plan[di][k],r=RB[sl.r];const f=yourFactor(r,k,di),o=others(k,di),m=macros(r);
  let tot=f+o*normF(r,k,di);const nx=k==='d'&&di<6&&S.plan[di+1].l&&S.plan[di+1].l.left&&S.meals.l[di+1];if(nx)tot+=yourFactor(r,'l',di+1)+others('l',di+1)*normF(r,'l',di+1);
  $('dt').textContent=rn(r);
  $('ds').textContent=`${DAYS[di]} · ${SLOTS[k]}${r.cu?' · '+CUIS[r.cu]:''}${r.k?' · '+T.kidT:''} · ${r.min} min`+(sl.left?' · '+T.fromYesterday:'');
  const qty=(id,g)=>{const u=I[id].u;if(u){const n=Math.max(1,Math.round(g/u[0]));return n+' '+unit(u,n)}return C.qte(id,g,5)};
  $('db').innerHTML=`<div class="mac"><span>${T.portion} <b>${Math.round(m.k*f)} kcal</b></span><span><b>${Math.round(m.p*f)}</b> ${T.protein}</span>${S.fit?`<span>${T.xPortion(f.toFixed(2))}</span>`:''}</div>
  ${nx?`<p class="hint">${T.cookHalf}</p>`:''}<table><tr><td><b>${T.ingr}</b> (${S.adults+S.kids>1?T.forAll:T.forYou})</td><td></td></tr>${r.i.map(([id,g])=>`<tr><td>${esc(inm(id))}${S.pantry.includes(id)||S.stock[id]?` <span class="tag">${T.atHome}</span>`:''}</td><td>${qty(id,g*tot)}</td></tr>`).join('')}</table>
  ${S.diet==='halal'&&r.i.some(([id])=>I[id].fl.includes('meat'))?`<p class="hint">${T.halalMeat}</p>`:''}
  <h3>${T.steps}</h3><ol id="dsteps" aria-busy="true"></ol>`;
  $('dlg').showModal();
  /* les étapes arrivent à part (repas/data/etapes-fr.json ou -en.json), une seule fois */
  const ol=$('dsteps');
  C.etapes().then(st=>{ol.innerHTML=st[r.id].map(x=>`<li>${esc(x)}</li>`).join('')},()=>{ol.innerHTML=`<li>${T.loadFail}</li>`}).finally(()=>ol.removeAttribute('aria-busy'));
}
$('dclose').onclick=()=>$('dlg').close();
C.renderWeek=renderWeek;
}
