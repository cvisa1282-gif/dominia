"use strict";

/*
 DOMINIA PACK APPROFONDI 3/5 — 2026-12-25, demande de Samuel.
 VILLE 21,22,25,27,29 + POPULATION 32,35,38,39,40 +
 NATURE 81,82,86,87,90.
 21 quartiers avec culture, prix et sécurité propres ·
 22 habitants qui déménagent selon loyers et emplois ·
 25 marchés et commerces de rue autonomes ·
 27 criminalité organisée, gangs, enquêtes policières ·
 29 hôpitaux, urgences, médecins, listes d'attente.
 32 réseaux sociaux des citoyens, influenceurs, rumeurs, buzz ·
 35 générations, enfants qui grandissent et prennent la relève ·
 38 citoyens célèbres (sportifs, artistes, criminels connus) ·
 39 élections locales, maires de quartier élus ·
 40 journaux locaux qui enquêtent sur Samuel et ses entreprises.
 81 saisons réelles, pluies, sécheresses, récoltes selon le
 climat · 82 forêts qui repoussent ou brûlent, faune ·
 86 parcs nationaux et écotourisme · 87 pêche qui s'épuise si
 surexploitée · 90 recyclage et économie circulaire des usines.
 Tout vit chaque jour via le Moteur du Monde (techSimulateDay),
 rien n'est écrit d'avance : noms, rumeurs, articles, campagnes,
 enquêtes et récoltes sont générés selon le contexte (quartiers,
 loyers, emplois, marque, scandales, climat, stocks) sans
 doublons (registre « seen »). Les systèmes interagissent :
 sécheresse -> récoltes -> prix des marchés -> déménagements ;
 gangs -> sécurité des quartiers -> enquêtes -> journaux ->
 buzz ; influenceurs -> marque -> demande ; forêts -> faune ->
 parcs -> écotourisme -> trésor ; pêche surexploitée -> prix du
 poisson -> colère des quartiers côtiers -> élections.
 Décisions journalisées au centre (pack 1) via l'IA secrétaire
 (stabilisation) : le mineur part en résumé, seules les vraies
 décisions remontent, en petit nombre. Propositions (emplacements
 de marché, influenceurs, concessions de parc, partenaires de
 recyclage) stables 10 jours. Assistants guidés une étape à la
 fois. Affichage contextuel : 3 écrans dans Ville (Quartiers et
 ville vivante, Habitants et médias, Nature et climat) + cartes
 repliées là où chaque système sert. Verrous discrets : soutenir
 un candidat, gouverner les quartiers de SA ville et les
 politiques de maires de sa ville demandent sa ville créée
 (premier bâtiment dans Ma ville) ; le reste vit dès le premier
 jour dans le pays hôte. État additif g.pack3, migration douce,
 noms préfixés « p3 » / « P3 », extensions protégées try/catch.
*/

const P3_OFFER_CYCLE_DAYS = 10;
const P3_FIRST = ["Kossi", "Ama", "Yao", "Akou", "Komlan", "Esi",
 "Mensah", "Afi", "Koffi", "Adjoua", "Sena", "Mawuli", "Akossiwa",
 "Tété", "Abla", "Koku", "Dede", "Fofo", "Selom", "Eyram", "Kafui",
 "Nana", "Abalo", "Tchassama", "Padam", "Siméon", "Ruth", "Grâce",
 "Espoir", "Bénédicte", "Aristide", "Florence", "Dieudonné",
 "Patience", "Sika", "Gisèle", "Adjo", "Élise", "Rodrigue",
 "Chantal", "Fabrice", "Larissa", "Ornella", "Prisca", "Jules"];
const P3_LAST = ["Agbo", "Mensah", "Kpodar", "Agbeko", "Tete",
 "Amouzou", "Dossou", "Houngbo", "Adekambi", "Soglo", "Kouadio",
 "Traoré", "Diallo", "Ndiaye", "Osei", "Boateng", "Adeyemi",
 "Okafor", "Mbeki", "Hounkpati", "Gbaguidi", "Azanledji",
 "Kponton", "Lawson", "Wilson", "Bruce", "Olympio", "Agbodjan",
 "Tossou", "Ahouandjinou", "Boukari", "Adjovi", "Kponou",
 "Degboe", "Sossou", "Tchalla", "Kodjo", "Afi", "Elikem"];
/* Quartiers du pays hôte : mêmes noms que les magasins du pack 2,
   pour que loyers, sécurité et clientèles se répondent. */
const P3_QUARTIER_BASE = [
 ["Bè", "marché géant, tissus et pagnes, vie de rue intense", 0.75, 62, 0.16],
 ["Tokoin", "fonctionnaires, étudiants, cafés et librairies", 1.05, 74, 0.13],
 ["Adidogomé", "familles nombreuses, églises, foot de quartier", 0.8, 66, 0.15],
 ["Agoè", "jeunes actifs, chantiers, maquis du soir", 0.9, 70, 0.12],
 ["Hédzranawoé", "artisans, menuisiers, petits ateliers", 0.7, 64, 0.1],
 ["Nyékonakpoè", "villas, expatriés, restaurants calmes", 1.5, 86, 0.05],
 ["Amoutivé", "commerçants, voyageurs, gare routière", 1.0, 68, 0.1],
 ["Kodjoviakopé", "hôtels, bureaux, vie nocturne", 1.2, 72, 0.06],
 ["Aflao", "frontaliers, transporteurs, change de devises", 0.85, 60, 0.08],
 ["Baguida", "pêcheurs, pirogues, fumage du poisson", 0.65, 71, 0.05]
];
const P3_MARKET_TYPES = ["marché de tissus", "marché alimentaire",
 "marché d'artisanat", "marché de nuit", "marché aux poissons",
 "marché de friperie", "marché de fruits et légumes",
 "marché d'électronique d'occasion"];
const P3_GANG_NAMES = ["Les Requins de la Lagune", "Les Fils du Port",
 "La Main Noire", "Les Loups d'Agoè", "Les Frères de la Nuit",
 "Les Serpents de Bè", "Les Pirates du Rail", "Les Ombres d'Aflao",
 "Les Caïmans", "Les Vautours du Marché"];
const P3_PAPER_A = ["Le Phare", "La Voix", "L'Éveil", "Le Tambour",
 "La Lagune", "Le Baobab", "L'Horizon", "La Sirène"];
const P3_PAPER_B = ["du Golfe", "des Quartiers", "du Matin",
 "Populaire", "de Lomé", "du Peuple", "Indépendant", "du Littoral"];
const P3_PARK_BASE = [
 ["Parc national de la Lagune", "lagune, mangrove et oiseaux migrateurs", 4200],
 ["Réserve des Collines Vertes", "collines boisées, singes et cascades", 6800],
 ["Parc de la Savane d'Or", "savane, antilopes et baobabs géants", 11500],
 ["Forêt sacrée d'Avé", "forêt ancienne, arbres centenaires, rites locaux", 1900]
];
const P3_SPECIES = ["singes mona", "antilopes harnachées",
 "calao à casque", "varans du Nil", "tortues marines",
 "hippopotames pygmées", "pangolins", "aigles pêcheurs",
 "crocodiles nains", "perroquets gris"];
const P3_NICHES = ["humour de quartier", "mode et pagnes",
 "cuisine de rue", "foot et paris entre amis", "musique afro",
 "beauté et coiffure", "tech et téléphones", "danse et défis",
 "actualités des quartiers", "entrepreneuriat jeune"];
const P3_PROMISES = ["baisser les loyers des marchés",
 "éclairer toutes les rues", "un dispensaire ouvert la nuit",
 "des emplois pour les jeunes", "nettoyer les caniveaux",
 "sécuriser le marché", "des terrains de foot éclairés",
 "l'eau potable partout", "soutenir les pêcheurs",
 "planter des arbres dans chaque rue"];
const P3_PARTIES = ["Union des Quartiers", "Avenir Commun",
 "Les Bâtisseurs", "Voix du Peuple", "Rassemblement Citoyen",
 "Nouvelle Génération"];
const P3_TRADITIONS = ["commerce de tissus", "pêche en pirogue",
 "menuiserie", "couture et broderie", "vente de maïs grillé",
 "réparation de motos", "coiffure", "maraîchage",
 "transport en taxi-moto", "boulangerie artisanale"];
const P3_JOBS = ["vendeur au marché", "pêcheur", "couturière",
 "mécanicien moto", "enseignant", "infirmière", "chauffeur",
 "menuisier", "coiffeuse", "agriculteur", "gardien", "livreur"];

let p3Wizard = null;
let p3OpenFolds = Object.create(null);
let p3CssDone = false;
let p3LastPage = null;
let p3Ensuring = false;
let p3LastProposalDay = -99;

/* ---------- Utilitaires ---------- */

function p3Day() { return (g && g.day) || ((g.week - 1) * 7 + 1); }
function p3Num(n, fallback) {
 return Number.isFinite(n) ? n : (fallback || 0);
}
function p3Pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function p3Chance(p) { return Math.random() < p; }
function p3Between(min, max) { return min + Math.random() * (max - min); }
function p3Hash(text) {
 let h = 2166136261;
 const s = String(text);
 for (let i = 0; i < s.length; i++) {
  h ^= s.charCodeAt(i);
  h = Math.imul(h, 16777619);
 }
 return (h >>> 0).toString(36);
}
function p3Offline() { return !!globalThis.__dominiaOffline; }
function p3CityFounded() {
 return !!(g && g.city && Array.isArray(g.city.lots) &&
  g.city.lots.length > 0);
}
function p3CityName() {
 return (g && g.city && g.city.name) || "ta ville";
}
function p3Pop() {
 return (g.population && Number.isFinite(g.population.count))
  ? g.population.count : 45;
}
function p3Rivals() {
 return (g.world && Array.isArray(g.world.rivals))
  ? g.world.rivals.filter(r => !r.bankrupt) : [];
}
function p3Spend(amount) {
 amount = Math.round(p3Num(amount));
 if (amount <= 0) return true;
 if (g.cash < amount) return false;
 g.cash -= amount;
 return true;
}
function p3Lock(text) {
 return `<p class="muted">🔒 ${text}</p>`;
}

/* Journalisation au centre (pack 1) via l'IA secrétaire : le
   mineur part en résumé, l'important et les décisions remontent.
   Le journal du jeu est alimenté directement (sans repasser par
   log()) pour ne jamais créer de double entrée. */
function p3Notify(domain, text, opts) {
 opts = opts || {};
 try {
  if (typeof p1Notify === "function") p1Notify(domain, text, opts);
 } catch (e) { /* jamais bloquer le jeu */ }
 try {
  if (g && Array.isArray(g.news)) {
   g.news.unshift({ week: g.week, text: String(text).slice(0, 600) });
   g.news = g.news.slice(0, 100);
  }
 } catch (e) { /* idem */ }
}
function p3PendingKind(kind, ref) {
 if (!g.pack1 || !Array.isArray(g.pack1.notifs)) return false;
 return g.pack1.notifs.some(n => n.action &&
  n.action.status === "pending" && n.action.kind === kind &&
  String((n.action.payload || {}).ref || "") === String(ref || ""));
}
function p3PendingCount() {
 if (!g.pack1 || !Array.isArray(g.pack1.notifs)) return 0;
 return g.pack1.notifs.filter(n => n.action &&
  n.action.status === "pending" &&
  String(n.action.kind || "").startsWith("p3-")).length;
}
/* Décision à valider par Samuel au centre. Anti-flood : au plus
   2 décisions pack 3 en attente, espacées, et rien de non urgent
   pendant l'absence. */
function p3Propose(domain, text, kind, label, payload, opts) {
 opts = opts || {};
 if (p3PendingKind(kind, payload && payload.ref)) return null;
 if (p3Offline() && !opts.urgent) return null;
 if (!opts.urgent) {
  if (p3PendingCount() >= 2) return null;
  if (p3Day() - p3LastProposalDay < 2) return null;
 }
 p3LastProposalDay = p3Day();
 p3Notify(domain, text, Object.assign({}, opts, {
  action: { kind, label, payload: payload || {} } }));
 return true;
}

/* ---------- Génération sans doublons ---------- */

function p3RegisterSeen(sig) {
 const P = p3Ensure();
 if (!P.seen.includes(sig)) P.seen.push(sig);
 if (P.seen.length > 4000) P.seen = P.seen.slice(-4000);
}
function p3Unique(make, kind) {
 const P = p3Ensure();
 for (let i = 0; i < 50; i++) {
  const value = make();
  const sig = p3Hash(kind + "|" + String(value).toLowerCase());
  if (!P.seen.includes(sig)) { p3RegisterSeen(sig); return value; }
 }
 const value = make() + " " + random(100, 999);
 p3RegisterSeen(p3Hash(kind + "|" + value.toLowerCase()));
 return value;
}
function p3PersonName() {
 return p3Unique(() => p3Pick(P3_FIRST) + " " + p3Pick(P3_LAST),
  "personne3");
}
function p3Quartier() {
 const P = p3Ensure();
 return p3Pick(P.quartiers);
}
function p3QuartierByName(name) {
 const P = p3Ensure();
 return P.quartiers.find(q => q.name === name) || P.quartiers[0];
}

/* ---------- État ---------- */

function p3FreshQuartiers() {
 return P3_QUARTIER_BASE.map(([name, culture, rent, security, share]) => ({
  name, culture,
  rentIndex: Math.round(rent * p3Between(0.9, 1.12) * 100) / 100,
  priceIndex: Math.round(rent * p3Between(0.85, 1.15) * 100) / 100,
  security: Math.round(clamp(security * p3Between(0.88, 1.1))),
  popShare: share, pop: 0,
  mood: random(48, 72), jobs: random(30, 75),
  services: random(35, 80), green: random(20, 70),
  mayor: "", mayorParty: "", policy: "", trend: 0
 }));
}
function p3Fresh() {
 return {
  v: 1, startedDay: 0, seen: [],
  quartiers: p3FreshQuartiers(),
  moves: { lastIn: 0, lastOut: 0, total: 0, log: [] },
  markets: [], nextMarketId: 1,
  gangs: [], nextGangId: 1,
  investigations: [], nextInvId: 1,
  police: { budget: 50, patrols: 40, morale: 55, corruption: 30,
   arrests: 0 },
  hospitals: [], nextHospId: 1,
  healthSys: { vaccination: 35, epidemicRisk: 20, treated: 0,
   waiting: 0, emergencies: 0 },
  social: { influencers: [], nextInfId: 1, buzz: 20, sentiment: 55,
   rumors: [], nextRumorId: 1, posts: [], nextPostId: 1 },
  generations: { families: [], nextFamId: 1, births: 0, deaths: 0,
   successions: 0 },
  celebs: [], nextCelebId: 1,
  elections: { nextDay: 0, campaigns: [], history: [] },
  press: { papers: [], nextPaperId: 1, articles: [], pressure: 20 },
  nature: { season: "", rain: 40, temperature: 29, drought: 0,
   flood: 0, harvest: 60, soil: 62, forecast: "" },
  forest: { cover: 38, fauna: 55, fireRisk: 20, fire: null,
   planted: 0, burned: 0 },
  parks: [], nextParkId: 1,
  fishery: { stock: 72, boats: 340, quota: 100, lastCatch: 0,
   price: 100, overfished: false, moratoriumUntil: 0, fishers: 2100 },
  recycling: { rate: 18, waste: 0, recycled: 0, plants: [],
   nextPlantId: 1, circular: 12, jobs: 0 },
  offers: { cycleStart: 0, items: [] },
  stats: { moves: 0, marketsOpened: 0, marketsClosed: 0,
   gangCrimes: 0, arrests: 0, investigations: 0, treated: 0,
   emergencies: 0, rumors: 0, buzzPeaks: 0, births: 0, deaths: 0,
   successions: 0, celebScandals: 0, elections: 0, articles: 0,
   investigationsPress: 0, droughts: 0, floods: 0, fires: 0,
   parkVisitors: 0, fishCaught: 0, moratoriums: 0, recycled: 0,
   treesPlanted: 0 }
 };
}

function p3Ensure() {
 if (!g) return null;
 if (p3Ensuring && g.pack3) return g.pack3;
 if (!g.pack3 || typeof g.pack3 !== "object" ||
     Array.isArray(g.pack3)) {
  g.pack3 = p3Fresh();
 }
 const P = g.pack3;
 const fresh = p3Fresh();
 for (const k of Object.keys(fresh)) {
  if (P[k] === undefined) P[k] = fresh[k];
 }
 for (const k of ["seen", "quartiers", "markets", "gangs",
      "investigations", "hospitals", "celebs", "parks"]) {
  if (!Array.isArray(P[k])) P[k] = [];
 }
 for (const k of ["moves", "police", "healthSys", "social",
      "generations", "elections", "press", "nature", "forest",
      "fishery", "recycling", "offers", "stats"]) {
  if (!P[k] || typeof P[k] !== "object" || Array.isArray(P[k])) {
   P[k] = fresh[k];
  }
 }
 for (const k of Object.keys(fresh.stats)) {
  if (!Number.isFinite(P.stats[k])) P.stats[k] = 0;
 }
 for (const k of ["nextMarketId", "nextGangId", "nextInvId",
      "nextHospId", "nextCelebId", "nextParkId"]) {
  if (!Number.isFinite(P[k]) || P[k] < 1) P[k] = 1;
 }
 if (!Array.isArray(P.moves.log)) P.moves.log = [];
 if (!Array.isArray(P.social.influencers)) P.social.influencers = [];
 if (!Array.isArray(P.social.rumors)) P.social.rumors = [];
 if (!Array.isArray(P.social.posts)) P.social.posts = [];
 if (!Array.isArray(P.generations.families)) P.generations.families = [];
 if (!Array.isArray(P.elections.campaigns)) P.elections.campaigns = [];
 if (!Array.isArray(P.elections.history)) P.elections.history = [];
 if (!Array.isArray(P.press.papers)) P.press.papers = [];
 if (!Array.isArray(P.press.articles)) P.press.articles = [];
 if (!Array.isArray(P.recycling.plants)) P.recycling.plants = [];
 if (!Array.isArray(P.offers.items)) P.offers.items = [];
 if (!P.quartiers.length) P.quartiers = p3FreshQuartiers();
 if (!P.startedDay) P.startedDay = p3Day();
 if (!P.elections.nextDay) {
  P.elections.nextDay = p3Day() + random(35, 70);
 }
 p3Ensuring = true;
 try { p3SeedWorld(P); } finally { p3Ensuring = false; }
 return P;
}

/* Le monde vit dès le premier jour (quartiers, marchés, gangs,
   hôpitaux, influenceurs, familles, célébrités, journaux, parcs,
   pêche, recyclage des concurrents) mais Samuel part à zéro :
   aucun marché à lui, aucun contrat, aucune concession. */
function p3SeedWorld(P) {
 if (!P.markets.length) {
  for (let i = 0; i < 8; i++) P.markets.push(p3MakeMarket());
 }
 if (!P.gangs.length) {
  for (let i = 0; i < 4; i++) P.gangs.push(p3MakeGang());
 }
 if (!P.hospitals.length) {
  for (let i = 0; i < 4; i++) P.hospitals.push(p3MakeHospital());
 }
 if (!P.social.influencers.length) {
  for (let i = 0; i < 8; i++) {
   P.social.influencers.push(p3MakeInfluencer());
  }
 }
 if (!P.generations.families.length) {
  for (let i = 0; i < 10; i++) {
   P.generations.families.push(p3MakeFamily());
  }
 }
 if (!P.celebs.length) {
  for (let i = 0; i < 8; i++) P.celebs.push(p3MakeCeleb());
 }
 if (!P.press.papers.length) {
  for (let i = 0; i < 4; i++) P.press.papers.push(p3MakePaper());
 }
 if (!P.parks.length) {
  for (const [name, ecosystem, hectares] of P3_PARK_BASE) {
   P.parks.push({ id: P.nextParkId++, name, ecosystem, hectares,
    fauna: random(45, 80), visitors: 0, lastVisitors: 0,
    lastIncome: 0, totalIncome: 0, protection: random(35, 65),
    concession: null });
  }
 }
 if (!P.recycling.plants.length) {
  for (let i = 0; i < 2; i++) {
   P.recycling.plants.push(p3MakePlant("concurrent"));
  }
 }
 for (const q of P.quartiers) {
  if (!q.mayor) {
   q.mayor = p3PersonName();
   q.mayorParty = p3Pick(P3_PARTIES);
   q.policy = p3Pick(P3_PROMISES);
  }
 }
}

