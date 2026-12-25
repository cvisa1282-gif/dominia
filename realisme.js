"use strict";

/*
 DOMINIA RÉALISME — Moteur du Monde autonome (2026-12-25)
 À la demande de Samuel :
  1. Bug des onglets du haut corrigé : le rendu chaque seconde ne
     remet plus le défilement à gauche et n'arrache plus l'interface
     des mains du joueur (défilements, saisie, focus préservés).
  2. Un gros système indépendant, le Moteur du Monde, contrôle tout :
     chaque jour de jeu, il fait évoluer de façon coordonnée et
     réaliste la population, les IA, l'économie, les personnages,
     la famille, la diplomatie, les entreprises, l'espace et les
     pays — sans attendre Samuel. Visible dans « Pouls du monde ».
  3. Réalisme IA/boutique : téléchargements, abonnés, note et
     revenus varient chaque jour (tendance, week-end, saturation,
     bouche-à-oreille, pics et creux) ; une mise à jour peut
     améliorer, à peine changer, ou introduire des bugs.
  4. Interface encore plus dynamique : indicateur EN DIRECT,
     chiffres qui réagissent, transitions entre écrans seulement
     quand on change d'écran (jamais à chaque seconde).
 Noms globaux préfixés « rea » / « REA ».
*/

let reaCssDone=false;
let reaLastPage=null;
let reaLastCash=null;

function reaEnsure(){
 if(!g)return null;
 if(!g.rea||typeof g.rea!=="object"||Array.isArray(g.rea)){
  g.rea={journal:[],today:null,engineDays:0};
 }
 const R=g.rea;
 if(!Array.isArray(R.journal))R.journal=[];
 if(!Number.isFinite(R.engineDays))R.engineDays=0;
 return R;
}

function reaLog(text){
 const R=reaEnsure();
 R.journal.unshift({day:g.day||1,text});
 R.journal=R.journal.slice(0,90);
}

function reaNoise(scale){
 return (Math.random()+Math.random()+Math.random()-1.5)/1.5*scale;
}

function reaStochasticRound(x){
 const f=Math.floor(x);
 return f+(Math.random()<x-f?1:0);
}

/* ---------- 1. INTERFACE : NE JAMAIS ARRACHER L'ÉCRAN ---------- */

const REA_SCROLL_SELECTORS=[
 ".ui-tray",".pop-hud",".ui-cats","aside nav",".content","main"
];

function reaCaptureUiState(){
 const state={scroll:{},inputs:{},focused:null,windowY:0,page:page};
 try{state.windowY=window.scrollY||0;}catch(e){}
 for(const sel of REA_SCROLL_SELECTORS){
  let els=[];
  try{els=[...document.querySelectorAll(sel)];}catch(e){}
  els.forEach((el,i)=>{
   if(el&&(el.scrollLeft||el.scrollTop)){
    state.scroll[sel+"#"+i]={l:el.scrollLeft||0,t:el.scrollTop||0};
   }
  });
 }
 let fields=[];
 try{
  fields=[...document.querySelectorAll("input,select,textarea")];
 }catch(e){}
 for(const el of fields){
  if(!el.id)continue;
  const edited=el.defaultValue!==undefined&&
   String(el.value)!==String(el.defaultValue);
  if(edited)state.inputs[el.id]=el.value;
 }
 const focused=document.activeElement;
 if(focused&&focused.id&&
    ["INPUT","SELECT","TEXTAREA"].includes(focused.tagName)){
  state.focused={
   id:focused.id,value:focused.value,
   start:(typeof focused.selectionStart==="number")?
    focused.selectionStart:null,
   end:(typeof focused.selectionEnd==="number")?
    focused.selectionEnd:null
  };
  state.inputs[focused.id]=focused.value;
 }
 return state;
}

function reaRestoreUiState(state){
 if(!state)return;
 const samePage=state.page===page;
 for(const sel of REA_SCROLL_SELECTORS){
  let els=[];
  try{els=[...document.querySelectorAll(sel)];}catch(e){}
  els.forEach((el,i)=>{
   const saved=state.scroll[sel+"#"+i];
   if(!saved||!el)return;
   /* Au changement d'écran, le contenu repart en haut (voulu),
      mais les rangées d'onglets gardent leur position. */
   if(!samePage&&(sel===".content"||sel==="main"))return;
   try{el.scrollLeft=saved.l;el.scrollTop=saved.t;}catch(e){}
  });
 }
 if(samePage&&state.windowY){
  try{window.scrollTo(0,state.windowY);}catch(e){}
 }
 for(const [id,value] of Object.entries(state.inputs)){
  const el=document.getElementById(id);
  if(el&&String(el.value)!==String(value)){
   try{el.value=value;}catch(e){}
  }
 }
 if(state.focused){
  const el=document.getElementById(state.focused.id);
  if(el){
   try{
    if(document.activeElement!==el&&el.focus)el.focus();
    if(state.focused.start!==null&&el.setSelectionRange){
     el.setSelectionRange(state.focused.start,state.focused.end);
    }
   }catch(e){}
  }
 }
}

function reaInjectCss(){
 if(reaCssDone)return;
 reaCssDone=true;
 const style=document.createElement("style");
 style.id="reaCss";
 style.textContent=`
 .rea-live{display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;
  padding:3px 9px;border-radius:999px;font-size:10.5px;font-weight:800;
  letter-spacing:.4px;color:#7fe8c8;background:#0f2c24;
  border:1px solid #1f6b52}
 .rea-live i{width:7px;height:7px;border-radius:50%;background:#34deb0;
  animation:reaPulse 1.6s ease-in-out infinite}
 @keyframes reaPulse{0%,100%{opacity:1;transform:scale(1)}
  50%{opacity:.45;transform:scale(.75)}}
 .rea-money-up{animation:reaUp .7s ease}
 .rea-money-down{animation:reaDown .7s ease}
 @keyframes reaUp{0%{transform:scale(1)}35%{transform:scale(1.07);
  color:#5ff2c4}100%{transform:scale(1)}}
 @keyframes reaDown{0%{transform:scale(1)}35%{transform:scale(.96);
  color:#ff9aa6}100%{transform:scale(1)}}
 .rea-page-enter{animation:reaEnter .32s ease both}
 @keyframes reaEnter{from{opacity:0;transform:translateY(8px)}
  to{opacity:1;transform:none}}
 .card{transition:border-color .25s ease,transform .25s ease}
 .ui-tray{scroll-behavior:smooth}
 .ui-tray button,.ui-cats button{transition:background .2s ease,
  color .2s ease,transform .12s ease}
 .ui-tray button:active,.ui-cats button:active{transform:scale(.96)}
 button:active{transform:scale(.985)}
 .rea-pulse-card{border-color:#2b6b5c!important;
  background:linear-gradient(160deg,#10263d,#0d1d30)}
 .rea-feed .item{animation:reaEnter .3s ease both}
 @media(prefers-reduced-motion:reduce){
  .rea-live i,.rea-money-up,.rea-money-down,.rea-page-enter,
  .rea-feed .item{animation:none!important}
  .ui-tray{scroll-behavior:auto}
 }
 `;
 document.head.appendChild(style);
}

