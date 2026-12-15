// Parcours en écrans, commun aux pages française et anglaise.
// Les écrans de chaque chemin sont listés dans P ; la solution et la preuve du client suivent le besoin choisi.
{
const d=document,b=d.body,$=i=>d.getElementById(i),en=d.documentElement.lang=='en';
const C=['deroule','engagements','contact'];
const P={outil:['besoin','offre','cas',...C],site:['besoin','offre-site','sites',...C],suivi:['besoin','offre-suivi','cas',...C],identite:['besoin','offre-identite','sites',...C],recrutement:['cv','impact','parcours-pro','methode-dev','recrutement']};
const seg=$('segments'),prev=$('prev'),next=$('next'),tc=$('top-contact'),rm=matchMedia('(prefers-reduced-motion: reduce)');
let path=null,i=-1,cur=null,swiped=0;
const title=id=>$(id).querySelector('h1,h2').textContent;
// Années d'expérience depuis mars 2021, recalculées à chaque visite (le texte écrit reste si le JS manque).
{const t=new Date(),n=t.getFullYear()-2021-(t.getMonth()<2?1:0);d.querySelectorAll('[data-xp]').forEach(e=>e.textContent=n)}
const fmt=v=>String(v).replace(/\B(?=(\d{3})+$)/g,en?',':' ');
const count=el=>{if(rm.matches)return;el.querySelectorAll('.figures strong').forEach(s=>{const t=s.dataset.t||(s.dataset.t=s.textContent),n=+t.replace(/\D/g,''),u=t.replace(/[\d\s,]/g,''),t0=performance.now();const f=now=>{const k=Math.min((now-t0)/1200,1);s.textContent=k<1?fmt(Math.round(n*(1-(1-k)**3)))+u:t;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})};
function go(p,n,dir,focus){
  path=p;i=p?n:-1;
  const el=$(p?P[p][n]:'accueil'),end=['contact','recrutement'].includes(el.id);
  if(cur&&cur!==el){const o=cur;o.classList.remove('is-in','back');o.classList.add('is-out');setTimeout(()=>o.classList.remove('is-out'),200)}
  el.classList.toggle('back',dir<0);el.classList.add('is-in');cur=el;
  b.dataset.tone=el.dataset.tone||'';b.classList.toggle('at-home',!p);
  seg.innerHTML=p?P[p].map((id,k)=>`<button type="button" data-k="${k}"${k<i?' class="done"':''}${k==i?' aria-current="step"':''} aria-label="${title(id)}, ${en?'screen':'écran'} ${k+1} ${en?'of':'sur'} ${P[p].length}"></button>`).join(''):'';
  next.hidden=!!p&&(i==P[p].length-1||el.id=='besoin');
  end?tc.setAttribute('aria-current','location'):tc.removeAttribute('aria-current');tc.href=p=='recrutement'?'#recrutement':'#contact';
  history.replaceState(null,'','#'+el.id);
  if(el.id=='impact')count(el);
  if(focus){const h=el.querySelector('h1,h2');h.tabIndex=-1;h.focus({preventScroll:true})}
}
const fwd=()=>{if(path&&!next.hidden)go(path,i+1,1,1)};
const back=()=>{if(!path)return;i>0?go(path,i-1,-1,1):go(null,-1,-1,1)};
const open=id=>{if(id=='accueil')return go(null,-1,-1,1);for(const p of path&&P[path].includes(id)?[path]:Object.keys(P)){const k=P[p].indexOf(id);if(k>=0)return go(p,k,k<i&&p==path?-1:1,1)}};
// Sur ordinateur (souris, écran large), la page défile comme d'habitude ; les écrans sont pour le tactile
if(matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)').matches){b.classList.add('scroll');new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){count($('impact'));o.disconnect()}}).observe($('impact'))}else{
b.classList.add('stories');
next.onclick=fwd;prev.onclick=back;
seg.onclick=e=>{const k=e.target.dataset.k;if(k!=null)go(path,+k,+k<i?-1:1,1)};
d.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();open(a.getAttribute('href').slice(1));return}
  if(swiped||!e.target.closest('main')||e.target.closest('a,button,details')||getSelection().toString())return;
  e.clientX<innerWidth*.3?back():fwd()});
let x0,y0;
$('parcours').addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});
$('parcours').addEventListener('pointerup',e=>{const dx=e.clientX-x0,dy=e.clientY-y0;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){swiped=1;setTimeout(()=>swiped=0,50);dx<0?fwd():back()}});
d.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;if(e.key=='ArrowRight'||e.key=='PageDown'){e.preventDefault();fwd()}else if(e.key=='ArrowLeft'||e.key=='PageUp'){e.preventDefault();back()}else if(e.key=='Escape')go(null,-1,-1,1)});
const h=location.hash.slice(1);h&&$(h)&&h!='accueil'?open(h):go(null,-1,0);}
// Poids réel du code de la page (HTML, CSS et script), affiché dans les engagements
const kb=$('kb');
addEventListener('load',()=>{try{const p=performance,n=p.getEntriesByType('navigation')[0].decodedBodySize+p.getEntriesByType('resource').filter(r=>/\.(css|js)(\?|$)/.test(r.name)).reduce((t,r)=>t+r.decodedBodySize,0);if(kb&&n)kb.textContent=Math.round(n/1024)+(en?' KB':' Ko')}catch(e){}});
}
