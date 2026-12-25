"use strict";

/*
 DOMINIA LIFE EDITION — Étape 1 (2026-12-25)
 Extension chargée après city3d.js, avant bootWorld().
 Ajoute : personnages avec personnalité, famille et succession,
 diplomatie avancée, population individuelle, intelligence des
 entreprises concurrentes, exploration spatiale, continent
 personnalisable, export/import de sauvegarde par texte.
 État sauvegardé dans g.life ; les anciennes parties sans g.life
 sont migrées en douceur (valeurs par défaut).
 Tous les noms globaux sont préfixés « life » / « LIFE ».
*/

const LIFE_VERSION = 1;

const LIFE_FIRST_NAMES = [
 "Aïcha","Kofi","Mariam","Yao","Fatou","Kwame","Ama","Ibrahim",
 "Grace","Emmanuel","Blessing","Samuel","Nadia","Chidi","Akosua",
 "Moussa","Efua","Jean","Comfort","Daniel","Ruth","Paul","Esther",
 "Joseph","Mercy","David","Sarah","Michael","Joy","Peter","Faith",
 "Kossi","Afi","Komlan","Emefa","Yaw","Adjoa","Sena","Koffi"
];

const LIFE_LAST_NAMES = [
 "Mensah","Diallo","Okafor","Traoré","Adeyemi","Ndiaye","Boateng",
 "Camara","Eze","Touré","Asante","Bello","Sow","Owusu","Kane",
 "Agbeko","Lawson","Amevor","Gbedemah","Kpodar","Adjovi","Hounsou"
];

const LIFE_TRAITS = [
 "ambitieux","loyal","prudent","créatif","charismatique",
 "travailleur","généreux","méfiant","visionnaire","calme"
];

const LIFE_ROLES = [
 ["Directeur financier","💼"],
 ["Directrice commerciale","📈"],
 ["Conseiller stratégique","🧭"],
 ["Maire de la ville","🏛️"],
 ["Journaliste influent","📰"],
 ["Banquier partenaire","🏦"],
 ["Ministre de l'Économie","🏛️"],
 ["Ministre de la Santé","🏥"],
 ["Chef d'entreprise rival","⚔️"],
 ["Investisseur providentiel","💎"]
];

const LIFE_JOBS = [
 "commerçant","enseignante","chauffeur","infirmière","artisan",
 "agriculteur","couturière","mécanicien","vendeuse","fonctionnaire",
 "pêcheur","coiffeuse","électricien","boulanger","étudiante",
 "maçon","pharmacienne","taximan","restauratrice","informaticien"
];

const LIFE_COUNTRY_TYPES = [
 "pacifique","commerçant","fier","expansionniste"
];

const LIFE_FLAGS = ["🏳️","🦁","🌍","⭐","🌴","🔥","👑","🦅","🌊","☀️"];
const LIFE_COLORS = [
 ["#34deb0","Vert Dominia"],["#ffce70","Or"],["#6aa9ff","Bleu"],
 ["#ff7c8b","Rouge"],["#b294d9","Violet"],["#ff9f43","Orange"]
];

const LIFE_BONUSES = {
 commerce:{name:"Commerce",desc:"+ demande du marché chaque semaine"},
 science:{name:"Science",desc:"+ points de recherche chaque semaine"},
 bonheur:{name:"Bonheur",desc:"+ bonheur et satisfaction des citoyens"},
 agriculture:{name:"Agriculture",desc:"+ revenus agricoles chaque semaine"}
};

let lifeSelectedCountry = "GH";
let lifeExportCache = "";

function lifePick(arr){
 return arr[random(0,arr.length-1)];
}

function lifeName(){
 return lifePick(LIFE_FIRST_NAMES)+" "+lifePick(LIFE_LAST_NAMES);
}

function lifeTraits(){
 const a=lifePick(LIFE_TRAITS);
 let b=lifePick(LIFE_TRAITS);
 if(b===a)b=lifePick(LIFE_TRAITS);
 return [a,b];
}

function lifeLog(text){
 const L=g.life;
 L.journal.unshift({week:g.week,text});
 L.journal=L.journal.slice(0,80);
 log(text);
}

function lifeMakePerson(role,icon){
 return {
  id:g.life.nextPersonId++,
  name:lifeName(),
  role,icon,
  traits:lifeTraits(),
  mood:random(45,75),
  relation:random(-10,35),
  influence:random(30,90),
  age:random(28,62),
  lastActionWeek:0
 };
}

function lifeMakeCitizen(){
 const job=lifePick(LIFE_JOBS);
 return {
  name:lifeName(),
  job,
  income:random(35,220)*1000,
  satisfaction:random(40,75),
  age:random(19,68)
 };
}

function lifeFresh(){
 return {
  version:LIFE_VERSION,
  nextPersonId:1,
  people:[],
  family:{
   partner:null,
   candidates:[],
   children:[],
   heirId:null,
   generation:1,
   bornWeek:1,
   marriedWeek:0
  },
  diplomacy:{},
  citizens:[],
  satisfaction:55,
  rivalJournal:[],
  space:{
   agency:false,
   rockets:0,
   telecom:0,
   weather:0,
   station:false,
   missions:0,
   successes:0,
   prestige:0,
   lastIncome:0
  },
  continent:{
   name:"",
   flag:"🌍",
   color:"#34deb0",
   bonus:"",
   bonusWeek:0
  },
  journal:[]
 };
}

function lifeEnsure(){
 if(!g)return null;
 ensureWorld();

 if(!g.life||typeof g.life!=="object"){
  g.life=lifeFresh();
 }
 const L=g.life;
 const fresh=lifeFresh();

 for(const k of Object.keys(fresh)){
  if(L[k]===undefined)L[k]=fresh[k];
 }
 if(!Array.isArray(L.people))L.people=[];
 if(!Array.isArray(L.citizens))L.citizens=[];
 if(!Array.isArray(L.journal))L.journal=[];
 if(!Array.isArray(L.rivalJournal))L.rivalJournal=[];
 if(!L.diplomacy||typeof L.diplomacy!=="object")L.diplomacy={};
 if(!L.family||typeof L.family!=="object")L.family=fresh.family;
 if(!Array.isArray(L.family.children))L.family.children=[];
 if(!Array.isArray(L.family.candidates))L.family.candidates=[];
 if(!L.space||typeof L.space!=="object")L.space=fresh.space;
 if(!L.continent||typeof L.continent!=="object")L.continent=fresh.continent;
 if(typeof L.nextPersonId!=="number"||L.nextPersonId<1)L.nextPersonId=1;
 if(typeof L.satisfaction!=="number")L.satisfaction=55;

 if(!L.people.length){
  for(const [role,icon] of LIFE_ROLES){
   L.people.push(lifeMakePerson(role,icon));
  }
 }
 if(!L.citizens.length){
  for(let i=0;i<24;i++)L.citizens.push(lifeMakeCitizen());
 }
 if(!L.continent.name){
  L.continent.name=
   (g.world.territory&&g.world.territory.name)||
   (g.nation&&g.nation.name)||"Novaterra";
 }
 return L;
}

function lifePlayerAge(){
 const L=g.life;
 return 22+Math.floor((g.week-(L.family.bornWeek||1))/52);
}