function reaEnhanceDynamic(){
 if(!g)return;
 reaInjectCss();
 const hud=document.querySelector("header .pop-hud");
 if(hud&&!hud.querySelector(".rea-live")){
  const live=document.createElement("span");
  live.className="rea-live";
  live.title="Le Moteur du Monde fait vivre le jeu tout seul, jour après jour";
  live.innerHTML="<i></i>"+(speed?"EN DIRECT":"PAUSE");
  hud.prepend(live);
 }
 const moneyEl=document.querySelector("header strong");
 if(moneyEl&&reaLastCash!==null&&g.cash!==reaLastCash){
  moneyEl.classList.remove("rea-money-up","rea-money-down");
  /* Relance propre de l'animation. */
  void moneyEl.offsetWidth;
  moneyEl.classList.add(
   g.cash>reaLastCash?"rea-money-up":"rea-money-down");
 }
 reaLastCash=g.cash;
 if(reaLastPage!==null&&reaLastPage!==page){
  const content=document.querySelector(".content");
  if(content)content.classList.add("rea-page-enter");
 }
 reaLastPage=page;
}

/* ---------- 2. IA / BOUTIQUE : RÉALISME QUOTIDIEN ---------- */

function reaAiEnsureFields(ai){
 if(!Number.isFinite(ai.trend))ai.trend=0;
 if(!Number.isFinite(ai.bug))ai.bug=0;
 if(!Number.isFinite(ai.lastDownloads))ai.lastDownloads=0;
 if(!Number.isFinite(ai.lastSubsDelta))ai.lastSubsDelta=0;
 if(!Number.isFinite(ai.lastDayRevenue))ai.lastDayRevenue=0;
}

techSimulateAiDaily=function(){
 const T=techEnsure();
 let revenue=0;
 let costs=0;
 const telecom=(g.life&&g.life.space)?g.life.space.telecom:0;
 const satelliteBoost=1+telecom*0.05;
 const dow=((g.day||1)%7+7)%7;
 const weekendFactor=(dow===5||dow===6)?1.28:(dow===0?0.86:1);

 for(const ai of T.ais){
  reaAiEnsureFields(ai);
  if(ai.published){
   /* Tendance propre à chaque IA : elle monte, redescend,
      s'essouffle — jamais figée, jamais purement linéaire. */
   ai.trend=clamp(
    ai.trend*0.96+reaNoise(0.13)+(ai.quality-55)/5000-ai.bug*0.012,
    -0.65,0.95);
   const marketCap=180000+ai.quality*4500;
   const saturation=clamp(1-ai.downloads/marketCap,0.04,1);
   const priceFactor=Math.pow(2000/Math.max(100,ai.price),0.85);
   const bugFactor=clamp(1-ai.bug*0.14,0.35,1);
   const appeal=(ai.quality/50)*priceFactor*
    (0.6+g.reputation/100)*satelliteBoost*
    (1+ai.trend)*weekendFactor*saturation*bugFactor;
   const base=ai.quality*2+ai.subscribers*0.02+ai.downloads*0.008;
   let noise=Math.exp(reaNoise(0.85));
   let viral=false,flop=false;
   const roll=Math.random();
   if(roll<0.008){noise*=random(4,10);viral=true;}
   else if(roll<0.04){noise*=0.25;flop=true;}
   const newDownloads=Math.max(0,Math.round(base*appeal*noise));
   ai.downloads+=newDownloads;
   ai.lastDownloads=newDownloads;

   const conversion=clamp(
    0.035+ai.quality/900+(ai.rating-3.5)*0.018-
    Math.max(0,(ai.price-3000)/120000)-ai.bug*0.012,
    0.008,0.16);
   const newSubs=reaStochasticRound(
    newDownloads*conversion*(0.75+Math.random()*0.5));
   const pricePressure=Math.max(0,(ai.price-2500)/90000);
   const qualityPressure=Math.max(0,(55-ai.quality)/9000);
   const ratingPressure=Math.max(0,(3.6-ai.rating)/220);
   const churnRate=0.0016+pricePressure+qualityPressure+
    ratingPressure+ai.bug*0.011;
   const lost=Math.min(ai.subscribers,reaStochasticRound(
    ai.subscribers*churnRate*Math.exp(reaNoise(0.5))));
   ai.subscribers=Math.max(0,ai.subscribers+newSubs-lost);
   ai.lastSubsDelta=newSubs-lost;

   const targetRating=clamp(
    2.1+ai.quality/31-Math.max(0,(ai.price-2500)/3800)-
    ai.bug*0.45,1,5);
   const oldRating=ai.rating;
   ai.rating=Math.round(clamp(
    ai.rating+(targetRating-ai.rating)*0.09+reaNoise(0.05),
    1,5)*100)/100;

   const dayRevenue=Math.round(
    ai.subscribers*ai.price/30*(0.9+Math.random()*0.18));
   const dayCosts=Math.round(
    (2000+ai.subscribers*15+ai.downloads*0.02)*
    (0.92+Math.random()*0.16));
   revenue+=dayRevenue;
   costs+=dayCosts;
   ai.totalRevenue+=dayRevenue;
   ai.lastDayRevenue=dayRevenue;

   if(ai.bug>0&&Math.random()<0.35){
    ai.bug--;
    if(ai.bug===0){
     reaLog("🩹 Les bugs de "+ai.name+" sont enfin corrigés : "+
      "les avis remontent doucement.");
    }
   }
   if(viral){
    reaLog("🔥 "+ai.name+" devient virale sur la boutique : +"+
     newDownloads.toLocaleString("fr-FR")+
     " téléchargements aujourd'hui !");
    techLog("🔥 "+ai.name+" virale : +"+
     newDownloads.toLocaleString("fr-FR")+" téléchargements.");
   }else if(flop&&newDownloads>=0){
    reaLog("📉 Journée creuse pour "+ai.name+
     " : seulement "+newDownloads.toLocaleString("fr-FR")+
     " téléchargement(s). Le marché respire.");
   }else if(lost>Math.max(20,ai.subscribers*0.03)){
    reaLog("👋 Vague de désabonnements sur "+ai.name+" : -"+
     lost.toLocaleString("fr-FR")+" abonnés. "+
     (ai.bug>0?"Les bugs agacent les utilisateurs.":
      ai.price>4000?"Le prix commence à peser.":
      "La concurrence attire tes utilisateurs."));
   }else if(oldRating-ai.rating>=0.18){
    reaLog("⭐ La note de "+ai.name+" glisse à "+ai.rating+
     "/5 : les avis du jour sont sévères.");
   }
  }
  if(ai.internal){
   const swing=0.7+Math.random()*0.6;
   if(ai.specialty==="business"){
    revenue+=Math.round(ai.quality*300*swing);
   }else if(ai.specialty==="assistant"){
    g.stress=clamp(g.stress-ai.quality/500*swing);
   }else if(ai.specialty==="image"){
    g.reputation=clamp(g.reputation+ai.quality/2000*swing);
   }else if(ai.specialty==="voix"){
    g.happiness=clamp(g.happiness+ai.quality/2000*swing);
   }else if(ai.specialty==="code"){
    if(g.world&&g.world.research&&Math.random()<ai.quality/300){
     g.world.research.points=(g.world.research.points||0)+1;
    }
   }
   costs+=Math.round((1000+ai.quality*20)*swing);
  }
 }

 if(revenue||costs){
  g.cash+=revenue-costs;
  T.totalAiRevenue+=revenue;
  T.totalAiCosts+=costs;
 }
 T.lastAiRevenue=revenue;
 T.lastAiCosts=costs;

 if(T.ais.some(a=>a.published)&&Math.random()<0.012){
  const published=T.ais.filter(a=>a.published);
  const ai=published[random(0,published.length-1)];
  reaAiEnsureFields(ai);
  const roll=Math.random();
  if(roll<0.4){
   ai.trend=clamp(ai.trend-0.25,-0.65,0.95);
   techLog("⚔️ Un concurrent sort une IA rivale : "+ai.name+
    " perd de la visibilité sur la boutique.");
   reaLog("⚔️ Une IA rivale fait de l'ombre à "+ai.name+".");
  }else if(roll<0.7){
   ai.bug=Math.min(4,ai.bug+1);
   ai.rating=Math.max(1,Math.round((ai.rating-0.25)*100)/100);
   techLog("🐛 Bug signalé sur "+ai.name+" : la note baisse. "+
    "Une mise à jour corrective réglerait ça.");
   reaLog("🐛 Bug signalé sur "+ai.name+" : note en baisse.");
  }else{
   ai.trend=clamp(ai.trend+0.3,-0.65,0.95);
   const gain=random(200,1500);
   ai.downloads+=gain;
   techLog("🌟 "+ai.name+" est mise en avant sur la boutique : +"+
    gain.toLocaleString("fr-FR")+" téléchargements !");
   reaLog("🌟 "+ai.name+" mise en avant sur la boutique.");
  }
 }
};

