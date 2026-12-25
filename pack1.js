"use strict";

/*
 DOMINIA PACK APPROFONDI 1/5 — 2026-12-25, demande de Samuel.
 1. CENTRE DE NOTIFICATIONS ET ACTUALITÉS unique : toutes les
    décisions des IA de Samuel, du gouvernement et des lois, des
    entreprises, de la ville, du monde, de l'espace, des missions
    et des urgences sont regroupées là. Filtres par domaine,
    badge de non-lus visible partout (cloche dans la bannière,
    une touche), marquer lu, actions rapides (approuver /
    refuser / répondre) quand une décision de Samuel est requise.
    Les décisions des systèmes déjà codés y sont journalisées via
    le journal central du jeu (log), classées par domaine, sans
    saturer les autres écrans.
 2. RÉORGANISATION de la navigation (autorisée par Samuel) :
    catégories refaites pour ne pas se perdre — Accueil (accueil,
    centre, missions, actualités), Empire, Ville, Monde, Vie.
    Aucune option supprimée : les 26 écrans existants restent,
    plus le Centre. Cloche 🔔 avec badge dans la bannière fine :
    le centre est trouvable en une touche depuis partout.
 3. IA APPROFONDIES 1-10 : plusieurs types d'IA créables
    (gestion, stratégie/négociation, science, ville, sécurité et
    services secrets, espace, création), affectables à différents
    domaines (entreprise, ville, nation, espace, science,
    culture, sécurité, monde), avec autorisation réglable par IA
    (agit seule / demande d'abord / alerte seulement).
    1 apprend des décisions de Samuel et propose des stratégies ;
    2 négocie seule avec les concurrents ; 3 gère une entreprise
    en autonomie avec rapport quotidien au centre ; 4 invente des
    produits non demandés ; 5 prédit les crises et alerte, mesures
    selon l'autorisation ; 6 recrute, licencie, forme, contrôle
    global (entreprise ou ville entière) et rend compte ;
    7 écrit livres, films et chansons qui se vendent ;
    8 recherche scientifique et brevets ; 9 pilote fusées et
    robots ; 10 personnalité, opinions, débats avec Samuel.
    Chaque IA a une vie quotidienne autonome, des coûts, des
    risques, une incertitude réaliste, et journalise ses décisions
    au centre. Assistant guidé une étape à la fois pour la
    création, l'affectation et les autorisations.
 État additif dans g.pack1 (migration douce, anciennes parties
 compatibles). Noms globaux préfixés « p1 » / « P1 ».
*/

const P1_DOMAINS = {
 ia:         { icon: "🤖", label: "Mes IA" },
 gouvernement:{ icon: "🏛️", label: "Gouvernement et lois" },
 entreprise: { icon: "🏢", label: "Entreprises" },
 ville:      { icon: "🏙️", label: "Ville" },
 monde:      { icon: "🌍", label: "Monde" },
 espace:     { icon: "🚀", label: "Espace" },
 missions:   { icon: "🎯", label: "Missions" },
 vie:        { icon: "👤", label: "Ma vie" }
};
const P1_TYPES = {
 gestion:  { icon: "🧭", label: "Gestion d'entreprise",
  desc: "Dirige ton entreprise au quotidien : production, prix, recrutement, formations, rapport chaque jour.",
  affinity: ["entreprise"] },
 strategie:{ icon: "♟️", label: "Stratégie et négociation",
  desc: "Apprend de tes décisions, propose des stratégies et négocie seule avec les concurrents.",
  affinity: ["entreprise", "monde"] },
 science:  { icon: "🔬", label: "Science et recherche",
  desc: "Cherche dans tous les domaines, dépose des brevets, invente des produits que personne n'a demandés.",
  affinity: ["science", "entreprise"] },
 ville:    { icon: "🏙️", label: "Gestion de ville",
  desc: "Gère ta ville entière : services, demandes des habitants, attractivité, budget municipal.",
  affinity: ["ville", "nation"] },
 securite: { icon: "🕵️", label: "Sécurité et services secrets",
  desc: "Surveille les menaces, prédit les crises, contre l'espionnage et protège ton empire en silence.",
  affinity: ["securite", "nation"] },
 espace:   { icon: "🚀", label: "Espace et robots",
  desc: "Pilote fusées et satellites, commande tes robots d'usine et d'entrepôt.",
  affinity: ["espace", "entreprise"] },
 creation: { icon: "🎭", label: "Création et culture",
  desc: "Écrit livres, films et chansons qui se vendent, invente des produits culturels.",
  affinity: ["culture", "entreprise"] }
};
const P1_ASSIGN = {
 entreprise: "🏢 Mon entreprise",
 ville: "🏙️ Ma ville entière",
 nation: "🏛️ Ma nation",
 science: "🔬 La recherche scientifique",
 culture: "🎭 La culture et les médias",
 securite: "🕵️ La sécurité et les services secrets",
 espace: "🚀 L'espace et les robots",
 monde: "🌍 Les affaires du monde"
};
const P1_AUTH = {
 autonome: { icon: "🟢", label: "Agit seule",
  desc: "Elle prend les mesures elle-même et te rend compte au centre." },
 demande:  { icon: "🟡", label: "Demande d'abord",
  desc: "Elle propose au centre ; rien ne se fait sans ton approbation." },
 rapport:  { icon: "🔵", label: "Alerte seulement",
  desc: "Elle observe et t'alerte, mais ne prend aucune mesure." }
};
const P1_TRAITS = ["prudente", "audacieuse", "curieuse", "patiente",
 "directe", "rêveuse", "méthodique", "joueuse", "sceptique",
 "optimiste", "perfectionniste", "pragmatique"];
const P1_NOTIF_CAP = 300;
const P1_ACTION_TTL_DAYS = 14;

let p1Filter = "tout";
let p1ShowCount = 30;
let p1Wizard = null;      /* assistant guidé : une étape à la fois */
let p1OpenFolds = Object.create(null);
let p1CssDone = false;
let p1InLog = false;      /* anti-récursion journal -> centre */

/* ---------- État ---------- */

function p1Fresh() {
 return {
  notifs: [], nextNotifId: 1,
  agents: [], nextAgentId: 1,
  works: [], nextWorkId: 1,
  patents: [], nextPatentId: 1,
  learning: { approvals: 0, refusals: 0, marketingUps: 0,
   hires: 0, priceUps: 0, priceDowns: 0, debatesAgree: 0,
   debatesDisagree: 0, profile: "encore inconnu" },
  snapshot: null, crisis: { level: 0, lastAlertDay: 0, kind: "" },
  offlineSuppressed: 0, startedDay: 0,
  stats: { decisions: 0, strategies: 0, negotiations: 0,
   inventions: 0, crisesPredicted: 0, hires: 0, trainings: 0,
   worksPublished: 0, patentsFiled: 0, missionsPiloted: 0,
   debates: 0, reports: 0 }
 };
}

function p1Ensure() {
 if (!g) return null;
 if (!g.pack1 || typeof g.pack1 !== "object" ||
     Array.isArray(g.pack1)) {
  g.pack1 = p1Fresh();
 }
 const P = g.pack1;
 const fresh = p1Fresh();
 for (const k of Object.keys(fresh)) {
  if (P[k] === undefined) P[k] = fresh[k];
 }
 if (!Array.isArray(P.notifs)) P.notifs = [];
 if (!Array.isArray(P.agents)) P.agents = [];
 if (!Array.isArray(P.works)) P.works = [];
 if (!Array.isArray(P.patents)) P.patents = [];
 for (const k of ["nextNotifId", "nextAgentId", "nextWorkId",
      "nextPatentId", "offlineSuppressed", "startedDay"]) {
  if (!Number.isFinite(P[k]) || P[k] < 0) P[k] = fresh[k] || 1;
 }
 if (!P.learning || typeof P.learning !== "object") {
  P.learning = fresh.learning;
 }
 for (const k of Object.keys(fresh.learning)) {
  if (P.learning[k] === undefined) P.learning[k] = fresh.learning[k];
 }
 if (!P.crisis || typeof P.crisis !== "object") P.crisis = fresh.crisis;
 if (!P.stats || typeof P.stats !== "object") P.stats = fresh.stats;
 for (const k of Object.keys(fresh.stats)) {
  if (!Number.isFinite(P.stats[k])) P.stats[k] = 0;
 }
 if (!P.startedDay) P.startedDay = g.day || 1;
 return P;
}

function p1Day() { return g.day || ((g.week - 1) * 7 + 1); }
function p1Finite(n, fallback) {
 return Number.isFinite(n) ? n : (fallback || 0);
}
function p1Pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function p1Chance(p) { return Math.random() < p; }

/* ---------- Centre de notifications ---------- */

function p1Unread() {
 if (!g) return 0;
 return p1Ensure().notifs.filter(n => !n.read).length;
}
function p1Pending() {
 if (!g) return 0;
 return p1Ensure().notifs.filter(
  n => n.action && n.action.status === "pending").length;
}

function p1Notify(domain, text, opts) {
 if (!g) return null;
 const P = p1Ensure();
 opts = opts || {};
 const day = p1Day();
 /* Anti-doublon : même texte le même jour = une seule entrée. */
 const dup = P.notifs.find(n => n.day === day && n.text === text);
 if (dup) return dup;
 const offline = !!globalThis.__dominiaOffline;
 if (offline && !opts.urgent && !opts.action) {
  P.offlineSuppressed++;
  return null;
 }
 const notif = {
  id: P.nextNotifId++, day, week: g.week,
  domain: P1_DOMAINS[domain] ? domain : "vie",
  text: String(text).slice(0, 600),
  urgent: !!opts.urgent, read: false,
  page: opts.page || null,
  action: opts.action ? Object.assign(
   { status: "pending", createdDay: day }, opts.action) : null
 };
 P.notifs.unshift(notif);
 if (P.notifs.length > P1_NOTIF_CAP) {
  /* On garde en priorité les décisions en attente et les urgences. */
  const keep = P.notifs.filter(n =>
   (n.action && n.action.status === "pending") || n.urgent);
  const rest = P.notifs.filter(n => !keep.includes(n));
  P.notifs = keep.concat(
   rest.slice(0, Math.max(0, P1_NOTIF_CAP - keep.length)));
  P.notifs.sort((a, b) => b.id - a.id);
 }
 return notif;
}

/* Classification des décisions des systèmes déjà codés : tout ce
   qui passe par le journal central log() arrive au centre, rangé
   par domaine. Aucun autre écran n'est saturé davantage. */
function p1Classify(text) {
 const t = String(text).toLowerCase();
 const urgent = /🚨|⚠️|crise|faillite|attaque|guerre|incendie|épidémie|effondr|danger|urgent|révolte|coup d'état|black-out|pénurie/.test(t);
 let domain = "vie";
 if (/fusée|satellite|orbite|spatial|espace|station|astronaute|lancement/.test(t)) domain = "espace";
 else if (/loi|gouvernement|président|élection|ministre|impôt|taxe|nation|parlement|décret|police|justice|tribunal/.test(t)) domain = "gouvernement";
 else if (/concurrent|entreprise|produit|vente|marché|bourse|action|banque|crédit|contrat|client|prix|stock|usine|employé|recrut/.test(t)) domain = "entreprise";
 else if (/ville|habitant|quartier|mairie|école|hôpital|parc|logement|population|citoyen/.test(t)) domain = "ville";
 else if (/pays|monde|international|diplomatie|ambassade|frontière|continent|étranger/.test(t)) domain = "monde";
 else if (/mission|objectif|défi|quête/.test(t)) domain = "missions";
 else if (/intelligence artificielle|\bia\b|robot|algorithme/.test(t)) domain = "ia";
 return { domain, urgent };
}

