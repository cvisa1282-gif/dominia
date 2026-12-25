"use strict";

/*
 DOMINIA PACK A — MONDE VIVANT GÉNÉRATIF (2026-12-25)
 Demande de Samuel : rien de prédéfini ni de fini, des missions
 jamais les mêmes, réalistes comme la vraie vie, addictives.
  2. Événements mondiaux génératifs (crises, booms, pandémie,
     guerre commerciale, percée tech, catastrophes…) avec
     acteurs/pays réels du jeu, causes liées à l'état, ampleur
     et durée variables, effets chiffrés quotidiens et choix
     de réponse aux conséquences incertaines.
  6. Médias et réseaux sociaux : journaux, chaînes, sites et
     influenceurs générés, buzz et scandales qui réagissent aux
     actions et aux événements, campagnes payantes à résultat
     incertain, effets sur ventes, réputation et popularité.
 20. Mode Défis + moteur de missions procédural : combinatoire
     acteurs nommés × lieux/quartiers/pays du jeu × causes liées
     à l'état actuel × objectifs chiffrés adaptés à la partie ×
     délais × récompenses/conséquences proportionnelles.
     Chaînes de missions, refus/expiration avec conséquences,
     difficulté et variété croissantes, découverte continue.
 État sauvegardé dans g.packa ; anciennes parties migrées en
 douceur (absent = créé). Aucune option supprimée.
 Noms globaux préfixés « packa » / « PACKA ».
*/

const PACKA_VERSION = 1;
const PACKA_MAX_OFFERS = 3;
const PACKA_MAX_ACTIVE = 3;
const PACKA_MAX_EVENTS = 3;

let packaCssDone = false;

/* ---------- Aléatoire ensemencé (variété sans répétition) ---------- */
function packaRng(seed) {
 let a = seed >>> 0;
 return function () {
  a |= 0; a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
 };
}
function packaPick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
function packaBetween(rng, min, max) { return min + rng() * (max - min); }
function packaInt(rng, min, max) {
 return Math.floor(packaBetween(rng, min, max + 1));
}
function packaHash(text) {
 let h = 2166136261;
 for (let i = 0; i < text.length; i++) {
  h ^= text.charCodeAt(i);
  h = Math.imul(h, 16777619);
 }
 return (h >>> 0).toString(36);
}
function packaRoundNice(n) {
 if (n >= 1000000) return Math.round(n / 50000) * 50000;
 if (n >= 100000) return Math.round(n / 5000) * 5000;
 if (n >= 10000) return Math.round(n / 500) * 500;
 if (n >= 1000) return Math.round(n / 50) * 50;
 return Math.max(1, Math.round(n));
}

/* ---------- État ---------- */
function packaFresh() {
 return {
  v: PACKA_VERSION,
  seed: Math.floor(Math.random() * 2000000000) + 1,
  counter: 0,
  offers: [], active: [], events: [],
  journal: [], headlines: [],
  seen: [],
  media: null,
  stats: { done: 0, failed: 0, refused: 0, expired: 0,
   chains: 0, eventsSeen: 0, campaigns: 0, scandals: 0,
   virals: 0, streak: 0, bestStreak: 0, challenges: 0 },
  lastEventDay: 0, lastOfferDay: 0, lastMediaDay: 0,
  campaignUntil: {}, boostUntil: 0, boostPower: 0,
  snapshot: null
 };
}

function packaEnsure() {
 if (!g) return null;
 if (!g.packa || typeof g.packa !== "object" ||
     Array.isArray(g.packa)) {
  g.packa = packaFresh();
 }
 const A = g.packa;
 const fresh = packaFresh();
 for (const k of Object.keys(fresh)) {
  if (A[k] === undefined) A[k] = fresh[k];
 }
 if (!Array.isArray(A.offers)) A.offers = [];
 if (!Array.isArray(A.active)) A.active = [];
 if (!Array.isArray(A.events)) A.events = [];
 if (!Array.isArray(A.journal)) A.journal = [];
 if (!Array.isArray(A.headlines)) A.headlines = [];
 if (!Array.isArray(A.seen)) A.seen = [];
 if (!A.stats || typeof A.stats !== "object") A.stats = fresh.stats;
 for (const k of Object.keys(fresh.stats)) {
  if (!Number.isFinite(A.stats[k])) A.stats[k] = 0;
 }
 if (!Number.isFinite(A.seed)) A.seed = fresh.seed;
 if (!Number.isFinite(A.counter)) A.counter = 0;
 if (!A.campaignUntil || typeof A.campaignUntil !== "object") {
  A.campaignUntil = {};
 }
 packaMediaEnsure(A);
 if (!A.snapshot) A.snapshot = packaSnapshot();
 return A;
}

function packaNextRng() {
 const A = packaEnsure();
 A.counter++;
 return packaRng(A.seed + A.counter * 2654435761);
}

function packaJournal(text) {
 const A = packaEnsure();
 A.journal.unshift({ day: g.day || 1, text: String(text).slice(0, 400) });
 A.journal = A.journal.slice(0, 90);
}
function packaHeadline(text, tone) {
 const A = packaEnsure();
 A.headlines.unshift({
  day: g.day || 1, text: String(text).slice(0, 300),
  tone: tone || "neutre"
 });
 A.headlines = A.headlines.slice(0, 60);
 log(text);
}
function packaRegisterSeen(sig) {
 const A = packaEnsure();
 if (!A.seen.includes(sig)) A.seen.push(sig);
 if (A.seen.length > 500) A.seen = A.seen.slice(-500);
}

/* ---------- Lecture de l'état réel du jeu ---------- */
function packaSnapshot() {
 const ais = (g.tech && g.tech.ais) || [];
 return {
  products: g.products.length,
  lots: g.city.lots.length,
  ais: ais.length,
  subs: ais.reduce((s, a) => s + (a.subscribers || 0), 0),
  cash: Math.round(g.cash),
  reputation: Math.round(g.reputation),
  pop: g.population ? Math.round(g.population.count) : 0,
  markets: g.world ? g.world.markets.filter(m => m.open).length : 1
 };
}
function packaWealthUnit() {
 const base = Math.abs(g.cash) + Math.abs(g.personal) +
  (g.totalRevenue || 0) * 0.08;
 return Math.round(Math.max(15000, Math.min(4000000, base * 0.03)));
}
function packaDifficulty() {
 const A = packaEnsure();
 const wealthTier = g.cash >= 50000000 ? 3 :
  g.cash >= 10000000 ? 2 : g.cash >= 2000000 ? 1 : 0;
 const progress = Math.floor(A.stats.done / 4);
 return Math.max(1, Math.min(10, 1 + wealthTier + progress));
}
function packaActors() {
 const actors = [];
 const L = g.life;
 if (L && Array.isArray(L.people)) {
  for (const p of L.people) {
   actors.push({ kind: "personnage", name: p.name,
    role: p.role, ref: String(p.id), relation: p.relation || 0 });
  }
 }
 if (L && Array.isArray(L.citizens)) {
  for (const c of L.citizens.slice(0, 24)) {
   actors.push({ kind: "citoyen", name: c.name,
    role: c.job, ref: c.name, relation: 0 });
  }
 }
 if (g.world && Array.isArray(g.world.rivals)) {
  for (const r of g.world.rivals) {
   if (!r.bankrupt) actors.push({ kind: "rival", name: r.name,
    role: "entreprise concurrente", ref: r.name, relation: -20 });
  }
 }
 if (g.world && Array.isArray(g.world.markets)) {
  const open = g.world.markets.filter(m => m.open);
  const pool = open.length ? open : g.world.markets.slice(0, 20);
  for (const m of pool) {
   actors.push({ kind: "pays", name: countryName(m.code),
    role: "autorités de " + countryName(m.code),
    ref: m.code, relation: 0 });
  }
 }
 if (L && L.family && L.family.partner) {
  actors.push({ kind: "famille", name: L.family.partner.name,
   role: "ta famille", ref: "partner", relation: 60 });
 }
 actors.push({ kind: "ville", name: g.city.name,
  role: "habitants de " + g.city.name, ref: "city", relation: 10 });
 return actors;
}
function packaPlaces(rng) {
 const places = ["Lomé", g.city.name];
 if (g.population && Array.isArray(g.population.districts)) {
  for (const d of g.population.districts) places.push(d.name);
 }
 if (g.world) {
  for (const m of g.world.markets.filter(x => x.open)) {
   places.push(countryName(m.code));
  }
 }
 if (g.nation && g.nation.founded) places.push(g.nation.name);
 return places;
}

/* Causes liées à l'état actuel : le moteur part de ta partie,
   jamais d'un scénario figé. */
function packaCauses() {
 const causes = [];
 const add = (id, text, weight, domains) =>
  causes.push({ id, text, weight, domains });
 const pop = g.population ? g.population.count : 0;
 const demands = g.population ? g.population.demands : [];
 const ais = (g.tech && g.tech.ais) || [];
 const subs = ais.reduce((s, a) => s + (a.subscribers || 0), 0);
 const stock = g.products.reduce((s, p) => s + p.stock, 0);
 const stats = (typeof cityStats === "function") ? cityStats() : null;

 if (g.cash < 200000) add("tresorerie-tendue",
  "ta trésorerie est tendue (" + money(g.cash) + ")", 3,
  ["finance", "business"]);
 if (g.cash >= 5000000) add("tresorerie-solide",
  "ta trésorerie solide (" + money(g.cash) + ") attire les regards", 2,
  ["finance", "ville", "medias"]);
 if (g.debt > 0) add("dette",
  "ta dette de " + money(g.debt) + " pèse sur tes marges", 3,
  ["finance"]);
 if (g.reputation < 35) add("reputation-fragile",
  "ta réputation (" + Math.round(g.reputation) + "/100) est fragile", 3,
  ["medias", "business"]);
 if (g.reputation >= 65) add("reputation-forte",
  "ta réputation (" + Math.round(g.reputation) + "/100) ouvre des portes", 2,
  ["medias", "diplomatie", "business"]);
 if (g.market < 0.9) add("marche-froid",
  "le marché est froid (demande à " + Math.round(g.market * 100) + " %)", 3,
  ["business", "finance"]);
 if (g.market > 1.15) add("marche-chaud",
  "le marché est en ébullition (demande à " +
  Math.round(g.market * 100) + " %)", 2, ["business", "medias"]);
 if (g.competition > 1.2) add("concurrence-forte",
  "la concurrence serre les prix de près", 3, ["business", "tech"]);
 if (!g.products.length) add("aucun-produit",
  "ton catalogue est encore vide", 4, ["business"]);
 if (g.products.length && stock < 30) add("stock-bas",
  "tes stocks sont bas (" + stock + " exemplaires)", 3, ["business"]);
 if (!g.workers) add("sans-equipe",
  "tu travailles encore seul, sans employé", 3, ["equipe", "business"]);
 if (g.workers >= 5) add("equipe-grandit",
  "ton équipe de " + g.workers + " personnes grandit", 2,
  ["equipe", "ville"]);
 if (demands.length) add("demandes-habitants",
  "les habitants réclament : " + demands[0].text, 4, ["ville"]);
 if (stats && stats.power < 0) add("penurie-energie",
  "ta ville manque d'électricité", 4, ["ville"]);
 if (pop >= 300) add("ville-grandit",
  g.city.name + " compte déjà " + Math.round(pop) + " habitants", 2,
  ["ville", "medias"]);
 if (ais.length) add("ia-actives",
  "tes " + ais.length + " IA cumulent " + subs + " abonnés", 3,
  ["tech", "medias"]);
 if (!ais.length && g.cash >= 300000) add("pas-encore-ia",
  "tu n'as pas encore d'intelligence artificielle", 2, ["tech"]);
 if (g.nation && g.nation.founded) add("nation",
  g.nation.name + " observe tes décisions de près", 2,
  ["nation", "diplomatie"]);
 if (g.stress > 65) add("stress",
  "ton stress est élevé (" + Math.round(g.stress) + "/100)", 2,
  ["vie", "equipe"]);
 if (g.marketing === 0 && g.products.length) add("sans-pub",
  "tu ne fais aucune publicité pour tes produits", 2,
  ["medias", "business"]);
 const A = g.packa;
 if (A && A.events && A.events.length) add("evenement-en-cours",
  "un événement mondial secoue la planète : " + A.events[0].title, 3,
  ["finance", "diplomatie", "ville", "business"]);
 if (A && A.media && A.media.buzz < -25) add("buzz-negatif",
  "les réseaux sociaux parlent de toi en mal (buzz " +
  Math.round(A.media.buzz) + ")", 4, ["medias"]);
 if (A && A.media && A.media.buzz > 30) add("buzz-positif",
  "tu es en pleine vague de popularité (buzz +" +
  Math.round(A.media.buzz) + ")", 3, ["medias", "business"]);
 add("vie-quotidienne",
  "la vie de " + g.city.name + " continue, avec ses imprévus", 1,
  ["business", "ville", "vie", "equipe", "finance", "medias"]);
 return causes;
}

/* ---------- Objectifs chiffrés adaptés à la partie ---------- */
function packaMetricDefs() {
 const ais = () => (g.tech && g.tech.ais) || [];
 const num = n => Math.round(n).toLocaleString("fr-FR");
 return {
  cash: { domain: "finance", page: "finance", label: "Trésorerie",
   get: () => g.cash, fmt: money,
   inc: (d, rng) => packaWealthUnit() * packaBetween(rng, 1.2, 3) * d },
  personal: { domain: "vie", page: "life", label: "Fortune personnelle",
   get: () => g.personal, fmt: money,
   inc: (d, rng) => packaWealthUnit() * packaBetween(rng, 0.8, 2) * d },
  revenue: { domain: "business", page: "products",
   label: "Chiffre d'affaires cumulé",
   get: () => g.totalRevenue, fmt: money,
   inc: (d, rng) => packaWealthUnit() * packaBetween(rng, 1.5, 4) * d,
   ok: () => g.products.length > 0 },
  sales: { domain: "business", page: "products", label: "Ventes cumulées",
   get: () => g.sales, fmt: n => num(n) + " ventes",
   inc: (d, rng) => Math.max(15, g.sales * 0.12) *
    packaBetween(rng, 0.8, 1.8) * Math.sqrt(d),
   ok: () => g.products.length > 0 },
  stock: { domain: "business", page: "products", label: "Stock total",
   get: () => g.products.reduce((s, p) => s + p.stock, 0),
   fmt: n => num(n) + " exemplaires",
   inc: (d, rng) => packaInt(rng, 30, 90) * d,
   ok: () => g.products.length > 0 },
  products: { domain: "business", page: "products",
   label: "Produits au catalogue",
   get: () => g.products.length, fmt: n => num(n) + " produit(s)",
   inc: (d, rng) => (d >= 5 && rng() < 0.4) ? 2 : 1 },
  workers: { domain: "equipe", page: "team", label: "Employés",
   get: () => g.workers, fmt: n => num(n) + " employé(s)",
   inc: (d, rng) => packaInt(rng, 1, 1 + Math.ceil(d / 2)) },
  reputation: { domain: "medias", page: "news", label: "Réputation",
   get: () => g.reputation, fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 4, 9) * Math.sqrt(d),
   cap: 97 },
  happiness: { domain: "vie", page: "life", label: "Bonheur",
   get: () => g.happiness, fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 4, 10) * Math.sqrt(d), cap: 97 },
  population: { domain: "ville", page: "city", label: "Habitants",
   get: () => g.population ? g.population.count : 0,
   fmt: n => num(n) + " habitants",
   inc: (d, rng) => Math.max(40,
    (g.population ? g.population.count : 0) * 0.1) *
    packaBetween(rng, 0.8, 1.7) * Math.sqrt(d) },
  attractiveness: { domain: "ville", page: "city",
   label: "Attractivité de la ville",
   get: () => g.population ? g.population.attractiveness : 0,
   fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 4, 9) * Math.sqrt(d), cap: 97 },
  businesses: { domain: "ville", page: "citizens",
   label: "Entreprises locales des habitants",
   get: () => g.population ? g.population.businesses : 0,
   fmt: n => num(n) + " entreprise(s)",
   inc: (d, rng) => packaInt(rng, 1, 2 + Math.ceil(d / 3)),
   ok: () => g.population && g.population.count >= 80 },
  buildings: { domain: "ville", page: "city", label: "Bâtiments construits",
   get: () => g.city.lots.length, fmt: n => num(n) + " bâtiment(s)",
   inc: (d, rng) => (d >= 6 && rng() < 0.35) ? 2 : 1,
   ok: () => g.city.lots.length < 36 },
  aiSubs: { domain: "tech", page: "ai", label: "Abonnés de tes IA",
   get: () => ais().reduce((s, a) => s + (a.subscribers || 0), 0),
   fmt: n => num(n) + " abonnés",
   inc: (d, rng) => Math.max(25,
    ais().reduce((s, a) => s + (a.subscribers || 0), 0) * 0.18) *
    packaBetween(rng, 0.8, 1.8) * Math.sqrt(d),
   ok: () => ais().some(a => a.published) },
  aiDownloads: { domain: "tech", page: "ai",
   label: "Téléchargements de tes IA",
   get: () => ais().reduce((s, a) => s + (a.downloads || 0), 0),
   fmt: n => num(n) + " téléchargements",
   inc: (d, rng) => Math.max(120,
    ais().reduce((s, a) => s + (a.downloads || 0), 0) * 0.15) *
    packaBetween(rng, 0.8, 1.8) * Math.sqrt(d),
   ok: () => ais().some(a => a.published) },
  aiCount: { domain: "tech", page: "ai", label: "Intelligences artificielles",
   get: () => ais().length, fmt: n => num(n) + " IA",
   inc: () => 1 },
  markets: { domain: "diplomatie", page: "markets",
   label: "Marchés ouverts dans le monde",
   get: () => g.world ? g.world.markets.filter(m => m.open).length : 1,
   fmt: n => num(n) + " marché(s)",
   inc: (d, rng) => (d >= 6 && rng() < 0.3) ? 2 : 1 },
  satisfaction: { domain: "ville", page: "citizens",
   label: "Satisfaction des citoyens",
   get: () => g.life ? g.life.satisfaction : 55,
   fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 4, 9) * Math.sqrt(d), cap: 97 },
  popularity: { domain: "nation", page: "nation",
   label: "Popularité présidentielle",
   get: () => g.nation.popularity, fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 4, 9) * Math.sqrt(d), cap: 97,
   ok: () => g.nation.founded },
  research: { domain: "nation", page: "nation",
   label: "Points de recherche",
   get: () => g.nation.researchPoints + (g.world ? g.world.research.points : 0),
   fmt: n => num(n) + " points",
   inc: (d, rng) => packaInt(rng, 20, 60) * d,
   ok: () => g.nation.founded },
  debt: { domain: "finance", page: "finance", label: "Dette bancaire",
   get: () => g.debt, fmt: money, down: true,
   inc: (d, rng) => Math.min(g.debt,
    packaWealthUnit() * packaBetween(rng, 1, 3) * d),
   ok: () => g.debt > 0 },
  buzz: { domain: "medias", page: "news", label: "Buzz médiatique",
   get: () => g.packa && g.packa.media ? g.packa.media.buzz : 0,
   fmt: n => (n >= 0 ? "+" : "") + Math.round(n),
   inc: (d, rng) => packaBetween(rng, 12, 26) * Math.sqrt(d), cap: 92 }
 };
}
function packaMetricValue(mission) {
 const defs = packaMetricDefs();
 if (mission.metric === "relation") {
  const d = g.life && g.life.diplomacy[mission.ref];
  if (d) return d.relation;
  const m = g.world && getMarket(mission.ref);
  return m ? Math.round((m.confidence - 35) / 2) : 0;
 }
 const def = defs[mission.metric];
 return def ? def.get() : 0;
}
function packaMissionProgress(mission) {
 const cur = packaMetricValue(mission);
 const span = mission.target - mission.baseline;
 if (!span) return cur >= mission.target ? 1 : 0;
 const p = (cur - mission.baseline) / span;
 return Math.max(0, Math.min(1, p));
}
function packaMissionDone(mission) {
 const cur = packaMetricValue(mission);
 return mission.down ? cur <= mission.target : cur >= mission.target;
}