/* Mise à jour incertaine : améliorer n'est jamais garanti. */
techUpdateAi=function(id){
 const ai=techAiById(id);
 if(!ai)return;
 reaAiEnsureFields(ai);
 const fixing=ai.bug>0;
 const cost=techUpdateCost(ai);
 if(g.cash<cost)return notify("La mise à jour coûte "+money(cost)+".",true);
 g.cash-=cost;
 ai.level++;
 const roll=Math.random();
 let message;
 if(fixing&&roll<0.8){
  ai.bug=0;
  ai.quality=clamp(ai.quality+random(2,6),0,100);
  ai.rating=Math.min(5,Math.round((ai.rating+0.35)*100)/100);
  ai.trend=clamp(ai.trend+0.15,-0.65,0.95);
  message="🩹 Correctif réussi : les bugs de "+ai.name+
   " sont réparés, la note remonte à "+ai.rating+"/5.";
 }else if(roll<0.1){
  const gain=random(12,18);
  ai.quality=clamp(ai.quality+gain,0,100);
  ai.rating=Math.min(5,Math.round((ai.rating+0.45)*100)/100);
  ai.trend=clamp(ai.trend+0.35,-0.65,0.95);
  if(ai.published)ai.downloads+=Math.round(ai.quality*random(6,12));
  message="🚀 Mise à jour exceptionnelle : "+ai.name+
   " fait un bond de qualité (+"+gain+"), les utilisateurs adorent !";
 }else if(roll<0.55){
  const gain=random(5,11);
  ai.quality=clamp(ai.quality+gain,0,100);
  ai.rating=Math.min(5,Math.round((ai.rating+0.2)*100)/100);
  ai.trend=clamp(ai.trend+0.12,-0.65,0.95);
  if(ai.published)ai.downloads+=Math.round(ai.quality*random(3,7));
  message="⬆️ "+ai.name+" passe au niveau "+ai.level+
   " : qualité "+ai.quality+"/100, utilisateurs satisfaits.";
 }else if(roll<0.8){
  const gain=random(0,3);
  ai.quality=clamp(ai.quality+gain,0,100);
  ai.rating=Math.round(clamp(ai.rating+reaNoise(0.06),1,5)*100)/100;
  message="😐 Mise à jour tiède pour "+ai.name+" (niveau "+ai.level+
   ") : à peine mieux qu'avant, les utilisateurs ne voient "+
   "presque aucune différence.";
 }else{
  const loss=random(2,7);
  ai.quality=clamp(ai.quality-loss,0,100);
  ai.bug=Math.min(4,ai.bug+random(1,2));
  ai.rating=Math.max(1,Math.round((ai.rating-0.4)*100)/100);
  ai.trend=clamp(ai.trend-0.3,-0.65,0.95);
  message="🐛 Mise à jour ratée : "+ai.name+" niveau "+ai.level+
   " introduit des bugs, la note chute à "+ai.rating+
   "/5 et des abonnés risquent de partir. "+
   "Un correctif peut réparer ça.";
 }
 techLog(message);
 reaLog(message);
 finish(message);
};

/* ---------- 3. MOTEUR DU MONDE : TOUT VIT, CHAQUE JOUR ---------- */

function reaSanitize(){
 const finite=(v,fallback)=>Number.isFinite(v)?v:fallback;
 if(!Number.isFinite(g.cash)){
  g.cash=0;
  reaLog("🛠️ Le Moteur du Monde a réparé une trésorerie illisible.");
 }
 g.reputation=clamp(finite(g.reputation,35));
 g.health=clamp(finite(g.health,80));
 g.happiness=clamp(finite(g.happiness,60));
 g.stress=clamp(finite(g.stress,20));
 g.market=clamp(finite(g.market,1),0.5,1.8);
 g.competition=clamp(finite(g.competition,1),0.6,2);
 for(const p of g.products||[]){
  p.price=Math.max(1,finite(p.price,1000));
  p.stock=Math.max(0,finite(p.stock,0));
  p.quality=clamp(finite(p.quality,50));
 }
 if(g.population&&!Number.isFinite(g.population.count)){
  g.population.count=45;
 }
}

