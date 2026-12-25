"use strict";

/*
 DOMINIA PACK D — PUISSANCE (2026-12-25, demande de Samuel)
 Extension chargée après societe.js, avant bootWorld().
 17. ROBOTIQUE + HUMANOÏDES : usines automatisées par les IA,
     robots livreurs/ouvriers dès le début (premier parc
     abordable), humanoïdes débloqués aux seuils du Pack A
     (qualité IA 80, 8 capacités, recherche niv. 3,
     progression robotique 60 %) avec carte verrouillée
     discrète et progression avant. Assistant guidé une
     étape à la fois, usages réels (travail, services,
     vente, abonnements), coûts, incidents/dérives,
     acceptation sociale, lois robotique/IA, concurrents
     robotiques autonomes qui lancent leurs robots.
 16. COLONISATION SPATIALE AVANCÉE : après agence, satellites
     et station existants (verrou discret avant) : base
     lunaire, mission Mars, mines d'astéroïdes, étapes
     générées, risques/échecs, revenus/prestige/ressources,
     concurrents spatiaux, lois espace étendues.
 18. DIPLOMATIE DE GUERRE ET PAIX : armée (recrutement,
     équipement, budget), alliances militaires, tensions et
     conflits limités génératifs avec choix (négocier,
     dissuader, défendre, sanctionner), traités de paix,
     effets économie/population/diplomatie/médias, pays qui
     s'arment et réagissent, lois défense. Ton responsable :
     simulation stratégique, conséquences humaines et
     économiques montrées, aucune glorification.
 Équilibre « nouvelle partie à zéro » : premier parc de
 robots livreurs abordable avec le capital de départ (même
 en Difficile) ; humanoïdes, colonisation et armée sont de
 la fin de progression. État dans g.puissance ; anciennes
 parties migrées en douceur (absent = créé). Aucune option
 supprimée. Noms globaux préfixés « puis » / « PUI ».
 Honnêteté : IA auto-améliorante et humanoïdes sont une
 simulation dans le jeu, pas un vrai internet ni de vrais
 robots.
*/

const PUI_VERSION = 1;
const PUI_MAX_UNITS = 60;
const PUI_MAX_PROGRAMS = 24;

let puisCssDone = false;
let puisLastPage = null;
let puisEnsuring = false;
let puisWizardNames = [];

/* ---------- Aléatoire ensemencé + signatures anti-doublon ---------- */
function puisRng(seed) {
 let a = seed >>> 0;
 return function () {
  a |= 0; a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
 };
}
function puisPick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
function puisBetween(rng, min, max) { return min + rng() * (max - min); }
function puisInt(rng, min, max) {
 return Math.floor(puisBetween(rng, min, max + 1));
}
function puisHash(text) {
 let h = 2166136261;
 for (let i = 0; i < text.length; i++) {
  h ^= text.charCodeAt(i);
  h = Math.imul(h, 16777619);
 }
 return (h >>> 0).toString(36);
}
function puisRoundNice(n) {
 if (typeof socRoundNice === "function") return socRoundNice(n);
 if (n >= 1000000) return Math.round(n / 50000) * 50000;
 if (n >= 100000) return Math.round(n / 5000) * 5000;
 if (n >= 10000) return Math.round(n / 500) * 500;
 if (n >= 1000) return Math.round(n / 50) * 50;
 return Math.max(1, Math.round(n));
}
function puisNum(n) {
 return Math.round(Number(n || 0)).toLocaleString("fr-FR");
}
function puisClamp100(n) { return clamp(Number(n) || 0, 0, 100); }

/* ---------- Définitions ---------- */
const PUI_ROBOT_KINDS = {
 livreur: { icon: "🛵", name: "Robots livreurs", baseCost: 85000,
  baseCount: 12, rate: 620, upkeep: 95, unlock: "debut",
  uses: ["livraison de repas et colis", "courses du quartier",
   "livraison de médicaments"] },
 ouvrier: { icon: "🦾", name: "Robots ouvriers", baseCost: 260000,
  baseCount: 8, rate: 1150, upkeep: 210, unlock: "debut",
  uses: ["manutention en entrepôt", "assemblage léger",
   "nettoyage industriel", "tri et emballage"] },
 usine: { icon: "🏭", name: "Usine automatisée par IA",
  baseCost: 2400000, baseCount: 1, rate: 26000, upkeep: 5200,
  unlock: "ia", uses: ["production pilotée par tes IA",
   "fabrication sur commande", "contrôle qualité autonome"] },
 humanoide: { icon: "🧍", name: "Robots humanoïdes",
  baseCost: 9000000, baseCount: 20, rate: 3400, upkeep: 640,
  unlock: "humanoide",
  uses: ["accueil et services", "aide aux personnes âgées",
   "vente et démonstration en magasin",
   "abonnements d'assistant à domicile",
   "travail en équipe avec des humains"] }
};
const PUI_ROBOT_USES = [
 ["travail", "🛠️ Travail : ils produisent et livrent pour tes entreprises"],
 ["services", "🤝 Services : ils servent tes clients et la ville"],
 ["vente", "🏷️ Vente : tu vends les robots à d'autres entreprises"],
 ["abonnements", "🔁 Abonnements : les clients paient chaque jour pour les utiliser"]
];
const PUI_SAFETY_LEVELS = [
 ["leger", "🌱 Garde-fous légers : moins cher, plus de risques d'incident"],
 ["standard", "🛡️ Garde-fous standard : équilibre coût / sécurité"],
 ["strict", "🔒 Garde-fous stricts : audits, bouton d'arrêt, supervision humaine"]
];
const PUI_SPACE_KINDS = {
 lune: { icon: "🌕", name: "Base lunaire", baseCost: 650000000,
  prestige: 120, needs: "station",
  stages: ["études et prototypes d'habitat", "lancements de modules",
   "atterrissage des équipements", "construction de l'habitat",
   "première équipe permanente"] },
 mars: { icon: "🔴", name: "Mission Mars", baseCost: 2800000000,
  prestige: 320, needs: "lune",
  stages: ["vaisseau interplanétaire", "tests en orbite terrestre",
   "fenêtre de lancement", "voyage de plusieurs mois",
   "atterrissage et première base"] },
 asteroide: { icon: "☄️", name: "Mines d'astéroïdes",
  baseCost: 1100000000, prestige: 90, needs: "station",
  stages: ["prospection télescopique", "sonde de rendez-vous",
   "ancrage et extraction", "raffinerie orbitale",
   "retours réguliers de minerais"] }
};
const PUI_AMBITIONS = [
 ["prudente", "🐢 Prudente : plus lente, plus sûre, plus chère en préparation"],
 ["standard", "🚀 Standard : équilibre vitesse / risque"],
 ["audacieuse", "🔥 Audacieuse : rapide et prestigieuse, mais risquée"]
];
const PUI_PARTNERS = [
 ["seul", "🏢 Seul : tout le prestige, tout le coût"],
 ["pays", "🤝 Avec un pays allié : coût partagé, prestige partagé"],
 ["universite", "🎓 Avec des universités : recherche renforcée"],
 ["prive", "💼 Avec des investisseurs privés : financement, mais redevances"]
];
const PUI_NAME_A = ["Kora", "Sika", "Vela", "Ondo", "Mira", "Kavi",
 "Sole", "Nia", "Dolo", "Eben", "Faro", "Gama", "Hilo", "Ivo",
 "Jara", "Lumo", "Astra", "Zena", "Nova", "Yara", "Beni", "Cossi",
 "Esso", "Fafa", "Gado", "Ina", "Kossi", "Mawu", "Togo", "Lome"];
const PUI_NAME_B = ["Bot", "Droid", "Meca", "Works", "Dynamics",
 "Robotics", "Systems", "Labs", "Prime", "One", "X", "Plus",
 "Orbit", "Space", "Astro", "Luna", "Nova", "Star"];
const PUI_TENSION_CAUSES = [
 "un différend de frontière fluviale",
 "des droits de pêche contestés",
 "une taxe commerciale jugée injuste",
 "des propos officiels mal reçus",
 "un incident à un poste-frontière",
 "la concurrence pour un port régional",
 "une cyberattaque d'origine incertaine",
 "le partage des eaux d'un fleuve",
 "des manœuvres militaires près de la frontière",
 "un embargo sur un produit essentiel",
 "la protection de ressortissants à l'étranger",
 "un désaccord sur les routes maritimes"
];
const PUI_TREATY_TERMS = [
 "démilitarisation partielle de la frontière",
 "commission mixte de surveillance",
 "réouverture des échanges commerciaux",
 "indemnisation des familles touchées",
 "ligne directe entre les deux gouvernements",
 "retrait progressif des forces déployées",
 "accord de pêche et de navigation partagée",
 "aide à la reconstruction des zones touchées"
];

function puisGenName(rng, taken) {
 for (let i = 0; i < 40; i++) {
  const name = puisPick(rng, PUI_NAME_A) +
   (rng() < 0.75 ? puisPick(rng, PUI_NAME_B) : "") +
   (rng() < 0.25 ? " " + puisInt(rng, 2, 99) : "");
  if (!taken.includes(name)) return name;
 }
 return puisPick(rng, PUI_NAME_A) + " " + puisInt(rng, 100, 999);
}
function puisRivalName(rng) {
 const rivals = (g && g.world && Array.isArray(g.world.rivals)) ?
  g.world.rivals.filter(r => !r.bankrupt) : [];
 if (rivals.length && rng() < 0.7) return puisPick(rng, rivals).name;
 return puisGenName(rng, []) + " " +
  puisPick(rng, ["Group", "Holding", "Industries", "Partners"]);
}

/* ---------- État ---------- */
function puisFresh() {
 return {
  v: PUI_VERSION,
  seed: Math.floor(Math.random() * 2000000000) + 1,
  counter: 0,
  seen: [],
  journal: [],
  seeded: false,
  robo: { acceptance: 52, safety: 58, units: [], offers: [],
   rivals: [], incidents: 0, sold: 0, subs: 0,
   humanoideAnnounced: false },
  space: { programs: [], rivals: [], resources: 0,
   prestige: 0, announced: false },
  defense: { budgetLevel: 1, equipment: 25, morale: 58,
   alliances: [], tensions: [], conflict: null, treaties: [],
   powers: {}, sanctions: [], displaced: 0 },
  lastRevenue: 0, lastCost: 0,
  stats: { robotsLaunched: 0, humanoides: 0, incidents: 0,
   rivalRobots: 0, programsLaunched: 0, programsDone: 0,
   programsFailed: 0, rivalSpace: 0, tensions: 0, conflicts: 0,
   treaties: 0, recruited: 0 }
 };
}

function puisEnsure() {
 if (!g) return null;
 if (puisEnsuring && g.puissance) return g.puissance;
 if (!g.puissance || typeof g.puissance !== "object" ||
     Array.isArray(g.puissance)) {
  g.puissance = puisFresh();
 }
 const P = g.puissance;
 const fresh = puisFresh();
 for (const k of Object.keys(fresh)) {
  if (P[k] === undefined) P[k] = fresh[k];
 }
 if (!Array.isArray(P.seen)) P.seen = [];
 if (!Array.isArray(P.journal)) P.journal = [];
 for (const section of ["robo", "space", "defense", "stats"]) {
  if (!P[section] || typeof P[section] !== "object" ||
      Array.isArray(P[section])) P[section] = fresh[section];
  for (const k of Object.keys(fresh[section])) {
   if (P[section][k] === undefined) P[section][k] = fresh[section][k];
  }
 }
 if (!Array.isArray(P.robo.units)) P.robo.units = [];
 if (!Array.isArray(P.robo.offers)) P.robo.offers = [];
 if (!Array.isArray(P.robo.rivals)) P.robo.rivals = [];
 if (!Array.isArray(P.space.programs)) P.space.programs = [];
 if (!Array.isArray(P.space.rivals)) P.space.rivals = [];
 if (!Array.isArray(P.defense.alliances)) P.defense.alliances = [];
 if (!Array.isArray(P.defense.tensions)) P.defense.tensions = [];
 if (!Array.isArray(P.defense.treaties)) P.defense.treaties = [];
 if (!Array.isArray(P.defense.sanctions)) P.defense.sanctions = [];
 if (!P.defense.powers || typeof P.defense.powers !== "object" ||
     Array.isArray(P.defense.powers)) P.defense.powers = {};
 for (const k of Object.keys(fresh.stats)) {
  if (!Number.isFinite(P.stats[k])) P.stats[k] = 0;
 }
 if (!Number.isFinite(P.seed)) P.seed = fresh.seed;
 if (!Number.isFinite(P.counter)) P.counter = 0;
 puisEnsuring = true;
 try {
  if (typeof ensureWorld === "function") ensureWorld();
  puisSeedWorld();
 } finally { puisEnsuring = false; }
 return P;
}
function puisNextRng() {
 const P = puisEnsure();
 P.counter++;
 return puisRng(P.seed + P.counter * 2654435761);
}
function puisRegisterSeen(sig) {
 const P = puisEnsure();
 if (!P.seen.includes(sig)) P.seen.push(sig);
 if (P.seen.length > 700) P.seen = P.seen.slice(-700);
 if (typeof packaRegisterSeen === "function") {
  try { packaRegisterSeen("puis:" + sig); } catch (e) {}
 }
}
function puisJournal(text) {
 const P = puisEnsure();
 P.journal.unshift({ day: g.day || 1,
  text: String(text).slice(0, 420) });
 P.journal = P.journal.slice(0, 90);
}
function puisHeadline(text, tone) {
 puisJournal(text);
 if (typeof packaHeadline === "function") {
  try { packaHeadline(text, tone || "neutre"); return; } catch (e) {}
 }
 log(text);
}
function puisPop() {
 return g.population && Number.isFinite(g.population.count) ?
  g.population.count : 45;
}
function puisLawPressure(domainIds) {
 const laws = (g.packa && g.packa.ext &&
  Array.isArray(g.packa.ext.laws)) ? g.packa.ext.laws : [];
 let total = 0;
 for (const law of laws) {
  if (law.status !== "active" ||
      !domainIds.includes(law.domainId)) continue;
  const k = (1 - (law.weakened || 0)) * (law.compliance ? 0.3 : 1);
  total += (law.magnitude || 1) * k;
 }
 return total;
}