/* ---------- Fabriques génératives ---------- */

function p3MakeMarket(owner) {
 const P = g.pack3;
 const q = p3Quartier();
 const type = p3Pick(P3_MARKET_TYPES);
 const name = p3Unique(() => "Marché " + p3Pick(
  ["de " + q.name, "des " + p3Pick(["Manguiers", "Pagnes",
   "Pêcheurs", "Artisans", "Femmes", "Jeunes", "Baobabs"]),
   p3Pick(["Central", "Populaire", "du Soir", "de l'Aube"]) +
   " de " + q.name]), "marche");
 return { id: P.nextMarketId++, name, quartier: q.name, type,
  vendors: random(40, 420), footfall: random(35, 90),
  rent: Math.round(18000 * q.rentIndex * p3Between(0.8, 1.3)),
  health: random(45, 85), owner: owner || "autonome",
  rivalName: owner === "concurrent"
   ? (p3Rivals()[0] ? p3Pick(p3Rivals()).name : "un concurrent")
   : "",
  lastIncome: 0, totalIncome: 0, ageDays: random(60, 2400),
  founder: p3PersonName(), heir: "" };
}
function p3MakeGang() {
 const P = g.pack3;
 const q = p3Quartier();
 const name = p3Unique(() => p3Pick(P3_GANG_NAMES) +
  (p3Chance(0.4) ? " de " + q.name : ""), "gang");
 return { id: P.nextGangId++, name, quartier: q.name,
  strength: random(25, 70), territory: [q.name],
  income: 0, heat: random(10, 45), leader: p3PersonName(),
  active: true, crimes: 0, extortionUntil: 0 };
}
function p3MakeHospital(owner) {
 const P = g.pack3;
 const q = p3Quartier();
 const name = p3Unique(() => p3Pick(["Hôpital", "Clinique",
  "Centre de santé", "Polyclinique"]) + " " + p3Pick(
  ["de " + q.name, "des " + p3Pick(["Manguiers", "Familles",
   "Enfants", "Mères"]), p3Pick(["Saint-", ""]) +
   p3Pick(["Luc", "Marie", "Joseph", "Anne"]) +
   " de " + q.name]), "hopital");
 const beds = random(30, 320);
 return { id: P.nextHospId++, name, quartier: q.name, beds,
  doctors: Math.max(3, Math.round(beds / random(9, 16))),
  nurses: Math.max(8, Math.round(beds / random(4, 7))),
  queue: random(5, 60), waitDays: Math.round(p3Between(1, 9)),
  quality: random(42, 86), owner: owner || "public",
  stock: random(45, 90), lastTreated: 0, emergencies: 0 };
}
function p3MakeInfluencer() {
 const P = g.pack3;
 const name = p3PersonName();
 const handle = p3Unique(() => "@" + name.split(" ")[0]
  .toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") +
  p3Pick(["_officiel", ".228", "_lome", "_queen", "_king", "228",
   "_vibes", "_pro"]), "handle");
 return { id: P.social.nextInfId++, name, handle,
  quartier: p3Quartier().name,
  followers: Math.round(p3Between(4000, 850000)),
  engagement: random(25, 92), niche: p3Pick(P3_NICHES),
  mood: random(45, 85), contractUntil: 0, fee: 0, posts: 0 };
}
function p3MakeFamily() {
 const P = g.pack3;
 const last = p3Pick(P3_LAST);
 const members = [];
 const adults = random(1, 3);
 for (let i = 0; i < adults; i++) {
  members.push({ name: p3Pick(P3_FIRST) + " " + last,
   age: random(26, 68), role: i === 0 ? "chef de famille" : "adulte",
   job: p3Pick(P3_JOBS) });
 }
 const kids = random(0, 4);
 for (let i = 0; i < kids; i++) {
  members.push({ name: p3Pick(P3_FIRST) + " " + last,
   age: random(0, 17), role: "enfant", job: "école" });
 }
 return { id: P.generations.nextFamId++,
  name: "Famille " + last, quartier: p3Quartier().name, members,
  wealth: random(20, 85), tradition: p3Pick(P3_TRADITIONS),
  generation: random(1, 4) };
}
function p3MakeCeleb() {
 const P = g.pack3;
 const kind = p3Pick(["sportif", "sportive", "artiste",
  "chanteuse", "rappeur", "actrice", "criminel connu",
  "boxeur", "footballeur", "danseuse"]);
 return { id: P.nextCelebId++, name: p3PersonName(), kind,
  quartier: p3Quartier().name, fame: random(35, 95),
  form: random(40, 95), wealth: random(30, 95), scandals: 0,
  sponsorUntil: 0, age: random(19, 48), retired: false,
  lastFeat: "" };
}
function p3MakePaper() {
 const P = g.pack3;
 const name = p3Unique(() => p3Pick(P3_PAPER_A) + " " +
  p3Pick(P3_PAPER_B), "journal");
 return { id: P.press.nextPaperId++, name,
  stance: p3Pick(["indépendant", "proche du pouvoir",
   "populaire", "d'investigation", "économique"]),
  readers: Math.round(p3Between(8000, 240000)),
  credibility: random(40, 88), investigating: null,
  articles: 0 };
}
function p3MakePlant(owner) {
 const P = g.pack3;
 const name = p3Unique(() => p3Pick(["Éco", "Recy", "Verte",
  "Circulaire", "Propre"]) + p3Pick(["Lagune", "Sahel", "Cycle",
  "Matière", "Avenir"]) + " " + p3Pick(["Recyclage", "Tri",
  "Valorisation", "Industries"]), "recyclage");
 return { id: P.recycling.nextPlantId++, name,
  owner: owner || "concurrent",
  rivalName: owner === "concurrent" && p3Rivals().length
   ? p3Pick(p3Rivals()).name : "",
  capacity: random(40, 160), rate: random(30, 75),
  lastIncome: 0, totalIncome: 0, jobs: random(25, 140) };
}

/* ---------- Propositions stables 10 jours ---------- */

function p3GenOffers() {
 const P = p3Ensure();
 const items = [];
 for (let i = 0; i < 3; i++) {
  const q = p3Quartier();
  items.push({ id: "marche-" + i, kind: "marche",
   quartier: q.name, type: p3Pick(P3_MARKET_TYPES),
   setup: Math.round(p3Between(180000, 650000) * q.rentIndex),
   rent: Math.round(16000 * q.rentIndex * p3Between(0.85, 1.25)),
   vendors: random(50, 300), used: false });
 }
 for (const inf of [...P.social.influencers]
      .sort(() => Math.random() - 0.5).slice(0, 3)) {
  items.push({ id: "inf-" + inf.id, kind: "influenceur",
   infId: inf.id, name: inf.name, handle: inf.handle,
   followers: inf.followers, niche: inf.niche,
   fee: Math.round(30000 + inf.followers * p3Between(0.08, 0.22)),
   days: 30, used: false });
 }
 for (const park of P.parks.filter(p => !p.concession)
      .slice(0, 2)) {
  items.push({ id: "parc-" + park.id, kind: "parc",
   parkId: park.id, name: park.name,
   setup: Math.round(p3Between(400000, 1400000)),
   share: random(25, 45), years: random(2, 5), used: false });
 }
 for (let i = 0; i < 2; i++) {
  items.push({ id: "recy-" + i, kind: "recyclage",
   capacity: random(60, 200),
   setup: Math.round(p3Between(350000, 1100000)),
   quartier: p3Quartier().name, used: false });
 }
 P.offers = { cycleStart: p3Day(), items };
 return P.offers;
}
function p3Offers() {
 const P = p3Ensure();
 if (!P.offers.items.length ||
     p3Day() - P.offers.cycleStart >= P3_OFFER_CYCLE_DAYS) {
  /* Une proposition en cours de sélection ne disparaît jamais
     sous les doigts de Samuel. */
  if (p3Wizard && P.offers.items.length) return P.offers;
  return p3GenOffers();
 }
 return P.offers;
}
function p3OfferById(id) {
 return p3Offers().items.find(o => o.id === id) || null;
}
function p3OffersLeftText() {
 const left = P3_OFFER_CYCLE_DAYS -
  (p3Day() - p3Offers().cycleStart);
 return "propositions stables encore " + Math.max(0, left) +
  " jour(s)";
}

/* ---------- 81. Saisons, climat, récoltes (socle du jour) ---------- */

function p3SeasonOf(day) {
 /* Année de jeu : jour 1 = 24 décembre. Saisons du Golfe de
    Guinée : grande saison sèche, grande saison des pluies,
    petite saison sèche, petite saison des pluies. */
 const d = ((day + 357) % 365 + 365) % 365; /* jour de l'année */
 if (d < 60) return { name: "grande saison sèche", rain: 12,
  temp: 32, harvest: 55 };
 if (d < 150) return { name: "grande saison des pluies", rain: 82,
  temp: 28, harvest: 78 };
 if (d < 210) return { name: "petite saison sèche", rain: 30,
  temp: 30, harvest: 88 };
 if (d < 300) return { name: "petite saison des pluies", rain: 64,
  temp: 28, harvest: 72 };
 return { name: "grande saison sèche", rain: 14, temp: 32,
  harvest: 58 };
}
function p3DailyNature() {
 const P = p3Ensure();
 const N = P.nature;
 const season = p3SeasonOf(p3Day());
 const changed = N.season && N.season !== season.name;
 N.season = season.name;
 N.rain = Math.round(clamp(N.rain +
  (season.rain - N.rain) * 0.08 + p3Between(-9, 9)));
 N.temperature = Math.round((season.temp +
  p3Between(-1.6, 1.6)) * 10) / 10;
 /* Sécheresse : la pluie manque durablement. */
 if (N.rain < 18) N.drought = clamp(N.drought + p3Between(1, 3.4));
 else N.drought = clamp(N.drought - p3Between(1.5, 4));
 /* Inondations : trop de pluie d'un coup, caniveaux débordent. */
 if (N.rain > 86) N.flood = clamp(N.flood + p3Between(4, 12));
 else N.flood = clamp(N.flood - p3Between(2, 6));
 N.soil = clamp(N.soil + (N.rain - 45) * 0.02 +
  (P.forest.cover - 38) * 0.01 - (N.drought > 50 ? 0.25 : 0));
 N.harvest = Math.round(clamp(season.harvest +
  (N.soil - 60) * 0.35 - N.drought * 0.32 - N.flood * 0.22 +
  p3Between(-2, 2), 5, 100));
 const next = p3SeasonOf(p3Day() + 14);
 N.forecast = next.name === season.name
  ? season.name + " encore au moins deux semaines"
  : "dans ~2 semaines : " + next.name;
 if (changed) {
  p3Notify("ville", "🌦️ Changement de saison : la " + season.name +
   " commence (pluie " + N.rain + "/100, " + N.temperature +
   " °C). Récoltes attendues : " + N.harvest + "/100. Les marchés," +
   " la pêche et les hôpitaux vont le sentir.", { page: "nature" });
 }
 if (N.drought > 62 && p3Chance(0.05)) {
  P.stats.droughts++;
  const cost = random(120000, 420000);
  p3Propose("ville", "☀️ Sécheresse installée (indice " +
   Math.round(N.drought) + "/100) : les récoltes tombent à " +
   N.harvest + "/100, les prix alimentaires grimpent dans les" +
   " quartiers. Financer une aide aux agriculteurs et des" +
   " citernes d'eau pour " + money(cost) + " ?",
   "p3-secheresse", "Financer l'aide sécheresse",
   { ref: "secheresse-" + p3Day(), cost }, { page: "nature" });
 }
 if (N.flood > 55 && p3Chance(0.06)) {
  P.stats.floods++;
  const q = p3Quartier();
  q.mood = clamp(q.mood - 6);
  q.services = clamp(q.services - 4);
  p3Notify("ville", "🌊 Inondations à " + q.name +
   " : rues sous l'eau, marché ralenti, habitants en colère" +
   " contre les caniveaux bouchés. Le maire " + q.mayor +
   " promet des travaux.", { page: "quartiers" });
 }
 /* La récolte pèse sur les prix des marchés et l'informel. */
 if (g.pack2 && g.pack2.informal) {
  g.pack2.informal.vendors = Math.max(60, Math.round(
   g.pack2.informal.vendors *
   (1 + (N.harvest - 62) * 0.0004)));
 }
}

/* ---------- 21. Quartiers + 22. Déménagements ---------- */

function p3DailyQuartiers() {
 const P = p3Ensure();
 const totalPop = Math.max(45, p3Pop());
 /* Synchronisation douce avec les magasins du pack 2 : mêmes
    quartiers, loyers et affluence se répondent. */
 const p2q = (g.pack2 && Array.isArray(g.pack2.quartiers))
  ? g.pack2.quartiers : [];
 for (const q of P.quartiers) {
  const gangHeat = P.gangs.filter(x => x.active &&
   x.territory.includes(q.name))
   .reduce((s, x) => s + x.strength, 0);
  const marketPull = P.markets.filter(m => m.quartier === q.name)
   .reduce((s, m) => s + m.footfall, 0) / 12;
  const hospPull = P.hospitals.filter(h => h.quartier === q.name)
   .length * 3;
  q.jobs = clamp(q.jobs + p3Between(-1.4, 1.4) +
   marketPull * 0.02 - (P.nature.drought > 55 ? 0.12 : 0));
  q.services = clamp(q.services + p3Between(-0.8, 0.8) +
   hospPull * 0.01);
  q.green = clamp(q.green + (P.forest.cover - q.green) * 0.004 +
   p3Between(-0.4, 0.4));
  const securityTarget = clamp(78 - gangHeat * 0.32 +
   P.police.patrols * 0.22 - P.police.corruption * 0.18 +
   (q.policy.includes("éclairer") ? 6 : 0) +
   (q.policy.includes("sécuriser") ? 8 : 0));
  q.security = Math.round(clamp(q.security +
   (securityTarget - q.security) * 0.05 + p3Between(-0.7, 0.7)));
  /* Loyers : la demande suit emplois, sécurité, services ; les
     maires qui promettent des loyers bas freinent la hausse. */
  const attract = (q.jobs + q.security + q.services + q.green) / 4;
  const rentDrift = (attract - 58) * 0.00045 -
   (q.policy.includes("loyers") ? 0.0012 : 0) +
   p3Between(-0.0012, 0.0012);
  q.rentIndex = Math.round(clamp(q.rentIndex * (1 + rentDrift),
   0.35, 2.6) * 1000) / 1000;
  q.priceIndex = Math.round(clamp(q.priceIndex *
   (1 + (62 - P.nature.harvest) * 0.00012 + rentDrift * 0.4),
   0.4, 2.4) * 1000) / 1000;
  q.mood = clamp(q.mood + (attract - 55) * 0.012 -
   Math.max(0, q.rentIndex - 1.15) * 0.35 + p3Between(-0.5, 0.5));
  q.trend = Math.round((attract - q.rentIndex * 42) * 10) / 10;
  const twin = p2q.find(x => x.name === q.name);
  if (twin) {
   twin.rent = Math.round(45000 * q.rentIndex);
   twin.footfall = Math.round(clamp(28 + marketPull * 2.2 +
    q.jobs * 0.35, 12, 130));
   twin.income = Math.round(clamp(q.rentIndex * 46, 15, 95));
  }
 }
 /* 22. Déménagements : les habitants comparent loyer, emplois,
    sécurité et services, et bougent pour de vrai. */
 let totalIn = 0, totalOut = 0;
 const shares = P.quartiers.map(q => {
  const score = Math.max(4, q.jobs * 0.34 + q.security * 0.3 +
   q.services * 0.2 + q.green * 0.16 - q.rentIndex * 26 +
   q.mood * 0.1);
  return { q, score };
 });
 const scoreSum = shares.reduce((s, x) => s + x.score, 0);
 for (const { q, score } of shares) {
  const targetShare = score / scoreSum;
  const flow = (targetShare - q.popShare) * 0.06;
  if (flow > 0) totalIn += Math.round(flow * totalPop);
  else totalOut += Math.round(-flow * totalPop);
  q.popShare = clamp(q.popShare + flow, 0.015, 0.45);
  q.pop = Math.round(q.popShare * totalPop);
 }
 const shareTotal = P.quartiers.reduce((s, q) => s + q.popShare, 0);
 for (const q of P.quartiers) {
  q.popShare = q.popShare / shareTotal;
  q.pop = Math.round(q.popShare * totalPop);
 }
 P.moves.lastIn = totalIn;
 P.moves.lastOut = totalOut;
 P.moves.total += totalIn;
 P.stats.moves += totalIn;
 if (totalIn >= 12 && p3Chance(0.3)) {
  const dest = [...P.quartiers].sort((a, b) => b.trend - a.trend)[0];
  const src = [...P.quartiers].sort((a, b) => a.trend - b.trend)[0];
  const text = "🧳 Déménagements : des familles quittent " + src.name +
   " (loyers ×" + src.rentIndex.toFixed(2) + ", sécurité " +
   src.security + "/100) pour " + dest.name + " (emplois " +
   Math.round(dest.jobs) + "/100, culture : " + dest.culture + ").";
  P.moves.log.unshift({ day: p3Day(), text });
  P.moves.log = P.moves.log.slice(0, 24);
  p3Notify("ville", text, { page: "quartiers" });
 }
 /* Les quartiers pèsent sur le bonheur général, doucement. */
 const avgMood = P.quartiers.reduce((s, q) => s + q.mood, 0) /
  P.quartiers.length;
 g.happiness = clamp(p3Num(g.happiness, 75) +
  (avgMood - 58) * 0.004);
}

/* ---------- 25. Marchés et commerces de rue autonomes ---------- */

