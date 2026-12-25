"use strict";

/*
 DOMINIA WORLD EDITION
 Extension 0.2
 Nécessite le fichier index.html de DOMINIA 0.1
*/

const WORLD_VERSION = 2;
const WORLD_BACKUP = "dominia_world_backup";
const WORLD_SAVE = "dominia_world_main";

const countryCodes = [...new Set(`
DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER
SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU MA MZ
NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW

AL AD AT BY BE BA BG HR CY CZ DK EE FI FR DE GR HU IS
IE IT LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM
RS SK SI ES SE CH UA GB VA XK

AF AM AZ BH BD BT BN KH CN GE IN ID IR IQ IL JP JO KZ
KW KG LA LB MY MV MN MM NP KP OM PK PS PH QA SA SG KR
LK SY TJ TH TL TR TM AE UZ VN YE TW HK MO

AG BS BB BZ CA CR CU DM DO SV GD GT HT HN JM MX NI PA
KN LC VC TT US

AR BO BR CL CO EC GY PY PE SR UY VE

AU FJ KI MH FM NR NZ PW PG WS SB TO TV VU
`.trim().split(/\s+/))];

let regionNames;

try {
 regionNames = new Intl.DisplayNames(
  ["fr"], {type:"region"}
 );
} catch(e) {
 regionNames = null;
}

function countryName(code){
 try {
  return regionNames ? regionNames.of(code) : code;
 } catch(e) {
  return code;
 }
}

function worldNumber(code,offset=0){
 let n=offset+17;

 for(const letter of code){
  n=(n*31+letter.charCodeAt(0))%9973;
 }

 return n;
}

function createMarket(code){
 return {
  code,
  demand:70+worldNumber(code,1)%91,
  purchasing:60+worldNumber(code,2)%111,
  tax:8+worldNumber(code,3)%24,
  competition:65+worldNumber(code,4)%91,
  stability:55+worldNumber(code,5)%46,
  confidence:35,
  open:code==="TG",
  revenue:0,
  profit:0,
  priceIndex:100
 };
}

const rivalNames=[
 "Orion Industries",
 "Nexora Global",
 "Velora Group",
 "Zenith Commerce",
 "Atlas Manufacturing",
 "Horizon Africa",
 "Astra Dynamics",
 "Kora Technologies",
 "Nova Horizon",
 "BluePeak International",
 "Meridian Group",
 "Savana Industries"
];

function createRival(name,i){
 return {
  name,
  cash:1000000+(i+1)*350000,
  price:85+i*3,
  reputation:40+i*3,
  marketShare:5,
  revenue:0,
  profit:0,
  staff:2+i,
  strategy:i%3,
  bankrupt:false
 };
}

function freshWorld(){
 return {
  version:WORLD_VERSION,
  markets:countryCodes.map(createMarket),
  rivals:rivalNames.map(createRival),
  offers:[],
  internationalRevenue:0,
  internationalProfit:0,
  contracts:[],
  completed:0,
  nextOffer:1,

  airport:{
   level:0,
   ticket:85000,
   passengers:0,
   revenue:0,
   profit:0
  },

  territory:{
   name:"",
   created:false,
   population:0,
   capacity:0,
   migration:0,
   attractiveness:45,
   expansion:0
  },

  infrastructure:{
   housing:0,
   metro:0,
   port:0,
   stadium:0,
   hospital:0,
   school:0,
   hotel:0,
   technology:0,
   university:0,
   energy:0,
   park:0,
   water:0,
   agriculture:0
  },

  defense:{
   personnel:0,
   readiness:20,
   trust:50
  },

  research:{
   points:0,
   level:1
  },

  construction:[],
  governmentTrust:40,
  visitorCount:0,
  lastWorldProfit:0,
  lastMaintenance:0,
  lastSaved:Date.now(),
  achievements:[],
  worldNews:[],
  crisis:0
 };
}

function ensureWorld(){
 if(!g)return;

 if(!g.world){
  g.world=freshWorld();
 }

 return g.world;
}

function notifyWorld(text){
 const w=ensureWorld();

 if(!w)return;

 w.worldNews.unshift({
  week:g.week,
  text
 });

 w.worldNews=w.worldNews.slice(0,100);

 log(text);
}

function getMarket(code){
 return g.world.markets.find(m=>m.code===code);
}

function marketEntryCost(m){
 return Math.round(
  120000+
  m.purchasing*6000+
  m.competition*2000
 );
}

function openMarket(code){
 const m=getMarket(code);

 if(!m||m.open)return;

 const cost=marketEntryCost(m);

 if(g.cash<cost){
  return notify(
   "Il faut "+money(cost)+" pour ouvrir cette filiale.",
   true
  );
 }

 g.cash-=cost;
 m.open=true;
 m.confidence=40;

 notifyWorld(
  "Une nouvelle filiale ouvre : "+countryName(code)+"."
 );

 finish("Implantation internationale réussie.");
}

function closeMarket(code){
 const m=getMarket(code);

 if(!m||!m.open||code==="TG")return;

 if(!confirm("Fermer cette filiale ?"))return;

 m.open=false;
 m.profit=0;
 m.revenue=0;

 notifyWorld("Retrait du marché : "+countryName(code)+".");
 finish("Filiale fermée.");
}

function modifyMarketPrice(code){
 const m=getMarket(code);
 if(!m)return;

 const raw=prompt(
  "Indice du prix local : de 50 à 250 %",
  m.priceIndex
 );

 if(raw===null)return;

 const price=Number(raw);

 if(!Number.isInteger(price)||price<50||price>250){
  return notify("Valeur incorrecte.",true);
 }

 m.priceIndex=price;

 finish("Tarif local modifié.");
}