function lifeRelationLabel(v){
 if(v>=60)return "Allié fidèle";
 if(v>=30)return "Ami";
 if(v>=5)return "Correcte";
 if(v>=-20)return "Distante";
 if(v>=-50)return "Tendue";
 return "Hostile";
}

function lifeMoodLabel(v){
 if(v>=75)return "😄 Excellent";
 if(v>=55)return "🙂 Bon";
 if(v>=40)return "😐 Neutre";
 if(v>=25)return "😟 Mauvais";
 return "😠 Furieux";
}

/* ---------- PERSONNAGES AVEC PERSONNALITÉ ---------- */

function lifePerson(id){
 return g.life.people.find(p=>p.id===id);
}

function lifePersonAct(id,kind){
 const p=lifePerson(id);
 if(!p)return;
 if(p.lastActionWeek===g.week){
  return notify("Tu as déjà interagi avec "+p.name+" cette semaine.",true);
 }
 p.lastActionWeek=g.week;

 if(kind==="compliment"){
  const gain=p.traits.includes("charismatique")?4:7;
  p.relation=clamp(p.relation+gain,-100,100);
  p.mood=clamp(p.mood+6);
  finish(p.name+" apprécie ton attention. Relation +"+gain+".");
 }
 if(kind==="cadeau"){
  const cost=50000;
  if(g.personal<cost)return notify("Il faut "+money(cost)+" personnels.",true);
  g.personal-=cost;
  const gain=p.traits.includes("généreux")?8:13;
  p.relation=clamp(p.relation+gain,-100,100);
  p.mood=clamp(p.mood+10);
  finish("Cadeau offert à "+p.name+". Relation +"+gain+".");
 }
 if(kind==="negocier"){
  let chance=.45+p.relation/250;
  if(p.traits.includes("prudent"))chance-=.12;
  if(p.traits.includes("loyal"))chance+=.12;
  if(p.traits.includes("ambitieux"))chance-=.06;
  if(Math.random()<chance){
   const gain=Math.round(60000+p.influence*2500);
   g.cash+=gain;
   p.relation=clamp(p.relation+4,-100,100);
   lifeLog("🤝 Négociation réussie avec "+p.name+" ("+p.role+") : +"+money(gain)+".");
   finish("Accord conclu avec "+p.name+" : +"+money(gain)+".");
  }else{
   p.relation=clamp(p.relation-7,-100,100);
   p.mood=clamp(p.mood-8);
   finish(p.name+" refuse ta proposition. Relation -7.",true);
  }
 }
 if(kind==="critiquer"){
  if(Math.random()<.5){
   g.reputation=clamp(g.reputation+3);
   p.relation=clamp(p.relation-18,-100,100);
   p.mood=clamp(p.mood-15);
   lifeLog("📣 Tu critiques publiquement "+p.name+". Ta réputation monte, la relation chute.");
   finish("Critique publique : réputation +3, relation avec "+p.name+" -18.");
  }else{
   g.reputation=clamp(g.reputation-4);
   p.relation=clamp(p.relation-12,-100,100);
   finish("Ta critique se retourne contre toi : réputation -4.",true);
  }
 }
}

function lifePeopleView(){
 const L=lifeEnsure();
 return `
 <h1>🧑 Personnages</h1>
 <p class="muted">Des personnes réelles de ton univers : chacune a un
 caractère, une humeur et une relation avec toi qui évolue selon tes
 actes. Un allié fidèle peut t'apporter des opportunités ; un ambitieux
 hostile peut te nuire.</p>
 <div class="grid">
 ${L.people.map(p=>`
  <div class="card">
   <h3>${p.icon} ${esc(p.name)}</h3>
   <span class="tag">${esc(p.role)}</span>
   <p style="margin-top:10px">Âge : ${p.age} ans · Influence : ${p.influence}</p>
   <p>Caractère : <b>${esc(p.traits.join(", "))}</b></p>
   <p>Humeur : ${lifeMoodLabel(p.mood)}</p>
   ${bar("Relation : "+lifeRelationLabel(p.relation),(p.relation+100)/2)}
   <div class="row">
    <button class="secondary" onclick="lifePersonAct(${p.id},'compliment')">Complimenter</button>
    <button class="secondary" onclick="lifePersonAct(${p.id},'cadeau')">Cadeau 50 000 F</button>
    <button onclick="lifePersonAct(${p.id},'negocier')">Négocier</button>
    <button class="danger" onclick="lifePersonAct(${p.id},'critiquer')">Critiquer</button>
   </div>
  </div>`).join("")}
 </div>
 <div class="card">
  <h3>📜 Journal de ta vie publique</h3>
  ${L.journal.slice(0,12).map(x=>`
   <div class="item"><small class="blue">SEMAINE ${x.week}</small>
   <div>${esc(x.text)}</div></div>`).join("")||
   "<p class='muted'>Aucun événement pour le moment.</p>"}
 </div>`;
}

/* ---------- FAMILLE ET SUCCESSION ---------- */

function lifeMeetCandidates(){
 const L=lifeEnsure();
 if(L.family.partner)return notify("Tu as déjà un conjoint.",true);
 L.family.candidates=[];
 for(let i=0;i<3;i++){
  L.family.candidates.push({
   id:L.nextPersonId++,
   name:lifeName(),
   traits:lifeTraits(),
   age:random(21,40),
   relation:random(20,55),
   job:lifePick(LIFE_JOBS)
  });
 }
 finish("Trois rencontres possibles. Choisis ton conjoint.");
}

function lifeMarry(id){
 const L=lifeEnsure();
 const c=L.family.candidates.find(x=>x.id===id);
 if(!c||L.family.partner)return;
 const cost=200000;
 if(g.personal<cost)return notify("Mariage : il faut "+money(cost)+" personnels.",true);
 g.personal-=cost;
 L.family.partner={...c,mood:80};
 L.family.candidates=[];
 L.family.marriedWeek=g.week;
 g.happiness=clamp(g.happiness+15);
 lifeLog("💍 "+g.player+" épouse "+c.name+" ("+c.job+").");
 finish("Félicitations ! Tu es marié à "+c.name+".");
}

function lifeHaveChild(){
 const L=lifeEnsure();
 if(!L.family.partner)return notify("Il te faut d'abord un conjoint.",true);
 if(L.family.children.length>=6)return notify("Famille déjà très grande (6 enfants).",true);
 const cost=100000;
 if(g.personal<cost)return notify("Naissance et premiers soins : "+money(cost)+" personnels.",true);
 g.personal-=cost;
 const child={
  id:L.nextPersonId++,
  name:lifePick(LIFE_FIRST_NAMES),
  bornWeek:g.week,
  traits:lifeTraits(),
  education:0,
  relation:70
 };
 L.family.children.push(child);
 if(!L.family.heirId)L.family.heirId=child.id;
 g.happiness=clamp(g.happiness+10);
 lifeLog("👶 Naissance de "+child.name+", enfant de "+g.player+" et "+L.family.partner.name+".");
 finish("Bienvenue à "+child.name+" !");
}

function lifeChildAge(c){
 return Math.floor((g.week-c.bornWeek)/52);
}