function p3DailyMarkets() {
 const P = p3Ensure();
 const rainHit = P.nature.rain > 78 ? 0.55 : 1;
 for (const m of [...P.markets]) {
  const q = p3QuartierByName(m.quartier);
  m.ageDays++;
  m.footfall = clamp(m.footfall + (q.jobs - 55) * 0.02 +
   (q.security - 62) * 0.025 + p3Between(-1.6, 1.6));
  m.health = clamp(m.health + p3Between(-1.1, 1.1) +
   (m.owner === "samuel" ? 0.25 : 0) -
   (P.nature.flood > 50 ? 0.7 : 0));
  m.vendors = Math.max(8, Math.round(m.vendors *
   (1 + (m.footfall - 58) * 0.0006 + p3Between(-0.004, 0.004))));
  const gangTax = P.gangs.some(x => x.active &&
   x.territory.includes(m.quartier) && x.strength > 55) ? 0.82 : 1;
  m.lastIncome = Math.round(m.vendors * m.footfall * 2.1 *
   q.priceIndex * rainHit * gangTax *
   (0.55 + m.health / 130));
  m.totalIncome += m.lastIncome;
  if (m.owner === "samuel") {
   const profit = Math.round(m.lastIncome * 0.16 - m.rent / 7);
   g.cash += profit;
   m.lastProfit = profit;
  }
  /* Relève familiale : le fondateur vieillit, un héritier reprend. */
  if (m.ageDays > 1500 && !m.heir && p3Chance(0.004)) {
   m.heir = p3PersonName();
   P.stats.successions++;
   p3Notify("ville", "🧺 " + m.name + " : " + m.founder +
    " passe la main à " + m.heir + ", qui a grandi entre les" +
    " étals. Le marché continue, avec ses habitudes et ses dettes.",
    { page: "quartiers" });
  }
  /* Un marché autonome qui s'effondre ferme ; un autre naît
     ailleurs, sans que Samuel ait rien à faire. */
  if (m.owner === "autonome" && m.health < 14 && p3Chance(0.05)) {
   P.markets = P.markets.filter(x => x.id !== m.id);
   P.stats.marketsClosed++;
   p3Notify("ville", "🧺 " + m.name + " ferme ses étals à " +
    m.quartier + " : trop de loyers, pas assez de clients. Les" +
    " vendeurs se dispersent vers les autres marchés.",
    { page: "quartiers" });
  }
 }
 if (P.markets.length < 9 && p3Chance(0.03)) {
  const m = p3MakeMarket(p3Chance(0.35) ? "concurrent" : "autonome");
  P.markets.push(m);
  P.stats.marketsOpened++;
  p3Notify("ville", "🧺 Nouveau " + m.type + " à " + m.quartier +
   " : « " + m.name + " », " + m.vendors + " vendeurs dès le" +
   " premier jour" + (m.owner === "concurrent"
    ? ", financé par " + m.rivalName + "." : "."),
   { page: "quartiers" });
 }
 /* Concurrence des marchés sur la demande de Samuel. */
 g.competition = clamp(p3Num(g.competition, 1) +
  (P.markets.reduce((s, m) => s + m.footfall, 0) /
   Math.max(1, P.markets.length) - 58) * 0.00004, 0.6, 2);
}
function p3MarketUpgrade(id) {
 const P = p3Ensure();
 const m = P.markets.find(x => x.id === id && x.owner === "samuel");
 if (!m) return;
 const cost = Math.round(m.rent * 6);
 if (!p3Spend(cost)) {
  return notify("Il faut " + money(cost) + " pour rénover.", true);
 }
 m.health = clamp(m.health + 22);
 m.footfall = clamp(m.footfall + 8);
 m.vendors = Math.round(m.vendors * 1.12);
 p3Notify("ville", "🧺 " + m.name + " rénové (" + money(cost) +
  ") : allées propres, éclairage, nouveaux étals à " + m.quartier + ".",
  { page: "quartiers" });
 save(); render();
 notify(m.name + " rénové.");
}
function p3MarketClose(id) {
 const P = p3Ensure();
 const m = P.markets.find(x => x.id === id && x.owner === "samuel");
 if (!m) return;
 P.markets = P.markets.filter(x => x.id !== id);
 const back = Math.round(m.rent * 4);
 g.cash += back;
 p3Notify("ville", "🧺 Tu fermes " + m.name + " à " + m.quartier +
  " et récupères " + money(back) + " de caution et de matériel.",
  { page: "quartiers" });
 save(); render();
 notify(m.name + " fermé, +" + money(back) + ".");
}

/* ---------- 27. Criminalité organisée, gangs, enquêtes ---------- */

function p3DailyGangs() {
 const P = p3Ensure();
 const soc = (g.societe && g.societe.justice) ? g.societe.justice : null;
 for (const gang of [...P.gangs]) {
  if (!gang.active) continue;
  const q = p3QuartierByName(gang.quartier);
  const poverty = clamp(100 - q.jobs - (q.mood - 50) * 0.4);
  gang.strength = clamp(gang.strength +
   (poverty - 52) * 0.012 - P.police.patrols * 0.008 +
   p3Between(-0.9, 0.9), 4, 96);
  gang.income = Math.round(gang.strength * p3Between(320, 760) *
   q.priceIndex);
  gang.heat = clamp(gang.heat + gang.strength * 0.012 -
   P.police.patrols * 0.02 + p3Between(-1, 1));
  /* Expansion : un gang fort prend un quartier voisin. */
  if (gang.strength > 68 && gang.territory.length < 3 &&
      p3Chance(0.012)) {
   const target = p3Quartier();
   if (!gang.territory.includes(target.name)) {
    gang.territory.push(target.name);
    p3Notify("gouvernement", "🕶️ " + gang.name + " étend son" +
     " territoire à " + target.name + " : les commerçants paient" +
     " désormais une « protection » hebdomadaire. Sécurité du" +
     " quartier en chute.", { page: "quartiers" });
   }
  }
  /* Crimes du jour, générés selon le contexte du quartier. */
  if (p3Chance(0.05 + gang.strength / 900)) {
   gang.crimes++;
   P.stats.gangCrimes++;
   const market = P.markets.find(m =>
    gang.territory.includes(m.quartier));
   const crime = p3Pick([
    "un braquage de boutique en plein jour",
    "le vol d'un chargement de téléphones",
    "une rixe entre bandes rivales",
    "l'incendie volontaire d'un étal qui refusait de payer",
    "un racket de taxi-motos à un carrefour",
    "le pillage d'un entrepôt de tissus"]);
   p3Notify("gouvernement", "🕶️ " + gang.name + " : " + crime +
    " à " + gang.quartier + (market
     ? ", près de " + market.name + "." : ".") +
    " Les habitants réclament des patrouilles.",
    { page: "quartiers" });
   q.mood = clamp(q.mood - 2.5);
   if (soc) soc.crime = clamp(soc.crime + 0.7);
  }
  /* Extorsion contre Samuel : seulement s'il a quelque chose à
     protéger (magasins pack 2 ou marchés pack 3). */
  const samuelAssets = ((g.pack2 && g.pack2.shops)
    ? g.pack2.shops.length : 0) +
   P.markets.filter(m => m.owner === "samuel").length;
  if (samuelAssets > 0 && gang.strength > 52 &&
      p3Day() > gang.extortionUntil && p3Chance(0.008)) {
   gang.extortionUntil = p3Day() + 45;
   const cost = Math.round(p3Between(60000, 260000));
   p3Propose("gouvernement", "🕶️ " + gang.name + " exige " +
    money(cost) + " de « protection » pour tes commerces à " +
    gang.quartier + ". Payer calme le quartier mais nourrit le" +
    " gang ; refuser risque des représailles et un article de" +
    " journal.", "p3-extorsion", "Payer la protection",
    { ref: "gang-" + gang.id, gangId: gang.id, cost },
    { page: "quartiers" });
  }
  /* Enquête policière : ouverte quand la pression monte. */
  const open = P.investigations.some(i => i.gangId === gang.id &&
   i.status === "en cours");
  if (!open && gang.heat > 62 && p3Chance(0.05)) {
   const inv = { id: P.nextInvId++, gangId: gang.id,
    gangName: gang.name, progress: random(4, 14),
    evidence: random(5, 20), status: "en cours",
    startedDay: p3Day(), inspector: p3PersonName() };
   P.investigations.unshift(inv);
   P.investigations = P.investigations.slice(0, 24);
   P.stats.investigations++;
   p3Notify("gouvernement", "🔎 Enquête ouverte contre " +
    gang.name + " : l'inspecteur " + inv.inspector +
    " suit l'argent du racket à " + gang.quartier +
    ". Le quartier retient son souffle.", { page: "quartiers" });
  }
  /* Un gang affaibli se dissout ou son chef tombe. */
  if (gang.strength < 12 && p3Chance(0.04)) {
   gang.active = false;
   q.security = clamp(q.security + 7);
   q.mood = clamp(q.mood + 5);
   p3Notify("gouvernement", "🕶️ " + gang.name + " se dissout à " +
    gang.quartier + " : " + gang.leader + " a disparu, les" +
    " jeunes recrues rentrent chez elles. Le quartier respire.",
    { page: "quartiers" });
  }
 }
 /* Avancement des enquêtes : preuves, corruption, arrestations. */
 for (const inv of P.investigations) {
  if (inv.status !== "en cours") continue;
  const gang = P.gangs.find(x => x.id === inv.gangId);
  if (!gang || !gang.active) { inv.status = "close"; continue; }
  const corruptHit = p3Chance(P.police.corruption / 420);
  inv.progress = clamp(inv.progress +
   P.police.budget * 0.045 + P.police.morale * 0.02 +
   p3Between(-1, 2.4) - (corruptHit ? 6 : 0));
  inv.evidence = clamp(inv.evidence + p3Between(0, 2.6) -
   (corruptHit ? 4 : 0));
  if (corruptHit && p3Chance(0.3)) {
   p3Notify("gouvernement", "🔎 Enquête " + gang.name +
    " : des pièces disparaissent du dossier. L'inspecteur " +
    inv.inspector + " soupçonne une taupe dans le commissariat.",
    { page: "quartiers" });
  }
  if (inv.progress >= 100 && inv.evidence >= 45) {
   inv.status = "arrestations";
   const arrested = random(4, 18);
   gang.strength = clamp(gang.strength - random(22, 40));
   gang.heat = clamp(gang.heat - 30);
   P.police.arrests += arrested;
   P.stats.arrests += arrested;
   const q = p3QuartierByName(gang.quartier);
   q.security = clamp(q.security + 6);
   q.mood = clamp(q.mood + 4);
   if (soc) {
    soc.crime = clamp(soc.crime - 2.5);
    soc.stability = clamp(soc.stability + 1.5);
   }
   p3Notify("gouvernement", "🚔 Coup de filet contre " + gang.name +
    " : " + arrested + " arrestations à " + gang.quartier +
    ", saisies d'argent et d'armes. L'inspecteur " + inv.inspector +
    " devient un héros de quartier.", { page: "quartiers" });
   /* Un criminel célèbre peut naître d'un coup de filet. */
   if (p3Chance(0.35)) {
    const celeb = { id: P.nextCelebId++, name: gang.leader,
     kind: "criminel connu", quartier: gang.quartier,
     fame: random(55, 88), form: 40, wealth: random(40, 80),
     scandals: 1, sponsorUntil: 0, age: random(24, 45),
     retired: false, lastFeat: "coup de filet à " + gang.quartier };
    P.celebs.unshift(celeb);
    P.celebs = P.celebs.slice(0, 28);
   }
  } else if (p3Day() - inv.startedDay > 150) {
   inv.status = "classée sans suite";
   p3Notify("gouvernement", "🔎 Enquête " + gang.name +
    " classée sans suite faute de preuves. À " + gang.quartier +
    ", on murmure que l'argent a parlé.", { page: "quartiers" });
  }
 }
 /* Nouveau gang quand un quartier souffre durablement. */
 const active = P.gangs.filter(x => x.active).length;
 const suffering = P.quartiers.find(q => q.jobs < 42 &&
  q.security < 58);
 if (active < 6 && suffering && p3Chance(0.01)) {
   const gang = p3MakeGang();
   gang.quartier = suffering.name;
   gang.territory = [suffering.name];
   P.gangs.push(gang);
   p3Notify("gouvernement", "🕶️ Nouveau gang à " + suffering.name +
    " : « " + gang.name + " », mené par " + gang.leader +
    ". Le chômage des jeunes nourrit le recrutement.",
    { page: "quartiers" });
 }
 P.gangs = P.gangs.slice(-14);
 /* Police : budget et moral vivent avec la ville. */
 P.police.morale = clamp(P.police.morale +
  (P.police.budget - 50) * 0.01 + p3Between(-0.5, 0.5));
 P.police.corruption = clamp(P.police.corruption +
  p3Between(-0.4, 0.4) - (P.police.budget > 65 ? 0.15 : 0));
 if (soc) {
  const avgSec = P.quartiers.reduce((s, q) => s + q.security, 0) /
   P.quartiers.length;
  soc.crime = clamp(soc.crime + (66 - avgSec) * 0.01);
 }
}
function p3FundPolice(dir) {
 const P = p3Ensure();
 if (dir > 0) {
  const cost = 200000;
  if (!p3Spend(cost)) {
   return notify("Il faut " + money(cost) +
    " pour financer les patrouilles.", true);
  }
  P.police.budget = clamp(P.police.budget + 9);
  P.police.patrols = clamp(P.police.patrols + 9);
  P.police.morale = clamp(P.police.morale + 6);
  p3Notify("gouvernement", "🚔 " + g.company + " finance des" +
   " patrouilles de quartier (" + money(cost) + ") : véhicules," +
   " éclairage des commissariats, primes de nuit.",
   { page: "quartiers" });
  notify("Patrouilles financées.");
 } else {
  P.police.budget = clamp(P.police.budget - 6);
  P.police.patrols = clamp(P.police.patrols - 6);
  notify("Budget police réduit (ta contribution s'arrête).");
 }
 save(); render();
}

/* ---------- 29. Hôpitaux, urgences, médecins, files d'attente ---------- */

function p3DailyHospitals() {
 const P = p3Ensure();
 const soc = (g.societe && g.societe.health) ? g.societe.health : null;
 const cityHospitals = g.city.lots.filter(id =>
  id === "hospital").length;
 /* Maladies selon la saison : pluies = paludisme et diarrhées,
    sécheresse = poussière et déshydratation. */
 const seasonRisk = P.nature.rain > 65 ? 1.35
  : P.nature.drought > 55 ? 1.2 : 1;
 P.healthSys.epidemicRisk = clamp(P.healthSys.epidemicRisk +
  (seasonRisk - 1) * 1.6 + (soc && soc.epidemic ? 2.2 : -0.5) +
  p3Between(-0.8, 0.8));
 let totalQueue = 0, totalTreated = 0;
 for (const h of P.hospitals) {
  const q = p3QuartierByName(h.quartier);
  const demand = Math.round((q.pop * 0.004 + h.beds * 0.32) *
   seasonRisk * p3Between(0.8, 1.25) *
   (1 + P.healthSys.epidemicRisk / 160));
  const capacity = Math.round(h.doctors * 9 + h.nurses * 4 +
   h.beds * 0.55) * (0.6 + h.quality / 160) *
   (0.55 + h.stock / 130);
  const treated = Math.min(h.queue + demand, Math.round(capacity));
  h.queue = Math.max(0, h.queue + demand - treated);
  h.waitDays = Math.max(0, Math.round(h.queue /
   Math.max(8, capacity) * 10) / 10);
  h.lastTreated = treated;
  h.emergencies = Math.round(demand * p3Between(0.08, 0.2));
  h.stock = clamp(h.stock - treated * 0.012 + p3Between(0, 2.4) +
   (h.owner === "samuel" ? 0.8 : 0));
  h.quality = clamp(h.quality + p3Between(-0.5, 0.5) +
   (h.stock > 70 ? 0.12 : -0.12));
  /* Médecins : ils partent là où on paie et où la file est courte. */
  if (h.queue > h.beds * 1.4 && h.doctors > 4 && p3Chance(0.02)) {
   h.doctors--;
   p3Notify("ville", "🏥 Un médecin quitte " + h.name + " à " +
    h.quartier + " : file d'attente de " + h.queue +
    " patients, épuisement. Les autres tiennent bon.",
    { page: "quartiers" });
  } else if (h.quality > 68 && p3Chance(0.015)) {
   h.doctors++;
  }
  totalQueue += h.queue;
  totalTreated += treated;
  P.stats.emergencies += h.emergencies;
 }
 /* L'hôpital de SA ville soulage tout le système. */
 if (cityHospitals > 0) {
  totalQueue = Math.max(0, totalQueue - cityHospitals * 26);
 }
 P.healthSys.waiting = totalQueue;
 P.healthSys.treated += totalTreated;
 P.stats.treated += totalTreated;
 P.healthSys.vaccination = clamp(P.healthSys.vaccination +
  p3Between(-0.15, 0.35) + (soc ? (soc.vacc - 35) * 0.002 : 0));
 if (soc) {
  soc.sick = Math.max(0, Math.round(totalQueue * 0.6));
  soc.treated = (soc.treated || 0) + totalTreated;
  soc.life = clamp(soc.life +
   (P.healthSys.vaccination - 45) * 0.0015 -
   (totalQueue > 700 ? 0.02 : 0), 45, 92);
 }
 /* File critique : décision au centre. */
 const worst = [...P.hospitals].sort((a, b) =>
  b.waitDays - a.waitDays)[0];
 if (worst && worst.waitDays >= 7 && p3Chance(0.05)) {
  const cost = random(150000, 480000);
  p3Propose("ville", "🏥 File d'attente critique à " + worst.name +
   " (" + worst.quartier + ") : " + worst.queue + " patients," +
   " " + worst.waitDays + " jour(s) d'attente, urgences saturées." +
   " Financer renforts, médicaments et lits pour " + money(cost) +
   " ?", "p3-hopital", "Financer les renforts",
   { ref: "hopital-" + worst.id, hospId: worst.id, cost },
   { page: "quartiers" });
 }
 /* Épidémie naissante selon le risque et la vaccination. */
 if (P.healthSys.epidemicRisk > 72 &&
     P.healthSys.vaccination < 55 && p3Chance(0.03)) {
  const q = p3Quartier();
  q.mood = clamp(q.mood - 5);
  p3Notify("ville", "🦠 Foyer de maladie à " + q.name +
   " : les files s'allongent aux hôpitaux, les écoles ferment" +
   " deux jours. La vaccination (" +
   Math.round(P.healthSys.vaccination) + "/100) devient urgente.",
   { page: "quartiers" });
  P.healthSys.epidemicRisk = clamp(P.healthSys.epidemicRisk - 18);
 }
 /* Santé de Samuel et bonheur, doucement, selon le système. */
 g.health = clamp(p3Num(g.health, 95) +
  (totalQueue > 800 ? -0.05 : 0.02), 20, 100);
}
function p3HospitalFund(id) {
 const P = p3Ensure();
 const h = P.hospitals.find(x => x.id === id);
 if (!h) return;
 const cost = 180000;
 if (!p3Spend(cost)) {
  return notify("Il faut " + money(cost) +
   " pour aider cet hôpital.", true);
 }
 h.stock = clamp(h.stock + 30);
 h.quality = clamp(h.quality + 5);
 h.queue = Math.max(0, h.queue - 40);
 h.doctors += 1;
 p3Notify("ville", "🏥 " + g.company + " offre médicaments, lits" +
  " et un médecin renfort à " + h.name + " (" + money(cost) +
  "). La file d'attente respire à " + h.quartier + ".",
  { page: "quartiers" });
 g.reputation = clamp(g.reputation + 1.5);
 save(); render();
 notify(h.name + " aidé.");
}

/* ---------- 32. Réseaux sociaux, influenceurs, rumeurs, buzz ---------- */