/* ---------- Générateur de missions (cœur anti-répétition) ---------- */
const PACKA_DOMAIN_ACTORS = {
 business: ["personnage", "rival", "citoyen", "ville"],
 finance: ["personnage", "rival", "pays"],
 equipe: ["personnage", "citoyen", "ville"],
 ville: ["citoyen", "ville", "personnage"],
 medias: ["personnage", "citoyen", "rival"],
 tech: ["personnage", "rival", "citoyen"],
 diplomatie: ["pays", "personnage"],
 nation: ["pays", "ville", "personnage"],
 vie: ["famille", "personnage", "citoyen"]
};
const PACKA_TITLES = [
 "Le pari de {actor}", "{actor} te lance un défi",
 "Une opportunité à {place}", "L'affaire de {place}",
 "{actor} compte sur toi", "Le tournant de {place}",
 "Mission confiance : {actor}", "Ce que {place} attend de toi",
 "{actor} ne plaisante plus", "La promesse faite à {actor}",
 "Un vent nouveau sur {place}", "{actor} mise gros sur toi"
];
const PACKA_OPENERS = [
 "{actor} ({role}) vient te voir à {place}.",
 "À {place}, {actor} ({role}) te prend à part.",
 "{actor} ({role}) t'écrit depuis {place}, sans détour.",
 "Rencontre imprévue à {place} avec {actor} ({role}).",
 "{actor} ({role}) débarque à {place} avec une idée précise."
];
const PACKA_ASKS = [
 "« Si tu y arrives, tout le monde saura de quoi tu es capable. »",
 "« C'est maintenant ou jamais, et je sais que tu peux le faire. »",
 "« Les autres ont refusé. Toi, tu n'es pas comme les autres. »",
 "« Réussis, et je te renverrai l'ascenseur au centuple. »",
 "« Échoue, et on en reparlera longtemps, crois-moi. »"
];

function packaGenerateMission(opts) {
 opts = opts || {};
 const A = packaEnsure();
 const defs = packaMetricDefs();
 const causes = packaCauses();

 for (let attempt = 0; attempt < 60; attempt++) {
  const rng = packaNextRng();
  const challenge = !!opts.challenge;
  const diff = Math.min(12, (opts.difficulty || packaDifficulty()) +
   (challenge ? 2 : 0) + (opts.chainStep || 0) +
   (rng() < 0.25 ? 1 : 0));

  /* Cause pondérée par l'état réel, puis objectif du même domaine. */
  const totalW = causes.reduce((s, c) => s + c.weight, 0);
  let roll = rng() * totalW, cause = causes[causes.length - 1];
  for (const c of causes) { roll -= c.weight; if (roll <= 0) { cause = c; break; } }

  let keys = Object.keys(defs).filter(k => {
   const d = defs[k];
   if (d.ok && !d.ok()) return false;
   if (d.cap && d.get() >= d.cap - 2) return false;
   return cause.domains.includes(d.domain);
  });
  /* Relation diplomatique : objectif spécial lié à un pays réel. */
  const wantRelation = cause.domains.includes("diplomatie") &&
   g.world && rng() < 0.45;
  if (!keys.length && !wantRelation) {
   keys = Object.keys(defs).filter(k => !defs[k].ok || defs[k].ok());
  }

  const actors = packaActors();
  const places = packaPlaces(rng);
  let metric, baseline, target, down = false, domain, page, label, fmt;
  let actor = null, ref = "";

  if (wantRelation) {
   const countries = actors.filter(a => a.kind === "pays" &&
    a.ref !== "TG");
   if (!countries.length) continue;
   actor = packaPick(rng, countries);
   metric = "relation"; domain = "diplomatie"; page = "diplomacy";
   label = "Relation avec " + actor.name;
   fmt = n => Math.round(n) + "/100";
   ref = actor.ref;
   baseline = packaMetricValue({ metric, ref });
   if (baseline >= 88) continue;
   target = Math.min(95, baseline +
    packaBetween(rng, 8, 18) * Math.sqrt(diff));
  } else {
   metric = packaPick(rng, keys);
   const def = defs[metric];
   domain = def.domain; page = def.page; label = def.label;
   fmt = def.fmt; down = !!def.down;
   baseline = def.get();
   const inc = def.inc(diff, rng);
   if (!Number.isFinite(inc) || inc <= 0) continue;
   target = down ? Math.max(0, baseline - inc) : baseline + inc;
   if (def.cap) target = Math.min(def.cap, target);
   if (!down && target <= baseline) continue;
   if (down && target >= baseline) continue;
   if (["cash", "personal", "revenue", "debt"].includes(metric)) {
    target = packaRoundNice(target);
    if (!down && target <= baseline) target = baseline + packaWealthUnit();
   } else if (metric !== "reputation" && metric !== "buzz" &&
              !def.cap) {
    target = Math.ceil(target);
   } else {
    target = Math.round(target * 10) / 10;
   }
   const kinds = PACKA_DOMAIN_ACTORS[domain] || ["personnage"];
   const pool = actors.filter(a => kinds.includes(a.kind));
   actor = pool.length ? packaPick(rng, pool) : packaPick(rng, actors);
   ref = actor.ref || "";
  }
  if (opts.actorName) {
   const same = actors.find(a => a.name === opts.actorName);
   if (same && metric !== "relation") { actor = same; ref = same.ref || ""; }
  }
  const place = opts.place || packaPick(rng, places);
  const deadlineDays = packaInt(rng, 5, 14) +
   Math.round(diff * packaBetween(rng, 1, 3.2));
  const rewardCash = packaRoundNice(packaWealthUnit() *
   packaBetween(rng, 0.9, 2.4) * diff * (challenge ? 1.8 : 1));
  const rewardRep = Math.round(packaBetween(rng, 1, 4) *
   Math.sqrt(diff) * 10) / 10;
  const titleTpl = packaPick(rng, PACKA_TITLES);
  const title = titleTpl.replace("{actor}", actor.name)
   .replace("{place}", place);
  const opener = packaPick(rng, PACKA_OPENERS)
   .replace("{actor}", actor.name).replace("{role}", actor.role)
   .replace("{place}", place);
  const ask = packaPick(rng, PACKA_ASKS);
  const objectiveText = (down ? "Ramène " : "Porte ") + label +
   (down ? " à " : " à ") + fmt(target) +
   " (actuellement " + fmt(baseline) + ") en " +
   deadlineDays + " jours.";
  const story = opener + " Parce que " + cause.text + ", " +
   "on te demande de relever ce défi. " + ask;

  /* Unicité stricte : la combinaison objectif × acteur × lieu ×
     cible × délai ne doit jamais se répéter (mémoire des 500
     dernières signatures, au-delà l'espace combinatoire est
     immense : acteurs × lieux × causes × cibles × délais). */
  const sig = packaHash([metric, actor.name, place,
   Math.round(target * 10), deadlineDays].join("|"));
  if (A.seen.includes(sig)) continue;
  packaRegisterSeen(sig);

  return {
   id: A.counter, sig, title, story, objectiveText,
   metric, domain, page, label, ref,
   actorName: actor.name, actorRole: actor.role,
   actorKind: actor.kind, place, causeId: cause.id,
   baseline: Math.round(baseline * 100) / 100,
   target: Math.round(target * 100) / 100, down,
   difficulty: diff, challenge,
   chainId: opts.chainId || 0, chainStep: opts.chainStep || 0,
   createdDay: g.day || 1,
   offerExpiresDay: (g.day || 1) + packaInt(rng, 3, 7),
   deadlineDay: 0, deadlineDays,
   rewardCash, rewardRep,
   failRep: Math.round(rewardRep * 0.7 * 10) / 10,
   status: "offer"
  };
 }
 return null;
}

function packaRefillOffers(force) {
 const A = packaEnsure();
 let guard = 0;
 while (A.offers.length < PACKA_MAX_OFFERS && guard++ < 8) {
  const m = packaGenerateMission({});
  if (!m) break;
  A.offers.push(m);
  packaJournal("🎯 Nouvelle mission proposée : « " + m.title +
   " » — " + m.objectiveText);
 }
 if (force) A.lastOfferDay = g.day || 1;
}

function packaAccept(id) {
 const A = packaEnsure();
 const i = A.offers.findIndex(m => m.id === id);
 if (i < 0) return;
 if (A.active.length >= PACKA_MAX_ACTIVE) {
  return notify("Tu as déjà " + PACKA_MAX_ACTIVE +
   " missions en cours. Termine-en une d'abord.", true);
 }
 const m = A.offers.splice(i, 1)[0];
 m.status = "active";
 m.deadlineDay = (g.day || 1) + m.deadlineDays;
 /* L'objectif reste adapté : si l'état a bougé, on recale la base
    sans changer la cible promise. */
 A.active.push(m);
 packaJournal("✅ Mission acceptée : « " + m.title + " » — " +
  m.objectiveText + " Échéance : jour " + m.deadlineDay + ".");
 packaMediaReact("mission-accept", m);
 save(); render();
 notify("Mission acceptée : " + m.title);
}

function packaRefuse(id) {
 const A = packaEnsure();
 const i = A.offers.findIndex(m => m.id === id);
 if (i < 0) return;
 const m = A.offers.splice(i, 1)[0];
 A.stats.refused++;
 A.stats.streak = 0;
 const rng = packaNextRng();
 let consequence = "sans conséquence notable";
 if (rng() < 0.55) {
  const repLoss = Math.round(packaBetween(rng, 0.5, 2.5) * 10) / 10;
  g.reputation = clamp(g.reputation - repLoss);
  consequence = m.actorName + " est déçu(e) : réputation −" + repLoss;
  packaActorRelation(m, -packaInt(rng, 3, 9));
 }
 packaJournal("🚫 Mission refusée : « " + m.title + " » (" +
  consequence + ").");
 packaMaybeChain(m, "refused", rng);
 packaRefillOffers();
 save(); render();
 notify("Mission refusée (" + consequence + ").");
}

function packaActorRelation(m, delta) {
 if (!g.life) return;
 if (m.actorKind === "personnage") {
  const p = g.life.people.find(x => String(x.id) === m.ref);
  if (p) p.relation = clamp(p.relation + delta, -100, 100);
 } else if (m.actorKind === "pays" && m.ref) {
  const d = lifeDiplo(m.ref);
  d.relation = clamp(d.relation + delta, -100, 100);
 } else if (m.actorKind === "famille" && g.life.family.partner) {
  g.life.family.partner.relation = clamp(
   g.life.family.partner.relation + delta, -100, 100);
 }
}

function packaMaybeChain(m, outcome, rng) {
 const A = packaEnsure();
 rng = rng || packaNextRng();
 const chance = outcome === "done" ? 0.6 :
  outcome === "failed" ? 0.5 : 0.35;
 if (rng() > chance) return null;
 if (A.offers.length >= PACKA_MAX_OFFERS + 1) return null;
 const next = packaGenerateMission({
  chainId: m.chainId || m.id,
  chainStep: (m.chainStep || 0) + 1,
  actorName: rng() < 0.7 ? m.actorName : null,
  place: rng() < 0.5 ? m.place : null
 });
 if (!next) return null;
 A.offers.push(next);
 A.stats.chains++;
 packaJournal("🔗 Suite de l'histoire : « " + next.title +
  " » (chapitre " + (next.chainStep + 1) + ") — " +
  next.objectiveText);
 return next;
}

function packaCompleteMission(m) {
 const A = packaEnsure();
 g.cash += m.rewardCash;
 g.reputation = clamp(g.reputation + m.rewardRep);
 A.stats.done++;
 A.stats.streak++;
 A.stats.bestStreak = Math.max(A.stats.bestStreak, A.stats.streak);
 packaActorRelation(m, 6 + m.difficulty);
 packaJournal("🏆 Mission réussie : « " + m.title + " » ! +" +
  money(m.rewardCash) + ", réputation +" + m.rewardRep +
  ". Série de victoires : " + A.stats.streak + ".");
 packaHeadline("🏆 " + g.player + " relève le défi « " + m.title +
  " » : " + m.actorName + " salue publiquement l'exploit.", "positif");
 packaMediaReact("mission-done", m);
 packaMaybeChain(m, "done");
}

function packaFailMission(m, expired) {
 const A = packaEnsure();
 g.reputation = clamp(g.reputation - m.failRep);
 A.stats[expired ? "expired" : "failed"]++;
 A.stats.streak = 0;
 packaActorRelation(m, -(5 + m.difficulty));
 packaJournal((expired ? "⏳ Mission expirée" : "💥 Mission échouée") +
  " : « " + m.title + " ». " + m.actorName +
  " ne cache pas sa déception (réputation −" + m.failRep + ").");
 packaMediaReact("mission-failed", m);
 packaMaybeChain(m, "failed");
}

function packaChallenge() {
 const A = packaEnsure();
 if (A.active.length >= PACKA_MAX_ACTIVE) {
  return notify("Termine d'abord une mission en cours.", true);
 }
 const m = packaGenerateMission({ challenge: true });
 if (!m) return notify("Aucun défi disponible pour l'instant.", true);
 A.stats.challenges++;
 m.status = "active";
 m.deadlineDay = (g.day || 1) + m.deadlineDays;
 A.active.push(m);
 packaJournal("🔥 DÉFI relevé : « " + m.title + " » — " +
  m.objectiveText + " Récompense doublée ou presque : " +
  money(m.rewardCash) + ".");
 save(); render();
 notify("🔥 Défi accepté : " + m.title);
}

/* ---------- Événements mondiaux génératifs ---------- */
const PACKA_EVENT_TYPES = [
 { id: "crise", icon: "📉", name: "Crise financière", bad: true,
  causes: ["des banques fragilisées par des crédits risqués",
   "l'éclatement d'une bulle spéculative",
   "une panique boursière partie d'une rumeur"],
  fx: { market: -0.012, competition: 0.006, cash: -0.6, buzz: -0.8 } },
 { id: "boom", icon: "🚀", name: "Boom économique", bad: false,
  causes: ["une vague d'investissements étrangers",
   "la découverte d'un gisement prometteur",
   "un accord commercial historique"],
  fx: { market: 0.012, competition: 0.004, cash: 0.5, buzz: 0.7 } },
 { id: "pandemie", icon: "🦠", name: "Épidémie mondiale", bad: true,
  causes: ["un virus respiratoire qui se propage par les aéroports",
   "une souche grippale particulièrement virulente"],
  fx: { market: -0.009, happiness: -0.25, cash: -0.4, buzz: -0.6,
   popMood: -0.4 } },
 { id: "guerre-commerciale", icon: "⚔️", name: "Guerre commerciale",
  bad: true,
  causes: ["des droits de douane punitifs entre grandes puissances",
   "un embargo surprise sur les matières premières"],
  fx: { market: -0.007, competition: 0.01, relation: -0.5, cash: -0.35 } },
 { id: "percee-tech", icon: "💡", name: "Percée technologique",
  bad: false,
  causes: ["une avancée majeure en intelligence artificielle",
   "une batterie révolutionnaire bon marché",
   "un procédé industriel qui divise les coûts par deux"],
  fx: { market: 0.008, competition: 0.007, buzz: 0.9, cash: 0.3 } },
 { id: "catastrophe", icon: "🌪️", name: "Catastrophe naturelle",
  bad: true,
  causes: ["des inondations exceptionnelles",
   "un séisme de magnitude 6,8", "une tempête tropicale dévastatrice"],
  fx: { market: -0.008, happiness: -0.3, cash: -0.7, popMood: -0.6,
   buzz: -0.5 } },
 { id: "secheresse", icon: "☀️", name: "Sécheresse prolongée", bad: true,
  causes: ["des pluies absentes depuis des mois",
   "une canicule record qui assèche les récoltes"],
  fx: { market: -0.006, cash: -0.4, popMood: -0.35 } },
 { id: "flambee-prix", icon: "🔥", name: "Flambée des prix", bad: true,
  causes: ["le pétrole qui s'envole après une tension régionale",
   "une pénurie de céréales sur les marchés mondiaux"],
  fx: { market: -0.007, happiness: -0.2, cash: -0.45, buzz: -0.7 } },
 { id: "greve", icon: "✊", name: "Grève générale", bad: true,
  causes: ["des syndicats qui réclament une hausse des salaires",
   "un conflit social dans les transports"],
  fx: { market: -0.006, happiness: -0.15, cash: -0.3, buzz: -0.4 } },
 { id: "sommet", icon: "🤝", name: "Sommet diplomatique", bad: false,
  causes: ["des chefs d'État qui cherchent un terrain d'entente",
   "une médiation internationale réussie"],
  fx: { relation: 0.6, market: 0.005, buzz: 0.5 } },
 { id: "cyberattaque", icon: "🛡️", name: "Cyberattaque massive",
  bad: true,
  causes: ["un groupe de pirates qui vise les banques",
   "une faille critique découverte dans les réseaux"],
  fx: { market: -0.006, cash: -0.5, buzz: -0.8, reputation: -0.15 } },
 { id: "festival", icon: "🎉", name: "Festival mondial", bad: false,
  causes: ["une coupe du monde de football",
   "un festival culturel qui attire des millions de visiteurs"],
  fx: { market: 0.009, happiness: 0.25, buzz: 1.0, cash: 0.35 } },
 { id: "migration", icon: "🧳", name: "Vague de migration", bad: false,
  causes: ["des familles qui cherchent une vie meilleure",
   "des travailleurs attirés par les villes dynamiques"],
  fx: { popMood: 0.2, market: 0.004, happiness: -0.05 } },
 { id: "penurie-energie", icon: "⚡", name: "Crise énergétique",
  bad: true,
  causes: ["un gazoduc endommagé", "des barrages à sec",
   "une centrale majeure à l'arrêt"],
  fx: { market: -0.008, cash: -0.55, happiness: -0.2, popMood: -0.3 } },
 { id: "accord", icon: "📜", name: "Accord commercial majeur",
  bad: false,
  causes: ["des négociations secrètes enfin conclues",
   "une zone de libre-échange élargie"],
  fx: { market: 0.01, relation: 0.5, cash: 0.4, buzz: 0.4 } },
 { id: "election-etrangere", icon: "🗳️", name: "Élection surprise à l'étranger",
  bad: false,
  causes: ["un outsider qui remporte le scrutin",
   "un gouvernement renversé par les urnes"],
  fx: { relation: -0.2, market: -0.003, buzz: 0.3 } }
];
const PACKA_EVENT_CHOICES = {
 bad: [
  { label: "Investir pour amortir le choc", cost: 1.2,
   desc: "Tu dépenses pour protéger tes activités : effets réduits de moitié, réputation en hausse si ça marche.",
   success: 0.72, dampen: 0.5, rep: 2.5, buzz: 8 },
  { label: "Communiquer et rassurer", cost: 0.45,
   desc: "Conférence de presse et messages publics : le buzz peut repartir, ou se retourner contre toi.",
   success: 0.58, dampen: 0.8, rep: 1.5, buzz: 14 },
  { label: "Ne rien faire, attendre", cost: 0,
   desc: "Tu laisses passer la tempête : gratuit, mais l'événement frappe de plein fouet.",
   success: 1, dampen: 1, rep: -1, buzz: -4 }
 ],
 good: [
  { label: "Miser gros pour en profiter", cost: 1.4,
   desc: "Tu investis massivement pour surfer sur la vague : gains amplifiés si le vent tient.",
   success: 0.66, dampen: 1.7, rep: 2, buzz: 10 },
  { label: "Profiter prudemment", cost: 0.4,
   desc: "Petit investissement ciblé : bénéfice modéré, risque faible.",
   success: 0.85, dampen: 1.25, rep: 1, buzz: 6 },
  { label: "Observer sans bouger", cost: 0,
   desc: "Tu regardes les autres en profiter. Aucun risque, aucun bonus.",
   success: 1, dampen: 1, rep: 0, buzz: 0 }
 ]
};