function lifeEducate(id){
 const L=lifeEnsure();
 const c=L.family.children.find(x=>x.id===id);
 if(!c)return;
 const cost=75000;
 if(g.personal<cost)return notify("Éducation : "+money(cost)+" personnels.",true);
 g.personal-=cost;
 c.education=clamp(c.education+12);
 c.relation=clamp(c.relation+5,-100,100);
 finish(c.name+" progresse : éducation "+Math.round(c.education)+" %.");
}

function lifeSetHeir(id){
 const L=lifeEnsure();
 L.family.heirId=id;
 const c=L.family.children.find(x=>x.id===id);
 finish((c?c.name:"Héritier")+" est désigné héritier.");
}

function lifeFamilyView(){
 const L=lifeEnsure();
 const f=L.family;
 return `
 <h1>👨‍👩‍👧 Famille et succession</h1>
 <div class="hero">
  <h2>${esc(g.player)} — ${lifePlayerAge()} ans</h2>
  <p>Génération ${f.generation} · Fortune personnelle : ${money(g.personal)}</p>
  <p class="muted">En vieillissant, le risque de décès augmente.
  Prépare ton héritier : à ta mort, il reprend ton patrimoine et
  la partie continue avec lui.</p>
 </div>

 <div class="card" style="margin-top:16px">
  <h3>💍 Conjoint</h3>
  ${f.partner?`
   <p><b>${esc(f.partner.name)}</b>, ${f.partner.age} ans, ${esc(f.partner.job)}</p>
   <p>Caractère : ${esc(f.partner.traits.join(", "))}</p>
   <p>Humeur : ${lifeMoodLabel(f.partner.mood)}</p>
   ${bar("Relation", (f.partner.relation+100)/2)}`
  :`
   <p class="muted">Tu es célibataire.</p>
   <button onclick="lifeMeetCandidates()">Faire des rencontres</button>
   <div class="grid">
   ${f.candidates.map(c=>`
    <div class="card">
     <h3>${esc(c.name)}</h3>
     <p>${c.age} ans · ${esc(c.job)}</p>
     <p>Caractère : ${esc(c.traits.join(", "))}</p>
     <button onclick="lifeMarry(${c.id})">Épouser — 200 000 F</button>
    </div>`).join("")}
   </div>`}
 </div>

 <div class="card" style="margin-top:16px">
  <h3>👶 Enfants</h3>
  ${f.children.map(c=>`
   <div class="item">
    <b>${esc(c.name)}</b> — ${lifeChildAge(c)} ans
    ${f.heirId===c.id?'<span class="tag">👑 Héritier désigné</span>':""}
    <p>Caractère : ${esc(c.traits.join(", "))} · Éducation : ${Math.round(c.education)} %</p>
    <div class="row">
     <button class="secondary" onclick="lifeEducate(${c.id})">Éduquer — 75 000 F</button>
     <button class="secondary" onclick="lifeSetHeir(${c.id})">Désigner héritier</button>
    </div>
   </div>`).join("")||"<p class='muted'>Aucun enfant pour le moment.</p>"}
  <button onclick="lifeHaveChild()" ${f.partner?"":"disabled"}>
   Avoir un enfant — 100 000 F
  </button>
 </div>`;
}

/* ---------- DIPLOMATIE AVANCÉE ---------- */

function lifeCountryType(code){
 return LIFE_COUNTRY_TYPES[worldNumber(code,7)%4];
}

function lifeDiplo(code){
 const L=lifeEnsure();
 if(!L.diplomacy[code]){
  const m=getMarket(code);
  L.diplomacy[code]={
   relation:m?Math.round((m.confidence-35)/2):0,
   alliance:false,trade:false,embargo:false
  };
 }
 return L.diplomacy[code];
}

function lifeDiploPay(cost){
 if(g.nation.founded&&g.nation.cash>=cost){
  g.nation.cash-=cost;return true;
 }
 if(g.cash>=cost){g.cash-=cost;return true;}
 return false;
}

function lifeDiploAct(code,kind){
 const m=getMarket(code);
 if(!m||code==="TG")return;
 const d=lifeDiplo(code);
 const type=lifeCountryType(code);
 const name=countryName(code);

 if(kind==="aide"){
  const cost=300000;
  if(!lifeDiploPay(cost))return notify("Aide : "+money(cost)+" nécessaires.",true);
  const gain=type==="pacifique"?16:11;
  d.relation=clamp(d.relation+gain,-100,100);
  m.confidence=clamp(m.confidence+6);
  g.reputation=clamp(g.reputation+2);
  lifeLog("🤲 Aide humanitaire envoyée à "+name+". Relation +"+gain+".");
  finish("Aide envoyée à "+name+". Relation : "+Math.round(d.relation)+".");
 }
 if(kind==="commerce"){
  if(d.trade)return notify("Accord commercial déjà actif avec "+name+".",true);
  if(d.embargo)return notify("Embargo en cours : lève-le d'abord.",true);
  const cost=500000;
  let chance=.55+d.relation/200;
  if(type==="commerçant")chance+=.2;
  if(type==="fier")chance-=.15;
  if(Math.random()>chance){
   d.relation=clamp(d.relation-5,-100,100);
   return finish(name+" refuse l'accord commercial pour le moment.",true);
  }
  if(!lifeDiploPay(cost))return notify("Accord : "+money(cost)+" nécessaires.",true);
  d.trade=true;
  d.relation=clamp(d.relation+10,-100,100);
  m.demand=clamp(m.demand+12,35,200);
  m.tax=clamp(m.tax-3,0,60);
  lifeLog("📜 Accord commercial signé avec "+name+" : demande +12, taxes locales -3.");
  finish("Accord commercial signé avec "+name+".");
 }
 if(kind==="alliance"){
  if(d.alliance)return notify("Alliance déjà active avec "+name+".",true);
  if(d.relation<40)return notify("Relation trop faible ("+Math.round(d.relation)+"/40) pour une alliance.",true);
  let chance=.6+d.relation/250;
  if(type==="pacifique")chance+=.15;
  if(type==="expansionniste")chance-=.15;
  if(Math.random()>chance){
   return finish(name+" hésite et reporte l'alliance.",true);
  }
  const cost=1000000;
  if(!lifeDiploPay(cost))return notify("Alliance : "+money(cost)+" nécessaires.",true);
  d.alliance=true;
  d.relation=clamp(d.relation+12,-100,100);
  m.stability=clamp(m.stability+8);
  g.world.defense.readiness=clamp(g.world.defense.readiness+5);
  lifeLog("🛡️ Alliance défensive signée avec "+name+".");
  finish("Alliance signée avec "+name+" !");
 }
 if(kind==="embargo"){
  if(d.embargo){
   d.embargo=false;
   d.relation=clamp(d.relation+6,-100,100);
   lifeLog("🕊️ Embargo levé contre "+name+".");
   return finish("Embargo levé contre "+name+".");
  }
  d.embargo=true;
  d.trade=false;
  d.alliance=false;
  d.relation=clamp(d.relation-25,-100,100);
  m.demand=clamp(m.demand-20,35,200);
  m.stability=clamp(m.stability-6);
  lifeLog("🚫 Embargo décrété contre "+name+" : ses importations chutent.");
  finish("Embargo contre "+name+". Relation : "+Math.round(d.relation)+".");
 }
 if(kind==="tension"){
  d.relation=clamp(d.relation-15,-100,100);
  g.world.defense.readiness=clamp(g.world.defense.readiness+4);
  if(g.nation.founded)g.nation.popularity=clamp(g.nation.popularity+2);
  if(type==="expansionniste"&&Math.random()<.35){
   m.stability=clamp(m.stability-10);
   lifeLog("⚠️ "+name+" répond à la tension par des manœuvres militaires. Sa stabilité chute.");
   return finish("Tension déclarée. "+name+" riposte : stabilité en baisse.",true);
  }
  lifeLog("⚠️ Déclaration de tension envers "+name+". Préparation défensive renforcée.");
  finish("Tension déclarée envers "+name+".");
 }
}

