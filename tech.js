"use strict";

/*
 DOMINIA TECH EDITION — Étape 2 (2026-12-25)
 Extension chargée après life.js, avant bootWorld().
 Ajoute, à la demande de Samuel :
  1. Sauvegarde 100 % automatique (chaque jour de jeu, chaque action,
     fermeture/arrière-plan) avec indicateur « Sauvegardé ✓ ».
  2. Temps jour par jour, automatique et continu : 1 jour de jeu
     chaque seconde réelle en vitesse normale, démarrage
     automatique à l'ouverture, aucune pause automatique, et
     progression hors ligne à la réouverture (1 jour par minute réelle, plafond 365 jours, pertes plafonnées,
     résumé « Pendant ton absence », pas de décès pendant l'absence).
     La simulation hebdomadaire existante tourne toujours, au début
     de chaque nouvelle semaine (tous les 7 jours).
  3. Empire Tech type Elon Musk : créer des intelligences
     artificielles, les publier sur une boutique type Play Store,
     abonnements mensuels payés par les utilisateurs, téléchargements,
     notes, churn, coûts serveurs, mises à jour, IA au service de
     ses propres entreprises, synergies avec les fusées/satellites.
 État sauvegardé dans g.tech + g.day ; anciennes parties migrées.
 Tous les noms globaux sont préfixés « tech » / « TECH », sauf
 dominiaTick et advanceDay appelés par index.html.
*/

const TECH_DAY_MS = 1000;
const TECH_OFFLINE_CAP_DAYS = 365;
/* Correctif urgent 11 h 17 : l'absence ne simule plus 1 jour par
   seconde réelle (6 minutes d'absence = 365 jours et une
   trésorerie ruinée). Rythme d'absence : 1 jour de jeu par minute
   réelle, plafond 365 jours, et pertes plafonnées (voir
   techOfflineProgress) : le monde vit sans ruiner Samuel. */
const TECH_OFFLINE_MS_PER_DAY = 60000;
const TECH_PUBLISH_FEE = 50000;

const TECH_SPECIALTIES = {
 assistant:{icon:"🤖",name:"Assistant personnel",
  desc:"Aide les utilisateurs au quotidien. En interne : réduit ton stress."},
 image:{icon:"🎨",name:"Générateur d'images",
  desc:"Crée des visuels. En interne : renforce ta réputation."},
 code:{icon:"💻",name:"Assistant code",
  desc:"Programme à la place des développeurs. En interne : points de recherche."},
 voix:{icon:"🎙️",name:"Voix et audio",
  desc:"Parle, chante, double des vidéos. En interne : bonheur et audience."},
 business:{icon:"📊",name:"Business et ventes",
  desc:"Vend, négocie, analyse. En interne : revenus directs chaque jour."},
 pilotage:{icon:"🚀",name:"Pilotage spatial",
  desc:"Pilote fusées et satellites. En interne : lancements plus sûrs."}
};

let techLastTickReal = Date.now();
let techSaveIndicatorText = "";

function techEnsure(){
 if(!g)return null;
 if(!Number.isInteger(g.day)||g.day<1){
  g.day=(g.week-1)*7+1;
 }
 if(!g.tech||typeof g.tech!=="object"){
  g.tech={
   ais:[],journal:[],nextAiId:1,paused:false,
   lastSavedReal:0,totalAiRevenue:0,totalAiCosts:0,
   lastAiRevenue:0,lastAiCosts:0,offlineSummary:null
  };
 }
 const T=g.tech;
 if(!Array.isArray(T.ais))T.ais=[];
 if(!Array.isArray(T.journal))T.journal=[];
 if(!Number.isInteger(T.nextAiId)||T.nextAiId<1)T.nextAiId=1;
 return T;
}

function techLog(text){
 const T=techEnsure();
 T.journal.unshift({day:g.day,week:g.week,text});
 T.journal=T.journal.slice(0,80);
 log(text);
}