function simulateRivals(){
 const w=g.world;

 const active=w.rivals.filter(r=>!r.bankrupt);

 for(const r of active){

  const expectedDemand=
   110*
   (r.reputation/65)*
   Math.pow(100/r.price,1.3);

  const quantity=Math.max(
   0,
   Math.round(expectedDemand*(.7+Math.random()*.6))
  );

  const productionCost=4500;
  const sellingPrice=Math.round(85*r.price);

  const revenue=quantity*sellingPrice;
  const expenses=quantity*productionCost+
   r.staff*7500+35000;

  r.revenue=revenue;
  r.profit=revenue-expenses;
  r.cash+=r.profit;

  if(r.strategy===0){
   r.price+=r.profit>0?1:-2;
  }

  if(r.strategy===1){
   r.price+=random(-3,2);

   if(r.cash>1000000){
    r.cash-=10000;
    r.reputation=clamp(r.reputation+.35);
   }
  }

  if(r.strategy===2){
   if(r.profit<0){
    r.price+=2;
   }else{
    r.price-=1;
   }
  }

  r.price=clamp(r.price,65,170);

  if(r.cash>5000000&&Math.random()<.08){
   r.staff++;
   r.cash-=20000;

   r.reputation=clamp(r.reputation+1);
  }

  if(r.cash<0){
   r.bankrupt=true;

   notifyWorld(
    r.name+" cesse ses activités après une faillite."
   );
  }
 }

 const remaining=w.rivals.filter(r=>!r.bankrupt);

 const total=remaining.reduce(
  (s,r)=>s+r.revenue,0
 );

 for(const r of remaining){
  r.marketShare=total?r.revenue/total*100:0;
 }

 if(remaining.length){
  const average=remaining.reduce(
   (s,r)=>s+r.price,0
  )/remaining.length;

  g.competition=clamp(
   g.competition*.8+(100/average)*.2,
   .6,2
  );
 }

 if(g.week%24===0&&remaining.length<12){
  const index=w.rivals.findIndex(r=>r.bankrupt);

  if(index>=0){
   w.rivals[index]=createRival(
    "Entreprise émergente "+g.week,
    random(1,8)
   );

   notifyWorld(
    "Une nouvelle entreprise entre sur le marché."
   );
  }
 }
}

function simulateMarkets(){
 const w=g.world;

 let revenue=0;
 let profit=0;
 let cashChange=0;
 let stockCost=0;

 for(const m of w.markets){

  m.demand=clamp(
   m.demand+random(-3,3),
   35,200
  );

  m.competition=clamp(
   m.competition+random(-2,2),
   40,200
  );

  m.stability=clamp(
   m.stability+random(-1,1),
   15,100
  );

  if(!m.open||m.code==="TG")continue;

  let marketRevenue=0;
  let marketCosts=0;

  for(const p of g.products){

   if(p.stock<=0)continue;

   const localPrice=Math.max(
    1,
    Math.round(p.price*m.priceIndex/100)
   );

   const reference=sectors[p.sector].price;

   const affordability=clamp(
    Math.pow(
     reference*(m.purchasing/100)/localPrice,
     1.4
    ),
    .02,3
   );

   let demand=sectors[p.sector].demand*
    (m.demand/100)*
    (100/m.competition)*
    affordability*
    (.45+p.quality/100)*
    (.7+g.reputation/150)*
    (.8+Math.random()*.4)*
    (w.crisis>0?.65:1);

   demand=Math.floor(Math.max(0,demand*.35));

   const sold=Math.min(p.stock,demand);

   p.stock-=sold;
   p.sold+=sold;
   g.sales+=sold;

   marketRevenue+=sold*localPrice;
   marketCosts+=sold*p.cost;
  }

  const maintenance=12000;
  const transport=Math.round(marketRevenue*.07);

  const gross=
   marketRevenue-marketCosts-transport-maintenance;

  const tax=Math.round(
   Math.max(0,gross)*m.tax/100
  );

  m.revenue=marketRevenue;
  m.profit=gross-tax;

  m.confidence=clamp(
   m.confidence+(m.profit>0?.4:-.15)
  );

  revenue+=marketRevenue;
  profit+=m.profit;
  stockCost+=marketCosts;

  cashChange+=
   marketRevenue-transport-maintenance-tax;
 }

 w.internationalRevenue=revenue;
 w.internationalProfit=profit;

 g.cash+=cashChange;
 g.totalRevenue+=revenue;

 return {
  revenue,
  profit,
  stockCost
 };
}

const governmentProjects=[
 {
  name:"Construction d'une école",
  cost:300000,
  reward:420000,
  duration:5
 },
 {
  name:"Modernisation d'un hôpital",
  cost:650000,
  reward:900000,
  duration:8
 },
 {
  name:"Développement d'une route",
  cost:1200000,
  reward:1650000,
  duration:10
 },
 {
  name:"Installation d'un réseau solaire",
  cost:2200000,
  reward:3000000,
  duration:14
 },
 {
  name:"Construction d'un centre commercial",
  cost:4500000,
  reward:6200000,
  duration:18
 },
 {
  name:"Construction d'un aéroport régional",
  cost:18000000,
  reward:25000000,
  duration:30
 }
];

function generateGovernmentOffer(){
 const w=g.world;

 if(w.offers.length>=8)return;

 const eligible=w.markets.filter(
  m=>m.open&&m.confidence>=25
 );

 if(!eligible.length)return;

 const market=eligible[random(0,eligible.length-1)];

 const rank=Math.min(
  governmentProjects.length-1,
  Math.floor(
   (g.reputation+w.governmentTrust)/30
  )
 );

 const project=governmentProjects[
  random(0,Math.max(0,rank))
 ];

 const cost=Math.round(
  project.cost*(.95+Math.random()*.15)
 );

 const reward=Math.round(
  project.reward*(.9+Math.random()*.2)
 );

 const offer={
  id:w.nextOffer++,
  code:market.code,
  name:project.name,
  cost,
  reward,
  duration:project.duration,
  expiry:g.week+6
 };

 w.offers.push(offer);

 notifyWorld(
  "Le gouvernement de "+countryName(market.code)+
  " propose un contrat : "+project.name+"."
 );
}

function acceptContract(id){
 const w=g.world;
 const offer=w.offers.find(o=>o.id===id);

 if(!offer)return;

 if(offer.expiry<g.week){
  return notify("Offre expirée.",true);
 }

 if(g.cash<offer.cost){
  return notify("Fonds insuffisants pour ce chantier.",true);
 }

 g.cash-=offer.cost;

 w.contracts.push({
  ...offer,
  end:g.week+offer.duration,
  delayed:false
 });

 w.offers=w.offers.filter(o=>o.id!==id);

 notifyWorld(
  "Contrat accepté : "+offer.name+
  " — "+countryName(offer.code)+"."
 );

 finish("Le chantier est lancé.");
}