function reaDailyEngine(){
 if(!g)return;
 const R=reaEnsure();
 R.engineDays++;
 reaSanitize();

 /* Économie : le marché respire chaque jour. */
 const marketBefore=g.market;
 g.market=clamp(
  g.market+(1-g.market)*0.012+reaNoise(0.022),0.5,1.8);
 g.competition=clamp(
  g.competition+(1-g.competition)*0.01+reaNoise(0.016),0.6,2);
 if(Math.abs(g.market-marketBefore)>0.045){
  reaLog(g.market>marketBefore?
   "📈 Le marché s'anime aujourd'hui : la demande grimpe.":
   "📉 Le marché se refroidit aujourd'hui : les clients hésitent.");
 }
 g.stress=clamp(g.stress+reaNoise(0.25)+(g.cash<0?0.25:-0.05));
 g.happiness=clamp(g.happiness+reaNoise(0.18));
 g.health=clamp(g.health+(g.stress>78?-0.12:0.03)+reaNoise(0.06));

 /* Personnages : humeurs et relations vivent au quotidien. */
 const L=g.life;
 if(L&&Array.isArray(L.people)){
  for(const p of L.people){
   p.mood=clamp(p.mood+reaNoise(2.2)+
    (p.relation>40?0.15:p.relation<-40?-0.15:0));
   p.relation=clamp(p.relation+reaNoise(0.35)+
    (p.relation>0?-0.03:p.relation<0?0.03:0),-100,100);
   const r=Math.random();
   if(p.relation>=60&&p.traits.includes("loyal")&&r<0.007){
    const gain=Math.round(25000+p.influence*900);
    g.cash+=gain;
    reaLog("🌟 "+p.name+" te glisse une opportunité : +"+
     money(gain)+".");
   }else if(p.relation<=-50&&p.traits.includes("ambitieux")&&r<0.007){
    g.competition=clamp(g.competition+0.03,0.6,2);
    g.reputation=clamp(g.reputation-0.7);
    reaLog("🗡️ "+p.name+" manœuvre contre toi en coulisses.");
   }
  }
 }

 /* Famille : la vie de la maison avance sans attendre. */
 if(L&&L.family){
  const f=L.family;
  if(f.partner){
   f.partner.mood=clamp(f.partner.mood+reaNoise(1.8));
   f.partner.relation=clamp(
    f.partner.relation+reaNoise(0.3)+
    (f.partner.mood>60?0.08:f.partner.mood<35?-0.12:0),-100,100);
   if(Math.random()<0.01){
    reaLog(f.partner.mood>=55?
     "💛 Belle journée en famille avec "+f.partner.name+".":
     "🌧️ "+f.partner.name+" semble préoccupé(e) ces jours-ci.");
   }
  }
  for(const c of f.children||[]){
   if(Math.random()<0.006){
    reaLog("🎒 "+c.name+" progresse à l'école, "+
     "la famille est fière.");
    g.happiness=clamp(g.happiness+0.4);
   }
  }
 }

 /* Diplomatie : les relations dérivent et réagissent chaque jour. */
 if(L&&L.diplomacy){
  for(const [code,d] of Object.entries(L.diplomacy)){
   const m=(typeof getMarket==="function")?getMarket(code):null;
   d.relation=clamp(
    d.relation+reaNoise(0.22)+
    (d.alliance?0.05:0)+(d.trade?0.03:0)-(d.embargo?0.09:0),
    -100,100);
   if(m){
    m.confidence=clamp(m.confidence+reaNoise(0.35)+
     (d.relation>40?0.06:d.relation<-40?-0.08:0));
    m.stability=clamp(m.stability+reaNoise(0.25)+
     (d.alliance?0.05:0));
    if(d.embargo)m.demand=clamp(m.demand-0.25,35,200);
    if(d.relation<=-75&&Math.random()<0.01){
     reaLog("⚠️ Tension diplomatique avec "+countryName(code)+
      " : ses autorités se méfient de toi.");
    }else if(d.relation>=75&&Math.random()<0.008){
     reaLog("🤝 "+countryName(code)+
      " salue publiquement ton partenariat.");
     g.reputation=clamp(g.reputation+0.5);
    }
   }
  }
 }

 /* Citoyens nommés : satisfaction et revenus au quotidien. */
 if(L&&Array.isArray(L.citizens)){
  const c=cityStats();
  const services=c.school*6+c.hospital*8+c.park*4+c.university*5;
  const tax=g.nation.founded?g.nation.tax:12;
  for(const cit of L.citizens){
   const target=clamp(48+services*0.55-(tax-14)*0.9+
    (c.happiness-55)*0.25);
   cit.satisfaction=clamp(
    cit.satisfaction+(target-cit.satisfaction)*0.03+reaNoise(0.7));
   if(Math.random()<0.01){
    cit.income=Math.max(15000,Math.round(
     cit.income*(1+reaNoise(0.05))));
   }
   if(Math.random()<0.003&&typeof lifePick==="function"&&
      typeof LIFE_JOBS!=="undefined"){
    cit.job=lifePick(LIFE_JOBS);
   }
  }
  if(typeof lifeUpdateSatisfaction==="function"){
   lifeUpdateSatisfaction();
  }
  if(g.nation.founded&&g.nation.president){
   g.nation.popularity=clamp(
    g.nation.popularity+((L.satisfaction||55)-55)*0.004+
    reaNoise(0.08));
  }
 }

 /* Entreprises concurrentes : elles bougent chaque jour. */
 if(g.world&&Array.isArray(g.world.rivals)){
  for(const r of g.world.rivals){
   if(r.bankrupt)continue;
   r.price=clamp(r.price+reaNoise(0.9)+
    (r.strategy===2?-0.12:r.strategy===0?0.08:0),65,170);
   r.reputation=clamp(r.reputation+reaNoise(0.22));
   if(Math.random()<0.01&&L&&Array.isArray(L.rivalJournal)){
    const notes=[
     r.name+" ajuste ses prix (indice "+Math.round(r.price)+
      " %) pour réagir au marché.",
     r.name+" lance une petite campagne de publicité locale.",
     r.name+" recrute discrètement dans ton secteur.",
     r.name+" teste un nouveau produit auprès de ses clients."
    ];
    const note=notes[random(0,notes.length-1)];
    L.rivalJournal.unshift({week:g.week,text:note});
    L.rivalJournal=L.rivalJournal.slice(0,60);
    reaLog("⚔️ "+note);
   }
  }
 }

 /* Pays du monde : demande et confiance respirent. */
 if(g.world&&Array.isArray(g.world.markets)){
  for(const m of g.world.markets){
   m.demand=clamp(m.demand+reaNoise(0.9),35,200);
   m.competition=clamp(m.competition+reaNoise(0.6),40,200);
   m.stability=clamp(m.stability+reaNoise(0.3),15,100);
   m.confidence=clamp(m.confidence+reaNoise(0.3));
  }
  if(Number.isFinite(g.world.visitorCount)){
   g.world.visitorCount=Math.max(0,Math.round(
    g.world.visitorCount*(1+reaNoise(0.02))+
    (g.reputation-40)*0.6));
  }
 }

 /* Espace : prestige vivant, incidents rares mais réels. */
 if(L&&L.space){
  const s=L.space;
  if(s.prestige>0){
   g.reputation=clamp(g.reputation+Math.min(0.05,s.prestige/4000));
  }
  const sats=(s.telecom||0)+(s.weather||0);
  if(sats>0&&Math.random()<0.004){
   const repair=random(80000,350000);
   g.cash-=repair;
   reaLog("🛰️ Incident technique sur un satellite : réparation "+
    money(repair)+", service rétabli.");
  }else if(sats>0&&Math.random()<0.008){
   reaLog("🛰️ Tes satellites envoient de belles données : "+
    "le prestige spatial grandit.");
   s.prestige+=1;
  }
 }

 /* Photo du jour pour le Pouls du monde. */
 const T=g.tech;
 const downloadsToday=T?T.ais.reduce(
  (sum,a)=>sum+(a.lastDownloads||0),0):0;
 const subsDelta=T?T.ais.reduce(
  (sum,a)=>sum+(a.lastSubsDelta||0),0):0;
 const P=g.population;
 R.today={
  day:g.day||1,
  downloads:downloadsToday,
  subsDelta,
  popFlow:P?((P.lastArrivals||0)-(P.lastDepartures||0)):0,
  population:P?P.count:null,
  market:Math.round(g.market*100),
  satisfaction:L?Math.round(L.satisfaction||0):null
 };
}

