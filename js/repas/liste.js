/* Ma semaine de repas : la liste de courses (aperçu, puis liste complète à cocher après l'e-mail) */
export function init(C){
const {S,D:{I,R,RB},M,T,EN,$,esc,eur,rn,inm,note,unit,STORES,CATS,CUIS,DAYS,SLOTS,DIETS,PMODES,save}=C;
const {macros,allowed,target,normF,yourFactor,others,pick,costServing,gen,shop,fitBudget,swap}=M;
/* ---------- LISTE DE COURSES ---------- */
const PREVIEW=4;
const stars=q=>'★'.repeat(q)+'☆'.repeat(5-q);
function qtyTxt(it){const ing=I[it.id];if(ing.u){const n=Math.round(it.g/ing.u[0]);return n+' '+unit(ing.u,n)}return C.qte(it.id,it.g,10)}
/* d'où vient le prix : « 15 relevés, sept. 2026 », « vu en ligne » ou « estimé » */
function srcTag(o){return`<span class="src">${o[6]==='r'?T.rel(o[7],C.moisDe(o[8],'short')):o[6]==='c'?T.seen:T.est}</span>`}
function stTag(s){return`<span class="st">${esc(STORES[s])}</span>`}
function itemHTML(it,tick){
  const ing=I[it.id],o=it.o,open=S.open[it.id];
  const ops=ing.o.map((x,i)=>[x,i]).filter(([x,i])=>S.stores.includes(x[0])||i===it.oi);
  const ppk=x=>x[3]/x[2]*1000;
  return`<div class="it${tick&&S.done[it.id]?' done':''}"><div class="top">${tick?`<button type="button" class="tick" data-t="${it.id}" aria-pressed="${!!S.done[it.id]}" aria-label="${esc(inm(it.id))}"></button>`:''}<div class="nm"><b>${esc(inm(it.id))}</b><small>${T.need} ${qtyTxt(it)} · ${esc(C.lot(it))}</small><span class="tg">${stTag(o[0])} ${srcTag(o)}</span><button type="button" class="cmpb" data-x="${it.id}" aria-expanded="${!!open}">${open?T.hide:ops.length>1?T.compare(ops.length):T.detail}</button></div>
  <div class="pr"><b>${eur(it.p)}</b><small class="q" aria-label="${o[4]}/5">${stars(o[4])}</small></div></div>
  ${open?`<div class="cmp">${ops.map(([x,i])=>`<button type="button" class="op" data-p="${it.id},${i}" aria-pressed="${i===it.oi}">${stTag(x[0])}<span><b>${esc(C.prod(it.id,x))}</b>${x[9]?'':`, ${C.qte(it.id,x[2],1)} · ${eur(x[3])}`} ${srcTag(x)}</span><span class="ppk">${eur(ppk(x))}/kg</span><small><span class="q">${stars(x[4])}</span> ${esc(note(x[5])||'')}${i===it.oi?` <span class="tag">${T.chosen}</span>`:''}</small></button>`).join('')}</div>`:''}</div>`}
function renderList(){
  $('pmode2').innerHTML=Object.entries(PMODES).map(([k,l])=>`<option value="${k}" ${S.pmode===k?'selected':''}>${l}</option>`).join('');
  document.querySelectorAll('#lmode .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.m===S.lmode));
  if(!S.plan){$('list').innerHTML=`<p>${T.first}</p>`;$('lsum').innerHTML=$('hors').innerHTML='';return}
  const sh=shop();
  const by=S.lmode==='store'?it=>it.o[0]:it=>I[it.id].cat;
  const names=S.lmode==='store'?STORES:CATS;
  const groups={};sh.items.forEach(it=>(groups[by(it)]??=[]).push(it));
  const stTot={};sh.items.forEach(it=>stTot[it.o[0]]=(stTot[it.o[0]]||0)+it.p);
  $('lsum').innerHTML=`<div><small>${T.total}</small><strong>${eur(sh.pay)}</strong><div class="bar ${sh.pay>S.budget?'over':''}"><i style="width:${Math.min(100,sh.pay/S.budget*100)}%"></i></div><small>${sh.pay>S.budget?T.over(S.budget):T.under(S.budget)}</small></div>
  <div><small>${T.articles}</small><strong>${sh.items.length}</strong></div>
  <div class="wide"><small>${T.byStore}</small><div class="chips">${Object.entries(stTot).map(([s,v])=>`<span>${stTag(s)} <b>${eur(v)}</b></span>`).join('')}</div><small>${T.pricesD(C.mois)}</small></div>`;
  /* produits sans prix dans les magasins cochés : on dit où on les a mis */
  const hors=S.stores.length?sh.items.filter(it=>!S.stores.includes(it.o[0])):[];
  $('hors').innerHTML=hors.length?`<p>${T.hors(S.stores.map(k=>STORES[k]).join(', '),hors.map(it=>`${esc(inm(it.id))} (${esc(STORES[it.o[0]])})`).join(', '))}</p>`:'';
  /* Après l'e-mail : toute la liste sur la page, à cocher en magasin */
  if(S.unlocked){const n=sh.items.filter(it=>S.done[it.id]).length;
    $('list').innerHTML=(merci?`<h2 class="merci" id="merci" tabindex="-1">${T.merci}</h2>`:'')+`<p class="gotn" role="status">${T.gotN(n,sh.items.length)}</p>`+Object.keys(names).filter(g=>groups[g]).map(g=>`<div class="grp"><h3>${esc(names[g])}<small>${eur(groups[g].reduce((a,b)=>a+b.p,0))}</small></h3>${groups[g].map(it=>itemHTML(it,1)).join('')}</div>`).join('')+
    ailleurs(sh)+`<div class="lock open"><p>${T.tickP}</p><button type="button" class="btn" id="im">${T.dl}</button><div class="chips"><button type="button" class="btn-ghost" id="cp">${T.copy}</button><button type="button" class="btn-ghost" id="pr">${T.print}</button></div></div>`+(S.diet==='halal'?`<p class="hint">${T.halalList}</p>`:'');return}
  /* Aperçu : les premiers articles seulement ; la liste complète se télécharge en image, après l'e-mail */
  let room=PREVIEW;
  const shown=Object.keys(names).filter(g=>groups[g]).map(g=>{if(room<=0)return'';const its=groups[g].slice(0,room);room-=its.length;
    return`<div class="grp"><h3>${esc(names[g])}<small>${eur(groups[g].reduce((a,b)=>a+b.p,0))}</small></h3>${its.map(it=>itemHTML(it)).join('')}</div>`}).join('');
  const rest=Math.max(0,sh.items.length-PREVIEW);
  $('list').innerHTML=shown+`<div class="lock"><div class="lock-fake" aria-hidden="true"><i></i><i></i><i></i></div><p class="lock-n">${rest?T.lockT(rest):''}</p><p>${T.lockP}</p><button type="button" class="btn" id="dl">${T.voir}</button></div>`+
  (S.diet==='halal'?`<p class="hint">${T.halalList}</p>`:'');
}
$('list').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='dl'){debloquer();return}
  if(b.id==='im'){saveList(b);return}
  if(b.dataset.ici){S.stores=[b.dataset.ici];S.ovr={};save();renderList();C.renderWeek();C.renderStep();$('lsum').scrollIntoView({block:'nearest'});return}
  if(b.id==='cp'){copier(b);return}
  if(b.id==='pr'){print();return}
  if(b.dataset.t){const id=b.dataset.t;S.done[id]=!S.done[id];save();renderList();const f=document.querySelector(`.tick[data-t="${id}"]`);if(f)f.focus();return}
  if(b.dataset.x){S.open[b.dataset.x]=!S.open[b.dataset.x];save();renderList();return}
  if(b.dataset.p){const[id,i]=b.dataset.p.split(',');S.ovr[id]=+i;save();renderList();C.renderWeek()}});