function p3PostText(inf) {
 const q = p3QuartierByName(inf.quartier);
 const market = p3Ensure().markets.find(m =>
  m.quartier === inf.quartier);
 const topics = [
  "le prix du maïs à " + (market ? market.name : "le marché"),
  "la circulation à " + inf.quartier + " ce matin",
  "le match de quartier d'hier soir",
  "une nouvelle coiffure qui fait fureur",
  "les loyers qui montent à " + inf.quartier,
  "la pluie qui a inondé la rue principale",
  "un vendeur de rue devenu star du quartier",
  "les files d'attente à l'hôpital",
  "la sécurité la nuit à " + inf.quartier,
  "un mariage magnifique au bord de la lagune"];
 if (g.company && p3Chance(0.3)) {
  topics.push("les produits " + g.company +
   (p3Chance(0.6) ? ", « franchement validés »"
    : ", « trop chers pour le quartier »"));
 }
 const topic = p3Pick(topics);
 return p3Unique(() => p3Pick([
  "« " + topic + " : on en parle ou pas ? »",
  "« Personne ne parle de " + topic + ", moi je dis tout. »",
  "« " + inf.quartier + " en direct : " + topic + ". »",
  "« J'ai testé pour vous : " + topic + ". Verdict en vidéo. »",
  "« " + topic + "… vos avis en commentaires, je lis tout. »"]),
  "post");
}
function p3DailySocial() {
 const P = p3Ensure();
 const S = P.social;
 let buzzDelta = 0;
 for (const inf of S.influencers) {
  inf.followers = Math.max(800, Math.round(inf.followers *
   (1 + (inf.engagement - 52) * 0.00022 + p3Between(-0.002, 0.004))));
  inf.engagement = clamp(inf.engagement + p3Between(-1.6, 1.6) +
   (inf.contractUntil > p3Day() ? 0.3 : 0));
  inf.mood = clamp(inf.mood + p3Between(-2, 2));
  if (p3Chance(0.34)) {
   inf.posts++;
   const views = Math.round(inf.followers *
    p3Between(0.08, 0.6) * (inf.engagement / 60));
   const text = p3PostText(inf);
   S.posts.unshift({ id: S.nextPostId++, author: inf.name,
    handle: inf.handle, text, views, day: p3Day(),
    aboutCompany: text.includes(g.company) });
   S.posts = S.posts.slice(0, 30);
   buzzDelta += views / 90000;
   if (text.includes(g.company) && g.pack2) {
    const positive = /validés/.test(text);
    g.pack2.brand.awareness = clamp(g.pack2.brand.awareness +
     views / 260000);
    g.pack2.brand.trust = clamp(g.pack2.brand.trust +
     (positive ? views / 420000 : -views / 380000));
   }
  }
  /* Contrat de Samuel : l'influenceur parle de la marque. */
  if (inf.contractUntil > p3Day() && g.pack2) {
   g.pack2.brand.awareness = clamp(g.pack2.brand.awareness +
    inf.followers / 900000);
   buzzDelta += inf.followers / 700000;
  }
  /* Scandale d'influenceur : il peut éclabousser ses sponsors. */
  if (p3Chance(0.0035)) {
   inf.followers = Math.round(inf.followers * p3Between(0.72, 0.9));
   inf.mood = clamp(inf.mood - 18);
   const sponsored = inf.contractUntil > p3Day();
   if (sponsored && g.pack2) {
    g.pack2.brand.trust = clamp(g.pack2.brand.trust - 3);
   }
   p3Notify("vie", "📱 Scandale : " + inf.name + " (" + inf.handle +
    ", " + inf.niche + ") perd des abonnés après une vidéo" +
    " controversée" + (sponsored
     ? ". Ton contrat avec lui éclabousse " + g.company + "."
     : ". Les commentaires sont en feu."), { page: "habitants" });
  }
 }
 /* Nouvel influenceur, un autre s'éteint : le réseau vit. */
 if (p3Chance(0.012)) {
  const inf = p3MakeInfluencer();
  inf.followers = Math.round(p3Between(3000, 60000));
  S.influencers.push(inf);
  S.influencers = S.influencers.slice(-16);
  p3Notify("vie", "📱 Nouvelle voix des quartiers : " + inf.name +
   " (" + inf.handle + ", " + inf.niche + ", " + inf.quartier +
   ") explose sur les réseaux.", { page: "habitants" });
 }
 /* Rumeurs : naissent du contexte, se propagent, meurent ou
    deviennent des articles de journaux (40). */
 if (p3Chance(0.045)) {
  const aboutCompany = p3Chance(0.42);
  const gang = P.gangs.find(x => x.active && x.strength > 55);
  const celeb = p3Pick(P.celebs.filter(c => !c.retired)) || null;
  const text = aboutCompany
   ? p3Pick([
     g.company + " préparerait des licenciements en secret",
     g.company + " vendrait des produits périmés reconditionnés",
     "le patron de " + g.company + " quitterait le pays avec la caisse",
     g.company + " paierait les gangs pour faire taire les marchés"])
   : gang && p3Chance(0.5)
   ? gang.name + " préparerait un gros coup à " + gang.quartier
   : celeb
   ? celeb.name + " aurait signé un contrat secret à l'étranger"
   : "les loyers de " + p3Quartier().name +
     " doubleraient le mois prochain";
  const rumor = { id: S.nextRumorId++,
   text: p3Unique(() => text, "rumeur"),
   truth: p3Chance(0.3), spread: random(8, 30), day: p3Day(),
   aboutCompany };
  S.rumors.unshift(rumor);
  S.rumors = S.rumors.slice(0, 16);
  P.stats.rumors++;
  if (aboutCompany && rumor.spread > 18) {
   const cost = random(40000, 160000);
   p3Propose("entreprise", "📱 Rumeur qui enfle : « " + rumor.text +
    " ». Elle circule déjà dans " + rumor.spread +
    " % des conversations. Démentir publiquement avec preuves" +
    " pour " + money(cost) + ", ou laisser retomber ?",
    "p3-rumeur", "Démentir avec preuves",
    { ref: "rumeur-" + rumor.id, rumorId: rumor.id, cost },
    { page: "habitants" });
  } else {
   p3Notify("vie", "📱 Rumeur des quartiers : « " + rumor.text +
    " ». Vrai ou faux, tout le monde en parle.",
    { page: "habitants" });
  }
 }
 for (const rumor of [...S.rumors]) {
  rumor.spread = clamp(rumor.spread + p3Between(-4, 7) +
   S.buzz * 0.03);
  if (rumor.aboutCompany && rumor.spread > 55 && g.pack2) {
   g.pack2.brand.trust = clamp(g.pack2.brand.trust - 0.14);
   g.reputation = clamp(g.reputation - 0.05);
  }
  if (rumor.spread < 4 || p3Day() - rumor.day > 40) {
   S.rumors = S.rumors.filter(r => r.id !== rumor.id);
  }
 }
 const avgMood = P.quartiers.reduce((s, q) => s + q.mood, 0) /
  P.quartiers.length;
 S.sentiment = clamp(S.sentiment +
  (avgMood - S.sentiment) * 0.03 + p3Between(-1, 1));
 S.buzz = clamp(S.buzz * 0.94 + buzzDelta + p3Between(0, 1.4));
 if (S.buzz > 78 && p3Chance(0.05)) {
  P.stats.buzzPeaks++;
  p3Notify("vie", "📱 Buzz énorme : les quartiers ne parlent que" +
   " d'une chose aujourd'hui. Sentiment général " +
   Math.round(S.sentiment) + "/100, les marques qui surfent" +
   " dessus gagnent des clients.", { page: "habitants" });
 }
}

/* ---------- 35. Générations : enfants, relève, héritages ---------- */

function p3DailyGenerations() {
 const P = p3Ensure();
 const G = P.generations;
 for (const fam of [...G.families]) {
  const q = p3QuartierByName(fam.quartier);
  fam.wealth = clamp(fam.wealth + (q.jobs - 55) * 0.012 +
   p3Between(-0.5, 0.5));
  for (const member of [...fam.members]) {
   /* Vieillissement : 1 an de vie ≈ 30 jours de jeu, pour voir
      les enfants grandir pendant une partie. */
   if (p3Chance(1 / 30)) member.age++;
   if (member.role === "enfant" && member.age >= 16) {
    member.role = "jeune adulte";
    member.job = p3Chance(0.55) ? fam.tradition
     : p3Pick(P3_JOBS);
    p3Notify("vie", "🌱 " + member.name + " (" + fam.name + ", " +
     fam.quartier + ") a grandi : à " + member.age +
     " ans, il/elle commence comme " + member.job +
     ". La relève se prépare.", { page: "habitants" });
   }
   if (member.age >= 78 && p3Chance(0.004)) {
    fam.members = fam.members.filter(m => m !== member);
    G.deaths++;
    P.stats.deaths++;
    const heir = fam.members.find(m => m.age >= 18);
    if (heir) {
     G.successions++;
     P.stats.successions++;
     if (heir.role !== "chef de famille") {
      heir.role = "chef de famille";
     }
     p3Notify("vie", "🕊️ " + member.name + " s'est éteint à " +
      fam.quartier + ". " + heir.name + " prend la relève de la " +
      fam.name + " (" + fam.tradition + ", génération " +
      (fam.generation + 1) + ").", { page: "habitants" });
     fam.generation++;
    }
   }
  }
  /* Naissances et mariages, selon le moral du quartier. */
  if (fam.members.length < 9 && q.mood > 52 && p3Chance(0.004)) {
   const baby = { name: p3Pick(P3_FIRST) + " " +
    fam.name.replace("Famille ", ""), age: 0, role: "enfant",
    job: "école" };
   fam.members.push(baby);
   G.births++;
   P.stats.births++;
   p3Notify("vie", "👶 Naissance chez la " + fam.name + " à " +
    fam.quartier + " : bienvenue à " + baby.name +
    ". Les voisines apportent des pagnes et du riz.",
    { page: "habitants" });
  }
  if (p3Chance(0.003)) {
   const spouse = { name: p3PersonName(), age: random(20, 38),
    role: "adulte", job: p3Pick(P3_JOBS) };
   fam.members.push(spouse);
   p3Notify("vie", "💍 Mariage à " + fam.quartier + " : " +
    spouse.name + " rejoint la " + fam.name +
    ". Fête jusqu'au bout de la nuit, tambours et pagne assorti.",
    { page: "habitants" });
  }
  /* Déménagement familial si le quartier devient trop cher. */
  if (q.rentIndex > 1.35 && fam.wealth < 45 && p3Chance(0.006)) {
   const dest = [...P.quartiers]
    .sort((a, b) => a.rentIndex - b.rentIndex)[0];
   if (dest.name !== fam.quartier) {
    p3Notify("vie", "🧳 La " + fam.name + " quitte " + fam.quartier +
     " (loyers ×" + q.rentIndex.toFixed(2) + ") pour " + dest.name +
     ". Les enfants changent d'école, la tradition (" +
     fam.tradition + ") déménage avec eux.", { page: "habitants" });
    fam.quartier = dest.name;
   }
  }
  if (!fam.members.length) {
   G.families = G.families.filter(f => f.id !== fam.id);
  }
 }
 if (G.families.length < 12 && p3Chance(0.02)) {
  G.families.push(p3MakeFamily());
 }
 G.families = G.families.slice(0, 18);
 /* Les jeunes adultes nourrissent l'offre de compétences (47). */
 if (g.pack2 && g.pack2.skills) {
  const youth = G.families.reduce((s, f) => s +
   f.members.filter(m => m.age >= 16 && m.age <= 30).length, 0);
  for (const skill of Object.values(g.pack2.skills)) {
   skill.supply = clamp(skill.supply + (youth - 14) * 0.004);
  }
 }
}

/* ---------- 38. Citoyens célèbres ---------- */

function p3DailyCelebs() {
 const P = p3Ensure();
 for (const celeb of [...P.celebs]) {
  if (celeb.retired) continue;
  if (p3Chance(1 / 60)) celeb.age++;
  celeb.form = clamp(celeb.form + p3Between(-2.2, 2.2));
  celeb.fame = clamp(celeb.fame + (celeb.form - 58) * 0.012 +
   p3Between(-0.7, 0.7));
  celeb.wealth = clamp(celeb.wealth + celeb.fame * 0.004 -
   (celeb.scandals > 2 ? 0.12 : 0));
  /* Exploit du jour, généré selon le métier. */
  if (p3Chance(0.016)) {
   const feat = celeb.kind.includes("criminel")
    ? p3Pick(["s'évade d'une garde à vue, la ville en parle",
       "est aperçu en train de distribuer de l'argent à " +
        celeb.quartier, "menace un rival en vidéo, buzz immédiat"])
    : celeb.kind.includes("foot") || celeb.kind.includes("sport")
    ? p3Pick(["marque le but de la victoire à la 89e minute",
       "signe un contrat qui fait rêver les jeunes de " +
        celeb.quartier, "offre un terrain éclairé à son quartier"])
    : p3Pick(["sort un titre qui passe partout dans les maquis",
       "remplit une salle de 3 000 personnes",
       "tourne un clip à " + celeb.quartier + ", foule en délire"]);
   celeb.lastFeat = feat;
   celeb.fame = clamp(celeb.fame + random(2, 7));
   P.social.buzz = clamp(P.social.buzz + celeb.fame / 14);
   p3Notify("vie", "⭐ " + celeb.name + " (" + celeb.kind + ", " +
    celeb.quartier + ") " + feat + ". Les réseaux s'enflamment.",
    { page: "habitants" });
   if (celeb.sponsorUntil > p3Day() && g.pack2) {
    g.pack2.brand.awareness = clamp(g.pack2.brand.awareness + 2.2);
    g.pack2.brand.trust = clamp(g.pack2.brand.trust + 0.8);
   }
  }
  /* Scandale de célébrité. */
  if (p3Chance(0.004)) {
   celeb.scandals++;
   P.stats.celebScandals++;
   celeb.fame = clamp(celeb.fame + random(1, 5));
   celeb.form = clamp(celeb.form - random(4, 12));
   if (celeb.sponsorUntil > p3Day() && g.pack2) {
    g.pack2.brand.trust = clamp(g.pack2.brand.trust - 2.4);
   }
   p3Notify("vie", "⭐ Scandale : " + celeb.name + " (" +
    celeb.kind + ") fait la une des journaux pour de mauvaises" +
    " raisons" + (celeb.sponsorUntil > p3Day()
     ? " — et " + g.company + " est son sponsor." : "."),
    { page: "habitants" });
  }
  /* Retraite et relève : un jeune talent prend la place. */
  if ((celeb.age > 52 || celeb.form < 16) && p3Chance(0.01)) {
   celeb.retired = true;
   p3Notify("vie", "⭐ " + celeb.name + " (" + celeb.kind +
    ") prend sa retraite à " + celeb.quartier +
    ". Une page se tourne, les jeunes prennent la relève.",
    { page: "habitants" });
  }
 }
 if (P.celebs.filter(c => !c.retired).length < 9 &&
     p3Chance(0.02)) {
  const celeb = p3MakeCeleb();
  celeb.age = random(17, 26);
  celeb.fame = random(28, 55);
  P.celebs.unshift(celeb);
  p3Notify("vie", "⭐ Nouveau talent de " + celeb.quartier + " : " +
   celeb.name + " (" + celeb.kind + ", " + celeb.age +
   " ans) commence à faire parler de lui/elle.",
   { page: "habitants" });
 }
 P.celebs = P.celebs.slice(0, 28);
}
function p3SponsorCeleb(id) {
 const P = p3Ensure();
 const celeb = P.celebs.find(c => c.id === id && !c.retired);
 if (!celeb) return;
 const cost = Math.round(60000 + celeb.fame * 4200);
 if (!p3Spend(cost)) {
  return notify("Il faut " + money(cost) +
   " pour sponsoriser " + celeb.name + ".", true);
 }
 celeb.sponsorUntil = p3Day() + 60;
 celeb.wealth = clamp(celeb.wealth + 6);
 if (g.pack2) {
  g.pack2.brand.awareness = clamp(g.pack2.brand.awareness +
   celeb.fame / 22);
 }
 p3Notify("entreprise", "⭐ " + g.company + " sponsorise " +
  celeb.name + " (" + celeb.kind + ") pour 60 jours (" +
  money(cost) + "). Son quartier, " + celeb.quartier +
  ", porte tes couleurs.", { page: "habitants" });
 save(); render();
 notify(celeb.name + " sponsorisé 60 jours.");
}

/* ---------- 39. Élections locales, maires de quartier ---------- */

function p3StartCampaigns() {
 const P = p3Ensure();
 P.elections.campaigns = P.quartiers.map(q => {
  const candidates = [];
  const incumbent = { name: q.mayor, party: q.mayorParty,
   promise: q.policy, score: Math.round(38 + q.mood * 0.35 +
    p3Between(-8, 8)), incumbent: true, supported: false };
  candidates.push(incumbent);
  for (let i = 0; i < 2; i++) {
   candidates.push({ name: p3PersonName(),
    party: p3Pick(P3_PARTIES), promise: p3Pick(P3_PROMISES),
    score: Math.round(p3Between(22, 52)), incumbent: false,
    supported: false });
  }
  return { quartier: q.name, candidates,
   endsDay: p3Day() + 14 };
 });
 p3Notify("gouvernement", "🗳️ Campagne des élections locales" +
  " ouverte : dans chaque quartier, le maire sortant affronte" +
  " deux challengers. Promesses, affiches, meetings — vote dans" +
  " 14 jours." + (p3CityFounded()
   ? " Tu peux soutenir un candidat dans Habitants et médias."
   : " 🔒 Soutenir un candidat demandera ta ville créée."),
  { page: "habitants" });
}
function p3DailyElections() {
 const P = p3Ensure();
 const E = P.elections;
 if (!E.campaigns.length && p3Day() >= E.nextDay) {
  p3StartCampaigns();
  return;
 }
 if (!E.campaigns.length) return;
 for (const campaign of E.campaigns) {
  const q = p3QuartierByName(campaign.quartier);
  for (const cand of campaign.candidates) {
   /* Le terrain décide : moral, sécurité, promesse crédible,
      soutien de Samuel, rumeurs et buzz. */
   let drift = p3Between(-1.6, 1.6);
   if (cand.incumbent) drift += (q.mood - 55) * 0.02 +
    (q.security - 62) * 0.015;
   if (cand.supported) drift += 0.55;
   if (cand.promise.includes("sécuriser") && q.security < 58) {
    drift += 0.3;
   }
   if (cand.promise.includes("loyers") && q.rentIndex > 1.15) {
    drift += 0.3;
   }
   if (cand.promise.includes("pêcheurs") &&
       P.fishery.stock < 45) drift += 0.35;
   cand.score = clamp(cand.score + drift, 3, 96);
  }
  if (p3Chance(0.02)) {
   const leader = [...campaign.candidates]
    .sort((a, b) => b.score - a.score)[0];
   p3Notify("gouvernement", "🗳️ " + campaign.quartier +
    " : " + leader.name + " (" + leader.party + ") mène la" +
    " campagne avec la promesse « " + leader.promise + " ».",
    { page: "habitants" });
  }
 }
 const ends = E.campaigns[0] && E.campaigns[0].endsDay;
 if (ends && p3Day() >= ends) {
  const results = [];
  for (const campaign of E.campaigns) {
   const q = p3QuartierByName(campaign.quartier);
   const winner = [...campaign.candidates]
    .sort((a, b) => b.score - a.score)[0];
   const changed = winner.name !== q.mayor;
   q.mayor = winner.name;
   q.mayorParty = winner.party;
   q.policy = winner.promise;
   q.mood = clamp(q.mood + (changed ? 4 : 1));
   results.push(campaign.quartier + " : " + winner.name +
    " (" + winner.party + (changed ? ", nouveau maire" :
     ", réélu") + ")");
   E.history.unshift({ day: p3Day(), quartier: campaign.quartier,
    mayor: winner.name, party: winner.party,
    promise: winner.promise, supported: !!winner.supported });
  }
  E.history = E.history.slice(0, 40);
  E.campaigns = [];
  E.nextDay = p3Day() + random(80, 130);
  P.stats.elections++;
  p3Notify("gouvernement", "🗳️ Résultats des élections locales : " +
   results.slice(0, 4).join(" · ") + "… Les nouveaux maires" +
   " appliqueront leurs promesses quartier par quartier.",
   { page: "habitants" });
  /* Un maire soutenu par Samuel lui doit une faveur. */
  const grateful = E.history.find(h => h.day === p3Day() &&
   h.supported);
  if (grateful) {
   g.reputation = clamp(g.reputation + 2.5);
   p3Notify("gouvernement", "🗳️ " + grateful.mayor + ", élu à " +
    grateful.quartier + " avec ton soutien, te remercie" +
    " publiquement. Tes commerces du quartier sont bien vus.",
    { page: "habitants" });
  }
 }
 /* Demande d'un maire à Samuel (subvention de quartier). */
 if (!E.campaigns.length && p3Chance(0.006)) {
  const q = p3Quartier();
  const cost = random(80000, 320000);
  p3Propose("gouvernement", "🏛️ " + q.mayor + ", maire de " +
   q.name + ", te demande " + money(cost) + " pour tenir sa" +
   " promesse : « " + q.policy + " ». Financer rend le quartier" +
   " reconnaissant ; refuser se saura.", "p3-maire",
   "Financer le projet du maire",
   { ref: "maire-" + q.name, quartier: q.name, cost },
   { page: "habitants" });
 }
}
function p3SupportCandidate(quartierName, candName) {
 const P = p3Ensure();
 if (!p3CityFounded()) {
  return notify("🔒 Crée d'abord ta ville (premier bâtiment dans" +
   " Ma ville) pour peser sur les élections locales.", true);
 }
 const campaign = P.elections.campaigns.find(c =>
  c.quartier === quartierName);
 if (!campaign) return notify("Aucune campagne en cours ici.", true);
 const cand = campaign.candidates.find(c => c.name === candName);
 if (!cand || cand.supported) return;
 const cost = 120000;
 if (!p3Spend(cost)) {
  return notify("Il faut " + money(cost) +
   " pour soutenir un candidat (affiches, meetings, sono).", true);
 }
 cand.supported = true;
 cand.score = clamp(cand.score + 7);
 p3Notify("gouvernement", "🗳️ " + g.company + " soutient " +
  cand.name + " (" + cand.party + ") à " + quartierName + " (" +
  money(cost) + ") : affiches, meetings, promesse « " +
  cand.promise + " ».", { page: "habitants" });
 save(); render();
 notify(cand.name + " soutenu à " + quartierName + ".");
}

