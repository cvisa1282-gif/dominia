"use strict";

/*
 DOMINIA AUTONOMIE — Étape 3 (2026-12-25)
 Extension chargée après tech.js, avant bootWorld().
 À la demande de Samuel :
  1. Population et ville TOTALEMENT autonomes : les habitants
     arrivent, partent, naissent, vieillissent, fondent des
     familles, choisissent leurs métiers et créent leurs
     entreprises d'eux-mêmes. Aucun bouton ne crée des gens.
     Samuel gouverne (bâtiments, services, impôts) et influence
     l'attractivité ; la croissance est organique et expliquée.
  2. Interface modernisée façon vrai jeu mobile : navigation par catégories, en-tête ressources, objectifs guidés,
     aucune option supprimée, préparation Play Store (PWA,
     confidentialité honnête, données locales uniquement).
 État sauvegardé dans g.population + g.ui ; anciennes parties
 migrées en douceur. Noms globaux préfixés « pop » / « POP ».
*/

const POP_DISTRICT_NAMES = [
 "Centre-ville","Quartier du Port","Les Jardins",
 "Quartier des Artisans","La Colline","Nouveau Quartier"
];

const POP_CATEGORIES = [
 ["ville","🏙️","Ville",["city","citizens","nation"]],
 ["empire","🏢","Empire",["home","products","team","finance","ai","rivals"]],
 ["monde","🌍","Monde",["world","markets","diplomacy","contracts","aviation","territory"]],
 ["vie","👤","Vie",["life","family","people","space"]],
 ["plus","☰","Plus",["news","about","settings"]]
];

let popUiCategory = "ville";
let popCssDone = false;

function popFresh(){
 return {
  count:0,capacity:120,attractiveness:40,
  arrivals:0,departures:0,births:0,deaths:0,
  lastArrivals:0,lastDepartures:0,lastBirths:0,lastDeaths:0,
  businesses:0,businessJobs:0,lastCommerce:0,
  families:0,demands:[],journal:[],
  districts:POP_DISTRICT_NAMES.map((name,i)=>({
   name,share:i===0?0.3:0.14,mood:55,level:1
  })),
  startedDay:0
 };
}

function popEnsure(){
 if(!g)return null;
 lifeEnsure();
 if(!g.population||typeof g.population!=="object"||
    Array.isArray(g.population)){
  g.population=popFresh();
 }
 const P=g.population;
 const fresh=popFresh();
 for(const k of Object.keys(fresh)){
  if(P[k]===undefined)P[k]=fresh[k];
 }
 if(!Array.isArray(P.journal))P.journal=[];
 if(!Array.isArray(P.demands))P.demands=[];
 if(!Array.isArray(P.districts)||P.districts.length!==6){
  P.districts=fresh.districts;
 }
 if(!g.ui||typeof g.ui!=="object"||Array.isArray(g.ui)){
  g.ui={tutorialDone:false,seen:{}};
 }
 if(!g.ui.seen||typeof g.ui.seen!=="object")g.ui.seen={};
 if(!P.startedDay){
  P.startedDay=g.day||((g.week-1)*7+1);
  const base=popPrevCityStats();
  P.count=base.pop>0?base.pop:45;
  P.families=Math.max(8,Math.round(P.count/4));
  popJournal("🏘️ Les premières familles s'installent d'elles-mêmes à "+
   g.city.name+". La ville commence à vivre sans que tu aies à créer qui que ce soit.");
 }
 popRefreshIndicators();
 return P;
}

function popJournal(text){
 const P=g.population;
 P.journal.unshift({day:g.day||((g.week-1)*7+1),text});
 P.journal=P.journal.slice(0,90);
}

function popHousingCapacity(){
 let homes=0;
 for(const id of g.city.lots)if(id==="home")homes++;
 return 120+homes*350;
}