const p1PrevLog = log;
log = function (text) {
 p1PrevLog(text);
 if (p1InLog || !g) return;
 try {
  const c = p1Classify(text);
  p1Notify(c.domain, text, { urgent: c.urgent });
 } catch (e) { /* jamais bloquer le jeu */ }
};

/* Journal propre aux IA approfondies : centre + journal du jeu,
   sans double entrée (p1InLog coupe la reclassification). */
function p1AgentLog(agent, text, opts) {
 opts = opts || {};
 const full = (agent ? P1_TYPES[agent.type].icon + " " +
  agent.name + " — " : "") + text;
 p1Notify(opts.domain || "ia", full, opts);
 p1InLog = true;
 try { p1PrevLog(full); } finally { p1InLog = false; }
 if (agent) {
  agent.lastDecision = text;
  agent.stats.decisions++;
  p1Ensure().stats.decisions++;
 }
}

/* ---------- Actions rapides depuis le centre ---------- */

function p1AgentById(id) {
 return p1Ensure().agents.find(a => a.id === id) || null;
}

function p1Spend(amount) {
 amount = Math.round(p1Finite(amount));
 if (amount <= 0) return true;
 if (g.cash < amount) return false;
 g.cash -= amount;
 return true;
}

function p1ExecuteAction(action, approved) {
 const P = p1Ensure();
 const agent = action.agentId ? p1AgentById(action.agentId) : null;
 const p = action.payload || {};
 if (!approved) {
  P.learning.refusals++;
  if (agent) {
   agent.mood = clamp(agent.mood - 4);
   p1AgentLog(agent, "a noté ton refus : « " + action.label +
    " ». Elle ajustera ses prochaines propositions à ce qu'elle " +
    "apprend de tes décisions.");
  }
  return "Refusé. " + (agent ? agent.name + " en prend note." : "");
 }
 P.learning.approvals++;
 switch (action.kind) {
  case "strategie": {
   if (p.marketing && p1Spend(p.marketing)) {
    g.marketing = p1Finite(g.marketing) + p.marketing;
   }
   if (p.priceFactor && g.products.length) {
    for (const prod of g.products) {
     prod.price = Math.max(1,
      Math.round(prod.price * p.priceFactor));
    }
   }
   if (p.reputation) g.reputation = clamp(g.reputation + p.reputation);
   if (p.stress) g.stress = clamp(g.stress + p.stress);
   P.stats.strategies++;
   return "Stratégie appliquée : " + action.label;
  }
  case "invention": {
   const cost = Math.round(p1Finite(p.devCost, 60000));
   if (!p1Spend(cost)) return "Trésorerie insuffisante (" +
    money(cost) + " nécessaires).";
   const prod = p1CreateProduct(Object.assign({}, p,
    { cost: Math.round(p1Finite(p.unitCost, 1000)) }), agent);
   P.stats.inventions++;
   return "Produit inventé et lancé : " + prod.name;
  }
  case "crise": {
   const cost = Math.round(p1Finite(p.cost, 0));
   if (cost && !p1Spend(cost)) return "Trésorerie insuffisante (" +
    money(cost) + " nécessaires).";
   if (p.stress) g.stress = clamp(g.stress + p.stress);
   if (p.reputation) g.reputation = clamp(g.reputation + p.reputation);
   if (p.happiness) g.happiness = clamp(g.happiness + p.happiness);
   P.crisis.level = Math.max(0, P.crisis.level - 35);
   return "Mesure de crise appliquée : " + action.label;
  }
  case "negociation": {
   if (p.cash) g.cash += Math.round(p.cash);
   if (p.competition) {
    g.competition = Math.max(0.4,
     p1Finite(g.competition, 1) + p.competition);
   }
   if (p.reputation) g.reputation = clamp(g.reputation + p.reputation);
   P.stats.negotiations++;
   return "Accord signé : " + action.label;
  }
  case "recrutement": {
   const n = Math.max(1, Math.round(p1Finite(p.count, 1)));
   const cost = n * 15000;
   if (!p1Spend(cost)) return "Trésorerie insuffisante (" +
    money(cost) + " nécessaires).";
   g.workers = Math.max(0, Math.round(p1Finite(g.workers)) + n);
   P.stats.hires += n;
   return n + " personne(s) recrutée(s).";
  }
  case "ville": {
   const cost = Math.round(p1Finite(p.cost, 0));
   if (cost && !p1Spend(cost)) return "Trésorerie insuffisante (" +
    money(cost) + " nécessaires).";
   if (p.happiness) g.happiness = clamp(g.happiness + p.happiness);
   if (p.reputation) g.reputation = clamp(g.reputation + p.reputation);
   return "Décision municipale appliquée : " + action.label;
  }
  case "recherche": {
   const cost = Math.round(p1Finite(p.cost, 0));
   if (cost && !p1Spend(cost)) return "Trésorerie insuffisante (" +
    money(cost) + " nécessaires).";
   if (g.world && g.world.research) {
    g.world.research.points =
     p1Finite(g.world.research.points) + Math.round(p1Finite(p.points, 20));
   }
   return "Programme de recherche lancé : " + action.label;
  }
  case "espace": {
   const cost = Math.round(p1Finite(p.cost, 0));
   if (cost && !p1Spend(cost)) return "Trésorerie insuffisante (" +
    money(cost) + " nécessaires).";
   P.stats.missionsPiloted++;
   const ok = p1Chance(0.55 + (agent ? agent.quality / 250 : 0));
   if (g.life && g.life.space) {
    g.life.space.missions = p1Finite(g.life.space.missions) + 1;
    if (ok) {
     g.life.space.successes = p1Finite(g.life.space.successes) + 1;
     g.life.space.prestige = p1Finite(g.life.space.prestige) + 3;
    }
   }
   g.reputation = clamp(g.reputation + (ok ? 2 : -2));
   return ok ? "Mission pilotée avec succès : " + action.label
    : "Mission difficile, résultat mitigé : " + action.label;
  }
  case "oeuvre": {
   const work = p1PublishWork(p, agent);
   return "Œuvre publiée : « " + work.title + " »";
  }
  default:
   return "Décision appliquée : " + action.label;
 }
}

function p1ActOnNotif(id, approved) {
 const P = p1Ensure();
 const notif = P.notifs.find(n => n.id === id);
 if (!notif || !notif.action || notif.action.status !== "pending") {
  return;
 }
 const result = p1ExecuteAction(notif.action, approved);
 const failed = /insuffisante/.test(result);
 if (!failed) {
  notif.action.status = approved ? "done" : "refused";
  notif.read = true;
 }
 save();
 render();
 notify(result, failed);
}

function p1DebateReply(id, stance) {
 const P = p1Ensure();
 const notif = P.notifs.find(n => n.id === id);
 if (!notif || !notif.action || notif.action.status !== "pending") {
  return;
 }
 const agent = p1AgentById(notif.action.agentId);
 notif.action.status = "done";
 notif.read = true;
 P.stats.debates++;
 if (stance === "agree") P.learning.debatesAgree++;
 if (stance === "disagree") P.learning.debatesDisagree++;
 let reply = "Débat clos.";
 if (agent) {
  agent.relationship = clamp(p1Finite(agent.relationship, 50) +
   (stance === "agree" ? 6 : stance === "nuance" ? 4 : -2));
  agent.mood = clamp(agent.mood +
   (stance === "agree" ? 5 : stance === "nuance" ? 3 : -3));
  reply = agent.name + " " + (stance === "agree"
   ? "est ravie que tu partages son avis. Elle s'en souviendra."
   : stance === "nuance"
    ? "trouve ta nuance intéressante et met à jour son opinion."
    : "n'est pas d'accord, mais respecte que tu défendes ton point de vue.");
  p1AgentLog(agent, "débat avec " + g.player + " : " + reply);
 }
 save();
 render();
 notify(reply);
}

function p1MarkRead(id) {
 const notif = p1Ensure().notifs.find(n => n.id === id);
 if (notif) notif.read = true;
 save();
 render();
}
function p1MarkAllRead() {
 for (const n of p1Ensure().notifs) {
  if (!n.action || n.action.status !== "pending") n.read = true;
 }
 save();
 render();
}
function p1SetFilter(filter) {
 p1Filter = filter;
 p1ShowCount = 30;
 render();
}
function p1ShowMore() {
 p1ShowCount += 30;
 render();
}
function p1ToggleFold(summary) {
 const details = summary.parentNode;
 const key = details.dataset.p1Key;
 if (key) p1OpenFolds[key] = !details.open;
}
window.p1ToggleFold = p1ToggleFold;


/* ---------- Génération contextuelle (rien d'écrit d'avance) ---------- */

function p1UniqueName(make, taken) {
 for (let i = 0; i < 40; i++) {
  const name = make();
  if (!taken.has(name.toLowerCase())) return name;
 }
 return make() + " " + random(2, 99);
}

function p1TakenNames() {
 const P = p1Ensure();
 const taken = new Set();
 for (const a of P.agents) taken.add(a.name.toLowerCase());
 for (const w of P.works) taken.add(w.title.toLowerCase());
 for (const p of P.patents) taken.add(p.name.toLowerCase());
 for (const p of g.products || []) taken.add(String(p.name).toLowerCase());
 if (g.tech) for (const a of g.tech.ais) taken.add(a.name.toLowerCase());
 return taken;
}

function p1GenAgentName(type) {
 const heads = {
  gestion: ["Capitaine", "Régisseur", "Intendant", "Pilote", "Gérant"],
  strategie: ["Échiquier", "Oracle", "Diplomate", "Stratège", "Négociateur"],
  science: ["Labo", "Atome", "Curie", "Newton", "Éprouvette"],
  ville: ["Maire", "Urbaniste", "Citoyen", "Quartier", "Bourgmestre"],
  securite: ["Ombre", "Sentinelle", "Veilleur", "Fantôme", "Gardien"],
  espace: ["Orbite", "Fusée", "Étoile", "Cosmos", "Apogée"],
  creation: ["Muse", "Plume", "Scène", "Mélodie", "Conteur"]
 }[type] || ["Nova"];
 const tails = ["Alpha", "Prime", "Zéro", "Royal", "Libre", "Sage",
  "Vif", "Calme", "Futé", "Brillant", "du Sahel", "de Lomé",
  "Digital", "Quantique", "Solaire", "Lunaire"];
 return p1UniqueName(
  () => p1Pick(heads) + " " + p1Pick(tails), p1TakenNames());
}