/* ---------- 4. POULS DU MONDE : LE MOTEUR VISIBLE ---------- */

function reaPulseCard(){
 const R=reaEnsure();
 const t=R.today;
 const mood=g.market>=1.12?"📈 Marché en forme":
  g.market<=0.88?"📉 Marché prudent":"➖ Marché stable";
 return `
 <div class="card rea-pulse-card" style="margin-top:15px">
  <h3>🌍 Pouls du monde — le système vit tout seul</h3>
  <p class="muted">Un moteur indépendant fait évoluer chaque jour
  ta population, tes IA, l'économie, tes personnages, la diplomatie,
  les entreprises et l'espace. Tu gouvernes, le monde vit —
  les données ne dépendent pas de toi.</p>
  <div class="grid">
   ${block("Ambiance du marché",mood,"Indice "+Math.round(g.market*100),"blue")}
   ${t?block("Téléchargements IA (hier)",
     t.downloads.toLocaleString("fr-FR"),
     (t.subsDelta>=0?"+":"")+t.subsDelta+" abonné(s) net","green"):""}
   ${t&&t.population!==null?block("Population",
     t.population.toLocaleString("fr-FR"),
     "Solde migratoire : "+(t.popFlow>=0?"+":"")+t.popFlow,"gold"):""}
   ${t&&t.satisfaction!==null?block("Satisfaction",
     t.satisfaction+" %","Citoyens de ta ville","green"):""}
  </div>
  <div class="rea-feed">
  ${R.journal.slice(0,8).map(x=>`
   <div class="item"><small class="blue">JOUR ${x.day}</small>
   <div>${esc(x.text)}</div></div>`).join("")||
   "<p class='muted'>Le Moteur du Monde démarre : laisse passer "+
   "quelques jours et regarde le monde bouger tout seul.</p>"}
  </div>
 </div>`;
}

/* ---------- INTÉGRATION AU MOTEUR ---------- */

const reaPrevRender=render;
const reaPrevDashboard=dashboard;
const reaPrevSettings=settingsView;
const reaPrevValidSave=validSave;
const reaPrevSave=save;
const reaPrevNewGame=newGame;
const reaPrevTechSimulateDay=techSimulateDay;

techSimulateDay=function(){
 reaPrevTechSimulateDay();
 reaDailyEngine();
};

/* Le tick rend toujours, même pendant une saisie :
   la préservation d'interface protège Samuel. */
dominiaTick=function(){
 const now=Date.now();
 if(!g){techLastTickReal=now;return;}
 if(!speed){techLastTickReal=now;return;}
 const elapsed=now-techLastTickReal;
 let due=Math.floor(elapsed/TECH_DAY_MS)*speed;
 if(due<=0)return;
 techLastTickReal=now;
 if(due>60)due=60;
 for(let i=0;i<due;i++)techSimulateDay();
 save();
 render();
};

render=function(){
 const state=reaCaptureUiState();
 reaPrevRender();
 reaRestoreUiState(state);
 reaEnhanceDynamic();
};

dashboard=function(){
 reaEnsure();
 return reaPulseCard()+reaPrevDashboard();
};

settingsView=function(){
 return reaPrevSettings()+`
 <div class="card" style="margin-top:15px">
  <h3>🌍 Moteur du Monde autonome</h3>
  <p>Un système indépendant contrôle l'évolution quotidienne du jeu :
  population et ville, intelligences artificielles et boutique,
  économie, personnages, famille, diplomatie, entreprises
  concurrentes, pays et espace. Tout se met à jour chaque jour,
  automatiquement, sans dépendre de tes clics. Tes décisions
  influencent le monde, mais le monde vit tout seul — regarde le
  <b>Pouls du monde</b> sur l'accueil pour voir ce qu'il a fait.</p>
  <p class="muted">Les mises à jour d'IA sont incertaines, comme dans
  la vraie vie : parfois excellentes, parfois tièdes, parfois elles
  introduisent des bugs qu'un correctif peut réparer.</p>
 </div>`;
};

save=function(){
 if(g)reaEnsure();
 return reaPrevSave();
};

validSave=function(data){
 try{
  if(data&&typeof data==="object"&&
     (Object.prototype.hasOwnProperty.call(data,"__proto__")||
      Object.prototype.hasOwnProperty.call(data,"constructor")||
      Object.prototype.hasOwnProperty.call(data,"prototype"))){
   return false;
  }
  if(!reaPrevValidSave(data))return false;
  if(data.rea!==undefined&&data.rea!==null){
   const R=data.rea;
   if(!R||typeof R!=="object"||Array.isArray(R))return false;
   if(!Array.isArray(R.journal)||R.journal.length>300)return false;
   if(!R.journal.every(x=>x&&Number.isFinite(x.day)&&
      typeof x.text==="string"))return false;
   if(R.today!==null&&R.today!==undefined&&
      (typeof R.today!=="object"||Array.isArray(R.today)))return false;
  }
  return true;
 }catch(e){
  return false;
 }
};