function refuseContract(id){
 g.world.offers=g.world.offers.filter(o=>o.id!==id);
 finish("Proposition refusée.");
}

function negotiateContract(id){
 const w=g.world;
 const offer=w.offers.find(o=>o.id===id);

 if(!offer||offer.negotiated)return;

 offer.negotiated=true;

 const chance=clamp(
  .20+w.governmentTrust/200,
  .2,.8
 );

 if(Math.random()<chance){
  offer.reward=Math.round(offer.reward*1.12);
  finish("Négociation réussie : +12 %.");
 }else{
  w.offers=w.offers.filter(o=>o.id!==id);
  finish("Le gouvernement a choisi une autre entreprise.");
 }
}

function simulateContracts(){
 const w=g.world;

 w.offers=w.offers.filter(
  o=>o.expiry>=g.week
 );

 if(g.week%5===0){
  generateGovernmentOffer();
 }

 const remaining=[];
 let payments=0;

 for(const contract of w.contracts){

  if(!contract.delayed&&Math.random()<.015){
   contract.delayed=true;
   contract.end+=3;

   notifyWorld(
    "Retard de chantier : "+contract.name+"."
   );
  }

  if(g.week>=contract.end){
   g.cash+=contract.reward;
   payments+=contract.reward;

   w.completed++;
   w.governmentTrust=clamp(w.governmentTrust+4);

   const m=getMarket(contract.code);

   if(m){
    m.confidence=clamp(m.confidence+5);
   }

   notifyWorld(
    "Contrat terminé : "+contract.name+
    ". Paiement : "+money(contract.reward)+"."
   );
  }else{
   remaining.push(contract);
  }
 }

 w.contracts=remaining;

 return payments;
}

const megaBuildings={
 housing:{
  name:"Quartier résidentiel",
  icon:"🏘️",cost:2500000,
  duration:5,jobs:25,
  capacity:5000,attraction:2,
  maintenance:12000
 },
 metro:{
  name:"Métro moderne",
  icon:"🚇",cost:12000000,
  duration:18,jobs:250,
  capacity:0,attraction:8,
  maintenance:60000
 },
 port:{
  name:"Port international",
  icon:"⚓",cost:18000000,
  duration:20,jobs:850,
  capacity:0,attraction:6,
  maintenance:85000
 },
 stadium:{
  name:"Stade international",
  icon:"🏟️",cost:9500000,
  duration:12,jobs:150,
  capacity:0,attraction:6,
  maintenance:35000
 },
 hospital:{
  name:"Hôpital moderne",
  icon:"🏥",cost:4000000,
  duration:8,jobs:220,
  capacity:0,attraction:8,
  maintenance:25000
 },
 school:{
  name:"Complexe scolaire",
  icon:"🏫",cost:1600000,
  duration:6,jobs:85,
  capacity:0,attraction:5,
  maintenance:12000
 },
 hotel:{
  name:"Hôtel cinq étoiles",
  icon:"🏨",cost:5500000,
  duration:9,jobs:180,
  capacity:0,attraction:7,
  maintenance:24000
 },
 technology:{
  name:"Quartier technologique",
  icon:"💻",cost:15000000,
  duration:15,jobs:1500,
  capacity:0,attraction:10,
  maintenance:60000
 },
 university:{
  name:"Université internationale",
  icon:"🎓",cost:8000000,
  duration:14,jobs:350,
  capacity:0,attraction:9,
  maintenance:43000
 },
 energy:{
  name:"Réseau électrique moderne",
  icon:"⚡",cost:6000000,
  duration:10,jobs:200,
  capacity:0,attraction:6,
  maintenance:23000
 },
 park:{
  name:"Grand parc naturel",
  icon:"🌳",cost:1200000,
  duration:4,jobs:35,
  capacity:0,attraction:4,
  maintenance:7000
 },
 water:{
  name:"Réseau d'eau potable",
  icon:"💧",cost:3500000,
  duration:7,jobs:130,
  capacity:0,attraction:7,
  maintenance:19000
 },
 agriculture:{
  name:"Zone agro-industrielle",
  icon:"🌾",cost:4500000,
  duration:8,jobs:750,
  capacity:0,attraction:3,
  maintenance:27000
 }
};

function startMega(id){
 const w=g.world;
 const b=megaBuildings[id];

 if(!b)return;

 if(g.cash<b.cost){
  return notify("Capital insuffisant.",true);
 }

 if(w.construction.length>=8){
  return notify("Huit chantiers sont déjà en cours.",true);
 }

 g.cash-=b.cost;

 w.construction.push({
  id,
  start:g.week,
  end:g.week+b.duration
 });

 notifyWorld("Début du chantier : "+b.name+".");

 finish("Construction lancée.");
}

function simulateConstruction(){
 const w=g.world;
 const queue=[];

 for(const item of w.construction){

  if(g.week<item.end){
   queue.push(item);
   continue;
  }

  if(item.id==="airport"){
   w.airport.level++;

   notifyWorld(
    "Aéroport opérationnel — niveau "+w.airport.level+"."
   );
  }else{
   const b=megaBuildings[item.id];

   if(b){
    w.infrastructure[item.id]++;
    notifyWorld(b.name+" : construction terminée.");
   }
  }
 }

 w.construction=queue;
}

function airportCost(){
 return 8000000*(g.world.airport.level+1);
}

function buildAirport(){
 const w=g.world;

 if(w.construction.some(x=>x.id==="airport")){
  return notify("Un chantier aéroportuaire est déjà en cours.",true);
 }

 if(w.airport.level>=10){
  return notify("Niveau maximal atteint.",true);
 }

 if(w.construction.length>=8){
  return notify("Trop de chantiers en cours.",true);
 }

 const cost=airportCost();

 if(g.cash<cost){
  return notify("Trésorerie insuffisante.",true);
 }

 g.cash-=cost;

 w.construction.push({
  id:"airport",
  start:g.week,
  end:g.week+12
 });

 notifyWorld("Un projet aéroportuaire vient de commencer.");
 finish("Aéroport en construction.");
}

function setTicket(){
 const a=g.world.airport;

 const raw=prompt(
  "Prix du billet de 10 000 à 2 000 000 FCFA",
  a.ticket
 );

 if(raw===null)return;

 const value=Number(raw);

 if(!Number.isInteger(value)||
 value<10000||value>2000000){
  return notify("Tarif incorrect.",true);
 }

 a.ticket=value;

 finish("Nouveau prix des billets enregistré.");
}

