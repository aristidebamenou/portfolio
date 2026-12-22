/* Ma semaine de repas : l'état (réglages, semaine, liste), gardé dans ce navigateur seulement */
export const KEY='repas.v1';
export const DEF={step:0,view:'setup',adults:1,kids:0,fit:0,weight:70,goal:0,train:[],meals:{b:[1,1,1,1,1,1,1],l:[1,1,1,1,1,1,1],d:[1,1,1,1,1,1,1],s:[1,1,1,1,1,1,1]},diet:'all',allergy:[],stores:['leclerc','lidl'],jours:[1,1,1,1,1,1,1],plis:null,unlocked:0,cuis:[],dis:[],must:[],pantry:['olive','oil','spice','garlic','soy','mustard','honey'],budget:80,pmode:'value',gourmand:2,left:1,quick:1,quickd:0,ap:['plaques','four','micro','mixeur','grillepain'],canteen:0,nosugar:0,stock:{},info:null,plan:null,ovr:{},done:{},lmode:'aisle',open:{}};
/* réglages complets à partir d'une sauvegarde (même ancienne) ; S est rempli en place */
export function remplir(S,x){for(const k in S)delete S[k];Object.assign(S,structuredClone(DEF),x||{});
  /* anciens réglages « un seul magasin » : deviennent le choix des magasins */
  if(S.pmode.startsWith('store:')){S.stores=[S.pmode.slice(6)];S.pmode='value'}
  /* ancien réglage « j'ai un four » : devient un des appareils */
  if(S.oven===0)S.ap=S.ap.filter(a=>a!=='four');delete S.oven;
  return S}
export function charger(S){let x=null;try{x=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}return remplir(S,x)}
export function sauver(S){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
export function effacer(){try{localStorage.removeItem(KEY)}catch(e){}}