newGame=function(){
 reaPrevNewGame();
 if(g){
  reaEnsure();
  reaLog("🌍 Le Moteur du Monde s'éveille : ta ville, tes "+
   "concurrents et les pays commencent à vivre tout seuls.");
  save();
  render();
 }
};

/* ---------- 5. CRÉATIONS GUIDÉES UNE À UNE ---------- */
/* Une seule question à la fois : nom, valider, question suivante.
   L'assistant vit hors de #app : les ticks quotidiens ne peuvent
   ni l'arracher ni perdre les réponses déjà saisies. */

let reaWizard=null;

const REA_WIZARD_CSS=`
 .rea-wiz-back{position:fixed;inset:0;z-index:90;background:#040a14cc;
  display:flex;align-items:flex-end;justify-content:center;
  backdrop-filter:blur(4px)}
 .rea-wiz{width:min(560px,100%);max-height:92dvh;overflow-y:auto;
  background:linear-gradient(170deg,#13263f,#0b1829);
  border:1px solid #2b4666;border-bottom:none;
  border-radius:22px 22px 0 0;padding:20px 18px
  calc(20px + env(safe-area-inset-bottom));
  box-shadow:0 -18px 50px #000a;animation:reaEnter .3s ease both}
 @media(min-width:700px){.rea-wiz-back{align-items:center}
  .rea-wiz{border-radius:22px;border-bottom:1px solid #2b4666}}
 .rea-wiz h2{margin:4px 0 6px;font-size:21px}
 .rea-wiz .rea-step{color:var(--muted);font-size:12px;
  letter-spacing:.6px;text-transform:uppercase}
 .rea-wiz-bar{height:7px;border-radius:99px;background:#1a2c46;
  overflow:hidden;margin:10px 0 16px}
 .rea-wiz-bar i{display:block;height:100%;border-radius:99px;
  background:linear-gradient(90deg,#34deb0,#ffce70);
  transition:width .35s ease}
 .rea-wiz input{width:100%;font-size:17px;padding:13px;
  border-radius:13px}
 .rea-wiz-choices{display:grid;gap:9px;margin:8px 0}
 .rea-wiz-choices button{text-align:left;padding:13px 14px;
  border-radius:14px;background:#14243e;color:var(--text);
  border:1px solid #2a4262;font-size:14.5px;line-height:1.35}
 .rea-wiz-choices button.rea-picked{
  background:linear-gradient(180deg,#17463f,#12332f);
  border-color:#34deb0;color:#d9fff2}
 .rea-wiz-nav{display:flex;gap:9px;margin-top:16px}
 .rea-wiz-nav button{flex:1;min-height:48px;font-size:15px}
 .rea-wiz-error{color:#ff9aa6;min-height:20px;margin-top:8px}
 .rea-wiz-recap{background:#0e1e33;border:1px solid #29435f;
  border-radius:14px;padding:13px 15px;line-height:1.65}
 .rea-wizard-entry{border-color:#2b6b5c!important}
 @media(prefers-reduced-motion:reduce){
  .rea-wiz{animation:none}.rea-wiz-bar i{transition:none}}
`;

function reaWizardSteps(kind){
 if(kind==="ai"){
  return [
   {key:"name",title:"Comment s'appelle ton intelligence artificielle ?",
    type:"text",placeholder:"Ex : ActeurAI, SamGPT, Nova...",
    validate:v=>v.trim().length>=2?null:"Donne un nom d'au moins 2 lettres."},
   {key:"specialty",title:"Quelle sera sa spécialité, sa tâche ?",
    type:"choice",
    choices:Object.entries(TECH_SPECIALTIES).map(([k,v])=>
     [k,v.icon+" "+v.name+" — "+v.desc])},
   {key:"mode",title:"Que veux-tu en faire ?",
    type:"choice",choices:[
     ["publish","🏪 La publier sur la boutique : téléchargements et abonnements mensuels"],
     ["internal","🏢 La mettre au travail pour mes entreprises"],
     ["both","🚀 Les deux : boutique + travail interne"],
     ["later","📦 La créer seulement, je déciderai après"]]},
   {key:"price",title:"Prix de l'abonnement mensuel (en FCFA) ?",
    type:"number",placeholder:"2000",
    when:d=>d.mode==="publish"||d.mode==="both",
    validate:v=>{
     const n=Math.round(Number(v));
     return (Number.isFinite(n)&&n>=100&&n<=100000)?null:
      "Prix entre 100 F et 100 000 F par mois.";
    }},
   {key:"recap",title:"Récapitulatif",type:"recap",
    recap:d=>{
     const cost=techCreateCost()+
      ((d.mode==="publish"||d.mode==="both")?TECH_PUBLISH_FEE:0);
     return "🤖 <b>"+esc(d.name)+"</b><br>"+
      TECH_SPECIALTIES[d.specialty].icon+" "+
      TECH_SPECIALTIES[d.specialty].name+"<br>"+
      (d.mode==="publish"||d.mode==="both"?
       "🏪 Publiée sur la boutique · abonnement "+
       money(Math.round(Number(d.price)))+"/mois<br>":"")+
      (d.mode==="internal"||d.mode==="both"?
       "🏢 Au travail pour tes entreprises<br>":"")+
      "💰 Coût total : <b>"+money(cost)+"</b>"+
      "<br>Trésorerie après : "+money(g.cash-cost);
    }}
  ];
 }
 if(kind==="product"){
  return [
   {key:"name",title:"Comment s'appelle ton produit ?",
    type:"text",placeholder:"Ex : Nova X1",
    validate:v=>v.trim().length>=2?null:"Donne un nom d'au moins 2 lettres."},
   {key:"sector",title:"Dans quel secteur ?",
    type:"choice",
    choices:Object.entries(sectors).map(([k,v])=>
     [k,v.icon+" "+v.name])},
   {key:"quality",title:"Qualité du produit, de 10 à 100 ?",
    type:"number",placeholder:"50",
    validate:v=>{
     const n=Number(v);
     return (Number.isInteger(n)&&n>=10&&n<=100)?null:
      "Qualité entre 10 et 100.";
    }},
   {key:"price",title:"Prix de vente, en FCFA ?",
    type:"number",placeholder:"9000",
    validate:v=>{
     const n=Number(v);
     return (Number.isSafeInteger(n)&&n>=1&&n<=100000000)?null:
      "Prix de vente invalide.";
    }},
   {key:"recap",title:"Récapitulatif",type:"recap",
    recap:d=>{
     const q=Number(d.quality),cost=unitCost(d.sector,q);
     return "📦 <b>"+esc(d.name)+"</b><br>"+
      sectors[d.sector].icon+" "+sectors[d.sector].name+
      " · Qualité "+q+"/100<br>"+
      "Coût unitaire : "+money(cost)+
      " · Prix : "+money(Number(d.price))+
      " · Marge : "+money(Number(d.price)-cost)+"<br>"+
      "💰 Développement : <b>"+money(q*500)+"</b>";
    }}
  ];
 }
 if(kind==="ville"){
  const packs={
   quartier:["home","home","shop","solar"],
   services:["school","hospital","park","solar"],
   business:["office","factory","home","solar"],
   libre:[]
  };
  const packCost=ids=>ids.reduce((s,id)=>s+buildings[id].cost,0);
  return [
   {key:"name",title:"Comment s'appelle ta ville ?",
    type:"text",placeholder:g.city.name,
    validate:v=>v.trim().length>=2?null:"Donne un nom d'au moins 2 lettres."},
   {key:"pack",title:"Par quoi veux-tu commencer ?",
    type:"choice",choices:[
     ["quartier","🏘️ Un premier quartier : 2 résidences, un centre commercial, du solaire — "+money(packCost(packs.quartier))],
     ["services","🏫 Les services d'abord : école, hôpital, parc, solaire — "+money(packCost(packs.services))],
     ["business","🏢 Le business d'abord : bureaux, usine, résidences, solaire — "+money(packCost(packs.business))],
     ["libre","✋ Juste le nom pour l'instant, je construirai moi-même"]]},
   {key:"recap",title:"Récapitulatif",type:"recap",
    recap:d=>{
     const ids=packs[d.pack]||[];
     const cost=packCost(ids);
     return "🏙️ <b>"+esc(d.name)+"</b><br>"+
      (ids.length?
       "Constructions : "+ids.map(id=>
        buildings[id].icon+" "+buildings[id].name).join(", ")+"<br>"+
       "💰 Coût total : <b>"+money(cost)+"</b><br>"+
       "Trésorerie après : "+money(g.cash-cost)+
       "<br>Les habitants arriveront ensuite d'eux-mêmes, "+
       "selon l'attractivité de ta ville.":
       "Ta ville portera ce nom. Tu construiras ensuite "+
       "bâtiment par bâtiment, et les habitants arriveront "+
       "d'eux-mêmes.");
    }}
  ];
 }
 if(kind==="nation"){
  return [
   {key:"name",title:"Comment s'appelle ton pays ?",
    type:"text",placeholder:"République de Novaria",
    validate:v=>v.trim().length>=2?null:"Donne un nom d'au moins 2 lettres."},
   {key:"recap",title:"Récapitulatif",type:"recap",
    recap:d=>{
     const c=cityStats();
     const missing=[];
     if(c.pop<1000)missing.push("1 000 habitants (actuellement "+
      c.pop.toLocaleString("fr-FR")+")");
     if(!c.school)missing.push("une école");
     if(!c.hospital)missing.push("un hôpital");
     if(c.power<0)missing.push("une alimentation énergétique suffisante");
     if(g.cash<10000000)missing.push("10 millions FCFA disponibles");
     return "🏳️ <b>"+esc(d.name)+"</b><br>Capitale : "+
      esc(g.city.name)+"<br>"+
      (missing.length?
       "⚠️ Il manque encore : "+missing.join(", ")+
       ".<br>Développe ta ville puis reviens fonder ta nation.":
       "✅ Toutes les conditions sont réunies.<br>"+
       "💰 10 000 000 F seront transférés au budget public.");
    }}
  ];
 }
 return [];
}