/* ---------- Seuils et déblocages ---------- */
function puisAiState() {
 const ais = (g.tech && Array.isArray(g.tech.ais)) ? g.tech.ais : [];
 const bestQuality = ais.length ?
  Math.max(...ais.map(a => Number(a.quality) || 0)) : 0;
 const totalCaps = ais.reduce((s, a) =>
  s + (Array.isArray(a.capabilities) ? a.capabilities.length : 0), 0);
 const researchLevel = (g.world && g.world.research) ?
  g.world.research.level || 1 : 1;
 const robotics = (g.packa && g.packa.ext && g.packa.ext.robotics) ?
  g.packa.ext.robotics : { progress: 0, level: 0, unlocked: false };
 return { ais, bestQuality, totalCaps, researchLevel, robotics };
}
function puisHumanoideUnlocked() {
 const s = puisAiState();
 return !!(s.robotics.unlocked ||
  (s.bestQuality >= 80 && s.totalCaps >= 8 &&
   s.researchLevel >= 3 && (s.robotics.progress || 0) >= 60));
}
function puisSpaceState() {
 const s = (g.life && g.life.space) ? g.life.space :
  { agency: false, rockets: 0, telecom: 0, weather: 0,
    station: false, prestige: 0 };
 return s;
}
function puisProgramDone(kind) {
 return puisEnsure().space.programs.some(p =>
  p.owner === "samuel" && p.kind === kind && p.status === "termine");
}
function puisSpaceKindUnlocked(kind) {
 const s = puisSpaceState();
 const def = PUI_SPACE_KINDS[kind];
 if (!def) return false;
 if (def.needs === "station") return !!s.station;
 if (def.needs === "lune") return puisProgramDone("lune");
 return false;
}
function puisColonisationUnlocked() {
 return !!puisSpaceState().station;
}
function puisNationFounded() {
 return !!(g.nation && g.nation.founded);
}
function puisMyRobots() {
 return puisEnsure().robo.units.filter(u => u.owner === "samuel");
}
function puisRobotCount() {
 return puisMyRobots().reduce((s, u) => s + u.count, 0);
}
function puisPowerScore() {
 const P = puisEnsure();
 const robo = Math.min(35, puisRobotCount() / 6 +
  P.robo.acceptance * 0.12);
 const space = Math.min(35, P.space.prestige / 14 +
  P.space.programs.filter(p => p.status === "termine").length * 6);
 const peace = P.defense.conflict ? 2 :
  Math.max(0, 30 - puisMaxTension() * 0.22 -
   (puisNationFounded() ? 0 : 12));
 return Math.round(clamp(robo + space + peace, 0, 100));
}
function puisMaxTension() {
 const P = puisEnsure();
 if (P.defense.conflict) return 100;
 return P.defense.tensions.reduce((m, t) =>
  Math.max(m, t.level), 0);
}

/* ---------- Amorçage du monde (concurrents dès le départ) ---------- */
function puisSeedWorld() {
 const P = g.puissance;
 if (P.seeded) return;
 P.seeded = true;
 const rng = puisRng(P.seed + 777);
 /* Concurrents robotiques autonomes. */
 const taken = [];
 for (let i = 0; i < 3; i++) {
  const name = puisRivalName(rng);
  taken.push(name);
  P.robo.rivals.push({
   name, robots: puisInt(rng, 6, 40),
   humanoides: 0, quality: puisInt(rng, 35, 65),
   share: puisInt(rng, 8, 22), lastDay: 0,
   model: puisGenName(rng, taken)
  });
 }
 /* Concurrents spatiaux : agences et entreprises rivales. */
 const spaceNames = [];
 for (let i = 0; i < 3; i++) {
  const name = puisGenName(rng, spaceNames) + " " +
   puisPick(rng, ["Space", "Orbital", "Astro", "Cosmos"]);
  spaceNames.push(name);
  P.space.rivals.push({
   name, kind: puisPick(rng, ["lune", "asteroide", "lune"]),
   progress: puisInt(rng, 4, 30), done: false, lastDay: 0
  });
 }
 /* Puissances militaires des pays (elles évolueront seules). */
 if (g.world && Array.isArray(g.world.markets)) {
  const codes = g.world.markets.map(m => m.code)
   .filter(c => c !== "TG");
  let guard = 0;
  while (Object.keys(P.defense.powers).length <
      Math.min(10, codes.length) && guard++ < 80) {
   const code = codes[Math.floor(rng() * codes.length)];
   if (P.defense.powers[code] === undefined) {
    P.defense.powers[code] = puisInt(rng, 15, 70);
   }
  }
 }
 puisRefreshOffers(true);
}

/* ---------- 17. Robotique : offres et création ---------- */
function puisRobotKindAvailable(kind) {
 const def = PUI_ROBOT_KINDS[kind];
 if (!def) return false;
 if (def.unlock === "debut") return true;
 if (def.unlock === "ia") {
  return puisAiState().ais.length > 0 ||
   (g.city && Array.isArray(g.city.lots) &&
    g.city.lots.includes("factory"));
 }
 if (def.unlock === "humanoide") return puisHumanoideUnlocked();
 return false;
}
function puisMakeRobotOffer(rng, kind) {
 const P = puisEnsure();
 const def = PUI_ROBOT_KINDS[kind];
 const taken = P.robo.units.map(u => u.name)
  .concat(P.robo.offers.map(o => o.name));
 const name = puisGenName(rng, taken);
 const use = puisPick(rng, def.uses);
 const quality = puisInt(rng, 38, 78);
 const count = Math.max(1, Math.round(def.baseCount *
  puisBetween(rng, 0.7, 1.6)));
 const cost = puisRoundNice(def.baseCost *
  puisBetween(rng, 0.82, 1.28) * (0.75 + quality / 160));
 const sig = puisHash(["robot", kind, name, use, quality, count]
  .join("|"));
 return { id: "r" + P.counter + "-" + sig.slice(0, 5), sig,
  kind, name, use, quality, count, cost,
  safety: puisInt(rng, 40, 80) };
}
function puisRefreshOffers(force) {
 const P = puisEnsure();
 if (!force && P.robo.offers.length >= 3) return P.robo.offers;
 const kinds = Object.keys(PUI_ROBOT_KINDS)
  .filter(puisRobotKindAvailable);
 P.robo.offers = [];
 let guard = 0;
 while (P.robo.offers.length < 3 && guard++ < 40) {
  const rng = puisNextRng();
  const kind = kinds[Math.min(kinds.length - 1,
   Math.floor(Math.pow(rng(), 1.4) * kinds.length))];
  const offer = puisMakeRobotOffer(rng, kind);
  if (P.seen.includes(offer.sig)) continue;
  if (P.robo.offers.some(o => o.sig === offer.sig)) continue;
  puisRegisterSeen(offer.sig);
  P.robo.offers.push(offer);
 }
 return P.robo.offers;
}
function puisLaunchRobots(data) {
 const P = puisEnsure();
 const kind = data.kind;
 const def = PUI_ROBOT_KINDS[kind];
 if (!def) return { error: "Type de robots inconnu." };
 if (!puisRobotKindAvailable(kind)) {
  return { error: kind === "humanoide" ?
   "Les humanoïdes ne sont pas encore débloqués : qualité IA 80, " +
   "8 capacités, recherche niv. 3, progression robotique 60 %." :
   "Ce type de robots n'est pas encore disponible." };
 }
 if (P.robo.units.filter(u => u.owner === "samuel").length >=
     PUI_MAX_UNITS) {
  return { error: "Parc robotique plein (" + PUI_MAX_UNITS +
   " flottes). Vends ou retire une flotte d'abord." };
 }
 const scale = { petit: 0.6, standard: 1, grand: 2.2 }[data.scale] || 1;
 const safetyMul = { leger: 0.85, standard: 1, strict: 1.25 }
  [data.safety] || 1;
 const base = data.offerCost ? Number(data.offerCost) : def.baseCost;
 const cost = puisRoundNice(base * scale * safetyMul);
 if (g.cash < cost) {
  return { error: "Trésorerie insuffisante : il faut " +
   money(cost) + " pour ce parc de robots." };
 }
 const rng = puisNextRng();
 const ai = puisAiState().ais.length ?
  puisPick(rng, puisAiState().ais) : null;
 const name = (String(data.name || "").trim().slice(0, 40)) ||
  puisGenName(rng, P.robo.units.map(u => u.name));
 const unit = {
  id: "u" + P.counter, kind, name,
  use: data.use || "travail",
  detail: data.detail || puisPick(rng, def.uses),
  count: Math.max(1, Math.round((data.offerCount ||
   def.baseCount) * scale)),
  quality: Math.round(clamp((data.offerQuality || 55) +
   (ai ? ai.quality / 8 : 0) + puisBetween(rng, -4, 6), 5, 100)),
  safety: Math.round(clamp({ leger: 38, standard: 62, strict: 86 }
   [data.safety] + puisBetween(rng, -5, 5), 5, 100)),
  condition: 100, subs: 0, sold: 0, revenue: 0,
  aiName: ai ? ai.name : "", owner: "samuel",
  bornDay: g.day || 1
 };
 g.cash -= cost;
 P.robo.units.push(unit);
 P.robo.offers = P.robo.offers.filter(o => o.id !== data.offerId);
 P.stats.robotsLaunched++;
 if (kind === "humanoide") {
  P.stats.humanoides++;
  puisHeadline("🧍 " + g.company + " présente ses premiers robots " +
   "humanoïdes « " + name + " » (" + unit.count + " unités, " +
   unit.detail + "). La ville regarde, partagée entre fierté " +
   "et questions.", "positif");
 } else {
  puisHeadline(def.icon + " " + g.company + " déploie « " + name +
   " » : " + unit.count + " " + def.name.toLowerCase() + " (" +
   unit.detail + ").", "positif");
 }
 /* Les concurrents réagissent. */
 for (const r of P.robo.rivals) {
  if (rng() < 0.5) {
   r.robots += puisInt(rng, 2, 10);
   if (kind === "humanoide" && rng() < 0.6) {
    r.humanoides += puisInt(rng, 1, 6);
    puisJournal("⚔️ " + r.name + " répond à tes humanoïdes en " +
     "accélérant son propre programme.");
   }
  }
 }
 puisRefreshOffers(false);
 return { unit, cost };
}
function puisBuyOffer(offerId) {
 const P = puisEnsure();
 const offer = P.robo.offers.find(o => o.id === offerId);
 if (!offer) return notify("Cette offre n'existe plus.", true);
 const result = puisLaunchRobots({ kind: offer.kind,
  name: offer.name, use: "travail", detail: offer.use,
  scale: "standard", safety: "standard", offerId: offer.id,
  offerCost: offer.cost, offerCount: offer.count,
  offerQuality: offer.quality });
 if (result.error) return notify(result.error, true);
 save(); render();
 notify("🤖 Parc « " + result.unit.name + " » en service !");
}
function puisRetireUnit(unitId) {
 const P = puisEnsure();
 const idx = P.robo.units.findIndex(u =>
  u.id === unitId && u.owner === "samuel");
 if (idx < 0) return;
 const unit = P.robo.units[idx];
 const resale = puisRoundNice(PUI_ROBOT_KINDS[unit.kind].baseCost *
  0.3 * (unit.condition / 100));
 g.cash += resale;
 P.robo.units.splice(idx, 1);
 puisJournal("🤖 Parc « " + unit.name + " » revendu pour " +
  money(resale) + ".");
 save(); render();
 notify("Parc revendu : +" + money(resale));
}
function puisMaintainRobots() {
 const P = puisEnsure();
 const mine = puisMyRobots();
 if (!mine.length) return notify("Aucun robot à entretenir.", true);
 const cost = puisRoundNice(mine.reduce((s, u) =>
  s + u.count * 260 * (1 - u.condition / 130), 0));
 if (g.cash < cost) {
  return notify("Entretien : " + money(cost) + " nécessaires.", true);
 }
 g.cash -= cost;
 for (const u of mine) {
  u.condition = clamp(u.condition + 38, 0, 100);
  u.safety = clamp(u.safety + 4, 0, 100);
 }
 P.robo.safety = clamp(P.robo.safety + 3, 0, 100);
 puisJournal("🔧 Grand entretien robotique : parcs remis à neuf " +
  "(" + money(cost) + ").");
 save(); render();
 notify("🔧 Robots entretenus : +" + "état et sécurité.");
}
function puisSafetyCampaign() {
 const P = puisEnsure();
 const cost = puisRoundNice(30000 + puisRobotCount() * 900);
 if (g.cash < cost) {
  return notify("Campagne de transparence : " + money(cost) +
   " nécessaires.", true);
 }
 g.cash -= cost;
 P.robo.acceptance = clamp(P.robo.acceptance + 6, 0, 100);
 P.robo.safety = clamp(P.robo.safety + 5, 0, 100);
 for (const u of puisMyRobots()) u.safety = clamp(u.safety + 3, 0, 100);
 puisHeadline("🤝 " + g.company + " ouvre ses ateliers robotiques " +
  "au public : démonstrations, questions, garde-fous expliqués. " +
  "L'acceptation des robots progresse.", "positif");
 save(); render();
 notify("🤝 Acceptation des robots en hausse.");
}