function techAiById(id){
 return techEnsure().ais.find(a=>a.id===id)||null;
}

function techCreateCost(){
 return 250000+techEnsure().ais.length*150000;
}

function techUpdateCost(ai){
 return 150000*ai.level;
}

function techPilotageBonus(){
 const T=techEnsure();
 const best=T.ais.filter(a=>a.specialty==="pilotage"&&a.internal)
  .sort((a,b)=>b.quality-a.quality)[0];
 if(!best)return 0;
 return best.quality>=75?2:best.quality>=40?1:0;
}

/* ---------- MOTEUR TEMPS : JOUR PAR JOUR ---------- */

function techSimulateDay(){
 techEnsure();
 g.day++;
 techSimulateAiDaily();
 if((g.day-1)%7===0){
  simulateWeek();
 }
}

function advanceDay(){
 if(!g)return;
 techSimulateDay();
 save();
 render();
}

function dominiaTick(){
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
 const focused=document.activeElement;
 if(focused&&["INPUT","SELECT","TEXTAREA"].includes(focused.tagName)){
  return;
 }
 render();
}

function techOfflineProgress(){
 const T=techEnsure();
 const last=T.lastSavedReal||(g.world&&g.world.lastSaved)||0;
 if(!last)return null;
 /* Une absence déjà traitée ne se rejoue jamais : le résumé
    s'affiche une seule fois, OK le ferme définitivement. */
 if(T.offlineProcessedFor===last)return null;
 const elapsedMs=Date.now()-last;
 if(elapsedMs<TECH_OFFLINE_MS_PER_DAY)return null;
 const rawDays=Math.floor(elapsedMs/TECH_OFFLINE_MS_PER_DAY);
 if(rawDays<1)return null;
 const days=Math.min(rawDays,TECH_OFFLINE_CAP_DAYS);
 T.offlineProcessedFor=last;
 const cashBefore=g.cash;
 const nationCashBefore=(g.nation&&Number.isFinite(g.nation.cash))?
  g.nation.cash:null;
 const reputationBefore=g.reputation;
 const happinessBefore=g.happiness;
 const notifBefore=(g.pack1&&Array.isArray(g.pack1.notifs)&&
  g.pack1.notifs.length)?g.pack1.notifs[0].id:0;
 const digestBefore=(g.pack2&&g.pack2.secretary&&
  Array.isArray(g.pack2.secretary.digest))?
  g.pack2.secretary.digest.reduce((sum,b)=>sum+(b.count||0),0):0;
 globalThis.__dominiaOffline=true;
 try{
  for(let i=0;i<days;i++)techSimulateDay();
 }finally{
  globalThis.__dominiaOffline=false;
 }
 /* Plafond de pertes pendant l'absence : les équipes de Samuel
    mettent les activités coûteuses en veille plutôt que de le
    ruiner. Perte maximale : 10 % de la trésorerie de départ
    (minimum 50 000 F de marge), jamais de trésorerie négative
    créée par l'absence, jamais d'aggravation si elle l'était
    déjà. Le montant protégé est journalisé, pas caché. */
 const lossCap=Math.max(50000,Math.abs(cashBefore)*0.10);
 const cashFloor=cashBefore>=0?Math.max(0,cashBefore-lossCap):cashBefore;
 let protectedAmount=0;
 if(g.cash<cashFloor){
  protectedAmount=Math.round(cashFloor-g.cash);
  g.cash=cashFloor;
 }
 if(nationCashBefore!==null&&g.nation){
  const nationFloor=nationCashBefore>=0?
   Math.max(0,nationCashBefore-Math.max(50000,nationCashBefore*0.10)):
   nationCashBefore;
  if(g.nation.cash<nationFloor)g.nation.cash=nationFloor;
 }
 /* Réputation et bonheur ne s'effondrent pas pendant l'absence. */
 if(Number.isFinite(reputationBefore)){
  g.reputation=Math.max(g.reputation,reputationBefore-10);
 }
 if(Number.isFinite(happinessBefore)){
  g.happiness=Math.max(g.happiness,happinessBefore-10);
 }
 const delta=Math.round(g.cash-cashBefore);
 const newNotifs=(g.pack1&&Array.isArray(g.pack1.notifs))?
  g.pack1.notifs.filter(n=>n.id>notifBefore).length:0;
 const digestAfter=(g.pack2&&g.pack2.secretary&&
  Array.isArray(g.pack2.secretary.digest))?
  g.pack2.secretary.digest.reduce((sum,b)=>sum+(b.count||0),0):0;
 const events=newNotifs+Math.max(0,digestAfter-digestBefore);
 const capped=rawDays>TECH_OFFLINE_CAP_DAYS;
 const summary="🌙 Pendant ton absence : "+days+" jour(s) de jeu écoulés"+
  (capped?" (plafond de "+TECH_OFFLINE_CAP_DAYS+" jours atteint, le reste n'a pas été simulé)":"")+
  " · Trésorerie "+(delta>=0?"+":"")+money(delta)+
  (protectedAmount>0?
   " · Tes équipes ont mis les activités coûteuses en veille : "+
   money(protectedAmount)+" de pertes évitées, ta trésorerie est protégée.":"")+
  " · "+events+" événement(s) résumé(s) par ta secrétaire au centre."+
  " Ton personnage ne peut pas mourir pendant ton absence.";
 T.offlineSummary=summary;
 T.lastSavedReal=Date.now();
 log(summary);
 save();
 return summary;
}