function reaWizardVisibleSteps(){
 return reaWizardSteps(reaWizard.kind).filter(
  s=>!s.when||s.when(reaWizard.data));
}

function reaWizardStart(kind){
 if(!g)return;
 reaInjectCss();
 if(!document.getElementById("reaWizardCss")){
  const style=document.createElement("style");
  style.id="reaWizardCss";
  style.textContent=REA_WIZARD_CSS;
  document.head.appendChild(style);
 }
 reaWizard={kind,step:0,data:{}};
 reaWizardRender();
}

function reaWizardClose(){
 reaWizard=null;
 const el=document.getElementById("reaWizardBack");
 if(el)el.remove();
}

function reaWizardRender(){
 if(!reaWizard)return;
 const steps=reaWizardVisibleSteps();
 if(reaWizard.step>=steps.length)reaWizard.step=steps.length-1;
 const step=steps[reaWizard.step];
 const total=steps.length;
 const current=reaWizard.data[step.key];
 let body="";
 if(step.type==="text"||step.type==="number"){
  body=`<input id="reaWizInput" type="${step.type==="number"?"number":"text"}"
   maxlength="45" placeholder="${esc(step.placeholder||"")}"
   value="${esc(current!==undefined?String(current):"")}"
   onkeydown="if(event.key==='Enter')reaWizardNext()">`;
 }else if(step.type==="choice"){
  body=`<div class="rea-wiz-choices">`+
   step.choices.map(([value,label])=>
    `<button class="${current===value?"rea-picked":""}"
     onclick="reaWizardPick('${value}')">${esc(label)}</button>`
   ).join("")+`</div>`;
 }else if(step.type==="recap"){
  body=`<div class="rea-wiz-recap">${step.recap(reaWizard.data)}</div>`;
 }
 const isLast=reaWizard.step===total-1;
 const html=`
 <div class="rea-wiz" role="dialog" aria-modal="true"
  aria-label="Assistant guidé">
  <div class="rea-step">Étape ${reaWizard.step+1} sur ${total}</div>
  <div class="rea-wiz-bar"><i style="width:${(reaWizard.step+1)/total*100}%"></i></div>
  <h2>${esc(step.title)}</h2>
  ${body}
  <div class="rea-wiz-error" id="reaWizError"></div>
  <div class="rea-wiz-nav">
   ${reaWizard.step>0?
    `<button class="secondary" onclick="reaWizardBack()">← Retour</button>`:
    `<button class="secondary" onclick="reaWizardClose()">Annuler</button>`}
   <button onclick="reaWizardNext()">${isLast?
    (reaWizard.kind==="ville"?"🏙️ Créer ma ville":
     reaWizard.kind==="nation"?"🏳️ Fonder ma nation":
     reaWizard.kind==="ai"?"🤖 Créer l'IA":"📦 Créer le produit"):
    "Suivant →"}</button>
  </div>
  ${reaWizard.step>0?
   `<button class="secondary" style="width:100%;margin-top:9px"
    onclick="reaWizardClose()">Annuler</button>`:""}
 </div>`;
 let back=document.getElementById("reaWizardBack");
 if(!back){
  back=document.createElement("div");
  back.id="reaWizardBack";
  back.className="rea-wiz-back";
  document.body.appendChild(back);
 }
 back.innerHTML=html;
 const input=document.getElementById("reaWizInput");
 if(input&&input.focus){
  try{input.focus();}catch(e){}
 }
}

