/* Ma semaine de repas : l'image de la liste complète, rangée par magasin (1080 px de large, couleurs et polices de la charte) */
export function listPNG(A){
const {S,M:{shop},T,EN,eur,inm,STORES,qtyTxt}=A;
  const sh=shop(),cs=getComputedStyle(document.documentElement),v=k=>cs.getPropertyValue(k).trim();
  const C={bg:v('--ink-100'),card:v('--ink-50'),line:v('--ink-200'),ink:v('--ink-900'),mut:v('--ink-600'),green:v('--green-500'),or:v('--orange-500')};
  const F={t:v('--font-title'),b:v('--font-body'),m:v('--font-mono')};
  const g={};sh.items.forEach(it=>(g[it.o[0]]??=[]).push(it));
  const stores=Object.keys(STORES).filter(k=>g[k]);
  const W=1080,P=72,RH=104;
  const H=P+250+stores.reduce((a,k)=>a+96+g[k].length*RH,0)+(sh.home.length?174:0)+150;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const fit=(t,w)=>{if(x.measureText(t).width<=w)return t;while(t&&x.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…'};
  x.fillStyle=C.bg;x.fillRect(0,0,W,H);
  let y=P+56;
  x.fillStyle=C.ink;x.font=`700 60px ${F.t}`;x.fillText(T.imgTitle,P,y);
  x.fillStyle=C.or;x.fillText('.',P+x.measureText(T.imgTitle).width,y);
  y+=56;x.fillStyle=C.green;x.font=`500 26px ${F.m}`;x.fillText(T.imgSub(T.people(S.adults,S.kids),sh.items.length)+' · '+T.pricesS(A.moisCourt),P,y);
  y+=70;const tp=eur(sh.pay);x.fillStyle=C.ink;x.font=`500 44px ${F.m}`;x.fillText(tp,P,y);
  const tw0=x.measureText(tp).width;x.fillStyle=C.mut;x.font=`400 26px ${F.b}`;x.fillText(T.total,P+tw0+20,y);
  y+=36;
  for(const k of stores){
    y+=72;const tot=g[k].reduce((a,b)=>a+b.p,0);
    x.fillStyle=C.ink;x.font=`700 40px ${F.t}`;x.fillText(STORES[k],P,y);
    x.font=`500 30px ${F.m}`;x.textAlign='right';x.fillText(eur(tot),W-P,y);x.textAlign='left';
    y+=24;
    for(const it of g[k]){
      x.fillStyle=C.card;x.strokeStyle=C.line;x.lineWidth=2;x.beginPath();x.roundRect(P,y,W-2*P,RH-12,16);x.fill();x.stroke();
      x.strokeStyle=C.green;x.lineWidth=3;x.beginPath();x.roundRect(P+28,y+30,32,32,6);x.stroke();
      const pr=eur(it.p);x.fillStyle=C.ink;x.font=`500 32px ${F.m}`;x.textAlign='right';x.fillText(pr,W-P-28,y+58);x.textAlign='left';
      const tw=W-2*P-84-x.measureText(pr).width-56;
      x.font=`600 30px ${F.b}`;x.fillText(fit(inm(it.id),tw),P+84,y+42);
      x.fillStyle=C.mut;x.font=`400 22px ${F.b}`;x.fillText(fit(`${it.packs} × ${it.o[1]} · ${qtyTxt(it)}`,tw),P+84,y+74);
      y+=RH;
    }
  }
  if(sh.home.length){y+=64;x.fillStyle=C.green;x.font=`500 24px ${F.m}`;x.fillText(T.home,P,y);
    x.fillStyle=C.mut;x.font=`400 24px ${F.b}`;let ln='';const words=sh.home.map(inm).join(', ').split(' '),lines=[];
    for(const w of words){const t=ln?ln+' '+w:w;if(x.measureText(t).width>W-2*P&&ln){lines.push(ln);ln=w}else ln=t}lines.push(ln);
    lines.slice(0,2).forEach((l,i)=>x.fillText(i===1&&lines.length>2?fit(l+' …',W-2*P):l,P,y+40+i*34));}
  y=H-P;x.fillStyle=C.line;x.fillRect(P,y-56,W-2*P,2);
  x.fillStyle=C.ink;x.font=`700 30px ${F.t}`;x.fillText('Aristide B',P,y);x.fillStyle=C.or;x.fillText('.',P+x.measureText('Aristide B').width,y);
  x.fillStyle=C.mut;x.font=`500 22px ${F.m}`;x.textAlign='right';x.fillText(EN?'aristidebamenou.github.io/portfolio/en/repas':'aristidebamenou.github.io/portfolio/repas',W-P,y);x.textAlign='left';
  return cv;
}