function territoryStats(){
 const w=g.world;
 const base=cityStats();

 let jobs=base.jobs;
 let capacity=0;
 let attractiveness=20;
 let maintenance=0;

 for(const [id,b] of Object.entries(megaBuildings)){
  const count=w.infrastructure[id];

  jobs+=count*b.jobs;
  capacity+=count*b.capacity;
  attractiveness+=Math.min(3,count)*b.attraction;
  maintenance+=count*b.maintenance;
 }

 attractiveness+=base.happiness*.3;
 attractiveness+=w.airport.level*2;
 attractiveness+=g.reputation*.1;

 if(g.nation.founded){
  attractiveness+=(20-g.nation.tax)*.6;

  if(g.nation.cash<0){
   attractiveness-=20;
  }
 }

 if(base.power<0){
  attractiveness-=20;
 }

 const population=w.territory.population;

 if(population>jobs*2.5){
  attractiveness-=15;
 }

 if(population>5000&&!w.infrastructure.water){
  attractiveness-=15;
 }

 if(population>10000&&!w.infrastructure.energy){
  attractiveness-=20;
 }

 return {
  jobs,
  capacity,
  maintenance,
  attractiveness:clamp(attractiveness)
 };
}

function simulateAirport(stats){
 const w=g.world;
 const a=w.airport;

 if(!a.level)return 0;

 const maxCapacity=a.level*1000;

 const priceEffect=clamp(
  Math.pow(85000/a.ticket,1.35),
  .01,3
 );

 const arrivals=Math.min(
  maxCapacity,
  Math.floor(
   (45+stats.attractiveness*2.3)*
   priceEffect*
   (1+w.infrastructure.hotel*.12)*
   (.8+Math.random()*.4)*
   (w.crisis>0?.65:1)
  )
 );

 a.passengers=arrivals;

 a.revenue=arrivals*a.ticket;

 const variableCost=arrivals*52000;
 const maintenance=a.level*450000;

 a.profit=a.revenue-variableCost-maintenance;

 g.cash+=a.profit;
 w.visitorCount+=arrivals;

 return a.profit;
}

function simulateMigration(stats){
 const w=g.world;
 const t=w.territory;

 t.capacity=stats.capacity;
 t.attractiveness=stats.attractiveness;

 const available=Math.max(
  0,t.capacity-t.population
 );

 const potential=Math.floor(
  (stats.attractiveness/100)*
  (20+w.airport.passengers*.12)*
  (.8+Math.random()*.4)
 );

 const employmentLimit=Math.max(
  0,Math.floor(stats.jobs*2.5)-t.population
 );

 const arriving=Math.min(
  available,potential,employmentLimit
 );

 const leaving=Math.floor(
  t.population*
  Math.max(0,55-stats.attractiveness)/2500
 );

 const movement=arriving-leaving;

 t.population=clamp(
  t.population+movement,0,t.capacity
 );

 t.migration=movement;
}

function createContinent(){
 const w=g.world;

 if(w.territory.created)return;

 const cost=500000000;

 if(g.cash<cost){
  return notify(
   "Ce mégaprojet nécessite 500 millions FCFA.",
   true
  );
 }

 const raw=prompt(
  "Nom de ton continent fictif",
  "Novaterra"
 );

 if(!raw||!raw.trim())return;

 g.cash-=cost;
 w.territory.created=true;
 w.territory.name=raw.trim().slice(0,45);
 w.territory.expansion=1;

 notifyWorld(
  "Création du territoire fictif "+w.territory.name+"."
 );

 finish("Nouveau territoire créé.");
}

function expandContinent(){
 const w=g.world;
 const t=w.territory;

 if(!t.created)return;

 const cost=t.expansion*30000000;

 if(g.cash<cost){
  return notify("Fonds insuffisants.",true);
 }

 g.cash-=cost;
 t.expansion++;

 finish("Territoire agrandi.");
}

function simulateNationalSystems(stats){
 const w=g.world;
 const n=g.nation;

 if(!n.founded)return;

 const population=w.territory.population;

 const extraTax=Math.round(
  population*220*n.tax/100
 );

 n.cash+=extraTax;
 n.lastBalance+=extraTax;

 if(n.cash>=0){
  w.research.points+=Math.floor(
   n.research/5000
  )+w.infrastructure.university*2;

  const target=Math.floor(n.defense/2500);

  w.defense.personnel+=Math.round(
   (target-w.defense.personnel)*.1
  );

  w.defense.readiness=clamp(
   w.defense.readiness+
   (n.defense>10000?.5:-.2)
  );
 }else{
  w.defense.readiness=clamp(
   w.defense.readiness-.5
  );
 }

 if(w.research.points>=w.research.level*500){

  w.research.points-=w.research.level*500;
  w.research.level++;

  notifyWorld(
   "Nouveau niveau scientifique : "+
   w.research.level+"."
  );
 }

 if(n.president){
  n.popularity=clamp(
   n.popularity+
   (stats.attractiveness-55)*.008
  );
 }
}

function worldEconomicEvent(){
 const w=g.world;

 if(w.crisis>0){
  w.crisis--;

  if(!w.crisis){
   notifyWorld("La crise économique mondiale prend fin.");
  }
 }

 if(!w.crisis&&Math.random()<.018){
  w.crisis=random(3,9);

  notifyWorld(
   "Crise économique mondiale : baisse temporaire des exportations."
  );
 }

 if(Math.random()<.08){
  const m=w.markets[random(0,w.markets.length-1)];

  const delta=random(-15,20);

  m.demand=clamp(m.demand+delta,35,200);

  notifyWorld(
   countryName(m.code)+
   (delta>=0?
    " connaît une accélération de la demande.":
    " connaît un ralentissement commercial.")
  );
 }
}