/* Réparation unique de l'ancien bug d'absence (11 h 17) : si le
   résumé d'absence encore affiché annonce une perte qui a mis la
   trésorerie en négatif, on rend la part qui a créé ce négatif.
   Une seule fois, journalisé, jamais en silence. */
function techRepairOfflineDamage(){
 const T=techEnsure();
 if(T.offlineRepaired||!T.offlineSummary||g.cash>=0)return false;
 const m=String(T.offlineSummary).replace(/[\u202f\u00a0]/g," ")
  .match(/Trésorerie\s*(-?[0-9][0-9 ]*)\s*F/);
 if(!m)return false;
 const delta=Number(m[1].replace(/ /g,""));
 if(!Number.isFinite(delta)||delta>=0)return false;
 const restore=Math.min(-delta,-g.cash);
 if(restore<=0)return false;
 T.offlineRepaired=true;
 g.cash+=restore;
 log("🛠️ Réparation du bug d'absence : "+money(restore)+
  " rendus à ta trésorerie (la simulation d'absence ne doit "+
  "jamais te ruiner). Ta secrétaire a journalisé la correction.");
 save();
 return true;
}

function techDismissOffline(){
 const T=techEnsure();
 T.offlineSummary=null;
 /* Fermeture définitive et immédiate, avant même le rendu :
    la bannière ne revient ni au tick suivant ni après navigation. */
 const banner=document.getElementById("techOfflineBanner");
 if(banner)banner.remove();
 save();
 render();
}

/* ---------- IA : SIMULATION QUOTIDIENNE ---------- */