function popRefreshIndicators(){
 const P=g.population;
 const s=popPrevCityStats();
 P.capacity=popHousingCapacity();
 const jobs=s.jobs+(P.businessJobs||0);
 const jobScore=P.count>0?
  clamp(jobs/Math.max(1,P.count*0.45)*100):60;
 const housingScore=P.capacity>0?
  clamp(115-(P.count/P.capacity)*70):30;
 const services=clamp(25+s.school*18+s.hospital*22+
  s.park*10+s.university*12);
 const taxPenalty=g.nation.founded?
  Math.max(0,(g.nation.tax-15)*1.2):0;
 P.attractiveness=Math.round(clamp(
  jobScore*0.30+housingScore*0.18+services*0.22+
  s.happiness*0.15+g.reputation*0.10+
  (g.life?g.life.satisfaction:55)*0.05-
  (s.power<0?18:0)-taxPenalty
 ));
 P.jobsCapacity=jobs;
 P.servicesScore=Math.round(services);
 return P;
}

function popTargetPopulation(){
 const P=g.population;
 return Math.round(P.capacity*(0.22+0.78*P.attractiveness/100));
}

/* ---------- VIE AUTONOME, JOUR PAR JOUR ---------- */

function popDaily(){
 const P=popEnsure();
 if(!P)return;
 popRefreshIndicators();
 const s=popPrevCityStats();
 const target=popTargetPopulation();
 const gap=target-P.count;

 /* Migration spontanée : personne ne les crée, ils choisissent. */
 let flow=Math.round(gap*0.018+(Math.random()-0.5)*Math.max(2,P.count*0.004));
 const maxFlow=Math.max(3,Math.round(P.capacity*0.02));
 flow=clamp(flow,-maxFlow,maxFlow);
 let arrivals=0,departures=0;
 if(flow>0)arrivals=flow;else departures=-flow;
 if(P.count>P.capacity*1.15){
  departures+=Math.max(1,Math.round(P.count*0.004));
 }
 departures=Math.min(departures,Math.max(0,P.count-10));

 /* Naissances et décès naturels. */
 const birthRate=0.00038*(0.8+P.attractiveness/250);
 const deathRate=0.00022*(s.hospital?0.75:1.15);
 const births=Math.random()<P.count*birthRate%1?
  Math.ceil(P.count*birthRate):Math.floor(P.count*birthRate);
 const deaths=Math.min(P.count,
  Math.random()<P.count*deathRate%1?
  Math.ceil(P.count*deathRate):Math.floor(P.count*deathRate));

 P.count=Math.max(5,P.count+arrivals-departures+births-deaths);
 P.arrivals+=arrivals;P.departures+=departures;
 P.births+=births;P.deaths+=deaths;
 P.lastArrivals=arrivals;P.lastDepartures=departures;
 P.lastBirths=births;P.lastDeaths=deaths;
 P.families=Math.max(5,Math.round(P.count/3.8));

 /* Échantillon individuel : les citoyens nommés vivent aussi. */
 popSyncCitizens(arrivals,departures,births,deaths);

 /* Entreprises créées par les habitants eux-mêmes. */
 const businessTarget=Math.floor(P.count/420);
 if(P.businesses<businessTarget&&Math.random()<0.25){
  P.businesses++;
  const owner=lifeName();
  popJournal("🏪 "+owner+" ouvre sa propre entreprise dans "+
   g.city.name+" (entreprise locale n°"+P.businesses+").");
 }else if(P.businesses>businessTarget+2&&Math.random()<0.08){
  P.businesses--;
  popJournal("📉 Une entreprise locale ferme faute de clients. "+
   "Les habitants s'adaptent d'eux-mêmes.");
 }
 P.businessJobs=P.businesses*8;

 /* Quartiers qui évoluent selon la vie réelle. */
 for(const d of P.districts){
  const drift=(P.attractiveness-50)/900+(Math.random()-0.5)*0.35;
  d.mood=clamp(d.mood+drift);
  d.level=clamp(d.level+(d.mood>65?0.004:d.mood<35?-0.004:0),1,5);
 }

 /* Demandes autonomes des habitants. */
 popUpdateDemands(s);

 /* Satisfaction : elle suit la réalité, pas un bouton. */
 if(g.life){
  const goal=clamp((P.attractiveness+s.happiness)/2);
  g.life.satisfaction=Math.round(
   g.life.satisfaction+(goal-g.life.satisfaction)*0.03);
 }

 /* Revenus du commerce local, une fois par semaine. */
 if((g.day||1)%7===0){
  P.lastCommerce=P.businesses*1200;
  if(P.lastCommerce>0)g.cash+=P.lastCommerce;
  popWeeklyJournal(arrivals,departures);
 }
}