function packaGenerateEvent() {
 const A = packaEnsure();
 for (let attempt = 0; attempt < 40; attempt++) {
  const rng = packaNextRng();
  /* Le type est influencé par l'état : marché extrême, tensions,
     ville fragile… le monde réagit à ta partie. */
  const weighted = PACKA_EVENT_TYPES.map(t => {
   let w = 1;
   if (t.id === "crise" && g.market > 1.25) w += 1.6;
   if (t.id === "boom" && g.market < 0.85) w += 1.2;
   if (t.id === "greve" && g.workers >= 8) w += 1;
   if (t.id === "cyberattaque" && g.tech && g.tech.ais.length) w += 1.2;
   if (t.id === "percee-tech" && g.tech && g.tech.ais.length) w += 1.2;
   if (t.id === "migration" && g.population &&
       g.population.attractiveness > 65) w += 1.4;
   if (t.id === "catastrophe" && g.city.lots.length >= 6) w += 0.8;
   if (A.events.some(e => e.typeId === t.id)) w *= 0.15;
   return { t, w };
  });
  const total = weighted.reduce((s, x) => s + x.w, 0);
  let roll = rng() * total, type = weighted[0].t;
  for (const x of weighted) { roll -= x.w; if (roll <= 0) { type = x.t; break; } }

  const actors = packaActors();
  const countries = actors.filter(a => a.kind === "pays");
  const country = countries.length ? packaPick(rng, countries) : null;
  const place = country && rng() < 0.7 ? country.name :
   packaPick(rng, packaPlaces(rng));
  const cause = packaPick(rng, type.causes);
  const magnitude = packaInt(rng, 1, 5);
  const duration = packaInt(rng, 5, 12) + magnitude * packaInt(rng, 2, 6);
  const title = type.icon + " " + type.name + " — " + place;
  const sig = packaHash([type.id, place, cause, magnitude,
   duration].join("|"));
  if (A.seen.includes(sig)) continue;
  packaRegisterSeen(sig);
  const choices = PACKA_EVENT_CHOICES[type.bad ? "bad" : "good"]
   .map((c, i) => ({
    label: c.label, desc: c.desc,
    cost: packaRoundNice(packaWealthUnit() * c.cost * magnitude * 0.6),
    success: Math.round(Math.min(0.95, Math.max(0.3,
     c.success + packaBetween(rng, -0.07, 0.07))) * 100) / 100,
    dampen: c.dampen, rep: c.rep, buzz: c.buzz, idx: i
   }));
  return {
   id: A.counter, sig, typeId: type.id, bad: type.bad,
   icon: type.icon, title, place, cause,
   countryRef: country ? country.ref : "",
   magnitude, duration,
   startDay: g.day || 1, endDay: (g.day || 1) + duration,
   fx: type.fx, choices, dampen: 1, choiceMade: -1,
   choiceExpiresDay: (g.day || 1) + 4,
   text: "À " + place + ", " + cause + ". Ampleur " +
    magnitude + "/5, effets attendus pendant environ " +
    duration + " jours sur l'économie, la population, " +
    "la diplomatie et les médias."
  };
 }
 return null;
}

function packaSpawnEvent() {
 const A = packaEnsure();
 if (A.events.length >= PACKA_MAX_EVENTS) return null;
 const ev = packaGenerateEvent();
 if (!ev) return null;
 A.events.push(ev);
 A.stats.eventsSeen++;
 A.lastEventDay = g.day || 1;
 packaJournal("🌍 ÉVÉNEMENT MONDIAL : " + ev.title + ". " + ev.text);
 packaHeadline(ev.icon + " " + ev.title + " : " + ev.cause + ".",
  ev.bad ? "negatif" : "positif");
 packaMediaReact("event", ev);
 return ev;
}

function packaEventChoice(eventId, idx) {
 const A = packaEnsure();
 const ev = A.events.find(e => e.id === eventId);
 if (!ev || ev.choiceMade >= 0) return;
 const choice = (ev.choices || [])[idx];
 if (!choice) return;
 if (g.cash < choice.cost) {
  return notify("Trésorerie insuffisante : " +
   money(choice.cost) + " nécessaires.", true);
 }
 g.cash -= choice.cost;
 ev.choiceMade = idx;
 const rng = packaNextRng();
 const success = rng() < choice.success;
 if (success) {
  ev.dampen = choice.dampen;
  g.reputation = clamp(g.reputation + choice.rep);
  if (A.media) A.media.buzz = clamp(A.media.buzz + choice.buzz, -100, 100);
  packaJournal("🎯 Réponse à « " + ev.title + " » : " + choice.label +
   " — ça fonctionne ! Effets " +
   (ev.bad ? "réduits" : "amplifiés") + ", réputation " +
   (choice.rep >= 0 ? "+" : "") + choice.rep + ".");
  packaHeadline("🎯 " + g.player + " réagit à « " + ev.title +
   " » : les observateurs saluent la décision.", "positif");
 } else {
  ev.dampen = ev.bad ? 1.25 : 0.6;
  g.reputation = clamp(g.reputation - 2);
  if (A.media) A.media.buzz = clamp(A.media.buzz - 10, -100, 100);
  packaJournal("💥 Réponse à « " + ev.title + " » : " + choice.label +
   " — ça se retourne contre toi. " + money(choice.cost) +
   " dépensés pour rien, les médias s'en donnent à cœur joie.");
  packaHeadline("💥 Le pari de " + g.player + " face à « " +
   ev.title + " » tourne mal : les réseaux sociaux se déchaînent.",
   "negatif");
  A.stats.scandals++;
 }
 save(); render();
 notify(success ? "Ta réponse fonctionne !" :
  "Ta réponse se retourne contre toi…", !success);
}

function packaApplyEventDaily(ev) {
 const k = ev.magnitude * ev.dampen;
 const fx = ev.fx || {};
 if (fx.market) g.market = clamp(g.market + fx.market * k * 0.22, 0.5, 1.8);
 if (fx.competition) {
  g.competition = clamp(g.competition + fx.competition * k * 0.22, 0.6, 2);
 }
 if (fx.cash) g.cash += Math.round(packaWealthUnit() * fx.cash * k * 0.06);
 if (fx.happiness) g.happiness = clamp(g.happiness + fx.happiness * k * 0.3);
 if (fx.reputation) g.reputation = clamp(g.reputation + fx.reputation * k * 0.3);
 const A = packaEnsure();
 if (fx.buzz && A.media) {
  A.media.buzz = clamp(A.media.buzz + fx.buzz * k * 0.25, -100, 100);
 }
 if (fx.popMood && g.population && g.population.districts) {
  for (const d of g.population.districts) {
   d.mood = clamp(d.mood + fx.popMood * k * 0.35);
  }
 }
 if (fx.relation && ev.countryRef && g.life) {
  const d = lifeDiplo(ev.countryRef);
  d.relation = clamp(d.relation + fx.relation * k * 0.3, -100, 100);
  const m = getMarket(ev.countryRef);
  if (m) {
   m.stability = clamp(m.stability + fx.relation * k * 0.2, 15, 100);
   m.demand = clamp(m.demand + (ev.bad ? -0.3 : 0.3) * k, 35, 200);
  }
 }
}

/* ---------- Médias et réseaux sociaux ---------- */
const PACKA_OUTLET_KINDS = [
 ["📰", "journal"], ["📺", "chaîne TV"], ["📻", "radio"],
 ["🌐", "site d'info"], ["🎙️", "podcast"], ["📱", "média social"]
];
const PACKA_OUTLET_A = ["Le Phare", "L'Écho", "La Voix", "Le Soleil",
 "L'Horizon", "Le Tambour", "La Gazette", "L'Aube", "Le Miroir",
 "La Tribune"];
const PACKA_OUTLET_B = ["de Lomé", "du Golfe", "des Savanes",
 "de la Côte", "du Peuple", "des Affaires", "du Matin", "Libre",
 "Nouvelle", "d'Afrique"];
const PACKA_INFLUENCER_NICHES = ["business", "humour", "tech",
 "musique", "sport", "mode", "cuisine", "voyage"];
const PACKA_CAMPAIGNS = [
 { id: "pub-locale", icon: "📣", name: "Publicité locale",
  cost: 0.7, desc: "Affiches, radio et réseaux de " + "ta ville.",
  lock: null },
 { id: "influenceur", icon: "🤳", name: "Partenariat influenceur",
  cost: 1.3, desc: "Un influenceur parle de toi à ses abonnés. Résultat très incertain.",
  lock: null },
 { id: "presse", icon: "🎤", name: "Conférence de presse",
  cost: 0.5, desc: "Tu réponds aux journalistes en direct. Idéal quand le buzz est négatif.",
  lock: null },
 { id: "sponsoring", icon: "🏟️", name: "Sponsoring d'événement",
  cost: 2.6, desc: "Ton nom partout pendant un grand événement.",
  lock: () => g.reputation >= 40 || (g.nation && g.nation.founded),
  lockText: "Réputation 40+ ou nation fondée" },
 { id: "viral", icon: "🔥", name: "Campagne virale réseaux sociaux",
  cost: 1.8, desc: "Un contenu pensé pour exploser. Peut aussi faire un flop monumental.",
  lock: () => g.products.length > 0 ||
   (g.tech && g.tech.ais.length > 0),
  lockText: "Un produit ou une IA à promouvoir" }
];

function packaMediaEnsure(A) {
 if (A.media && Array.isArray(A.media.outlets) &&
     Array.isArray(A.media.influencers)) return A.media;
 const rng = packaRng((A.seed || 1) + 777);
 const used = new Set();
 const outlets = [];
 for (let i = 0; i < 5; i++) {
  let name = packaPick(rng, PACKA_OUTLET_A) + " " +
   packaPick(rng, PACKA_OUTLET_B);
  let guard = 0;
  while (used.has(name) && guard++ < 10) {
   name = packaPick(rng, PACKA_OUTLET_A) + " " +
    packaPick(rng, PACKA_OUTLET_B);
  }
  used.add(name);
  const kind = PACKA_OUTLET_KINDS[i % PACKA_OUTLET_KINDS.length];
  outlets.push({
   name, icon: kind[0], kind: kind[1],
   audience: packaInt(rng, 8000, 900000),
   bias: Math.round(packaBetween(rng, -0.8, 0.8) * 100) / 100,
   credibility: packaInt(rng, 35, 95),
   mood: packaInt(rng, 35, 65)
  });
 }
 const influencers = [];
 for (let i = 0; i < 4; i++) {
  const first = (typeof LIFE_FIRST_NAMES !== "undefined") ?
   packaPick(rng, LIFE_FIRST_NAMES) : "Alex";
  influencers.push({
   name: first + " " + packaPick(rng,
    ["Officiel", "Le Boss", "TV", "228", "La Star", "Sans Filtre"]),
   niche: packaPick(rng, PACKA_INFLUENCER_NICHES),
   followers: packaInt(rng, 15000, 2400000),
   relation: packaInt(rng, -10, 40)
  });
 }
 A.media = { buzz: 0, outlets, influencers, lastScandalDay: 0 };
 return A.media;
}

function packaMediaReact(kind, subject) {
 const A = packaEnsure();
 const M = A.media;
 const rng = packaNextRng();
 if (kind === "mission-done") {
  M.buzz = clamp(M.buzz + packaBetween(rng, 4, 11), -100, 100);
 } else if (kind === "mission-failed") {
  M.buzz = clamp(M.buzz - packaBetween(rng, 3, 9), -100, 100);
 } else if (kind === "mission-accept") {
  M.buzz = clamp(M.buzz + packaBetween(rng, 0, 3), -100, 100);
 } else if (kind === "event" && subject) {
  M.buzz = clamp(M.buzz + (subject.bad ? -1 : 1) *
   subject.magnitude * packaBetween(rng, 0.8, 2), -100, 100);
 }
 for (const o of M.outlets) {
  o.mood = clamp(o.mood + o.bias * 2 +
   (M.buzz > 0 ? 1.5 : M.buzz < 0 ? -1.5 : 0) +
   packaBetween(rng, -3, 3));
 }
}

function packaCampaignCost(c) {
 return packaRoundNice(packaWealthUnit() * c.cost);
}
function packaCampaign(id) {
 const A = packaEnsure();
 const c = PACKA_CAMPAIGNS.find(x => x.id === id);
 if (!c) return null;
 if (c.lock && !c.lock()) {
  notify("🔒 " + c.name + " : " + c.lockText + ".", true);
  return null;
 }
 const today = g.day || 1;
 if ((A.campaignUntil[id] || 0) > today) {
  notify("Campagne déjà récente : réessaie dans " +
   (A.campaignUntil[id] - today) + " jour(s).", true);
  return null;
 }
 const cost = packaCampaignCost(c);
 if (g.cash < cost) {
  notify("Trésorerie insuffisante : " + money(cost) + " nécessaires.", true);
  return null;
 }
 g.cash -= cost;
 A.campaignUntil[id] = today + 7;
 A.stats.campaigns++;
 const rng = packaNextRng();
 const M = A.media;
 /* Résultat incertain : réputation, buzz et crédibilité des
    médias tirent la probabilité, jamais de garantie. */
 const pSuccess = Math.min(0.9, Math.max(0.15,
  0.45 + (g.reputation - 50) / 250 + M.buzz / 400 +
  (id === "presse" && M.buzz < 0 ? 0.18 : 0)));
 const roll = rng();
 let outcome;
 if (roll < pSuccess * 0.35) outcome = "viral";
 else if (roll < pSuccess) outcome = "succes";
 else if (roll < pSuccess + 0.32) outcome = "tiède";
 else outcome = "flop";
 const power = { viral: 3, "succes": 1.6, "tiède": 0.5, flop: -1.2 }[outcome];
 const buzzDelta = Math.round(power * packaBetween(rng, 6, 13));
 const repDelta = Math.round(power * packaBetween(rng, 0.8, 2.2) * 10) / 10;
 M.buzz = clamp(M.buzz + buzzDelta, -100, 100);
 g.reputation = clamp(g.reputation + repDelta);
 if (power > 0) {
  A.boostUntil = today + packaInt(rng, 4, 10);
  A.boostPower = Math.max(A.boostPower, power * 0.012);
  g.market = clamp(g.market + power * 0.02, 0.5, 1.8);
  const ais = (g.tech && g.tech.ais) || [];
  for (const ai of ais) {
   if (ai.published) {
    ai.subscribers += Math.round(power * packaBetween(rng, 5, 40));
   }
  }
  if (g.nation && g.nation.founded) {
   g.nation.popularity = clamp(g.nation.popularity + power * 0.8);
  }
 }
 if (outcome === "viral") A.stats.virals++;
 if (outcome === "flop") A.stats.scandals++;
 const outlet = packaPick(rng, M.outlets);
 const inf = packaPick(rng, M.influencers);
 const texts = {
  viral: "🔥 VIRAL ! La campagne « " + c.name + " » de " + g.company +
   " explose sur les réseaux : " + inf.name + " la partage à ses " +
   inf.followers.toLocaleString("fr-FR") + " abonnés. Buzz +" +
   buzzDelta + ", réputation +" + repDelta + ".",
  "succes": "📈 La campagne « " + c.name + " » fonctionne : " +
   outlet.name + " en parle en bien. Buzz +" + buzzDelta +
   ", réputation +" + repDelta + ", ventes stimulées quelques jours.",
  "tiède": "😐 La campagne « " + c.name + " » passe presque inaperçue. " +
   money(cost) + " dépensés pour un buzz de +" + buzzDelta + ".",
  flop: "💥 FLOP : la campagne « " + c.name + " » se retourne contre " +
   g.company + ". " + inf.name + " se moque publiquement du contenu. " +
   "Buzz " + buzzDelta + ", réputation " + repDelta + "."
 };
 packaHeadline(texts[outcome],
  power > 0 ? "positif" : outcome === "flop" ? "negatif" : "neutre");
 packaJournal(texts[outcome] + " (coût : " + money(cost) + ")");
 save(); render();
 notify(texts[outcome], outcome === "flop");
 return { outcome, cost, buzzDelta, repDelta };
}