function checkAchievements(){
 const w=g.world;

 const achievements=[
  ["Première vente",g.sales>=1],
  ["Millionnaire",g.personal>=1000000],
  ["Exportateur",w.markets.filter(m=>m.open).length>=2],
  ["Entreprise internationale",
   w.markets.filter(m=>m.open).length>=10],
  ["Partenaire public",w.completed>=1],
  ["Bâtisseur",g.city.lots.length>=10],
  ["Président",g.nation.founded],
  ["Aviation internationale",w.airport.level>=1],
  ["Métropole",w.territory.population>=10000],
  ["Puissance scientifique",w.research.level>=5],
  ["Fondateur continental",w.territory.created],
  ["Milliardaire",g.personal>=1000000000]
 ];

 for(const [name,ok] of achievements){
  if(ok&&!w.achievements.includes(name)){
   w.achievements.push(name);
   notifyWorld("🏆 Succès débloqué : "+name+".");
  }
 }
}

function simulateWorld(){
 const w=ensureWorld();

 worldEconomicEvent();
 simulateRivals();
 simulateConstruction();

 const markets=simulateMarkets();
 const payments=simulateContracts();

 const stats=territoryStats();

 const airportProfit=simulateAirport(stats);

 simulateMigration(stats);
 simulateNationalSystems(stats);

 g.cash-=stats.maintenance;

 w.lastMaintenance=stats.maintenance;

 w.lastWorldProfit=
  markets.profit+
  airportProfit-
  stats.maintenance;

 w.lastPayments=payments;

 checkAchievements();

 if(g.cash<0){
  speed=0;
 }
}

/* INTERFACES INTERNATIONALES */

let selectedCountry="GH";
let marketFilter="";

function marketsView(){
 const w=ensureWorld();

 const open=w.markets.filter(m=>m.open);

 const sorted=w.markets.slice().sort(
  (a,b)=>countryName(a.code).localeCompare(
   countryName(b.code),"fr"
  )
 );

 return `
 <h1>🌍 Marchés mondiaux</h1>

 <div class="hero">
  <h2>${w.markets.length} marchés disponibles</h2>
  <p>Chaque marché possède une économie simulée.</p>
 </div>

 <div class="grid">
  ${block("Marchés ouverts",open.length)}
  ${block("Ventes internationales",
   money(w.internationalRevenue),"Dernière semaine","green")}
  ${block("Résultat international",
   money(w.internationalProfit),"Après charges",
   w.internationalProfit>=0?"green":"red")}
 </div>

 ${w.crisis?`
  <div class="notice">
   Crise mondiale en cours — ${w.crisis} semaines restantes.
  </div>`:""}

 <div class="card">
  <h3>Choisir un pays</h3>

  <select id="marketChoice"
   onchange="selectedCountry=this.value;render()">
   ${sorted.map(m=>`
    <option value="${m.code}"
     ${m.code===selectedCountry?"selected":""}>
     ${esc(countryName(m.code))}
    </option>`).join("")}
  </select>

  ${marketDetails(getMarket(selectedCountry))}
 </div>

 <h2 style="margin-top:22px">Mes implantations</h2>

 <div class="grid">
  ${open.map(m=>`
   <div class="card">
    <h3>${esc(countryName(m.code))}</h3>
    ${m.code==="TG"?
     "<p>Siège social</p>":
     `<p>Revenus : ${money(m.revenue)}</p>
      <p class="${m.profit>=0?"green":"red"}">
       Résultat : ${money(m.profit)}
      </p>
      <button class="secondary"
       onclick="modifyMarketPrice('${m.code}')">
       Prix local
      </button>
      <button class="danger"
       onclick="closeMarket('${m.code}')">
       Fermer
      </button>`}
   </div>`).join("")}
 </div>`;
}

function marketDetails(m){
 if(!m)return "";

 return `
 <h2>${esc(countryName(m.code))}</h2>

 <p>Demande : ${m.demand} %</p>
 <p>Pouvoir d'achat : ${m.purchasing} %</p>
 <p>Fiscalité : ${m.tax} %</p>
 <p>Concurrence : ${m.competition} %</p>

 ${bar("Stabilité",m.stability)}
 ${bar("Confiance",m.confidence)}

 <p>Prix local : ${m.priceIndex} %</p>

 ${m.open?
  `<span class="tag">Marché actif</span>`:
  `<p>Coût d'implantation : ${money(marketEntryCost(m))}</p>
   <button onclick="openMarket('${m.code}')">
    Ouvrir une filiale
   </button>`}`;
}

function rivalsView(){
 const w=ensureWorld();

 const sorted=w.rivals.slice().sort(
  (a,b)=>b.cash-a.cash
 );

 return `
 <h1>⚔️ Concurrence mondiale</h1>

 <p class="muted">
 Les entreprises simulées ajustent leurs prix et leur stratégie.
 Les parts affichées comparent les concurrents entre eux.
 </p>

 <div class="grid">
 ${sorted.map(r=>`
  <div class="card">
   <h3>${esc(r.name)}</h3>
   <span class="tag">
    ${r.bankrupt?"Faillite":
    ["Rentabilité","Croissance","Prix bas"][r.strategy]}
   </span>

   <p style="margin-top:15px">
    Trésorerie : ${money(r.cash)}
   </p>

   <p>Indice de prix : ${r.price}%</p>
   <p>Employés : ${r.staff}</p>
   <p>Ventes : ${money(r.revenue)}</p>

   <p class="${r.profit>=0?"green":"red"}">
    Résultat : ${money(r.profit)}
   </p>

   ${bar("Réputation",r.reputation)}
   ${bar("Part relative",
    r.bankrupt?0:r.marketShare)}
  </div>`).join("")}
 </div>`;
}