function popSyncCitizens(arrivals,departures,births,deaths){
 const L=g.life;
 if(!L||!Array.isArray(L.citizens))return;
 /* Vieillissement lent de l'échantillon. */
 if(Math.random()<0.02){
  for(const c of L.citizens){
   if(Math.random()<0.3)c.age++;
   if(c.age>82&&Math.random()<0.2){
    const old=c.name;
    Object.assign(c,lifeMakeCitizen());
    popJournal("🕊️ "+old+" s'est éteint entouré des siens. "+
     c.name+" arrive en ville et prend un logement libre.");
   }
   if(Math.random()<0.03){
    c.job=lifePick(LIFE_JOBS);
   }
  }
 }
 if(arrivals>0&&Math.random()<0.5){
  const c=lifeMakeCitizen();
  L.citizens[random(0,L.citizens.length-1)]=c;
  popJournal("🧳 "+c.name+", "+c.job+", s'installe à "+g.city.name+
   " de sa propre initiative. La ville l'a attiré.");
 }
 if(departures>2&&Math.random()<0.4){
  const c=L.citizens[random(0,L.citizens.length-1)];
  popJournal("👋 "+c.name+" quitte la ville pour tenter sa chance ailleurs. "+
   "Améliore les services et l'emploi pour retenir les habitants.");
 }
 if(births>0&&Math.random()<0.35){
  popJournal("👶 Une naissance dans une famille de "+g.city.name+
   ". La population grandit naturellement.");
 }
}

function popUpdateDemands(s){
 const P=g.population;
 const wanted=[];
 if(P.count>250&&!s.school)wanted.push(["🏫","Une école pour les enfants"]);
 if(P.count>500&&!s.hospital)wanted.push(["🏥","Un hôpital de proximité"]);
 if(P.count>350&&!s.park)wanted.push(["🌳","Un parc pour respirer"]);
 if(s.power<0)wanted.push(["⚡","De l'électricité stable"]);
 if(P.count>P.capacity*0.9)wanted.push(["🏘️","Plus de logements"]);
 if(P.jobsCapacity<P.count*0.3)wanted.push(["💼","Plus d'emplois locaux"]);
 for(const [icon,text] of wanted){
  if(!P.demands.some(d=>d.text===text)){
   P.demands.push({icon,text,sinceDay:g.day||1});
   popJournal(icon+" Les habitants demandent : "+text.toLowerCase()+".");
  }
 }
 P.demands=P.demands.filter(d=>
  wanted.some(w=>w[1]===d.text)).slice(0,6);
}

function popWeeklyJournal(arrivals,departures){
 const P=g.population;
 const net=P.lastArrivals-P.lastDepartures;
 if(Math.abs(net)>=3||P.lastBirths||P.lastDeaths){
  popJournal("📊 Cette semaine à "+g.city.name+" : "+
   P.count.toLocaleString("fr-FR")+" habitants, "+
   (net>=0?"+":"")+net+" solde migratoire, "+
   P.lastBirths+" naissance(s), "+P.lastDeaths+" décès. "+
   "Attractivité : "+P.attractiveness+"/100.");
 }
 const lifeEvents=[
  "🚌 Les bus du matin sont pleins : la ville se réveille tôt.",
  "🧺 Jour de marché : les commerçants locaux font de bonnes affaires.",
  "⚽ Les jeunes du quartier organisent un tournoi entre quartiers.",
  "🎶 Une fête de quartier s'improvise, les voisins se connaissent mieux.",
  "🚲 De plus en plus d'habitants circulent à vélo dans le centre.",
  "📚 Les enfants réclament une bibliothèque de quartier.",
  "🌧️ La pluie ralentit la ville, les cafés se remplissent."
 ];
 if(Math.random()<0.6)popJournal(lifePick(lifeEvents));
}