$('lmode').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.lmode=b.dataset.m;save();renderList()};
$('pmode2').onchange=e=>{S.pmode=e.target.value;S.ovr={};save();renderList();C.renderWeek()};
/* le même panier, acheté dans une seule enseigne ; seulement celles où presque tout a un prix */
function ailleurs(sh){
  const l=Object.keys(STORES).filter(k=>k!=='other').map(C.M.ailleurs).filter(x=>x.ok>=x.n*.85).sort((a,b)=>a.pay-b.pay);
  return l.length<2?'':`<div class="tot"><h3>${T.ailT}</h3><p class="hint">${T.ailH}</p><ul>${l.map(x=>{const ici=S.stores.length===1&&S.stores[0]===x.st;return`<li><span><b>${esc(STORES[x.st])}</b><small>${T.ailV(x.vus,x.n)}</small></span><b class="mono">${eur(x.pay)}</b>${ici?`<span class="tag">${T.chosen}</span>`:`<button type="button" class="lnk" data-ici="${x.st}" aria-label="${T.ailC} ${esc(STORES[x.st])}">${T.ailC}</button>`}</li>`}).join('')}</ul></div>`;
}
/* la liste en texte, par magasin : à coller dans un message, une note ou la recherche d'un drive */
function texte(){
  const sh=shop(),g={};sh.items.forEach(it=>(g[it.o[0]]??=[]).push(it));
  return[`${T.imgTitle} (${T.people(S.adults,S.kids)}, ${eur(sh.pay)})`,...Object.keys(STORES).filter(k=>g[k]).map(k=>`\n${STORES[k]}\n`+g[k].map(it=>`- ${inm(it.id)} : ${C.lot(it)}`).join('\n')),...(sh.home.length?[`\n${T.home} ${sh.home.map(inm).join(', ')}`]:[])].join('\n').replace(/ : /g,T.sep);
}
async function copier(b){
  let ok=true;try{await navigator.clipboard.writeText(texte())}catch(e){ok=false}
  b.textContent=ok?T.copied:T.copyFail;setTimeout(()=>{b.textContent=T.copy},2500);
}
function saveList(b){
  Promise.all([C.image(),document.fonts.ready]).then(([{listPNG}])=>listPNG(C).toBlob(blob=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=T.file+'.png';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    b.textContent=T.dlDone;setTimeout(()=>{b.textContent=T.dl},1800);
  },'image/png'));
}
/* Les coordonnées d'abord (fenêtre commune aux ateliers, js/contact.js), puis toute la liste s'affiche.
   Si le serveur ne répond pas, la liste s'affiche quand même. */
let merci=false;
async function debloquer(){
  const Ct=await C.contact();let jeton=null;
  if(Ct)try{jeton=await Ct.need(T.dlWhy)}catch(e){if(e.local)return}
  S.unlocked=1;merci=true;save();renderList();$('merci').focus({preventScroll:true});$('merci').scrollIntoView({block:'start'});
  if(jeton){const sh=shop(),st={};sh.items.forEach(it=>st[it.o[0]]=Math.round(((st[it.o[0]]||0)+it.p)*100)/100);
    Ct.call('/demande',{jeton,atelier:'repas',motif:'telechargement',maquette:{langue:EN?'en':'fr',adultes:S.adults,enfants:S.kids,budget:S.budget,total:Math.round(sh.pay*100)/100,articles:sh.items.length,regime:S.diet,magasins:st}}).catch(()=>null)}
}
C.renderList=renderList;
C.qtyTxt=qtyTxt;
}