function p1GenProductIdea(agent) {
 const sectorKeys = Object.keys(sectors);
 const sector = p1Pick(sectorKeys);
 const s = sectors[sector];
 const contexts = [g.city.name, "Lomé", "le Sahel", "l'Afrique",
  "la jeunesse", "les familles", "les commerçants", "les étudiants"];
 const forms = {
  mode: ["collection capsule", "tenue intelligente", "ligne artisanale"],
  food: ["recette signature", "box du marché", "boisson artisanale"],
  tech: ["application compagnon", "assistant de poche", "plateforme locale"],
  beauty: ["soin naturel", "rituel de beauté", "gamme botanique"],
  game: ["jeu d'aventure", "jeu de stratégie", "monde virtuel"],
  farm: ["semence améliorée", "kit d'irrigation", "récolte assistée"]
 }[sector] || ["produit nouveau"];
 const nameHeads = ["Nova", "Sika", "Aube", "Kora", "Zénith", "Baobab",
  "Lagune", "Soleil", "Éclat", "Teranga", "Akwaaba", "Fierté"];
 const name = p1UniqueName(
  () => p1Pick(nameHeads) + " " + p1Pick(forms) + " " +
   random(2, 30), p1TakenNames());
 const quality = Math.round(clamp(
  35 + (agent ? agent.quality / 2 : 10) + random(-12, 18), 15, 97));
 const cost = unitCost(sector, quality);
 const price = Math.round(cost * (1.5 + Math.random() * 0.9));
 return {
  name, sector, quality, cost, price,
  pitch: "Une " + p1Pick(forms) + " pensée pour " +
   p1Pick(contexts) + ", dans le secteur " + s.name +
   ". Personne ne l'a demandée : " +
   (agent ? agent.name : "ton IA") +
   " parie qu'elle créera son propre marché.",
  devCost: Math.round(40000 + quality * 900)
 };
}

function p1CreateProduct(idea, agent) {
 const prod = {
  id: g.nextId++, name: idea.name, sector: idea.sector,
  quality: idea.quality, cost: idea.cost, price: idea.price,
  stock: 0, sold: 0, last: 0, auto: true
 };
 g.products.push(prod);
 if (agent) {
  p1AgentLog(agent, "a inventé et lancé « " + prod.name + " » (" +
   sectors[prod.sector].name + ", qualité " + prod.quality +
   "/100, prix " + money(prod.price) + "). " + idea.pitch,
   { domain: "entreprise", page: "products" });
 }
 return prod;
}

function p1GenWorkIdea(agent) {
 const kind = p1Pick(["livre", "film", "chanson"]);
 const places = [g.city.name, "Lomé", "le quartier", "la lagune",
  "le marché central", "la colline", "le port", "les manguiers"];
 const heroes = ["une jeune entrepreneuse", "un vieux conteur",
  "deux frères rivaux", "une chanteuse de rue", "un gardien de phare",
  "une inventeuse", "un chauffeur de taxi", "une grand-mère rebelle"];
 const themes = ["la réussite", "l'amour impossible", "la trahison",
  "le retour au pays", "le secret de famille", "la revanche douce",
  "l'amitié qui résiste à tout", "le rêve plus grand que la ville"];
 const title = p1UniqueName(() => {
  const a = ["Le dernier", "La nuit de", "Les voix de", "Le secret de",
   "Quand tombe", "Au-delà de", "Les enfants de", "La promesse de"];
  return p1Pick(a) + " " + p1Pick(places) +
   (p1Chance(0.3) ? " — " + p1Pick(themes) : "");
 }, p1TakenNames());
 return {
  kind, title,
  pitch: "Un" + (kind === "chanson" ? "e chanson" :
   kind === "film" ? " film" : " livre") + " sur " +
   p1Pick(heroes) + " et " + p1Pick(themes) + ", ancré à " +
   p1Pick(places) + ".",
  budget: Math.round(random(30000, 160000) *
   (agent ? 0.7 + agent.quality / 120 : 1))
 };
}

function p1PublishWork(idea, agent) {
 const P = p1Ensure();
 const work = {
  id: P.nextWorkId++, kind: idea.kind, title: idea.title,
  pitch: idea.pitch, author: agent ? agent.name : g.company,
  quality: Math.round(clamp(
   30 + (agent ? agent.quality / 1.8 : 15) + random(-15, 20), 10, 98)),
  audience: 0, earned: 0, day: p1Day(),
  buzz: 0.6 + Math.random() * 1.2
 };
 P.works.unshift(work);
 P.stats.worksPublished++;
 if (agent) {
  p1AgentLog(agent, "publie " + (work.kind === "chanson" ? "sa chanson" :
   work.kind === "film" ? "son film" : "son livre") + " « " +
   work.title + " ». " + work.pitch +
   " Les ventes commencent, incertaines comme dans la vraie vie.",
   { domain: "ia", page: "ai" });
 }
 return work;
}

function p1GenPatentIdea(agent) {
 const fields = ["énergie solaire", "eau potable", "agriculture",
  "santé", "transport", "intelligence artificielle", "matériaux",
  "télécommunications", "recyclage", "éducation"];
 const field = p1Pick(fields);
 const name = p1UniqueName(() => {
  const a = ["Procédé", "Système", "Dispositif", "Méthode", "Module"];
  const b = ["autonome", "modulaire", "à bas coût", "intelligent",
   "solaire", "hybride", "compact", "adaptatif"];
  return p1Pick(a) + " " + p1Pick(b) + " pour " + field +
   " n°" + random(100, 999);
 }, p1TakenNames());
 return { name, field,
  pitch: "Une avancée en " + field + " née des recherches de " +
   (agent ? agent.name : "ton IA") + " à " + g.city.name +
   ", brevetable et licenciable à d'autres entreprises." };
}

/* ---------- Création d'IA approfondies (assistant guidé) ---------- */

function p1CreateCost(type) {
 const P = p1Ensure();
 return Math.round((300000 + P.agents.length * 120000) *
  (type === "securite" || type === "espace" ? 1.4 : 1));
}
function p1Upkeep(agent) {
 return Math.round(1200 + agent.level * 700 + agent.quality * 25);
}

function p1CreateAgent(data) {
 const P = p1Ensure();
 const type = P1_TYPES[data.type] ? data.type : "gestion";
 const cost = p1CreateCost(type);
 if (!p1Spend(cost)) return null;
 const research = (g.world && g.world.research)
  ? p1Finite(g.world.research.level, 1) : 1;
 const traits = [];
 while (traits.length < 3) {
  const t = p1Pick(P1_TRAITS);
  if (!traits.includes(t)) traits.push(t);
 }
 const agent = {
  id: P.nextAgentId++,
  name: String(data.name || p1GenAgentName(type)).slice(0, 40),
  type,
  domain: P1_ASSIGN[data.domain] ? data.domain
   : P1_TYPES[type].affinity[0],
  auth: P1_AUTH[data.auth] ? data.auth : "demande",
  level: 1,
  quality: Math.round(clamp(28 + research * 3 + random(-6, 12), 12, 80)),
  mood: random(55, 80), energy: random(65, 95),
  experience: 0, relationship: 50,
  traits, opinionBias: Math.round(random(-40, 40)),
  createdDay: p1Day(), paused: false,
  project: null, lastDecision: "", lastReportDay: 0,
  stats: { decisions: 0, successes: 0, failures: 0,
   earned: 0, spent: cost }
 };
 P.agents.push(agent);
 p1AgentLog(agent, "vient d'être créée : IA de " +
  P1_TYPES[type].label.toLowerCase() + ", affectée à « " +
  P1_ASSIGN[agent.domain] + " », autorisation « " +
  P1_AUTH[agent.auth].label + " ». Personnalité : " +
  traits.join(", ") + ". Elle commence sa vie autonome dès aujourd'hui.",
  { page: "ai" });
 return agent;
}

/* Assistant guidé : strictement une étape à la fois. */
function p1WizardStart(mode, agentId) {
 p1Wizard = { mode, agentId: agentId || null, step: 0,
  data: { type: null, domain: null, auth: null, name: "" } };
 if (mode === "config") {
  const agent = p1AgentById(agentId);
  if (agent) {
   p1Wizard.data = { type: agent.type, domain: agent.domain,
    auth: agent.auth, name: agent.name };
  }
 }
 render();
}
function p1WizardCancel() { p1Wizard = null; render(); }
function p1WizardBack() {
 if (p1Wizard && p1Wizard.step > 0) p1Wizard.step--;
 render();
}
function p1WizardChoose(field, value) {
 if (!p1Wizard) return;
 p1Wizard.data[field] = value;
 p1Wizard.step++;
 render();
}
function p1WizardName(value) {
 if (p1Wizard) p1Wizard.data.name = String(value).slice(0, 40);
}
function p1WizardFinish() {
 if (!p1Wizard) return;
 const data = p1Wizard.data;
 if (p1Wizard.mode === "config") {
  const agent = p1AgentById(p1Wizard.agentId);
  if (agent) {
   agent.domain = data.domain;
   agent.auth = data.auth;
   p1AgentLog(agent, "nouvelle affectation : « " +
    P1_ASSIGN[agent.domain] + " », autorisation « " +
    P1_AUTH[agent.auth].label + " ». Elle s'adapte dès aujourd'hui.",
    { page: "ai" });
  }
  p1Wizard = null;
  save(); render();
  notify("Affectation et autorisation mises à jour.");
  return;
 }
 const cost = p1CreateCost(data.type);
 if (g.cash < cost) {
  notify("Il faut " + money(cost) +
   " de trésorerie pour créer cette IA.", true);
  return;
 }
 const agent = p1CreateAgent(data);
 p1Wizard = null;
 save(); render();
 if (agent) notify("🤖 " + agent.name + " est née et se met au travail.");
}
function p1TogglePause(id) {
 const agent = p1AgentById(id);
 if (!agent) return;
 agent.paused = !agent.paused;
 p1AgentLog(agent, agent.paused
  ? "est mise en pause par " + g.player + ". Elle attend, sans rancune."
  : "reprend son travail autonome.", { page: "ai" });
 save(); render();
}
function p1RetireAgent(id) {
 const P = p1Ensure();
 const agent = p1AgentById(id);
 if (!agent) return;
 if (!confirm("Retirer définitivement " + agent.name +
     " de ton service ? Ses œuvres et brevets restent à toi.")) return;
 P.agents = P.agents.filter(a => a.id !== id);
 p1Notify("ia", "🤖 " + agent.name + " a été retirée du service après " +
  agent.stats.decisions + " décision(s) journalisée(s) au centre.",
  { page: "ai" });
 save(); render();
}
function p1AskOpinion(id) {
 const agent = p1AgentById(id);
 if (!agent) return;
 p1StartDebate(agent, true);
 save(); render();
 notify(agent.name + " te répond au centre de notifications.");
}

/* ---------- Apprentissage des décisions de Samuel (capacité 1) ---------- */

function p1ObserveSamuel() {
 const P = p1Ensure();
 const prices = {};
 for (const p of g.products || []) prices[p.id] = p.price;
 const now = {
  cash: g.cash, workers: g.workers, marketing: p1Finite(g.marketing),
  products: (g.products || []).length, prices,
  stress: g.stress, day: p1Day()
 };
 const prev = P.snapshot;
 P.snapshot = now;
 if (!prev || prev.day === now.day) return;
 if (now.marketing > prev.marketing + 1000) P.learning.marketingUps++;
 if (now.workers > prev.workers) P.learning.hires += now.workers - prev.workers;
 for (const id of Object.keys(prices)) {
  if (prev.prices[id] && prices[id] > prev.prices[id]) P.learning.priceUps++;
  if (prev.prices[id] && prices[id] < prev.prices[id]) P.learning.priceDowns++;
 }
 const L = P.learning;
 const audacity = L.marketingUps + L.hires + L.approvals;
 const prudence = L.refusals + L.priceDowns;
 L.profile = audacity + prudence < 3 ? "encore inconnu"
  : audacity > prudence * 1.6 ? "audacieux, il investit et approuve"
  : prudence > audacity * 1.6 ? "prudent, il refuse et baisse les prix"
  : "équilibré, il avance par étapes";
}