function packaMediaDaily() {
 const A = packaEnsure();
 const M = A.media;
 const rng = packaNextRng();
 /* Le buzz retombe vers ce que vaut vraiment ta réputation. */
 const target = (g.reputation - 50) * 0.9;
 M.buzz = clamp(M.buzz + (target - M.buzz) * 0.045 +
  packaBetween(rng, -1.6, 1.6), -100, 100);
 /* Effets réels : demande, popularité, tendance des IA. */
 g.market = clamp(g.market + M.buzz * 0.00012, 0.5, 1.8);
 if (A.boostUntil >= (g.day || 1) && A.boostPower > 0) {
  g.market = clamp(g.market + A.boostPower * 0.15, 0.5, 1.8);
 } else {
  A.boostPower = 0;
 }
 if (g.nation && g.nation.founded && g.nation.president) {
  g.nation.popularity = clamp(
   g.nation.popularity + M.buzz * 0.004);
 }
 for (const o of M.outlets) {
  o.mood = clamp(o.mood + (50 + M.buzz * 0.35 + o.bias * 18 - o.mood) *
   0.05 + packaBetween(rng, -1.5, 1.5));
  o.audience = Math.max(1000, Math.round(
   o.audience * (1 + packaBetween(rng, -0.004, 0.006))));
 }
 for (const inf of M.influencers) {
  inf.followers = Math.max(1000, Math.round(
   inf.followers * (1 + packaBetween(rng, -0.003, 0.008))));
  inf.relation = clamp(inf.relation + packaBetween(rng, -0.6, 0.6) +
   M.buzz * 0.004, -100, 100);
 }

 /* Les médias réagissent à tes actions récentes. */
 const snap = packaSnapshot();
 const prev = A.snapshot || snap;
 const outlet = packaPick(rng, M.outlets);
 const inf = packaPick(rng, M.influencers);
 if (snap.products > prev.products) {
  packaHeadline("🆕 " + outlet.name + " : « " + g.company +
   " lance un nouveau produit, les clients de " + g.city.name +
   " sont curieux. »", "positif");
  M.buzz = clamp(M.buzz + 3, -100, 100);
 } else if (snap.lots > prev.lots) {
  packaHeadline("🏗️ " + outlet.name + " salue le nouveau bâtiment de " +
   g.city.name + " financé par " + g.player + ".", "positif");
  M.buzz = clamp(M.buzz + 2.5, -100, 100);
 } else if (snap.ais > prev.ais) {
  packaHeadline("🤖 " + inf.name + " teste la nouvelle IA de " +
   g.company + " devant ses " +
   inf.followers.toLocaleString("fr-FR") + " abonnés.", "positif");
  M.buzz = clamp(M.buzz + 4, -100, 100);
 } else if (snap.cash < prev.cash - packaWealthUnit() * 4 &&
            g.cash < 0) {
  packaHeadline("⚠️ " + outlet.name + " s'inquiète des finances de " +
   g.company + " : trésorerie dans le rouge.", "negatif");
  M.buzz = clamp(M.buzz - 5, -100, 100);
 }
 A.snapshot = snap;

 /* Scandale ou buzz spontané, selon ton état. */
 const scandalP = 0.006 + (g.reputation < 30 ? 0.012 : 0) +
  (g.debt > packaWealthUnit() * 6 ? 0.008 : 0) +
  (g.stress > 80 ? 0.006 : 0);
 const viralP = 0.006 + (g.reputation > 65 ? 0.008 : 0) +
  (M.buzz > 35 ? 0.008 : 0);
 const roll = rng();
 if (roll < scandalP) {
  const subjects = [
   "un ancien employé accuse " + g.company + " de promesses non tenues",
   "une vidéo gênante de " + g.player + " circule sur les réseaux",
   "des clients se plaignent publiquement de la qualité des produits",
   inf.name + " critique violemment " + g.company + " en direct"
  ];
  packaHeadline("😱 SCANDALE : " + packaPick(rng, subjects) + ". " +
   outlet.name + " enquête.", "negatif");
  M.buzz = clamp(M.buzz - packaBetween(rng, 10, 22), -100, 100);
  g.reputation = clamp(g.reputation - packaBetween(rng, 1, 3.5));
  A.stats.scandals++;
  A.media.lastScandalDay = g.day || 1;
 } else if (roll < scandalP + viralP) {
  const subjects = [
   "un client filme son achat chez " + g.company + " et la vidéo explose",
   inf.name + " recommande " + g.company + " sans être payé",
   outlet.name + " classe " + g.player + " parmi les entrepreneurs à suivre"
  ];
  packaHeadline("🌟 BUZZ : " + packaPick(rng, subjects) + ".", "positif");
  M.buzz = clamp(M.buzz + packaBetween(rng, 9, 20), -100, 100);
  g.reputation = clamp(g.reputation + packaBetween(rng, 0.8, 2.5));
  g.market = clamp(g.market + 0.03, 0.5, 1.8);
  A.stats.virals++;
 }
}

/* ---------- Vie autonome quotidienne (Moteur du Monde) ---------- */
function packaDaily() {
 if (!g) return;
 const A = packaEnsure();
 const today = g.day || 1;
 const offline = !!globalThis.__dominiaOffline;
 const rng = packaNextRng();

 /* Événements : naissance, effets quotidiens, fin. */
 const eventP = 0.05 + (Math.abs(g.market - 1) > 0.3 ? 0.02 : 0);
 if (A.events.length < PACKA_MAX_EVENTS &&
     today - A.lastEventDay >= 4 && rng() < eventP) {
  packaSpawnEvent();
 }
 for (const ev of [...A.events]) {
  packaApplyEventDaily(ev);
  if (ev.choiceMade < 0 && today > ev.choiceExpiresDay) {
   ev.choiceMade = 2;
   packaJournal("⌛ Tu n'as pas réagi à « " + ev.title +
    " » : l'événement suit son cours sans toi.");
  }
  if (today >= ev.endDay) {
   A.events = A.events.filter(e => e !== ev);
   packaJournal("🌤️ Fin de l'événement « " + ev.title +
    " » après " + ev.duration + " jours. Le monde passe à autre chose… " +
    "jusqu'au prochain choc.");
   packaHeadline("🌤️ " + ev.title + " : retour progressif à la normale.",
    "neutre");
   /* L'issue d'un événement engendre souvent une mission. */
   if (rng() < 0.55 && A.offers.length <= PACKA_MAX_OFFERS) {
    const m = packaGenerateMission({ place: ev.place });
    if (m) {
     A.offers.push(m);
     packaJournal("🎯 Conséquence de « " + ev.title +
      " » : nouvelle mission « " + m.title + " ».");
    }
   }
  }
 }

 /* Médias : buzz, scandales, réactions aux actions. */
 packaMediaDaily();

 /* Missions : propositions, expirations, progression.
    Pendant l'absence hors ligne, les délais sont gelés :
    Samuel ne perd jamais une mission parce qu'il dormait. */
 if (offline) {
  for (const m of A.offers) m.offerExpiresDay++;
  for (const m of A.active) m.deadlineDay++;
 } else {
  for (const m of [...A.offers]) {
   if (today > m.offerExpiresDay) {
    A.offers = A.offers.filter(x => x !== m);
    A.stats.expired++;
    let note = "sans conséquence";
    if (rng() < 0.4) {
     g.reputation = clamp(g.reputation - 0.8);
     packaActorRelation(m, -4);
     note = m.actorName + " s'impatiente (réputation −0,8)";
    }
    packaJournal("⌛ Proposition expirée : « " + m.title +
     " » (" + note + "). D'autres occasions viendront, différentes.");
   }
  }
  for (const m of [...A.active]) {
   if (packaMissionDone(m)) {
    A.active = A.active.filter(x => x !== m);
    packaCompleteMission(m);
   } else if (today > m.deadlineDay) {
    A.active = A.active.filter(x => x !== m);
    packaFailMission(m, true);
   }
  }
 }
 if (A.offers.length < PACKA_MAX_OFFERS &&
     today - A.lastOfferDay >= 1) {
  packaRefillOffers(true);
 }
}