/* ---------- 17. Robotique au quotidien ---------- */
function puisRoboDaily(rng) {
 const P = puisEnsure();
 const mine = puisMyRobots();
 const rivalRobots = P.robo.rivals.reduce((s, r) =>
  s + r.robots + r.humanoides * 3, 0);
 const myCount = puisRobotCount();
 const share = (myCount + rivalRobots) > 0 ?
  myCount / (myCount + rivalRobots) : 0.5;
 const lawPressure = puisLawPressure(["robotique", "ia"]);
 let revenue = 0, cost = 0;
 for (const u of mine) {
  const def = PUI_ROBOT_KINDS[u.kind];
  const useMul = { travail: 1, services: 0.92, vente: 1.25,
   abonnements: 0.8 }[u.use] || 1;
  const demand = (0.35 + P.robo.acceptance / 130) *
   (0.6 + share * 0.8) * (0.55 + u.quality / 110) *
   (0.4 + u.condition / 140);
  let rev = def.rate * u.count * useMul * demand;
  if (u.use === "abonnements") {
   u.subs = Math.max(0, Math.round(u.subs +
    (u.count * 14 * P.robo.acceptance / 100 - u.subs) * 0.08 +
    puisBetween(rng, -3, 5)));
   rev += u.subs * (u.kind === "humanoide" ? 210 : 65);
  }
  if (u.use === "vente" && rng() < 0.3) {
   const sold = puisInt(rng, 1, Math.max(1, Math.round(u.count / 4)));
   u.sold += sold;
   P.robo.sold += sold;
   rev += sold * def.baseCost / Math.max(1, def.baseCount) * 0.55;
   u.count = Math.max(1, u.count - Math.round(sold / 2));
  }
  const upkeep = def.upkeep * u.count *
   (1 + lawPressure * 0.12) * (1.25 - u.condition / 220);
  u.revenue = Math.round(rev - upkeep);
  revenue += rev;
  cost += upkeep;
  u.condition = clamp(u.condition - puisBetween(rng, 0.15, 0.7) -
   (u.kind === "usine" ? 0.2 : 0), 4, 100);
  /* Usine automatisée : elle produit du stock réel. */
  if (u.kind === "usine" && g.products && g.products.length &&
      rng() < 0.55) {
   const p = puisPick(rng, g.products);
   p.stock = (p.stock || 0) + puisInt(rng, 2, 9);
  }
  /* Incidents et dérives : rares, liés à la sécurité. */
  const incidentP = clamp(0.02 * (1.6 - u.safety / 70) *
   (1.5 - u.condition / 90) *
   (u.kind === "humanoide" ? 1.5 : 1), 0.001, 0.09);
  if (rng() < incidentP) {
   P.robo.incidents++;
   P.stats.incidents++;
   const fine = puisRoundNice(12000 + u.count * 1400 *
    (1 + lawPressure));
   cost += fine;
   P.robo.acceptance = clamp(P.robo.acceptance -
    puisBetween(rng, 2, 6), 0, 100);
   g.reputation = clamp(g.reputation - puisBetween(rng, 0.5, 2));
   const what = puisPick(rng, [
    "a bloqué une rue pendant une heure",
    "a livré des colis à la mauvaise adresse",
    "s'est arrêté net au milieu du marché",
    "a répété la même phrase en boucle devant les clients",
    "a renversé un étal sans blesser personne",
    "a refusé de s'arrêter avant l'intervention d'un technicien"]);
   puisHeadline("⚠️ Incident robotique : un robot de « " + u.name +
    " » " + what + ". Réparations et dédommagements : " +
    money(fine) + ". L'acceptation des robots recule.", "negatif");
  }
 }
 P.robo.subs = mine.reduce((sum, u) => sum + (u.subs || 0), 0);
 /* Acceptation sociale : dérive douce selon l'expérience. */
 const target = clamp(48 + P.robo.safety * 0.28 +
  Math.min(14, myCount / 8) -
  Math.min(16, P.robo.incidents * 0.7) -
  (mine.some(u => u.kind === "humanoide") ? 4 : 0), 5, 96);
 P.robo.acceptance = clamp(P.robo.acceptance +
  (target - P.robo.acceptance) * 0.03 +
  puisBetween(rng, -0.4, 0.4), 0, 100);
 P.robo.safety = clamp(P.robo.safety +
  (mine.length ? (mine.reduce((s, u) => s + u.safety, 0) /
   mine.length - P.robo.safety) * 0.05 : 0), 0, 100);
 /* Les robots font aussi avancer la progression robotique. */
 const X = g.packa && g.packa.ext ? g.packa.ext : null;
 if (X && X.robotics && mine.length && puisAiState().ais.length) {
  X.robotics.progress = Math.min(100, X.robotics.progress + 0.12);
 }
 if (!P.robo.humanoideAnnounced && puisHumanoideUnlocked()) {
  P.robo.humanoideAnnounced = true;
  puisHeadline("🧍 SEUIL FRANCHI : tes IA, ta robotique et ta " +
   "recherche permettent désormais de créer des robots " +
   "humanoïdes (onglet Puissance).", "positif");
 }
 /* Concurrents robotiques autonomes. */
 for (const r of P.robo.rivals) {
  if (rng() < 0.055) {
   const human = puisHumanoideUnlocked() && rng() < 0.35;
   const added = puisInt(rng, 3, 16);
   if (human) r.humanoides += Math.max(1, Math.round(added / 3));
   else r.robots += added;
   r.model = puisGenName(rng, [r.model]);
   r.quality = clamp(r.quality + puisBetween(rng, -2, 5), 10, 98);
   P.stats.rivalRobots++;
   puisJournal("⚔️ " + r.name + " lance « " + r.model + " » : " +
    (human ? "ses humanoïdes arrivent sur le marché" :
     added + " nouveaux robots en service") +
    " (qualité " + Math.round(r.quality) + "/100).");
   if (rng() < 0.4) {
    puisHeadline("🤖 " + r.name + " déploie « " + r.model +
     " » et met la pression sur tes robots.", "neutre");
   }
  } else if (rng() < 0.012) {
   P.robo.acceptance = clamp(P.robo.acceptance - 1.5, 0, 100);
   puisJournal("⚠️ Incident chez " + r.name +
    " : toute la robotique en prend pour son grade dans les médias.");
  }
  r.share = Math.round(clamp(100 * (r.robots + r.humanoides * 3) /
   Math.max(1, myCount + rivalRobots), 0, 100));
 }
 return { revenue: Math.round(revenue), cost: Math.round(cost) };
}
function puisProductivityFactor() {
 if (!g || !g.puissance) return 1;
 const P = g.puissance;
 const robots = P.robo.units.filter(u => u.owner === "samuel")
  .reduce((s, u) => s + u.count * (u.kind === "usine" ? 6 :
   u.kind === "humanoide" ? 2 : 1), 0);
 let factor = 1 + Math.min(0.28, robots / 900);
 if (P.defense && P.defense.conflict) factor *= 0.82;
 if (P.defense && P.defense.sanctions.length) factor *= 0.96;
 return factor;
}

/* ---------- 16. Colonisation spatiale avancée ---------- */
function puisLaunchProgram(data) {
 const P = puisEnsure();
 const kind = data.kind;
 const def = PUI_SPACE_KINDS[kind];
 if (!def) return { error: "Programme spatial inconnu." };
 if (!puisSpaceKindUnlocked(kind)) {
  return { error: def.needs === "lune" ?
   "La mission Mars exige d'abord une base lunaire terminée." :
   "Il faut d'abord ta station orbitale en orbite " +
   "(onglet Espace) pour lancer " + def.name.toLowerCase() + "." };
 }
 if (P.space.programs.filter(p => p.owner === "samuel" &&
     p.status === "encours").length >= 3) {
  return { error: "Trois programmes spatiaux déjà en cours : " +
   "termine-en un avant d'en lancer un autre." };
 }
 const ambitionMul = { prudente: 1.3, standard: 1, audacieuse: 0.85 }
  [data.ambition] || 1;
 const partnerMul = { seul: 1, pays: 0.62, universite: 0.85,
  prive: 0.7 }[data.partner] || 1;
 const rng = puisNextRng();
 const total = puisRoundNice(def.baseCost * ambitionMul *
  partnerMul * puisBetween(rng, 0.9, 1.15));
 const upfront = puisRoundNice(total * 0.25);
 if (g.cash < upfront) {
  return { error: "Premier versement : " + money(upfront) +
   " nécessaires (25 % du programme de " + money(total) + ")." };
 }
 g.cash -= upfront;
 const name = (String(data.name || "").trim().slice(0, 40)) ||
  puisGenName(rng, P.space.programs.map(p => p.name));
 const stageNames = def.stages.map(s => s);
 /* Étape générée supplémentaire selon le contexte. */
 const extra = puisPick(rng, [
  "recrutement et formation des équipes",
  "tests des systèmes de survie",
  "négociation des fréquences et des assurances",
  "campagne publique et sponsoring",
  "simulation complète de la mission"]);
 stageNames.splice(1, 0, extra);
 const speedMul = { prudente: 1.35, standard: 1, audacieuse: 0.72 }
  [data.ambition] || 1;
 const stages = stageNames.map((s, i) => ({
  name: s,
  days: Math.max(7, Math.round(puisBetween(rng, 18, 55) *
   speedMul * (kind === "mars" ? 2.2 : 1))),
  done: false
 }));
 const program = {
  id: "sp" + P.counter, kind, name, owner: "samuel",
  ambition: data.ambition || "standard",
  partner: data.partner || "seul",
  total, paid: upfront, stages, stageIdx: 0,
  daysLeft: stages[0].days, status: "encours",
  risk: Math.round(clamp({ prudente: 12, standard: 24,
   audacieuse: 42 }[data.ambition] -
   puisAiState().researchLevel * 1.6 +
   puisBetween(rng, -4, 4), 3, 70)),
  crew: kind === "asteroide" ? 0 : puisInt(rng, 3, 12),
  bornDay: g.day || 1, revenue: 0
 };
 P.space.programs.push(program);
 P.stats.programsLaunched++;
 puisHeadline(def.icon + " " + g.company + " lance le programme « " +
  name + " » (" + def.name + ") : " + stages.length + " étapes, " +
  money(total) + " au total. Première étape : " + stages[0].name +
  ".", "positif");
 for (const r of P.space.rivals) {
  if (rng() < 0.6) {
   r.progress = Math.min(100, r.progress + puisInt(rng, 2, 7));
   puisJournal("🚀 " + r.name + " accélère son programme " +
    PUI_SPACE_KINDS[r.kind].name.toLowerCase() +
    " en réponse au tien.");
  }
 }
 return { program, upfront };
}
function puisSpaceDaily(rng) {
 const P = puisEnsure();
 let revenue = 0, cost = 0;
 if (!P.space.announced && puisColonisationUnlocked()) {
  P.space.announced = true;
  puisHeadline("🌕 Ta station orbitale ouvre la voie : base " +
   "lunaire et mines d'astéroïdes sont désormais possibles " +
   "(onglet Puissance).", "positif");
 }
 for (const prog of P.space.programs) {
  if (prog.owner !== "samuel") continue;
  const def = PUI_SPACE_KINDS[prog.kind];
  if (prog.status === "encours") {
   const daily = Math.round(prog.total * 0.75 /
    Math.max(30, prog.stages.reduce((s, x) => s + x.days, 0)));
   cost += daily;
   prog.paid += daily;
   prog.daysLeft--;
   if (rng() < 0.008) {
    const delay = puisInt(rng, 4, 18);
    prog.daysLeft += delay;
    puisJournal("🛠️ « " + prog.name + " » : retard technique de " +
     delay + " jours à l'étape « " +
     prog.stages[prog.stageIdx].name + " ». L'espace ne pardonne " +
     "pas la précipitation.");
   }
   if (prog.daysLeft <= 0) {
    const failP = prog.risk / 100 *
     (prog.stageIdx === prog.stages.length - 1 ? 0.55 : 0.22);
    if (rng() < failP) {
     if (prog.stageIdx === prog.stages.length - 1 &&
         rng() < 0.45) {
      prog.status = "echoue";
      P.stats.programsFailed++;
      P.space.prestige = Math.max(0, P.space.prestige - 25);
      g.reputation = clamp(g.reputation - 4);
      puisHeadline("💥 Échec du programme « " + prog.name +
       " » à l'étape finale. Équipage sain et sauf, mais " +
       money(prog.paid) + " investis sont perdus. Le programme " +
       "pourra être relancé.", "negatif");
      continue;
     }
     const extra = puisRoundNice(prog.total *
      puisBetween(rng, 0.03, 0.09));
     cost += extra;
     prog.daysLeft = puisInt(rng, 10, 30);
     puisJournal("⚠️ « " + prog.name + " » : incident à l'étape « " +
      prog.stages[prog.stageIdx].name + " », réparations " +
      money(extra) + " et " + prog.daysLeft + " jours de plus.");
     continue;
    }
    prog.stages[prog.stageIdx].done = true;
    prog.stageIdx++;
    if (prog.stageIdx >= prog.stages.length) {
     prog.status = "termine";
     P.stats.programsDone++;
     const prestigeGain = Math.round(def.prestige *
      (prog.partner === "pays" ? 0.7 : 1) *
      (prog.ambition === "audacieuse" ? 1.25 : 1));
     P.space.prestige += prestigeGain;
     const s = puisSpaceState();
     if (s) s.prestige = (s.prestige || 0) + prestigeGain;
     g.reputation = clamp(g.reputation + 6);
     if (g.packa && g.packa.media) {
      g.packa.media.buzz = clamp(g.packa.media.buzz + 18, -100, 100);
     }
     puisHeadline(def.icon + " « " + prog.name + " » RÉUSSI : " +
      def.name + " accomplie ! Prestige spatial +" + prestigeGain +
      ". " + (prog.kind === "lune" ?
       "La mission Mars devient envisageable." :
       prog.kind === "mars" ?
       "Ton drapeau flotte sur Mars, le monde entier regarde." :
       "Les minerais d'astéroïdes vont rapporter chaque jour."),
      "positif");
    } else {
     prog.daysLeft = prog.stages[prog.stageIdx].days;
     puisJournal(def.icon + " « " + prog.name + " » : étape « " +
      prog.stages[prog.stageIdx - 1].name +
      " » terminée. Suite : " + prog.stages[prog.stageIdx].name +
      " (" + prog.daysLeft + " jours).");
    }
   }
  } else if (prog.status === "termine") {
   if (prog.kind === "asteroide") {
    const rev = Math.round(puisBetween(rng, 180000, 520000) *
     (prog.partner === "prive" ? 0.72 : 1));
    revenue += rev;
    prog.revenue += rev;
    P.space.resources += puisBetween(rng, 0.4, 1.6);
   } else if (prog.kind === "lune") {
    const rev = Math.round(puisBetween(rng, 60000, 190000));
    revenue += rev;
    prog.revenue += rev;
    P.space.resources += puisBetween(rng, 0.1, 0.5);
    if (g.world && g.world.research && rng() < 0.5) {
     g.world.research.points += puisInt(rng, 2, 9);
    }
   } else if (prog.kind === "mars") {
    const rev = Math.round(puisBetween(rng, 90000, 300000));
    revenue += rev;
    prog.revenue += rev;
    if (rng() < 0.02) {
     puisJournal("🔴 Nouvelles de « " + prog.name +
      " » : l'équipe martienne transmet ses images, les écoles " +
      "de " + g.city.name + " les regardent en direct.");
    }
   }
   cost += Math.round(prog.total * 0.00012);
  }
 }
 /* Concurrents spatiaux autonomes. */
 for (const r of P.space.rivals) {
  if (r.done) continue;
  r.progress = Math.min(100, r.progress +
   puisBetween(rng, 0.05, 0.5));
  if (r.progress >= 100) {
   r.done = true;
   P.stats.rivalSpace++;
   puisHeadline("🚀 " + r.name + " termine son programme " +
    PUI_SPACE_KINDS[r.kind].name.toLowerCase() +
    " : la course spatiale continue, à toi de répondre.",
    "neutre");
  } else if (rng() < 0.01) {
   puisJournal("🚀 " + r.name + " avance sur " +
    PUI_SPACE_KINDS[r.kind].name.toLowerCase() + " (" +
    Math.round(r.progress) + " %).");
  }
 }
 return { revenue: Math.round(revenue), cost: Math.round(cost) };
}

