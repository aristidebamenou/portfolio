/* Ma semaine de repas : les réglages, pas à pas */
export function init(C){
const {S,T,$,esc,rn,inm,STORES,CUIS,DAYS,DIETS,PMODES,save}=C;
/* la première étape s'affiche sans les données ; elles sont là dès la deuxième (C.pret) */
let I,R,RB,allowed,target,gen,fitBudget;
C.brancher=()=>{({I,R,RB}=C.D);({allowed,target,gen,fitBudget}=C.M)};
/* ---------- RÉGLAGES, PAS À PAS : le foyer, puis le budget, puis les préférences ---------- */
const STEPS=[
 ()=>`<h2>${T.s0}</h2><p class="sub">${T.s0s}</p>
  <div class="row"><div><b>${T.adults}</b><small>${T.adultsS}</small></div>${stp('adults',1,8)}</div>
  <div class="row"><div><b>${T.kids}</b><small>${T.kidsS}</small></div>${stp('kids',0,8)}</div>
  <p class="lab" id="apl">${T.apL}</p><div class="chips" id="apc" role="group" aria-labelledby="apl">${Object.entries(T.aps).map(([k,l])=>chip(k,l,S.ap.includes(k))).join('')}</div>
  <p class="hint">${T.apH}</p>`,
 ()=>`<h2>${T.s5}</h2><p class="sub">${T.s5s}</p>
  <div class="row"><div><b><label for="budget">${T.budget}</label></b><small>${T.euros}</small></div><input type="number" id="budget" min="10" max="500" step="5" value="${S.budget}"></div>
  <p class="lab">${T.storesL}</p><div class="chips" id="storec">${Object.keys(STORES).filter(k=>k!=='other').map(k=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${S.stores.includes(k)}">${STORES[k]}</button>`).join('')}</div><p class="hint">${T.storesH}</p>
  <label class="lab" for="pmode">${T.pmode}</label><select id="pmode">${Object.entries(PMODES).map(([k,l])=>`<option value="${k}" ${S.pmode===k?'selected':''}>${l}</option>`).join('')}</select>`,
 ()=>`<h2>${T.s1}</h2><p class="sub">${T.s1s}</p>
  <div class="chips" id="fitc"><button type="button" class="chip" data-v="0" aria-pressed="${!S.fit}">${T.fit0}</button><button type="button" class="chip" data-v="1" aria-pressed="${!!S.fit}">${T.fit1}</button></div>
  ${S.fit?`<div class="row" style="margin-top:12px"><div><b><label for="weight">${T.weight}</label></b><small>kg</small></div><input type="number" id="weight" min="40" max="150" value="${S.weight}"></div>
  <p class="lab">${T.trainL}</p><div class="chips" id="trainc">${DAYS.map((d,i)=>`<button type="button" class="chip" data-i="${i}" aria-pressed="${S.train.includes(i)}">${d}</button>`).join('')}</div>
  <p class="lab">${T.goal}</p><div class="chips" id="goalc">${[0,-10,8].map((v,i)=>`<button type="button" class="chip" data-v="${v}" aria-pressed="${S.goal==v}">${T.goals[i]}</button>`).join('')}</div>
  <p class="hint" id="kcalhint"></p>`:`<p class="hint">${T.fitNo}</p>`}`,
 ()=>{const n=k=>S.meals[k].reduce((a,b)=>a+b,0),j=joursVoulus();return`<h2>${T.s2}</h2><p class="sub">${T.s2s}</p>
  <p class="lab" id="repl">${T.repL}</p><div class="chips" id="repc" role="group" aria-labelledby="repl">${KS.map(k=>chip(k,T.slotsL[k],n(k)>0)).join('')}</div>
  <p class="lab" id="joul">${T.jouL}</p><div class="chips" id="jouc" role="group" aria-labelledby="joul">${Object.keys(JOURS).map(k=>chip(k,T.jours[k],JOURS[k].every((x,i)=>x===j[i]))).join('')}</div>
  <p class="res-n" role="status">${T.repN(KS.map(n))}</p>
  <button type="button" class="lnk" id="adj" aria-expanded="${grille}" aria-controls="gr">${grille?T.adjH:T.adj}</button>
  ${grille?`<div class="gr4" id="gr"><span></span>${KS.map(k=>`<button type="button" class="hd" data-col="${k}">${T.slotsC[k]}</button>`).join('')}
  ${DAYS.map((d,i)=>`<button type="button" class="hd" data-lig="${i}">${d}</button>${KS.map(k=>`<button type="button" class="ca" data-k="${k}" data-i="${i}" aria-pressed="${!!S.meals[k][i]}" aria-label="${T.slotsL[k]}, ${T.daysL[i]}">${S.meals[k][i]?'✓':''}</button>`).join('')}`).join('')}</div>`:''}
  <div class="opts">${n('d')&&n('l')?ligne('left'):''}${n('l')?ligne('quick'):''}${n('d')?ligne('quickd'):''}${S.kids&&n('l')?ligne('canteen'):''}</div>`},
 ()=>`<h2>${T.s3}</h2><p class="sub">${T.s3s}</p>
  <p class="lab">${T.algL}</p><div class="chips" id="algc">${Object.entries(T.algs).map(([k,l])=>`<button type="button" class="chip no" data-v="${k}" aria-pressed="${S.allergy.includes(k)}">${l}</button>`).join('')}</div><p class="hint">${T.algH}</p>
  <p class="lab">${T.diet}</p><div class="chips" id="dietc">${Object.entries(DIETS).map(([k,l])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${S.diet===k}">${l}</button>`).join('')}</div>
  <div class="row"><div><b>${T.nosugar}</b><small>${T.nosugarS}</small></div>${tg('nosugar')}</div>
  <p class="lab">${T.cuisL}</p><div class="chips" id="cuisc">${Object.entries(CUIS).map(([k,l])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${S.cuis.includes(k)}">${l}</button>`).join('')}</div>
  ${picker('dis',T.dis,T.search)}
  ${picker('must',T.must,T.searchDish)}
  <label class="lab" for="gour">${T.gour}</label><input type="range" id="gour" min="0" max="7" value="${S.gourmand}"><div class="slide"><span>${T.allH}</span><span id="gourl"></span><span>${T.allG}</span></div>`,
 ()=>`<h2>${T.s4}</h2><p class="sub">${T.s4s}</p>
  ${picker('pantry','',T.search)}
  <button type="button" class="btn big" id="make">${T.make}</button>`
];
/* les repas de la semaine : quels repas, quels jours ; la grille jour par jour reste cachée derrière un lien */
const KS=['b','l','d','s'],JOURS={tous:[1,1,1,1,1,1,1],sem:[1,1,1,1,1,0,0],we:[0,0,0,0,0,1,1]};
let grille=false;
/* les jours où au moins un repas est prévu ; aucun repas choisi : les derniers jours voulus */
function joursVoulus(){return KS.some(k=>S.meals[k].some(x=>x))?S.jours.map((x,i)=>KS.some(k=>S.meals[k][i])?1:0):S.jours}
function repas(k){const j=joursVoulus(),on=S.meals[k].some(x=>x);S.jours=j;S.meals[k]=on?j.map(()=>0):[...j]}
function jours(j){S.jours=[...j];for(const k of KS)if(S.meals[k].some(x=>x))S.meals[k]=[...j]}
function chip(v,l,on){return`<button type="button" class="chip" data-v="${v}" aria-pressed="${!!on}">${l}</button>`}
function ligne(k){return`<div class="row"><div><b>${T[k]}</b><small>${T[k+'S']}</small></div>${tg(k)}</div>`}
/* redessine l'étape et garde le clavier au même endroit */
function redessine(sel){renderStep();const f=document.querySelector(sel);if(f)f.focus({preventScroll:true})}
/* listes longues (aliments, plats, placard) : on cherche, on touche pour ajouter ; les choix restent en haut, touchez-les pour les retirer */
const norm=x=>x.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae');
const PICKS={
  dis:()=>Object.keys(I).filter(id=>!['spice','oil','olive'].includes(id)).map(id=>[id,inm(id)]),
  must:()=>R.filter(r=>r.t==='m'&&allowed(r)).map(r=>[r.id,rn(r)]),
  pantry:()=>Object.keys(I).map(id=>[id,inm(id)])};
const chipP=(k,v,l,on)=>`<button type="button" class="chip${k==='dis'?' no':''}" data-pv="${v}" aria-pressed="${on}">${esc(l)}</button>`;
function picker(k,lab,ph){return`${lab?`<p class="lab">${lab}</p>`:''}<div class="pick" data-pk="${k}"><div class="chips sel">${selHTML(k)}</div><input type="search" data-pk="${k}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"><div class="chips res" aria-live="polite"></div></div>`}
function selHTML(k){const m=Object.fromEntries(PICKS[k]());return S[k].filter(v=>m[v]).map(v=>chipP(k,v,m[v],true)).join('')}
/* les mots qui commencent par la recherche d'abord (« crème » avant « demi-écrémé ») */
function resHTML(k,q){q=norm(q.trim());if(!q)return'';const rang=l=>{l=norm(l);return l.startsWith(q)?0:(' '+l).includes(' '+q)?1:2};
  const r=PICKS[k]().filter(([v,l])=>!S[k].includes(v)&&norm(l).includes(q)).sort((x,y)=>rang(x[1])-rang(y[1])).slice(0,8);return r.length?r.map(([v,l])=>chipP(k,v,l,false)).join(''):`<p class="hint">${k==='pantry'?T.noPan:T.noRes}</p>`}
function stp(k,mn,mx){return`<div class="stepper" data-k="${k}" data-mn="${mn}" data-mx="${mx}"><button type="button" data-d="-1" aria-label="${T.less}">−</button><output aria-live="polite">${S[k]}</output><button type="button" data-d="1" aria-label="${T.more}">+</button></div>`}
function tg(k){return`<button type="button" class="chip" data-tg="${k}" aria-pressed="${!!S[k]}">${S[k]?T.on:T.off}</button>`}
function renderStep(){
  $('stepbox').innerHTML=STEPS[S.step]();
  $('progbar').style.width=((S.step+1)/STEPS.length*100)+'%';
  $('back').style.visibility=S.step?'visible':'hidden';
  $('next').hidden=S.step===STEPS.length-1;
  hint();
}
function hint(){const h=$('kcalhint');if(h){const rest=[0,1,2,3,4,5,6].find(i=>!S.train.includes(i));const b=target(rest??0);
  if(S.train.length&&rest!=null)h.textContent=T.kTrain(target(S.train[0]).k,b.k,b.p);else h.textContent=T.kRest(S.train.length?target(S.train[0]).k:b.k,b.p)}
  const g=$('gourl');if(g)g.textContent=T.gourl(7-S.gourmand,S.gourmand)}
const tog=(arr,v)=>{const i=arr.indexOf(v);i<0?arr.push(v):arr.splice(i,1)};
$('stepbox').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const st=b.closest('.stepper');
  if(st){const k=st.dataset.k;S[k]=Math.min(+st.dataset.mx,Math.max(+st.dataset.mn,S[k]+(+b.dataset.d)));st.querySelector('output').textContent=S[k];save();return}
  if(b.dataset.tg){const k=b.dataset.tg;S[k]=S[k]?0:1;b.setAttribute('aria-pressed',!!S[k]);b.textContent=S[k]?T.on:T.off;save();return}
  if(b.id==='make'){make();return}
  const pk=b.closest('.pick');
  if(pk){const k=pk.dataset.pk,inp=pk.querySelector('input'),res=pk.querySelector('.res'),add=!!b.closest('.res');
    tog(S[k],b.dataset.pv);pk.querySelector('.sel').innerHTML=selHTML(k);
    if(add){inp.value='';res.innerHTML='';inp.focus()}else res.innerHTML=resHTML(k,inp.value);
    save();return}
  const p=b.parentElement.id;
  if(p==='repc'){repas(b.dataset.v);save();redessine(`#repc [data-v=${b.dataset.v}]`);return}
  if(p==='jouc'){jours(JOURS[b.dataset.v]);save();redessine(`#jouc [data-v=${b.dataset.v}]`);return}
  if(b.id==='adj'){grille=!grille;redessine('#adj');return}
  if(b.dataset.k){const k=b.dataset.k,i=+b.dataset.i;S.meals[k][i]=S.meals[k][i]?0:1;save();redessine(`[data-k=${k}][data-i="${i}"]`);return}
  /* un titre de colonne ou de ligne : tout, ou rien si tout y est déjà */
  if(b.dataset.col){const k=b.dataset.col,v=+!S.meals[k].every(x=>x);S.meals[k]=S.meals[k].map(()=>v);save();redessine(`[data-col=${k}]`);return}
  if(b.dataset.lig){const i=+b.dataset.lig,v=+!KS.every(k=>S.meals[k][i]);for(const k of KS)S.meals[k][i]=v;save();redessine(`[data-lig="${i}"]`);return}
  if(p==='fitc'){S.fit=+b.dataset.v;save();renderStep();return}
  if(p==='trainc'){tog(S.train,+b.dataset.i);S.train.sort();b.setAttribute('aria-pressed',S.train.includes(+b.dataset.i));hint();save();return}
  if(p==='goalc'){S.goal=+b.dataset.v;[...b.parentElement.children].forEach(c=>c.setAttribute('aria-pressed',c===b));hint();save();return}
  if(p==='dietc'){S.diet=b.dataset.v;[...b.parentElement.children].forEach(c=>c.setAttribute('aria-pressed',c===b));save();return}
  const lists={cuisc:'cuis',algc:'allergy',storec:'stores',apc:'ap'};
  if(lists[p]){tog(S[lists[p]],b.dataset.v);b.setAttribute('aria-pressed',S[lists[p]].includes(b.dataset.v));if((p==='algc'||p==='apc')&&RB)S.must=S.must.filter(id=>allowed(RB[id]));if(p==='storec')S.ovr={};save();return}
});
$('stepbox').addEventListener('input',e=>{const t=e.target;
  if(t.id==='weight'){S.weight=Math.min(150,Math.max(40,+t.value||70));hint()}
  if(t.id==='budget')S.budget=Math.max(10,+t.value||80);
  if(t.id==='pmode')S.pmode=t.value;
  if(t.id==='gour'){S.gourmand=+t.value;hint()}
  if(t.dataset.pk){t.closest('.pick').querySelector('.res').innerHTML=resHTML(t.dataset.pk,t.value);return}
  save()});
/* Entrée dans une recherche : ajoute le premier résultat */
$('stepbox').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.pk){e.preventDefault();const f=e.target.closest('.pick').querySelector('.res .chip');if(f)f.click()}});
$('back').onclick=()=>{if(S.step>0){S.step--;renderStep();save()}};
$('next').onclick=async()=>{if(S.step>=STEPS.length-1)return;try{await C.pret()}catch(e){return C.echec(e)}
  S.step++;renderStep();save();$('stepbox').scrollIntoView({block:'nearest'})};
function make(){
  /* aucun repas choisi : on revient à la question, sa réponse le dit */
  if(!KS.some(k=>S.meals[k].some(x=>x))){S.step=3;save();redessine('#repc button');return}
  S.plis=null;S.ovr={};gen(Date.now());fitBudget();save();C.renderAll('week');C.haut()}
C.renderStep=renderStep;
C.make=make;
}