function contractsView(){
 const w=ensureWorld();

 return `
 <h1>📩 Contrats publics</h1>

 <div class="grid">
  ${block("Propositions",w.offers.length)}
  ${block("Chantiers",w.contracts.length)}
  ${block("Projets terminés",w.completed)}
 </div>

 <div class="card">
  ${bar("Confiance gouvernementale",
   w.governmentTrust)}
  <p class="muted">
   Les gouvernements étudient périodiquement
   de nouveaux projets.
  </p>
 </div>

 <h2 style="margin-top:20px">Nouvelles propositions</h2>

 <div class="grid">
 ${w.offers.map(o=>`
  <div class="card">
   <span class="tag">${esc(countryName(o.code))}</span>
   <h3 style="margin-top:10px">${esc(o.name)}</h3>

   <p>Investissement : ${money(o.cost)}</p>
   <p>Paiement final : ${money(o.reward)}</p>

   <p class="${o.reward>=o.cost?"green":"red"}">
    Marge prévue : ${money(o.reward-o.cost)}
   </p>

   <p>Durée : ${o.duration} semaines</p>
   <p>Expiration : ${o.expiry-g.week} semaines</p>

   <div class="row">
    <button onclick="acceptContract(${o.id})">
     Accepter
    </button>
    <button class="secondary"
     onclick="negotiateContract(${o.id})"
     ${o.negotiated?"disabled":""}>
     Négocier
    </button>
    <button class="danger"
     onclick="refuseContract(${o.id})">
     Refuser
    </button>
   </div>
  </div>`).join("")||
  `<div class="card">Aucune proposition en attente.</div>`}
 </div>

 <h2>Contrats en cours</h2>

 <div class="grid">
 ${w.contracts.map(o=>`
  <div class="card">
   <h3>${esc(o.name)}</h3>
   <p>${esc(countryName(o.code))}</p>
   <p>Paiement : ${money(o.reward)}</p>
   <p>Fin prévue dans ${o.end-g.week} semaines</p>
  </div>`).join("")||
  `<div class="card">Aucun contrat en cours.</div>`}
 </div>`;
}

function aviationView(){
 const w=ensureWorld();
 const a=w.airport;

 return `
 <h1>✈️ Transport aérien</h1>

 <div class="hero">
  <h2>${esc(g.city.name)} International</h2>
  <p>Niveau ${a.level}/10</p>
  <p>Capacité : ${a.level*1000} voyageurs par semaine</p>
 </div>

 <div class="grid">
  ${block("Passagers",a.passengers)}
  ${block("Prix du billet",money(a.ticket))}
  ${block("Recettes",money(a.revenue))}
  ${block("Résultat",money(a.profit),"Dernière semaine",
   a.profit>=0?"green":"red")}
  ${block("Voyageurs cumulés",
   w.visitorCount.toLocaleString("fr-FR"))}
 </div>

 <div class="card">
  <h3>Administration de l'aéroport</h3>

  <p>Coût du prochain niveau :
   ${money(airportCost())}</p>

  <p>Durée du chantier : 12 semaines.</p>

  <div class="row">
   <button onclick="buildAirport()">
    ${a.level?"Agrandir":"Construire"}
   </button>
   <button class="secondary" onclick="setTicket()">
    Modifier le billet
   </button>
  </div>

  <hr>

  <p>Coût variable par passager : 52 000 F.</p>
  <p>Entretien : 450 000 F par niveau et par semaine.</p>

  <small>
   Les tarifs réduits peuvent augmenter la demande
   mais diminuer ta rentabilité.
  </small>
 </div>`;
}

function territoryView(){
 const w=ensureWorld();
 const t=w.territory;
 const stats=territoryStats();

 return `
 <h1>🗺️ Développement territorial</h1>

 <div class="hero">
  <h2>${t.created?esc(t.name):esc(g.city.name)}</h2>
  <p>${t.created?
   "Territoire continental fictif — niveau "+t.expansion:
   "Région métropolitaine"}</p>
 </div>

 <div class="grid">
  ${block("Habitants supplémentaires",
   t.population.toLocaleString("fr-FR"))}

  ${block("Capacité des nouveaux logements",
   stats.capacity.toLocaleString("fr-FR"))}

  ${block("Emplois disponibles",
   stats.jobs.toLocaleString("fr-FR"))}

  ${block("Migration nette",t.migration,
   "Dernière semaine",t.migration>=0?"green":"red")}

  ${block("Entretien",money(stats.maintenance),
   "Par semaine","gold")}
 </div>

 <div class="card">
  ${bar("Attractivité territoriale",
   stats.attractiveness)}

  ${!t.created?`
   <h3>Créer un continent fictif</h3>
   <p>Prix : 500 000 000 F</p>
   <button onclick="createContinent()">
    Créer mon continent
   </button>`:`
   <button onclick="expandContinent()">
    Agrandir — ${money(t.expansion*30000000)}
   </button>`}
 </div>

 <h2 style="margin-top:20px">Chantiers en cours</h2>

 <div class="grid">
 ${w.construction.map(c=>{
  const b=megaBuildings[c.id];

  return `
   <div class="card">
    <h3>${b?b.name:"Aéroport"}</h3>

    ${bar("Avancement",
     (g.week-c.start)/(c.end-c.start)*100)}

    <small>${c.end-g.week} semaines restantes</small>
   </div>`;
 }).join("")||
 `<div class="card muted">Aucun chantier.</div>`}
 </div>

 <h2>Infrastructures modernes</h2>

 <div class="grid">
 ${Object.entries(megaBuildings).map(([id,b])=>`
  <div class="card">
   <h3>${b.icon} ${b.name}</h3>
   <span class="tag">Construits : ${w.infrastructure[id]}</span>

   <p style="margin-top:12px">${money(b.cost)}</p>
   <p>Durée : ${b.duration} semaines</p>
   <p>Emplois : +${b.jobs}</p>
   <p>Entretien : ${money(b.maintenance)}</p>
   <p>Capacité : +${b.capacity}</p>

   <button onclick="startMega('${id}')">
    Construire
   </button>
  </div>`).join("")}
 </div>`;
}

function worldOverview(){
 const w=ensureWorld();

 return `
 <h1>🌐 Centre mondial</h1>

 <div class="hero">
  <h2>DOMINIA WORLD ENGINE</h2>
  <p>${countryCodes.length} marchés simulés</p>
  <p>${w.rivals.filter(r=>!r.bankrupt).length}
   entreprises concurrentes actives</p>
 </div>

 <div class="grid">
  ${block("Résultat mondial",
   money(w.lastWorldProfit),
   "Exportations, aviation et entretien",
   w.lastWorldProfit>=0?"green":"red")}

  ${block("Recherche",
   "Niveau "+w.research.level)}

  ${block("Personnel de défense",
   w.defense.personnel.toLocaleString("fr-FR"))}

  ${block("Succès",
   w.achievements.length+"/12")}
 </div>

 <div class="card">
  <h3>Développement national</h3>

  ${bar("Préparation défensive",
   w.defense.readiness)}

  ${bar("Progression scientifique",
   w.research.points/(w.research.level*500)*100)}
 </div>

 <div class="card" style="margin-top:15px">
  <h3>🏆 Mes succès</h3>
  ${w.achievements.map(x=>
   `<div class="item gold">◆ ${esc(x)}</div>`
  ).join("")||"Aucun succès débloqué."}
 </div>

 <div class="card" style="margin-top:15px">
  <h3>Actualités internationales</h3>

  ${w.worldNews.slice(0,15).map(x=>`
   <div class="item">
    <small>Semaine ${x.week}</small>
    <p>${esc(x.text)}</p>
   </div>`).join("")||"Aucune actualité."}
 </div>`;
}