/* ---------- 40. Journaux locaux qui enquêtent sur Samuel ---------- */

function p3PressAngle() {
 const P = p3Ensure();
 const brand = g.pack2 ? g.pack2.brand : null;
 const angles = [];
 if (brand && brand.scandals.some(s => !s.resolved)) {
  angles.push("les scandales non réglés de " + g.company);
 }
 if (g.pack2 && g.pack2.strike.active) {
  angles.push("la grève chez " + g.company + " et les salaires");
 }
 if (g.societe && g.societe.env.pollution > 55) {
  angles.push("la pollution des usines autour de " + p3CityName());
 }
 if (P.gangs.some(x => x.active && x.extortionUntil > p3Day())) {
  angles.push("les commerces qui paieraient les gangs en secret");
 }
 if (P.social.rumors.some(r => r.aboutCompany)) {
  angles.push("la rumeur qui enfle sur " + g.company);
 }
 if (g.cash > 8000000) {
  angles.push("la fortune fulgurante du patron de " + g.company);
 }
 if (P.recycling.rate < 25 && g.city.lots.includes("factory")) {
  angles.push("les déchets des usines jetés sans recyclage");
 }
 angles.push("les prix pratiqués par " + g.company +
  " dans les quartiers");
 angles.push("qui est vraiment le patron de " + g.company + " ?");
 return p3Pick(angles);
}
function p3DailyPress() {
 const P = p3Ensure();
 for (const paper of P.press.papers) {
  paper.readers = Math.max(3000, Math.round(paper.readers *
   (1 + (paper.credibility - 58) * 0.0003 +
    p3Between(-0.003, 0.004))));
  paper.credibility = clamp(paper.credibility +
   p3Between(-0.5, 0.5));
  /* Une enquête démarre quand Samuel devient intéressant. */
  if (!paper.investigating && p3Chance(0.008) &&
      (g.reputation > 32 || g.cash > 2500000 ||
       P.press.pressure > 42)) {
   paper.investigating = { angle: p3PressAngle(),
    progress: random(5, 18), startedDay: p3Day() };
   P.stats.investigationsPress++;
   p3Notify("vie", "📰 " + paper.name + " (" + paper.stance +
    ") ouvre une enquête : « " + paper.investigating.angle +
    " ». Des journalistes interrogent tes employés et les" +
    " quartiers.", { page: "habitants" });
  }
  if (paper.investigating) {
   const inv = paper.investigating;
   inv.progress = clamp(inv.progress + p3Between(1.2, 4.2) +
    P.press.pressure * 0.012);
   if (inv.progress >= 100) {
    paper.investigating = null;
    paper.articles++;
    P.stats.articles++;
    const damaging = p3Chance(0.62 - paper.credibility / 320);
    const headline = p3Unique(() => p3Pick([
     "« " + inv.angle + " : ce que nous avons découvert »",
     "« Enquête : " + inv.angle + " »",
     "« " + g.company + " face à ses zones d'ombre »",
     "« Les quartiers parlent : " + inv.angle + " »"]), "article");
    P.press.articles.unshift({ day: p3Day(), paper: paper.name,
     headline, damaging });
    P.press.articles = P.press.articles.slice(0, 30);
    if (damaging) {
     g.reputation = clamp(g.reputation - random(2, 6));
     if (g.pack2) {
      g.pack2.brand.trust = clamp(g.pack2.brand.trust -
       random(2, 7));
     }
     P.social.buzz = clamp(P.social.buzz + 16);
     P.press.pressure = clamp(P.press.pressure + 9);
    } else {
     g.reputation = clamp(g.reputation + random(1, 3));
     paper.credibility = clamp(paper.credibility + 2);
     P.press.pressure = clamp(P.press.pressure - 6);
    }
    p3Notify("vie", "📰 " + paper.name + " publie : " + headline +
     (damaging
      ? " L'article fait mal : réputation et confiance en baisse," +
        " les réseaux relaient."
      : " L'article est plutôt juste, ta réputation en sort" +
        " renforcée."), { page: "habitants" });
    if (damaging && p3Chance(0.6)) {
     const cost = random(50000, 200000);
     p3Propose("entreprise", "📰 Droit de réponse : " + paper.name +
      " vient de publier " + headline + ". Répondre point par" +
      " point avec un avocat et des preuves pour " + money(cost) +
      ", ou laisser passer ?", "p3-presse",
      "Exercer le droit de réponse",
      { ref: "presse-" + paper.id + "-" + p3Day(),
       paperId: paper.id, cost }, { page: "habitants" });
    }
   }
  }
 }
 P.press.pressure = clamp(P.press.pressure +
  (P.social.buzz - 40) * 0.008 + p3Between(-0.4, 0.4));
 /* Article de fond autonome, sans enquête sur Samuel. */
 if (p3Chance(0.02)) {
  const paper = p3Pick(P.press.papers);
  const q = p3Quartier();
  const headline = p3Unique(() => p3Pick([
   "« " + q.name + " : " + q.culture + " »",
   "« Loyers à " + q.name + " : les familles comptent chaque franc »",
   "« Le maire de " + q.name + " tiendra-t-il sa promesse : " +
    q.policy + " ? »",
   "« Saison " + P.nature.season + " : les marchés s'adaptent »"]),
   "article-fond");
  P.press.articles.unshift({ day: p3Day(), paper: paper.name,
   headline, damaging: false });
  P.press.articles = P.press.articles.slice(0, 30);
  paper.articles++;
  p3Notify("vie", "📰 " + paper.name + " : " + headline,
   { page: "habitants" });
 }
}

/* ---------- 82. Forêts qui repoussent ou brûlent, faune ---------- */

function p3DailyForest() {
 const P = p3Ensure();
 const F = P.forest;
 const env = (g.societe && g.societe.env) ? g.societe.env : null;
 const factories = g.city.lots.filter(id => id === "factory").length;
 /* Repousse naturelle, freinée par la sécheresse et l'urbanisation. */
 F.cover = clamp(F.cover +
  (P.nature.rain - 42) * 0.004 - factories * 0.004 -
  (P.nature.drought > 55 ? 0.05 : 0) + p3Between(-0.03, 0.05),
  4, 92);
 F.fauna = clamp(F.fauna + (F.cover - 42) * 0.008 +
  (P.parks.reduce((s, p) => s + p.protection, 0) /
   Math.max(1, P.parks.length) - 50) * 0.006 +
  p3Between(-0.4, 0.4));
 F.fireRisk = clamp(18 + P.nature.drought * 0.55 +
  (P.nature.temperature - 29) * 4 - P.nature.rain * 0.32);
 if (env) {
  env.forest = Math.round(F.cover);
  env.pollution = clamp(env.pollution +
   (38 - F.cover) * 0.01 + factories * 0.03 -
   P.recycling.rate * 0.008);
  env.clean = clamp(env.clean + (F.cover - 38) * 0.008);
 }
 /* Incendie de forêt : risque réel en saison sèche. */
 if (!F.fire && F.fireRisk > 62 && p3Chance(0.016)) {
  F.fire = { days: 0, hectares: random(20, 140),
   park: p3Chance(0.4) ? p3Pick(P.parks).name : "" };
  P.stats.fires++;
  const cost = random(180000, 650000);
  p3Propose("ville", "🔥 Incendie de forêt" +
   (F.fire.park ? " près de " + F.fire.park : "") +
   " : " + F.fire.hectares + " hectares déjà en feu, vent sec," +
   " faune en fuite. Financer pompiers, citernes et coupe-feu" +
   " pour " + money(cost) + " ?",
   "p3-incendie", "Financer la lutte contre le feu",
   { ref: "incendie-" + p3Day(), cost },
   { page: "nature", urgent: true });
 }
 if (F.fire) {
  F.fire.days++;
  const spread = Math.round(p3Between(8, 60) *
   (F.fireRisk / 70) * (P.nature.rain > 55 ? 0.25 : 1));
  F.fire.hectares += spread;
  F.cover = clamp(F.cover - spread * 0.004, 4, 92);
  F.fauna = clamp(F.fauna - spread * 0.006);
  F.burned += spread;
  if (P.nature.rain > 62 || F.fire.days > random(4, 9)) {
   p3Notify("ville", "🔥 L'incendie de forêt est éteint après " +
    F.fire.days + " jour(s) et " + F.fire.hectares +
    " hectares brûlés. La forêt repoussera, lentement, si on la" +
    " laisse tranquille.", { page: "nature" });
   F.fire = null;
  }
 }
 /* Faune : une espèce emblématique fait parler d'elle. */
 if (p3Chance(0.014)) {
  const species = p3Pick(P3_SPECIES);
  const good = F.fauna > 52;
  p3Notify("ville", "🦜 Faune : " + (good
   ? "les " + species + " reviennent en nombre, signe d'une" +
     " forêt en bonne santé (" + Math.round(F.cover) + "/100)."
   : "les " + species + " se raréfient, les gardes forestiers" +
     " s'inquiètent (faune " + Math.round(F.fauna) + "/100)."),
   { page: "nature" });
 }
}
function p3PlantTrees() {
 const P = p3Ensure();
 const cost = 150000;
 if (!p3Spend(cost)) {
  return notify("Il faut " + money(cost) +
   " pour un programme de reboisement.", true);
 }
 P.forest.cover = clamp(P.forest.cover + 2.4, 4, 92);
 P.forest.planted += random(800, 2400);
 P.stats.treesPlanted = P.forest.planted;
 const q = p3Quartier();
 q.green = clamp(q.green + 5);
 p3Notify("ville", "🌳 Reboisement financé par " + g.company +
  " (" + money(cost) + ") : jeunes plants à " + q.name +
  " et en lisière de forêt. Les écoliers plantent avec les" +
  " anciens.", { page: "nature" });
 g.reputation = clamp(g.reputation + 1.2);
 save(); render();
 notify("Reboisement lancé.");
}

/* ---------- 86. Parcs nationaux et écotourisme ---------- */

function p3DailyParks() {
 const P = p3Ensure();
 const celebPull = P.celebs.some(c => !c.retired && c.fame > 78)
  ? 1.18 : 1;
 for (const park of P.parks) {
  park.fauna = clamp(park.fauna + (P.forest.fauna - park.fauna) *
   0.01 + (park.protection - 50) * 0.008 + p3Between(-0.4, 0.4));
  park.protection = clamp(park.protection + p3Between(-0.35, 0.35) +
   (park.concession ? 0.14 : 0));
  const seasonFactor = P.nature.rain > 78 ? 0.55
   : P.nature.drought > 60 ? 0.8 : 1.12;
  park.lastVisitors = Math.max(0, Math.round(
   park.hectares * 0.011 * (0.4 + park.fauna / 90) *
   (0.5 + park.protection / 110) * seasonFactor * celebPull *
   (1 + P.social.buzz / 260) * p3Between(0.75, 1.3)));
  park.visitors += park.lastVisitors;
  P.stats.parkVisitors += park.lastVisitors;
  park.lastIncome = Math.round(park.lastVisitors *
   p3Between(1400, 3200));
  park.totalIncome += park.lastIncome;
  /* Part de Samuel si concession, taxes au trésor sinon. */
  if (park.concession && park.concession.untilDay > p3Day()) {
   const share = Math.round(park.lastIncome *
    park.concession.share / 100 * 0.32);
   g.cash += share;
   park.concession.lastShare = share;
  } else if (park.concession) {
   p3Notify("monde", "🌿 Ta concession sur " + park.name +
    " arrive à échéance : l'État reprend la gestion directe" +
    " de l'écotourisme.", { page: "nature" });
   park.concession = null;
  }
  if (g.pack2 && g.pack2.treasury) {
   const tax = Math.round(park.lastIncome * 0.06);
   g.pack2.treasury.reserves += tax;
   if (typeof p2TreasuryAdd === "function" && tax > 0) {
    try {
     p2TreasuryAdd("revenue", "Écotourisme des parcs", tax);
    } catch (e) { /* jamais bloquer le jeu */ }
   }
  }
  /* Braconnage quand la protection est faible. */
  if (park.protection < 38 && p3Chance(0.012)) {
   park.fauna = clamp(park.fauna - random(3, 8));
   p3Notify("monde", "🌿 Braconnage à " + park.name +
    " : les gardes trouvent des pièges, la faune recule" +
    " (protection " + Math.round(park.protection) + "/100).",
    { page: "nature" });
  }
 }
}
function p3ParkProtect(id) {
 const P = p3Ensure();
 const park = P.parks.find(p => p.id === id);
 if (!park) return;
 const cost = 220000;
 if (!p3Spend(cost)) {
  return notify("Il faut " + money(cost) +
   " pour renforcer la protection du parc.", true);
 }
 park.protection = clamp(park.protection + 14);
 park.fauna = clamp(park.fauna + 3);
 p3Notify("monde", "🌿 " + g.company + " finance gardes, pistes" +
  " et caméras à " + park.name + " (" + money(cost) +
  "). L'écotourisme y gagne en sécurité et en visiteurs.",
  { page: "nature" });
 g.reputation = clamp(g.reputation + 1.4);
 save(); render();
 notify(park.name + " mieux protégé.");
}

/* ---------- 87. Pêche qui s'épuise si surexploitée ---------- */

function p3DailyFishery() {
 const P = p3Ensure();
 const F = P.fishery;
 const moratorium = p3Day() < F.moratoriumUntil;
 /* Reproduction du stock, selon la forêt/mangrove et la saison. */
 const regen = F.stock * 0.014 * (0.6 + P.forest.cover / 90) *
  (P.nature.rain > 55 ? 1.25 : 0.85);
 F.boats = Math.max(60, Math.round(F.boats *
  (1 + (F.price - 100) * 0.00012 + p3Between(-0.003, 0.003))));
 const effort = moratorium ? 0.12 : F.quota / 100;
 F.lastCatch = Math.round(F.boats * effort *
  (F.stock / 100) * p3Between(0.8, 1.2));
 F.stock = clamp(F.stock + regen - F.lastCatch * 0.011, 2, 100);
 F.price = Math.round(clamp(150 - F.stock * 0.72 +
  p3Between(-3, 3), 55, 260));
 F.fishers = Math.round(F.boats * 6.2);
 P.stats.fishCaught += F.lastCatch;
 F.overfished = F.stock < 34;
 /* Prix du poisson -> quartiers côtiers et marchés. */
 const baguida = p3QuartierByName("Baguida");
 if (baguida) {
  baguida.mood = clamp(baguida.mood +
   (F.stock > 55 ? 0.06 : F.stock < 32 ? -0.22 : 0));
  baguida.jobs = clamp(baguida.jobs +
   (F.stock - 55) * 0.002);
 }
 if (F.stock < 26 && !moratorium && p3Chance(0.05)) {
  p3Propose("ville", "🎣 La pêche s'effondre : stock de poissons" +
   " à " + Math.round(F.stock) + "/100, prix du poisson ×" +
   (F.price / 100).toFixed(2) + ", " + F.fishers +
   " pêcheurs inquiets à Baguida. Instaurer un moratoire de" +
   " 45 jours (aide aux pêcheurs incluse) ou laisser" +
   " surexploiter ?", "p3-peche", "Instaurer le moratoire",
   { ref: "peche-" + p3Day(), cost: 160000 },
   { page: "nature" });
 }
 if (moratorium && F.stock > 58 && p3Chance(0.04)) {
  F.moratoriumUntil = p3Day();
  p3Notify("ville", "🎣 Le stock de poissons est remonté à " +
   Math.round(F.stock) + "/100 : le moratoire est levé, les" +
   " pirogues repartent de Baguida avec des quotas raisonnables.",
   { page: "nature" });
 }
 if (F.stock > 78 && p3Chance(0.015)) {
  p3Notify("ville", "🎣 Pêche miraculeuse à Baguida : stock à " +
   Math.round(F.stock) + "/100, prix du poisson en baisse," +
   " les marchés aux poissons débordent.", { page: "nature" });
 }
}
function p3FishQuota(dir) {
 const P = p3Ensure();
 P.fishery.quota = clamp(P.fishery.quota + dir * 15, 25, 160);
 p3Notify("ville", "🎣 Quota de pêche réglé à " +
  P.fishery.quota + " % de l'effort habituel. Stock actuel : " +
  Math.round(P.fishery.stock) + "/100, prix du poisson ×" +
  (P.fishery.price / 100).toFixed(2) + ".", { page: "nature" });
 save(); render();
 notify("Quota de pêche : " + P.fishery.quota + " %.");
}

/* ---------- 90. Recyclage et économie circulaire des usines ---------- */

function p3DailyRecycling() {
 const P = p3Ensure();
 const R = P.recycling;
 const factories = g.city.lots.filter(id => id === "factory").length;
 const products = g.products ? g.products.length : 0;
 /* Déchets : usines de Samuel + production + ville qui consomme. */
 R.waste = Math.round(120 + factories * 260 + products * 45 +
  p3Pop() * 0.012 + P.markets.length * 14);
 let capacity = 0;
 for (const plant of R.plants) {
  capacity += plant.capacity * (plant.rate / 100);
  plant.lastIncome = Math.round(plant.capacity * plant.rate *
   p3Between(14, 30));
  plant.totalIncome += plant.lastIncome;
  plant.rate = clamp(plant.rate + p3Between(-0.6, 0.6) +
   (plant.owner === "samuel" ? 0.12 : 0));
  if (plant.owner === "samuel") {
   g.cash += Math.round(plant.lastIncome * 0.3);
  }
 }
 const recycledToday = Math.min(R.waste, Math.round(capacity *
  p3Between(0.85, 1.1)));
 R.recycled += recycledToday;
 P.stats.recycled += recycledToday;
 R.rate = clamp(R.rate + (recycledToday / Math.max(1, R.waste) *
  100 - R.rate) * 0.05);
 R.circular = clamp(R.circular + (R.rate - R.circular) * 0.03);
 R.jobs = R.plants.reduce((s, p) => s + p.jobs, 0);
 /* Matières recyclées -> chaînes de production du pack 2. */
 if (g.pack2 && g.pack2.chains) {
  for (const chain of Object.values(g.pack2.chains)) {
   chain.materials = p3Num(chain.materials) +
    Math.round(recycledToday * 0.02);
  }
 }
 /* Pollution et image : le recyclage se voit. */
 if (g.societe && g.societe.env) {
  g.societe.env.pollution = clamp(g.societe.env.pollution -
   R.rate * 0.006 + factories * 0.02);
 }
 if (R.rate > 55 && p3Chance(0.012)) {
  p3Notify("entreprise", "♻️ Économie circulaire : " +
   Math.round(R.rate) + " % des déchets sont recyclés, les" +
   " usines rachètent la matière triée par les quartiers." +
   " " + R.jobs + " emplois dans le tri et la valorisation.",
   { page: "nature" });
  if (g.pack2) {
   g.pack2.brand.trust = clamp(g.pack2.brand.trust + 0.7);
  }
 }
 if (factories > 0 && R.rate < 22 && p3Chance(0.008)) {
  p3Notify("entreprise", "♻️ Déchets d'usines : seulement " +
   Math.round(R.rate) + " % recyclés. Les journaux et les" +
   " quartiers riverains commencent à poser des questions.",
   { page: "nature" });
  P.press.pressure = clamp(P.press.pressure + 2);
 }
}
function p3RecyclingUpgrade(id) {
 const P = p3Ensure();
 const plant = P.recycling.plants.find(p =>
  p.id === id && p.owner === "samuel");
 if (!plant) return;
 const cost = 240000;
 if (!p3Spend(cost)) {
  return notify("Il faut " + money(cost) +
   " pour moderniser l'usine de recyclage.", true);
 }
 plant.capacity = Math.round(plant.capacity * 1.3);
 plant.rate = clamp(plant.rate + 10);
 plant.jobs += random(8, 26);
 p3Notify("entreprise", "♻️ " + plant.name + " modernisée (" +
  money(cost) + ") : tri optique, presse à balles, " +
  plant.jobs + " emplois. Tes usines récupèrent plus de matière.",
  { page: "nature" });
 save(); render();
 notify(plant.name + " modernisée.");
}