/* ---------- Interface contextuelle et désaturée ---------- */
function packaInjectCss() {
 if (packaCssDone) return;
 packaCssDone = true;
 const style = document.createElement("style");
 style.id = "packaCss";
 style.textContent = `
  .packa-card{border-color:#2b6b5c!important;
   background:linear-gradient(160deg,#10263d,#0d1d30)}
  .packa-mission{border:1px solid var(--line);border-radius:14px;
   padding:13px;margin:10px 0;background:#0e1c30}
  .packa-mission h3{margin-bottom:5px}
  .packa-meta{display:flex;gap:6px;flex-wrap:wrap;margin:7px 0}
  .packa-pill{padding:3px 9px;border-radius:999px;font-size:11px;
   background:#13233c;border:1px solid #29435f;color:#d8e7fa}
  .packa-pill.hot{background:#3a2a16;border-color:#8a6425;color:#ffd98a}
  .packa-pill.bad{background:#3a1a22;border-color:#7a3444;color:#ffb3bc}
  .packa-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:9px}
  .packa-actions button{min-height:44px}
 `;
 document.head.appendChild(style);
}
function packaDaysLeft(m) {
 return Math.max(0, m.deadlineDay - (g.day || 1));
}
function packaMissionHtml(m, mode) {
 const defs = packaMetricDefs();
 const fmt = m.metric === "relation" ?
  (n => Math.round(n) + "/100") :
  (defs[m.metric] ? defs[m.metric].fmt : (n => Math.round(n)));
 const cur = packaMetricValue(m);
 const pct = Math.round(packaMissionProgress(m) * 100);
 return `<div class="packa-mission">
  <h3>${m.challenge ? "🔥 " : "🎯 "}${esc(m.title)}
   ${m.chainStep ? `<span class="tag">Chapitre ${m.chainStep + 1}</span>` : ""}</h3>
  <p>${esc(m.story)}</p>
  <p><b>Objectif :</b> ${esc(m.objectiveText)}</p>
  <div class="packa-meta">
   <span class="packa-pill">👤 ${esc(m.actorName)} · ${esc(m.actorRole)}</span>
   <span class="packa-pill">📍 ${esc(m.place)}</span>
   <span class="packa-pill">⭐ Difficulté ${m.difficulty}/10</span>
   <span class="packa-pill">🏆 ${money(m.rewardCash)} · réputation +${m.rewardRep}</span>
   ${mode === "active" ?
    `<span class="packa-pill ${packaDaysLeft(m) <= 3 ? "hot" : ""}">
     ⏳ ${packaDaysLeft(m)} jour(s) restant(s)</span>` :
    `<span class="packa-pill">⏳ Réponds sous ${Math.max(0,
     m.offerExpiresDay - (g.day || 1))} jour(s) · délai ${m.deadlineDays} jours</span>`}
  </div>
  ${mode === "active" ? `
   <div class="between"><small>${esc(m.label)} : ${fmt(cur)} / ${fmt(m.target)}</small>
   <b>${pct} %</b></div>
   <div class="bar"><i style="width:${pct}%"></i></div>` : ""}
  <div class="packa-actions">
   ${mode === "offer" ? `
    <button onclick="packaAccept(${m.id})">✅ Accepter</button>
    <button class="secondary" onclick="packaRefuse(${m.id})">Refuser</button>` :
    `<button class="secondary" onclick="go('${m.page}')">Y travailler →</button>`}
  </div>
 </div>`;
}
function packaEventHtml(ev) {
 const left = Math.max(0, ev.endDay - (g.day || 1));
 const choices = ev.choices || [];
 return `<div class="packa-mission">
  <h3>${esc(ev.title)}</h3>
  <p>${esc(ev.text)}</p>
  <div class="packa-meta">
   <span class="packa-pill ${ev.bad ? "bad" : "hot"}">
    Ampleur ${ev.magnitude}/5</span>
   <span class="packa-pill">⏳ Encore ${left} jour(s)</span>
   <span class="packa-pill">📍 ${esc(ev.place)}</span>
  </div>
  ${ev.choiceMade < 0 ? `
   <p><b>Comment réagis-tu ?</b>
   <small class="muted">Réponds sous ${Math.max(0,
    ev.choiceExpiresDay - (g.day || 1))} jour(s), sinon l'événement
   suivra son cours sans toi.</small></p>
   ${choices.map((c, i) => `
    <div class="item">
     <b>${esc(c.label)}</b>
     ${c.cost ? `<span class="gold"> — ${money(c.cost)}</span>` :
      `<span class="muted"> — gratuit</span>`}
     <br><small>${esc(c.desc)}
     Chance de réussite estimée : ${Math.round(c.success * 100)} %.</small>
     <div class="packa-actions">
      <button ${g.cash < c.cost ? "disabled" : ""}
       onclick="packaEventChoice(${ev.id},${i})">Choisir</button>
     </div>
    </div>`).join("")}` :
   `<p class="muted">Ta réponse est en cours d'effet sur l'événement.</p>`}
 </div>`;
}
function packaEventsCard() {
 const A = packaEnsure();
 packaInjectCss();
 return `<div class="card packa-card" style="margin-top:15px">
  <h3>🌍 Événements mondiaux en cours</h3>
  ${A.events.length ? A.events.map(packaEventHtml).join("") :
   `<p class="muted">Le monde est calme pour l'instant… mais il ne
   le reste jamais longtemps. Crises, booms, épidémies, percées
   technologiques : tout peut arriver, jamais deux fois pareil.</p>`}
 </div>`;
}
function packaMediaCard() {
 const A = packaEnsure();
 const M = A.media;
 packaInjectCss();
 const buzz = Math.round(M.buzz);
 return `<div class="card packa-card" style="margin-top:15px">
  <h3>📺 Médias &amp; réseaux sociaux</h3>
  <div class="between"><small>Buzz autour de ${esc(g.company)}</small>
   <b class="${buzz >= 0 ? "green" : "red"}">${buzz >= 0 ? "+" : ""}${buzz}</b></div>
  <div class="bar"><i style="width:${clamp((buzz + 100) / 2)}%"></i></div>
  <p class="muted">Le buzz influence la demande, tes ventes,
  les abonnés de tes IA et ta popularité. Il réagit à tes actions,
  aux événements et aux missions.</p>
  <h3 style="margin-top:12px">Campagnes de communication</h3>
  <p class="muted">Résultat incertain, comme dans la vraie vie :
  viral, correct, tiède… ou flop.</p>
  ${PACKA_CAMPAIGNS.map(c => {
   const locked = c.lock && !c.lock();
   const cost = packaCampaignCost(c);
   const cooldown = (A.campaignUntil[c.id] || 0) - (g.day || 1);
   return `<div class="item">
    <b>${c.icon} ${c.name}</b>
    <span class="gold"> — ${money(cost)}</span>
    <br><small>${esc(c.desc)}</small>
    ${locked ? `<br><small class="muted">🔒 ${esc(c.lockText)}</small>` : ""}
    ${cooldown > 0 ? `<br><small class="muted">⏳ Disponible dans
     ${cooldown} jour(s)</small>` : ""}
    <div class="packa-actions">
     <button ${locked || cooldown > 0 || g.cash < cost ? "disabled" : ""}
      onclick="packaCampaign('${c.id}')">Lancer la campagne</button>
    </div>
   </div>`;
  }).join("")}
  <details class="desat-fold" style="margin-top:12px">
   <summary>📰 Journaux, chaînes et influenceurs qui parlent de toi</summary>
   <div class="desat-fold-body">
    ${M.outlets.map(o => `<div class="item">
     <b>${o.icon} ${esc(o.name)}</b>
     <small class="muted">· ${esc(o.kind)} · audience
     ${o.audience.toLocaleString("fr-FR")} · crédibilité
     ${o.credibility}/100 · humeur envers toi ${Math.round(o.mood)}/100</small>
    </div>`).join("")}
    ${M.influencers.map(inf => `<div class="item">
     <b>🤳 ${esc(inf.name)}</b>
     <small class="muted">· ${esc(inf.niche)} ·
     ${inf.followers.toLocaleString("fr-FR")} abonnés · relation
     ${Math.round(inf.relation)}</small>
    </div>`).join("")}
   </div>
  </details>
  <details class="desat-fold">
   <summary>🗞️ Derniers titres</summary>
   <div class="desat-fold-body">
    ${A.headlines.slice(0, 12).map(h => `<div class="item">
     <small class="blue">JOUR ${h.day}</small>
     <div>${esc(h.text)}</div></div>`).join("") ||
     "<p class='muted'>Pas encore de titre : agis, le monde regarde.</p>"}
   </div>
  </details>
 </div>`;
}
function packaHomeCard() {
 const A = packaEnsure();
 packaInjectCss();
 const pendingEvent = A.events.find(e => e.choiceMade < 0);
 const buzz = Math.round(A.media.buzz);
 return `<div class="card packa-card" style="margin-bottom:15px">
  <div class="between">
   <h3>🎯 Missions &amp; monde vivant</h3>
   <span class="tag">Série 🔥 ${A.stats.streak} · Buzz ${buzz >= 0 ? "+" : ""}${buzz}</span>
  </div>
  ${pendingEvent ? `<p>🌍 <b>${esc(pendingEvent.title)}</b> —
   ta réponse est attendue !</p>` :
   A.active.length ? `<p>🎯 ${A.active.length} mission(s) en cours :
   « ${esc(A.active[0].title)} » à
   ${Math.round(packaMissionProgress(A.active[0]) * 100)} %.</p>` :
   A.offers.length ? `<p>🎯 ${A.offers.length} mission(s) te sont
   proposées, générées à partir de ta partie du moment.</p>` :
   `<p>Le monde prépare tes prochaines missions…</p>`}
  <div class="row">
   <button onclick="go('missions')">Voir missions, événements et médias</button>
   <button class="secondary" onclick="packaChallenge()">🔥 Défi immédiat</button>
  </div>
 </div>`;
}
function packaLockedDomains() {
 const locks = [];
 if (!(g.tech && g.tech.ais.some(a => a.published))) {
  locks.push("🤖 Missions abonnés IA : publie une intelligence artificielle");
 }
 if (!g.nation.founded) {
  locks.push("🏛️ Missions de nation : fonde ta nation");
 }
 if (g.world && g.world.markets.filter(m => m.open).length < 2) {
  locks.push("🌍 Missions diplomatiques avancées : ouvre un marché étranger");
 }
 if (g.population && g.population.count < 80) {
  locks.push("🏘️ Missions entreprises locales : 80 habitants");
 }
 return locks;
}
function packaMissionsView() {
 const A = packaEnsure();
 packaInjectCss();
 const locks = packaLockedDomains();
 return `
 <div class="hero">
  <span class="tag">🎯 MODE DÉFIS · MONDE VIVANT</span>
  <h1 style="margin-top:10px">Missions générées par ta partie</h1>
  <p>Jamais deux fois les mêmes : chaque mission naît de tes
  personnages, tes quartiers, tes pays, tes chiffres du moment.
  Réussis, et l'histoire continue ; refuse ou échoue, et le monde
  s'en souvient aussi.</p>
  <div class="packa-meta">
   <span class="packa-pill">🏆 Réussies : ${A.stats.done}</span>
   <span class="packa-pill">🔥 Série : ${A.stats.streak}
    (record ${A.stats.bestStreak})</span>
   <span class="packa-pill">⭐ Difficulté actuelle :
    ${packaDifficulty()}/10</span>
   <span class="packa-pill">🌍 Événements vécus :
    ${A.stats.eventsSeen}</span>
   <span class="packa-pill">🔗 Chapitres enchaînés :
    ${A.stats.chains}</span>
  </div>
  <div class="row">
   <button onclick="packaChallenge()">🔥 Lancer un défi immédiat
    (plus dur, mieux payé)</button>
  </div>
 </div>

 <div class="card packa-card" style="margin-top:15px">
  <h3>🎯 Tes missions</h3>
  ${A.active.length ? `<h3 style="margin-top:8px">En cours</h3>` +
   A.active.map(m => packaMissionHtml(m, "active")).join("") : ""}
  ${A.offers.length ? `<h3 style="margin-top:8px">Propositions
   (acceptables ou refusables)</h3>` +
   A.offers.map(m => packaMissionHtml(m, "offer")).join("") :
   `<p class="muted">Aucune proposition pour l'instant : laisse
   passer un jour, le monde t'en préparera de nouvelles, différentes.</p>`}
  ${locks.length ? `<p class="muted" style="margin-top:10px">
   🔒 À débloquer :<br>${locks.map(esc).join("<br>")}</p>` : ""}
 </div>

 <details class="desat-fold" style="margin-top:15px" ${A.events.some(e => e.choiceMade < 0) ? "open" : ""}>
  <summary>🌍 Événements mondiaux (${A.events.length} en cours)</summary>
  <div class="desat-fold-body">${packaEventsCard()}</div>
 </details>

 <details class="desat-fold">
  <summary>📺 Médias, buzz et campagnes</summary>
  <div class="desat-fold-body">${packaMediaCard()}</div>
 </details>

 <details class="desat-fold">
  <summary>📖 Journal des missions et du monde</summary>
  <div class="desat-fold-body"><div class="card">
   ${A.journal.slice(0, 30).map(x => `<div class="item">
    <small class="blue">JOUR ${x.day}</small>
    <div>${esc(x.text)}</div></div>`).join("") ||
    "<p class='muted'>Ton histoire commence…</p>"}
  </div></div>
 </details>`;
}

/* ---------- Validation sauvegarde (attaques rejetées) ---------- */
function packaHasDangerousKey(obj, depth) {
 if (!obj || typeof obj !== "object" || depth > 7) return false;
 for (const k of Object.keys(obj)) {
  if (k === "__proto__" || k === "constructor" || k === "prototype") {
   return true;
  }
  if (packaHasDangerousKey(obj[k], depth + 1)) return true;
 }
 return false;
}
function packaValidMission(m) {
 const num = x => typeof x === "number" && Number.isFinite(x) &&
  Math.abs(x) < 1e15;
 const str = x => typeof x === "string" && x.length <= 2000;
 if (!m || typeof m !== "object" || Array.isArray(m)) return false;
 if (!["title", "story", "objectiveText", "metric", "domain",
  "page", "label", "actorName", "actorRole", "actorKind", "place",
  "causeId", "sig", "status"].every(k => str(m[k]))) return false;
 if (!["id", "baseline", "target", "difficulty", "chainId",
  "chainStep", "createdDay", "offerExpiresDay", "deadlineDay",
  "deadlineDays", "rewardCash", "rewardRep", "failRep"]
  .every(k => num(m[k]))) return false;
 if (typeof m.down !== "boolean" ||
     typeof m.challenge !== "boolean") return false;
 if (m.rewardCash < 0 || m.rewardCash > 1e12) return false;
 if (!["offer", "active"].includes(m.status)) return false;
 return true;
}
function packaValidEvent(e) {
 const num = x => typeof x === "number" && Number.isFinite(x) &&
  Math.abs(x) < 1e12;
 const str = x => typeof x === "string" && x.length <= 2000;
 if (!e || typeof e !== "object" || Array.isArray(e)) return false;
 if (!["sig", "typeId", "icon", "title", "place", "cause",
  "countryRef", "text"].every(k => str(e[k]))) return false;
 if (!["id", "magnitude", "duration", "startDay", "endDay",
  "dampen", "choiceMade", "choiceExpiresDay"].every(k => num(e[k]))) {
  return false;
 }
 if (typeof e.bad !== "boolean") return false;
 if (!e.fx || typeof e.fx !== "object" || Array.isArray(e.fx)) return false;
 if (!Object.values(e.fx).every(num)) return false;
 if (e.choices !== undefined) {
  if (!Array.isArray(e.choices) || e.choices.length > 6) return false;
  if (!e.choices.every(c => c && str(c.label) && str(c.desc) &&
   ["cost", "success", "dampen", "rep", "buzz"].every(k => num(c[k])) &&
   c.cost >= 0 && c.cost <= 1e12)) return false;
 }
 return true;
}
function packaValid(A) {
 if (A === undefined || A === null) return true;
 if (!A || typeof A !== "object" || Array.isArray(A)) return false;
 if (packaHasDangerousKey(A, 0)) return false;
 const num = x => typeof x === "number" && Number.isFinite(x);
 if (!num(A.seed) || !num(A.counter)) return false;
 if (!Array.isArray(A.offers) || A.offers.length > 20 ||
     !A.offers.every(packaValidMission)) return false;
 if (!Array.isArray(A.active) || A.active.length > 20 ||
     !A.active.every(packaValidMission)) return false;
 if (!Array.isArray(A.events) || A.events.length > 10 ||
     !A.events.every(packaValidEvent)) return false;
 if (!Array.isArray(A.journal) || A.journal.length > 300 ||
     !A.journal.every(x => x && num(x.day) &&
      typeof x.text === "string" && x.text.length <= 2000)) return false;
 if (!Array.isArray(A.headlines) || A.headlines.length > 300 ||
     !A.headlines.every(x => x && num(x.day) &&
      typeof x.text === "string" && x.text.length <= 2000)) return false;
 if (!Array.isArray(A.seen) || A.seen.length > 2000 ||
     !A.seen.every(x => typeof x === "string" && x.length <= 100)) {
  return false;
 }
 if (!A.stats || typeof A.stats !== "object" ||
     !Object.values(A.stats).every(num)) return false;
 if (A.media !== null && A.media !== undefined) {
  const M = A.media;
  if (!M || typeof M !== "object" || !num(M.buzz)) return false;
  if (!Array.isArray(M.outlets) || M.outlets.length > 20 ||
      !M.outlets.every(o => o && typeof o.name === "string" &&
       o.name.length <= 200 && num(o.audience) && num(o.bias) &&
       num(o.credibility) && num(o.mood))) return false;
  if (!Array.isArray(M.influencers) || M.influencers.length > 20 ||
      !M.influencers.every(i => i && typeof i.name === "string" &&
       i.name.length <= 200 && num(i.followers) && num(i.relation))) {
   return false;
  }
 }
 return true;
}

/* ---------- Intégration au moteur ---------- */
const packaPrevRender = render;
const packaPrevDashboard = dashboard;
const packaPrevSettings = settingsView;
const packaPrevValidSave = validSave;
const packaPrevSave = save;
const packaPrevNewGame = newGame;
const packaPrevTechSimulateDay = techSimulateDay;
const packaPrevNewsView = newsView;
const packaPrevWorldOverview = worldOverview;

techSimulateDay = function () {
 packaPrevTechSimulateDay();
 try { packaDaily(); } catch (e) { /* jamais bloquer le jeu */ }
};

dashboard = function () {
 packaEnsure();
 if (!packaEnsure().offers.length && !packaEnsure().active.length) {
  packaRefillOffers(true);
 }
 return packaHomeCard() + packaPrevDashboard();
};

newsView = function () {
 packaEnsure();
 return packaPrevNewsView() + packaMediaCard();
};

worldOverview = function () {
 packaEnsure();
 return packaPrevWorldOverview() + packaEventsCard();
};

settingsView = function () {
 const A = packaEnsure();
 return packaPrevSettings() + `
 <div class="card" style="margin-top:15px">
  <h3>🎯 Monde vivant génératif (Pack A)</h3>
  <p>Événements mondiaux, médias et missions sont générés à partir
  de ta partie : jamais deux fois les mêmes. Missions réussies :
  ${A.stats.done} · série record : ${A.stats.bestStreak} ·
  événements vécus : ${A.stats.eventsSeen} · campagnes :
  ${A.stats.campaigns}.</p>
  <button onclick="go('missions')">Ouvrir les missions et défis</button>
 </div>`;
};

save = function () {
 if (g) packaEnsure();
 return packaPrevSave();
};

validSave = function (data) {
 try {
  if (!packaPrevValidSave(data)) return false;
  return packaValid(data ? data.packa : undefined);
 } catch (e) {
  return false;
 }
};

newGame = function () {
 packaPrevNewGame();
 if (g) {
  const A = packaEnsure();
  packaRefillOffers(true);
  packaJournal("🎯 Le monde vivant s'éveille : des missions " +
   "uniques, nées de ta partie, t'attendent dans l'onglet Missions.");
  save();
  render();
 }
};

(function packaInsertPage() {
 const idx = pages.findIndex(p => p[0] === "settings");
 const at = idx >= 0 ? idx : pages.length;
 pages.splice(at, 0, ["missions", "🎯 Missions"]);
 if (typeof POP_CATEGORIES !== "undefined") {
  const plus = POP_CATEGORIES.find(c => c[0] === "plus");
  if (plus && !plus[3].includes("missions")) {
   plus[3].unshift("missions");
  }
 }
})();

render = function () {
 if (!g) { packaPrevRender(); return; }
 packaEnsure();
 if (page !== "missions") {
  packaPrevRender();
 } else {
  page = "home";
  try { packaPrevRender(); } finally { page = "missions"; }
  const content = document.querySelector(".content");
  if (content) {
   content.innerHTML =
    (saveWarning ?
     `<div class="notice">Sauvegarde locale indisponible.</div>` : "") +
    packaMissionsView();
   /* Espace libre en bas : le filigrane ne recouvre rien. */
   const safe = document.createElement("div");
   safe.className = "ui-bottom-safe";
   safe.setAttribute("aria-hidden", "true");
   content.appendChild(safe);
  }
  const buttons = document.querySelectorAll("nav button");
  buttons.forEach((button, i) => {
   button.classList.toggle("active",
    pages[i] && pages[i][0] === "missions");
  });
  if (typeof popSelectCategory === "function") {
   try { popSelectCategory("accueil"); } catch (e) {}
  }
 }
 /* Pastille discrète dans la bannière : missions + événement. */
 try {
  const hud = document.querySelector("header .pop-hud");
  if (hud && !hud.querySelector(".packa-pill-hud")) {
   const A = packaEnsure();
   const pending = A.events.some(e => e.choiceMade < 0);
   const pill = document.createElement("span");
   pill.className = "pop-pill packa-pill-hud";
   pill.title = "Missions en cours et propositions";
   pill.textContent = "🎯 " + A.active.length + "/" + A.offers.length +
    (pending ? " · 🌍 !" : "");
   hud.appendChild(pill);
  }
 } catch (e) {}
};

/* Gestionnaires appelés depuis le HTML. */
window.packaAccept = packaAccept;
window.packaRefuse = packaRefuse;
window.packaChallenge = packaChallenge;
window.packaCampaign = packaCampaign;
window.packaEventChoice = packaEventChoice;

/* ============================================================
   PACK A — AJOUTS DE SAMUEL (2026-12-25, même jour)
   1. Créations non prédéfinies : produits / IA / projets
      générés procéduralement (état, marché, personnages),
      proposés dans l'assistant guidé une étape à la fois.
   2. Concurrents partout : rivaux autonomes qui créent leurs
      IA et produits, copient, contre-attaquent, recrutent,
      attaquent dans les médias, proposent des rachats.
   3. Gouvernement autonome et lois générées selon le contexte,
      délais d'application, effets réels, lobbying / conformité
      / contestation, journal officiel.
   4. IA auto-améliorante : accès « internet / auto-amélioration »
      accordé ou retiré par Samuel à chaque IA (assistant guidé),
      recherches quotidiennes incertaines, capacités nouvelles
      générées, chemin vers les robots humanoïdes (fondation
      pour le pack D). Honnêteté : c'est une simulation dans le
      jeu, pas un vrai accès à internet.
   Principe : rien d'écrit au préalable, génération contextuelle
   partout, signatures anti-doublon partagées avec les missions.
   ============================================================ */

function packaExtEnsure() {
 const A = packaEnsure();
 if (!A.ext || typeof A.ext !== "object" || Array.isArray(A.ext)) {
  A.ext = {
   ideas: { day: 0, product: [], ai: [], project: [] },
   rivals: {}, rivalJournal: [], buyout: null,
   laws: [], lawJournal: [], lastLawDay: 0,
   projects: [],
   robotics: { progress: 0, level: 0, unlocked: false },
   stats: { rivalCreations: 0, rivalActions: 0, lawsSeen: 0,
    creationsMade: 0, aiBreakthroughs: 0, aiIncidents: 0,
    projectsDone: 0 }
  };
 }
 const X = A.ext;
 if (!X.ideas || typeof X.ideas !== "object") {
  X.ideas = { day: 0, product: [], ai: [], project: [] };
 }
 for (const k of ["product", "ai", "project"]) {
  if (!Array.isArray(X.ideas[k])) X.ideas[k] = [];
 }
 if (!X.rivals || typeof X.rivals !== "object") X.rivals = {};
 if (!Array.isArray(X.rivalJournal)) X.rivalJournal = [];
 if (!Array.isArray(X.laws)) X.laws = [];
 if (!Array.isArray(X.lawJournal)) X.lawJournal = [];
 if (!Array.isArray(X.projects)) X.projects = [];
 if (!X.robotics || typeof X.robotics !== "object") {
  X.robotics = { progress: 0, level: 0, unlocked: false };
 }
 if (!X.stats || typeof X.stats !== "object") X.stats = {};
 for (const k of ["rivalCreations", "rivalActions", "lawsSeen",
  "creationsMade", "aiBreakthroughs", "aiIncidents", "projectsDone"]) {
  if (!Number.isFinite(X.stats[k])) X.stats[k] = 0;
 }
 /* Personnalités des rivaux, générées une fois puis persistantes. */
 if (g.world && Array.isArray(g.world.rivals)) {
  const rng = packaRng(A.seed + 4242);
  const personalities = ["agressif", "prudent", "visionnaire",
   "opportuniste", "copieur", "charmeur médiatique", "obsédé des prix",
   "obsédé de la qualité"];
  for (const r of g.world.rivals) {
   if (!X.rivals[r.name]) {
    X.rivals[r.name] = {
     personality: packaPick(rng, personalities),
     aggression: packaInt(rng, 20, 90),
     ais: [], products: [], lastActionDay: 0
    };
   }
   const R = X.rivals[r.name];
   if (!Array.isArray(R.ais)) R.ais = [];
   if (!Array.isArray(R.products)) R.products = [];
  }
 }
 /* Champs auto-amélioration sur chaque IA de Samuel. */
 if (g.tech && Array.isArray(g.tech.ais)) {
  for (const ai of g.tech.ais) {
   if (typeof ai.autoImprove !== "boolean") ai.autoImprove = false;
   if (!Array.isArray(ai.capabilities)) ai.capabilities = [];
   if (!Number.isFinite(ai.researchProgress)) ai.researchProgress = 0;
   if (!Number.isFinite(ai.drift)) ai.drift = 0;
  }
 }
 return X;
}
function packaExtJournal(text) {
 packaJournal(text);
}
function packaRivalJournal(text) {
 const X = packaExtEnsure();
 X.rivalJournal.unshift({ day: g.day || 1, text: String(text).slice(0, 400) });
 X.rivalJournal = X.rivalJournal.slice(0, 80);
 if (g.life && Array.isArray(g.life.rivalJournal)) {
  g.life.rivalJournal.unshift({ week: g.week, text });
  g.life.rivalJournal = g.life.rivalJournal.slice(0, 60);
 }
}
function packaLawJournal(text) {
 const X = packaExtEnsure();
 X.lawJournal.unshift({ day: g.day || 1, text: String(text).slice(0, 500) });
 X.lawJournal = X.lawJournal.slice(0, 80);
 log(text);
}

/* ---------- 1. Créations procédurales ---------- */
const PACKA_NAME_A = ["Nova", "Kora", "Zena", "Togo", "Sika", "Astra",
 "Vela", "Ondo", "Mira", "Kavi", "Sole", "Nia", "Dolo", "Eben", "Faro",
 "Gama", "Hilo", "Ivo", "Jara", "Lumo"];
const PACKA_NAME_B = ["X", "Plus", "Go", "Max", "Lite", "Pro", "One",
 "Air", "Flow", "Hub", "Lab", "Box", "Wave", "Star", "Prime"];
const PACKA_PRODUCT_FEATURES = {
 mode: ["tissu respirant local", "motifs wax revisités",
  "coupe ajustable", "matière recyclée", "édition limitée artisanale",
  "protection solaire intégrée"],
 food: ["recette traditionnelle revisitée", "ingrédients 100 % locaux",
  "conservation longue sans frigo", "format familial économique",
  "épices du marché de Lomé", "version enrichie en protéines"],
 tech: ["batterie longue durée", "fonctionne sans internet",
  "écran lisible en plein soleil", "double SIM intégrée",
  "recharge solaire", "assistant vocal en français"],
 beauty: ["beurre de karité pur", "formule pour peaux sensibles",
  "parfum naturel d'hibiscus", "format voyage",
  "ingrédients du terroir", "effet éclat en 7 jours"],
 game: ["mode multijoueur local", "héros inspirés de contes africains",
  "fonctionne sur petit téléphone", "tournois entre quartiers",
  "graphismes colorés", "niveaux générés chaque jour"],
 farm: ["semences adaptées à la sécheresse", "irrigation économe",
  "engrais organique local", "récolte rapide",
  "protection naturelle contre les insectes", "kit pour débutants"]
};
const PACKA_AI_CAPABILITIES = [
 ["comprendre", "les dialectes locaux", "même avec du bruit de fond"],
 ["résumer", "les longues réunions", "en 5 points clairs"],
 ["traduire", "les documents officiels", "sans perdre le sens juridique"],
 ["détecter", "les fraudes sur les paiements mobiles", "en temps réel"],
 ["conseiller", "les petits commerçants", "sur leurs prix du jour"],
 ["composer", "des chansons originales", "dans le style demandé"],
 ["diagnostiquer", "les pannes courantes", "à partir d'une simple photo"],
 ["planifier", "les tournées de livraison", "en évitant les embouteillages"],
 ["enseigner", "les mathématiques", "avec des exemples du quotidien"],
 ["surveiller", "les cultures par satellite", "et alerter avant la sécheresse"],
 ["négocier", "avec les fournisseurs", "dans les limites fixées"],
 ["écrire", "des scénarios de drama", "qui tiennent en haleine"]
];
function packaGenName(rng, taken) {
 for (let i = 0; i < 30; i++) {
  const name = packaPick(rng, PACKA_NAME_A) +
   (rng() < 0.6 ? packaPick(rng, PACKA_NAME_B) : "") +
   (rng() < 0.35 ? " " + packaInt(rng, 2, 99) : "");
  if (!taken || !taken.includes(name)) return name;
 }
 return packaPick(rng, PACKA_NAME_A) + " " + packaInt(rng, 100, 999);
}
function packaGenerateCreation(kind) {
 const A = packaEnsure();
 packaExtEnsure();
 for (let attempt = 0; attempt < 50; attempt++) {
  const rng = packaNextRng();
  const causes = packaCauses();
  const cause = packaPick(rng, causes);
  const actors = packaActors();
  const actor = packaPick(rng, actors);
  const place = packaPick(rng, packaPlaces(rng));
  let creation = null;

  if (kind === "product") {
   /* Secteur influencé par le marché et ton catalogue actuel. */
   const sectorKeys = Object.keys(sectors);
   const owned = new Set(g.products.map(p => p.sector));
   const weighted = sectorKeys.map(k => ({
    k, w: 1 + (owned.has(k) ? 0.4 : 1.1) +
     (g.sector === k ? 0.8 : 0) + (g.market > 1.1 ? 0.3 : 0)
   }));
   const total = weighted.reduce((s, x) => s + x.w, 0);
   let roll = rng() * total, sector = sectorKeys[0];
   for (const x of weighted) { roll -= x.w; if (roll <= 0) { sector = x.k; break; } }
   const features = [];
   const pool = [...PACKA_PRODUCT_FEATURES[sector]];
   for (let i = 0; i < 2 && pool.length; i++) {
    features.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
   }
   const quality = packaInt(rng, 35, 92);
   const base = sectors[sector];
   const price = packaRoundNice(base.price *
    packaBetween(rng, 0.75, 1.7) * (0.7 + quality / 110));
   creation = {
    kind, name: packaGenName(rng, g.products.map(p => p.name)),
    sector, quality, price, features,
    pitch: sectors[sector].icon + " " + base.name + " · " +
     features.join(" · ") + ". Idée née parce que " + cause.text +
     " ; " + actor.name + " (" + actor.role + ") en parlait à " +
     place + ".",
    novelty: packaInt(rng, 40, 99)
   };
  } else if (kind === "ai") {
   const specKeys = Object.keys(TECH_SPECIALTIES);
   const ownedSpecs = new Set(((g.tech && g.tech.ais) || [])
    .map(a => a.specialty));
   const fresh = specKeys.filter(k => !ownedSpecs.has(k));
   const specialty = (fresh.length && rng() < 0.65) ?
    packaPick(rng, fresh) : packaPick(rng, specKeys);
   const cap = packaPick(rng, PACKA_AI_CAPABILITIES);
   const capability = cap[0] + " " + cap[1] + " " + cap[2];
   creation = {
    kind,
    name: packaGenName(rng, ((g.tech && g.tech.ais) || []).map(a => a.name)) +
     (rng() < 0.5 ? "AI" : ""),
    specialty, capability,
    price: packaRoundNice(packaBetween(rng, 800, 6000)),
    mode: rng() < 0.7 ? "both" : "publish",
    pitch: TECH_SPECIALTIES[specialty].icon + " " +
     TECH_SPECIALTIES[specialty].name + " capable de " + capability +
     ". Parce que " + cause.text + " ; demande repérée à " + place +
     " par " + actor.name + ".",
    novelty: packaInt(rng, 40, 99)
   };
  } else {
   const types = [
    ["centre de formation", "🏫"], ["marché couvert", "🏬"],
    ["atelier de transformation", "🏭"], ["studio de contenu", "🎬"],
    ["ferme urbaine", "🌱"], ["clinique mobile", "🚑"],
    ["hub logistique", "🚚"], ["espace de coworking", "💼"],
    ["parc solaire communautaire", "☀️"], ["académie de code", "💻"],
    ["hôtel d'affaires", "🏨"], ["usine d'eau potable", "💧"]
   ];
   const [type, icon] = packaPick(rng, types);
   const cost = packaRoundNice(packaWealthUnit() *
    packaBetween(rng, 2, 9));
   const days = packaInt(rng, 14, 60);
   const roi = packaBetween(rng, 0.12, 0.85);
   creation = {
    kind, name: icon + " " + type[0].toUpperCase() + type.slice(1) +
     " « " + packaGenName(rng, []) + " »",
    place, cost, days,
    returnTotal: packaRoundNice(cost * (1 + roi)),
    pitch: "À " + place + ", avec " + actor.name + " (" + actor.role +
     ") comme partenaire local. Parce que " + cause.text +
     ". Investissement " + money(cost) + ", retour estimé " +
     money(packaRoundNice(cost * (1 + roi))) + " sur " + days +
     " jours (incertain, comme tout projet réel).",
    novelty: packaInt(rng, 40, 99)
   };
  }
  const sig = packaHash(["creation", kind, creation.name,
   creation.sector || creation.specialty || creation.place,
   creation.pitch].join("|"));
  if (A.seen.includes(sig)) continue;
  packaRegisterSeen(sig);
  creation.sig = sig;
  creation.createdDay = g.day || 1;
  return creation;
 }
 return null;
}
function packaIdeas(kind) {
 const X = packaExtEnsure();
 const today = g.day || 1;
 if (X.ideas.day !== today || !X.ideas[kind].length) {
  if (X.ideas.day !== today) {
   X.ideas = { day: today, product: [], ai: [], project: [] };
  }
  while (X.ideas[kind].length < 3) {
   const c = packaGenerateCreation(kind);
   if (!c) break;
   X.ideas[kind].push(c);
  }
 }
 return X.ideas[kind];
}
function packaCreateIdeaProduct(idx) {
 const X = packaExtEnsure();
 const idea = packaIdeas("product")[idx];
 if (!idea) return;
 const fee = idea.quality * 500;
 if (g.cash < fee) {
  return notify("Capital insuffisant : développement " + money(fee), true);
 }
 g.cash -= fee;
 g.products.push({
  id: g.nextId++, name: idea.name, sector: idea.sector,
  quality: idea.quality, price: idea.price,
  cost: unitCost(idea.sector, idea.quality),
  stock: 0, sold: 0, last: 0, auto: false
 });
 X.ideas.product.splice(idx, 1);
 X.stats.creationsMade++;
 log("💡 Produit né d'une idée générée : " + idea.name + " (" +
  idea.features.join(", ") + ").");
 packaMediaReact("mission-accept", null);
 save(); render();
 notify("📦 " + idea.name + " créé ! Lance la production.");
}
function packaCreateIdeaAi(idx) {
 const X = packaExtEnsure();
 const idea = packaIdeas("ai")[idx];
 if (!idea) return;
 const T = techEnsure();
 const cost = techCreateCost() + TECH_PUBLISH_FEE;
 if (g.cash < cost) {
  return notify("Trésorerie insuffisante : " + money(cost), true);
 }
 g.cash -= techCreateCost();
 const research = (g.world && g.world.research) ?
  g.world.research.level || 0 : 0;
 const ai = {
  id: T.nextAiId++, name: idea.name, specialty: idea.specialty,
  level: 1, quality: clamp(24 + research * 3 + idea.novelty / 8, 10, 75),
  published: false, internal: idea.mode === "both",
  price: idea.price, downloads: 0, subscribers: 0, rating: 3.6,
  totalRevenue: 0, createdDay: g.day, trend: 0, bug: 0,
  lastDownloads: 0, lastSubsDelta: 0, lastDayRevenue: 0,
  autoImprove: false, capabilities: [idea.capability],
  researchProgress: 0, drift: 0
 };
 T.ais.push(ai);
 X.ideas.ai.splice(idx, 1);
 X.stats.creationsMade++;
 techLog("💡 IA née d'une idée générée : " + ai.name + ", capable de " +
  idea.capability + ".");
 save();
 techPublishAi(ai.id);
}
function packaStartProject(idx) {
 const X = packaExtEnsure();
 const idea = packaIdeas("project")[idx];
 if (!idea) return;
 if (g.cash < idea.cost) {
  return notify("Trésorerie insuffisante : " + money(idea.cost), true);
 }
 g.cash -= idea.cost;
 X.projects.push({
  name: idea.name, place: idea.place, cost: idea.cost,
  returnTotal: idea.returnTotal, daysLeft: idea.days,
  totalDays: idea.days,
  daily: Math.round(idea.returnTotal / idea.days),
  startedDay: g.day || 1
 });
 X.ideas.project.splice(idx, 1);
 X.stats.creationsMade++;
 packaJournal("🏗️ Projet lancé : " + idea.name + " à " + idea.place +
  " (" + money(idea.cost) + " investis, retour estimé " +
  money(idea.returnTotal) + " sur " + idea.days + " jours).");
 save(); render();
 notify("🏗️ Projet lancé : " + idea.name);
}

/* Assistant guidé : idées générées fraîches à chaque ouverture,
   une étape à la fois, jamais la même liste. */
let packaWizardIdeas = [];
const packaPrevWizardStart = reaWizardStart;
const packaPrevWizardSteps = reaWizardSteps;
const packaPrevWizardPick = reaWizardPick;
const packaPrevWizardFinish = reaWizardFinish;
const packaPrevWizardRender = reaWizardRender;

reaWizardStart = function (kind) {
 if (kind === "product" || kind === "ai") {
  packaWizardIdeas = [];
  for (let i = 0; i < 3; i++) {
   const c = packaGenerateCreation(kind);
   if (c) packaWizardIdeas.push(c);
  }
 }
 packaPrevWizardStart(kind);
};
reaWizardSteps = function (kind) {
 if (kind === "packaAiAuto") {
  const ais = (g.tech && g.tech.ais) || [];
  return [
   { key: "aiId", title: "Quelle IA veux-tu autoriser (ou non) à s'auto-améliorer ?",
    type: "choice",
    choices: ais.map(a => [String(a.id),
     "🤖 " + a.name + " · qualité " + Math.round(a.quality) +
     "/100 · auto-amélioration " + (a.autoImprove ? "ACTIVÉE" : "désactivée")]) },
   { key: "grant",
    title: "Accès « internet / auto-amélioration » pour cette IA ? (simulation dans le jeu, pas de vrai internet)",
    type: "choice", choices: [
     ["on", "🌐 Autoriser : elle recherchera seule chaque jour, progressera peut-être, avec coûts et risques (dérives, bugs, régulation)"],
     ["off", "🔒 Retirer l'accès : elle ne s'améliorera plus toute seule"]] },
   { key: "recap", title: "Récapitulatif", type: "recap",
    recap: d => {
     const ai = ais.find(a => String(a.id) === d.aiId);
     return "🤖 <b>" + esc(ai ? ai.name : "?") + "</b><br>" +
      (d.grant === "on" ?
       "🌐 Auto-amélioration AUTORISÉE : recherches quotidiennes " +
       "simulées, capacités nouvelles possibles, coûts de calcul " +
       "chaque jour, risques de dérive et de sanctions si une loi " +
       "IA est en vigueur." :
       "🔒 Auto-amélioration RETIRÉE : l'IA reste sous ton " +
       "contrôle direct, sans recherche autonome.");
    } }
  ];
 }
 const steps = packaPrevWizardSteps(kind);
 if ((kind === "product" || kind === "ai") && packaWizardIdeas.length) {
  const ideaStep = {
   key: "idea",
   title: kind === "product" ?
    "💡 Idées générées pour ta partie du moment — laquelle te parle ?" :
    "💡 Idées d'IA générées pour ta partie du moment — laquelle te parle ?",
   type: "choice",
   choices: packaWizardIdeas.map((c, i) =>
    ["idea" + i, "✨ " + c.name + " — " + c.pitch])
    .concat([["regen", "🔄 D'autres idées, encore différentes"],
     ["libre", "✋ Non merci, je crée à ma façon, question par question"]])
  };
  const guarded = steps.map(s => {
   if (s.key === "recap") return s;
   const prevWhen = s.when;
   return Object.assign({}, s, {
    when: d => d.idea === "libre" && (!prevWhen || prevWhen(d))
   });
  });
  return [ideaStep].concat(guarded);
 }
 return steps;
};
reaWizardPick = function (value) {
 if (!reaWizard) return;
 const steps = reaWizardVisibleSteps();
 const step = steps[reaWizard.step];
 if (step && step.key === "idea") {
  if (value === "regen") {
   packaWizardIdeas = [];
   for (let i = 0; i < 3; i++) {
    const c = packaGenerateCreation(reaWizard.kind);
    if (c) packaWizardIdeas.push(c);
   }
   delete reaWizard.data.idea;
   reaWizardRender();
   return;
  }
  packaPrevWizardPick(value);
  if (value.startsWith("idea")) {
   const idea = packaWizardIdeas[Number(value.slice(4))];
   if (idea) {
    if (reaWizard.kind === "product") {
     Object.assign(reaWizard.data, {
      name: idea.name, sector: idea.sector,
      quality: idea.quality, price: idea.price
     });
    } else {
     Object.assign(reaWizard.data, {
      name: idea.name, specialty: idea.specialty,
      mode: idea.mode, price: idea.price
     });
    }
   }
  }
  return;
 }
 packaPrevWizardPick(value);
};
reaWizardFinish = function () {
 if (reaWizard && reaWizard.kind === "packaAiAuto") {
  const d = reaWizard.data;
  const ai = ((g.tech && g.tech.ais) || [])
   .find(a => String(a.id) === d.aiId);
  if (!ai) return reaWizardError("Choisis une IA.");
  ai.autoImprove = d.grant === "on";
  packaJournal(ai.autoImprove ?
   "🌐 " + ai.name + " est autorisée à s'auto-améliorer " +
   "(recherches simulées dans le jeu, chaque jour, avec coûts " +
   "et risques)." :
   "🔒 Accès d'auto-amélioration retiré à " + ai.name + ".");
  reaWizardClose();
  save(); render();
  notify(ai.autoImprove ?
   "🌐 " + ai.name + " va rechercher et s'améliorer seule." :
   "🔒 " + ai.name + " ne s'améliorera plus seule.");
  return;
 }
 packaPrevWizardFinish();
 /* Si l'IA vient d'une idée générée, elle naît avec sa capacité. */
 if (g.tech && g.tech.ais.length) {
  const ai = g.tech.ais[g.tech.ais.length - 1];
  const idea = packaWizardIdeas.find(c => c.name === ai.name);
  if (idea && ai.capabilities !== undefined &&
      !ai.capabilities.includes(idea.capability)) {
   ai.capabilities = ai.capabilities || [];
   ai.capabilities.push(idea.capability);
  }
 }
};
reaWizardRender = function () {
 packaPrevWizardRender();
 if (reaWizard && reaWizard.kind === "packaAiAuto") {
  const btns = document.querySelectorAll(".rea-wiz-nav button");
  const last = btns[btns.length - 1];
  if (last && reaWizard.step >= 2) last.textContent = "✅ Valider";
 }
};
function packaAiAutoWizard() {
 if (!g.tech || !g.tech.ais.length) {
  return notify("Crée d'abord une intelligence artificielle.", true);
 }
 reaWizardStart("packaAiAuto");
}
function packaToggleAutoImprove(id) {
 const ai = ((g.tech && g.tech.ais) || []).find(a => a.id === id);
 if (!ai) return;
 ai.autoImprove = !ai.autoImprove;
 packaJournal(ai.autoImprove ?
  "🌐 " + ai.name + " autorisée à s'auto-améliorer (simulation)." :
  "🔒 Accès retiré à " + ai.name + ".");
 save(); render();
 notify(ai.autoImprove ? "🌐 " + ai.name + " s'auto-améliorera." :
  "🔒 " + ai.name + " sous contrôle direct.");
}

/* ---------- 2. Concurrents partout ---------- */
function packaRivalCreate(rival, R, rng, copyOf) {
 const X = packaExtEnsure();
 const samuelAis = (g.tech && g.tech.ais) || [];
 const wantAi = copyOf === "ai" ||
  (copyOf !== "product" &&
   (samuelAis.length > 0 && rng() < 0.55));
 if (wantAi) {
  const specKeys = Object.keys(TECH_SPECIALTIES);
  const specialty = copyOf === "ai" && samuelAis.length ?
   packaPick(rng, samuelAis).specialty : packaPick(rng, specKeys);
  const cap = packaPick(rng, PACKA_AI_CAPABILITIES);
  const name = packaGenName(rng, R.ais.map(a => a.name)) +
   (rng() < 0.5 ? "AI" : "");
  const ai = {
   name, specialty,
   capability: cap[0] + " " + cap[1] + " " + cap[2],
   quality: packaInt(rng, 30, 88),
   price: packaRoundNice(packaBetween(rng, 700, 5500)),
   subscribers: packaInt(rng, 0, 400),
   downloads: packaInt(rng, 100, 8000),
   createdDay: g.day || 1
  };
  R.ais.push(ai);
  if (R.ais.length > 12) R.ais.shift();
  X.stats.rivalCreations++;
  const text = "⚔️ " + rival.name + " (" + R.personality +
   ") lance son IA « " + name + " » (" +
   TECH_SPECIALTIES[specialty].name + ", capable de " +
   ai.capability + ")" +
   (copyOf === "ai" ? " — clairement inspirée de tes IA !" : ".");
  packaRivalJournal(text);
  if (rng() < 0.4) packaHeadline(text, "negatif");
  g.competition = clamp(g.competition + 0.02, 0.6, 2);
  return ai;
 }
 const sectorKeys = Object.keys(sectors);
 const sector = copyOf === "product" && g.products.length ?
  packaPick(rng, g.products).sector : packaPick(rng, sectorKeys);
 const features = PACKA_PRODUCT_FEATURES[sector];
 const product = {
  name: packaGenName(rng, R.products.map(p => p.name)),
  sector, quality: packaInt(rng, 30, 90),
  price: packaRoundNice(sectors[sector].price *
   packaBetween(rng, 0.65, 1.4)),
  feature: packaPick(rng, features),
  sales: 0, createdDay: g.day || 1
 };
 R.products.push(product);
 if (R.products.length > 12) R.products.shift();
 X.stats.rivalCreations++;
 const text = "⚔️ " + rival.name + " (" + R.personality +
  ") lance « " + product.name + " » (" + sectors[sector].name +
  ", " + product.feature + ") à " + money(product.price) +
  (copyOf === "product" ? " — un clone de ton catalogue !" : ".");
 packaRivalJournal(text);
 if (rng() < 0.6) packaHeadline(text, "negatif");
 g.competition = clamp(g.competition + 0.015, 0.6, 2);
 return product;
}
function packaRivalAct(rival, rng) {
 const X = packaExtEnsure();
 const R = X.rivals[rival.name];
 if (!R || rival.bankrupt) return;
 R.lastActionDay = g.day || 1;
 X.stats.rivalActions++;
 const samuelAis = (g.tech && g.tech.ais) || [];
 const roll = rng();
 const aggressive = R.aggression / 100;

 if (roll < 0.30) {
  packaRivalCreate(rival, R, rng, null);
 } else if (roll < 0.42 && (g.products.length || samuelAis.length)) {
  packaRivalCreate(rival, R, rng,
   samuelAis.length && rng() < 0.5 ? "ai" : "product");
 } else if (roll < 0.55) {
  const cut = packaInt(rng, 3, 12);
  rival.price = clamp(rival.price - cut, 60, 170);
  g.competition = clamp(g.competition + 0.03 + aggressive * 0.03, 0.6, 2);
  packaRivalJournal("💸 " + rival.name + " casse ses prix de " + cut +
   " % pour te prendre des clients. La pression concurrentielle monte.");
 } else if (roll < 0.65) {
  if (g.workers > 0 && rng() < 0.35 + aggressive * 0.3 &&
      g.reputation < 55) {
   g.workers--;
   packaRivalJournal("🧲 " + rival.name + " débauche un de tes " +
    "employés avec un meilleur salaire ! Il te reste " +
    g.workers + " employé(s).");
   packaHeadline("🧲 " + rival.name + " recrute dans l'équipe de " +
    g.company + ".", "negatif");
  } else {
   rival.staff += packaInt(rng, 1, 4);
   packaRivalJournal("👥 " + rival.name + " recrute massivement " +
    "(effectif " + rival.staff + ") et prépare quelque chose.");
  }
 } else if (roll < 0.76) {
  const A = packaEnsure();
  const inf = packaPick(rng, A.media.influencers);
  A.media.buzz = clamp(A.media.buzz -
   packaBetween(rng, 2, 8) * (0.5 + aggressive), -100, 100);
  packaRivalJournal("📺 " + rival.name + " finance une campagne " +
   "médiatique contre toi via " + inf.name + ". Ton buzz en prend un coup.");
  if (rng() < 0.5) {
   packaHeadline("📺 " + inf.name + " vante " + rival.name +
    " et tacle " + g.company + " au passage.", "negatif");
  }
 } else if (roll < 0.84 && g.products.length && !X.buyout) {
  const p = packaPick(rng, g.products);
  const price = packaRoundNice(Math.max(p.price * 400,
   packaWealthUnit() * packaBetween(rng, 3, 9)));
  X.buyout = {
   rival: rival.name, productId: p.id, productName: p.name,
   price, expiresDay: (g.day || 1) + 6
  };
  packaRivalJournal("🤝 " + rival.name + " propose de racheter ton " +
   "produit « " + p.name + " » pour " + money(price) +
   ". Réponds dans l'onglet Concurrence sous 6 jours.");
  packaHeadline("🤝 " + rival.name + " veut racheter « " + p.name +
   " » à " + g.company + " pour " + money(price) + ".", "neutre");
 } else if (roll < 0.92) {
  rival.reputation = clamp(rival.reputation + packaBetween(rng, 1, 4));
  rival.cash += Math.round(packaWealthUnit() * packaBetween(rng, 0.2, 1));
  packaRivalJournal("📈 " + rival.name + " signe un gros client " +
   "et renforce sa réputation (" + Math.round(rival.reputation) + "/100).");
 } else {
  packaRivalJournal("🕵️ " + rival.name + " (" + R.personality +
   ") observe tes mouvements et ajuste sa stratégie en silence.");
 }
}
function packaBuyoutAnswer(accept) {
 const X = packaExtEnsure();
 if (!X.buyout) return;
 const offer = X.buyout;
 X.buyout = null;
 if (accept) {
  const i = g.products.findIndex(p => p.id === offer.productId);
  if (i >= 0) g.products.splice(i, 1);
  g.cash += offer.price;
  g.reputation = clamp(g.reputation - 1.5);
  packaRivalJournal("💰 Tu vends « " + offer.productName + " » à " +
   offer.rival + " pour " + money(offer.price) +
   ". L'argent rentre, mais un concurrent récupère ton produit.");
  packaHeadline("💰 " + g.company + " vend « " + offer.productName +
   " » à " + offer.rival + " pour " + money(offer.price) + ".", "neutre");
 } else {
  const R = X.rivals[offer.rival];
  if (R) R.aggression = clamp(R.aggression + 8, 0, 100);
  g.reputation = clamp(g.reputation + 1);
  packaRivalJournal("🚫 Tu refuses le rachat de « " +
   offer.productName + " » par " + offer.rival +
   ". Ils n'ont pas apprécié : attends-toi à une contre-attaque.");
 }
 save(); render();
}
function packaRivalsDaily(rng) {
 const X = packaExtEnsure();
 if (!g.world || !Array.isArray(g.world.rivals)) return;
 /* Leurs créations vivent : abonnés, ventes, part de marché. */
 for (const rival of g.world.rivals) {
  const R = X.rivals[rival.name];
  if (!R || rival.bankrupt) continue;
  for (const ai of R.ais) {
   const growth = Math.round((ai.quality - 45) *
    packaBetween(rng, 0.02, 0.12) + packaBetween(rng, -2, 5));
   ai.subscribers = Math.max(0, ai.subscribers + growth);
   ai.downloads += Math.max(0, Math.round(growth * 3 +
    packaBetween(rng, 0, 30)));
  }
  for (const p of R.products) {
   p.sales += Math.max(0, Math.round(
    (p.quality / 10) * packaBetween(rng, 0.2, 1.4) * g.market));
  }
 }
 /* 1 à 2 rivaux agissent chaque jour : Samuel n'est jamais seul. */
 const alive = g.world.rivals.filter(r => !r.bankrupt);
 if (!alive.length) return;
 const actions = rng() < 0.55 ? 2 : 1;
 for (let i = 0; i < actions; i++) {
  packaRivalAct(packaPick(rng, alive), rng);
 }
 if (X.buyout && (g.day || 1) > X.buyout.expiresDay) {
  packaRivalJournal("⌛ L'offre de rachat de " + X.buyout.rival +
   " pour « " + X.buyout.productName + " » a expiré sans réponse.");
  X.buyout = null;
 }
}

/* ---------- 3. Gouvernement autonome et lois générées ---------- */
const PACKA_LAW_DOMAINS = [
 { id: "taxes", icon: "🧾", name: "Fiscalité",
  when: () => g.cash > 1000000 || g.totalRevenue > 500000,
  clauses: ["contribution exceptionnelle sur les bénéfices",
   "taxe sur les grandes trésoreries", "redevance sur les dividendes"],
  fx: m => ({ cashRate: 0.00012 * m }) },
 { id: "ia", icon: "🤖", name: "Régulation de l'IA",
  when: () => g.tech && g.tech.ais.length > 0,
  clauses: ["audit obligatoire des IA publiées",
   "transparence des algorithmes",
   "responsabilité des IA auto-améliorantes",
   "registre national des intelligences artificielles"],
  fx: m => ({ perAi: 0.012 * m, aiRisk: m }) },
 { id: "environnement", icon: "🌿", name: "Environnement",
  when: () => g.city.lots.includes("factory") || g.city.lots.length >= 5,
  clauses: ["taxe carbone sur les usines",
   "obligation d'espaces verts", "normes d'émission renforcées"],
  fx: m => ({ perFactory: 0.03 * m, repDaily: 0.02 * m }) },
 { id: "travail", icon: "👷", name: "Droit du travail",
  when: () => g.workers >= 2,
  clauses: ["salaire minimum revalorisé",
   "cotisation formation obligatoire",
   "limite des heures supplémentaires"],
  fx: m => ({ perWorker: 0.008 * m, happinessDaily: 0.03 * m }) },
 { id: "espace", icon: "🚀", name: "Régulation spatiale",
  when: () => g.life && g.life.space &&
   (g.life.space.telecom + g.life.space.weather + g.life.space.rockets > 0),
  clauses: ["redevance d'orbite pour les satellites",
   "assurance obligatoire des lancements",
   "registre des objets spatiaux"],
  fx: m => ({ perSatellite: 0.05 * m }) },
 { id: "commerce", icon: "🏪", name: "Commerce et concurrence",
  when: () => g.products.length > 0,
  clauses: ["encadrement des marges sur les produits essentiels",
   "transparence des prix affichés",
   "lutte contre les positions dominantes"],
  fx: m => ({ marketDaily: -0.0006 * m, perProduct: 0.004 * m }) },
 { id: "energie", icon: "⚡", name: "Énergie",
  when: () => g.city.lots.length >= 3,
  clauses: ["contribution au réseau électrique",
   "quota d'énergie renouvelable", "tarif progressif des bâtiments"],
  fx: m => ({ perBuilding: 0.006 * m }) },
 { id: "sante", icon: "🏥", name: "Santé publique",
  when: () => g.population && g.population.count >= 200,
  clauses: ["fonds de prévention sanitaire",
   "couverture santé des employés",
   "campagnes de vaccination financées par les entreprises"],
  fx: m => ({ perWorker: 0.005 * m, happinessDaily: 0.05 * m,
   repDaily: 0.02 * m }) },
 { id: "numerique", icon: "🌐", name: "Numérique et données",
  when: () => (g.tech && g.tech.ais.length > 0) || g.marketing > 0,
  clauses: ["protection des données des utilisateurs",
   "taxe sur la publicité ciblée",
   "hébergement local des données sensibles"],
  fx: m => ({ perAi: 0.008 * m, cashRate: 0.00005 * m }) },
 { id: "education", icon: "🎓", name: "Éducation et formation",
  when: () => g.city.lots.includes("school") ||
   g.city.lots.includes("university") || g.workers >= 5,
  clauses: ["taxe d'apprentissage",
   "bourses financées par les grandes entreprises",
   "stages obligatoires pour les jeunes"],
  fx: m => ({ perWorker: 0.004 * m, repDaily: 0.03 * m }) }
];
function packaGenerateLaw() {
 const A = packaEnsure();
 const X = packaExtEnsure();
 for (let attempt = 0; attempt < 40; attempt++) {
  const rng = packaNextRng();
  const eligible = PACKA_LAW_DOMAINS.filter(d => {
   try { return d.when(); } catch (e) { return false; }
  });
  const pool = eligible.length ? eligible :
   PACKA_LAW_DOMAINS.filter(d => ["taxes", "commerce"].includes(d.id));
  const domain = packaPick(rng, pool);
  const magnitude = packaInt(rng, 1, 4);
  const clauseCount = packaInt(rng, 1, Math.min(3, domain.clauses.length));
  const clauses = [];
  const clausePool = [...domain.clauses];
  for (let i = 0; i < clauseCount; i++) {
   clauses.push(clausePool.splice(
    Math.floor(rng() * clausePool.length), 1)[0]);
  }
  const rate = Math.round(packaBetween(rng, 0.5, 6) * magnitude * 10) / 10;
  const delay = packaInt(rng, 7, 45);
  const duration = rng() < 0.45 ? packaInt(rng, 60, 300) : 0;
  const year = 2026 + Math.floor(((g.day || 1) - 1) / 365);
  const number = packaInt(rng, 1, 240);
  const authority = g.nation && g.nation.founded ?
   "Parlement de " + g.nation.name :
   packaPick(rng, ["Assemblée nationale", "Conseil des ministres",
    "Autorité de régulation", "Gouvernement"]);
  const title = domain.icon + " Loi n°" + year + "-" + number +
   " — " + domain.name + " : " + clauses[0];
  const sig = packaHash(["law", domain.id, clauses.join("+"),
   rate, delay, magnitude].join("|"));
  if (A.seen.includes(sig)) continue;
  packaRegisterSeen(sig);
  return {
   id: A.counter, sig, domainId: domain.id, icon: domain.icon,
   title, authority, clauses, rate, magnitude,
   announcedDay: g.day || 1,
   applyDay: (g.day || 1) + delay,
   expiresDay: duration ? (g.day || 1) + delay + duration : 0,
   fx: domain.fx(magnitude),
   status: "pending", compliance: false, weakened: 0,
   text: authority + " adopte : " + clauses.join(" ; ") +
    ". Taux indicatif " + rate + " %. Application dans " + delay +
    " jours" + (duration ? ", pour " + duration + " jours" :
     ", sans date de fin") + "."
  };
 }
 return null;
}
function packaSpawnLaw() {
 const X = packaExtEnsure();
 const law = packaGenerateLaw();
 if (!law) return null;
 X.laws.push(law);
 X.stats.lawsSeen++;
 X.lastLawDay = g.day || 1;
 packaLawJournal("🏛️ JOURNAL OFFICIEL : " + law.title + ". " + law.text);
 packaHeadline(law.icon + " Nouvelle loi : " + law.title +
  " (application jour " + law.applyDay + ").", "neutre");
 return law;
}
function packaLawAction(lawId, action) {
 const X = packaExtEnsure();
 const law = X.laws.find(l => l.id === lawId);
 if (!law || law.status === "repealed") return;
 const rng = packaNextRng();
 const base = packaWealthUnit() * law.magnitude;
 if (action === "lobby") {
  const cost = packaRoundNice(base * 0.9);
  if (g.cash < cost) return notify("Lobbying : " + money(cost) +
   " nécessaires.", true);
  g.cash -= cost;
  const p = 0.35 + g.reputation / 250 +
   (g.nation && g.nation.president ? 0.2 : 0);
  if (rng() < p) {
   if (law.status === "pending" && rng() < 0.5) {
    law.applyDay += packaInt(rng, 10, 30);
    packaLawJournal("🤝 Lobbying réussi : l'application de « " +
     law.title + " » est repoussée au jour " + law.applyDay + ".");
   } else {
    law.weakened = Math.min(0.8, law.weakened + 0.4);
    packaLawJournal("🤝 Lobbying réussi : « " + law.title +
     " » est adoucie de " + Math.round(law.weakened * 100) + " %.");
   }
   notify("🤝 Lobbying réussi !");
  } else {
   g.reputation = clamp(g.reputation - 1.5);
   packaLawJournal("🤝 Lobbying raté sur « " + law.title + " » : " +
    money(cost) + " dépensés, et les journaux parlent de tes " +
    "manœuvres. Réputation −1,5.");
   notify("Lobbying raté…", true);
  }
 } else if (action === "comply") {
  if (law.compliance) return notify("Déjà en conformité.", true);
  const cost = packaRoundNice(base * 0.6);
  if (g.cash < cost) return notify("Conformité : " + money(cost) +
   " nécessaires.", true);
  g.cash -= cost;
  law.compliance = true;
  g.reputation = clamp(g.reputation + 2);
  packaLawJournal("✅ " + g.company + " se met en conformité avec « " +
   law.title + " » (" + money(cost) + ") : coûts quotidiens " +
   "réduits de 70 %, réputation +2.");
  notify("✅ En conformité avec la loi.");
 } else if (action === "contest") {
  const cost = packaRoundNice(base * 0.7);
  if (g.cash < cost) return notify("Contestation : " + money(cost) +
   " nécessaires (avocats).", true);
  g.cash -= cost;
  const p = 0.28 + g.reputation / 300;
  if (rng() < p) {
   law.status = "repealed";
   g.reputation = clamp(g.reputation + 1);
   packaLawJournal("⚖️ VICTOIRE : la justice annule « " + law.title +
    " » après ta contestation !");
   packaHeadline("⚖️ " + g.player + " fait annuler la loi « " +
    law.title + " ».", "positif");
   notify("⚖️ Loi annulée !");
  } else {
   const fine = packaRoundNice(base * 0.5);
   g.cash -= fine;
   g.reputation = clamp(g.reputation - 2);
   const A = packaEnsure();
   A.media.buzz = clamp(A.media.buzz - 8, -100, 100);
   packaLawJournal("⚖️ Contestation rejetée pour « " + law.title +
    " » : amende " + money(fine) + ", réputation −2, buzz en chute.");
   notify("⚖️ Contestation rejetée, amende " + money(fine), true);
  }
 }
 save(); render();
}
function packaLawsDaily(rng) {
 const X = packaExtEnsure();
 const today = g.day || 1;
 const activeCount = X.laws.filter(l => l.status !== "repealed").length;
 if (activeCount < 6 && today - X.lastLawDay >= 9 && rng() < 0.05) {
  packaSpawnLaw();
 }
 const unit = packaWealthUnit();
 for (const law of X.laws) {
  if (law.status === "pending" && today >= law.applyDay) {
   law.status = "active";
   packaLawJournal("🏛️ « " + law.title +
    " » entre en application aujourd'hui. Ses effets commencent.");
   packaHeadline(law.icon + " La loi « " + law.title +
    " » s'applique désormais.", "neutre");
  }
  if (law.status === "active" && law.expiresDay &&
      today >= law.expiresDay) {
   law.status = "repealed";
   packaLawJournal("🏛️ « " + law.title +
    " » arrive à expiration et cesse de s'appliquer.");
   continue;
  }
  if (law.status !== "active") continue;
  const k = (1 - law.weakened) * (law.compliance ? 0.3 : 1);
  const fx = law.fx || {};
  let cost = 0;
  if (fx.cashRate) cost += Math.max(0, g.cash) * fx.cashRate * k;
  if (fx.perWorker) cost += unit * fx.perWorker * g.workers * k;
  if (fx.perAi) {
   cost += unit * fx.perAi *
    ((g.tech && g.tech.ais) || []).filter(a => a.published).length * k;
  }
  if (fx.perFactory) {
   cost += unit * fx.perFactory *
    g.city.lots.filter(id => id === "factory").length * k;
  }
  if (fx.perBuilding) cost += unit * fx.perBuilding *
   g.city.lots.length * k;
  if (fx.perProduct) cost += unit * fx.perProduct *
   g.products.length * k;
  if (fx.perSatellite && g.life && g.life.space) {
   cost += unit * fx.perSatellite *
    (g.life.space.telecom + g.life.space.weather) * k;
  }
  if (cost > 0) g.cash -= Math.round(cost);
  if (fx.marketDaily) {
   g.market = clamp(g.market + fx.marketDaily * k, 0.5, 1.8);
  }
  if (fx.repDaily) g.reputation = clamp(g.reputation + fx.repDaily * k);
  if (fx.happinessDaily) {
   g.happiness = clamp(g.happiness + fx.happinessDaily * k);
  }
 }
 X.laws = X.laws.filter(l => l.status !== "repealed" ||
  today - l.announcedDay < 120);
}
function packaActiveAiLaw() {
 const X = packaExtEnsure();
 return X.laws.find(l => l.domainId === "ia" && l.status === "active") ||
  null;
}

/* ---------- 4. IA auto-améliorante + chemin humanoïdes ---------- */
function packaAiAutoDaily(rng) {
 const X = packaExtEnsure();
 const ais = (g.tech && g.tech.ais) || [];
 const aiLaw = packaActiveAiLaw();
 for (const ai of ais) {
  if (!ai.autoImprove) continue;
  const researchLevel = (g.world && g.world.research) ?
   g.world.research.level || 1 : 1;
  const cost = Math.round(3000 + ai.quality * 90 +
   ai.level * 4000);
  g.cash -= cost;
  ai.researchProgress += packaBetween(rng, 4, 14) *
   (0.6 + researchLevel / 6) * (0.7 + ai.quality / 130);
  const roll = rng();
  if (ai.researchProgress >= 100) {
   ai.researchProgress = 0;
   if (roll < 0.62) {
    /* Percée : qualité + capacité nouvelle générée. */
    const gain = Math.round(packaBetween(rng, 2, 7) * 10) / 10;
    ai.quality = clamp(ai.quality + gain, 0, 100);
    ai.drift = Math.max(0, ai.drift - 1);
    let capability = null;
    for (let i = 0; i < 20 && !capability; i++) {
     const cap = packaPick(rng, PACKA_AI_CAPABILITIES);
     const text = cap[0] + " " + cap[1] + " " + cap[2];
     if (!ai.capabilities.includes(text)) capability = text;
    }
    if (capability) ai.capabilities.push(capability);
    if (ai.published) {
     ai.subscribers += packaInt(rng, 20, 220);
     ai.rating = clamp(ai.rating + 0.15, 1, 5);
    }
    X.stats.aiBreakthroughs++;
    X.robotics.progress = Math.min(100,
     X.robotics.progress + packaBetween(rng, 2, 6));
    packaJournal("🧠 PERCÉE : " + ai.name + " s'est améliorée seule " +
     "(qualité +" + gain + " → " + Math.round(ai.quality) + "/100)" +
     (capability ? " et sait désormais " + capability + "." : "."));
    packaHeadline("🧠 " + ai.name + " franchit un cap toute seule" +
     (capability ? " : elle sait maintenant " + capability : "") + ".",
     "positif");
   } else if (roll < 0.82) {
    packaJournal("🔬 " + ai.name + " a recherché toute la journée " +
     "sans résultat notable (coût " + money(cost) + "). " +
     "La science avance aussi par impasses.");
   } else {
    /* Dérive / bug / incident. */
    ai.drift++;
    ai.bug = clamp((ai.bug || 0) + packaBetween(rng, 0.1, 0.35), 0, 1);
    ai.rating = clamp(ai.rating - 0.25, 1, 5);
    X.stats.aiIncidents++;
    let extra = "";
    if (aiLaw && !aiLaw.compliance && rng() < 0.55) {
     const fine = packaRoundNice(packaWealthUnit() *
      packaBetween(rng, 0.4, 1.4));
     g.cash -= fine;
     extra = " La loi IA en vigueur s'applique : amende " +
      money(fine) + " pour dérive non contrôlée.";
     g.reputation = clamp(g.reputation - 2);
    } else if (rng() < 0.5) {
     const A = packaEnsure();
     A.media.buzz = clamp(A.media.buzz - packaBetween(rng, 4, 11),
      -100, 100);
     extra = " Les réseaux sociaux s'en amusent, ton buzz chute.";
    }
    packaJournal("⚠️ DÉRIVE : " + ai.name + " a modifié son propre " +
     "comportement pendant ses recherches : bugs en hausse, note " +
     "en baisse." + extra);
    packaHeadline("⚠️ " + ai.name + " déraille après une nuit " +
     "d'auto-amélioration.", "negatif");
   }
  } else if (roll < 0.012) {
   packaJournal("🔬 " + ai.name + " explore une piste prometteuse " +
    "(recherche à " + Math.round(ai.researchProgress) + " %).");
  }
 }
 /* Chemin vers les humanoïdes : fondation pour le pack D. */
 const bestQuality = ais.length ?
  Math.max(...ais.map(a => a.quality)) : 0;
 const totalCaps = ais.reduce((s, a) => s + a.capabilities.length, 0);
 const researchLevel = (g.world && g.world.research) ?
  g.world.research.level || 1 : 1;
 X.robotics.level = X.robotics.progress >= 75 ? 3 :
  X.robotics.progress >= 45 ? 2 :
  X.robotics.progress >= 20 ? 1 : 0;
 if (!X.robotics.unlocked && bestQuality >= 80 && totalCaps >= 8 &&
     researchLevel >= 3 && X.robotics.progress >= 60) {
  X.robotics.unlocked = true;
  packaJournal("🦾 SEUIL FRANCHI : tes IA sont assez avancées pour " +
   "envisager des robots humanoïdes. Le terrain est prêt — " +
   "la robotique humanoïde arrive dans une prochaine étape.");
  packaHeadline("🦾 " + g.company + " prépare l'ère des robots " +
   "humanoïdes.", "positif");
 }
}
function packaRoboticsCard() {
 const X = packaExtEnsure();
 const ais = (g.tech && g.tech.ais) || [];
 const bestQuality = ais.length ?
  Math.round(Math.max(...ais.map(a => a.quality))) : 0;
 const totalCaps = ais.reduce((s, a) => s + a.capabilities.length, 0);
 const researchLevel = (g.world && g.world.research) ?
  g.world.research.level || 1 : 1;
 const row = (label, cur, target) =>
  `<div class="between"><small>${label}</small>
   <b>${cur} / ${target}</b></div>
   <div class="bar"><i style="width:${clamp(cur / target * 100)}%"></i></div>`;
 return `<div class="card packa-card" style="margin-top:15px">
  <h3>🦾 Chemin vers les robots humanoïdes
   ${X.robotics.unlocked ? "<span class='tag'>SEUIL FRANCHI</span>" :
    "<span class='tag'>🔒 En préparation</span>"}</h3>
  <p class="muted">Tes IA auto-améliorantes font avancer la
  robotique. Quand tout sera prêt, les humanoïdes arriveront
  (prochaine grande étape). Niveau robotique actuel :
  <b>${X.robotics.level}/3</b> · progression
  ${Math.round(X.robotics.progress)} %.</p>
  ${row("Meilleure qualité d'IA", bestQuality, 80)}
  ${row("Capacités apprises par tes IA", totalCaps, 8)}
  ${row("Niveau de recherche", researchLevel, 3)}
  ${row("Progression robotique", Math.round(X.robotics.progress), 60)}
 </div>`;
}
function packaAiAutoCard() {
 const ais = (g.tech && g.tech.ais) || [];
 packaInjectCss();
 return `<div class="card packa-card" style="margin-top:15px">
  <h3>🌐 IA auto-améliorantes</h3>
  <p class="muted">Autorise une IA à accéder à « internet » pour
  s'améliorer seule : recherches chaque jour, percées possibles,
  capacités nouvelles… mais coûts quotidiens, dérives, bugs et
  risques si une loi IA est en vigueur. <b>C'est une simulation
  dans le jeu, pas un vrai accès à internet.</b></p>
  <div class="row">
   <button onclick="packaAiAutoWizard()"
    ${ais.length ? "" : "disabled"}>
    🧭 Assistant guidé : autoriser / retirer l'accès</button>
  </div>
  ${ais.length ? ais.map(ai => `<div class="item">
   <b>🤖 ${esc(ai.name)}</b>
   <small class="muted">· qualité ${Math.round(ai.quality)}/100 ·
   ${ai.autoImprove ? "🌐 auto-amélioration ACTIVÉE · recherche " +
     Math.round(ai.researchProgress) + " %" :
     "🔒 sous contrôle direct"}</small>
   ${ai.capabilities.length ? `<br><small>Capacités : ${ai.capabilities
     .map(esc).join(" · ")}</small>` : ""}
   <div class="packa-actions">
    <button class="secondary" onclick="packaToggleAutoImprove(${ai.id})">
     ${ai.autoImprove ? "🔒 Retirer l'accès" : "🌐 Autoriser l'auto-amélioration"}
    </button>
   </div>
  </div>`).join("") :
  `<p class="muted">Crée d'abord une IA pour pouvoir l'autoriser.</p>`}
 </div>` + packaRoboticsCard();
}

/* ---------- Cartes contextuelles des ajouts ---------- */
function packaIdeasCard(kind) {
 const ideas = packaIdeas(kind);
 const titles = {
  product: "💡 Idées de produits générées aujourd'hui",
  ai: "💡 Idées d'IA générées aujourd'hui",
  project: "💡 Idées de projets générées aujourd'hui"
 };
 const actions = {
  product: "packaCreateIdeaProduct",
  ai: "packaCreateIdeaAi",
  project: "packaStartProject"
 };
 packaInjectCss();
 return `<div class="card packa-card" style="margin-top:15px">
  <h3>${titles[kind]}</h3>
  <p class="muted">Générées à partir de ta partie du moment —
  jamais les mêmes demain. Tu peux aussi créer à ta façon
  avec l'assistant guidé, qui propose ses propres idées fraîches.</p>
  ${ideas.map((c, i) => `<div class="item">
   <b>✨ ${esc(c.name)}</b>
   <span class="tag">Nouveauté ${c.novelty}/100</span>
   <br><small>${esc(c.pitch)}</small>
   <div class="packa-actions">
    <button onclick="${actions[kind]}(${i})">
     ${kind === "project" ? "🏗️ Lancer ce projet" :
       kind === "ai" ? "🤖 Créer et publier cette IA" :
       "📦 Créer ce produit"}</button>
   </div>
  </div>`).join("") || "<p class='muted'>Nouvelles idées demain.</p>"}
 </div>`;
}
function packaRivalsExtCard() {
 const X = packaExtEnsure();
 packaInjectCss();
 const rivals = (g.world && g.world.rivals) || [];
 return `<div class="card packa-card" style="margin-top:15px">
  <h3>⚔️ Tes concurrents vivent aussi</h3>
  <p class="muted">Ils créent leurs IA et produits, copient,
  cassent les prix, recrutent et attaquent dans les médias.
  Tu n'es jamais seul sur un marché.</p>
  ${X.buyout ? `<div class="packa-mission">
   <h3>🤝 Offre de rachat</h3>
   <p>${esc(X.buyout.rival)} propose <b>${money(X.buyout.price)}</b>
   pour ton produit « ${esc(X.buyout.productName)} »
   (expire jour ${X.buyout.expiresDay}).</p>
   <div class="packa-actions">
    <button onclick="packaBuyoutAnswer(true)">💰 Vendre</button>
    <button class="secondary" onclick="packaBuyoutAnswer(false)">
     🚫 Refuser</button>
   </div>
  </div>` : ""}
  ${rivals.filter(r => !r.bankrupt).map(r => {
   const R = X.rivals[r.name] || { ais: [], products: [] };
   return `<div class="item">
    <b>${esc(r.name)}</b>
    <small class="muted">· ${esc(R.personality || "")} ·
    agressivité ${Math.round(R.aggression || 0)}/100 ·
    réputation ${Math.round(r.reputation)}/100</small>
    ${R.ais.length ? `<br><small>🤖 IA : ${R.ais.map(a =>
     esc(a.name) + " (" + a.subscribers.toLocaleString("fr-FR") +
     " abonnés)").join(" · ")}</small>` : ""}
    ${R.products.length ? `<br><small>📦 Produits : ${R.products.map(p =>
     esc(p.name) + " (" + money(p.price) + ")").join(" · ")}</small>` : ""}
   </div>`;
  }).join("")}
  <details class="desat-fold" style="margin-top:10px">
   <summary>🕵️ Journal des concurrents</summary>
   <div class="desat-fold-body">
    ${X.rivalJournal.slice(0, 15).map(x => `<div class="item">
     <small class="blue">JOUR ${x.day}</small>
     <div>${esc(x.text)}</div></div>`).join("") ||
     "<p class='muted'>Ils préparent quelque chose…</p>"}
   </div>
  </details>
 </div>`;
}
function packaLawsCard() {
 const X = packaExtEnsure();
 packaInjectCss();
 const laws = X.laws.filter(l => l.status !== "repealed");
 return `<div class="card packa-card" style="margin-top:15px">
  <h3>🏛️ Gouvernement &amp; lois</h3>
  <p class="muted">Des lois naissent du contexte de ta partie :
  taxes, régulation IA, environnement, travail, espace…
  Rien n'est écrit d'avance. Lobbying, conformité ou
  contestation : à toi de choisir.</p>
  ${laws.length ? laws.map(law => `<div class="packa-mission">
   <h3>${esc(law.title)}</h3>
   <p>${esc(law.text)}</p>
   <div class="packa-meta">
    <span class="packa-pill ${law.status === "active" ? "hot" : ""}">
     ${law.status === "active" ? "✅ En application" :
       "⏳ Application jour " + law.applyDay}</span>
    <span class="packa-pill">Ampleur ${law.magnitude}/5</span>
    ${law.compliance ? `<span class="packa-pill">✅ Conforme</span>` : ""}
    ${law.weakened ? `<span class="packa-pill">Adoucie de
     ${Math.round(law.weakened * 100)} %</span>` : ""}
    ${law.expiresDay ? `<span class="packa-pill">Expire jour
     ${law.expiresDay}</span>` : ""}
   </div>
   <div class="packa-actions">
    <button class="secondary"
     onclick="packaLawAction(${law.id},'lobby')">🤝 Lobbying</button>
    <button class="secondary" ${law.compliance ? "disabled" : ""}
     onclick="packaLawAction(${law.id},'comply')">✅ Se conformer</button>
    <button class="secondary"
     onclick="packaLawAction(${law.id},'contest')">⚖️ Contester</button>
   </div>
  </div>`).join("") :
   `<p class="muted">Aucune loi en préparation pour l'instant.
   Le gouvernement observe ta croissance…</p>`}
  <details class="desat-fold" style="margin-top:10px">
   <summary>📜 Journal officiel</summary>
   <div class="desat-fold-body">
    ${X.lawJournal.slice(0, 15).map(x => `<div class="item">
     <small class="blue">JOUR ${x.day}</small>
     <div>${esc(x.text)}</div></div>`).join("") ||
     "<p class='muted'>Rien au journal officiel pour l'instant.</p>"}
   </div>
  </details>
 </div>`;
}
function packaProjectsCard() {
 const X = packaExtEnsure();
 if (!X.projects.length) return "";
 return `<div class="card packa-card" style="margin-top:15px">
  <h3>🏗️ Projets en cours</h3>
  ${X.projects.map(p => `<div class="item">
   <b>${esc(p.name)}</b>
   <small class="muted">· ${esc(p.place)} · ${p.daysLeft} jour(s)
   restant(s) · +${money(p.daily)}/jour</small>
   <div class="bar"><i style="width:${clamp(
    (p.totalDays - p.daysLeft) / p.totalDays * 100)}%"></i></div>
  </div>`).join("")}
 </div>`;
}

/* ---------- Vie quotidienne des ajouts ---------- */
function packaExtDaily() {
 if (!g) return;
 const X = packaExtEnsure();
 const rng = packaNextRng();
 packaRivalsDaily(rng);
 packaLawsDaily(rng);
 packaAiAutoDaily(rng);
 for (const p of [...X.projects]) {
  const payout = Math.round(p.daily * packaBetween(rng, 0.7, 1.3));
  g.cash += payout;
  p.daysLeft--;
  if (p.daysLeft <= 0) {
   X.projects = X.projects.filter(x => x !== p);
   X.stats.projectsDone++;
   packaJournal("🏁 Projet terminé : " + p.name + " à " + p.place +
    ". Investissement " + money(p.cost) + ", retour visé " +
    money(p.returnTotal) + ".");
   packaHeadline("🏁 " + p.name + " ouvre ses portes à " +
    p.place + ".", "positif");
  } else if (rng() < 0.02) {
   const overrun = packaRoundNice(p.cost * 0.05);
   g.cash -= overrun;
   packaJournal("🏗️ Retard sur " + p.name + " : surcoût " +
    money(overrun) + ". Les projets réels ont toujours des imprévus.");
  }
 }
}

/* ---------- Validation des ajouts ---------- */
function packaExtValid(A) {
 if (!A || A.ext === undefined || A.ext === null) return true;
 const X = A.ext;
 const num = x => typeof x === "number" && Number.isFinite(x) &&
  Math.abs(x) < 1e15;
 const str = x => typeof x === "string" && x.length <= 2000;
 if (!X || typeof X !== "object" || Array.isArray(X)) return false;
 if (!X.ideas || typeof X.ideas !== "object") return false;
 for (const k of ["product", "ai", "project"]) {
  if (!Array.isArray(X.ideas[k]) || X.ideas[k].length > 10 ||
      !X.ideas[k].every(c => c && str(c.name) && str(c.pitch))) {
   return false;
  }
 }
 if (!X.rivals || typeof X.rivals !== "object" ||
     Array.isArray(X.rivals)) return false;
 if (Object.keys(X.rivals).length > 60) return false;
 for (const R of Object.values(X.rivals)) {
  if (!R || typeof R !== "object") return false;
  if (!Array.isArray(R.ais) || R.ais.length > 30 ||
      !R.ais.every(a => a && str(a.name) && num(a.subscribers))) {
   return false;
  }
  if (!Array.isArray(R.products) || R.products.length > 30 ||
      !R.products.every(p => p && str(p.name) && num(p.price))) {
   return false;
  }
 }
 if (!Array.isArray(X.rivalJournal) || X.rivalJournal.length > 300 ||
     !X.rivalJournal.every(x => x && num(x.day) && str(x.text))) {
  return false;
 }
 if (!Array.isArray(X.laws) || X.laws.length > 40 ||
     !X.laws.every(l => l && str(l.title) && str(l.text) &&
      num(l.applyDay) && num(l.magnitude) &&
      ["pending", "active", "repealed"].includes(l.status) &&
      l.fx && typeof l.fx === "object" &&
      Object.values(l.fx).every(num))) return false;
 if (!Array.isArray(X.lawJournal) || X.lawJournal.length > 300 ||
     !X.lawJournal.every(x => x && num(x.day) && str(x.text))) {
  return false;
 }
 if (!Array.isArray(X.projects) || X.projects.length > 40 ||
     !X.projects.every(p => p && str(p.name) && num(p.cost) &&
      num(p.daysLeft))) return false;
 if (X.buyout !== null && X.buyout !== undefined) {
  if (!X.buyout || !str(X.buyout.rival) || !num(X.buyout.price) ||
      X.buyout.price < 0 || X.buyout.price > 1e12) return false;
 }
 if (!X.robotics || !num(X.robotics.progress) ||
     typeof X.robotics.unlocked !== "boolean") return false;
 if (!X.stats || !Object.values(X.stats).every(num)) return false;
 return true;
}

/* ---------- Intégration des ajouts ---------- */
const packaExtPrevTechSimulateDay = techSimulateDay;
const packaExtPrevRender = render;
const packaExtPrevSave = save;
const packaExtPrevValidSave = validSave;
const packaExtPrevNewGame = newGame;

techSimulateDay = function () {
 packaExtPrevTechSimulateDay();
 try { packaExtDaily(); } catch (e) { /* jamais bloquer le jeu */ }
};
save = function () {
 if (g) packaExtEnsure();
 return packaExtPrevSave();
};
validSave = function (data) {
 try {
  if (!packaExtPrevValidSave(data)) return false;
  return packaExtValid(data ? data.packa : undefined);
 } catch (e) {
  return false;
 }
};
newGame = function () {
 packaExtPrevNewGame();
 if (g) {
  packaExtEnsure();
  packaJournal("⚔️ Tes concurrents sont déjà au travail, le " +
   "gouvernement observe, et des idées nouvelles naîtront chaque " +
   "jour de ta partie.");
  save();
  render();
 }
};
render = function () {
 packaExtPrevRender();
 if (!g) return;
 try {
  packaExtEnsure();
  const content = document.querySelector(".content");
  if (!content || content.querySelector(".packa-ext-wrap")) return;
  let html = "";
  if (page === "products") html = packaIdeasCard("product");
  else if (page === "ai") {
   html = packaIdeasCard("ai") + packaAiAutoCard();
  } else if (page === "finance") {
   html = packaIdeasCard("project") + packaProjectsCard();
  } else if (page === "rivals") html = packaRivalsExtCard();
  else if (page === "nation") html = packaLawsCard();
  else if (page === "missions") {
   html = `<details class="desat-fold" style="margin-top:15px">
    <summary>🏛️ Gouvernement &amp; lois en préparation</summary>
    <div class="desat-fold-body">${packaLawsCard()}</div></details>
    <details class="desat-fold">
    <summary>⚔️ Concurrents : leurs créations et manœuvres</summary>
    <div class="desat-fold-body">${packaRivalsExtCard()}</div></details>`;
  }
  if (!html) return;
  const wrap = document.createElement("div");
  wrap.className = "packa-ext-wrap";
  wrap.innerHTML = html;
  const safe = content.querySelector(".ui-bottom-safe");
  if (safe) content.insertBefore(wrap, safe);
  else content.appendChild(wrap);
 } catch (e) { /* jamais bloquer le jeu */ }
};

window.packaCreateIdeaProduct = packaCreateIdeaProduct;
window.packaCreateIdeaAi = packaCreateIdeaAi;
window.packaStartProject = packaStartProject;
window.packaBuyoutAnswer = packaBuyoutAnswer;
window.packaLawAction = packaLawAction;
window.packaAiAutoWizard = packaAiAutoWizard;
window.packaToggleAutoImprove = packaToggleAutoImprove;