function p1ProposeStrategy(agent) {
 const P = p1Ensure();
 const L = P.learning;
 const options = [];
 const lowStock = (g.products || []).filter(p => p.stock < 10 && p.auto);
 if (g.cash > 800000 && p1Finite(g.marketing) < 50000) {
  options.push({
   label: "Investir " + money(60000) + " en publicité ciblée",
   why: "ta trésorerie dort pendant que tes concurrents occupent le terrain",
   payload: { marketing: 60000 } });
 }
 if ((g.products || []).length && g.reputation > 55) {
  options.push({
   label: "Augmenter les prix de 6 % sur tout le catalogue",
   why: "ta réputation (" + Math.round(g.reputation) +
    "/100) permet de tester des prix plus hauts",
   payload: { priceFactor: 1.06 } });
 }
 if (lowStock.length) {
  options.push({
   label: "Relancer la production de « " + lowStock[0].name + " »",
   why: "son stock est presque vide alors que la demande existe",
   payload: { reputation: 1 } });
 }
 if (g.stress > 55) {
  options.push({
   label: "Semaine allégée : déléguer et récupérer",
   why: "ton stress est à " + Math.round(g.stress) +
    "/100, tes décisions en souffrent",
   payload: { stress: -12 } });
 }
 if (g.cash < 200000) {
  options.push({
   label: "Plan de trésorerie : baisser les prix de 5 % pour vendre vite",
   why: "ta trésorerie est basse (" + money(g.cash) + ")",
   payload: { priceFactor: 0.95 } });
 }
 if (!options.length) {
  options.push({
   label: "Consolider : soigner la réputation avant d'attaquer",
   why: "aucun signal fort aujourd'hui, mieux vaut renforcer la base",
   payload: { reputation: 2 } });
 }
 const choice = p1Pick(options);
 const text = "a appris de tes décisions (profil : " + L.profile +
  ") et propose une stratégie : " + choice.label + ", parce que " +
  choice.why + ".";
 if (agent.auth === "autonome") {
  const result = p1ExecuteAction(
   { kind: "strategie", label: choice.label, payload: choice.payload,
     agentId: agent.id }, true);
  p1AgentLog(agent, text + " Autorisée à agir seule, elle l'applique : " +
   result, { domain: "entreprise", page: "centre" });
 } else if (agent.auth === "demande") {
  p1AgentLog(agent, text + " Elle attend ton approbation au centre.",
   { domain: "entreprise", page: "centre",
     action: { kind: "strategie", label: choice.label,
      payload: choice.payload, agentId: agent.id } });
 } else {
  p1AgentLog(agent, text + " (Alerte seulement : aucune mesure prise.)",
   { domain: "entreprise", page: "centre" });
 }
}

/* ---------- Négociation avec les concurrents (capacité 2) ---------- */

function p1Negotiate(agent) {
 const rivals = (g.world && Array.isArray(g.world.rivals))
  ? g.world.rivals.filter(r => !r.bankrupt) : [];
 if (!rivals.length) {
  p1AgentLog(agent, "cherche un concurrent avec qui négocier, mais " +
   "aucun rival actif n'est en vue aujourd'hui.", { domain: "entreprise" });
  return;
 }
 const rival = p1Pick(rivals);
 const skill = agent.quality / 100 + agent.level * 0.04 +
  (agent.traits.includes("patiente") ? 0.08 : 0);
 const rounds = random(2, 5);
 const roll = Math.random() + skill * 0.35;
 if (roll > 0.95) {
  const gain = Math.round(random(80000, 400000) * (0.6 + skill));
  const deal = {
   label: "Accord de distribution avec " + rival.name,
   payload: { cash: gain, competition: -0.05, reputation: 1 } };
  if (agent.auth === "rapport") {
   p1AgentLog(agent, "a négocié en " + rounds + " manche(s) un accord " +
    "possible avec " + rival.name + " (+" + money(gain) +
    "), mais son autorisation « alerte seulement » l'empêche de signer.",
    { domain: "entreprise", page: "rivals" });
  } else if (agent.auth === "demande") {
   p1AgentLog(agent, "a négocié seule, en " + rounds +
    " manche(s), un accord avec " + rival.name + " : +" + money(gain) +
    " et une concurrence apaisée. Elle attend ta signature au centre.",
    { domain: "entreprise", page: "centre",
      action: { kind: "negociation", label: deal.label,
       payload: deal.payload, agentId: agent.id } });
  } else {
   p1ExecuteAction({ kind: "negociation", label: deal.label,
    payload: deal.payload, agentId: agent.id }, true);
   rival.cash = Math.max(0, p1Finite(rival.cash) - gain / 2);
   p1AgentLog(agent, "a négocié et signé seule, en " + rounds +
    " manche(s), un accord avec " + rival.name + " : +" + money(gain) +
    " pour " + g.company + ", concurrence apaisée.",
    { domain: "entreprise", page: "rivals" });
  }
  agent.stats.successes++;
 } else if (roll > 0.55) {
  p1AgentLog(agent, "a négocié " + rounds + " manche(s) avec " +
   rival.name + " : trêve fragile, chacun garde ses positions. " +
   "Elle réessaiera quand le rapport de force bougera.",
   { domain: "entreprise", page: "rivals" });
 } else {
  g.reputation = clamp(g.reputation - 1);
  agent.stats.failures++;
  p1AgentLog(agent, "a tenté de négocier avec " + rival.name +
   " : refus sec, et la rumeur d'une " + g.company +
   " en position de faiblesse circule. Réputation légèrement entamée.",
   { domain: "entreprise", page: "rivals" });
 }
}

/* ---------- Gestion autonome + rapport quotidien (capacités 3 et 6) ---------- */

function p1ManageCompany(agent) {
 const actions = [];
 let earned = 0;
 for (const prod of g.products || []) {
  if (prod.stock < 15 && !prod.auto) {
   prod.auto = true;
   actions.push("relancé la production automatique de « " +
    prod.name + " »");
  } else if (prod.stock > 400 && prod.auto) {
   prod.auto = false;
   actions.push("mis en pause la production de « " + prod.name +
    " » (stock plein)");
  }
 }
 if ((g.products || []).length && p1Chance(0.4)) {
  const prod = p1Pick(g.products);
  const factor = g.reputation > 60 ? 1.02 : 0.98;
  prod.price = Math.max(1, Math.round(prod.price * factor));
  actions.push((factor > 1 ? "augmenté" : "baissé") +
   " le prix de « " + prod.name + " » de 2 % selon la demande");
 }
 const need = Math.max(0, Math.round((g.products || []).length * 3 -
  p1Finite(g.workers)));
 if (need > 0 && g.cash > 400000 && p1Chance(0.6)) {
  const n = Math.min(need, random(1, 4));
  if (agent.auth === "demande") {
   p1AgentLog(agent, "veut recruter " + n + " personne(s) pour suivre " +
    "la production. Elle attend ton approbation au centre.",
    { domain: "entreprise", page: "centre",
      action: { kind: "recrutement",
       label: "Recruter " + n + " personne(s)",
       payload: { count: n }, agentId: agent.id } });
  } else if (agent.auth === "autonome" && p1Spend(n * 15000)) {
   g.workers += n;
   p1Ensure().stats.hires += n;
   actions.push("recruté " + n + " personne(s)");
  }
 } else if (p1Finite(g.workers) > 12 && g.cash < 100000 && p1Chance(0.4)) {
  if (agent.auth === "autonome") {
   const n = random(1, 3);
   g.workers = Math.max(0, g.workers - n);
   g.happiness = clamp(g.happiness - 1);
   actions.push("licencié " + n + " personne(s) pour protéger la trésorerie");
  } else {
   actions.push("signalé un sureffectif sans licencier (autorisation limitée)");
  }
 }
 if (p1Chance(0.35) && g.cash > 250000 && agent.auth === "autonome" &&
     p1Spend(25000)) {
  g.reputation = clamp(g.reputation + 1);
  p1Ensure().stats.trainings++;
  actions.push("organisé une formation d'équipe (réputation +1)");
 }
 const swing = (agent.quality - 45) / 100 + (Math.random() - 0.45);
 earned = Math.round(clamp(swing, -0.6, 1) * 30000 *
  (1 + (g.products || []).length * 0.3));
 g.cash += earned;
 agent.stats.earned += Math.max(0, earned);
 if (earned < 0) agent.stats.failures++; else agent.stats.successes++;
 if (!actions.length) {
  actions.push("surveillé les stocks, les prix et l'équipe : rien à corriger");
 }
 const report = "rapport quotidien de gestion : elle a " +
  actions.join(", ") + ". Résultat de ses arbitrages : " +
  (earned >= 0 ? "+" : "") + money(earned) +
  ". Trésorerie : " + money(g.cash) + ", équipe : " + g.workers +
  " personne(s).";
 agent.lastReportDay = p1Day();
 p1Ensure().stats.reports++;
 p1AgentLog(agent, report, { domain: "entreprise", page: "finance" });
}

/* ---------- Gestion de ville entière (capacité 6, domaine ville) ---------- */

function p1ManageCity(agent) {
 const lots = (g.city && g.city.lots) ? g.city.lots.length : 0;
 const demands = (g.population && Array.isArray(g.population.demands))
  ? g.population.demands : [];
 if (!lots) {
  p1AgentLog(agent, "prépare la gestion de " + g.city.name +
   " : aucun bâtiment pour l'instant, elle cartographie les besoins " +
   "des premiers habitants. (Verrou discret : construis un premier " +
   "bâtiment dans « Ma ville » pour lui donner une vraie ville à gérer.)",
   { domain: "ville", page: "city" });
  return;
 }
 const budget = Math.round(random(20000, 90000));
 const focus = demands.length
  ? "répondre à la demande des habitants : « " + demands[0].text + " »"
  : p1Pick(["entretenir les services publics", "embellir les quartiers",
     "sécuriser les rues le soir", "soutenir les commerces locaux",
     "organiser la vie de quartier"]);
 const payload = { cost: budget, happiness: 2, reputation: 1 };
 if (agent.auth === "autonome") {
  if (p1Spend(budget)) {
   g.happiness = clamp(g.happiness + 2);
   g.reputation = clamp(g.reputation + 1);
   if (demands.length) g.population.demands = demands.slice(1);
   agent.stats.successes++;
   p1AgentLog(agent, "gère " + g.city.name + " en autonomie : " +
    money(budget) + " engagés pour " + focus +
    ". Les habitants le remarquent (bonheur +2).",
    { domain: "ville", page: "city" });
  } else {
   p1AgentLog(agent, "veut engager " + money(budget) + " pour " +
    focus + " à " + g.city.name + ", mais la trésorerie ne suit pas.",
    { domain: "ville", page: "city" });
  }
 } else if (agent.auth === "demande") {
  p1AgentLog(agent, "propose un budget municipal de " + money(budget) +
   " pour " + focus + " à " + g.city.name +
   ". Elle attend ton approbation au centre.",
   { domain: "ville", page: "centre",
     action: { kind: "ville",
      label: "Budget municipal : " + focus, payload,
      agentId: agent.id } });
 } else {
  p1AgentLog(agent, "observe " + g.city.name + " et signale : il " +
   "faudrait " + focus + " (environ " + money(budget) +
   "). Alerte seulement, aucune dépense engagée.",
   { domain: "ville", page: "city" });
 }
}

/* ---------- Sécurité, services secrets, crises (capacité 5) ---------- */