function techSimulateAiDaily(){
 const T=techEnsure();
 let revenue=0;
 let costs=0;
 const telecom=(g.life&&g.life.space)?g.life.space.telecom:0;
 const satelliteBoost=1+telecom*0.05;

 for(const ai of T.ais){
  if(ai.published){
   const priceFactor=Math.pow(2000/Math.max(100,ai.price),0.8);
   const appeal=(ai.quality/50)*priceFactor*
    (0.6+g.reputation/100)*satelliteBoost;
   const newDownloads=Math.max(0,Math.round(
    (ai.quality*2+ai.downloads*0.01)*appeal*(0.7+Math.random()*0.6)
   ));
   ai.downloads+=newDownloads;
   const newSubs=Math.round(newDownloads*0.08*
    clamp(ai.quality/60,0.2,1.4));
   const churnRate=0.002+
    Math.max(0,(ai.price-3000)/200000)+
    Math.max(0,(50-ai.quality)/20000);
   const lost=Math.round(ai.subscribers*churnRate*
    (0.7+Math.random()*0.6));
   ai.subscribers=Math.max(0,ai.subscribers+newSubs-lost);
   const targetRating=clamp(
    2+ai.quality/33-Math.max(0,(ai.price-2500)/4000),1,5);
   ai.rating=Math.round((ai.rating+(targetRating-ai.rating)*0.05)*10)/10;
   const dayRevenue=Math.round(ai.subscribers*ai.price/30);
   const dayCosts=Math.round(2000+ai.subscribers*15+ai.downloads*0.02);
   revenue+=dayRevenue;
   costs+=dayCosts;
   ai.totalRevenue+=dayRevenue;
   if(newDownloads>500&&Math.random()<0.2){
    techLog("📈 "+ai.name+" explose sur la boutique : +"+
     newDownloads.toLocaleString("fr-FR")+" téléchargements aujourd'hui !");
   }
  }
  if(ai.internal){
   if(ai.specialty==="business"){
    revenue+=Math.round(ai.quality*300);
   }else if(ai.specialty==="assistant"){
    g.stress=clamp(g.stress-ai.quality/500);
   }else if(ai.specialty==="image"){
    g.reputation=clamp(g.reputation+ai.quality/2000);
   }else if(ai.specialty==="voix"){
    g.happiness=clamp(g.happiness+ai.quality/2000);
   }else if(ai.specialty==="code"){
    if(g.world&&g.world.research&&Math.random()<ai.quality/300){
     g.world.research.points=(g.world.research.points||0)+1;
    }
   }
   costs+=Math.round(1000+ai.quality*20);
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
  const roll=Math.random();
  if(roll<0.4){
   const lost=Math.round(ai.downloads*0.05);
   ai.downloads=Math.max(0,ai.downloads-lost);
   techLog("⚔️ Un concurrent sort une IA rivale : "+ai.name+
    " perd de la visibilité sur la boutique.");
  }else if(roll<0.7){
   ai.rating=Math.max(1,Math.round((ai.rating-0.3)*10)/10);
   techLog("🐛 Bug signalé sur "+ai.name+" : la note baisse. "+
    "Une mise à jour réglerait ça.");
  }else{
   const gain=random(200,1500);
   ai.downloads+=gain;
   techLog("🌟 "+ai.name+" est mise en avant sur la boutique : +"+
    gain.toLocaleString("fr-FR")+" téléchargements !");
  }
 }
}

/* ---------- IA : ACTIONS DU JOUEUR ---------- */

function techCreateAi(){
 const T=techEnsure();
 const nameEl=$("techAiName");
 const specEl=$("techAiSpec");
 const name=(nameEl?nameEl.value:"").trim().slice(0,40);
 const specialty=specEl?specEl.value:"assistant";
 if(!name)return notify("Donne un nom à ton intelligence artificielle.",true);
 if(!TECH_SPECIALTIES[specialty])return notify("Spécialité invalide.",true);
 const cost=techCreateCost();
 if(g.cash<cost)return notify("Il faut "+money(cost)+" de trésorerie pour développer cette IA.",true);
 g.cash-=cost;
 const research=(g.world&&g.world.research)?g.world.research.level||0:0;
 const ai={
  id:T.nextAiId++,name,specialty,
  level:1,quality:clamp(20+research*3,10,60),
  published:false,internal:false,price:2000,
  downloads:0,subscribers:0,rating:3.5,totalRevenue:0,
  createdDay:g.day
 };
 T.ais.push(ai);
 techLog("🤖 Nouvelle intelligence artificielle créée : "+name+
  " ("+TECH_SPECIALTIES[specialty].name+"), qualité "+ai.quality+"/100.");
 finish("IA créée : "+name+". Publie-la sur la boutique ou mets-la au travail pour tes entreprises.");
}

function techPublishAi(id){
 const ai=techAiById(id);
 if(!ai||ai.published)return;
 if(g.cash<TECH_PUBLISH_FEE)return notify("Il faut "+money(TECH_PUBLISH_FEE)+" pour publier sur la boutique.",true);
 g.cash-=TECH_PUBLISH_FEE;
 ai.published=true;
 ai.downloads+=Math.round(ai.quality*10*(0.6+g.reputation/100));
 techLog("🏪 "+ai.name+" est publiée sur la boutique d'applications ! "+
  "Abonnement : "+money(ai.price)+"/mois.");
 finish(ai.name+" est en ligne sur la boutique ! Les téléchargements commencent.");
}

function techSetPrice(id){
 const ai=techAiById(id);
 const el=$("techPrice"+id);
 if(!ai||!el)return;
 const price=Math.round(Number(el.value));
 if(!Number.isFinite(price)||price<100||price>100000){
  return notify("Prix d'abonnement entre 100 F et 100 000 F par mois.",true);
 }
 ai.price=price;
 techLog("💳 Abonnement de "+ai.name+" fixé à "+money(price)+"/mois.");
 finish("Prix mis à jour : "+money(price)+"/mois pour "+ai.name+".");
}

function techUpdateAi(id){
 const ai=techAiById(id);
 if(!ai)return;
 const cost=techUpdateCost(ai);
 if(g.cash<cost)return notify("La mise à jour coûte "+money(cost)+".",true);
 g.cash-=cost;
 ai.level++;
 ai.quality=clamp(ai.quality+8,0,100);
 ai.rating=Math.min(5,Math.round((ai.rating+0.3)*10)/10);
 if(ai.published)ai.downloads+=Math.round(ai.quality*5);
 techLog("⬆️ "+ai.name+" passe au niveau "+ai.level+
  " (qualité "+ai.quality+"/100).");
 finish(ai.name+" améliorée : niveau "+ai.level+", qualité "+ai.quality+"/100.");
}

function techToggleInternal(id){
 const ai=techAiById(id);
 if(!ai)return;
 ai.internal=!ai.internal;
 techLog((ai.internal?"🏢 ":"🏠 ")+ai.name+(ai.internal?
  " travaille maintenant pour tes entreprises ("+
  TECH_SPECIALTIES[ai.specialty].name+").":
  " ne travaille plus en interne."));
 finish(ai.internal?ai.name+" est au travail pour ton empire.":
  ai.name+" retirée du travail interne.");
}

/* ---------- VUE EMPIRE TECH ---------- */

function techAiView(){
 const T=techEnsure();
 const published=T.ais.filter(a=>a.published);
 const subs=T.ais.reduce((s,a)=>s+a.subscribers,0);
 const downloads=T.ais.reduce((s,a)=>s+a.downloads,0);
 const pilotage=techPilotageBonus();
 return `
 <h1>🤖 Empire Tech — Intelligences artificielles</h1>
 <p class="muted">Crée tes intelligences artificielles, publie-les sur la
 boutique d'applications, fixe le prix de l'abonnement mensuel et
 encaisse les abonnements chaque jour. Une IA peut aussi travailler
 pour tes propres entreprises. ${pilotage?
 "🚀 Ton IA de pilotage améliore déjà la sécurité de tes lancements spatiaux.":
 "Une IA de pilotage au travail interne rendra tes lancements de fusées plus sûrs."}</p>
 <div class="grid">
  ${block("Intelligences artificielles",T.ais.length,published.length+" publiée(s) sur la boutique","blue")}
  ${block("Téléchargements",downloads.toLocaleString("fr-FR"),"Sur la boutique","green")}
  ${block("Abonnés payants",subs.toLocaleString("fr-FR"),"Abonnements mensuels actifs","gold")}
  ${block("Revenus IA (hier)",money(T.lastAiRevenue),"Abonnements + travail interne","green")}
  ${block("Coûts IA (hier)",money(T.lastAiCosts),"Serveurs et maintenance","red")}
  ${block("Revenus IA totaux",money(T.totalAiRevenue),"Depuis le début","gold")}
 </div>

 <div class="card">
  <h3>✨ Créer une intelligence artificielle — ${money(techCreateCost())}</h3>
  <label>Nom de l'IA</label>
  <input id="techAiName" maxlength="40" placeholder="Ex : ActeurAI, SamGPT, Nova...">
  <label>Spécialité / tâche</label>
  <select id="techAiSpec">
   ${Object.entries(TECH_SPECIALTIES).map(([k,v])=>
    `<option value="${k}">${v.icon} ${v.name} — ${v.desc}</option>`).join("")}
  </select>
  <div class="row" style="margin-top:12px">
   <button onclick="techCreateAi()">Créer l'IA — ${money(techCreateCost())}</button>
  </div>
  <p class="muted">La qualité de départ dépend de ton niveau de recherche.
  Attention : une mise à jour n'améliore pas toujours l'IA. Parfois elle est excellente, parfois tiède, parfois elle introduit des bugs qu'un correctif peut réparer.</p>
 </div>

 ${T.ais.map(ai=>`
 <div class="card" style="margin-top:15px">
  <h3>${TECH_SPECIALTIES[ai.specialty].icon} ${esc(ai.name)}
   <small class="muted">· ${TECH_SPECIALTIES[ai.specialty].name} · Niveau ${ai.level}</small></h3>
  ${bar("Qualité",ai.quality)}
  <p>${ai.published?
   "🏪 Publiée sur la boutique · ⬇️ "+ai.downloads.toLocaleString("fr-FR")+
   " téléchargements · 👥 "+ai.subscribers.toLocaleString("fr-FR")+
   " abonnés · ⭐ "+ai.rating+"/5 · Abonnement "+money(ai.price)+"/mois":
   "📦 Pas encore publiée sur la boutique"}
   ${ai.internal?"<br>🏢 Travaille pour tes entreprises":""}
   <br><small class="muted">Revenus générés au total : ${money(ai.totalRevenue)}</small></p>
  <div class="row">
   ${ai.published?"":`<button onclick="techPublishAi(${ai.id})">Publier sur la boutique — ${money(TECH_PUBLISH_FEE)}</button>`}
   <button class="secondary" onclick="techUpdateAi(${ai.id})">Mise à jour — ${money(techUpdateCost(ai))}</button>
   <button class="secondary" onclick="techToggleInternal(${ai.id})">${ai.internal?"Retirer du travail interne":"Mettre au travail interne"}</button>
  </div>
  ${ai.published?`
  <div class="row" style="margin-top:10px">
   <input id="techPrice${ai.id}" type="number" min="100" max="100000"
    value="${ai.price}" style="max-width:160px">
   <button class="secondary" onclick="techSetPrice(${ai.id})">Fixer l'abonnement / mois</button>
  </div>
  <p class="muted">Prix trop haut ou qualité trop basse = les abonnés partent.
  Prix juste + bonne qualité = abonnements qui grandissent chaque jour.</p>`:""}
 </div>`).join("")}

 <div class="card" style="margin-top:15px">
  <h3>📰 Journal de l'Empire Tech</h3>
  ${T.journal.slice(0,15).map(x=>`
   <div class="item"><small class="blue">JOUR ${x.day}</small>
   <div>${esc(x.text)}</div></div>`).join("")||
   "<p class='muted'>Crée ta première intelligence artificielle pour commencer.</p>"}
 </div>`;
}

function techSettingsCard(){
 const T=techEnsure();
 return `
 <div class="card" style="margin-top:15px">
  <h3>⏰ Temps et sauvegarde automatiques</h3>
  <p>Le temps avance tout seul, jour par jour : <b>1 jour de jeu toutes
  la seconde</b> en vitesse normale (×3 si tu veux aller plus vite).
  Le jeu ne se met jamais en pause tout seul ; seule ta pause manuelle
  l'arrête. Quand tu fermes le jeu, le temps continue : à ton retour,
  les jours écoulés sont simulés (maximum ${TECH_OFFLINE_CAP_DAYS} jours)
  avec un résumé de ton absence. Ton personnage ne peut pas mourir
  pendant ton absence.</p>
  <p>La sauvegarde est <b>100 % automatique</b> : chaque jour de jeu,
  chaque action, et quand tu fermes ou mets la page en arrière-plan.
  Tu n'as rien à faire. ${T.lastSavedReal?
  "Dernière sauvegarde : "+new Date(T.lastSavedReal).toLocaleString("fr-FR")+".":""}</p>
  <p class="muted">Jour actuel : ${g.day} · Semaine ${g.week} ·
  ${T.paused?"⏸ Pause manuelle active":"▶ Le temps avance"}</p>
 </div>`;
}

/* ---------- VALIDATION SAUVEGARDE ---------- */

function techValid(T){
 const num=x=>typeof x==="number"&&Number.isFinite(x);
 const text=x=>typeof x==="string";
 if(!T||typeof T!=="object"||Array.isArray(T))return false;
 if(!Array.isArray(T.ais)||T.ais.length>200)return false;
 if(!T.ais.every(a=>a&&Number.isInteger(a.id)&&text(a.name)&&
  TECH_SPECIALTIES[a.specialty]&&
  ["level","quality","price","downloads","subscribers","rating",
   "totalRevenue","createdDay"].every(k=>num(a[k])&&a[k]>=0)&&
  typeof a.published==="boolean"&&typeof a.internal==="boolean")){
  return false;
 }
 if(!Array.isArray(T.journal)||
  !T.journal.every(x=>x&&num(x.day)&&text(x.text)))return false;
 if(!["nextAiId","lastSavedReal","totalAiRevenue","totalAiCosts",
  "lastAiRevenue","lastAiCosts"].every(k=>num(T[k])))return false;
 if(typeof T.paused!=="boolean")return false;
 if(T.offlineSummary!==null&&T.offlineSummary!==undefined&&
  !text(T.offlineSummary))return false;
 return true;
}

/* ---------- INTÉGRATION AU MOTEUR (modèle life.js) ---------- */

const techPrevRender=render;
const techPrevDashboard=dashboard;
const techPrevSettings=settingsView;
const techPrevValidSave=validSave;
const techPrevSave=save;
const techPrevNewGame=newGame;
const techPrevSetSpeed=setSpeed;
const techPrevDateGame=dateGame;
const techPrevBootWorld=bootWorld;
const techPrevLifeSpaceAct=lifeSpaceAct;

dateGame=function(){
 if(!g||!Number.isInteger(g.day))return techPrevDateGame();
 const d=new Date(Date.UTC(2026,11,24));
 d.setUTCDate(d.getUTCDate()+(g.day-1));
 return d.toLocaleDateString("fr-FR",{
  day:"numeric",month:"long",year:"numeric",timeZone:"UTC"
 });
};

setSpeed=function(s){
 speed=s;
 if(g){
  techEnsure().paused=(s===0);
  save();
 }
 render();
};

save=function(){
 if(g){
  const T=techEnsure();
  T.lastSavedReal=Date.now();
 }
 const ok=techPrevSave();
 if(ok&&g){
  techSaveIndicatorText="✓ Sauvegardé "+
   new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
  const el=document.getElementById("saveIndicator");
  if(el)el.textContent=techSaveIndicatorText;
 }
 return ok;
};

validSave=function(data){
 try{
  if(!techPrevValidSave(data))return false;
  if(data.day!==undefined&&
   (!Number.isInteger(data.day)||data.day<1||data.day>10000000)){
   return false;
  }
  if(data.tech!==undefined&&data.tech!==null&&!techValid(data.tech)){
   return false;
  }
  return true;
 }catch(e){
  return false;
 }
};

newGame=function(){
 techPrevNewGame();
 if(g){
  techEnsure();
  g.day=(g.week-1)*7+1;
  g.tech.paused=false;
  speed=1;
  techLastTickReal=Date.now();
  save();
  render();
 }
};

dashboard=function(){
 const T=techEnsure();
 const subs=T.ais.reduce((s,a)=>s+a.subscribers,0);
 return techPrevDashboard()+`
 <div class="card" style="margin-top:15px">
  <h3>🤖 Empire Tech</h3>
  <p>${T.ais.length} intelligence(s) artificielle(s) ·
  ${subs.toLocaleString("fr-FR")} abonnés payants ·
  Revenus IA d'hier : ${money(T.lastAiRevenue)}</p>
  <div class="row">
   <button onclick="go('ai')">Mes intelligences artificielles</button>
   <button class="secondary" onclick="go('space')">Fusées et satellites</button>
  </div>
 </div>`;
};

settingsView=function(){
 return techPrevSettings()+techSettingsCard();
};

/* Synergie fusées : l'IA de pilotage au travail interne augmente
   temporairement le niveau de recherche utilisé pour la chance
   de lancement, puis on restaure la vraie valeur. */
lifeSpaceAct=function(kind){
 const bonus=(kind==="telecom"||kind==="weather"||kind==="station")?
  techPilotageBonus():0;
 if(bonus&&g.world&&g.world.research){
  g.world.research.level+=bonus;
  try{
   return techPrevLifeSpaceAct(kind);
  }finally{
   g.world.research.level-=bonus;
  }
 }
 return techPrevLifeSpaceAct(kind);
};

(function techInsertPages(){
 const idx=pages.findIndex(p=>p[0]==="settings");
 const at=idx>=0?idx:pages.length;
 pages.splice(at,0,["ai","🤖 Empire Tech"]);
})();

render=function(){
 if(!g){
  startScreen();
  return;
 }
 const T=techEnsure();
 if(page!=="ai"){
  techPrevRender();
 }else{
  page="home";
  try{
   techPrevRender();
  }finally{
   page="ai";
  }
  const content=document.querySelector(".content");
  if(content){
   content.innerHTML=
    (saveWarning?
     `<div class="notice">Sauvegarde locale indisponible.</div>`:"")+
    techAiView();
  }
  const buttons=document.querySelectorAll("nav button");
  buttons.forEach((button,i)=>{
   button.classList.toggle(
    "active",
    pages[i]&&pages[i][0]==="ai"
   );
  });
 }
 const indicator=document.getElementById("saveIndicator");
 if(indicator&&techSaveIndicatorText){
  indicator.textContent=techSaveIndicatorText;
 }
 if(T.offlineSummary){
  const content=document.querySelector(".content");
  if(content&&!document.getElementById("techOfflineBanner")){
   const banner=document.createElement("div");
   banner.id="techOfflineBanner";
   banner.className="notice";
   banner.innerHTML=esc(T.offlineSummary)+
    ' <button class="secondary" onclick="techDismissOffline()">OK</button>';
   content.prepend(banner);
  }
 }
};

/* Démarrage : progression hors ligne puis temps automatique */
bootWorld=function(){
 techPrevBootWorld();
 if(!g)return;
 const T=techEnsure();
 try{techRepairOfflineDamage();}catch(e){}
 techOfflineProgress();
 speed=T.paused?0:1;
 techLastTickReal=Date.now();
 save();
 render();
};

/* Sauvegarde automatique à la fermeture / arrière-plan,
   reprise du temps au retour (jamais de pause automatique). */
document.addEventListener("visibilitychange",()=>{
 if(!g)return;
 if(document.hidden){
  save();
 }else{
  techOfflineProgress();
  if(!techEnsure().paused)speed=1;
  techLastTickReal=Date.now();
  save();
  render();
 }
});
window.addEventListener("beforeunload",()=>{if(g)save();});
window.addEventListener("pagehide",()=>{if(g)save();});