function lifeDiplomacyView(){
 const L=lifeEnsure();
 const w=g.world;
 const sorted=w.markets.slice().sort((a,b)=>
  countryName(a.code).localeCompare(countryName(b.code),"fr"));
 const m=getMarket(lifeSelectedCountry);
 const d=lifeDiplo(lifeSelectedCountry);
 const allies=Object.entries(L.diplomacy).filter(([,x])=>x.alliance);
 const trades=Object.entries(L.diplomacy).filter(([,x])=>x.trade);

 return `
 <h1>🤝 Diplomatie</h1>
 <p class="muted">Chaque pays a un caractère (pacifique, commerçant,
 fier, expansionniste) et une relation chiffrée avec toi. Tes actes
 diplomatiques ont des coûts et des effets réels sur les marchés,
 la stabilité et ta défense. ${g.nation.founded?
 "Les coûts sont payés par le Trésor public quand il le peut.":
 "Fonde ta nation pour payer avec le Trésor public ; sinon ton entreprise paie."}</p>
 <div class="grid">
  ${block("Alliances",allies.length,"Pays alliés","green")}
  ${block("Accords commerciaux",trades.length,"Actifs","blue")}
  ${block("Continent / pays",esc(L.continent.flag+" "+L.continent.name),"Ton identité")}
 </div>
 <div class="card">
  <h3>Choisir un pays</h3>
  <select id="lifeCountrySelect" onchange="lifeSelectedCountry=this.value;render()">
   ${sorted.filter(x=>x.code!=="TG").map(x=>`
    <option value="${x.code}" ${x.code===lifeSelectedCountry?"selected":""}>
     ${esc(countryName(x.code))}
    </option>`).join("")}
  </select>
  <h2>${esc(countryName(m.code))}</h2>
  <p>Caractère du gouvernement : <b>${lifeCountryType(m.code)}</b></p>
  <p>Filiale : ${m.open?"ouverte":"fermée"} · Demande : ${m.demand} % ·
  Taxes locales : ${m.tax} %</p>
  ${bar("Stabilité",m.stability)}
  ${bar("Relation diplomatique : "+Math.round(d.relation)+" ("+lifeRelationLabel(d.relation)+")",(d.relation+100)/2)}
  <p>
   ${d.alliance?'<span class="tag">🛡️ Alliance</span> ':""}
   ${d.trade?'<span class="tag">📜 Accord commercial</span> ':""}
   ${d.embargo?'<span class="tag">🚫 Embargo</span>':""}
  </p>
  <div class="row">
   <button onclick="lifeDiploAct('${m.code}','aide')">🤲 Aide — 300 000 F</button>
   <button onclick="lifeDiploAct('${m.code}','commerce')">📜 Accord commercial — 500 000 F</button>
   <button onclick="lifeDiploAct('${m.code}','alliance')">🛡️ Alliance — 1 000 000 F</button>
   <button class="danger" onclick="lifeDiploAct('${m.code}','embargo')">${d.embargo?"Lever l'embargo":"🚫 Embargo"}</button>
   <button class="danger" onclick="lifeDiploAct('${m.code}','tension')">⚠️ Tension</button>
  </div>
 </div>
 ${allies.length||trades.length?`
 <div class="card" style="margin-top:16px">
  <h3>Tes engagements</h3>
  ${allies.map(([code])=>`<div class="item">🛡️ Alliance — ${esc(countryName(code))}</div>`).join("")}
  ${trades.map(([code])=>`<div class="item">📜 Commerce — ${esc(countryName(code))}</div>`).join("")}
 </div>`:""}`;
}

/* ---------- POPULATION INDIVIDUELLE ---------- */

function lifeCitizenAct(kind){
 const L=lifeEnsure();
 if(kind==="aide"){
  const cost=150000;
  if(!lifeDiploPay(cost))return notify("Aide sociale : "+money(cost)+" nécessaires.",true);
  const poorest=L.citizens.slice().sort((a,b)=>a.income-b.income).slice(0,8);
  for(const c of poorest)c.satisfaction=clamp(c.satisfaction+14);
  lifeLog("🤲 Aide sociale versée aux citoyens les plus modestes.");
  finish("Aide sociale versée : les plus modestes sont soulagés.");
 }
 if(kind==="fete"){
  const cost=100000;
  if(g.cash<cost)return notify("Fête de quartier : "+money(cost)+" nécessaires.",true);
  g.cash-=cost;
  for(const c of L.citizens)c.satisfaction=clamp(c.satisfaction+6);
  g.happiness=clamp(g.happiness+4);
  finish("Fête de quartier réussie : satisfaction en hausse.");
 }
 if(kind==="formation"){
  const cost=250000;
  if(g.cash<cost)return notify("Formation professionnelle : "+money(cost)+" nécessaires.",true);
  g.cash-=cost;
  for(const c of L.citizens){
   c.income=Math.round(c.income*1.08);
   c.satisfaction=clamp(c.satisfaction+4);
  }
  lifeLog("🎓 Programme de formation professionnelle : revenus des citoyens +8 %.");
  finish("Formation terminée : revenus des citoyens +8 %.");
 }
 lifeUpdateSatisfaction();
}

function lifeUpdateSatisfaction(){
 const L=g.life;
 if(!L.citizens.length)return;
 L.satisfaction=Math.round(
  L.citizens.reduce((s,c)=>s+c.satisfaction,0)/L.citizens.length
 );
}

function lifeCitizensView(){
 const L=lifeEnsure();
 lifeUpdateSatisfaction();
 const sorted=L.citizens.slice().sort((a,b)=>a.satisfaction-b.satisfaction);
 return `
 <h1>🏘️ Citoyens</h1>
 <p class="muted">Un échantillon de ${L.citizens.length} citoyens nommés,
 avec métier et revenu. Ils réagissent chaque jour à tes impôts,
 aux services (écoles, hôpitaux, parcs) et à l'emploi. Leur satisfaction
 influence ta popularité et ton bonheur.</p>
 <div class="grid">
  ${block("Satisfaction moyenne",L.satisfaction+" %","Citoyens suivis",
   L.satisfaction>=55?"green":L.satisfaction>=40?"gold":"red")}
  ${block("Revenu moyen",
   money(L.citizens.reduce((s,c)=>s+c.income,0)/Math.max(1,L.citizens.length)),
   "Par mois (simulé)","blue")}
  ${block("Impôts actuels",
   g.nation.founded?g.nation.tax+" %":"—",
   g.nation.founded?"Fiscalité de ta nation":"Nation non fondée")}
 </div>
 <div class="card">
  <h3>Actions pour les citoyens</h3>
  <div class="row">
   <button onclick="lifeCitizenAct('aide')">🤲 Aide sociale — 150 000 F</button>
   <button class="secondary" onclick="lifeCitizenAct('fete')">🎉 Fête de quartier — 100 000 F</button>
   <button class="secondary" onclick="lifeCitizenAct('formation')">🎓 Formation pro — 250 000 F</button>
  </div>
 </div>
 <div class="grid">
 ${sorted.map(c=>`
  <div class="card">
   <h3>${esc(c.name)}</h3>
   <p>${c.age} ans · ${esc(c.job)}</p>
   <p>Revenu : ${money(c.income)}</p>
   ${bar("Satisfaction",c.satisfaction)}
  </div>`).join("")}
 </div>`;
}