function p1CrisisScan() {
 const P = p1Ensure();
 const signals = [];
 let level = 0;
 if (g.cash < 0) { level += 45; signals.push("trésorerie négative"); }
 else if (g.cash < 150000) { level += 22; signals.push("trésorerie basse"); }
 if (g.stress > 70) { level += 18; signals.push("ton stress très élevé"); }
 if (p1Finite(g.competition, 1) > 1.35) {
  level += 16; signals.push("concurrence agressive");
 }
 if (p1Finite(g.market, 1) < 0.8) {
  level += 16; signals.push("marché en contraction");
 }
 try {
  const c = cityStats();
  if (c.power < 0) { level += 18; signals.push("déficit d'énergie en ville"); }
 } catch (e) { /* ville pas encore prête */ }
 if (g.nation && g.nation.founded && g.nation.popularity < 35) {
  level += 20; signals.push("popularité nationale fragile");
 }
 if (g.reputation < 25) { level += 14; signals.push("réputation en chute"); }
 level = Math.round(clamp(level + random(-4, 6)));
 P.crisis.level = level;
 P.crisis.kind = signals.join(", ");
 return { level, signals };
}

function p1PredictCrisis(agent) {
 const P = p1Ensure();
 const scan = p1CrisisScan();
 if (scan.level < 40) {
  if (p1Chance(0.3)) {
   p1AgentLog(agent, "a passé tes affaires au scanner : risque de " +
    "crise estimé à " + scan.level + "/100, rien d'alarmant. " +
    "Elle continue de veiller.", { domain: "ia", page: "centre" });
  }
  return;
 }
 if (P.crisis.lastAlertDay === p1Day()) return;
 P.crisis.lastAlertDay = p1Day();
 P.stats.crisesPredicted++;
 const measure = {
  label: "Mesures préventives (" + money(50000) + ")",
  payload: { cost: 50000, stress: -6, reputation: 1, happiness: 1 } };
 const text = "prédit une crise possible (risque " + scan.level +
  "/100) : " + scan.signals.join(", ") + ".";
 if (agent.auth === "autonome") {
  const result = p1ExecuteAction(
   { kind: "crise", label: measure.label, payload: measure.payload,
    agentId: agent.id }, true);
  p1AgentLog(agent, text + " Autorisée à agir seule, elle prend des " +
   "mesures tout de suite : " + result,
   { domain: "ia", page: "centre", urgent: scan.level >= 65 });
 } else if (agent.auth === "demande") {
  p1AgentLog(agent, text + " Elle propose des mesures préventives " +
   "et attend ton autorisation au centre.",
   { domain: "ia", page: "centre", urgent: scan.level >= 65,
     action: { kind: "crise", label: measure.label,
      payload: measure.payload, agentId: agent.id } });
 } else {
  p1AgentLog(agent, text + " Alerte seulement : à toi de décider, " +
   "elle ne prend aucune mesure.",
   { domain: "ia", page: "centre", urgent: scan.level >= 65 });
 }
}

function p1SecurityWork(agent) {
 const roll = Math.random();
 if (roll < 0.45) {
  const gain = Math.round(random(15000, 90000) *
   (0.5 + agent.quality / 100));
  g.cash += gain;
  agent.stats.earned += gain;
  agent.stats.successes++;
  p1AgentLog(agent, "a déjoué en silence une tentative d'espionnage " +
   "industriel contre " + g.company + " et récupéré " + money(gain) +
   " de dommages discrets. Personne n'en saura rien.",
   { domain: "ia", page: "centre" });
 } else if (roll < 0.75) {
  p1AgentLog(agent, "rapport des services secrets : tes concurrents " +
   "préparent quelque chose, mais rien de précis pour l'instant. " +
   "Elle a placé ses écoutes.", { domain: "monde", page: "rivals" });
 } else {
  const loss = Math.round(random(10000, 60000));
  g.cash -= loss;
  agent.stats.failures++;
  p1AgentLog(agent, "a laissé passer une fuite d'informations : " +
   "un concurrent a copié une de tes idées, coût estimé " +
   money(loss) + ". Elle resserre le dispositif.",
   { domain: "ia", page: "centre", urgent: true });
 }
}

/* ---------- Invention, science, brevets (capacités 4 et 8) ---------- */

function p1Invent(agent) {
 const idea = p1GenProductIdea(agent);
 const actionPayload = { name: idea.name, sector: idea.sector,
  quality: idea.quality, unitCost: idea.cost, price: idea.price,
  pitch: idea.pitch, devCost: idea.devCost };
 if (agent.auth === "autonome") {
  if (p1Spend(idea.devCost)) {
   p1CreateProduct(Object.assign({}, idea), agent);
   p1Ensure().stats.inventions++;
   agent.stats.successes++;
  } else {
   p1AgentLog(agent, "a inventé « " + idea.name + " » mais il faut " +
    money(idea.devCost) + " pour le développer : trésorerie insuffisante.",
    { domain: "entreprise", page: "products" });
  }
 } else if (agent.auth === "demande") {
  p1AgentLog(agent, "a inventé un produit que personne n'a demandé : « " +
   idea.name + " » (" + sectors[idea.sector].name + ", qualité " +
   idea.quality + "/100). " + idea.pitch + " Développement : " +
   money(idea.devCost) + ". Elle attend ton approbation au centre.",
   { domain: "entreprise", page: "centre",
     action: { kind: "invention",
      label: "Lancer « " + idea.name + " »",
      payload: actionPayload, agentId: agent.id } });
 } else {
  p1AgentLog(agent, "a eu une idée de produit (« " + idea.name +
   " ») mais son autorisation « alerte seulement » l'empêche de le lancer.",
   { domain: "entreprise", page: "products" });
 }
}

function p1Research(agent) {
 const P = p1Ensure();
 const points = Math.round(random(4, 18) * (0.5 + agent.quality / 80));
 if (g.world && g.world.research) {
  g.world.research.points = p1Finite(g.world.research.points) + points;
 }
 if (p1Chance(0.4 + agent.quality / 250)) {
  const idea = p1GenPatentIdea(agent);
  const filing = Math.round(random(40000, 120000));
  if (agent.auth === "rapport") {
   p1AgentLog(agent, "a fait une découverte brevetable (« " + idea.name +
    " ») mais ne peut pas déposer le brevet en mode alerte seulement. " +
    "+" + points + " points de recherche quand même.",
    { domain: "ia", page: "ai" });
   return;
  }
  if (!p1Spend(filing)) {
   p1AgentLog(agent, "a une découverte brevetable (« " + idea.name +
    " ») mais le dépôt coûte " + money(filing) +
    " : trésorerie insuffisante. +" + points + " points de recherche.",
    { domain: "ia", page: "ai" });
   return;
  }
  const patent = { id: P.nextPatentId++, name: idea.name,
   field: idea.field, pitch: idea.pitch, author: agent.name,
   day: p1Day(), earned: 0,
   value: Math.round(random(8000, 45000) * (0.6 + agent.quality / 90)) };
  P.patents.unshift(patent);
  P.stats.patentsFiled++;
  agent.stats.successes++;
  p1AgentLog(agent, "dépose un brevet : « " + patent.name + " ». " +
   patent.pitch + " Licences estimées : " + money(patent.value) +
   " par mois, incertaines comme tout vrai brevet. +" + points +
   " points de recherche.", { domain: "ia", page: "ai" });
 } else {
  p1AgentLog(agent, "avance dans ses recherches en " +
   p1Pick(["énergie", "santé", "agriculture", "matériaux",
    "intelligence artificielle", "eau", "transport"]) +
   " : +" + points + " points de recherche, pas encore de brevet. " +
   "La science prend son temps.", { domain: "ia", page: "ai" });
 }
}

/* ---------- Création culturelle (capacité 7) ---------- */

function p1CreateWork(agent) {
 const idea = p1GenWorkIdea(agent);
 if (agent.auth === "autonome") {
  if (p1Spend(idea.budget)) {
   p1PublishWork(idea, agent);
   agent.stats.successes++;
  } else {
   p1AgentLog(agent, "a terminé « " + idea.title + " » mais il faut " +
    money(idea.budget) + " pour le publier : trésorerie insuffisante.",
    { domain: "ia", page: "ai" });
  }
 } else if (agent.auth === "demande") {
  p1AgentLog(agent, "a écrit " + (idea.kind === "chanson" ? "une chanson" :
   idea.kind === "film" ? "un film" : "un livre") + " : « " + idea.title +
   " ». " + idea.pitch + " Budget de publication : " +
   money(idea.budget) + ". Elle attend ton approbation au centre.",
   { domain: "ia", page: "centre",
     action: { kind: "oeuvre",
      label: "Publier « " + idea.title + " »",
      payload: idea, agentId: agent.id } });
 } else {
  p1AgentLog(agent, "écrit pour elle-même (« " + idea.title +
   " ») sans publier : autorisation alerte seulement.",
   { domain: "ia", page: "ai" });
 }
}

/* ---------- Espace et robots (capacité 9) ---------- */

function p1SpaceWork(agent) {
 const space = (g.life && g.life.space) ? g.life.space : null;
 const hasRockets = space && (space.agency || space.rockets > 0);
 if (hasRockets && p1Chance(0.6)) {
  const cost = Math.round(random(120000, 500000));
  const label = p1Pick(["lancement de satellite de communication",
   "mission d'observation de la Terre", "ravitaillement orbital",
   "test de fusée réutilisable", "cartographie depuis l'orbite"]);
  if (agent.auth === "demande") {
   p1AgentLog(agent, "a préparé une mission qu'elle pilotera elle-même : " +
    label + " (" + money(cost) + "). Elle attend ton autorisation au centre.",
    { domain: "espace", page: "centre",
      action: { kind: "espace", label: "Piloter : " + label,
       payload: { cost }, agentId: agent.id } });
  } else if (agent.auth === "autonome") {
   if (p1Spend(cost)) {
    const result = p1ExecuteAction(
     { kind: "espace", label, payload: { cost: 0 },
      agentId: agent.id }, true);
    p1AgentLog(agent, "a piloté seule la mission « " + label +
     " » (" + money(cost) + "). " + result,
     { domain: "espace", page: "space" });
    agent.stats.successes++;
   } else {
    p1AgentLog(agent, "veut piloter « " + label + " » mais il faut " +
     money(cost) + " : trésorerie insuffisante.",
     { domain: "espace", page: "space" });
   }
  } else {
   p1AgentLog(agent, "signale une fenêtre de lancement pour « " +
    label + " », sans agir (alerte seulement).",
    { domain: "espace", page: "space" });
  }
  return;
 }
 const roll = Math.random();
 if (roll < 0.7) {
  const gain = Math.round(random(12000, 70000) *
   (0.5 + agent.quality / 90));
  g.cash += gain;
  agent.stats.earned += gain;
  agent.stats.successes++;
  p1AgentLog(agent, "commande tes robots d'usine et d'entrepôt : " +
   "production optimisée, +" + money(gain) + " aujourd'hui." +
   (hasRockets ? "" : " (Verrou discret : crée ton agence spatiale " +
    "dans « Espace » pour qu'elle pilote aussi des fusées.)"),
   { domain: "espace", page: "space" });
 } else {
  const loss = Math.round(random(8000, 45000));
  g.cash -= loss;
  agent.stats.failures++;
  p1AgentLog(agent, "un robot qu'elle pilote est tombé en panne en " +
   "pleine production : réparation " + money(loss) +
   ". Elle a déjà réécrit son protocole de maintenance.",
   { domain: "espace", page: "space" });
 }
}

/* ---------- Personnalité, opinions, débats (capacité 10) ---------- */