/* INTÉGRATION AU MOTEUR INITIAL */

const originalSimulateWeek=simulateWeek;
const originalDashboard=dashboard;
const originalRender=render;
const originalNewGame=newGame;
const originalSettings=settingsView;
const originalValidSave=validSave;

simulateWeek=function(){
 ensureWorld();

 originalSimulateWeek();

 simulateWorld();
};

newGame=function(){
 originalNewGame();

 if(g){
  ensureWorld();
  save();
  render();
 }
};

dashboard=function(){
 const w=ensureWorld();

 return originalDashboard()+`
 <div class="card" style="margin-top:15px">
  <h3>🌍 Activité internationale</h3>
  <p>Filiales : ${w.markets.filter(m=>m.open).length}</p>
  <p>Propositions publiques : ${w.offers.length}</p>
  <p>Visiteurs : ${w.visitorCount.toLocaleString("fr-FR")}</p>
  <p>Résultat mondial : ${money(w.lastWorldProfit)}</p>

  <div class="row">
   <button onclick="go('markets')">International</button>
   <button class="secondary" onclick="go('contracts')">
    Contrats publics
   </button>
  </div>
 </div>`;
};

pages.splice(
 4,0,
 ["world","🌐 Centre mondial"],
 ["markets","🌍 Pays"],
 ["rivals","⚔️ Concurrence"],
 ["contracts","📩 Contrats"],
 ["aviation","✈️ Aviation"],
 ["territory","🗺️ Territoire"]
);

const worldViews={
 world:worldOverview,
 markets:marketsView,
 rivals:rivalsView,
 contracts:contractsView,
 aviation:aviationView,
 territory:territoryView
};

render=function(){
 if(!g){
  startScreen();
  return;
 }

 ensureWorld();

 const selected=page;

 if(!Object.prototype.hasOwnProperty.call(
  worldViews,selected
 )){
  originalRender();
  return;
 }

 page="home";

 try{
  originalRender();
 }finally{
  page=selected;
 }

 const content=document.querySelector(".content");

 if(content){
  content.innerHTML=
   (saveWarning?
    `<div class="notice">
     Sauvegarde locale indisponible.
    </div>`:"")+
   worldViews[selected]();
 }

 const buttons=document.querySelectorAll("nav button");

 buttons.forEach((button,i)=>{
  button.classList.toggle(
   "active",
   pages[i]&&pages[i][0]===selected
  );
 });
};

/* SAUVEGARDE PRINCIPALE ET SECOURS */

function validWorld(w){
 if(!w||w.version!==WORLD_VERSION)return false;

 const number=x=>typeof x==="number"&&Number.isFinite(x);

 if(!Array.isArray(w.markets)||
 w.markets.length!==countryCodes.length)return false;

 const unique=new Set(w.markets.map(m=>m.code));

 if(unique.size!==countryCodes.length)return false;

 for(const m of w.markets){

  if(!countryCodes.includes(m.code))return false;
  if(typeof m.open!=="boolean")return false;

  if(![
   "demand","purchasing","tax","competition",
   "stability","confidence","revenue","profit","priceIndex"
  ].every(k=>number(m[k])))return false;

  if(m.competition<=0||m.priceIndex<=0)return false;
 }

 if(!Array.isArray(w.rivals)||w.rivals.length>100)return false;

 for(const r of w.rivals){
  if(!r||typeof r.name!=="string")return false;

  if(![
   "cash","price","reputation","marketShare",
   "revenue","profit","staff","strategy"
  ].every(k=>number(r[k])))return false;

  if(r.price<=0)return false;
 }

 if(!w.airport||!w.territory||
 !w.infrastructure||!w.defense||!w.research){
  return false;
 }

 for(const id of Object.keys(megaBuildings)){
  if(!number(w.infrastructure[id])||
  w.infrastructure[id]<0)return false;
 }

 if(!["level","ticket","passengers","revenue","profit"]
 .every(k=>number(w.airport[k])))return false;

 if(w.airport.ticket<=0)return false;

 if(!["population","capacity","migration",
 "attractiveness","expansion"].every(
  k=>number(w.territory[k])
 ))return false;

 if(typeof w.territory.name!=="string")return false;

 if(!["personnel","readiness","trust"].every(
  k=>number(w.defense[k])
 ))return false;

 if(!number(w.research.level)||
 w.research.level<1||!number(w.research.points))return false;

 if(!["offers","contracts","construction","achievements",
 "worldNews"].every(k=>Array.isArray(w[k])))return false;

 if(w.offers.length>100||w.contracts.length>1000||
 w.construction.length>100)return false;

 for(const o of [...w.offers,...w.contracts]){
  if(!o||!countryCodes.includes(o.code)||
  typeof o.name!=="string"||
  !Number.isSafeInteger(o.id)||
  !number(o.cost)||!number(o.reward)||
  !number(o.duration)||!number(o.expiry)){
   return false;
  }
 }

 if(!w.contracts.every(o=>number(o.end)))return false;

 if(!w.construction.every(c=>c&&
 (c.id==="airport"||
 Object.prototype.hasOwnProperty.call(megaBuildings,c.id))&&
 number(c.start)&&number(c.end)&&c.end>c.start))return false;

 if(!w.achievements.every(x=>typeof x==="string"))return false;

 if(!w.worldNews.every(x=>x&&number(x.week)&&
 typeof x.text==="string"))return false;

 if(!["internationalRevenue","internationalProfit",
 "completed","nextOffer","governmentTrust","visitorCount",
 "lastWorldProfit","lastMaintenance","crisis"].every(
  k=>number(w[k])
 ))return false;

 return true;
}

validSave=function(data){
 try{
  if(!originalValidSave(data))return false;

  if(data.world&&!validWorld(data.world))return false;

  return true;
 }catch(e){
  return false;
 }
};