/* ---------- EXPLORATION SPATIALE ---------- */

const LIFE_SPACE_COSTS={
 agency:20000000,rocket:15000000,telecom:25000000,
 weather:20000000,station:150000000
};

function lifeSpaceAct(kind){
 const L=lifeEnsure();
 const s=L.space;
 const cost=LIFE_SPACE_COSTS[kind];
 if(kind==="agency"&&s.agency)return notify("Agence spatiale déjà créée.",true);
 if(kind!=="agency"&&!s.agency)return notify("Crée d'abord ton agence spatiale.",true);
 if(kind==="station"&&s.station)return notify("Station déjà en orbite.",true);
 if(kind!=="agency"&&kind!=="rocket"&&s.rockets<1){
  return notify("Il faut d'abord construire une fusée.",true);
 }
 if(g.cash<cost)return notify("Il faut "+money(cost)+" de trésorerie.",true);
 g.cash-=cost;

 if(kind==="agency"){
  s.agency=true;
  lifeLog("🚀 Agence spatiale de "+L.continent.name+" créée.");
  return finish("Agence spatiale créée ! Construis ta première fusée.");
 }
 if(kind==="rocket"){
  s.rockets++;
  return finish("Fusée construite. Total : "+s.rockets+".");
 }
 if(kind==="station"&&(s.telecom+s.weather)<2){
  g.cash+=cost;
  return notify("La station exige au moins 2 satellites en orbite.",true);
 }

 s.rockets--;
 s.missions++;
 const research=g.world.research.level;
 let chance=.62+research*.04;
 if(kind==="station")chance=.5+research*.04;
 chance=clamp(chance,.35,.95);

 if(Math.random()<chance){
  s.successes++;
  if(kind==="telecom"){s.telecom++;s.prestige+=10;}
  if(kind==="weather"){s.weather++;s.prestige+=8;}
  if(kind==="station"){s.station=true;s.prestige+=40;}
  g.reputation=clamp(g.reputation+4);
  lifeLog("🛰️ Mission spatiale réussie : "+
   (kind==="telecom"?"satellite de télécommunications":
    kind==="weather"?"satellite météo":"station orbitale")+
   " en orbite. Prestige +"+(kind==="station"?40:kind==="telecom"?10:8)+".");
  finish("Mission réussie ! L'objet est en orbite.");
 }else{
  s.prestige=Math.max(0,s.prestige-3);
  g.reputation=clamp(g.reputation-2);
  lifeLog("💥 Échec de lancement : la fusée est perdue. Le programme continue.");
  finish("Échec de lancement… la fusée est perdue.",true);
 }
}

function lifeSpaceView(){
 const L=lifeEnsure();
 const s=L.space;
 const research=g.world.research.level;
 return `
 <h1>🚀 Exploration spatiale</h1>
 <p class="muted">Un vrai programme spatial : agence, fusées,
 satellites avec bonus réels chaque semaine (contrats télécom,
 météo pour l'agriculture, prestige). Chaque lancement peut échouer ;
 ton niveau de recherche (actuellement ${research}) améliore les chances.</p>
 <div class="grid">
  ${block("Agence",s.agency?"Active":"Non créée","Programme spatial",s.agency?"green":"red")}
  ${block("Fusées prêtes",s.rockets,"En réserve")}
  ${block("Satellites télécom",s.telecom,"Revenus hebdomadaires","blue")}
  ${block("Satellites météo",s.weather,"Bonus agriculture/marché","blue")}
  ${block("Station orbitale",s.station?"En orbite":"Non","Prestige majeur",s.station?"gold":"")}
  ${block("Prestige spatial",s.prestige,s.successes+" mission(s) réussie(s) / "+s.missions,"gold")}
  ${block("Revenus spatiaux",money(s.lastIncome),"Dernière semaine","green")}
 </div>
 <div class="card">
  <h3>Programme</h3>
  <div class="row">
   <button onclick="lifeSpaceAct('agency')" ${s.agency?"disabled":""}>
    Créer l'agence — ${money(LIFE_SPACE_COSTS.agency)}</button>
   <button onclick="lifeSpaceAct('rocket')" ${s.agency?"":"disabled"}>
    Construire une fusée — ${money(LIFE_SPACE_COSTS.rocket)}</button>
   <button onclick="lifeSpaceAct('telecom')" ${s.agency&&s.rockets?"":"disabled"}>
    Lancer satellite télécom — ${money(LIFE_SPACE_COSTS.telecom)}</button>
   <button onclick="lifeSpaceAct('weather')" ${s.agency&&s.rockets?"":"disabled"}>
    Lancer satellite météo — ${money(LIFE_SPACE_COSTS.weather)}</button>
   <button onclick="lifeSpaceAct('station')" ${s.agency&&s.rockets&&!s.station?"":"disabled"}>
    Lancer la station — ${money(LIFE_SPACE_COSTS.station)}</button>
  </div>
  <p class="muted" style="margin-top:12px">
  Chaque satellite télécom rapporte des contrats chaque semaine.
  Chaque satellite météo améliore la demande et les récoltes.
  La station rapporte un gros prestige et des revenus de recherche.</p>
 </div>`;
}

/* ---------- CONTINENT PERSONNALISABLE + SAUVEGARDE TEXTE ---------- */

function lifeSaveContinent(){
 const L=lifeEnsure();
 const name=$("lifeContName").value.trim().slice(0,45);
 const flag=$("lifeContFlag").value;
 const color=$("lifeContColor").value;
 const bonus=$("lifeContBonus").value;
 if(!name)return notify("Donne un nom à ton continent / pays.",true);
 if(!LIFE_FLAGS.includes(flag))return notify("Drapeau invalide.",true);
 if(!LIFE_COLORS.some(([c])=>c===color))return notify("Couleur invalide.",true);
 if(bonus&&!LIFE_BONUSES[bonus])return notify("Bonus invalide.",true);

 if(bonus&&bonus!==L.continent.bonus&&L.continent.bonus){
  const cost=1000000;
  if(g.cash<cost)return notify("Changer de bonus coûte "+money(cost)+".",true);
  g.cash-=cost;
 }
 L.continent.name=name;
 L.continent.flag=flag;
 L.continent.color=color;
 if(bonus)L.continent.bonus=bonus;
 if(g.world.territory.created)g.world.territory.name=name;
 if(g.nation.founded)g.nation.name=name;
 lifeLog("🗺️ Identité mise à jour : "+flag+" "+name+
  (bonus?" · Bonus : "+LIFE_BONUSES[bonus].name:"")+".");
 finish("Continent personnalisé : "+flag+" "+name+".");
}