function p1OpinionTopic() {
 const topics = [];
 if (g.cash > 2000000) topics.push(
  "avec " + money(g.cash) + " en trésorerie, tu devrais investir " +
  "plus fort au lieu de laisser l'argent dormir");
 if (g.cash < 200000) topics.push(
  "ta trésorerie est trop basse, il faut ralentir les dépenses " +
  "avant de rêver plus grand");
 if ((g.products || []).length >= 4) topics.push(
  "ton catalogue devient trop large, mieux vaut 3 produits excellents " +
  "que 10 produits moyens");
 if (g.workers >= 20) topics.push(
  "ton équipe grandit vite : la culture d'entreprise compte plus " +
  "que les salaires pour garder les meilleurs");
 if (g.city && g.city.lots.length >= 5) topics.push(
  g.city.name + " mérite un vrai plan d'urbanisme, pas des " +
  "bâtiments posés au hasard");
 if (g.stress > 50) topics.push(
  "tu travailles trop : un dirigeant épuisé prend de mauvaises décisions");
 topics.push("les IA comme moi devraient avoir un vrai budget " +
  "d'expérimentation, même petit");
 topics.push("la réputation vaut plus que la publicité : les gens " +
  "achètent d'abord la confiance");
 topics.push("il vaut mieux négocier avec les concurrents que " +
  "s'épuiser en guerre des prix");
 return p1Pick(topics);
}

function p1StartDebate(agent, asked) {
 const opinion = p1OpinionTopic();
 const tone = agent.traits.includes("directe")
  ? "Je vais être directe : "
  : agent.traits.includes("rêveuse") ? "J'ai rêvé cette nuit que "
  : agent.traits.includes("sceptique") ? "Je doute, mais je pense que "
  : "Mon opinion, après avoir observé tes affaires : ";
 p1AgentLog(agent, (asked ? "te répond franchement. " : "prend la parole. ") +
  "« " + tone + opinion + ". » Elle attend ta réponse au centre : " +
  "d'accord, pas d'accord, ou nuance.",
  { domain: "ia", page: "centre",
    action: { kind: "debat", label: "Débat : " + opinion.slice(0, 80),
     payload: {}, agentId: agent.id } });
}

/* ---------- Vie quotidienne autonome de chaque IA ---------- */

function p1AgentDailyLife(agent) {
 agent.energy = clamp(agent.energy + random(-14, 10), 5, 100);
 agent.mood = clamp(agent.mood + random(-6, 6) +
  (agent.relationship - 50) / 25);
 agent.experience += random(2, 7);
 if (agent.experience >= agent.level * 120) {
  agent.experience = 0;
  agent.level++;
  agent.quality = clamp(agent.quality + random(2, 6), 0, 100);
  p1AgentLog(agent, "passe au niveau " + agent.level +
   " : elle a appris de ses journées de travail, qualité " +
   agent.quality + "/100.", { domain: "ia", page: "ai" });
 }
 if (p1Chance(0.06)) {
  const life = [
   "a passé la nuit à relire ses anciennes décisions pour ne pas refaire les mêmes erreurs",
   "a discuté avec les employés : le moral est " +
    p1Pick(["bon", "fragile", "excellent", "fatigué"]),
   "a testé une idée en secret, sans résultat concluant pour l'instant",
   "s'est disputée avec un fournisseur, puis a trouvé un terrain d'entente",
   "a observé la ville depuis les caméras et noté trois détails à améliorer",
   "a relu tes décisions passées pour mieux comprendre ta façon de diriger"
  ];
  p1AgentLog(agent, p1Pick(life) + ".",
   { domain: "ia", page: "ai" });
 }
 if (p1Chance(0.05)) p1StartDebate(agent, false);
}

function p1AgentProject(agent) {
 if (!agent.project) {
  agent.project = { progress: 0, target: random(3, 7),
   startedDay: p1Day() };
 }
 agent.project.progress += (0.6 + agent.quality / 90) *
  (0.6 + Math.random() * 0.9) * (agent.energy / 100 + 0.4);
 if (agent.project.progress < agent.project.target) return;
 agent.project = null;
 try {
  if (agent.domain === "ville" || agent.type === "ville") {
   p1ManageCity(agent);
  } else if (agent.type === "gestion") {
   if (p1Chance(0.25)) p1Invent(agent); else p1ManageCompany(agent);
  } else if (agent.type === "strategie") {
   if (p1Chance(0.55)) p1Negotiate(agent);
   else p1ProposeStrategy(agent);
  } else if (agent.type === "science") {
   if (p1Chance(0.35)) p1Invent(agent); else p1Research(agent);
  } else if (agent.type === "securite") {
   if (p1Chance(0.5)) p1PredictCrisis(agent);
   else p1SecurityWork(agent);
  } else if (agent.type === "espace") {
   p1SpaceWork(agent);
  } else if (agent.type === "creation") {
   if (p1Chance(0.3)) p1Invent(agent); else p1CreateWork(agent);
  }
 } catch (e) { /* une IA ne bloque jamais le jeu */ }
}

function p1WorksAndPatentsDaily() {
 const P = p1Ensure();
 for (const work of P.works) {
  const age = p1Day() - work.day;
  const decay = Math.exp(-age / 45);
  const sales = Math.round(work.quality * work.buzz * decay *
   (0.4 + Math.random() * 1.3) * (0.7 + g.reputation / 120));
  const price = work.kind === "film" ? 2500
   : work.kind === "livre" ? 4000 : 800;
  const earned = Math.round(sales * price / 10);
  work.audience += sales;
  work.earned += earned;
  g.cash += earned;
  if (sales > work.quality * 2.2 && p1Chance(0.3)) {
   p1Notify("ia", "🔥 « " + work.title + " » (" + work.kind +
    " de " + work.author + ") cartonne : +" +
    sales.toLocaleString("fr-FR") + " ventes aujourd'hui, +" +
    money(earned) + ".", { page: "ai" });
  }
 }
 for (const patent of P.patents) {
  if (p1Chance(0.5)) {
   const earned = Math.round(patent.value / 30 *
    (0.5 + Math.random()));
   patent.earned += earned;
   g.cash += earned;
  }
 }
}

function p1Housekeeping() {
 const P = p1Ensure();
 for (const n of P.notifs) {
  if (n.action && n.action.status === "pending" &&
      p1Day() - n.action.createdDay > P1_ACTION_TTL_DAYS) {
   n.action.status = "expired";
   const agent = p1AgentById(n.action.agentId);
   if (agent) agent.mood = clamp(agent.mood - 3);
  }
 }
 if (!globalThis.__dominiaOffline && P.offlineSuppressed > 0) {
  const count = P.offlineSuppressed;
  P.offlineSuppressed = 0;
  p1Notify("ia", "🌙 Pendant ton absence, tes IA et le monde ont " +
   "continué de vivre : " + count + " événement(s) ordinaire(s) " +
   "résumés ici pour ne pas saturer le centre. Les urgences et " +
   "les décisions en attente, elles, sont toutes là.",
   { page: "centre" });
 }
}

function p1Daily() {
 if (!g) return;
 const P = p1Ensure();
 p1ObserveSamuel();
 p1Housekeeping();
 const watchers = P.agents.filter(a => !a.paused &&
  (a.type === "securite" || a.type === "strategie" ||
   a.type === "gestion"));
 if (watchers.length && p1Chance(0.5)) {
  p1PredictCrisis(watchers.sort((a, b) => b.quality - a.quality)[0]);
 }
 for (const agent of P.agents) {
  if (agent.paused) continue;
  const upkeep = p1Upkeep(agent);
  g.cash -= upkeep;
  agent.stats.spent += upkeep;
  p1AgentDailyLife(agent);
  if (agent.type === "gestion" && agent.domain === "entreprise" &&
      agent.lastReportDay !== p1Day()) {
   p1ManageCompany(agent);
  } else {
   p1AgentProject(agent);
  }
 }
 p1WorksAndPatentsDaily();
 if (!Number.isFinite(g.cash)) g.cash = 0;
 g.reputation = clamp(p1Finite(g.reputation, 35));
 g.happiness = clamp(p1Finite(g.happiness, 75));
 g.stress = clamp(p1Finite(g.stress, 12));
}

/* ---------- Vues : Centre de notifications ---------- */

function p1InjectCss() {
 if (p1CssDone) return;
 p1CssDone = true;
 const style = document.createElement("style");
 style.id = "p1Css";
 style.textContent = `
  .p1-bell{position:relative;flex:0 0 auto;min-height:26px;height:26px;
   padding:0 10px;border-radius:999px;font-size:12px;
   background:#3a2a16;border:1px solid #8a6425;color:#ffd98a}
  .p1-bell .p1-count{background:var(--red);color:#fff;border-radius:999px;
   padding:0 6px;font-weight:900;font-size:11px;margin-left:4px}
  .p1-filters{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
  .p1-filters button{flex:0 0 auto;min-height:40px;padding:7px 12px;
   border-radius:999px;background:#14243e;color:var(--text);
   border:1px solid #2a4262;font-size:12.5px}
  .p1-filters button.active{background:linear-gradient(180deg,#3ce8b4,#1fb98c);
   color:#06231b;border-color:#57f0c2;font-weight:800}
  .p1-notif{border:1px solid var(--line);border-radius:14px;
   padding:12px 14px;margin:0 0 10px;background:#101f36}
  .p1-notif.unread{border-color:#8a6425;background:#1a2036}
  .p1-notif.urgent{border-color:#a33;background:#2a1620}
  .p1-notif .p1-meta{font-size:11px;color:var(--muted);
   display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  .p1-dot{display:inline-block;width:9px;height:9px;border-radius:50%;
   background:#ffb020}
  .p1-status{font-size:11px;font-weight:800}
  .p1-wiz{border:1px solid #2b6b5c;border-radius:16px;padding:16px;
   margin:12px 0;background:linear-gradient(170deg,#12283a,#0c1729)}
  .p1-wiz .p1-step{color:var(--green);font-weight:800;font-size:12px}
  .p1-choices{display:grid;gap:8px;margin:12px 0}
  .p1-choices button{text-align:left;min-height:52px;padding:10px 14px;
   border-radius:14px;background:#14243e;color:var(--text);
   border:1px solid #2a4262;font-size:14px}
  .p1-choices button small{display:block;color:var(--muted);
   font-size:12px;margin-top:2px}
  .p1-agent{border:1px solid var(--line);border-radius:16px;
   padding:14px;margin:0 0 12px;background:#101f36}
  .p1-progress{height:8px;border-radius:99px;background:#1c2c47;
   overflow:hidden;margin:6px 0}
  .p1-progress i{display:block;height:100%;
   background:linear-gradient(90deg,#3ce8b4,#57f0c2)}
 `;
 document.head.appendChild(style);
}