/* ---------- PANNEAUX VILLE / CITOYENS ---------- */

function popPanel(){
 const P=popEnsure();
 const net=P.lastArrivals-P.lastDepartures;
 return `
 <div class="card pop-panel">
  <h3>🏘️ Une ville qui vit toute seule</h3>
  <p class="muted">Les habitants arrivent, partent, naissent et créent
  leurs entreprises <b>d'eux-mêmes</b>. Tu ne fabriques personne :
  tu gouvernes — bâtiments, services, emploi — et la population
  répond à l'attractivité réelle de ta ville.</p>
  <div class="grid">
   ${block("Habitants",P.count.toLocaleString("fr-FR"),
     "Capacité de logement : "+P.capacity.toLocaleString("fr-FR"),"green")}
   ${block("Attractivité",P.attractiveness+"/100",
     "Emploi, logement, services, bonheur","gold")}
   ${block("Solde migratoire (hier)",(net>=0?"+":"")+net,
     P.lastArrivals+" arrivée(s) · "+P.lastDepartures+" départ(s)",
     net>=0?"green":"red")}
   ${block("Naissances / décès (hier)",
     P.lastBirths+" / "+P.lastDeaths,"Évolution naturelle","blue")}
   ${block("Entreprises locales",P.businesses,
     P.businessJobs+" emplois créés par les habitants","gold")}
   ${block("Familles",P.families.toLocaleString("fr-FR"),
     "Foyers vivant dans la ville","blue")}
  </div>
  ${bar("Attractivité de la ville",P.attractiveness)}
  ${bar("Occupation des logements",
    P.capacity?clamp(P.count/P.capacity*100):0)}
  ${P.demands.length?`<p><b>📣 Demandes des habitants :</b><br>
   ${P.demands.map(d=>d.icon+" "+esc(d.text)).join("<br>")}</p>`:
   `<p class="green">✅ Aucune demande urgente : les habitants sont satisfaits de l'essentiel.</p>`}
  <h3 style="margin-top:14px">Quartiers</h3>
  ${P.districts.map(d=>`
   <div class="item"><b>${esc(d.name)}</b>
    <small class="muted">· niveau ${d.level.toFixed(1)} · ambiance ${Math.round(d.mood)}/100</small>
    ${bar("Ambiance",d.mood)}</div>`).join("")}
  <h3 style="margin-top:14px">📰 Journal de la ville</h3>
  ${P.journal.slice(0,12).map(x=>`
   <div class="item"><small class="blue">JOUR ${x.day}</small>
   <div>${esc(x.text)}</div></div>`).join("")||
   "<p class='muted'>La ville commence à vivre…</p>"}
 </div>`;
}

/* ---------- OBJECTIFS GUIDÉS / TUTORIEL ---------- */

function popObjectives(){
 const P=popEnsure();
 const lots=g.city.lots;
 return [
  [g.products.length>0,"Crée ton premier produit","products"],
  [g.workers>0,"Recrute ton premier employé","team"],
  [lots.includes("home"),"Construis des résidences : les habitants viendront d'eux-mêmes","city"],
  [lots.includes("school")||lots.includes("hospital"),"Ajoute un service (école ou hôpital)","city"],
  [P.count>=500,"Atteins 500 habitants autonomes","citizens"],
  [g.tech&&g.tech.ais.length>0,"Crée ta première intelligence artificielle","ai"],
  [g.nation.founded,"Fonde ta nation quand ta ville sera prête","nation"]
 ];
}

function popObjectivesCard(){
 const list=popObjectives();
 const done=list.filter(x=>x[0]).length;
 const next=list.find(x=>!x[0]);
 return `
 <div class="card pop-objectives" style="margin-bottom:15px">
  <div class="between"><h3>🎯 Ton parcours</h3>
  <span class="tag">${done}/${list.length}</span></div>
  ${bar("Progression",done/list.length*100)}
  ${next?`<p>Prochaine étape : <b>${esc(next[1])}</b></p>
   <button onclick="go('${next[2]}')">Y aller →</button>`:
   `<p class="green">🏆 Tous les grands objectifs sont atteints. Continue à faire grandir ton empire !</p>`}
  ${g.ui.tutorialDone?"":`
  <p class="muted" style="margin-top:10px">💡 En haut de l'écran :
  <b>Ville</b> pour ta cité autonome, <b>Empire</b> pour tes affaires,
  <b>Monde</b> pour l'international, <b>Vie</b> pour ta famille,
  <b>Plus</b> pour le reste. Aucune option n'a disparu.</p>
  <button class="secondary" onclick="popDismissTutorial()">J'ai compris</button>`}
 </div>`;
}

function popDismissTutorial(){
 popEnsure();
 g.ui.tutorialDone=true;
 save();render();
}

/* ---------- À PROPOS / CONFIDENTIALITÉ ---------- */

function popAboutView(){
 return `
 <h1>ℹ️ À propos de DOMINIA</h1>
 <div class="card">
  <h3>🎮 Le jeu</h3>
  <p>DOMINIA est une simulation de vie, d'entreprise et de pouvoir :
  construis ton empire, gouverne une ville dont les habitants vivent
  de façon autonome, crée des intelligences artificielles, pars à la
  conquête de l'espace et fonde ta nation.</p>
  <p class="muted">Version interface bannière · Simulation fictive : tous les
  montants, pays et personnages sont des éléments de jeu.</p>
 </div>
 <div class="card" style="margin-top:15px">
  <h3>🔒 Confidentialité</h3>
  <p>Ta partie est enregistrée <b>uniquement sur ton appareil</b>
  (stockage local du navigateur). DOMINIA ne collecte aucune donnée
  personnelle, n'envoie rien sur un serveur, ne contient ni publicité
  ni achat réel. Effacer les données du navigateur efface la partie :
  pense à exporter ta sauvegarde dans Paramètres.</p>
 </div>
 <div class="card" style="margin-top:15px">
  <h3>👨‍👩‍👧 Contenu</h3>
  <p>Jeu de gestion et de stratégie sans violence graphique, sans
  contenu pour adultes et sans argent réel. Les décisions politiques
  et économiques sont fictives et simplifiées pour le jeu.</p>
 </div>
 <div class="card" style="margin-top:15px">
  <h3>📱 Installation</h3>
  <p>DOMINIA peut s'ajouter à ton écran d'accueil depuis le menu du
  navigateur (« Ajouter à l'écran d'accueil » / « Installer
  l'application ») et fonctionne ensuite hors connexion.</p>
  <div class="row">
   <button onclick="go('city')">🏙️ Ma ville autonome</button>
   <button class="secondary" onclick="go('settings')">⚙️ Paramètres</button>
  </div>
 </div>`;
}

/* ---------- INTERFACE MODERNISÉE ---------- */

function popInjectCss(){
 if(popCssDone)return;
 popCssDone=true;
 const style=document.createElement("style");
 style.textContent=`
 :root{--radius:18px}
 body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
 button{min-height:44px;border-radius:13px}
 button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{
  outline:3px solid var(--gold);outline-offset:2px}
 .card{border-radius:var(--radius);box-shadow:0 10px 30px #0003}
 header{position:sticky;top:0;z-index:20;backdrop-filter:blur(8px)}
 .pop-hud{display:flex;gap:8px;flex-wrap:wrap;width:100%}
 .pop-pill{background:var(--panel2);border:1px solid var(--line);
  border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700}
 aside nav .pop-cat-head{margin:16px 10px 4px;font-size:11px;
  letter-spacing:2px;color:var(--gold);font-weight:800}
 nav button{min-height:44px;border-radius:12px}
 .pop-bottombar{display:none}
 .pop-tray{display:none}
 .pop-panel{border-color:#2b5c65;margin-bottom:15px}
 .pop-objectives{border-color:#695330}
 .startbox{border-radius:28px}
 @media(max-width:800px){
  aside{display:none}
  .layout{display:block}
  .content{padding:14px 14px 150px}
  header{padding:12px 14px}
  .pop-bottombar{display:flex;position:fixed;left:0;right:0;bottom:0;
   z-index:60;background:#0c1628f2;border-top:1px solid var(--line);
   padding:6px 4px calc(6px + env(safe-area-inset-bottom));
   backdrop-filter:blur(10px)}
  .pop-bottombar button{flex:1;background:transparent;color:var(--muted);
   display:flex;flex-direction:column;align-items:center;gap:1px;
   font-size:11px;padding:7px 2px;min-height:52px;position:relative}
  .pop-bottombar button .pop-ico{font-size:21px;line-height:1}
  .pop-bottombar button.active{background:#163b3a;color:var(--green)}
  .pop-badge{position:absolute;top:2px;right:calc(50% - 20px);
   background:var(--red);color:#fff;border-radius:999px;
   font-size:10px;min-width:17px;height:17px;line-height:17px;padding:0 4px}
  .pop-tray{display:flex;gap:8px;overflow-x:auto;position:fixed;
   left:0;right:0;bottom:calc(66px + env(safe-area-inset-bottom));
   z-index:59;padding:8px 10px;background:#0c1628e6;
   border-top:1px solid var(--line);scrollbar-width:none}
  .pop-tray button{flex:0 0 auto;background:var(--panel2);color:var(--text);
   border:1px solid var(--line);font-size:13px;padding:9px 13px;position:relative}
  .pop-tray button.active{background:var(--green);color:#09251e}
  .pop-new{color:var(--gold);font-size:10px;font-weight:900}
  .toast{bottom:150px}
 }
 @media(prefers-reduced-motion:reduce){
  *{transition:none!important;animation:none!important}
 }
 `;
 document.head.appendChild(style);
}

function popCategoryOf(pageId){
 for(const [id,,,items] of POP_CATEGORIES){
  if(items.includes(pageId))return id;
 }
 return "plus";
}

function popPageTitle(pageId){
 const found=pages.find(p=>p[0]===pageId);
 return found?found[1]:pageId;
}

function popTrayHtml(catId){
 const cat=POP_CATEGORIES.find(c=>c[0]===catId)||POP_CATEGORIES[0];
 return cat[3].map(id=>`
  <button class="${page===id?"active":""}" onclick="go('${id}')">
   ${esc(popPageTitle(id))}
   ${!g.ui.seen[id]&&["city","citizens","about"].includes(id)?
    '<span class="pop-new"> NOUVEAU</span>':""}
  </button>`).join("");
}

function popSelectCategory(catId){
 popUiCategory=catId;
 document.querySelectorAll(".pop-bottombar button").forEach(b=>{
  b.classList.toggle("active",b.dataset.cat===catId);
 });
 const tray=document.getElementById("popTray");
 if(tray)tray.innerHTML=popTrayHtml(catId);
}

function popUiEnhance(){
 if(!g)return;
 popInjectCss();
 popEnsure();
 popUiCategory=popCategoryOf(page);

 /* Titres de catégories dans le menu latéral (ordinateur). */
 const nav=document.querySelector("aside nav");
 if(nav&&!nav.querySelector(".pop-cat-head")){
  const buttons=[...nav.querySelectorAll("button")];
  for(const [catId,icon,label,items] of POP_CATEGORIES){
   const first=buttons[pages.findIndex(p=>p[0]===items[0])];
   if(first){
    const head=document.createElement("div");
    head.className="pop-cat-head";
    head.textContent=(icon+" "+label).toUpperCase();
    nav.insertBefore(head,first);
   }
  }
 }

 /* En-tête ressources toujours visibles. */
 const header=document.querySelector("header");
 if(header&&!header.querySelector(".pop-hud")){
  const P=g.population;
  const hud=document.createElement("div");
  hud.className="pop-hud";
  hud.innerHTML=
   `<span class="pop-pill">🏘️ ${P.count.toLocaleString("fr-FR")} habitants</span>`+
   `<span class="pop-pill">😊 Bonheur ${Math.round(g.happiness)} %</span>`+
   `<span class="pop-pill">⭐ Réputation ${Math.round(g.reputation)}</span>`+
   (P.demands.length?
    `<span class="pop-pill">📣 ${P.demands.length} demande(s) des habitants</span>`:"");
  header.appendChild(hud);
 }

 /* Barre du bas mobile + rangée d'options de la catégorie. */
 const layout=document.querySelector(".layout");
 if(layout&&!document.getElementById("popBottomBar")){
  const demands=g.population.demands.length;
  const tray=document.createElement("div");
  tray.id="popTray";
  tray.className="pop-tray";
  tray.innerHTML=popTrayHtml(popUiCategory);
  const bar=document.createElement("div");
  bar.id="popBottomBar";
  bar.className="pop-bottombar";
  bar.innerHTML=POP_CATEGORIES.map(([id,icon,label])=>`
   <button data-cat="${id}" class="${popUiCategory===id?"active":""}"
    onclick="popSelectCategory('${id}')">
    <span class="pop-ico">${icon}</span>${label}
    ${id==="ville"&&demands?`<span class="pop-badge">${demands}</span>`:""}
   </button>`).join("");
  layout.appendChild(tray);
  layout.appendChild(bar);
 }

 /* Panneau autonomie aussi dans l'onglet Citoyens. */
 if(page==="citizens"){
  const content=document.querySelector(".content");
  if(content&&!content.querySelector(".pop-panel")){
   const div=document.createElement("div");
   div.innerHTML=popPanel();
   content.prepend(div.firstElementChild);
  }
 }
}

/* ---------- VALIDATION SAUVEGARDE ---------- */

function popValid(P,ui){
 const num=x=>typeof x==="number"&&Number.isFinite(x);
 const text=x=>typeof x==="string";
 if(P!==undefined&&P!==null){
  if(!P||typeof P!=="object"||Array.isArray(P))return false;
  if(!["count","capacity","attractiveness","arrivals","departures",
   "births","deaths","businesses","businessJobs","families"]
   .every(k=>num(P[k])&&P[k]>=0&&P[k]<100000000))return false;
  if(!Array.isArray(P.journal)||P.journal.length>200||
   !P.journal.every(x=>x&&num(x.day)&&text(x.text)))return false;
  if(!Array.isArray(P.demands)||P.demands.length>20||
   !P.demands.every(x=>x&&text(x.icon)&&text(x.text)))return false;
  if(!Array.isArray(P.districts)||P.districts.length!==6||
   !P.districts.every(d=>d&&text(d.name)&&num(d.mood)&&num(d.level))){
   return false;
  }
 }
 if(ui!==undefined&&ui!==null){
  if(!ui||typeof ui!=="object"||Array.isArray(ui))return false;
  if(typeof ui.tutorialDone!=="boolean")return false;
  if(!ui.seen||typeof ui.seen!=="object"||Array.isArray(ui.seen)){
   return false;
  }
 }
 return true;
}

/* ---------- INTÉGRATION AU MOTEUR ---------- */

const popPrevCityStats=cityStats;
const popPrevCityView=cityView;
const popPrevDashboard=dashboard;
const popPrevSettings=settingsView;
const popPrevRender=render;
const popPrevValidSave=validSave;
const popPrevSave=save;
const popPrevNewGame=newGame;
const popPrevGo=go;
const popPrevStartScreen=startScreen;
const popPrevTechSimulateDay=techSimulateDay;
const popPrevDrawCity=drawCity;

cityStats=function(){
 const s=popPrevCityStats();
 if(g&&g.population&&typeof g.population.count==="number"){
  s.pop=Math.round(g.population.count);
  s.jobs+=g.population.businessJobs||0;
 }
 return s;
};

techSimulateDay=function(){
 popPrevTechSimulateDay();
 popDaily();
};

cityView=function(){
 popEnsure();
 return popPanel()+popPrevCityView();
};

dashboard=function(){
 popEnsure();
 return popObjectivesCard()+popPrevDashboard();
};

settingsView=function(){
 return popPrevSettings()+`
 <div class="card" style="margin-top:15px">
  <h3>🏘️ Ville autonome et interface</h3>
  <p>Ta population vit d'elle-même : arrivées, départs, naissances,
  familles et entreprises locales selon l'attractivité de ta ville.
  L'interface regroupe toutes les options en 5 catégories
  (Ville, Empire, Monde, Vie, Plus) sans rien supprimer.</p>
  <div class="row">
   <button onclick="go('city')">Ma ville autonome</button>
   <button class="secondary" onclick="go('about')">À propos et confidentialité</button>
  </div>
 </div>`;
};

go=function(p){
 if(g){
  popEnsure();
  g.ui.seen[p]=true;
 }
 popPrevGo(p);
};

save=function(){
 if(g)popEnsure();
 return popPrevSave();
};

validSave=function(data){
 try{
  if(!popPrevValidSave(data))return false;
  return popValid(data.population,data.ui);
 }catch(e){
  return false;
 }
};

newGame=function(){
 popPrevNewGame();
 if(g){
  popEnsure();
  save();
  render();
 }
};

startScreen=function(){
 popPrevStartScreen();
 popInjectCss();
 const box=document.querySelector(".startbox");
 if(box&&!box.querySelector(".pop-start-note")){
  const note=document.createElement("div");
  note.className="pop-start-note";
  note.innerHTML=`
   <p class="muted">🏙️ Ville autonome · 🤖 Intelligences artificielles ·
   🚀 Espace · 🌍 Diplomatie · 👨‍👩‍👧 Famille et succession</p>
   <p class="muted">🔒 Partie enregistrée uniquement sur ton appareil.
   Aucune donnée collectée, aucun achat réel, jouable hors connexion.</p>`;
  box.appendChild(note);
 }
};

/* Piétons et circulation proportionnels à la population réelle. */
drawCity=function(time){
 popPrevDrawCity(time);
 if(!g||!g.population)return;
 const canvas=document.getElementById("dominiaCityCanvas");
 if(!canvas)return;
 const ctx=canvas.getContext("2d");
 if(!ctx)return;
 const W=canvas.width,H=canvas.height;
 const count=Math.min(90,Math.round(g.population.count/45));
 const t=reducedMotion?0:time*0.02;
 ctx.fillStyle=manualNight?"#ffe9b0":"#12374c";
 for(let i=0;i<count;i++){
  const road=i%7;
  const along=((t*(0.6+(i%5)*0.17)+i*67)%430)-215;
  const x=W/2+(i%2? (road-3)*62 : along);
  const y=H*0.52+(i%2? along*0.49 : (road-3)*30);
  ctx.beginPath();
  ctx.arc(x,y,2.6,0,Math.PI*2);
  ctx.fill();
 }
 ctx.font="bold 15px Arial";
 ctx.fillText("🏘️ "+g.population.count.toLocaleString("fr-FR")+
  " habitants · attractivité "+g.population.attractiveness+"/100",22,84);
};

(function popInsertPages(){
 const idx=pages.findIndex(p=>p[0]==="settings");
 const at=idx>=0?idx:pages.length;
 pages.splice(at,0,["about","ℹ️ À propos"]);
})();

render=function(){
 if(!g){
  startScreen();
  return;
 }
 popEnsure();
 if(page!=="about"){
  popPrevRender();
 }else{
  page="home";
  try{
   popPrevRender();
  }finally{
   page="about";
  }
  const content=document.querySelector(".content");
  if(content){
   content.innerHTML=
    (saveWarning?
     `<div class="notice">Sauvegarde locale indisponible.</div>`:"")+
    popAboutView();
  }
  const buttons=document.querySelectorAll("nav button");
  buttons.forEach((button,i)=>{
   button.classList.toggle(
    "active",
    pages[i]&&pages[i][0]==="about"
   );
  });
 }
 popUiEnhance();
};