function lifeExportText(){
 lifeEnsure();
 lifeExportCache=JSON.stringify(g);
 render();
 const ta=$("lifeSaveText");
 if(ta){ta.value=lifeExportCache;ta.select();}
 if(navigator.clipboard&&navigator.clipboard.writeText){
  navigator.clipboard.writeText(lifeExportCache)
   .then(()=>notify("Sauvegarde copiée. Colle-la dans un endroit sûr."))
   .catch(()=>notify("Sauvegarde affichée : copie le texte manuellement."));
 }else{
  notify("Sauvegarde affichée : copie le texte manuellement.");
 }
}

function lifeValidateImportText(raw){
 if(typeof raw!=="string"||!raw.trim())return null;
 if(raw.length>3000000)return null;
 let data;
 try{data=JSON.parse(raw);}catch(e){return null;}
 if(!data||typeof data!=="object"||Array.isArray(data))return null;
 try{
  if(!validSave(data))return null;
 }catch(e){return null;}
 return data;
}

function lifeImportText(){
 const ta=$("lifeSaveText");
 const data=lifeValidateImportText(ta?ta.value:"");
 if(!data){
  return notify("Sauvegarde invalide ou corrompue : rien n'a été écrasé.",true);
 }
 if(g&&!confirm("Remplacer la partie actuelle par cette sauvegarde ?"))return;
 try{
  localStorage.setItem("dominia_before_import",JSON.stringify(g));
 }catch(e){}
 speed=0;
 g=data;
 lifeEnsure();
 page="home";
 save();
 render();
 notify("Partie importée. L'ancienne est gardée en secours local.");
}

function lifeSettingsCard(){
 const L=lifeEnsure();
 const c=L.continent;
 return `
 <div class="card" style="margin-top:16px">
  <h3>🗺️ Mon continent / pays</h3>
  <p class="muted">Renomme ton continent, choisis un drapeau, une
  couleur et un bonus réel appliqué chaque semaine. Le premier bonus
  est gratuit ; en changer coûte 1 000 000 F.</p>
  <label>Nom</label>
  <input id="lifeContName" maxlength="45" value="${esc(c.name)}">
  <label>Drapeau</label>
  <select id="lifeContFlag">
   ${LIFE_FLAGS.map(f=>`<option value="${f}" ${f===c.flag?"selected":""}>${f}</option>`).join("")}
  </select>
  <label>Couleur</label>
  <select id="lifeContColor">
   ${LIFE_COLORS.map(([hex,name])=>`<option value="${hex}" ${hex===c.color?"selected":""}>${name}</option>`).join("")}
  </select>
  <label>Bonus ${c.bonus?"actuel : "+LIFE_BONUSES[c.bonus].name:"(à choisir)"}</label>
  <select id="lifeContBonus">
   <option value="">— Choisir un bonus —</option>
   ${Object.entries(LIFE_BONUSES).map(([k,b])=>
    `<option value="${k}" ${k===c.bonus?"selected":""}>${b.name} : ${b.desc}</option>`).join("")}
  </select>
  <button onclick="lifeSaveContinent()">Enregistrer mon identité</button>
  <p style="margin-top:12px">Aperçu : <b style="color:${esc(c.color)}">
   ${esc(c.flag)} ${esc(c.name)}</b></p>
 </div>
 <div class="card" style="margin-top:16px">
  <h3>💾 Sauvegarde par texte (changer d'appareil)</h3>
  <p class="muted">Exporte ta partie en texte copiable, envoie-la-toi
  (WhatsApp, e-mail, notes), puis colle-la ici sur l'autre appareil.
  L'import est validé strictement et ne remplace rien sans ta confirmation.</p>
  <textarea id="lifeSaveText" rows="5" style="width:100%;padding:13px;
   color:white;background:#0a1425;border:1px solid var(--line);
   border-radius:10px;margin:7px 0 15px"
   placeholder="Le texte de ta sauvegarde apparaîtra ici, ou colle une sauvegarde à importer.">${esc(lifeExportCache)}</textarea>
  <div class="row">
   <button onclick="lifeExportText()">Exporter en texte</button>
   <button class="secondary" onclick="lifeImportText()">Importer ce texte</button>
  </div>
 </div>
 <div class="card" style="margin-top:16px">
  <h3>DOMINIA Life Edition — Étape 1</h3>
  <p class="muted">Personnages, famille et succession, diplomatie,
  citoyens, entreprises intelligentes, espace, continent personnalisable.</p>
 </div>`;
}

/* ---------- SIMULATION HEBDOMADAIRE LIFE ---------- */

function lifeSimulatePeople(){
 const L=g.life;
 for(const p of L.people){
  p.mood=clamp(p.mood+random(-4,4)+(p.relation>40?1:p.relation<-40?-1:0));
  if(g.week%52===0)p.age++;
  // Relation qui dérive lentement vers le neutre sans entretien
  if(p.lastActionWeek<g.week-8){
   p.relation=clamp(p.relation+(p.relation>0?-1:p.relation<0?1:0),-100,100);
  }
  const r=Math.random();
  if(p.relation>=60&&p.traits.includes("loyal")&&r<.05){
   const gain=Math.round(40000+p.influence*1500);
   g.cash+=gain;
   lifeLog("🌟 "+p.name+" ("+p.role+") t'apporte une opportunité : +"+money(gain)+".");
  }else if(p.relation<=-50&&p.traits.includes("ambitieux")&&r<.05){
   g.competition=clamp(g.competition+.08,.6,2);
   g.reputation=clamp(g.reputation-2);
   lifeLog("🗡️ "+p.name+" manœuvre contre toi : concurrence et rumeurs en hausse.");
  }else if(p.mood<25&&r<.04){
   p.relation=clamp(p.relation-4,-100,100);
   lifeLog("😟 "+p.name+" est de très mauvaise humeur et s'éloigne de toi.");
  }
 }
}

function lifeSuccession(){
 const L=g.life;
 const f=L.family;
 const oldName=g.player;
 const heir=f.children.find(c=>c.id===f.heirId)||
  f.children.slice().sort((a,b)=>lifeChildAge(b)-lifeChildAge(a))[0];

 if(heir&&lifeChildAge(heir)>=16){
  const fee=Math.round(Math.max(0,g.personal)*.05);
  g.personal-=fee;
  g.player=heir.name;
  f.bornWeek=g.week-(lifeChildAge(heir)-22)*52;
  f.children=f.children.filter(c=>c.id!==heir.id);
  f.partner=null;
  f.candidates=[];
  f.heirId=f.children.length?f.children[0].id:null;
  f.generation++;
  g.health=90;
  g.stress=clamp(g.stress-20);
  g.happiness=55;
  g.reputation=clamp(g.reputation-5+heir.education/10);
  lifeLog("🕊️ "+oldName+" s'est éteint. "+heir.name+
   " hérite du patrimoine (frais de succession : "+money(fee)+
   ") et devient le nouveau dirigeant. Génération "+f.generation+".");
  notify("Succession : "+heir.name+" reprend ton empire.");
 }else{
  const fee=Math.round(Math.max(0,g.personal)*.2);
  g.personal-=fee;
  const cousin=lifePick(LIFE_FIRST_NAMES);
  g.player=cousin;
  f.bornWeek=g.week-6*52;
  f.partner=null;
  f.candidates=[];
  f.generation++;
  g.health=92;
  g.happiness=50;
  g.reputation=clamp(g.reputation-10);
  lifeLog("🕊️ "+oldName+" s'est éteint sans héritier adulte. Un cousin éloigné, "+
   cousin+", hérite du patrimoine (frais : "+money(fee)+"). Génération "+f.generation+".");
  notify("Succession : "+cousin+" hérite de ton empire.");
 }
}