/* ---------- 18. Diplomatie de guerre et paix ---------- */
function puisDefensePower() {
 const P = puisEnsure();
 const personnel = (g.world && g.world.defense) ?
  g.world.defense.personnel || 0 : 0;
 const readiness = (g.world && g.world.defense) ?
  g.world.defense.readiness || 20 : 20;
 return Math.round(clamp(personnel / 14 + P.defense.equipment * 0.45 +
  readiness * 0.35 + P.defense.alliances.length * 9, 0, 160));
}
function puisCountryPower(code) {
 const P = puisEnsure();
 if (P.defense.powers[code] === undefined) {
  const rng = puisRng(P.seed + puisHash(code).length * 131 +
   code.charCodeAt(0) * 17 + (code.charCodeAt(1) || 0));
  P.defense.powers[code] = puisInt(rng, 12, 72);
 }
 return P.defense.powers[code];
}
function puisPayDefense(cost) {
 if (g.nation && g.nation.founded && g.nation.cash >= cost) {
  g.nation.cash -= cost;
  return true;
 }
 if (g.cash >= cost) { g.cash -= cost; return true; }
 return false;
}
function puisRecruit() {
 if (!puisNationFounded()) {
  return notify("Fonde d'abord ta nation pour lever une armée.", true);
 }
 const P = puisEnsure();
 const count = 120;
 const cost = puisRoundNice(count * 2600);
 if (!puisPayDefense(cost)) {
  return notify("Recrutement : " + money(cost) + " nécessaires.", true);
 }
 g.world.defense.personnel += count;
 P.stats.recruited += count;
 P.defense.morale = clamp(P.defense.morale + 2, 0, 100);
 puisJournal("🛡️ " + count + " recrues rejoignent les forces de " +
  "défense (total " + puisNum(g.world.defense.personnel) +
  "). Formation, soldes et équipements à financer chaque jour.");
 save(); render();
 notify("🛡️ +" + count + " soldats recrutés et en formation.");
}
function puisEquip() {
 if (!puisNationFounded()) {
  return notify("Fonde d'abord ta nation pour équiper une armée.", true);
 }
 const P = puisEnsure();
 if (P.defense.equipment >= 100) {
  return notify("Équipement déjà au niveau maximal.", true);
 }
 const cost = puisRoundNice(900000 + P.defense.equipment * 45000);
 if (!puisPayDefense(cost)) {
  return notify("Équipement : " + money(cost) + " nécessaires.", true);
 }
 P.defense.equipment = clamp(P.defense.equipment +
  puisInt(puisNextRng(), 7, 13), 0, 100);
 g.world.defense.readiness = clamp(
  g.world.defense.readiness + 4, 0, 100);
 puisJournal("🎖️ Modernisation de l'équipement défensif (" +
  money(cost) + ") : niveau " + Math.round(P.defense.equipment) +
  "/100. La dissuasion repose sur la préparation, pas sur les menaces.");
 save(); render();
 notify("🎖️ Équipement modernisé.");
}
function puisCycleBudget() {
 const P = puisEnsure();
 P.defense.budgetLevel = (P.defense.budgetLevel + 1) % 4;
 const labels = ["minimal", "normal", "renforcé", "prioritaire"];
 puisJournal("💰 Budget de défense : niveau " +
  labels[P.defense.budgetLevel] +
  ". Chaque franc dépensé ici ne va ni aux écoles ni aux hôpitaux : " +
  "l'équilibre compte.");
 save(); render();
 notify("Budget défense : " + labels[P.defense.budgetLevel]);
}
function puisAllianceCandidates() {
 if (!g.world || !Array.isArray(g.world.markets)) return [];
 return g.world.markets
  .filter(m => m.code !== "TG")
  .map(m => {
   const d = (g.life && g.life.diplomacy &&
    g.life.diplomacy[m.code]) || null;
   return { code: m.code, name: countryName(m.code),
    relation: d ? d.relation : Math.round((m.confidence - 35) / 2),
    alliance: !!(d && d.alliance), trade: !!(d && d.trade),
    power: puisCountryPower(m.code) };
  })
  .sort((a, b) => b.relation - a.relation)
  .slice(0, 6);
}
function puisProposeAlliance(code) {
 if (!puisNationFounded()) {
  return notify("Fonde d'abord ta nation pour signer des alliances " +
   "militaires.", true);
 }
 const P = puisEnsure();
 const cand = puisAllianceCandidates().find(c => c.code === code) ||
  { code, name: countryName(code), relation: 0 };
 if (P.defense.alliances.includes(code)) {
  return notify("Alliance militaire déjà active avec " +
   cand.name + ".", true);
 }
 if (cand.relation < 25) {
  return notify("Relation trop faible avec " + cand.name + " (" +
   Math.round(cand.relation) + "/25) pour une alliance militaire. " +
   "Améliore-la d'abord en Diplomatie.", true);
 }
 const cost = 1500000;
 if (!puisPayDefense(cost)) {
  return notify("Alliance : " + money(cost) + " nécessaires.", true);
 }
 const rng = puisNextRng();
 if (rng() > 0.45 + cand.relation / 160) {
  puisJournal("🤝 " + cand.name + " reporte l'alliance militaire : " +
   "son parlement veut d'abord des garanties de paix régionale.");
  save(); render();
  return notify(cand.name + " hésite et reporte l'alliance.", true);
 }
 P.defense.alliances.push(code);
 if (typeof lifeDiplo === "function") {
  const d = lifeDiplo(code);
  d.alliance = true;
  d.relation = clamp(d.relation + 10, -100, 100);
 }
 g.world.defense.readiness = clamp(g.world.defense.readiness + 5, 0, 100);
 puisHeadline("🛡️ Alliance militaire défensive signée avec " +
  cand.name + " : assistance mutuelle en cas d'agression, " +
  "exercices communs et ligne directe entre états-majors.",
  "positif");
 save(); render();
 notify("🛡️ Alliance signée avec " + cand.name + " !");
}
function puisSpawnTension(rng) {
 const P = puisEnsure();
 if (!g.world || !Array.isArray(g.world.markets)) return null;
 const pool = g.world.markets.filter(m => m.code !== "TG" &&
  !P.defense.tensions.some(t => t.code === m.code) &&
  !(P.defense.conflict && P.defense.conflict.code === m.code));
 if (!pool.length) return null;
 /* Les pays à relation dégradée ou puissants pèsent plus. */
 const weighted = pool.map(m => {
  const d = (g.life && g.life.diplomacy &&
   g.life.diplomacy[m.code]) || null;
  const relation = d ? d.relation : 0;
  return { m, w: 1 + Math.max(0, -relation) / 25 +
   puisCountryPower(m.code) / 60 +
   (P.defense.alliances.includes(m.code) ? -0.8 : 0) };
 }).filter(x => x.w > 0.1);
 let roll = rng() * weighted.reduce((s, x) => s + x.w, 0);
 let chosen = weighted[0].m;
 for (const x of weighted) {
  roll -= x.w;
  if (roll <= 0) { chosen = x.m; break; }
 }
 const cause = puisPick(rng, PUI_TENSION_CAUSES);
 const tension = {
  id: "t" + P.counter, code: chosen.code,
  name: countryName(chosen.code), cause,
  level: puisInt(rng, 28, 52),
  sinceDay: g.day || 1, stance: ""
 };
 P.defense.tensions.push(tension);
 P.stats.tensions++;
 puisHeadline("⚠️ Tension avec " + tension.name + " : " + cause +
  ". Niveau " + tension.level + "/100. Négocier tôt coûte " +
  "toujours moins cher qu'un conflit.", "negatif");
 return tension;
}
function puisTensionAction(tensionId, action) {
 const P = puisEnsure();
 const t = P.defense.tensions.find(x => x.id === tensionId);
 const conflict = P.defense.conflict &&
  P.defense.conflict.id === tensionId ? P.defense.conflict : null;
 const target = t || conflict;
 if (!target) return notify("Cette crise n'existe plus.", true);
 const rng = puisNextRng();
 const d = typeof lifeDiplo === "function" ?
  lifeDiplo(target.code) : null;
 if (action === "negocier") {
  const cost = puisRoundNice(250000 + target.level * 9000);
  if (!puisPayDefense(cost)) {
   return notify("Négociation : " + money(cost) + " nécessaires " +
    "(médiateurs, déplacements, gestes d'apaisement).", true);
  }
  const successP = 0.55 + (d ? d.relation / 220 : 0) +
   P.defense.alliances.length * 0.04 -
   (conflict ? 0.18 : 0);
  if (rng() < successP) {
   if (conflict) {
    puisSignTreaty(conflict, rng);
   } else {
    target.level = clamp(target.level - puisInt(rng, 22, 40), 0, 100);
    target.stance = "négociation";
    if (d) d.relation = clamp(d.relation + 8, -100, 100);
    puisHeadline("🕊️ Négociations avec " + target.name +
     " : la tension retombe à " + Math.round(target.level) +
     "/100. Les diplomates ont évité le pire.", "positif");
   }
  } else {
   target.level = clamp(target.level + puisInt(rng, 2, 8), 0, 100);
   puisJournal("🕊️ Les négociations avec " + target.name +
    " piétinent pour l'instant (" + money(cost) +
    " engagés). La porte reste ouverte.");
  }
 } else if (action === "dissuader") {
  const cost = puisRoundNice(400000 + puisDefensePower() * 6000);
  if (!puisPayDefense(cost)) {
   return notify("Dissuasion : " + money(cost) + " nécessaires.", true);
  }
  g.world.defense.readiness = clamp(g.world.defense.readiness + 6, 0, 100);
  const stronger = puisDefensePower() >= puisCountryPower(target.code);
  if (stronger && rng() < 0.72) {
   target.level = clamp(target.level - puisInt(rng, 14, 28), 0, 100);
   target.stance = "dissuasion";
   puisHeadline("🛡️ Posture défensive claire face à " + target.name +
    " : la tension recule à " + Math.round(target.level) +
    "/100 sans un coup de feu. La préparation a servi à éviter " +
    "l'affrontement.", "positif");
  } else {
   target.level = clamp(target.level + puisInt(rng, 6, 15), 0, 100);
   if (d) d.relation = clamp(d.relation - 6, -100, 100);
   puisHeadline("⚠️ " + target.name + " répond à la dissuasion par " +
    "des manœuvres : tension à " + Math.round(target.level) +
    "/100. L'escalade est un risque réel.", "negatif");
  }
 } else if (action === "defendre") {
  const cost = puisRoundNice(600000 +
   (g.world.defense.personnel || 0) * 900);
  if (!puisPayDefense(cost)) {
   return notify("Mobilisation défensive : " + money(cost) +
    " nécessaires.", true);
  }
  g.world.defense.readiness = clamp(g.world.defense.readiness + 10, 0, 100);
  P.defense.morale = clamp(P.defense.morale + 3, 0, 100);
  g.happiness = clamp(g.happiness - 1.5);
  target.level = clamp(target.level - puisInt(rng, 4, 12), 0, 100);
  target.stance = "défense";
  puisJournal("🛡️ Mobilisation défensive et protection des " +
   "frontières face à " + target.name + " (" + money(cost) +
   "). Les familles des mobilisés vivent des semaines d'angoisse : " +
   "le bonheur de la ville en prend un coup.");
 } else if (action === "sanctionner") {
  if (P.defense.sanctions.includes(target.code)) {
   return notify("Sanctions déjà en vigueur contre " +
    target.name + ".", true);
  }
  P.defense.sanctions.push(target.code);
  const m = typeof getMarket === "function" ?
   getMarket(target.code) : null;
  if (m) {
   m.demand = clamp(m.demand - 18, 35, 200);
   m.stability = clamp(m.stability - 7, 0, 100);
  }
  if (d) {
   d.relation = clamp(d.relation - 14, -100, 100);
   d.trade = false;
  }
  target.level = clamp(target.level + puisInt(rng, 3, 10), 0, 100);
  target.stance = "sanctions";
  puisHeadline("🚫 Sanctions économiques contre " + target.name +
   " : ses exportations chutent, mais tes propres commerçants " +
   "perdent aussi un marché. La pression a un prix des deux côtés.",
   "neutre");
 } else {
  return;
 }
 save(); render();
}
function puisSignTreaty(conflict, rng) {
 const P = puisEnsure();
 const terms = [];
 const pool = [...PUI_TREATY_TERMS];
 const count = puisInt(rng, 2, 3);
 for (let i = 0; i < count; i++) {
  terms.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
 }
 const treaty = {
  id: "tr" + P.counter, code: conflict.code, name: conflict.name,
  day: g.day || 1, terms,
  displaced: conflict.displaced || 0,
  cost: conflict.cost || 0
 };
 P.defense.treaties.unshift(treaty);
 P.defense.treaties = P.defense.treaties.slice(0, 30);
 P.stats.treaties++;
 P.defense.conflict = null;
 P.defense.tensions = P.defense.tensions.filter(t =>
  t.code !== conflict.code);
 P.defense.sanctions = P.defense.sanctions.filter(c =>
  c !== conflict.code);
 const d = typeof lifeDiplo === "function" ?
  lifeDiplo(conflict.code) : null;
 if (d) d.relation = clamp(d.relation + 16, -100, 100);
 const m = typeof getMarket === "function" ?
  getMarket(conflict.code) : null;
 if (m) m.stability = clamp(m.stability + 10, 0, 100);
 g.happiness = clamp(g.happiness + 3);
 puisHeadline("🕊️ TRAITÉ DE PAIX signé avec " + conflict.name +
  " : " + terms.join(" ; ") + ". Bilan du conflit : " +
  puisNum(treaty.displaced) + " personnes déplacées, " +
  money(treaty.cost) + " dépensés. La reconstruction commence, " +
  "et les familles rentrent chez elles.", "positif");
 return treaty;
}
function puisDefenseDaily(rng) {
 const P = puisEnsure();
 let cost = 0;
 const founded = puisNationFounded();
 const personnel = (g.world && g.world.defense) ?
  g.world.defense.personnel || 0 : 0;
 if (founded && personnel > 0) {
  const budgetMul = [0.55, 1, 1.6, 2.4][P.defense.budgetLevel] || 1;
  cost += Math.round(personnel * 95 * budgetMul +
   P.defense.equipment * 420 * budgetMul);
  const targetReadiness = clamp(22 + P.defense.budgetLevel * 16 +
   P.defense.equipment * 0.35 + P.defense.morale * 0.12, 5, 97);
  g.world.defense.readiness = clamp(g.world.defense.readiness +
   (targetReadiness - g.world.defense.readiness) * 0.04 +
   puisBetween(rng, -0.4, 0.4), 0, 100);
  P.defense.morale = clamp(P.defense.morale +
   (P.defense.budgetLevel >= 2 ? 0.15 : -0.08) +
   (P.defense.conflict ? -0.5 : 0.05), 5, 100);
  if (g.nation.cash >= cost) g.nation.cash -= cost;
  else { g.cash -= cost; }
  cost = 0; /* déjà payé ci-dessus */
 }
 /* Les pays s'arment et réagissent à ta puissance. */
 const myPower = puisDefensePower();
 for (const code of Object.keys(P.defense.powers)) {
  const drift = puisBetween(rng, -0.25, 0.55) +
   (founded && myPower > P.defense.powers[code] + 25 ? 0.35 : 0) +
   (P.defense.tensions.some(t => t.code === code) ? 0.3 : 0);
  P.defense.powers[code] = clamp(P.defense.powers[code] + drift, 5, 130);
 }
 if (founded && rng() < 0.02 &&
     Object.keys(P.defense.powers).length < 16 &&
     g.world && Array.isArray(g.world.markets)) {
  const code = puisPick(rng, g.world.markets).code;
  if (code !== "TG" && P.defense.powers[code] === undefined) {
   puisCountryPower(code);
   puisJournal("🌍 " + countryName(code) +
    " augmente son budget de défense : la région surveille " +
    "l'équilibre des forces.");
  }
 }
 /* Naissance de tensions (nation fondée, monde vivant). */
 if (founded && !P.defense.conflict &&
     P.defense.tensions.length < 3 && rng() < 0.016) {
  puisSpawnTension(rng);
 }
 /* Évolution des tensions. */
 for (const t of [...P.defense.tensions]) {
  const d = (g.life && g.life.diplomacy &&
   g.life.diplomacy[t.code]) || null;
  const relation = d ? d.relation : 0;
  const deterrence = myPower - puisCountryPower(t.code);
  let delta = puisBetween(rng, -1.6, 1.9) - relation / 90 -
   (deterrence > 15 ? 0.7 : deterrence < -15 ? -0.5 : 0) -
   P.defense.alliances.length * 0.12 +
   (P.defense.sanctions.includes(t.code) ? 0.35 : 0);
  t.level = clamp(t.level + delta, 0, 100);
  if (t.level <= 4) {
   P.defense.tensions = P.defense.tensions.filter(x => x !== t);
   puisHeadline("🕊️ La tension avec " + t.name +
    " s'est dissipée : le dialogue et le temps ont fait leur œuvre.",
    "positif");
  } else if (t.level >= 88 && !P.defense.conflict) {
   /* Conflit limité : conséquence, jamais un objectif. */
   P.defense.tensions = P.defense.tensions.filter(x => x !== t);
   P.defense.conflict = {
    id: t.id, code: t.code, name: t.name, cause: t.cause,
    level: t.level, sinceDay: g.day || 1, days: 0,
    displaced: 0, cost: 0, stance: ""
   };
   P.stats.conflicts++;
   g.happiness = clamp(g.happiness - 4);
   if (g.packa && g.packa.media) {
    g.packa.media.buzz = clamp(g.packa.media.buzz - 14, -100, 100);
   }
   puisHeadline("🚨 CONFLIT LIMITÉ avec " + t.name + " (" + t.cause +
    "). Les habitants des zones frontalières fuient, les marchés " +
    "chutent, les médias du monde entier regardent. Négocier un " +
    "traité de paix doit être la priorité.", "negatif");
  }
 }
 /* Conflit en cours : coûts humains et économiques quotidiens. */
 const c = P.defense.conflict;
 if (c) {
  c.days++;
  const dailyCost = Math.round(180000 + personnel * 700 +
   puisCountryPower(c.code) * 2600);
  c.cost += dailyCost;
  if (g.nation && g.nation.founded && g.nation.cash >= dailyCost) {
   g.nation.cash -= dailyCost;
  } else {
   g.cash -= dailyCost;
  }
  const fled = puisInt(rng, 4, 38);
  c.displaced += fled;
  P.defense.displaced += fled;
  g.happiness = clamp(g.happiness - 0.22);
  g.reputation = clamp(g.reputation - 0.08);
  const m = typeof getMarket === "function" ? getMarket(c.code) : null;
  if (m) {
   m.demand = clamp(m.demand - 0.6, 35, 200);
   m.stability = clamp(m.stability - 0.5, 0, 100);
  }
  if (c.days % 7 === 0) {
   puisJournal("🚨 Conflit avec " + c.name + " : jour " + c.days +
    ", " + puisNum(c.displaced) + " personnes déplacées, " +
    money(c.cost) + " dépensés. Chaque jour de plus éloigne " +
    "des familles de chez elles.");
  }
  /* Épuisement : une fenêtre de négociation s'ouvre. */
  if (c.days > 45 && rng() < 0.05) {
   puisHeadline("🕊️ Épuisement des deux côtés : " + c.name +
    " accepte des pourparlers de paix. À toi de négocier le traité " +
    "(onglet Puissance).", "neutre");
   c.level = clamp(c.level - 12, 40, 100);
  }
  if (c.days > 150) {
   puisSignTreaty(c, rng);
   puisJournal("🕊️ Cessez-le-feu imposé par l'épuisement général : " +
    "personne ne « gagne » un tel bilan.");
  }
 }
 return { revenue: 0, cost: Math.round(cost) };
}