/* ---------- Décisions du centre : exécution ---------- */

function p3ExecuteAction(action, approved) {
 const P = p3Ensure();
 const p = action.payload || {};
 switch (action.kind) {
  case "p3-extorsion": {
   const gang = P.gangs.find(x => x.id === p.gangId);
   if (!approved) {
    if (gang) gang.heat = clamp(gang.heat + 12);
    const q = gang ? p3QuartierByName(gang.quartier) : null;
    if (q) q.security = clamp(q.security - 4);
    if (p3Chance(0.45)) {
     const damage = Math.round(p.cost * p3Between(0.5, 1.1));
     g.cash -= damage;
     p3Notify("gouvernement", "🕶️ Représailles après ton refus :" +
      " vitrines brisées et stock volé pour " + money(damage) +
      ". La police promet des patrouilles.", { page: "quartiers" });
     return "Refus assumé, mais représailles : -" + money(damage) + ".";
    }
    return "Tu refuses de payer : le gang recule, la police surveille.";
   }
   if (!p3Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (gang) {
    gang.strength = clamp(gang.strength + 4);
    gang.extortionUntil = p3Day() + 90;
   }
   P.press.pressure = clamp(P.press.pressure + 5);
   p3Notify("gouvernement", "🕶️ Protection payée (" +
    money(p.cost) + ") : tes commerces sont tranquilles pour" +
    " un temps, mais l'argent nourrit le gang et les journaux" +
    " pourraient l'apprendre.", { page: "quartiers" });
   return "Protection payée, commerces tranquilles.";
  }
  case "p3-hopital": {
   const h = P.hospitals.find(x => x.id === p.hospId);
   if (!approved) {
    if (h) h.queue += 25;
    return "Pas de renfort : la file d'attente continue de grandir.";
   }
   if (!p3Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (h) {
    h.stock = clamp(h.stock + 38);
    h.quality = clamp(h.quality + 7);
    h.queue = Math.max(0, h.queue - 90);
    h.doctors += 2;
    h.nurses += 4;
   }
   g.reputation = clamp(g.reputation + 2.5);
   p3Notify("ville", "🏥 Renforts financés (" + money(p.cost) +
    ") : médecins, infirmières, médicaments et lits arrivent à " +
    (h ? h.name : "l'hôpital") + ". Les familles te remercient.",
    { page: "quartiers" });
   return "Hôpital renforcé, file réduite.";
  }
  case "p3-rumeur": {
   const rumor = P.social.rumors.find(r => r.id === p.rumorId);
   if (!approved) {
    if (rumor) rumor.spread = clamp(rumor.spread + 14);
    return "Tu laisses la rumeur vivre sa vie.";
   }
   if (!p3Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (rumor) {
    rumor.spread = Math.max(0, rumor.spread - 42);
    if (rumor.truth) {
     g.reputation = clamp(g.reputation - 2);
     return "Démenti publié… mais la rumeur avait un fond vrai," +
      " les journaux creusent.";
    }
   }
   if (g.pack2) {
    g.pack2.brand.trust = clamp(g.pack2.brand.trust + 2.5);
   }
   p3Notify("entreprise", "📱 Démenti preuves à l'appui (" +
    money(p.cost) + ") : la rumeur sur " + g.company +
    " s'effondre, les influenceurs relaient la vérité.",
    { page: "habitants" });
   return "Rumeur démentie avec preuves.";
  }
  case "p3-presse": {
   if (!approved) {
    P.press.pressure = clamp(P.press.pressure + 4);
    return "Pas de droit de réponse : l'article reste sans réponse.";
   }
   if (!p3Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   const paper = P.press.papers.find(x => x.id === p.paperId);
   if (paper) paper.credibility = clamp(paper.credibility - 3);
   g.reputation = clamp(g.reputation + 2);
   if (g.pack2) {
    g.pack2.brand.trust = clamp(g.pack2.brand.trust + 2);
   }
   P.press.pressure = clamp(P.press.pressure - 8);
   p3Notify("vie", "📰 Droit de réponse publié (" + money(p.cost) +
    ") : " + g.company + " répond point par point, preuves à" +
    " l'appui. Le débat devient plus équilibré.",
    { page: "habitants" });
   return "Droit de réponse publié.";
  }
  case "p3-maire": {
   const q = p3QuartierByName(p.quartier);
   if (!approved) {
    q.mood = clamp(q.mood - 3);
    return "Le maire de " + q.name + " est déçu, le quartier aussi.";
   }
   if (!p3Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   q.mood = clamp(q.mood + 7);
   q.services = clamp(q.services + 5);
   if (q.policy.includes("éclairer") ||
       q.policy.includes("sécuriser")) {
    q.security = clamp(q.security + 5);
   }
   if (q.policy.includes("arbres")) q.green = clamp(q.green + 6);
   g.reputation = clamp(g.reputation + 2);
   p3Notify("gouvernement", "🏛️ Projet financé à " + q.name +
    " (" + money(p.cost) + ") : « " + q.policy + " » devient" +
    " réalité. Le maire " + q.mayor + " t'invite à l'inauguration.",
    { page: "habitants" });
   return "Projet du maire financé à " + q.name + ".";
  }
  case "p3-peche": {
   if (!approved) {
    P.fishery.quota = clamp(P.fishery.quota + 10, 25, 160);
    return "Pas de moratoire : la surexploitation continue," +
     " le stock fond.";
   }
   if (!p3Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   P.fishery.moratoriumUntil = p3Day() + 45;
   P.stats.moratoriums++;
   const baguida = p3QuartierByName("Baguida");
   if (baguida) baguida.mood = clamp(baguida.mood + 3);
   p3Notify("ville", "🎣 Moratoire de pêche de 45 jours (" +
    money(p.cost) + " d'aide aux pêcheurs) : les pirogues" +
    " restent à quai à Baguida, le stock va se refaire.",
    { page: "nature" });
   return "Moratoire instauré, pêcheurs aidés.";
  }
  case "p3-secheresse": {
   if (!approved) {
    for (const q of P.quartiers) q.mood = clamp(q.mood - 2);
    return "Pas d'aide : les quartiers serrent la ceinture.";
   }
   if (!p3Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   P.nature.harvest = clamp(P.nature.harvest + 9, 5, 100);
   P.nature.soil = clamp(P.nature.soil + 4);
   for (const q of P.quartiers) q.mood = clamp(q.mood + 2.5);
   g.reputation = clamp(g.reputation + 2.5);
   p3Notify("ville", "☀️ Aide sécheresse (" + money(p.cost) +
    ") : citernes, semences résistantes, soutien aux" +
    " agriculteurs. Les marchés respirent un peu.",
    { page: "nature" });
   return "Aide sécheresse distribuée.";
  }
  case "p3-incendie": {
   if (!approved) {
    P.forest.cover = clamp(P.forest.cover - 2.2, 4, 92);
    P.forest.fauna = clamp(P.forest.fauna - 3);
    return "Tu laisses brûler : la forêt et la faune paient.";
   }
   if (!p3Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (P.forest.fire) {
    P.forest.fire.hectares = Math.round(
     P.forest.fire.hectares * 0.55);
    P.forest.fire.days += 3;
   }
   g.reputation = clamp(g.reputation + 2);
   p3Notify("ville", "🔥 Lutte contre l'incendie financée (" +
    money(p.cost) + ") : pompiers, citernes et coupe-feu" +
    " contiennent le feu. Les gardes forestiers te remercient.",
    { page: "nature" });
   return "Incendie contenu grâce à ton financement.";
  }
  default:
   return "Décision appliquée : " + action.label;
 }
}

/* ---------- Assistants guidés : une étape à la fois ---------- */

function p3WizardStart(kind) {
 p3Offers(); /* fige les propositions du cycle */
 p3Wizard = { kind, step: 0, data: {} };
 render();
}
function p3WizardCancel() { p3Wizard = null; render(); }
function p3WizardBack() {
 if (p3Wizard && p3Wizard.step > 0) p3Wizard.step--;
 render();
}
function p3WizardChoose(field, value) {
 if (!p3Wizard) return;
 p3Wizard.data[field] = value;
 p3Wizard.step++;
 render();
}
function p3WizardFinish() {
 if (!p3Wizard) return;
 const P = p3Ensure();
 const d = p3Wizard.data;
 const kind = p3Wizard.kind;
 let result = null;
 if (kind === "marche") {
  const offer = p3OfferById(d.offerId);
  if (!offer || offer.used) result = "Emplacement déjà pris.";
  else if (!p3Spend(offer.setup)) {
   result = "Il faut " + money(offer.setup) + " pour ouvrir.";
  } else {
   const market = p3MakeMarket("samuel");
   market.quartier = offer.quartier;
   market.type = offer.type;
   market.rent = offer.rent;
   market.vendors = offer.vendors;
   market.health = 72;
   market.ageDays = 0;
   market.founder = g.player;
   if (d.style === "populaire") {
    market.footfall = clamp(market.footfall + 10);
    market.rent = Math.round(market.rent * 0.85);
   } else if (d.style === "premium") {
    market.rent = Math.round(market.rent * 1.35);
    market.health = clamp(market.health + 12);
   }
   P.markets.push(market);
   offer.used = true;
   P.stats.marketsOpened++;
   p3Notify("ville", "🧺 Ton marché ouvre à " + market.quartier +
    " : « " + market.name + " » (" + market.type + ", " +
    market.vendors + " vendeurs, style " + (d.style || "équilibré") +
    "). Les commerçantes t'accueillent en musique.",
    { page: "quartiers" });
   result = market.name + " ouvert à " + market.quartier + ".";
  }
 } else if (kind === "influenceur") {
  const offer = p3OfferById(d.offerId);
  const inf = offer
   ? P.social.influencers.find(x => x.id === offer.infId) : null;
  if (!offer || offer.used || !inf) {
   result = "Contrat déjà signé ou expiré.";
  } else if (!p3Spend(offer.fee)) {
   result = "Il faut " + money(offer.fee) + " pour ce contrat.";
  } else {
   inf.contractUntil = p3Day() + offer.days;
   inf.fee = offer.fee;
   offer.used = true;
   if (g.pack2) {
    g.pack2.brand.awareness = clamp(g.pack2.brand.awareness +
     inf.followers / 60000);
   }
   p3Notify("entreprise", "📱 Contrat signé avec " + inf.name +
    " (" + inf.handle + ", " + inf.followers.toLocaleString("fr-FR") +
    " abonnés, " + inf.niche + ") pour " + offer.days +
    " jours (" + money(offer.fee) + "). " + g.company +
    " entre dans les conversations des quartiers.",
    { page: "habitants" });
   result = "Contrat signé avec " + inf.name + ".";
  }
 } else if (kind === "parc") {
  const offer = p3OfferById(d.offerId);
  const park = offer
   ? P.parks.find(x => x.id === offer.parkId) : null;
  if (!offer || offer.used || !park || park.concession) {
   result = "Concession déjà attribuée.";
  } else if (!p3Spend(offer.setup)) {
   result = "Il faut " + money(offer.setup) +
    " pour la concession.";
  } else {
   park.concession = { owner: "samuel",
    untilDay: p3Day() + offer.years * 365, share: offer.share,
    lastShare: 0 };
   park.protection = clamp(park.protection + 8);
   offer.used = true;
   p3Notify("monde", "🌿 Concession d'écotourisme signée : " +
    g.company + " gère l'accueil des visiteurs de " + park.name +
    " pendant " + offer.years + " an(s), " + offer.share +
    " % des recettes, protection renforcée.", { page: "nature" });
   result = "Concession obtenue : " + park.name + ".";
  }
 } else if (kind === "recyclage") {
  const offer = p3OfferById(d.offerId);
  if (!offer || offer.used) result = "Partenaire déjà engagé.";
  else if (!g.city.lots.includes("factory") &&
           !g.products.length) {
   result = "🔒 Crée d'abord un produit ou une usine : le" +
    " recyclage sert tes usines.";
  } else if (!p3Spend(offer.setup)) {
   result = "Il faut " + money(offer.setup) +
    " pour ouvrir l'usine de recyclage.";
  } else {
   const plant = p3MakePlant("samuel");
   plant.capacity = offer.capacity;
   plant.rate = 58;
   P.recycling.plants.push(plant);
   offer.used = true;
   p3Notify("entreprise", "♻️ " + plant.name + " ouvre à " +
    offer.quartier + " : tri et valorisation pour tes usines," +
    " " + plant.jobs + " emplois, matière recyclée moins chère" +
    " que la matière neuve.", { page: "nature" });
   result = plant.name + " ouverte.";
  }
 }
 p3Wizard = null;
 save(); render();
 if (result) notify(result, /Il faut|déjà|🔒/.test(result));
}

/* ---------- Vues ---------- */

function p3InjectCss() {
 if (p3CssDone) return;
 p3CssDone = true;
 const style = document.createElement("style");
 style.id = "p3Css";
 style.textContent = `
  .p3-wiz{border:1px solid #2b6b5c;border-radius:16px;padding:16px;
   margin:12px 0;background:linear-gradient(170deg,#12283a,#0c1729)}
  .p3-wiz .p3-step{color:var(--green);font-weight:800;font-size:12px}
  .p3-choices{display:grid;gap:8px;margin:12px 0}
  .p3-choices button{text-align:left;min-height:52px;padding:10px 14px;
   border-radius:14px;background:#14243e;color:var(--text);
   border:1px solid #2a4262;font-size:14px}
  .p3-choices button small{display:block;color:var(--muted);
   font-size:12px;margin-top:2px}
 `;
 document.head.appendChild(style);
}
function p3ToggleFold(summary) {
 const details = summary.parentNode;
 const key = details.dataset.p3Key;
 if (key) p3OpenFolds[key] = !details.open;
}
function p3Fold(key, title, body, openByDefault) {
 const open = Object.prototype.hasOwnProperty.call(p3OpenFolds, key)
  ? p3OpenFolds[key] : !!openByDefault;
 return `<details class="desat-fold" data-p3-key="${key}" ${open ? "open" : ""}>
  <summary onclick="p3ToggleFold(this)">${title}</summary>
  <div class="desat-fold-body">${body}</div></details>`;
}
function p3WizardHtml() {
 if (!p3Wizard) return "";
 const offers = p3Offers().items;
 const kind = p3Wizard.kind;
 const step = p3Wizard.step;
 const d = p3Wizard.data;
 const head = (title, stepLabel) => `<div class="p3-wiz">
  <div class="p3-step">${stepLabel}</div><h3>${title}</h3>`;
 const foot = `<div class="row">
  ${step > 0 ? `<button class="secondary" onclick="p3WizardBack()">← Retour</button>` : ""}
  <button class="secondary" onclick="p3WizardCancel()">Annuler</button>
 </div></div>`;
 const choice = (field, value, label, sub) =>
  `<button onclick="p3WizardChoose('${field}','${value}')">${label}` +
  (sub ? `<small>${sub}</small>` : "") + `</button>`;
 const finish = label => `<div class="p3-choices">
  <button onclick="p3WizardFinish()">${label}</button></div>`;

 if (kind === "marche") {
  if (step === 0) return head("🧺 Ouvrir ton marché",
   "Étape 1 sur 3 · choisis l'emplacement") +
   `<p class="muted">${p3OffersLeftText()}. Le quartier décide des
   clients, des loyers et de la sécurité.</p><div class="p3-choices">` +
   offers.filter(o => o.kind === "marche" && !o.used)
    .map(o => choice("offerId", o.id,
     "🧺 " + o.quartier + " — " + o.type,
     o.vendors + " vendeurs · ouverture " + money(o.setup) +
     " · loyer " + money(o.rent) + "/semaine")).join("") +
   `</div>` + foot;
  if (step === 1) return head("🧺 Style du marché",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p3-choices">` +
   choice("style", "populaire", "🧺 Populaire",
    "Prix bas, foule, loyer réduit : le marché du peuple.") +
   choice("style", "equilibre", "⚖️ Équilibré",
    "Le juste milieu entre prix et qualité.") +
   choice("style", "premium", "✨ Premium",
    "Allées impeccables, loyer plus haut, clientèle aisée.") +
   `</div>` + foot;
  const offer = p3OfferById(d.offerId);
  return head("🧺 Confirmer l'ouverture",
   "Étape 3 sur 3 · vérifie avant de payer") +
   `<p>Marché à <b>${offer ? esc(offer.quartier) : "?"}</b>,
   style <b>${esc(d.style || "équilibré")}</b>, ouverture
   <b>${offer ? money(offer.setup) : "?"}</b>. Il vivra chaque
   jour : vendeurs, pluie, gangs, relève familiale.</p>` +
   finish("✅ Ouvrir le marché") + foot;
 }
 if (kind === "influenceur") {
  if (step === 0) return head("📱 Signer un influenceur",
   "Étape 1 sur 2 · choisis la voix des quartiers") +
   `<p class="muted">${p3OffersLeftText()}. Il parlera de
   ${esc(g.company)} à ses abonnés pendant 30 jours.</p>
   <div class="p3-choices">` +
   offers.filter(o => o.kind === "influenceur" && !o.used)
    .map(o => choice("offerId", o.id,
     "📱 " + esc(o.name) + " (" + esc(o.handle) + ")",
     o.followers.toLocaleString("fr-FR") + " abonnés · " +
     esc(o.niche) + " · contrat " + money(o.fee))).join("") +
   `</div>` + foot;
  const offer = p3OfferById(d.offerId);
  return head("📱 Confirmer le contrat",
   "Étape 2 sur 2 · vérifie avant de payer") +
   `<p><b>${offer ? esc(offer.name) : "?"}</b> parlera de
   ${esc(g.company)} pendant 30 jours pour
   <b>${offer ? money(offer.fee) : "?"}</b>. Attention : un
   scandale de sa part peut éclabousser ta marque.</p>` +
   finish("✅ Signer le contrat") + foot;
 }
 if (kind === "parc") {
  if (step === 0) return head("🌿 Concession d'écotourisme",
   "Étape 1 sur 2 · choisis le parc") +
   `<p class="muted">${p3OffersLeftText()}. Tu gères l'accueil des
   visiteurs, l'État garde la protection de la faune.</p>
   <div class="p3-choices">` +
   offers.filter(o => o.kind === "parc" && !o.used)
    .map(o => choice("offerId", o.id, "🌿 " + esc(o.name),
     "Concession " + o.years + " an(s) · " + o.share +
     " % des recettes · investissement " + money(o.setup)))
    .join("") + `</div>` + foot;
  const offer = p3OfferById(d.offerId);
  return head("🌿 Confirmer la concession",
   "Étape 2 sur 2 · vérifie avant de payer") +
   `<p><b>${offer ? esc(offer.name) : "?"}</b> pour
   <b>${offer ? money(offer.setup) : "?"}</b>. Les visiteurs
   dépendent des saisons, de la faune et du buzz.</p>` +
   finish("✅ Signer la concession") + foot;
 }
 if (kind === "recyclage") {
  if (step === 0) return head("♻️ Usine de recyclage",
   "Étape 1 sur 2 · choisis le partenaire") +
   `<p class="muted">${p3OffersLeftText()}. Tes usines récupèrent
   la matière triée : moins de déchets, moins de pollution.</p>
   <div class="p3-choices">` +
   offers.filter(o => o.kind === "recyclage" && !o.used)
    .map(o => choice("offerId", o.id,
     "♻️ Tri et valorisation à " + esc(o.quartier),
     "Capacité " + o.capacity + " t/jour · ouverture " +
     money(o.setup))).join("") + `</div>` + foot;
  const offer = p3OfferById(d.offerId);
  return head("♻️ Confirmer l'ouverture",
   "Étape 2 sur 2 · vérifie avant de payer") +
   `<p>Usine de recyclage à <b>${offer ? esc(offer.quartier) : "?"}</b>
   pour <b>${offer ? money(offer.setup) : "?"}</b>. Elle alimentera
   tes chaînes de production en matière recyclée.</p>` +
   finish("✅ Ouvrir l'usine de recyclage") + foot;
 }
 return "";
}

function p3QuartiersHtml() {
 const P = p3Ensure();
 return `<div class="card">
  <h3>🏘️ Quartiers : culture, prix, sécurité</h3>
  <p class="muted">Chaque quartier a sa culture, ses loyers, ses
  prix et sa sécurité. Les habitants déménagent selon les loyers
  et les emplois : hier ${P.moves.lastIn} arrivées internes,
  ${P.moves.lastOut} départs, ${P.stats.moves} déménagements
  cumulés.</p>
  ${[...P.quartiers].sort((a, b) => b.pop - a.pop).map(q =>
   `<div class="item"><b>${esc(q.name)}</b>
    <small class="muted">· ${q.pop.toLocaleString("fr-FR")} habitants ·
    maire ${esc(q.mayor)} (${esc(q.mayorParty)})</small>
    <div><small>🎭 ${esc(q.culture)}</small></div>
    <div><small>Loyers ×${q.rentIndex.toFixed(2)} · prix
    ×${q.priceIndex.toFixed(2)} · sécurité ${q.security}/100 ·
    emplois ${Math.round(q.jobs)}/100 · services
    ${Math.round(q.services)}/100 · moral ${Math.round(q.mood)}/100 ·
    verdure ${Math.round(q.green)}/100</small></div>
    <div><small class="muted">Politique du maire : « ${esc(q.policy)} »</small></div>
   </div>`).join("")}
  ${P.moves.log.slice(0, 3).map(m =>
   `<div class="item"><small>${esc(m.text)}</small></div>`).join("")}
 </div>`;
}
function p3MarketsHtml() {
 const P = p3Ensure();
 return `<div class="card">
  <h3>🧺 Marchés et commerces de rue</h3>
  <p class="muted">Ils naissent, vivent et ferment sans toi.
  ${p3OffersLeftText()} pour ouvrir le tien.</p>
  <div class="row"><button onclick="p3WizardStart('marche')">🧺 Ouvrir mon marché — assistant guidé</button></div>
  ${P.markets.map(m => `<div class="item">
   <b>${esc(m.name)}</b>
   <small class="muted">· ${esc(m.type)} · ${esc(m.quartier)} ·
   ${m.owner === "samuel" ? "à toi" : m.owner === "concurrent"
    ? "financé par " + esc(m.rivalName || "un concurrent")
    : "autonome"}</small>
   <div><small>${m.vendors} vendeurs · affluence
   ${Math.round(m.footfall)}/100 · santé ${Math.round(m.health)}/100 ·
   recettes hier ${money(m.lastIncome)}${m.owner === "samuel"
    ? " · ton profit hier " + money(m.lastProfit || 0) : ""} ·
   fondateur ${esc(m.founder)}${m.heir
    ? " · relève : " + esc(m.heir) : ""}</small></div>
   ${m.owner === "samuel" ? `<div class="row">
    <button class="secondary" onclick="p3MarketUpgrade(${m.id})">🧹 Rénover (${money(m.rent * 6)})</button>
    <button class="secondary" onclick="p3MarketClose(${m.id})">Fermer le marché</button>
   </div>` : ""}
  </div>`).join("")}
 </div>`;
}
function p3GangsHtml() {
 const P = p3Ensure();
 const open = P.investigations.filter(i => i.status === "en cours");
 return `<div class="card">
  <h3>🕶️ Criminalité organisée et enquêtes</h3>
  <p class="muted">Police : budget ${Math.round(P.police.budget)}/100 ·
  patrouilles ${Math.round(P.police.patrols)}/100 · moral
  ${Math.round(P.police.morale)}/100 · corruption
  ${Math.round(P.police.corruption)}/100 · arrestations cumulées
  ${P.stats.arrests}.</p>
  <div class="row">
   <button class="secondary" onclick="p3FundPolice(1)">🚔 Financer les patrouilles (${money(200000)})</button>
   <button class="secondary" onclick="p3FundPolice(-1)">Réduire ma contribution</button>
  </div>
  ${P.gangs.filter(x => x.active).map(x => `<div class="item">
   <b>🕶️ ${esc(x.name)}</b>
   <small class="muted">· chef ${esc(x.leader)} · territoire
   ${x.territory.map(esc).join(", ")}</small>
   <div><small>Force ${Math.round(x.strength)}/100 · pression
   policière ${Math.round(x.heat)}/100 · crimes ${x.crimes} ·
   revenus du racket ~${money(x.income)}/jour</small></div>
  </div>`).join("") || `<p class="muted">Aucun gang actif : les
   quartiers respirent.</p>`}
  ${open.map(i => `<div class="item">🔎 <b>Enquête ${esc(i.gangName)}</b>
   <small class="muted">· inspecteur ${esc(i.inspector)} · depuis le
   jour ${i.startedDay}</small>
   <div><small>Avancement ${Math.round(i.progress)}/100 · preuves
   ${Math.round(i.evidence)}/100</small></div></div>`).join("")}
 </div>`;
}
function p3HospitalsHtml() {
 const P = p3Ensure();
 const cityHospitals = g.city.lots.filter(id =>
  id === "hospital").length;
 return `<div class="card">
  <h3>🏥 Hôpitaux, urgences et files d'attente</h3>
  <p class="muted">${P.healthSys.waiting.toLocaleString("fr-FR")}
  patients en attente · ${P.stats.treated.toLocaleString("fr-FR")}
  soignés cumulés · vaccination
  ${Math.round(P.healthSys.vaccination)}/100 · risque d'épidémie
  ${Math.round(P.healthSys.epidemicRisk)}/100${cityHospitals
   ? " · ton hôpital de " + esc(p3CityName()) + " soulage le système"
   : ""}.</p>
  ${cityHospitals ? "" : p3Lock("Construis un hôpital dans Ma ville" +
   " pour soulager les files d'attente de tout le pays.")}
  ${P.hospitals.map(h => `<div class="item">
   <b>${esc(h.name)}</b>
   <small class="muted">· ${esc(h.quartier)} · ${h.beds} lits ·
   ${h.doctors} médecins · ${h.nurses} infirmières</small>
   <div><small>File : ${h.queue} patients · attente
   ${h.waitDays} jour(s) · urgences hier ${h.emergencies} ·
   soignés hier ${h.lastTreated} · qualité
   ${Math.round(h.quality)}/100 · stock de médicaments
   ${Math.round(h.stock)}/100</small></div>
   <div class="row"><button class="secondary"
    onclick="p3HospitalFund(${h.id})">🏥 Aider cet hôpital (${money(180000)})</button></div>
  </div>`).join("")}
 </div>`;
}
function p3QuartiersView() {
 const P = p3Ensure();
 p3InjectCss();
 const avgSec = Math.round(P.quartiers.reduce((s, q) =>
  s + q.security, 0) / P.quartiers.length);
 return `
 <h1>🏘️ Quartiers et ville vivante</h1>
 <p class="muted">Quartiers avec culture, prix et sécurité propres ;
 habitants qui déménagent selon loyers et emplois ; marchés de rue
 autonomes ; gangs et enquêtes policières ; hôpitaux et files
 d'attente. Tout vit chaque jour, les décisions arrivent au
 <b>centre</b> 🔔 via ta secrétaire.</p>
 ${p3Wizard && p3Wizard.kind === "marche" ? p3WizardHtml() : ""}
 <div class="grid">
  ${block("Habitants suivis", p3Pop().toLocaleString("fr-FR"), P.quartiers.length + " quartiers", "blue")}
  ${block("Sécurité moyenne", avgSec + "/100", P.gangs.filter(x => x.active).length + " gang(s) actif(s)", avgSec > 62 ? "green" : "red")}
  ${block("Marchés", P.markets.length, P.markets.filter(m => m.owner === "samuel").length + " à toi", "gold")}
  ${block("File d'attente hôpitaux", P.healthSys.waiting.toLocaleString("fr-FR"), "patients en attente", P.healthSys.waiting > 600 ? "red" : "green")}
 </div>
 ${p3Fold("p3-quartiers", "🏘️ Quartiers, culture, prix, sécurité et déménagements", p3QuartiersHtml())}
 ${p3Fold("p3-marches", "🧺 Marchés et commerces de rue autonomes", p3MarketsHtml())}
 ${p3Fold("p3-gangs", "🕶️ Gangs, criminalité organisée et enquêtes policières", p3GangsHtml())}
 ${p3Fold("p3-hopitaux", "🏥 Hôpitaux, urgences, médecins et listes d'attente", p3HospitalsHtml())}`;
}

function p3SocialHtml() {
 const P = p3Ensure();
 const S = P.social;
 return `<div class="card">
  <h3>📱 Réseaux sociaux des citoyens</h3>
  <p class="muted">Buzz ${Math.round(S.buzz)}/100 · sentiment des
  quartiers ${Math.round(S.sentiment)}/100 · ${P.stats.rumors}
  rumeurs cumulées. ${p3OffersLeftText()} pour signer un
  influenceur.</p>
  ${bar("Buzz du moment", S.buzz)}
  ${bar("Sentiment général", S.sentiment)}
  <div class="row"><button onclick="p3WizardStart('influenceur')">📱 Signer un influenceur — assistant guidé</button></div>
  ${[...S.influencers].sort((a, b) => b.followers - a.followers)
    .slice(0, 10).map(inf => `<div class="item">
   <b>${esc(inf.name)}</b> <small class="muted">${esc(inf.handle)} ·
   ${esc(inf.niche)} · ${esc(inf.quartier)}</small>
   <div><small>${inf.followers.toLocaleString("fr-FR")} abonnés ·
   engagement ${Math.round(inf.engagement)}/100 · ${inf.posts}
   publications${inf.contractUntil > p3Day()
    ? " · <b>sous contrat avec toi jusqu'au jour " +
      inf.contractUntil + "</b>" : ""}</small></div>
  </div>`).join("")}
  ${S.rumors.slice(0, 5).map(r => `<div class="item">🗣️
   <b>Rumeur</b> <small>« ${esc(r.text)} » · propagation
   ${Math.round(r.spread)}/100 · depuis le jour ${r.day}</small></div>`)
   .join("")}
  ${S.posts.slice(0, 5).map(post => `<div class="item">📱
   <b>${esc(post.handle)}</b> <small>${esc(post.text)} ·
   ${post.views.toLocaleString("fr-FR")} vues</small></div>`).join("")}
 </div>`;
}
function p3GenerationsHtml() {
 const P = p3Ensure();
 const G = P.generations;
 return `<div class="card">
  <h3>🌱 Générations et relève</h3>
  <p class="muted">${G.births} naissances · ${G.deaths} décès ·
  ${G.successions} relèves familiales cumulées. Les enfants
  grandissent, choisissent un métier, reprennent la tradition
  familiale ou partent tenter leur chance.</p>
  ${G.families.slice(0, 10).map(fam => `<div class="item">
   <b>${esc(fam.name)}</b>
   <small class="muted">· ${esc(fam.quartier)} · génération
   ${fam.generation} · tradition : ${esc(fam.tradition)}</small>
   <div><small>${fam.members.map(m => esc(m.name) + " (" + m.age +
    " ans, " + esc(m.job) + ")").join(" · ")}</small></div>
  </div>`).join("")}
 </div>`;
}
function p3CelebsHtml() {
 const P = p3Ensure();
 return `<div class="card">
  <h3>⭐ Citoyens célèbres</h3>
  <p class="muted">Sportifs, artistes et criminels connus font le
  buzz des quartiers. Sponsoriser une star fait connaître ta
  marque — ses scandales aussi.</p>
  ${P.celebs.filter(c => !c.retired)
    .sort((a, b) => b.fame - a.fame).slice(0, 10)
    .map(c => `<div class="item">
   <b>${esc(c.name)}</b>
   <small class="muted">· ${esc(c.kind)} · ${esc(c.quartier)} ·
   ${c.age} ans</small>
   <div><small>Célébrité ${Math.round(c.fame)}/100 · forme
   ${Math.round(c.form)}/100 · scandales ${c.scandals}${c.lastFeat
    ? " · dernier exploit : " + esc(c.lastFeat) : ""}${c.sponsorUntil > p3Day()
    ? " · <b>sponsorisé par toi jusqu'au jour " + c.sponsorUntil +
      "</b>" : ""}</small></div>
   ${c.sponsorUntil > p3Day() ? "" : `<div class="row">
    <button class="secondary" onclick="p3SponsorCeleb(${c.id})">⭐ Sponsoriser 60 jours (${money(60000 + c.fame * 4200)})</button>
   </div>`}
  </div>`).join("")}
 </div>`;
}
function p3ElectionsHtml() {
 const P = p3Ensure();
 const E = P.elections;
 const founded = p3CityFounded();
 return `<div class="card">
  <h3>🗳️ Élections locales et maires de quartier</h3>
  ${E.campaigns.length
   ? `<p class="muted">Campagne en cours, vote dans
     ${Math.max(0, E.campaigns[0].endsDay - p3Day())} jour(s).
     ${founded
      ? "Soutiens un candidat : s'il gagne, il te devra une faveur."
      : ""}</p>
     ${founded ? "" : p3Lock("Soutenir un candidat se débloque après" +
      " la création de ta ville (premier bâtiment dans Ma ville)." +
      " En attendant, les quartiers votent sans toi.")}
     ${E.campaigns.map(campaign => `<div class="item">
      <b>${esc(campaign.quartier)}</b>
      ${[...campaign.candidates].sort((a, b) => b.score - a.score)
        .map(cand => `<div><small>${cand.incumbent ? "🏛️" : "🗳️"}
         <b>${esc(cand.name)}</b> (${esc(cand.party)}${cand.incumbent
          ? ", maire sortant" : ""}) · soutien
         ${Math.round(cand.score)}/100 · promesse «
         ${esc(cand.promise)} »${cand.supported
          ? " · <b>soutenu par toi</b>" : ""}</small>
         ${founded && !cand.supported ? `<div class="row">
          <button class="secondary" onclick="p3SupportCandidate('${esc(campaign.quartier)}','${esc(cand.name)}')">🗳️ Soutenir (${money(120000)})</button>
         </div>` : ""}
        </div>`).join("")}
     </div>`).join("")}`
   : `<p class="muted">Prochaines élections locales vers le jour
     ${E.nextDay}. En attendant, chaque maire applique sa promesse
     dans son quartier (voir Quartiers et ville vivante).</p>
     ${founded ? "" : p3Lock("Soutenir un candidat se débloque après" +
      " la création de ta ville (premier bâtiment dans Ma ville).")}`}
  ${E.history.slice(0, 5).map(h => `<div class="item"><small>
   Jour ${h.day} · ${esc(h.quartier)} : <b>${esc(h.mayor)}</b>
   (${esc(h.party)}) élu sur « ${esc(h.promise)} »${h.supported
    ? " · avec ton soutien" : ""}</small></div>`).join("")}
 </div>`;
}
function p3PressHtml() {
 const P = p3Ensure();
 return `<div class="card">
  <h3>📰 Journaux locaux</h3>
  <p class="muted">Ils enquêtent sur ${esc(g.company)}, tes prix,
  tes scandales et tes quartiers. Pression médiatique
  ${Math.round(P.press.pressure)}/100 · ${P.stats.articles}
  articles cumulés.</p>
  ${bar("Pression médiatique", P.press.pressure)}
  ${P.press.papers.map(paper => `<div class="item">
   <b>${esc(paper.name)}</b>
   <small class="muted">· ${esc(paper.stance)} ·
   ${paper.readers.toLocaleString("fr-FR")} lecteurs · crédibilité
   ${Math.round(paper.credibility)}/100</small>
   ${paper.investigating ? `<div><small>🔎 Enquête en cours :
    « ${esc(paper.investigating.angle)} » · avancement
    ${Math.round(paper.investigating.progress)}/100</small></div>`
    : `<div><small class="muted">Aucune enquête en cours sur toi.</small></div>`}
  </div>`).join("")}
  ${P.press.articles.slice(0, 6).map(a => `<div class="item">
   <small>Jour ${a.day} · ${esc(a.paper)} : ${esc(a.headline)}${a.damaging
    ? " ⚠️" : ""}</small></div>`).join("")}
 </div>`;
}
function p3HabitantsView() {
 const P = p3Ensure();
 p3InjectCss();
 return `
 <h1>👥 Habitants et médias</h1>
 <p class="muted">Réseaux sociaux, influenceurs et rumeurs ;
 générations qui grandissent et prennent la relève ; citoyens
 célèbres ; élections locales et maires de quartier ; journaux
 qui enquêtent sur toi. Les décisions arrivent au <b>centre</b> 🔔
 via ta secrétaire.</p>
 ${p3Wizard && p3Wizard.kind === "influenceur" ? p3WizardHtml() : ""}
 <div class="grid">
  ${block("Buzz", Math.round(P.social.buzz) + "/100", "sentiment " + Math.round(P.social.sentiment) + "/100", "blue")}
  ${block("Familles suivies", P.generations.families.length, P.stats.successions + " relèves cumulées", "green")}
  ${block("Célébrités actives", P.celebs.filter(c => !c.retired).length, P.stats.celebScandals + " scandales", "gold")}
  ${block("Pression des journaux", Math.round(P.press.pressure) + "/100", P.press.papers.filter(p => p.investigating).length + " enquête(s) sur toi", P.press.pressure > 60 ? "red" : "blue")}
 </div>
 ${p3Fold("p3-social", "📱 Réseaux sociaux, influenceurs, rumeurs et buzz", p3SocialHtml())}
 ${p3Fold("p3-generations", "🌱 Générations, enfants qui grandissent et prennent la relève", p3GenerationsHtml())}
 ${p3Fold("p3-celebs", "⭐ Citoyens célèbres : sportifs, artistes, criminels connus", p3CelebsHtml())}
 ${p3Fold("p3-elections", "🗳️ Élections locales et maires de quartier élus", p3ElectionsHtml())}
 ${p3Fold("p3-presse", "📰 Journaux locaux qui enquêtent sur toi", p3PressHtml())}`;
}

function p3NatureHtml() {
 const P = p3Ensure();
 const N = P.nature;
 return `<div class="card">
  <h3>🌦️ Saisons, pluies, sécheresses et récoltes</h3>
  <p><b>${esc(N.season)}</b> · pluie ${Math.round(N.rain)}/100 ·
  ${N.temperature} °C · récoltes <b>${Math.round(N.harvest)}/100</b> ·
  sol ${Math.round(N.soil)}/100</p>
  ${bar("Pluie", N.rain)}
  ${bar("Récoltes attendues", N.harvest)}
  ${bar("Sécheresse", N.drought)}
  ${bar("Risque d'inondation", N.flood)}
  <p class="muted">Prévision : ${esc(N.forecast)}. Le climat décide
  des prix alimentaires, de la pêche, des maladies et des
  incendies de forêt.</p>
 </div>`;
}
function p3ForestHtml() {
 const P = p3Ensure();
 const F = P.forest;
 return `<div class="card">
  <h3>🌳 Forêts et faune</h3>
  <p class="muted">Couverture forestière ${Math.round(F.cover)}/100 ·
  faune ${Math.round(F.fauna)}/100 · risque d'incendie
  ${Math.round(F.fireRisk)}/100 · ${F.planted.toLocaleString("fr-FR")}
  arbres plantés avec ton aide · ${F.burned.toLocaleString("fr-FR")}
  hectares brûlés cumulés.</p>
  ${bar("Forêt", F.cover)}
  ${bar("Faune", F.fauna)}
  ${F.fire ? `<p>🔥 <b>Incendie en cours</b> : ${F.fire.hectares}
   hectares, jour ${F.fire.days}${F.fire.park
    ? ", près de " + esc(F.fire.park) : ""}. Décision au centre 🔔.</p>`
   : ""}
  <div class="row"><button class="secondary" onclick="p3PlantTrees()">🌳 Financer un reboisement (${money(150000)})</button></div>
  <p class="muted">La forêt repoussa quand il pleut, brûle en saison
  sèche, abrite ${P3_SPECIES.slice(0, 4).join(", ")}… et protège
  les sols des récoltes.</p>
 </div>`;
}
function p3ParksHtml() {
 const P = p3Ensure();
 return `<div class="card">
  <h3>🌿 Parcs nationaux et écotourisme</h3>
  <p class="muted">${P.stats.parkVisitors.toLocaleString("fr-FR")}
  visiteurs cumulés. ${p3OffersLeftText()} pour une concession.</p>
  <div class="row"><button onclick="p3WizardStart('parc')">🌿 Obtenir une concession — assistant guidé</button></div>
  ${P.parks.map(park => `<div class="item">
   <b>${esc(park.name)}</b>
   <small class="muted">· ${esc(park.ecosystem)} ·
   ${park.hectares.toLocaleString("fr-FR")} hectares</small>
   <div><small>Faune ${Math.round(park.fauna)}/100 · protection
   ${Math.round(park.protection)}/100 · visiteurs hier
   ${park.lastVisitors} · recettes hier ${money(park.lastIncome)}${park.concession
    ? " · <b>ta concession jusqu'au jour " +
      park.concession.untilDay + " (" + park.concession.share +
      " %, hier +" + money(park.concession.lastShare || 0) + ")</b>"
    : ""}</small></div>
   <div class="row"><button class="secondary"
    onclick="p3ParkProtect(${park.id})">🦜 Renforcer la protection (${money(220000)})</button></div>
  </div>`).join("")}
 </div>`;
}
function p3FisheryHtml() {
 const P = p3Ensure();
 const F = P.fishery;
 const moratorium = p3Day() < F.moratoriumUntil;
 return `<div class="card">
  <h3>🎣 Pêche et stock de poissons</h3>
  <p class="muted">${F.boats} pirogues · ${F.fishers.toLocaleString("fr-FR")}
  pêcheurs · capture hier ${F.lastCatch} t · prix du poisson
  ×${(F.price / 100).toFixed(2)} · quota ${F.quota} %${moratorium
   ? " · <b>moratoire jusqu'au jour " + F.moratoriumUntil + "</b>"
   : ""}.</p>
  ${bar("Stock de poissons", F.stock)}
  ${F.overfished ? `<p>⚠️ <b>Surpêche</b> : le stock s'épuise, les
   prix montent, Baguida s'inquiète.</p>` : ""}
  <div class="row">
   <button class="secondary" onclick="p3FishQuota(-1)">🎣 Réduire le quota (−15 %)</button>
   <button class="secondary" onclick="p3FishQuota(1)">Augmenter le quota (+15 %)</button>
  </div>
  <p class="muted">Surexploitée, la pêche s'effondre et les prix
  explosent. Protégée, elle nourrit les quartiers pour des
  générations.</p>
 </div>`;
}
function p3RecyclingHtml() {
 const P = p3Ensure();
 const R = P.recycling;
 const hasFactory = g.city.lots.includes("factory") ||
  g.products.length > 0;
 return `<div class="card">
  <h3>♻️ Recyclage et économie circulaire</h3>
  <p class="muted">${R.waste.toLocaleString("fr-FR")} t de déchets
  par jour · ${Math.round(R.rate)} % recyclés · circularité
  ${Math.round(R.circular)}/100 · ${R.jobs} emplois du tri.</p>
  ${bar("Taux de recyclage", R.rate)}
  ${hasFactory
   ? `<div class="row"><button onclick="p3WizardStart('recyclage')">♻️ Ouvrir une usine de recyclage — assistant guidé</button></div>`
   : p3Lock("Le recyclage de tes usines se débloque avec ton" +
     " premier produit ou ta première usine. En attendant, les" +
     " concurrents recyclent sans toi.")}
  ${R.plants.map(plant => `<div class="item">
   <b>${esc(plant.name)}</b>
   <small class="muted">· ${plant.owner === "samuel" ? "à toi"
    : "concurrent" + (plant.rivalName
     ? " (" + esc(plant.rivalName) + ")" : "")} · capacité
   ${plant.capacity} t/jour · efficacité
   ${Math.round(plant.rate)}/100 · ${plant.jobs} emplois ·
   recettes hier ${money(plant.lastIncome)}</small>
   ${plant.owner === "samuel" ? `<div class="row">
    <button class="secondary" onclick="p3RecyclingUpgrade(${plant.id})">♻️ Moderniser (${money(240000)})</button>
   </div>` : ""}
  </div>`).join("")}
  <p class="muted">La matière recyclée alimente tes chaînes de
  production et baisse la pollution : les journaux le remarquent.</p>
 </div>`;
}
function p3NatureView() {
 const P = p3Ensure();
 p3InjectCss();
 return `
 <h1>🌿 Nature et climat</h1>
 <p class="muted">Saisons réelles et récoltes selon le climat ;
 forêts qui repoussent ou brûlent et leur faune ; parcs nationaux
 et écotourisme ; pêche qui s'épuise si surexploitée ; recyclage
 et économie circulaire de tes usines. Décisions au <b>centre</b> 🔔
 via ta secrétaire.</p>
 ${p3Wizard && ["parc", "recyclage"].includes(p3Wizard.kind)
   ? p3WizardHtml() : ""}
 <div class="grid">
  ${block("Saison", esc(P.nature.season), "pluie " + Math.round(P.nature.rain) + "/100 · " + P.nature.temperature + " °C", "blue")}
  ${block("Récoltes", Math.round(P.nature.harvest) + "/100", "sécheresse " + Math.round(P.nature.drought) + "/100", P.nature.harvest > 55 ? "green" : "red")}
  ${block("Forêt", Math.round(P.forest.cover) + "/100", "faune " + Math.round(P.forest.fauna) + "/100", "green")}
  ${block("Poissons", Math.round(P.fishery.stock) + "/100", "prix ×" + (P.fishery.price / 100).toFixed(2), P.fishery.stock > 45 ? "blue" : "red")}
 </div>
 ${p3Fold("p3-climat", "🌦️ Saisons, pluies, sécheresses et récoltes", p3NatureHtml())}
 ${p3Fold("p3-foret", "🌳 Forêts qui repoussent ou brûlent, faune", p3ForestHtml())}
 ${p3Fold("p3-parcs", "🌿 Parcs nationaux et écotourisme", p3ParksHtml())}
 ${p3Fold("p3-peche", "🎣 Pêche qui s'épuise si surexploitée", p3FisheryHtml())}
 ${p3Fold("p3-recyclage", "♻️ Recyclage et économie circulaire des usines", p3RecyclingHtml())}`;
}

/* Affichage contextuel : chaque système là où il sert, replié. */
function p3ContextualHtml() {
 const P = p3Ensure();
 if (page === "city") {
  return p3Fold("p3-ctx-quartiers",
    "🏘️ Quartiers, déménagements, marchés et maires",
    p3QuartiersHtml() + p3MarketsHtml()) +
   p3Fold("p3-ctx-secu-sante",
    "🕶️ Gangs, enquêtes et hôpitaux", p3GangsHtml() +
    p3HospitalsHtml());
 }
 if (page === "citizens") {
  return p3Fold("p3-ctx-social",
    "📱 Réseaux sociaux, générations et célébrités",
    p3SocialHtml() + p3GenerationsHtml() + p3CelebsHtml()) +
   p3Fold("p3-ctx-elections",
    "🗳️ Élections locales et journaux", p3ElectionsHtml() +
    p3PressHtml());
 }
 if (page === "societe") {
  return p3Fold("p3-ctx-societe",
    "🏥 Hôpitaux, gangs et enquêtes du quotidien",
    p3HospitalsHtml() + p3GangsHtml());
 }
 if (page === "nation") {
  return p3Fold("p3-ctx-nation",
    "🗳️ Maires de quartier, élections et presse locale",
    p3ElectionsHtml() + p3PressHtml(),
    !!(g.nation && g.nation.founded));
 }
 if (page === "products") {
  return p3Fold("p3-ctx-produits",
    "🌦️ Saisons, récoltes, pêche et recyclage de tes usines",
    p3NatureHtml() + p3FisheryHtml() + p3RecyclingHtml());
 }
 if (page === "home") {
  const alerts = [];
  if (P.forest.fire) alerts.push("🔥 Incendie de forêt en cours (" +
   P.forest.fire.hectares + " ha).");
  if (P.nature.drought > 62) alerts.push("☀️ Sécheresse : récoltes à " +
   Math.round(P.nature.harvest) + "/100.");
  if (P.fishery.stock < 26) alerts.push("🎣 Pêche en danger : stock à " +
   Math.round(P.fishery.stock) + "/100.");
  const investigating = P.press.papers.find(p => p.investigating);
  if (investigating) alerts.push("📰 " + esc(investigating.name) +
   " enquête sur " + esc(g.company) + ".");
  if (P.elections.campaigns.length) alerts.push(
   "🗳️ Élections locales : vote dans " +
   Math.max(0, P.elections.campaigns[0].endsDay - p3Day()) +
   " jour(s).");
  if (!alerts.length) return "";
  return `<div class="card" style="margin-top:15px">
   <h3>🌍 La ville et la nature</h3>
   ${alerts.map(a => `<div class="item">${a}</div>`).join("")}
   <div class="row"><button onclick="go('quartiers')">🏘️ Voir les quartiers</button>
   <button class="secondary" onclick="go('nature')">🌿 Voir la nature</button></div></div>`;
 }
 return "";
}

/* ---------- Moteur quotidien ---------- */

function p3Daily() {
 if (!g) return;
 const P = p3Ensure();
 p3Offers();
 const systems = [
  p3DailyNature, p3DailyQuartiers, p3DailyMarkets,
  p3DailyGangs, p3DailyHospitals, p3DailySocial,
  p3DailyGenerations, p3DailyCelebs, p3DailyElections,
  p3DailyPress, p3DailyForest, p3DailyParks,
  p3DailyFishery, p3DailyRecycling
 ];
 for (const system of systems) {
  try { system(); } catch (e) { /* un système ne bloque jamais les autres */ }
 }
 /* Hygiène numérique : aucun NaN ne survit à la journée. */
 if (!Number.isFinite(g.cash)) g.cash = 0;
 g.reputation = clamp(p3Num(g.reputation, 35));
 g.happiness = clamp(p3Num(g.happiness, 75));
 g.health = clamp(p3Num(g.health, 95), 5, 100);
 for (const q of P.quartiers) {
  q.rentIndex = clamp(p3Num(q.rentIndex, 1), 0.3, 3);
  q.priceIndex = clamp(p3Num(q.priceIndex, 1), 0.3, 3);
  q.security = clamp(p3Num(q.security, 65));
  q.mood = clamp(p3Num(q.mood, 58));
  q.pop = Math.max(0, Math.round(p3Num(q.pop)));
 }
 P.nature.harvest = clamp(p3Num(P.nature.harvest, 60), 0, 100);
 P.nature.rain = clamp(p3Num(P.nature.rain, 40));
 P.forest.cover = clamp(p3Num(P.forest.cover, 38), 0, 100);
 P.forest.fauna = clamp(p3Num(P.forest.fauna, 55));
 P.fishery.stock = clamp(p3Num(P.fishery.stock, 60), 0, 100);
 P.fishery.price = clamp(p3Num(P.fishery.price, 100), 40, 300);
 P.social.buzz = clamp(p3Num(P.social.buzz, 20));
 P.social.sentiment = clamp(p3Num(P.social.sentiment, 55));
 P.press.pressure = clamp(p3Num(P.press.pressure, 20));
 P.recycling.rate = clamp(p3Num(P.recycling.rate, 18));
 if (P.markets.length > 24) P.markets = P.markets.slice(-24);
 if (P.gangs.length > 16) P.gangs = P.gangs.slice(-16);
 if (P.hospitals.length > 12) P.hospitals = P.hospitals.slice(-12);
}

/* ---------- Navigation : 3 écrans, aucune option supprimée ---------- */

(function p3InsertPages() {
 const insertAfter = (id, entry) => {
  if (pages.some(p => p[0] === entry[0])) return;
  const at = pages.findIndex(p => p[0] === id);
  pages.splice(at >= 0 ? at + 1 : pages.length, 0, entry);
 };
 insertAfter("city", ["quartiers", "🏘️ Quartiers et ville vivante"]);
 insertAfter("citizens", ["habitants", "👥 Habitants et médias"]);
 insertAfter("tresor", ["nature", "🌿 Nature et climat"]);
 if (typeof POP_CATEGORIES !== "undefined") {
  const addTo = (catId, afterId, pageId) => {
   const cat = POP_CATEGORIES.find(c => c[0] === catId);
   if (!cat || cat[3].includes(pageId)) return;
   const at = cat[3].indexOf(afterId);
   cat[3].splice(at >= 0 ? at + 1 : cat[3].length, 0, pageId);
  };
  addTo("ville", "city", "quartiers");
  addTo("ville", "citizens", "habitants");
  addTo("ville", "tresor", "nature");
 }
})();

/* ---------- Intégration au moteur ---------- */

const p3PrevRender = render;
const p3PrevTechSimulateDay = techSimulateDay;
const p3PrevValidSave = validSave;
const p3PrevNewGame = newGame;
const p3PrevSave = save;
const p3PrevCalculateDemand = calculateDemand;
const p3PrevActOnNotif = (typeof p1ActOnNotif === "function")
 ? p1ActOnNotif : null;
const p3PrevExecuteAction = (typeof p1ExecuteAction === "function")
 ? p1ExecuteAction : null;

techSimulateDay = function () {
 p3PrevTechSimulateDay();
 try { p3Daily(); } catch (e) { /* jamais bloquer le jeu */ }
};

/* Climat, buzz, rumeurs et marchés pèsent vraiment sur la demande. */
calculateDemand = function (p) {
 const base = p3PrevCalculateDemand(p);
 if (!g || !g.pack3) return base;
 const P = g.pack3;
 let factor = 1;
 if (p.sector === "food" || p.sector === "farm") {
  factor *= clamp(0.72 + P.nature.harvest / 170, 0.72, 1.32);
  factor *= clamp(1.14 - P.fishery.price / 620, 0.78, 1.1);
 }
 factor *= clamp(0.94 + P.social.buzz / 420 +
  (P.social.sentiment - 55) / 900, 0.88, 1.22);
 const badRumor = P.social.rumors.some(r => r.aboutCompany &&
  r.spread > 50);
 if (badRumor) factor *= 0.9;
 return base * clamp(factor, 0.58, 1.45);
};

/* Les décisions pack 3 se valident au centre du pack 1, et la
   secrétaire (stabilisation) les exécute via p1ExecuteAction
   quand elles sont mineures et autorisées. */
if (p3PrevExecuteAction) {
 p1ExecuteAction = function (action, approved) {
  if (action && String(action.kind || "").startsWith("p3-")) {
   return p3ExecuteAction(action, approved);
  }
  return p3PrevExecuteAction(action, approved);
 };
 window.p1ExecuteAction = p1ExecuteAction;
}
if (p3PrevActOnNotif) {
 p1ActOnNotif = function (id, approved) {
  try {
   const P1 = (typeof p1Ensure === "function") ? p1Ensure() : null;
   const notif = P1 ? P1.notifs.find(n => n.id === id) : null;
   if (notif && notif.action && notif.action.status === "pending" &&
       String(notif.action.kind || "").startsWith("p3-")) {
    const result = p3ExecuteAction(notif.action, approved);
    const failed = /insuffisante/.test(result);
    if (!failed) {
     notif.action.status = approved ? "done" : "refused";
     notif.read = true;
    }
    save(); render(); notify(result, failed);
    return;
   }
  } catch (e) { /* repli sur le centre pack 1 */ }
  return p3PrevActOnNotif(id, approved);
 };
 window.p1ActOnNotif = p1ActOnNotif;
}

save = function () {
 if (g) { try { p3Ensure(); } catch (e) { /* idem */ } }
 return p3PrevSave();
};

validSave = function (data) {
 try {
  if (!p3PrevValidSave(data)) return false;
  if (data.pack3 !== undefined && data.pack3 !== null) {
   const P = data.pack3;
   if (typeof P !== "object" || Array.isArray(P)) return false;
   for (const k of ["seen", "quartiers", "markets", "gangs",
        "investigations", "hospitals", "celebs", "parks"]) {
    if (P[k] !== undefined && !Array.isArray(P[k])) return false;
    if (Array.isArray(P[k]) && P[k].length > 2000) return false;
   }
   for (const k of ["social", "generations", "elections", "press",
        "nature", "forest", "fishery", "recycling"]) {
    if (P[k] !== undefined &&
        (typeof P[k] !== "object" || Array.isArray(P[k]))) {
     return false;
    }
   }
  }
  return true;
 } catch (e) {
  return false;
 }
};

newGame = function () {
 p3PrevNewGame();
 if (g) {
  /* Équilibre nouvelle partie à zéro : le monde vit (quartiers,
     marchés, gangs, hôpitaux, influenceurs, familles, célébrités,
     journaux, parcs, pêche) mais Samuel n'a ni marché, ni contrat,
     ni concession, ni usine de recyclage. */
  g.pack3 = p3Fresh();
  g.pack3.startedDay = p3Day();
  p3Wizard = null;
  p3OpenFolds = Object.create(null);
  p3LastProposalDay = -99;
  p3Ensure();
  p3Offers();
  p3Notify("ville", "🏘️ La ville vit déjà sans toi : quartiers" +
   " avec leur culture et leurs loyers, marchés de rue, gangs et" +
   " enquêtes, hôpitaux, influenceurs, familles, célébrités," +
   " maires élus, journaux curieux, saisons, forêts, parcs et" +
   " pêche t'attendent dans Ville → Quartiers et ville vivante," +
   " Habitants et médias, Nature et climat.",
   { page: "quartiers" });
  save();
  render();
 }
};

render = function () {
 if (!g) { p3PrevRender(); p3LastPage = page; return; }
 p3Ensure();
 p3InjectCss();
 if (["quartiers", "habitants", "nature"].includes(page)) {
  const target = page;
  page = "home";
  try { p3PrevRender(); } finally { page = target; }
  const content = document.querySelector(".content");
  if (content) {
   content.innerHTML =
    (saveWarning
     ? `<div class="notice">Sauvegarde locale indisponible.</div>` : "") +
    (target === "quartiers" ? p3QuartiersView()
     : target === "habitants" ? p3HabitantsView()
     : p3NatureView()) +
    `<div class="ui-bottom-safe" aria-hidden="true"></div>`;
  }
  document.querySelectorAll("nav button").forEach((button, i) => {
   button.classList.toggle("active",
    pages[i] && pages[i][0] === target);
  });
  if (typeof popSelectCategory === "function") {
   try { popSelectCategory("ville"); } catch (e) { /* idem */ }
  }
 } else {
  p3PrevRender();
  try {
   const content = document.querySelector(".content");
   if (content && !content.querySelector(".p3-wrap")) {
    let html = "";
    if (p3Wizard) html += p3WizardHtml();
    html += p3ContextualHtml();
    if (html) {
     const wrap = document.createElement("div");
     wrap.className = "p3-wrap";
     wrap.style.marginTop = "15px";
     wrap.innerHTML = html;
     const safe = content.querySelector(".ui-bottom-safe");
     if (safe) content.insertBefore(wrap, safe);
     else content.appendChild(wrap);
    }
   }
  } catch (e) { /* jamais bloquer le jeu */ }
 }
 /* Cartes pack 3 enregistrées aussi dans le registre global
    d'état (etat.js) : ouvertes, elles le restent pendant les ticks. */
 try {
  if (typeof etatRestore === "function") etatRestore();
 } catch (e) { /* idem */ }
 p3LastPage = page;
};

/* Gestionnaires appelés depuis le HTML : exposition explicite. */
window.p3ToggleFold = p3ToggleFold;
window.p3WizardStart = p3WizardStart;
window.p3WizardCancel = p3WizardCancel;
window.p3WizardBack = p3WizardBack;
window.p3WizardChoose = p3WizardChoose;
window.p3WizardFinish = p3WizardFinish;
window.p3MarketUpgrade = p3MarketUpgrade;
window.p3MarketClose = p3MarketClose;
window.p3FundPolice = p3FundPolice;
window.p3HospitalFund = p3HospitalFund;
window.p3SponsorCeleb = p3SponsorCeleb;
window.p3SupportCandidate = p3SupportCandidate;
window.p3PlantTrees = p3PlantTrees;
window.p3ParkProtect = p3ParkProtect;
window.p3FishQuota = p3FishQuota;
window.p3RecyclingUpgrade = p3RecyclingUpgrade;