function lifeSimulateFamily(){
 const L=g.life;
 const f=L.family;
 if(f.partner){
  f.partner.mood=clamp(f.partner.mood+random(-3,3));
  if(g.week%52===0)f.partner.age++;
  if(f.partner.traits.includes("généreux")){
   g.happiness=clamp(g.happiness+.15);
  }
  if(f.partner.traits.includes("calme")){
   g.stress=clamp(g.stress-.2);
  }
  if(f.partner.mood<30){
   f.partner.relation=clamp(f.partner.relation-1,-100,100);
  }
 }
 for(const c of f.children){
  if(lifeChildAge(c)===18&&c.bornWeek+18*52===g.week){
   lifeLog("🎂 "+c.name+" atteint 18 ans et peut désormais hériter.");
  }
  if(lifeChildAge(c)>=18&&c.traits.includes("travailleur")&&Math.random()<.03){
   const gain=30000;
   g.personal+=gain;
   lifeLog("💼 "+c.name+" lance sa première activité et te verse "+money(gain)+".");
  }
 }
 const age=lifePlayerAge();
 let deathChance=0;
 if(age>=90)deathChance=.02;
 else if(age>=80)deathChance=.008;
 else if(age>=75)deathChance=.003;
 if(g.health<25)deathChance+=.004;
 if(deathChance&&!globalThis.__dominiaOffline&&Math.random()<deathChance){
  lifeSuccession();
 }
}

function lifeSimulateDiplomacy(){
 const L=g.life;
 let bonus=0;
 for(const [code,d] of Object.entries(L.diplomacy)){
  const m=getMarket(code);
  if(!m)continue;
  if(d.relation>0)d.relation=clamp(d.relation-.15,-100,100);
  if(d.relation<0)d.relation=clamp(d.relation+.15,-100,100);
  if(d.trade&&m.open&&!d.embargo){
   bonus+=Math.round(Math.max(0,m.revenue)*.03);
   m.confidence=clamp(m.confidence+.2);
  }
  if(d.alliance){
   m.stability=clamp(m.stability+.2);
   if(Math.random()<.02){
    lifeLog("🛡️ Exercice militaire commun avec "+countryName(code)+
     " : préparation défensive renforcée.");
    g.world.defense.readiness=clamp(g.world.defense.readiness+2);
   }
  }
  if(d.embargo&&m.open){
   m.demand=clamp(m.demand-1,35,200);
  }
  if(d.relation<=-70&&Math.random()<.03){
   m.confidence=clamp(m.confidence-5);
   lifeLog("⚠️ Relations très tendues avec "+countryName(code)+
    " : la confiance de ses autorités chute.");
  }
 }
 if(bonus>0)g.cash+=bonus;
}

function lifeSimulateCitizens(){
 const L=g.life;
 const c=cityStats();
 const services=c.school*6+c.hospital*8+c.park*4+c.university*5;
 const tax=g.nation.founded?g.nation.tax:12;
 const jobsOk=c.pop?c.jobs/Math.max(1,c.pop):1;
 for(const cit of L.citizens){
  let delta=0;
  delta+=(services-14)*.06;
  delta-=(tax-14)*.12;
  delta+=jobsOk>=.6?.5:-.8;
  delta+=(c.happiness-55)*.02;
  if(cit.income<70000&&tax>18)delta-=.6;
  if(cit.income>150000&&tax<12)delta+=.3;
  cit.satisfaction=clamp(cit.satisfaction+delta+random(-1,1));
  if(g.week%52===0)cit.age++;
 }
 lifeUpdateSatisfaction();
 if(g.nation.founded&&g.nation.president){
  g.nation.popularity=clamp(
   g.nation.popularity+(L.satisfaction-55)*.01
  );
 }
 g.happiness=clamp(g.happiness+(L.satisfaction-55)*.004);
}

function lifeSimulateRivals(){
 const L=g.life;
 const crisis=g.world.crisis>0;
 for(const r of g.world.rivals){
  if(r.bankrupt)continue;
  const roll=Math.random();
  let note=null;
  if(r.strategy===1&&r.cash>3000000&&roll<.10){
   const invest=Math.round(r.cash*.08);
   r.cash-=invest;
   r.staff+=random(2,6);
   r.reputation=clamp(r.reputation+2);
   note=r.name+" investit "+money(invest)+" et embauche pour grandir.";
  }else if(r.strategy===2&&roll<.12){
   r.price=clamp(r.price-random(2,5),65,170);
   note=r.name+" baisse ses prix (indice "+r.price+" %) pour prendre des parts de marché.";
  }else if(r.strategy===0&&r.profit>0&&roll<.10){
   r.price=clamp(r.price+random(1,3),65,170);
   note=r.name+" augmente ses prix (indice "+r.price+" %) pour protéger ses marges.";
  }else if(crisis&&roll<.08){
   r.staff=Math.max(1,r.staff-random(1,3));
   r.price=clamp(r.price+2,65,170);
   note=r.name+" réduit ses effectifs face à la crise mondiale.";
  }else if(r.cash<300000&&roll<.10){
   r.price=clamp(r.price-4,65,170);
   r.reputation=clamp(r.reputation-2);
   note=r.name+" en difficulté brade ses prix pour survivre.";
  }
  if(note){
   L.rivalJournal.unshift({week:g.week,text:note});
   L.rivalJournal=L.rivalJournal.slice(0,60);
  }
 }
}

function lifeSimulateSpaceAndBonus(){
 const L=g.life;
 const s=L.space;
 let income=0;
 income+=s.telecom*180000;
 income+=s.weather*60000;
 if(s.station)income+=500000;
 if(income>0)g.cash+=income;
 s.lastIncome=income;
 if(s.weather>0){
  g.market=clamp(g.market+.004*s.weather,.5,1.8);
 }
 if(s.prestige>0&&g.week%13===0){
  g.reputation=clamp(g.reputation+Math.min(2,s.prestige/25));
 }
 const bonus=L.continent.bonus;
 if(bonus==="commerce")g.market=clamp(g.market+.006,.5,1.8);
 if(bonus==="science"&&g.world)g.world.research.points+=5;
 if(bonus==="bonheur"){
  g.happiness=clamp(g.happiness+.2);
  for(const c of L.citizens)c.satisfaction=clamp(c.satisfaction+.2);
 }
 if(bonus==="agriculture")g.cash+=25000;
}