/* ---------- Moteur quotidien Puissance (Moteur du Monde) ---------- */
function puisDaily() {
 if (!g) return;
 const P = puisEnsure();
 const rng = puisNextRng();
 const robo = puisRoboDaily(rng);
 const space = puisSpaceDaily(rng);
 const defense = puisDefenseDaily(rng);
 const lawCost = Math.round(
  puisLawPressure(["robotique", "espace", "defense"]) *
  (150 + puisRobotCount() * 14));
 const revenue = robo.revenue + space.revenue;
 const cost = robo.cost + space.cost + defense.cost + lawCost;
 P.lastRevenue = Math.round(revenue);
 P.lastCost = Math.round(cost);
 g.cash += Math.round(revenue - cost);
 /* Effets croisés doux. */
 g.happiness = clamp(g.happiness + clamp(
  (P.robo.acceptance - 52) * 0.0006 +
  (P.defense.conflict ? -0.03 : 0), -0.06, 0.04));
 if ((g.day || 1) % 7 === 0 &&
     (puisRobotCount() > 0 || P.space.programs.length ||
      puisNationFounded())) {
  puisJournal("⚡ Bilan puissance de la semaine : score " +
   puisPowerScore() + "/100 · " + puisNum(puisRobotCount()) +
   " robots (acceptation " + Math.round(P.robo.acceptance) +
   "/100) · prestige spatial " + puisNum(P.space.prestige) +
   " · tension maximale " + Math.round(puisMaxTension()) + "/100.");
 }
}

/* ---------- Lois du gouvernement dans ces domaines ---------- */
(function puisRegisterLawDomains() {
 if (typeof PACKA_LAW_DOMAINS === "undefined") return;
 const add = domain => {
  if (!PACKA_LAW_DOMAINS.some(d => d.id === domain.id)) {
   PACKA_LAW_DOMAINS.push(domain);
  }
 };
 const extend = (id, extraClauses, extraWhen) => {
  const domain = PACKA_LAW_DOMAINS.find(d => d.id === id);
  if (!domain) return;
  for (const clause of extraClauses) {
   if (!domain.clauses.includes(clause)) {
    domain.clauses.push(clause);
   }
  }
  const prevWhen = domain.when;
  domain.when = () => {
   try { if (prevWhen()) return true; } catch (e) {}
   try { return extraWhen(); } catch (e) { return false; }
  };
 };
 add({ id: "robotique", icon: "🤖", name: "Robotique et humanoïdes",
  when: () => !!(g.puissance &&
   (g.puissance.robo.units.length > 0 ||
    g.puissance.robo.rivals.some(r => r.robots > 25))),
  clauses: ["registre obligatoire des robots en service",
   "bouton d'arrêt et supervision humaine obligatoires",
   "assurance responsabilité pour les robots autonomes",
   "taxe de reconversion des emplois automatisés",
   "interdiction des humanoïdes non audités"],
  fx: m => ({ perAi: 0.01 * m, repDaily: 0.02 * m }) });
 add({ id: "defense", icon: "🛡️", name: "Défense et paix",
  when: () => !!(g.nation && g.nation.founded &&
   (g.puissance && (g.puissance.defense.tensions.length > 0 ||
    g.puissance.defense.conflict ||
    (g.world && g.world.defense &&
     g.world.defense.personnel > 0)))),
  clauses: ["contrôle parlementaire du budget de défense",
   "fonds d'aide aux familles déplacées",
   "transparence des marchés d'équipement",
   "service civique de reconstruction après conflit"],
  fx: m => ({ cashRate: 0.00005 * m, happinessDaily: 0.02 * m }) });
 extend("espace",
  ["protection des sites d'atterrissage lunaires",
   "partage des ressources d'astéroïdes",
   "plan de secours pour les équipages spatiaux"],
  () => !!(g.puissance && g.puissance.space.programs.length > 0));
 extend("ia",
  ["audit des IA qui pilotent des robots",
   "responsabilité en cas d'incident robotique"],
  () => !!(g.puissance && g.puissance.robo.units.length > 0));
})();

/* ---------- Missions et défis liés (moteur existant) ---------- */
const puisPrevPackaMetricDefs =
 typeof packaMetricDefs === "function" ? packaMetricDefs : null;
if (puisPrevPackaMetricDefs) {
 packaMetricDefs = function () {
  const defs = puisPrevPackaMetricDefs();
  const num = n => Math.round(n).toLocaleString("fr-FR");
  defs.puisRobots = { domain: "tech", page: "puissance",
   label: "Robots en service",
   get: () => puisRobotCount(),
   fmt: n => num(n) + " robots",
   inc: (d, rng) => Math.max(6,
    puisRobotCount() * 0.35) * packaBetween(rng, 0.8, 1.8) *
    Math.sqrt(d) };
  defs.puisAccept = { domain: "ville", page: "puissance",
   label: "Acceptation des robots",
   get: () => Math.round(puisEnsure().robo.acceptance),
   fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 4, 9) * Math.sqrt(d),
   cap: 95 };
  defs.puisSpacePrestige = { domain: "tech", page: "puissance",
   label: "Prestige de colonisation spatiale",
   get: () => puisEnsure().space.prestige,
   fmt: n => num(n) + " de prestige",
   inc: (d, rng) => packaBetween(rng, 25, 90) * Math.sqrt(d),
   ok: () => puisColonisationUnlocked() };
  defs.puisPeace = { domain: "diplomatie", page: "puissance",
   label: "Paix régionale",
   get: () => Math.round(100 - puisMaxTension()),
   fmt: n => Math.round(n) + "/100 de paix",
   inc: (d, rng) => packaBetween(rng, 5, 11) * Math.sqrt(d),
   cap: 98, ok: () => puisNationFounded() };
  defs.puisReadiness = { domain: "nation", page: "puissance",
   label: "Préparation défensive",
   get: () => Math.round(g.world && g.world.defense ?
    g.world.defense.readiness : 0),
   fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 4, 9) * Math.sqrt(d),
   cap: 96, ok: () => puisNationFounded() };
  defs.puisPower = { domain: "nation", page: "puissance",
   label: "Score de puissance",
   get: () => puisPowerScore(),
   fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 3, 7) * Math.sqrt(d),
   cap: 95 };
  return defs;
 };
}
const puisPrevPackaCauses =
 typeof packaCauses === "function" ? packaCauses : null;
if (puisPrevPackaCauses) {
 packaCauses = function () {
  const causes = puisPrevPackaCauses();
  const P = puisEnsure();
  if (puisRobotCount() > 0 && P.robo.acceptance < 42) {
   causes.push({ id: "robots-rejet-puis",
    text: "les habitants de " + g.city.name +
     " se méfient de tes robots (acceptation " +
     Math.round(P.robo.acceptance) + "/100)",
    weight: 3, domains: ["ville", "tech", "medias"] });
  }
  if (puisHumanoideUnlocked() &&
      !P.robo.units.some(u => u.kind === "humanoide")) {
   causes.push({ id: "humanoides-puis",
    text: "tes IA sont prêtes pour les humanoïdes, " +
     "les concurrents aussi",
    weight: 3, domains: ["tech", "business"] });
  }
  if (P.space.programs.some(p => p.status === "encours")) {
   causes.push({ id: "espace-puis",
    text: "ton programme spatial fait rêver " + g.city.name,
    weight: 2, domains: ["tech", "medias"] });
  }
  if (P.defense.conflict) {
   causes.push({ id: "conflit-puis",
    text: "le conflit avec " + P.defense.conflict.name +
     " pèse sur les familles et l'économie",
    weight: 5, domains: ["diplomatie", "nation", "finance"] });
  } else if (puisMaxTension() > 55) {
   causes.push({ id: "tension-puis",
    text: "la tension régionale inquiète les marchés",
    weight: 3, domains: ["diplomatie", "nation"] });
  }
  return causes;
 };
}
const puisPrevPackaLockedDomains =
 typeof packaLockedDomains === "function" ?
  packaLockedDomains : null;
