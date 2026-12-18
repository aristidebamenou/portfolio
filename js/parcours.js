// Parcours en stories sous 640 px, commun aux pages française et anglaise. Dès 640 px, la page défile normalement.
// Les écrans de chaque chemin sont listés dans P ; la réponse et la preuve du client suivent le besoin choisi.
{
const d=document,b=d.body,$=i=>d.getElementById(i),en=d.documentElement.lang=='en';
const C=['deroule','contact'];
const P={outil:['besoin','offre','cas',...C],site:['besoin','offre-site','sites',...C],suivi:['besoin','offre-suivi','cas',...C],identite:['besoin','offre-identite','sites',...C],recrutement:['cv','impact','parcours-pro','methode-dev','recrutement']};
const seg=$('segments'),prev=$('prev'),next=$('next'),tc=$('top-contact'),rm=matchMedia('(prefers-reduced-motion: reduce)'),mq=matchMedia('(max-width: 639px)');
let on=0,path=null,i=-1,cur=null,swiped=0,hinted=0,ht;
const title=id=>$(id).querySelector('h1,h2').textContent;
// Barre du bas : l'action du parcours, toujours à la même place ; sur les chemins qui ont un atelier, c'est lui
const act=d.createElement('a'),A={c:d.querySelector('#contact .btn'),r:d.querySelector('#cv .btn-light'),site:d.querySelector('#offre-site .atelier-cta a'),identite:d.querySelector('#offre-identite .atelier-cta a')};next.before(act);
// Années d'expérience depuis mars 2021, recalculées à chaque visite (le texte écrit reste si le JS manque)
{const t=new Date(),n=t.getFullYear()-2021-(t.getMonth()<2?1:0);d.querySelectorAll('[data-xp]').forEach(e=>e.textContent=n)}
const fmt=v=>String(v).replace(/\B(?=(\d{3})+$)/g,en?',':' ');
const count=el=>{if(rm.matches)return;el.querySelectorAll('.figure strong').forEach(s=>{const t=s.dataset.t||(s.dataset.t=s.textContent),n=+t.replace(/\D/g,''),t0=performance.now();const f=now=>{const k=Math.min((now-t0)/1200,1);s.textContent=k<1?fmt(Math.round(n*(1-(1-k)**3))):t;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})};
function go(p,n,dir,focus){
  path=p;i=p?n:-1;
  const el=$(p?P[p][n]:'accueil'),end=['contact','recrutement'].includes(el.id);
  if(cur&&cur!==el){const o=cur;o.classList.remove('is-in','back');o.classList.add('is-out');setTimeout(()=>o.classList.remove('is-out'),200)}
  el.classList.toggle('back',dir<0);el.classList.add('is-in');cur=el;
  b.dataset.tone=el.dataset.tone||'';b.classList.toggle('at-home',!p);
  seg.innerHTML=p?P[p].map((id,k)=>`<button type="button" data-k="${k}"${k<i?' class="done"':''}${k==i?' aria-current="step"':''} aria-label="${title(id)}, ${en?'screen':'écran'} ${k+1} ${en?'of':'sur'} ${P[p].length}"></button>`).join(''):'';
  next.hidden=!!p&&(i==P[p].length-1||el.id=='besoin');
  {const a=p=='recrutement'?A.r:(el.id!='besoin'&&A[p])||A.c;act.hidden=end;act.className=a.className;act.href=a.href;act.textContent=a.textContent;act.target=a.target;act.rel=a.rel}
  end?tc.setAttribute('aria-current','location'):tc.removeAttribute('aria-current');tc.href=p=='recrutement'?'#recrutement':'#contact';
  history.replaceState(null,'','#'+el.id);
  if(el.id=='impact')count(el);
  // Le premier écran qu'on peut passer montre une fois, sans texte, qu'on touche à droite pour avancer
  clearTimeout(ht);d.querySelectorAll('.hint').forEach(s=>s.classList.remove('hint'));
  if(!hinted&&p&&!next.hidden&&!rm.matches){hinted=1;ht=setTimeout(()=>{el.classList.add('hint');tap()},1400)}
  if(focus){const h=el.querySelector('h1,h2');h.tabIndex=-1;h.focus({preventScroll:true})}
}
const fwd=()=>{if(path&&!next.hidden)go(path,i+1,1,1)};
const back=()=>{if(!path)return;i>0?go(path,i-1,-1,1):go(null,-1,-1,1)};
const open=id=>{if(id=='accueil'||!$(id))return go(null,-1,-1,1);for(const p of path&&P[path].includes(id)?[path]:Object.keys(P)){const k=P[p].indexOf(id);if(k>=0)return go(p,k,k<i&&p==path?-1:1,1)}go(null,-1,-1,1)};
// Passage en stories, et retour à la page qui défile si la fenêtre s'élargit
function set(){
  on=mq.matches;b.classList.toggle('stories',on);
  if(on){const h=location.hash.slice(1);h&&$(h)&&h!='accueil'?open(h):go(null,-1,0)}
  else{const id=cur&&cur.id;d.querySelectorAll('.screen').forEach(s=>s.classList.remove('is-in','is-out','back'));b.classList.remove('at-home');b.dataset.tone='';seg.innerHTML='';tc.removeAttribute('aria-current');tc.href='#contact';path=null;i=-1;cur=null;if(id&&id!='accueil'&&$(id).offsetParent)$(id).scrollIntoView()}
}
next.onclick=fwd;prev.onclick=back;
seg.onclick=e=>{const k=e.target.dataset.k;if(k!=null)go(path,+k,+k<i?-1:1,1)};
d.addEventListener('click',e=>{if(!on)return;const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();open(a.getAttribute('href').slice(1));return}
  if(swiped||!e.target.closest('main')||e.target.closest('a,button')||getSelection().toString())return;
  hinted=1;const l=e.clientX<innerWidth*.3;if(path&&(l||!next.hidden))flash(l);l?back():fwd()});
const fl=d.createElement('div');fl.setAttribute('aria-hidden','true');b.append(fl);
const flash=l=>{fl.className='tap-flash '+(l?'left':'right');void fl.offsetWidth;fl.classList.add('on')};
const tap=()=>{const t=d.createElement('i');t.className='tap-demo';t.setAttribute('aria-hidden','true');b.append(t);setTimeout(()=>flash(0),620);setTimeout(()=>t.remove(),1900)};
let x0,y0;
$('parcours').addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});
$('parcours').addEventListener('pointerup',e=>{if(!on)return;const dx=e.clientX-x0,dy=e.clientY-y0;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){swiped=hinted=1;setTimeout(()=>swiped=0,50);dx<0?fwd():back()}});
d.addEventListener('keydown',e=>{if(!on||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key=='ArrowRight'||e.key=='PageDown'){e.preventDefault();fwd()}else if(e.key=='ArrowLeft'||e.key=='PageUp'){e.preventDefault();back()}else if(e.key=='Escape')go(null,-1,-1,1)});
mq.addEventListener('change',set);set();
}