function reaWizardError(message){
 const el=document.getElementById("reaWizError");
 if(el)el.textContent=message;
}

function reaWizardPick(value){
 if(!reaWizard)return;
 const steps=reaWizardVisibleSteps();
 reaWizard.data[steps[reaWizard.step].key]=value;
 reaWizardRender();
}

function reaWizardBack(){
 if(!reaWizard||reaWizard.step<=0)return;
 reaWizard.step--;
 reaWizardRender();
}

function reaWizardNext(){
 if(!reaWizard)return;
 const steps=reaWizardVisibleSteps();
 const step=steps[reaWizard.step];
 if(step.type==="text"||step.type==="number"){
  const input=document.getElementById("reaWizInput");
  const value=input?input.value:"";
  if(step.validate){
   const error=step.validate(value);
   if(error)return reaWizardError(error);
  }
  reaWizard.data[step.key]=
   step.type==="number"?Number(value):value.trim();
 }else if(step.type==="choice"){
  if(reaWizard.data[step.key]===undefined){
   return reaWizardError("Choisis une option pour continuer.");
  }
 }
 if(reaWizard.step<steps.length-1){
  reaWizard.step++;
  reaWizardRender();
  return;
 }
 reaWizardFinish();
}

function reaWizardFinish(){
 const kind=reaWizard.kind;
 const d=reaWizard.data;
 if(kind==="ai"){
  const T=techEnsure();
  const cost=techCreateCost();
  const publish=d.mode==="publish"||d.mode==="both";
  const total=cost+(publish?TECH_PUBLISH_FEE:0);
  if(g.cash<total){
   return reaWizardError("Trésorerie insuffisante : il faut "+
    money(total)+".");
  }
  g.cash-=cost;
  const research=(g.world&&g.world.research)?
   g.world.research.level||0:0;
  const ai={
   id:T.nextAiId++,name:d.name,specialty:d.specialty,
   level:1,quality:clamp(20+research*3,10,60),
   published:false,internal:false,
   price:publish?Math.round(Number(d.price)):2000,
   downloads:0,subscribers:0,rating:3.5,totalRevenue:0,
   createdDay:g.day,trend:0,bug:0,
   lastDownloads:0,lastSubsDelta:0,lastDayRevenue:0
  };
  T.ais.push(ai);
  techLog("🤖 Nouvelle intelligence artificielle créée : "+ai.name+
   " ("+TECH_SPECIALTIES[ai.specialty].name+"), qualité "+
   ai.quality+"/100.");
  reaWizardClose();
  if(publish)techPublishAi(ai.id);
  if(d.mode==="internal"||d.mode==="both"){
   ai.internal=true;
   techLog("🏢 "+ai.name+" travaille pour tes entreprises.");
  }
  save();
  render();
  notify("🤖 "+ai.name+" est créée"+
   (publish?" et publiée sur la boutique":"")+
   ". Les données vont vivre toutes seules, jour après jour.");
  return;
 }
 if(kind==="product"){
  const quality=Number(d.quality);
  const fee=quality*500;
  if(g.cash<fee){
   return reaWizardError("Capital insuffisant : développement "+
    money(fee)+".");
  }
  g.cash-=fee;
  g.products.push({
   id:g.nextId++,name:d.name,sector:d.sector,quality,
   price:Number(d.price),cost:unitCost(d.sector,quality),
   stock:0,sold:0,last:0,auto:false
  });
  log("Nouveau produit développé : "+d.name+".");
  reaWizardClose();
  finish("📦 Produit créé : "+d.name+
   ". Lance maintenant la production.");
  return;
 }
 if(kind==="ville"){
  const packs={
   quartier:["home","home","shop","solar"],
   services:["school","hospital","park","solar"],
   business:["office","factory","home","solar"],
   libre:[]
  };
  const ids=packs[d.pack]||[];
  const cost=ids.reduce((s,id)=>s+buildings[id].cost,0);
  if(g.city.lots.length+ids.length>36){
   return reaWizardError("Ta ville n'a plus assez de parcelles libres.");
  }
  if(g.cash<cost){
   return reaWizardError("Trésorerie insuffisante : il faut "+
    money(cost)+".");
  }
  g.city.name=d.name.slice(0,40);
  g.cash-=cost;
  for(const id of ids){
   g.city.lots.push(id);
   log(buildings[id].name+" construit dans "+g.city.name+".");
  }
  reaLog("🏙️ "+g.city.name+" prend forme : "+
   (ids.length?ids.length+" bâtiment(s) construit(s), "+
    "les habitants vont arriver d'eux-mêmes.":
    "ville nommée, prête à grandir."));
  reaWizardClose();
  finish("🏙️ "+g.city.name+" est créée ! "+
   (ids.length?"Les habitants arriveront d'eux-mêmes, "+
    "jour après jour.":"Construis ton premier bâtiment "+
    "et les habitants arriveront d'eux-mêmes."));
  return;
 }
 if(kind==="nation"){
  const c=cityStats();
  if(c.pop<1000||!c.school||!c.hospital||c.power<0||
     g.cash<10000000){
   return reaWizardError(
    "Conditions pas encore réunies : développe ta ville d'abord.");
  }
  g.cash-=10000000;
  Object.assign(g.nation,{
   founded:true,name:d.name.slice(0,45),president:true,
   cash:10000000,election:g.week+208
  });
  log("Fondation de "+g.nation.name+". "+g.player+
   " devient président.");
  reaWizardClose();
  finish("🏳️ Félicitations, Monsieur ou Madame la Présidente !");
  return;
 }
 reaWizardClose();
}

/* Boutons d'entrée des assistants, en haut des écrans concernés. */
const REA_WIZARD_ENTRIES={
 ai:["ai","🤖 Créer une IA — assistant guidé, une question à la fois"],
 products:["product","📦 Créer un produit — assistant guidé, une question à la fois"],
 city:["ville","🏙️ Créer / développer ma ville — assistant guidé"],
 nation:["nation","🏳️ Fonder ma nation — assistant guidé"]
};

const reaPrevEnhanceDynamic=reaEnhanceDynamic;
reaEnhanceDynamic=function(){
 reaPrevEnhanceDynamic();
 const entry=REA_WIZARD_ENTRIES[page];
 if(!entry)return;
 const content=document.querySelector(".content");
 if(!content||content.querySelector(".rea-wizard-entry"))return;
 const card=document.createElement("div");
 card.className="card rea-wizard-entry";
 card.innerHTML=
  `<button style="width:100%;min-height:50px;font-size:15px"
   onclick="reaWizardStart('${entry[0]}')">${entry[1]}</button>`+
  `<p class="muted" style="margin:8px 0 0">Une seule question à la fois, `+
  `avec Retour et Annuler. Rien ne se perd pendant que le temps avance.</p>`;
 content.prepend(card);
};