function lifeSimulate(){
 lifeEnsure();
 lifeSimulatePeople();
 lifeSimulateFamily();
 lifeSimulateDiplomacy();
 lifeSimulateCitizens();
 lifeSimulateRivals();
 lifeSimulateSpaceAndBonus();
}

/* ---------- VALIDATION DE LA SAUVEGARDE LIFE ---------- */

function lifeValid(L){
 const num=x=>typeof x==="number"&&Number.isFinite(x);
 const text=x=>typeof x==="string";
 if(!L||typeof L!=="object"||Array.isArray(L))return false;
 if(L.version!==LIFE_VERSION)return false;
 if(!num(L.nextPersonId)||L.nextPersonId<1)return false;
 if(!Array.isArray(L.people)||L.people.length>60)return false;
 for(const p of L.people){
  if(!p||!text(p.name)||!text(p.role)||!Array.isArray(p.traits))return false;
  if(!["mood","relation","influence","age"].every(k=>num(p[k])))return false;
  if(!p.traits.every(text))return false;
 }
 if(!L.family||typeof L.family!=="object")return false;
 if(!Array.isArray(L.family.children)||L.family.children.length>12)return false;
 for(const c of L.family.children){
  if(!c||!text(c.name)||!num(c.bornWeek)||!Array.isArray(c.traits))return false;
 }
 if(L.family.partner!==null&&
  (!L.family.partner||!text(L.family.partner.name)))return false;
 if(!num(L.family.generation)||!num(L.family.bornWeek))return false;
 if(!L.diplomacy||typeof L.diplomacy!=="object"||Array.isArray(L.diplomacy))return false;
 for(const [code,d] of Object.entries(L.diplomacy)){
  if(!countryCodes.includes(code))return false;
  if(!d||!num(d.relation))return false;
  if(!["alliance","trade","embargo"].every(k=>typeof d[k]==="boolean"))return false;
 }
 if(!Array.isArray(L.citizens)||L.citizens.length>80)return false;
 for(const c of L.citizens){
  if(!c||!text(c.name)||!text(c.job))return false;
  if(!["income","satisfaction","age"].every(k=>num(c[k])))return false;
 }
 if(!num(L.satisfaction))return false;
 if(!Array.isArray(L.journal)||!Array.isArray(L.rivalJournal))return false;
 if(!L.journal.every(x=>x&&num(x.week)&&text(x.text)))return false;
 if(!L.rivalJournal.every(x=>x&&num(x.week)&&text(x.text)))return false;
 if(!L.space||typeof L.space!=="object")return false;
 if(!["rockets","telecom","weather","missions","successes","prestige","lastIncome"]
  .every(k=>num(L.space[k])&&L.space[k]>=0))return false;
 if(typeof L.space.agency!=="boolean"||typeof L.space.station!=="boolean")return false;
 if(!L.continent||typeof L.continent!=="object")return false;
 if(!text(L.continent.name)||!text(L.continent.flag)||!text(L.continent.color))return false;
 if(L.continent.bonus&&!LIFE_BONUSES[L.continent.bonus])return false;
 return true;
}

/* ---------- INTÉGRATION AU MOTEUR (modèle world.js) ---------- */

const lifePrevSimulateWeek=simulateWeek;
const lifePrevRender=render;
const lifePrevDashboard=dashboard;
const lifePrevSettings=settingsView;
const lifePrevValidSave=validSave;
const lifePrevSave=save;
const lifePrevNewGame=newGame;
const lifePrevRivalsView=rivalsView;

simulateWeek=function(){
 lifeEnsure();
 lifePrevSimulateWeek();
 lifeSimulate();
};

newGame=function(){
 lifePrevNewGame();
 if(g){
  lifeEnsure();
  save();
  render();
 }
};

save=function(){
 if(g)lifeEnsure();
 return lifePrevSave();
};

validSave=function(data){
 try{
  if(!lifePrevValidSave(data))return false;
  if(data.life!==undefined&&data.life!==null&&!lifeValid(data.life))return false;
  return true;
 }catch(e){
  return false;
 }
};

dashboard=function(){
 const L=lifeEnsure();
 return lifePrevDashboard()+`
 <div class="card" style="margin-top:15px">
  <h3>${esc(L.continent.flag)} ${esc(L.continent.name)} — Ta vie</h3>
  <p>${esc(g.player)}, ${lifePlayerAge()} ans · Génération ${L.family.generation}
  ${L.family.partner?"· Marié à "+esc(L.family.partner.name):"· Célibataire"}
  · ${L.family.children.length} enfant(s)</p>
  <p>Satisfaction des citoyens : ${L.satisfaction} % ·
  Prestige spatial : ${L.space.prestige}</p>
  <div class="row">
   <button onclick="go('family')">Famille</button>
   <button class="secondary" onclick="go('people')">Personnages</button>
   <button class="secondary" onclick="go('diplomacy')">Diplomatie</button>
   <button class="secondary" onclick="go('space')">Espace</button>
  </div>
 </div>`;
};

settingsView=function(){
 return lifePrevSettings()+lifeSettingsCard();
};

const lifeViews={
 people:lifePeopleView,
 family:lifeFamilyView,
 diplomacy:lifeDiplomacyView,
 citizens:lifeCitizensView,
 space:lifeSpaceView
};

(function lifeInsertPages(){
 const idx=pages.findIndex(p=>p[0]==="settings");
 const at=idx>=0?idx:pages.length;
 pages.splice(at,0,
  ["people","🧑 Personnages"],
  ["family","👨‍👩‍👧 Famille"],
  ["diplomacy","🤝 Diplomatie"],
  ["citizens","🏘️ Citoyens"],
  ["space","🚀 Espace"]
 );
})();

/* Journal d'intelligence des entreprises dans l'onglet Concurrence */
worldViews.rivals=function(){
 const L=lifeEnsure();
 return lifePrevRivalsView()+`
 <div class="card" style="margin-top:16px">
  <h3>🕵️ Journal des décisions concurrentes</h3>
  <p class="muted">Les entreprises rivales investissent, embauchent,
  baissent ou augmentent leurs prix selon leur stratégie et la conjoncture.</p>
  ${L.rivalJournal.slice(0,15).map(x=>`
   <div class="item"><small class="blue">SEMAINE ${x.week}</small>
   <div>${esc(x.text)}</div></div>`).join("")||
   "<p class='muted'>Aucune décision observée pour le moment. Avance le temps.</p>"}
 </div>`;
};

render=function(){
 if(!g){
  startScreen();
  return;
 }
 lifeEnsure();
 const selected=page;
 if(!Object.prototype.hasOwnProperty.call(lifeViews,selected)){
  lifePrevRender();
  return;
 }
 page="home";
 try{
  lifePrevRender();
 }finally{
  page=selected;
 }
 const content=document.querySelector(".content");
 if(content){
  content.innerHTML=
   (saveWarning?
    `<div class="notice">Sauvegarde locale indisponible.</div>`:"")+
   lifeViews[selected]();
 }
 const buttons=document.querySelectorAll("nav button");
 buttons.forEach((button,i)=>{
  button.classList.toggle(
   "active",
   pages[i]&&pages[i][0]===selected
  );
 });
};