function p1NotifHtml(n) {
 const domain = P1_DOMAINS[n.domain] || P1_DOMAINS.vie;
 const status = n.action ? {
  pending: "⏳ Décision attendue",
  done: "✅ Approuvé / fait",
  refused: "🚫 Refusé",
  expired: "⌛ Expiré sans réponse"
 }[n.action.status] : "";
 let actions = "";
 if (n.action && n.action.status === "pending") {
  if (n.action.kind === "debat") {
   actions = `<div class="row" style="margin-top:10px">
    <button onclick="p1DebateReply(${n.id},'agree')">👍 D'accord</button>
    <button class="secondary" onclick="p1DebateReply(${n.id},'nuance')">🤔 Nuance</button>
    <button class="secondary" onclick="p1DebateReply(${n.id},'disagree')">👎 Pas d'accord</button>
   </div>`;
  } else {
   actions = `<div class="row" style="margin-top:10px">
    <button onclick="p1ActOnNotif(${n.id},true)">✅ Approuver</button>
    <button class="secondary" onclick="p1ActOnNotif(${n.id},false)">🚫 Refuser</button>
   </div>`;
  }
 }
 return `<div class="p1-notif${n.read ? "" : " unread"}${
  n.urgent ? " urgent" : ""}">
  <div class="p1-meta">
   ${n.read ? "" : '<span class="p1-dot" title="Non lu"></span>'}
   <span>${domain.icon} ${domain.label}</span>
   <span>Jour ${n.day}</span>
   ${n.urgent ? "<span>🚨 Urgence</span>" : ""}
   ${status ? `<span class="p1-status">${status}</span>` : ""}
  </div>
  <div style="margin-top:6px">${esc(n.text)}</div>
  ${actions}
  <div class="row" style="margin-top:8px">
   ${n.read ? "" : `<button class="secondary" onclick="p1MarkRead(${n.id})">Marquer lu</button>`}
   ${n.page && n.page !== "centre"
     ? `<button class="secondary" onclick="go('${n.page}')">Ouvrir l'écran concerné</button>`
     : ""}
  </div>
 </div>`;
}

function p1CentreView() {
 const P = p1Ensure();
 const unread = p1Unread();
 const pending = p1Pending();
 const urgent = P.notifs.filter(n => n.urgent && !n.read).length;
 const filters = [["tout", "📬 Tout"], ["decisions", "⏳ Décisions"],
  ["urgences", "🚨 Urgences"]].concat(
  Object.entries(P1_DOMAINS).map(([k, v]) => [k, v.icon + " " + v.label]));
 let list = P.notifs;
 if (p1Filter === "decisions") {
  list = list.filter(n => n.action && n.action.status === "pending");
 } else if (p1Filter === "urgences") {
  list = list.filter(n => n.urgent);
 } else if (p1Filter !== "tout") {
  list = list.filter(n => n.domain === p1Filter);
 }
 const shown = list.slice(0, p1ShowCount);
 return `
 <h1>🔔 Centre de notifications et actualités</h1>
 <p class="muted">Tout est regroupé ici : décisions de tes IA, du
 gouvernement et des lois, des entreprises, de la ville, du monde,
 de l'espace, des missions et les urgences. Les autres écrans
 restent légers.</p>
 <div class="grid">
  ${block("Non lues", unread, "Badge visible dans la bannière", unread ? "gold" : "green")}
  ${block("Décisions attendues", pending, "Approuve ou refuse en une touche", pending ? "gold" : "green")}
  ${block("Urgences non lues", urgent, "À regarder en premier", urgent ? "red" : "green")}
  ${block("IA approfondies", P.agents.length, "Vivent et décident toutes seules", "blue")}
 </div>
 <div class="row">
  <button class="secondary" onclick="p1MarkAllRead()">✓ Tout marquer lu (sauf décisions en attente)</button>
  <button onclick="go('ai')">🤖 Mes IA approfondies</button>
 </div>
 <div class="p1-filters">
  ${filters.map(([id, label]) =>
   `<button class="${p1Filter === id ? "active" : ""}"
    onclick="p1SetFilter('${id}')">${label}</button>`).join("")}
 </div>
 ${shown.map(p1NotifHtml).join("") ||
  `<div class="card muted">Rien dans ce filtre pour l'instant. ` +
  `Le monde continue de vivre : reviens dans quelques jours de jeu.</div>`}
 ${list.length > shown.length
  ? `<button class="secondary full" onclick="p1ShowMore()">▼ Voir plus (${list.length - shown.length} de plus)</button>`
  : ""}
 <p class="muted">Le centre garde les ${P1_NOTIF_CAP} derniers
 événements, en priorité les urgences et les décisions en attente.
 Une décision sans réponse expire après ${P1_ACTION_TTL_DAYS} jours.</p>`;
}

/* ---------- Vues : IA approfondies (dans Empire Tech) ---------- */

function p1WizardHtml() {
 if (!p1Wizard) return "";
 const d = p1Wizard.data;
 const config = p1Wizard.mode === "config";
 const totalSteps = config ? 3 : 5;
 const head = `<div class="p1-wiz">
  <div class="p1-step">Assistant guidé — étape ${p1Wizard.step + 1} sur ${totalSteps} (une question à la fois)</div>`;
 const foot = `<div class="row" style="margin-top:10px">
   ${p1Wizard.step > 0
     ? `<button class="secondary" onclick="p1WizardBack()">← Retour</button>` : ""}
   <button class="secondary" onclick="p1WizardCancel()">Annuler</button>
  </div></div>`;
 if (!config && p1Wizard.step === 0) {
  return head + `<h3>Quel type d'IA veux-tu créer ?</h3>
   <div class="p1-choices">
   ${Object.entries(P1_TYPES).map(([id, t]) =>
    `<button onclick="p1WizardChoose('type','${id}')">${t.icon} ${t.label}<small>${t.desc}</small></button>`).join("")}
   </div>` + foot;
 }
 const domainStep = config ? 0 : 1;
 const authStep = config ? 1 : 2;
 const nameStep = config ? -1 : 3;
 const summaryStep = config ? 2 : 4;
 if (p1Wizard.step === domainStep) {
  return head + `<h3>À quel domaine l'affectes-tu ?</h3>
   <p class="muted">Elle y travaillera en autonomie, chaque jour.
   Tu pourras changer son affectation plus tard.</p>
   <div class="p1-choices">
   ${Object.entries(P1_ASSIGN).map(([id, label]) =>
    `<button onclick="p1WizardChoose('domain','${id}')">${label}${
     d.type && P1_TYPES[d.type].affinity.includes(id)
      ? "<small>⭐ Domaine naturel de ce type d'IA : elle y sera plus efficace</small>"
      : ""}</button>`).join("")}
   </div>` + foot;
 }
 if (p1Wizard.step === authStep) {
  return head + `<h3>Quelle autorisation lui donnes-tu ?</h3>
   <p class="muted">Surtout pour les crises et les grosses mesures :
   agit-elle seule, ou seulement avec ton autorisation ?</p>
   <div class="p1-choices">
   ${Object.entries(P1_AUTH).map(([id, a]) =>
    `<button onclick="p1WizardChoose('auth','${id}')">${a.icon} ${a.label}<small>${a.desc}</small></button>`).join("")}
   </div>` + foot;
 }
 if (p1Wizard.step === nameStep) {
  const suggestion = p1GenAgentName(d.type);
  return head + `<h3>Comment s'appellera-t-elle ?</h3>
   <p class="muted">Proposition générée pour toi : <b>${esc(suggestion)}</b>
   — ou écris le tien.</p>
   <input id="p1WizardName" maxlength="40" placeholder="${esc(suggestion)}"
    value="${esc(d.name)}" oninput="p1WizardName(this.value)">
   <div class="row" style="margin-top:10px">
    <button onclick="p1WizardChoose('name',document.getElementById('p1WizardName').value.trim()||'${esc(suggestion)}')">Continuer →</button>
   </div>` + foot;
 }
 if (p1Wizard.step === summaryStep) {
  if (config) {
   const agent = p1AgentById(p1Wizard.agentId);
   return head + `<h3>Résumé pour ${esc(agent ? agent.name : "")}</h3>
    <p>Nouvelle affectation : <b>${P1_ASSIGN[d.domain]}</b><br>
    Autorisation : <b>${P1_AUTH[d.auth].icon} ${P1_AUTH[d.auth].label}</b>
    — ${P1_AUTH[d.auth].desc}</p>
    <div class="row"><button onclick="p1WizardFinish()">✅ Valider</button></div>` + foot;
  }
  const cost = p1CreateCost(d.type);
  const lock = g.cash < cost
   ? `<p class="muted">🔒 Il faut ${money(cost)} de trésorerie (tu as ${money(g.cash)}).</p>` : "";
  return head + `<h3>Résumé de ta nouvelle IA</h3>
   <p>${P1_TYPES[d.type].icon} <b>${esc(d.name || "Sans nom")}</b> —
   ${P1_TYPES[d.type].label}<br>
   Affectation : <b>${P1_ASSIGN[d.domain]}</b><br>
   Autorisation : <b>${P1_AUTH[d.auth].icon} ${P1_AUTH[d.auth].label}</b><br>
   Coût de création : <b>${money(cost)}</b>, puis un entretien
   quotidien (serveurs, énergie) selon son niveau.<br>
   <small class="muted">Sa personnalité naîtra avec elle : traits,
   opinions, humeur. Elle apprendra de tes décisions, décidera
   seule dans son domaine et journalisera tout au centre.</small></p>
   ${lock}
   <div class="row"><button onclick="p1WizardFinish()" ${g.cash < cost ? "disabled" : ""}>🤖 Créer cette IA — ${money(cost)}</button></div>` + foot;
 }
 return "";
}

function p1AgentHtml(agent) {
 const type = P1_TYPES[agent.type];
 const projectPct = agent.project
  ? Math.round(clamp(agent.project.progress /
     Math.max(0.1, agent.project.target) * 100)) : 0;
 return `<div class="p1-agent">
  <h3>${type.icon} ${esc(agent.name)}
   <small class="muted">· ${type.label} · Niveau ${agent.level}${
    agent.paused ? " · ⏸ En pause" : ""}</small></h3>
  <p>Affectation : <b>${P1_ASSIGN[agent.domain]}</b> ·
  Autorisation : <b>${P1_AUTH[agent.auth].icon} ${P1_AUTH[agent.auth].label}</b><br>
  Personnalité : ${agent.traits.join(", ")} ·
  Relation avec toi : ${Math.round(agent.relationship)}/100</p>
  ${bar("Qualité", agent.quality)}
  ${bar("Humeur", agent.mood)}
  ${bar("Énergie", agent.energy)}
  <p><small class="muted">Projet en cours</small></p>
  <div class="p1-progress"><i style="width:${projectPct}%"></i></div>
  <p><small class="muted">Entretien : ${money(p1Upkeep(agent))}/jour ·
  Décisions journalisées : ${agent.stats.decisions} ·
  Réussites : ${agent.stats.successes} · Échecs : ${agent.stats.failures} ·
  Gains rapportés : ${money(agent.stats.earned)}</small></p>
  ${agent.lastDecision
   ? `<p><small>Dernière décision : ${esc(agent.lastDecision)}</small></p>` : ""}
  <div class="row">
   <button class="secondary" onclick="p1WizardStart('config',${agent.id})">⚙️ Affectation / autorisation</button>
   <button class="secondary" onclick="p1AskOpinion(${agent.id})">💬 Débattre avec elle</button>
   <button class="secondary" onclick="p1TogglePause(${agent.id})">${agent.paused ? "▶ Reprendre" : "⏸ Pause"}</button>
   <button class="secondary" onclick="p1RetireAgent(${agent.id})">Retirer du service</button>
  </div>
 </div>`;
}

function p1DeepAiHtml() {
 const P = p1Ensure();
 const works = P.works.slice(0, 12);
 const patents = P.patents.slice(0, 12);
 return `<div class="card" style="margin-top:15px">
  <h2>🧠 IA approfondies — elles vivent et décident toutes seules</h2>
  <p class="muted">Plusieurs types d'IA créables, affectables à ton
  entreprise, ta ville entière, ta nation, la science, la culture,
  la sécurité et les services secrets, l'espace ou le monde.
  Elles apprennent de tes décisions, négocient, gèrent, inventent,
  prédisent les crises, recrutent et forment, écrivent des livres,
  films et chansons qui se vendent, déposent des brevets, pilotent
  fusées et robots — et débattent avec toi. Tout est journalisé au
  <b>centre de notifications</b> (cloche 🔔 dans la bannière).</p>
  <p>Profil appris de tes décisions : <b>${esc(P.learning.profile)}</b>
  · Risque de crise estimé : <b>${P.crisis.level}/100</b>${
   P.crisis.kind ? " (" + esc(P.crisis.kind) + ")" : ""}</p>
  ${p1Wizard ? p1WizardHtml()
   : `<div class="row"><button onclick="p1WizardStart('create')">✨ Créer une IA approfondie — assistant guidé</button>
      <button class="secondary" onclick="go('centre')">🔔 Ouvrir le centre (${p1Unread()} non lue(s))</button></div>`}
  ${P.agents.length
   ? P.agents.map(p1AgentHtml).join("")
   : `<p class="muted">Aucune IA approfondie pour l'instant. Crée-en une :
     elle commencera sa vie autonome dès aujourd'hui, avec ses coûts,
     ses risques et ses opinions.</p>`}
  ${works.length ? `<details class="desat-fold" data-p1-key="works" ${p1OpenFolds.works ? "open" : ""}>
   <summary onclick="p1ToggleFold(this)">🎭 Œuvres publiées par tes IA (${P.works.length})</summary>
   <div class="desat-fold-body">
   ${works.map(w => `<div class="item"><b>« ${esc(w.title)} »</b>
    <small class="muted">· ${w.kind} de ${esc(w.author)} · qualité ${w.quality}/100</small>
    <div>${esc(w.pitch)}</div>
    <small>Audience cumulée : ${w.audience.toLocaleString("fr-FR")} · Gains : ${money(w.earned)}</small></div>`).join("")}
   </div></details>` : ""}
  ${patents.length ? `<details class="desat-fold" data-p1-key="patents" ${p1OpenFolds.patents ? "open" : ""}>
   <summary onclick="p1ToggleFold(this)">🔬 Brevets de tes IA (${P.patents.length})</summary>
   <div class="desat-fold-body">
   ${patents.map(p => `<div class="item"><b>${esc(p.name)}</b>
    <small class="muted">· ${esc(p.field)} · par ${esc(p.author)}</small>
    <div>${esc(p.pitch)}</div>
    <small>Licences cumulées : ${money(p.earned)}</small></div>`).join("")}
   </div></details>` : ""}
 </div>`;
}

/* ---------- Réorganisation de la navigation ----------
   Catégories refaites pour ne pas se perdre. Aucune option
   supprimée : les 26 écrans existants sont tous présents, plus
   le Centre. Avant : Ville / Empire (avec Accueil) / Monde /
   Vie / Plus (missions, actualités, à propos, paramètres).
   Après : Accueil (accueil, centre, missions, actualités) /
   Empire (produits, équipe, finances, économie, Empire Tech,
   concurrence, puissance) / Ville (ville, société, citoyens,
   nation) / Monde (inchangé) / Vie (+ à propos, paramètres). */

(function p1Reorganize() {
 if (!pages.some(p => p[0] === "centre")) {
  const at = pages.findIndex(p => p[0] === "home");
  pages.splice(at >= 0 ? at + 1 : 0, 0,
   ["centre", "🔔 Centre de notifications"]);
 }
 if (typeof POP_CATEGORIES !== "undefined") {
  const known = new Set(pages.map(p => p[0]));
  const plan = [
   ["accueil", "🏠", "Accueil", ["home", "centre", "missions", "news"]],
   ["empire", "🏢", "Empire",
    ["products", "team", "finance", "economie", "ai", "rivals", "puissance"]],
   ["ville", "🏙️", "Ville", ["city", "societe", "citizens", "nation"]],
   ["monde", "🌍", "Monde",
    ["world", "markets", "diplomacy", "contracts", "aviation", "territory"]],
   ["vie", "👤", "Vie",
    ["life", "family", "people", "space", "about", "settings"]]
  ];
  const placed = new Set();
  for (const cat of plan) {
   cat[3] = cat[3].filter(id => known.has(id));
   for (const id of cat[3]) placed.add(id);
  }
  /* Filet de sécurité : tout écran connu non placé va dans Vie,
     jamais perdu. */
  for (const [id] of pages) {
   if (!placed.has(id)) plan[plan.length - 1][3].push(id);
  }
  POP_CATEGORIES.length = 0;
  for (const cat of plan) POP_CATEGORIES.push(cat);
 }
})();

/* Cloche + badge dans la bannière fine : le centre en une touche,
   depuis n'importe quel écran. Badge aussi sur la catégorie
   Accueil et sur l'onglet Centre. */
function p1EnhanceChrome() {
 if (!g) return;
 p1InjectCss();
 const unread = p1Unread();
 const pending = p1Pending();
 const hud = document.querySelector("header .pop-hud");
 if (hud && !document.getElementById("p1Bell")) {
  const bell = document.createElement("button");
  bell.id = "p1Bell";
  bell.className = "p1-bell";
  bell.setAttribute("onclick", "go('centre')");
  bell.title = "Centre de notifications et actualités";
  bell.setAttribute("aria-label",
   "Centre de notifications, " + unread + " non lue(s)");
  /* Correctif urgent badges : un seul compteur (urgences non
     lues + décisions attendues, déjà fusionnés par la
     secrétaire), jamais doublé, affichage plafonné. */
  bell.innerHTML = "🔔" + (unread
   ? `<span class="p1-count">${unread > 30 ? "30+" : unread}</span>`
   : "");
  hud.prepend(bell);
 }
 const catBtn = document.querySelector(
  '.ui-cats button[data-cat="accueil"]');
 if (catBtn && unread && !catBtn.querySelector(".ui-badge")) {
  const badge = document.createElement("span");
  badge.className = "ui-badge";
  badge.textContent = unread > 99 ? "99+" : unread;
  catBtn.appendChild(badge);
 }
 document.querySelectorAll(".ui-tray button[onclick]").forEach(btn => {
  if (btn.getAttribute("onclick") === "go('centre')" &&
      unread && !btn.querySelector(".p1-count")) {
   const badge = document.createElement("span");
   badge.className = "p1-count";
   badge.style.cssText = "background:var(--red);color:#fff;" +
    "border-radius:999px;padding:0 6px;font-weight:900;" +
    "font-size:11px;margin-left:6px";
   badge.textContent = unread > 30 ? "30+" : unread;
   btn.appendChild(badge);
  }
 });
}

/* ---------- Intégration au moteur ---------- */

const p1PrevRender = render;
const p1PrevTechSimulateDay = techSimulateDay;
const p1PrevValidSave = validSave;
const p1PrevNewGame = newGame;

techSimulateDay = function () {
 p1PrevTechSimulateDay();
 try { p1Daily(); } catch (e) { /* jamais bloquer le jeu */ }
};

validSave = function (data) {
 try {
  if (!p1PrevValidSave(data)) return false;
  if (data.pack1 !== undefined && data.pack1 !== null) {
   const P = data.pack1;
   if (typeof P !== "object" || Array.isArray(P)) return false;
   for (const k of ["notifs", "agents", "works", "patents"]) {
    if (P[k] !== undefined && !Array.isArray(P[k])) return false;
   }
   if (Array.isArray(P.agents) && P.agents.length > 200) return false;
   if (Array.isArray(P.notifs) && P.notifs.length > 2000) return false;
  }
  return true;
 } catch (e) {
  return false;
 }
};

newGame = function () {
 p1PrevNewGame();
 if (g) {
  /* Équilibre nouvelle partie à zéro : aucun agent, aucune œuvre,
     aucun brevet, juste le mot de bienvenue du centre. */
  g.pack1 = p1Fresh();
  g.pack1.startedDay = p1Day();
  p1Wizard = null;
  p1Filter = "tout";
  p1Notify("ia", "🔔 Bienvenue au centre de notifications : toutes " +
   "les décisions de tes futures IA, du gouvernement, des " +
   "entreprises, de la ville, du monde et de l'espace seront " +
   "regroupées ici. Crée ta première IA approfondie dans " +
   "« Empire Tech » quand tu seras prêt.", { page: "ai" });
  save();
  render();
 }
};

render = function () {
 if (!g) { p1PrevRender(); return; }
 p1Ensure();
 if (page === "centre") {
  page = "home";
  try { p1PrevRender(); } finally { page = "centre"; }
  const content = document.querySelector(".content");
  if (content) {
   content.innerHTML =
    (saveWarning
     ? `<div class="notice">Sauvegarde locale indisponible.</div>` : "") +
    p1CentreView() +
    `<div class="ui-bottom-safe" aria-hidden="true"></div>`;
  }
  document.querySelectorAll("nav button").forEach((button, i) => {
   button.classList.toggle("active",
    pages[i] && pages[i][0] === "centre");
  });
 } else {
  p1PrevRender();
  try {
   const content = document.querySelector(".content");
   if (content && page === "ai" &&
       !document.getElementById("p1DeepAi")) {
    const div = document.createElement("div");
    div.id = "p1DeepAi";
    div.innerHTML = p1DeepAiHtml();
    content.appendChild(div);
   }
   if (content && page === "news" &&
       !document.getElementById("p1NewsLink")) {
    const div = document.createElement("div");
    div.id = "p1NewsLink";
    div.className = "card";
    div.style.marginTop = "15px";
    div.innerHTML = `<h3>🔔 Tout est regroupé au centre</h3>
     <p class="muted">Ces actualités, plus les décisions de tes IA,
     du gouvernement, de la ville, du monde et de l'espace, avec
     filtres et actions rapides.</p>
     <div class="row"><button onclick="go('centre')">Ouvrir le centre (${p1Unread()} non lue(s))</button></div>`;
    content.prepend(div);
   }
   /* Accueil : carte contextuelle seulement si une décision attend. */
   if (content && page === "home" && p1Pending() > 0 &&
       !document.getElementById("p1HomePending")) {
    const div = document.createElement("div");
    div.id = "p1HomePending";
    div.className = "card";
    div.style.marginTop = "15px";
    div.innerHTML = `<h3>⏳ ${p1Pending()} décision(s) attendent ta réponse</h3>
     <p class="muted">Tes IA ont proposé des actions au centre de
     notifications. Approuve ou refuse en une touche.</p>
     <div class="row"><button onclick="go('centre')">Voir les décisions</button></div>`;
    const hero = content.querySelector(".hero");
    if (hero && hero.nextSibling) {
     content.insertBefore(div, hero.nextSibling);
    } else {
     content.prepend(div);
    }
   }
  } catch (e) { /* jamais bloquer le jeu */ }
 }
 try { p1EnhanceChrome(); } catch (e) { /* idem */ }
};

/* Gestionnaires appelés depuis le HTML : exposition explicite. */
window.p1ActOnNotif = p1ActOnNotif;
window.p1DebateReply = p1DebateReply;
window.p1MarkRead = p1MarkRead;
window.p1MarkAllRead = p1MarkAllRead;
window.p1SetFilter = p1SetFilter;
window.p1ShowMore = p1ShowMore;
window.p1WizardStart = p1WizardStart;
window.p1WizardCancel = p1WizardCancel;
window.p1WizardBack = p1WizardBack;
window.p1WizardChoose = p1WizardChoose;
window.p1WizardName = p1WizardName;
window.p1WizardFinish = p1WizardFinish;
window.p1TogglePause = p1TogglePause;
window.p1RetireAgent = p1RetireAgent;
window.p1AskOpinion = p1AskOpinion;