save=function(){
 if(!g)return false;

 ensureWorld();

 try{
  g.world.lastSaved=Date.now();

  if(!validSave(g)){
   throw new Error("État de jeu invalide");
  }

  const current=JSON.stringify(g);
  const previous=localStorage.getItem(WORLD_SAVE);

  if(previous){
   try{
    const parsed=JSON.parse(previous);

    if(validSave(parsed)){
     localStorage.setItem(WORLD_BACKUP,previous);
    }
   }catch(e){}
  }

  localStorage.setItem(WORLD_SAVE,current);

  if(localStorage.getItem(WORLD_SAVE)!==current){
   throw new Error("Écriture incomplète");
  }

  saveWarning=false;
  return true;

 }catch(e){
  saveWarning=true;

  notify(
   "Impossible de sauvegarder localement. Exporte ta partie.",
   true
  );

  return false;
 }
};

function restoreBackup(){
 try{
  const raw=localStorage.getItem(WORLD_BACKUP);

  if(!raw)return notify("Aucune sauvegarde de secours.",true);

  const state=JSON.parse(raw);

  if(!validSave(state)){
   return notify("Sauvegarde de secours invalide.",true);
  }

  if(!confirm("Restaurer la sauvegarde précédente ?"))return;

  speed=0;
  g=state;
  ensureWorld();
  page="home";
  save();
  render();

  notify("Sauvegarde restaurée.");
 }catch(e){
  notify("La restauration a échoué.",true);
 }
}

resetGame=function(){
 if(!confirm("Effacer la partie et les sauvegardes locales ?"))return;

 speed=0;

 try{
  localStorage.removeItem(KEY);
  localStorage.removeItem(WORLD_SAVE);
  localStorage.removeItem(WORLD_BACKUP);
 }catch(e){}

 g=null;
 page="home";
 startScreen();
};

/* TESTS DE SIMULATION */

function worldTests(){
 if(!g)return;

 const original=g;
 const oldSpeed=speed;
 const results=[];

 function test(name,result){
  results.push({
   name,
   ok:Boolean(result)
  });
 }

 try{
  speed=0;

  g=JSON.parse(JSON.stringify(original));
  ensureWorld();

  test(
   "Marchés internationaux",
   g.world.markets.length>190
  );

  test(
   "Togo disponible",
   !!getMarket("TG")
  );

  test(
   "Format de sauvegarde",
   validSave(g)
  );

  const count=g.world.markets.length;

  simulateRivals();

  test(
   "Concurrence autonome",
   g.world.rivals.every(r=>Number.isFinite(r.cash))
  );

  test(
   "Conservation des marchés",
   g.world.markets.length===count
  );

  g.world.airport.level=1;
  g.world.airport.ticket=85000;

  simulateAirport(territoryStats());

  test(
   "Capacité aéroportuaire",
   g.world.airport.passengers<=1000&&
   g.world.airport.passengers>=0
  );

  g.world.infrastructure.housing=2;

  simulateMigration(territoryStats());

  test(
   "Capacité des logements",
   g.world.territory.population<=
   g.world.territory.capacity
  );

  g.world.construction=[{
   id:"school",
   start:g.week-5,
   end:g.week
  }];

  const before=g.world.infrastructure.school;

  simulateConstruction();

  test(
   "Achèvement des chantiers",
   g.world.infrastructure.school===before+1
  );

  for(let i=0;i<100;i++){

   simulateWeek();

   if(!Number.isFinite(g.cash)){
    throw new Error("Trésorerie incorrecte");
   }

   if(g.products.some(p=>p.stock<0)){
    throw new Error("Stock négatif");
   }

  }

  test("100 semaines simulées",true);

  test(
   "Trésorerie numérique",
   Number.isFinite(g.cash)
  );

  test(
   "Stocks non négatifs",
   g.products.every(p=>p.stock>=0)
  );

  test(
   "Sauvegarde après simulation",
   validSave(g)
  );

  const copy=JSON.parse(JSON.stringify(g));

  test(
   "Restauration après sérialisation",
   validSave(copy)&&copy.week===g.week
  );

 }catch(e){
  test("Simulation : "+e.message,false);
 }finally{
  g=original;
  speed=oldSpeed;
 }

 const target=$("worldTestsResult");

 if(target){
  target.innerHTML=results.map(r=>
   `<p class="${r.ok?"green":"red"}">
    ${r.ok?"✓":"✗"} ${esc(r.name)}
   </p>`
  ).join("")+
  `<b>${results.filter(r=>r.ok).length} /
   ${results.length} contrôles réussis.</b>`;
 }
}

settingsView=function(){
 return originalSettings()+`
 <div class="card" style="margin-top:15px">
  <h3>DOMINIA World Edition 0.2</h3>

  <p>Double sauvegarde locale.</p>

  <p>Dernière sauvegarde :
  ${new Date(g.world.lastSaved).toLocaleString("fr-FR")}
  </p>

  <div class="row">
   <button onclick="restoreBackup()">
    Restaurer la copie précédente
   </button>

   <button class="secondary" onclick="worldTests()">
    Tester le moteur mondial
   </button>
  </div>

  <div id="worldTestsResult"
   style="margin-top:12px"></div>
 </div>`;
};

function bootWorld(){
 let recovered=false;
 let invalidFound=false;

 for(const key of [WORLD_SAVE,WORLD_BACKUP,KEY]){
  try{
   const raw=localStorage.getItem(key);

   if(!raw)continue;

   const candidate=JSON.parse(raw);

   if(validSave(candidate)){
    g=candidate;
    recovered=key===WORLD_BACKUP;
    break;
   }else{
    invalidFound=true;
   }
  }catch(e){
   invalidFound=true;
  }
 }

 if(g){
  ensureWorld();

  speed=0;
  page="home";

  render();

  if(recovered){
   notify("La sauvegarde de secours a été restaurée.");
  }
 }else{
  startScreen();

  if(invalidFound){
   notify(
    "Sauvegarde illisible ou stockage indisponible. Vérifie tes exports.",
    true
   );
  }
 }
}

document.addEventListener("visibilitychange",()=>{
 if(document.hidden&&g){
  speed=0;
  save();
 }
 if(!document.hidden&&g){
  render();
 }
});

window.addEventListener("pagehide",()=>{
 if(g)save();
});