if (puisPrevPackaLockedDomains) {
 packaLockedDomains = function () {
  const locks = puisPrevPackaLockedDomains();
  if (!puisHumanoideUnlocked()) {
   locks.push("🧍 Missions humanoïdes : qualité IA 80, " +
    "8 capacités, recherche niv. 3, robotique 60 %");
  }
  if (!puisColonisationUnlocked()) {
   locks.push("🌕 Missions colonisation : mets ta station " +
    "orbitale en orbite (onglet Espace)");
  }
  if (!puisNationFounded()) {
   locks.push("🛡️ Missions défense et paix : fonde ta nation");
  }
  return locks;
 };
}

/* ---------- Interface contextuelle et désaturée ---------- */
function puisInjectCss() {
 if (puisCssDone) return;
 puisCssDone = true;
 const style = document.createElement("style");
 style.id = "puisCss";
 style.textContent = `
  .puis-card{border-color:#5a4a7a!important;
   background:linear-gradient(170deg,#1a1c3f,#0b1429)}
  .puis-meta{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}
  .puis-pill{display:inline-flex;align-items:center;gap:5px;
   padding:6px 10px;border-radius:999px;background:#1e2246;
   border:1px solid #3d4378;font-size:12.5px;color:#e0e7ff}
  .puis-pill.good{border-color:#2b6b5c;color:#a7f3d0}
  .puis-pill.bad{border-color:#7a2b3a;color:#fecdd3}
  .puis-row{display:flex;justify-content:space-between;gap:10px;
   align-items:flex-start;padding:10px 0;
   border-bottom:1px solid #2a2f52}
  .puis-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
  .puis-lock{opacity:.85;border-style:dashed!important}`;
 document.head.appendChild(style);
}
function puisBar(label, cur, target) {
 return `<div class="between"><small>${label}</small>
  <b>${Math.round(cur)} / ${target}</b></div>
  <div class="bar"><i style="width:${clamp(cur / target * 100)}%"></i></div>`;
}
function puisHumanoideCard() {
 const s = puisAiState();
 const unlocked = puisHumanoideUnlocked();
 if (unlocked) {
  return `<div class="card puis-card" style="margin-top:15px">
   <h3>🧍 Robots humanoïdes <span class="tag">DÉBLOQUÉ</span></h3>
   <p class="muted">Tes IA auto-améliorantes, ta robotique et ta
   recherche sont assez avancées. Crée tes humanoïdes avec
   l'assistant guidé : usage, taille du parc, garde-fous.
   Attention : incidents, acceptation sociale et lois
   robotique comptent autant que la technique.
   <b>Simulation dans le jeu, pas de vrais robots.</b></p>
   <div class="puis-actions">
    <button onclick="puisWizard('puisRobot')">
    🧭 Assistant guidé : créer des robots (humanoïdes inclus)</button>
   </div>
  </div>`;
 }
 return `<div class="card puis-card puis-lock" style="margin-top:15px">
  <h3>🧍 Robots humanoïdes <span class="tag">🔒 En préparation</span></h3>
  <p class="muted">Ils arriveront quand tes IA auto-améliorantes,
  ta robotique et ta recherche seront assez avancées
  (simulation dans le jeu). En attendant, robots livreurs,
  ouvriers et usines automatisées sont déjà là.</p>
  ${puisBar("Meilleure qualité d'IA", s.bestQuality, 80)}
  ${puisBar("Capacités apprises par tes IA", s.totalCaps, 8)}
  ${puisBar("Niveau de recherche", s.researchLevel, 3)}
  ${puisBar("Progression robotique", s.robotics.progress || 0, 60)}
 </div>`;
}
function puisRoboCard() {
 const P = puisEnsure();
 puisInjectCss();
 const mine = puisMyRobots();
 const offers = puisRefreshOffers(false);
 return `<div class="card puis-card" style="margin-top:15px">
  <h3>🤖 Robotique de ${esc(g.company)}</h3>
  <p class="muted">Usines automatisées par tes IA, robots
  livreurs et ouvriers : ils travaillent, servent, se vendent
  ou se louent par abonnement. Coûts d'entretien, incidents
  possibles, acceptation sociale à surveiller, concurrents
  robotiques actifs chaque jour.</p>
  <div class="puis-meta">
   <span class="puis-pill">🤖 ${puisNum(puisRobotCount())} robots</span>
   <span class="puis-pill ${P.robo.acceptance >= 55 ? "good" :
    P.robo.acceptance < 38 ? "bad" : ""}">🤝 Acceptation
    ${Math.round(P.robo.acceptance)}/100</span>
   <span class="puis-pill">🛡️ Sécurité
    ${Math.round(P.robo.safety)}/100</span>
   <span class="puis-pill">⚠️ ${P.robo.incidents} incident(s)</span>
   <span class="puis-pill">🔁 ${puisNum(P.robo.subs)} abonnements</span>
  </div>
  <div class="puis-actions">
   <button onclick="puisWizard('puisRobot')">
   🧭 Assistant guidé : créer des robots</button>
   <button class="secondary" onclick="puisMaintainRobots()">
   🔧 Entretenir les parcs</button>
   <button class="secondary" onclick="puisSafetyCampaign()">
   🤝 Campagne de transparence</button>
   <button class="secondary" onclick="puisRefreshOffersAction()">
   🔄 Nouvelles offres générées</button>
  </div>
  ${mine.length ? mine.map(u => {
   const def = PUI_ROBOT_KINDS[u.kind];
   return `<div class="puis-row"><div>
    <b>${def.icon} ${esc(u.name)}</b>
    <small class="muted">· ${u.count} ${def.name.toLowerCase()} ·
    ${esc(u.detail)} · usage ${esc(u.use)}
    ${u.aiName ? "· piloté par " + esc(u.aiName) : ""}</small>
    <br><small class="muted">Qualité ${Math.round(u.quality)}/100 ·
    sécurité ${Math.round(u.safety)}/100 · état
    ${Math.round(u.condition)}/100${u.subs ?
     " · " + puisNum(u.subs) + " abonnés" : ""}${u.sold ?
     " · " + puisNum(u.sold) + " vendus" : ""}</small></div>
    <div style="text-align:right">
     <b class="${u.revenue >= 0 ? "green" : "red"}">
     ${u.revenue >= 0 ? "+" : "−"}${money(Math.abs(u.revenue))}/jour</b>
     <br><button class="secondary"
      onclick="puisRetireUnit('${u.id}')">Revendre</button>
    </div></div>`;
  }).join("") :
  `<p class="muted" style="margin-top:10px">Aucun robot pour
   l'instant : le premier parc de livreurs ci-dessous est
   abordable dès le début.</p>`}
  <h3 style="margin-top:14px">💡 Parcs générés pour toi aujourd'hui</h3>
  ${offers.map(o => {
   const def = PUI_ROBOT_KINDS[o.kind];
   return `<div class="puis-row"><div>
    <b>${def.icon} ${esc(o.name)}</b>
    <small class="muted">· ${o.count} ${def.name.toLowerCase()} ·
    ${esc(o.use)} · qualité ${o.quality}/100</small></div>
    <button ${g.cash < o.cost ? "disabled" : ""}
     onclick="puisBuyOffer('${o.id}')">
     Déployer — ${money(o.cost)}</button></div>`;
  }).join("")}
  <h3 style="margin-top:14px">⚔️ Concurrents robotiques</h3>
  ${P.robo.rivals.map(r => `<div class="puis-row"><div>
   <b>🤖 ${esc(r.name)}</b>
   <small class="muted">· modèle « ${esc(r.model)} » ·
   ${puisNum(r.robots)} robots${r.humanoides ?
    " · " + puisNum(r.humanoides) + " humanoïdes" : ""} ·
   qualité ${Math.round(r.quality)}/100</small></div>
   <span class="puis-pill">${Math.round(r.share)} % du parc</span>
  </div>`).join("")}
 </div>` + puisHumanoideCard();
}
function puisRefreshOffersAction() {
 puisEnsure().robo.offers = [];
 puisRefreshOffers(true);
 save(); render();
 notify("💡 Nouvelles offres robotiques générées.");
}
function puisSpaceCard() {
 const P = puisEnsure();
 puisInjectCss();
 const s = puisSpaceState();
 if (!puisColonisationUnlocked()) {
  return `<div class="card puis-card puis-lock" style="margin-top:15px">
   <h3>🌕 Colonisation spatiale <span class="tag">🔒 En préparation</span></h3>
   <p class="muted">Base lunaire, mines d'astéroïdes puis mission
   Mars arriveront après ton programme spatial existant :
   agence, satellites, puis station orbitale.</p>
   ${puisBar("Agence spatiale", s.agency ? 1 : 0, 1)}
   ${puisBar("Satellites en orbite",
    (s.telecom || 0) + (s.weather || 0), 2)}
   ${puisBar("Station orbitale", s.station ? 1 : 0, 1)}
   <div class="puis-actions">
    <button class="secondary" onclick="go('space')">
    🚀 Programme spatial actuel</button>
   </div>
  </div>`;
 }
 const kinds = Object.keys(PUI_SPACE_KINDS);
 return `<div class="card puis-card" style="margin-top:15px">
  <h3>🌕 Colonisation spatiale avancée</h3>
  <p class="muted">Base lunaire, mines d'astéroïdes, mission Mars :
  étapes générées, retards et échecs possibles, revenus,
  ressources et prestige. Les agences et entreprises rivales
  avancent aussi, chaque jour.</p>
  <div class="puis-meta">
   <span class="puis-pill good">⭐ Prestige colonisation
    ${puisNum(P.space.prestige)}</span>
   <span class="puis-pill">⛏️ Ressources spatiales
    ${P.space.resources.toFixed(1).replace(".", ",")} t</span>
   ${kinds.map(k => `<span class="puis-pill ${
    puisSpaceKindUnlocked(k) ? "good" : ""}">
    ${PUI_SPACE_KINDS[k].icon} ${PUI_SPACE_KINDS[k].name} :
    ${puisProgramDone(k) ? "accomplie" :
     puisSpaceKindUnlocked(k) ? "possible" :
     "🔒 " + (PUI_SPACE_KINDS[k].needs === "lune" ?
      "base lunaire d'abord" : "station d'abord")}</span>`).join("")}
  </div>
  <div class="puis-actions">
   <button onclick="puisWizard('puisSpace')">
   🧭 Assistant guidé : lancer un programme</button>
  </div>
  ${P.space.programs.filter(p => p.owner === "samuel").length ?
   P.space.programs.filter(p => p.owner === "samuel").map(prog => {
    const def = PUI_SPACE_KINDS[prog.kind];
    const doneStages = prog.stages.filter(x => x.done).length;
    return `<div class="puis-row"><div>
     <b>${def.icon} ${esc(prog.name)}</b>
     <small class="muted">· ${def.name} · ambition
     ${esc(prog.ambition)} · partenaire ${esc(prog.partner)} ·
     risque ${prog.risk}/100</small>
     <br><small class="muted">${prog.status === "termine" ?
      "✅ Accompli · revenus cumulés " + money(prog.revenue) :
      prog.status === "echoue" ?
      "💥 Échoué à l'étape finale · " + money(prog.paid) +
       " investis" :
      "Étape " + (prog.stageIdx + 1) + "/" + prog.stages.length +
       " : " + esc(prog.stages[prog.stageIdx].name) + " · encore " +
       prog.daysLeft + " jours · investi " + money(prog.paid) +
       " / " + money(prog.total)}</small>
     <div class="bar"><i style="width:${clamp(
      doneStages / prog.stages.length * 100)}%"></i></div>
    </div></div>`;
   }).join("") :
   `<p class="muted" style="margin-top:10px">Aucun programme de
    colonisation lancé : la Lune t'attend.</p>`}
  <h3 style="margin-top:14px">🚀 Concurrents spatiaux</h3>
  ${P.space.rivals.map(r => `<div class="puis-row"><div>
   <b>🚀 ${esc(r.name)}</b>
   <small class="muted">· ${PUI_SPACE_KINDS[r.kind].name} ·
   ${r.done ? "✅ terminé" : Math.round(r.progress) + " %"}</small>
   </div><div class="bar" style="min-width:90px">
   <i style="width:${clamp(r.progress)}%"></i></div></div>`).join("")}
 </div>`;
}
function puisDefenseCard() {
 const P = puisEnsure();
 puisInjectCss();
 if (!puisNationFounded()) {
  return `<div class="card puis-card puis-lock" style="margin-top:15px">
   <h3>🛡️ Défense, guerre et paix <span class="tag">🔒 Nation requise</span></h3>
   <p class="muted">Armée, alliances militaires, tensions et
   traités de paix arriveront quand tu auras fondé ta nation.
   Simulation stratégique responsable : les conséquences
   humaines et économiques des conflits seront montrées,
   jamais glorifiées.</p>
   <div class="puis-actions">
    <button class="secondary" onclick="go('nation')">
    🏛️ Ma nation</button>
   </div>
  </div>`;
 }
 const personnel = g.world.defense.personnel || 0;
 const readiness = Math.round(g.world.defense.readiness || 0);
 const budgetLabels = ["minimal", "normal", "renforcé", "prioritaire"];
 const c = P.defense.conflict;
 const crisisHtml = (target, isConflict) => `
  <div class="puis-row"><div>
   <b>${isConflict ? "🚨 Conflit limité" : "⚠️ Tension"} avec
   ${esc(target.name)}</b>
   <small class="muted">· ${esc(target.cause)} · niveau
   ${Math.round(target.level)}/100${isConflict ?
    " · jour " + target.days + " · " +
    puisNum(target.displaced) + " personnes déplacées · " +
    money(target.cost) + " dépensés" : ""}</small>
   <div class="puis-actions">
    <button onclick="puisTensionAction('${target.id}','negocier')">
    🕊️ ${isConflict ? "Négocier la paix" : "Négocier"}</button>
    <button class="secondary"
     onclick="puisTensionAction('${target.id}','dissuader')">
    🛡️ Dissuader</button>
    <button class="secondary"
     onclick="puisTensionAction('${target.id}','defendre')">
    🏰 Défendre</button>
    <button class="secondary"
     onclick="puisTensionAction('${target.id}','sanctionner')">
    🚫 Sanctionner</button>
   </div>
  </div></div>`;
 return `<div class="card puis-card" style="margin-top:15px">
  <h3>🛡️ Défense, guerre et paix — ${esc(g.nation.name || "ta nation")}</h3>
  <p class="muted">Recrutement, équipement, budget, alliances :
  la préparation sert d'abord à éviter les conflits. Si une
  crise éclate, négocier tôt coûte toujours moins cher — en
  argent comme en vies bouleversées.</p>
  <div class="puis-meta">
   <span class="puis-pill">🎖️ ${puisNum(personnel)} soldats</span>
   <span class="puis-pill">🛡️ Préparation ${readiness}/100</span>
   <span class="puis-pill">🔧 Équipement
    ${Math.round(P.defense.equipment)}/100</span>
   <span class="puis-pill">💪 Moral
    ${Math.round(P.defense.morale)}/100</span>
   <span class="puis-pill">⚖️ Puissance défensive
    ${puisDefensePower()}</span>
   <span class="puis-pill ${puisMaxTension() > 55 ? "bad" : "good"}">
    🕊️ Tension max ${Math.round(puisMaxTension())}/100</span>
  </div>
  <div class="puis-actions">
   <button onclick="puisRecruit()">🎖️ Recruter 120 soldats</button>
   <button class="secondary" onclick="puisEquip()">
   🔧 Moderniser l'équipement</button>
   <button class="secondary" onclick="puisCycleBudget()">
   💰 Budget défense : ${budgetLabels[P.defense.budgetLevel]}</button>
  </div>
  ${c ? crisisHtml(c, true) : ""}
  ${P.defense.tensions.map(t => crisisHtml(t, false)).join("")}
  ${!c && !P.defense.tensions.length ?
   `<p class="muted" style="margin-top:10px">🕊️ Aucune crise en
    cours. Les pays voisins s'arment et réagissent à ta
    puissance chaque jour : garde de bonnes relations.</p>` : ""}
  <h3 style="margin-top:14px">🤝 Alliances militaires</h3>
  ${P.defense.alliances.length ? P.defense.alliances.map(code =>
   `<div class="puis-row"><div><b>🛡️ ${esc(countryName(code))}</b>
    <small class="muted">· assistance mutuelle défensive ·
    puissance ${Math.round(puisCountryPower(code))}</small></div>
   </div>`).join("") :
   `<p class="muted">Aucune alliance militaire pour l'instant.</p>`}
  ${puisAllianceCandidates().filter(x =>
    !P.defense.alliances.includes(x.code)).slice(0, 4)
    .map(x => `<div class="puis-row"><div>
     <b>${esc(x.name)}</b>
     <small class="muted">· relation ${Math.round(x.relation)} ·
     puissance ${Math.round(x.power)}</small></div>
     <button class="secondary" ${x.relation < 25 ? "disabled" : ""}
      onclick="puisProposeAlliance('${x.code}')">
      Proposer une alliance${x.relation < 25 ?
       " (relation 25+)" : ""}</button></div>`).join("")}
  ${P.defense.treaties.length ?
   `<h3 style="margin-top:14px">🕊️ Traités de paix signés</h3>` +
   P.defense.treaties.slice(0, 5).map(t =>
    `<div class="puis-row"><div><b>🕊️ ${esc(t.name)}</b>
     <small class="muted">· jour ${t.day} · ${t.terms.map(esc)
      .join(" ; ")}</small></div></div>`).join("") : ""}
  <h3 style="margin-top:14px">🌍 Équilibre des forces</h3>
  ${Object.keys(P.defense.powers)
    .sort((a, b) => P.defense.powers[b] - P.defense.powers[a])
    .slice(0, 6).map(code => `<div class="puis-row"><div>
     <b>${esc(countryName(code))}</b>
     <small class="muted">· puissance militaire
     ${Math.round(P.defense.powers[code])}</small></div>
     <div class="bar" style="min-width:90px"><i style="width:${
      clamp(P.defense.powers[code])}%"></i></div></div>`).join("")}
 </div>`;
}
function puisJournalCard() {
 const P = puisEnsure();
 return `<div class="card puis-card" style="margin-top:15px">
  <h3>📖 Journal de la puissance</h3>
  ${P.journal.length ? P.journal.slice(0, 25).map(j =>
   `<div class="puis-row"><div><small class="muted">Jour ${j.day}
    </small><br>${esc(j.text)}</div></div>`).join("") :
   `<p class="muted">Robots, espace, diplomatie : tout s'écrira ici.</p>`}
 </div>`;
}
function puisRivalsCard() {
 const P = puisEnsure();
 return `<div class="card puis-card" style="margin-top:15px">
  <h3>⚔️ Concurrents de puissance</h3>
  <p class="muted">Robotique : ${P.robo.rivals.map(r =>
   esc(r.name) + " (" + puisNum(r.robots) + " robots" +
   (r.humanoides ? ", " + puisNum(r.humanoides) +
    " humanoïdes" : "") + ")").join(" · ")}.<br>
  Espace : ${P.space.rivals.map(r => esc(r.name) + " (" +
   PUI_SPACE_KINDS[r.kind].name.toLowerCase() + " " +
   (r.done ? "terminé" : Math.round(r.progress) + " %") + ")")
   .join(" · ")}.</p>
  <div class="puis-actions">
   <button class="secondary" onclick="go('puissance')">
   ⚡ Ouvrir Puissance</button>
  </div>
 </div>`;
}
function puisView() {
 const P = puisEnsure();
 puisInjectCss();
 const net = P.lastRevenue - P.lastCost;
 return `
 <div class="hero">
  <span class="tag">⚡ PUISSANCE · ROBOTIQUE · HUMANOÏDES ·
   COLONISATION · GUERRE ET PAIX</span>
  <h1 style="margin-top:10px">La puissance, avec ses responsabilités</h1>
  <p>Robots qui travaillent pour toi, humanoïdes quand tes IA
  seront prêtes, Lune, Mars et astéroïdes après ta station,
  et une diplomatie où la paix se négocie. Les concurrents et
  les pays avancent chaque jour, avec ou sans tes clics.</p>
  <div class="puis-meta">
   <span class="puis-pill good">⚡ Score de puissance
    ${puisPowerScore()}/100</span>
   <span class="puis-pill">🤖 ${puisNum(puisRobotCount())} robots</span>
   <span class="puis-pill">🌕 Prestige spatial
    ${puisNum(P.space.prestige)}</span>
   <span class="puis-pill ${puisMaxTension() > 55 ? "bad" : "good"}">
    🕊️ Tension max ${Math.round(puisMaxTension())}/100</span>
   <span class="puis-pill ${net >= 0 ? "good" : "bad"}">
    💰 Puissance : ${net >= 0 ? "+" : "−"}${money(Math.abs(net))}/jour
   </span>
  </div>
 </div>
 <details class="desat-fold" style="margin-top:15px" open>
  <summary>🤖 Robotique et humanoïdes</summary>
  <div class="desat-fold-body">${puisRoboCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>🌕 Colonisation spatiale avancée</summary>
  <div class="desat-fold-body">${puisSpaceCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>🛡️ Défense, guerre et paix</summary>
  <div class="desat-fold-body">${puisDefenseCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>📖 Journal de la puissance</summary>
  <div class="desat-fold-body">${puisJournalCard()}</div>
 </details>`;
}

/* ---------- Assistants guidés une étape à la fois ---------- */
function puisWizard(kind) {
 if (!g) return;
 puisEnsure();
 if (kind === "puisSpace" && !puisColonisationUnlocked()) {
  return notify("Colonisation verrouillée : mets d'abord ta station " +
   "orbitale en orbite (onglet Espace).", true);
 }
 reaWizardStart(kind);
}
const puisPrevWizardStart = reaWizardStart;
const puisPrevWizardSteps = reaWizardSteps;
const puisPrevWizardFinish = reaWizardFinish;
const puisPrevWizardRender = reaWizardRender;

reaWizardStart = function (kind) {
 if (kind === "puisRobot" || kind === "puisSpace") {
  puisWizardNames = [];
  let guard = 0;
  while (puisWizardNames.length < 3 && guard++ < 30) {
   const rng = puisNextRng();
   const name = puisGenName(rng, puisWizardNames);
   if (!puisWizardNames.includes(name)) puisWizardNames.push(name);
  }
 }
 puisPrevWizardStart(kind);
};
reaWizardSteps = function (kind) {
 if (kind === "puisRobot") {
  const kinds = Object.keys(PUI_ROBOT_KINDS)
   .filter(puisRobotKindAvailable);
  return [
   { key: "kind", title: "Quels robots veux-tu créer ?",
    type: "choice",
    choices: kinds.map(k => [k, PUI_ROBOT_KINDS[k].icon + " " +
     PUI_ROBOT_KINDS[k].name + " — dès " +
     money(PUI_ROBOT_KINDS[k].baseCost) + " (" +
     PUI_ROBOT_KINDS[k].uses[0] + ")"]) },
   { key: "use", title: "À quoi vont-ils servir ?",
    type: "choice",
    choices: PUI_ROBOT_USES.map(([id, label]) => [id, label]) },
   { key: "scale", title: "Quelle taille de parc ?",
    type: "choice", choices: [
     ["petit", "🌱 Petit parc : 60 % du coût, pour commencer"],
     ["standard", "🤖 Parc standard : coût de référence"],
     ["grand", "🏭 Grand parc : 2,2× le coût, présence massive"]] },
   { key: "safety", title: "Quels garde-fous ?",
    type: "choice",
    choices: PUI_SAFETY_LEVELS.map(([id, label]) => [id, label]) },
   { key: "name", title: "Comment s'appelle ce parc de robots ?",
    type: "choice",
    choices: puisWizardNames.map(n => [n, "🤖 « " + n + " »"]) },
   { key: "recap", title: "Récapitulatif", type: "recap",
    recap: d => {
     const def = PUI_ROBOT_KINDS[d.kind] || PUI_ROBOT_KINDS.livreur;
     const scale = { petit: 0.6, standard: 1, grand: 2.2 }
      [d.scale] || 1;
     const safetyMul = { leger: 0.85, standard: 1, strict: 1.25 }
      [d.safety] || 1;
     const cost = puisRoundNice(def.baseCost * scale * safetyMul);
     const ai = puisAiState().ais[0];
     return def.icon + " <b>« " + esc(d.name) + " »</b> — " +
      def.name + "<br>Usage : " + esc(d.use) + " · parc " +
      esc(d.scale) + " · garde-fous " + esc(d.safety) +
      (ai ? "<br>Piloté par ton IA <b>" + esc(ai.name) +
       "</b> (qualité " + Math.round(ai.quality) + "/100)" : "") +
      "<br>💰 Coût : <b>" + money(cost) + "</b>" +
      "<br>Trésorerie après : " + money(g.cash - cost) +
      "<br>Revenus quotidiens selon acceptation, qualité et " +
      "concurrence ; incidents possibles, entretien à prévoir." +
      (d.kind === "humanoide" ?
       "<br>🧍 Humanoïdes : acceptation sociale et lois " +
       "robotique à surveiller de près." : "");
    } }
  ];
 }
 if (kind === "puisSpace") {
  const kinds = Object.keys(PUI_SPACE_KINDS)
   .filter(puisSpaceKindUnlocked);
  return [
   { key: "kind", title: "Quel programme de colonisation ?",
    type: "choice",
    choices: kinds.map(k => [k, PUI_SPACE_KINDS[k].icon + " " +
     PUI_SPACE_KINDS[k].name + " — dès " +
     money(PUI_SPACE_KINDS[k].baseCost) + ", prestige +" +
     PUI_SPACE_KINDS[k].prestige]) },
   { key: "ambition", title: "Quelle ambition ?",
    type: "choice",
    choices: PUI_AMBITIONS.map(([id, label]) => [id, label]) },
   { key: "partner", title: "Avec qui ?",
    type: "choice",
    choices: PUI_PARTNERS.map(([id, label]) => [id, label]) },
   { key: "name", title: "Comment s'appelle ce programme ?",
    type: "choice",
    choices: puisWizardNames.map(n => [n,
     "🚀 Programme « " + n + " »"]) },
   { key: "recap", title: "Récapitulatif", type: "recap",
    recap: d => {
     const def = PUI_SPACE_KINDS[d.kind] || PUI_SPACE_KINDS.lune;
     const ambitionMul = { prudente: 1.3, standard: 1,
      audacieuse: 0.85 }[d.ambition] || 1;
     const partnerMul = { seul: 1, pays: 0.62, universite: 0.85,
      prive: 0.7 }[d.partner] || 1;
     const total = puisRoundNice(def.baseCost * ambitionMul *
      partnerMul);
     return def.icon + " <b>Programme « " + esc(d.name) +
      " »</b> — " + def.name + "<br>Ambition " + esc(d.ambition) +
      " · partenaire " + esc(d.partner) +
      "<br>Étapes : " + def.stages.map(esc).join(" → ") +
      "<br>💰 Total estimé : <b>" + money(total) +
      "</b> (25 % tout de suite : " + money(total * 0.25) + ")" +
      "<br>Trésorerie après le premier versement : " +
      money(g.cash - total * 0.25) +
      "<br>Retards, incidents et échec final possibles ; " +
      "revenus, ressources et prestige à la réussite.";
    } }
  ];
 }
 return puisPrevWizardSteps(kind);
};
reaWizardFinish = function () {
 if (!reaWizard) return;
 const kind = reaWizard.kind;
 const d = reaWizard.data;
 if (kind === "puisRobot") {
  const result = puisLaunchRobots(d);
  if (result.error) return reaWizardError(result.error);
  reaWizardClose();
  save(); render();
  notify("🤖 Parc « " + result.unit.name + " » en service !");
  return;
 }
 if (kind === "puisSpace") {
  const result = puisLaunchProgram(d);
  if (result.error) return reaWizardError(result.error);
  reaWizardClose();
  save(); render();
  notify("🚀 Programme « " + result.program.name + " » lancé !");
  return;
 }
 puisPrevWizardFinish();
};
reaWizardRender = function () {
 puisPrevWizardRender();
 if (!reaWizard) return;
 const labels = { puisRobot: "🤖 Déployer les robots",
  puisSpace: "🚀 Lancer le programme" };
 if (!labels[reaWizard.kind]) return;
 const steps = reaWizardVisibleSteps();
 if (reaWizard.step < steps.length - 1) return;
 const btns = document.querySelectorAll(".rea-wiz-nav button");
 const last = btns[btns.length - 1];
 if (last) last.textContent = labels[reaWizard.kind];
};

/* ---------- Validation sauvegarde (attaques rejetées) ---------- */
function puisHasDangerousKey(obj, depth) {
 if (!obj || typeof obj !== "object" || depth > 9) return false;
 for (const k of Object.keys(obj)) {
  if (k === "__proto__" || k === "constructor" ||
      k === "prototype") return true;
  if (puisHasDangerousKey(obj[k], depth + 1)) return true;
 }
 return false;
}
function puisValid(P) {
 if (P === undefined || P === null) return true;
 const num = x => typeof x === "number" && Number.isFinite(x) &&
  Math.abs(x) < 1e15;
 const str = x => typeof x === "string" && x.length <= 500;
 if (!P || typeof P !== "object" || Array.isArray(P)) return false;
 if (puisHasDangerousKey(P, 0)) return false;
 if (!num(P.seed) || !num(P.counter)) return false;
 if (!Array.isArray(P.seen) || P.seen.length > 2000 ||
     !P.seen.every(x => typeof x === "string" && x.length <= 160)) {
  return false;
 }
 if (!Array.isArray(P.journal) || P.journal.length > 300 ||
     !P.journal.every(x => x && num(x.day) && str(x.text))) {
  return false;
 }
 const section = name => P[name] && typeof P[name] === "object" &&
  !Array.isArray(P[name]);
 for (const name of ["robo", "space", "defense", "stats"]) {
  if (!section(name)) return false;
 }
 if (![P.robo.acceptance, P.robo.safety].every(v =>
     num(v) && v >= 0 && v <= 100) ||
     !Array.isArray(P.robo.units) || P.robo.units.length > 200 ||
     !P.robo.units.every(u => u && str(u.id) && str(u.name) &&
      Object.prototype.hasOwnProperty.call(PUI_ROBOT_KINDS, u.kind) &&
      ["samuel", "rival"].includes(u.owner) &&
      num(u.count) && u.count >= 0 && u.count <= 100000 &&
      num(u.quality) && u.quality >= 0 && u.quality <= 100 &&
      num(u.safety) && u.safety >= 0 && u.safety <= 100 &&
      num(u.condition) && u.condition >= 0 && u.condition <= 100) ||
     !Array.isArray(P.robo.offers) || P.robo.offers.length > 12 ||
     !P.robo.offers.every(o => o && str(o.id) && str(o.name) &&
      Object.prototype.hasOwnProperty.call(PUI_ROBOT_KINDS, o.kind) &&
      num(o.cost) && o.cost >= 0 && o.cost < 1e12) ||
     !Array.isArray(P.robo.rivals) || P.robo.rivals.length > 30 ||
     !P.robo.rivals.every(r => r && str(r.name) &&
      num(r.robots) && r.robots >= 0)) return false;
 if (!num(P.space.resources) || P.space.resources < 0 ||
     !num(P.space.prestige) || P.space.prestige < 0 ||
     !Array.isArray(P.space.programs) ||
     P.space.programs.length > 80 ||
     !P.space.programs.every(p => p && str(p.id) && str(p.name) &&
      Object.prototype.hasOwnProperty.call(PUI_SPACE_KINDS, p.kind) &&
      ["encours", "termine", "echoue"].includes(p.status) &&
      num(p.total) && p.total >= 0 && p.total < 1e13 &&
      Array.isArray(p.stages) && p.stages.length <= 12 &&
      p.stages.every(s => s && str(s.name) && num(s.days)) &&
      num(p.stageIdx) && num(p.daysLeft)) ||
     !Array.isArray(P.space.rivals) || P.space.rivals.length > 30 ||
     !P.space.rivals.every(r => r && str(r.name) &&
      Object.prototype.hasOwnProperty.call(PUI_SPACE_KINDS, r.kind) &&
      num(r.progress))) return false;
 if (![0, 1, 2, 3].includes(P.defense.budgetLevel) ||
     !num(P.defense.equipment) || P.defense.equipment < 0 ||
     P.defense.equipment > 100 ||
     !num(P.defense.morale) || P.defense.morale < 0 ||
     P.defense.morale > 100 ||
     !Array.isArray(P.defense.alliances) ||
     P.defense.alliances.length > 60 ||
     !P.defense.alliances.every(c => typeof c === "string" &&
      c.length <= 4) ||
     !Array.isArray(P.defense.tensions) ||
     P.defense.tensions.length > 20 ||
     !P.defense.tensions.every(t => t && str(t.id) && str(t.code) &&
      str(t.name) && num(t.level) && t.level >= 0 &&
      t.level <= 100) ||
     !Array.isArray(P.defense.treaties) ||
     P.defense.treaties.length > 60 ||
     !P.defense.treaties.every(t => t && str(t.name) &&
      Array.isArray(t.terms)) ||
     !Array.isArray(P.defense.sanctions) ||
     P.defense.sanctions.length > 60 ||
     !P.defense.powers || typeof P.defense.powers !== "object" ||
     Array.isArray(P.defense.powers) ||
     !Object.values(P.defense.powers).every(v => num(v) &&
      v >= 0 && v <= 500)) return false;
 if (P.defense.conflict !== null &&
     P.defense.conflict !== undefined) {
  const c = P.defense.conflict;
  if (!c || !str(c.id) || !str(c.code) || !str(c.name) ||
      !num(c.level) || !num(c.days) || !num(c.displaced) ||
      !num(c.cost)) return false;
 }
 if (!Object.values(P.stats).every(num)) return false;
 return true;
}

/* ---------- Intégration au moteur ---------- */
const puisPrevRender = render;
const puisPrevSave = save;
const puisPrevValidSave = validSave;
const puisPrevNewGame = newGame;
const puisPrevSettings = settingsView;
const puisPrevTechSimulateDay = techSimulateDay;
const puisPrevPopRefresh = popRefreshIndicators;
const puisPrevCalculateDemand = calculateDemand;
const puisPrevCityStats = cityStats;

techSimulateDay = function () {
 puisPrevTechSimulateDay();
 try { puisDaily(); } catch (e) { /* jamais bloquer le jeu */ }
};
popRefreshIndicators = function () {
 const P = puisPrevPopRefresh();
 try {
  if (P && g && g.puissance) {
   let bonus = 0;
   if (puisRobotCount() > 0) {
    bonus += (g.puissance.robo.acceptance - 50) * 0.04;
   }
   bonus += Math.min(5, g.puissance.space.prestige / 60);
   if (g.puissance.defense.conflict) bonus -= 9;
   else bonus -= Math.max(0, puisMaxTension() - 55) * 0.06;
   P.attractiveness = Math.round(clamp(P.attractiveness + bonus));
  }
 } catch (e) {}
 return P;
};
calculateDemand = function (p) {
 const base = puisPrevCalculateDemand(p);
 if (!g || !g.puissance) return base;
 return base * puisProductivityFactor();
};
cityStats = function () {
 const s = puisPrevCityStats();
 try {
  if (g && g.puissance) {
   s.jobs += Math.round(puisRobotCount() * 0.35) +
    Math.round((g.world && g.world.defense ?
     g.world.defense.personnel || 0 : 0) * 0.2);
  }
 } catch (e) {}
 return s;
};
settingsView = function () {
 const P = puisEnsure();
 return puisPrevSettings() + `
 <div class="card puis-card" style="margin-top:15px">
  <h3>⚡ Puissance (Pack D)</h3>
  <p>Robotique et humanoïdes, colonisation spatiale, défense
  et paix vivent chaque jour avec le Moteur du Monde.
  Score de puissance : ${puisPowerScore()}/100 ·
  ${puisNum(puisRobotCount())} robots · prestige spatial
  ${puisNum(P.space.prestige)} · tension max
  ${Math.round(puisMaxTension())}/100.</p>
  <button onclick="go('puissance')">Ouvrir la puissance</button>
 </div>`;
};
save = function () {
 if (g) puisEnsure();
 return puisPrevSave();
};
validSave = function (data) {
 try {
  if (!puisPrevValidSave(data)) return false;
  return puisValid(data ? data.puissance : undefined);
 } catch (e) {
  return false;
 }
};
newGame = function () {
 puisPrevNewGame();
 if (g) {
  puisEnsure();
  puisJournal("🤖 Premier parc de robots livreurs abordable dans " +
   "l'onglet Puissance, quand tu seras prêt. Les concurrents " +
   "robotiques, eux, sont déjà en service.");
  puisJournal("🧍🌕 Humanoïdes et colonisation spatiale : de la " +
   "fin de progression, avec progression visible dès maintenant " +
   "dans Puissance.");
  save();
  render();
 }
};

(function puisInsertPage() {
 const idx = pages.findIndex(p => p[0] === "societe");
 const at = idx >= 0 ? idx + 1 : pages.length;
 if (!pages.some(p => p[0] === "puissance")) {
  pages.splice(at, 0, ["puissance", "⚡ Puissance"]);
 }
 if (typeof POP_CATEGORIES !== "undefined") {
  const empire = POP_CATEGORIES.find(c => c[0] === "empire");
  if (empire && !empire[3].includes("puissance")) {
   empire[3].push("puissance");
  }
 }
})();

function puisContextualHtml() {
 const fold = (title, html) =>
  `<details class="desat-fold" style="margin-top:15px">
   <summary>${title}</summary>
   <div class="desat-fold-body">${html}</div></details>`;
 if (page === "ai") {
  return fold("🤖🧍 Robotique et humanoïdes", puisRoboCard());
 }
 if (page === "space") {
  return fold("🌕 Colonisation spatiale avancée", puisSpaceCard());
 }
 if (page === "diplomacy" || page === "nation") {
  return fold("🛡️ Défense, guerre et paix", puisDefenseCard());
 }
 if (page === "rivals") {
  return fold("⚔️ Concurrents de puissance", puisRivalsCard());
 }
 if (page === "news") {
  return fold("📖 Journal de la puissance", puisJournalCard());
 }
 if (page === "finance") {
  const P = puisEnsure();
  const net = P.lastRevenue - P.lastCost;
  return fold("⚡ Revenus et coûts de la puissance",
   `<div class="card puis-card" style="margin-top:15px">
    <h3>⚡ La puissance dans tes finances</h3>
    <p>Recettes du jour (robots, abonnements, ventes, mines
    spatiales) : <b>${money(P.lastRevenue)}</b><br>
    Coûts du jour (entretien, programmes spatiaux, lois) :
    <b>${money(P.lastCost)}</b><br>
    Solde : <b class="${net >= 0 ? "green" : "red"}">
    ${net >= 0 ? "+" : "−"}${money(Math.abs(net))}/jour</b></p>
    <div class="puis-actions">
     <button class="secondary" onclick="go('puissance')">
     ⚡ Détail par domaine</button></div>
   </div>`);
 }
 return "";
}
render = function () {
 if (!g) { puisPrevRender(); puisLastPage = page; return; }
 puisEnsure();
 puisInjectCss();
 const samePage = puisLastPage === page;
 let scrollY = 0, trayLeft = null;
 try { scrollY = window.scrollY || 0; } catch (e) {}
 try {
  const tray = document.querySelector(".ui-tray");
  if (tray) trayLeft = tray.scrollLeft;
 } catch (e) {}
 if (page === "puissance") {
  page = "home";
  try { puisPrevRender(); } finally { page = "puissance"; }
  const content = document.querySelector(".content");
  if (content) {
   content.innerHTML =
    (saveWarning ?
     `<div class="notice">Sauvegarde locale indisponible.</div>` : "") +
    puisView();
   const safe = document.createElement("div");
   safe.className = "ui-bottom-safe";
   safe.setAttribute("aria-hidden", "true");
   content.appendChild(safe);
  }
  const buttons = document.querySelectorAll("nav button");
  buttons.forEach((button, i) => {
   button.classList.toggle("active",
    pages[i] && pages[i][0] === "puissance");
  });
  if (typeof popSelectCategory === "function") {
   try { popSelectCategory("empire"); } catch (e) {}
  }
 } else {
  puisPrevRender();
  try {
   const content = document.querySelector(".content");
   if (content && !content.querySelector(".puis-wrap")) {
    const html = puisContextualHtml();
    if (html) {
     const wrap = document.createElement("div");
     wrap.className = "puis-wrap";
     wrap.innerHTML = html;
     const safe = content.querySelector(".ui-bottom-safe");
     if (safe) content.insertBefore(wrap, safe);
     else content.appendChild(wrap);
    }
   }
  } catch (e) { /* jamais bloquer le jeu */ }
 }
 /* Pastille discrète dans la bannière : score de puissance. */
 try {
  const hud = document.querySelector("header .pop-hud");
  if (hud && !hud.querySelector(".puis-pill-hud")) {
   const pill = document.createElement("span");
   pill.className = "pop-pill puis-pill-hud";
   pill.title = "Score de puissance";
   pill.textContent = "⚡ " + puisPowerScore() + "/100";
   hud.appendChild(pill);
  }
 } catch (e) {}
 /* Défilement préservé : le tick quotidien n'arrache rien. */
 if (samePage) {
  try {
   if (scrollY) window.scrollTo(0, scrollY);
   const tray = document.querySelector(".ui-tray");
   if (tray && trayLeft !== null) tray.scrollLeft = trayLeft;
  } catch (e) {}
 }
 puisLastPage = page;
};

/* Gestionnaires appelés depuis le HTML. */
window.puisWizard = puisWizard;
window.puisBuyOffer = puisBuyOffer;
window.puisRetireUnit = puisRetireUnit;
window.puisMaintainRobots = puisMaintainRobots;
window.puisSafetyCampaign = puisSafetyCampaign;
window.puisRefreshOffersAction = puisRefreshOffersAction;
window.puisRecruit = puisRecruit;
window.puisEquip = puisEquip;
window.puisCycleBudget = puisCycleBudget;
window.puisProposeAlliance = puisProposeAlliance;
window.puisTensionAction = puisTensionAction;
