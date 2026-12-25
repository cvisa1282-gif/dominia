"use strict";

/*
 DOMINIA PACK C — SOCIÉTÉ (2026-12-25, demande de Samuel)
 Extension chargée après economie.js, avant bootWorld().
  9. ÉDUCATION : cours/écoles/universités générés, citoyens
     formés en ingénieurs/médecins/chercheurs/artistes,
     qualité des employés, recherche, bourses, programmes
     générés, concurrents éducatifs privés, lois éducation.
 10. SANTÉ PUBLIQUE : cliniques/hôpitaux, épidémies
     génératives, vaccination, espérance de vie,
     productivité et population, concurrents santé, lois.
 14. JUSTICE ET SÉCURITÉ : postes de police, tribunaux,
     criminalité quotidienne (chômage, inégalités,
     éclairage), procès génératifs avec choix, corruption,
     stabilité, concurrents sécurité privée.
 13. ENVIRONNEMENT : pollution (usines, énergie,
     transports), forêts, propreté, catastrophes naturelles
     génératives, bonheur/attractivité/santé, lois,
     concurrents verts.
  7. TOURISME : auberges/hôtels/monuments, festivals
     générés, visiteurs étrangers quotidiens selon
     attractivité/culture/transports/médias, revenus,
     concurrents touristiques.
 15. CULTURE ET CINÉMA : studios, films générés
     procéduralement (titre/genre/casting/budget, assistant
     guidé une étape à la fois), box-office incertain,
     artistes, prestige/tourisme/médias, concurrents studios.
  8. SPORT : club de foot créé via assistant guidé (nom,
     couleurs, stade), championnat autonome avec clubs
     concurrents générés, matchs simulés, transferts,
     supporters, revenus, réputation.
 Équilibre « nouvelle partie à zéro » : premier cours,
 première clinique, premier poste, première auberge, petit
 studio, premier film et premier club abordables avec le
 capital de départ (même en Difficile) ; les grands
 équipements se débloquent avec la population.
 État sauvegardé dans g.societe ; anciennes parties migrées
 en douceur (absent = créé). Aucune option supprimée.
 Noms globaux préfixés « soc » / « SOC ».
*/

const SOC_VERSION = 1;
const SOC_MAX_FACILITIES = 72;
const SOC_MAX_FILMS = 40;
const SOC_CLUB_COST = 90000;

let socCssDone = false;
let socLastPage = null;
let socEnsuring = false;
let socWizardFilmTitles = [];
let socWizardClubColors = [];

/* ---------- Aléatoire ensemencé + signatures anti-doublon ---------- */
function socRng(seed) {
 let a = seed >>> 0;
 return function () {
  a |= 0; a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
 };
}
function socPick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
function socBetween(rng, min, max) { return min + rng() * (max - min); }
function socInt(rng, min, max) {
 return Math.floor(socBetween(rng, min, max + 1));
}
function socHash(text) {
 let h = 2166136261;
 for (let i = 0; i < text.length; i++) {
  h ^= text.charCodeAt(i);
  h = Math.imul(h, 16777619);
 }
 return (h >>> 0).toString(36);
}
function socRoundNice(n) {
 if (typeof ecoRoundNice === "function") return ecoRoundNice(n);
 if (n >= 1000000) return Math.round(n / 50000) * 50000;
 if (n >= 100000) return Math.round(n / 5000) * 5000;
 if (n >= 10000) return Math.round(n / 500) * 500;
 if (n >= 1000) return Math.round(n / 50) * 50;
 return Math.max(1, Math.round(n));
}
function socNum(n) {
 return Math.round(Number(n || 0)).toLocaleString("fr-FR");
}
function socClamp100(n) { return clamp(Number(n) || 0, 0, 100); }

/* ---------- Domaines et équipements ---------- */
/* unlockPop : population minimale (0 = dès le début).
   baseCost : ordre de grandeur ; l'offre générée fait varier
   nom, quartier, qualité, capacité et prix autour de cette base. */
const SOC_DOMAINS = {
 education: { icon: "🎓", name: "Éducation", kinds: {
  cours: { icon: "📚", name: "Centre de cours", baseCost: 60000,
   capacity: 60, fee: 14, unlockPop: 0 },
  ecole: { icon: "🏫", name: "École", baseCost: 420000,
   capacity: 320, fee: 11, unlockPop: 120 },
  universite: { icon: "🎓", name: "Université", baseCost: 1800000,
   capacity: 1400, fee: 26, unlockPop: 500 } } },
 sante: { icon: "🏥", name: "Santé publique", kinds: {
  clinique: { icon: "🩺", name: "Clinique", baseCost: 80000,
   capacity: 90, fee: 22, unlockPop: 0 },
  hopital: { icon: "🏥", name: "Hôpital", baseCost: 900000,
   capacity: 650, fee: 30, unlockPop: 300 } } },
 justice: { icon: "⚖️", name: "Justice et sécurité", kinds: {
  poste: { icon: "🚓", name: "Poste de police", baseCost: 55000,
   capacity: 220, fee: 0, unlockPop: 0 },
  tribunal: { icon: "⚖️", name: "Tribunal", baseCost: 650000,
   capacity: 900, fee: 4, unlockPop: 250 } } },
 environnement: { icon: "🌿", name: "Environnement", kinds: {
  parc: { icon: "🌳", name: "Parc et jardins", baseCost: 45000,
   capacity: 300, fee: 2, unlockPop: 0 },
  recyclage: { icon: "♻️", name: "Centre de recyclage",
   baseCost: 280000, capacity: 800, fee: 6, unlockPop: 180 },
  foret: { icon: "🌲", name: "Forêt urbaine protégée",
   baseCost: 700000, capacity: 2000, fee: 1, unlockPop: 450 } } },
 tourisme: { icon: "🧳", name: "Tourisme", kinds: {
  auberge: { icon: "🛏️", name: "Auberge", baseCost: 70000,
   capacity: 45, fee: 900, unlockPop: 0 },
  monument: { icon: "🗽", name: "Monument", baseCost: 350000,
   capacity: 500, fee: 120, unlockPop: 200 },
  hotel: { icon: "🏨", name: "Hôtel", baseCost: 1200000,
   capacity: 320, fee: 6500, unlockPop: 400 } } },
 culture: { icon: "🎬", name: "Culture et cinéma", kinds: {
  studio: { icon: "🎬", name: "Studio de cinéma", baseCost: 110000,
   capacity: 3, fee: 0, unlockPop: 0 },
  salle: { icon: "🎭", name: "Salle de spectacle", baseCost: 380000,
   capacity: 420, fee: 350, unlockPop: 220 } } },
 sport: { icon: "⚽", name: "Sport", kinds: {
  academie: { icon: "🏃", name: "Académie de sport", baseCost: 65000,
   capacity: 120, fee: 18, unlockPop: 0 },
  complexe: { icon: "🏟️", name: "Complexe sportif",
   baseCost: 800000, capacity: 2500, fee: 60, unlockPop: 350 } } }
};
const SOC_DOMAIN_IDS = Object.keys(SOC_DOMAINS);

const SOC_QUARTIERS = ["Centre-ville", "Quartier du Port",
 "Les Jardins", "Quartier des Artisans", "La Colline",
 "Nouveau Quartier", "Bord du lac", "Vieille ville",
 "Quartier de la Gare", "Les Manguiers"];
const SOC_NAME_A = ["Kora", "Sika", "Vela", "Ondo", "Mira", "Kavi",
 "Sole", "Nia", "Dolo", "Eben", "Faro", "Gama", "Hilo", "Ivo",
 "Jara", "Lumo", "Astra", "Zena", "Nova", "Yara", "Beni", "Cossi",
 "Esso", "Fafa", "Gado", "Ina", "Joli", "Kossi", "Lome", "Mawu"];
const SOC_NAME_B = ["Plus", "Go", "Max", "Pro", "One", "Air",
 "Flow", "Hub", "Lab", "Wave", "Star", "Prime", "Care", "Net",
 "Ville", "Soleil", "Lumière", "Horizon", "Avenir", "Rive"];
const SOC_FIRST = ["Ama", "Koffi", "Efua", "Yao", "Akos", "Mensah",
 "Afi", "Kwame", "Esi", "Kodjo", "Adjo", "Sena", "Mawuli", "Dzifa",
 "Elikem", "Abla", "Koku", "Yawa", "Selom", "Eyram", "Foli",
 "Aku", "Kossi", "Mensa", "Ayele", "Kudjo", "Efoe", "Nana"];
const SOC_LAST = ["Mensah", "Agbeko", "Dossou", "Kossi", "Afi",
 "Tetteh", "Amouzou", "Lawson", "Gbedji", "Sossou", "Kpodar",
 "Ahouandjinou", "Boukari", "Adjovi", "Kponou", "Degboe",
 "Hounkpati", "Agbodji", "Sagbo", "Tchalla", "Kodjo", "Adekambi"];
function socPersonName(rng) {
 return socPick(rng, SOC_FIRST) + " " + socPick(rng, SOC_LAST);
}
function socGenName(rng, taken) {
 for (let i = 0; i < 40; i++) {
  const name = socPick(rng, SOC_NAME_A) +
   (rng() < 0.7 ? socPick(rng, SOC_NAME_B) : "") +
   (rng() < 0.25 ? " " + socInt(rng, 2, 99) : "");
  if (!taken.includes(name)) return name;
 }
 return socPick(rng, SOC_NAME_A) + " " + socInt(rng, 100, 999);
}
function socRivalName(rng) {
 const rivals = (g && g.world && Array.isArray(g.world.rivals)) ?
  g.world.rivals.filter(r => !r.bankrupt) : [];
 if (rivals.length && rng() < 0.75) {
  return socPick(rng, rivals).name;
 }
 return socGenName(rng, []) + " " +
  socPick(rng, ["Group", "Holding", "Invest", "Partners"]);
}

/* ---------- État ---------- */
function socFresh() {
 return {
  v: SOC_VERSION,
  seed: Math.floor(Math.random() * 2000000000) + 1,
  counter: 0,
  seen: [],
  journal: [],
  facilities: [],
  offers: {},
  seeded: false,
  edu: { skill: 32, scholarship: 0, programs: [],
   graduates: { ingenieurs: 0, medecins: 0, chercheurs: 0,
    artistes: 0, enseignants: 0 } },
  health: { life: 68.5, vacc: 35, epidemic: null, sick: 0,
   treated: 0, campaigns: 0 },
  justice: { crime: 28, corruption: 22, stability: 62,
   police: 1, cases: [], resolved: 0 },
  env: { pollution: 24, forest: 38, clean: 55, disaster: null,
   trees: 0, cleanups: 0 },
  tourism: { visitors: 0, total: 0, revenue: 0, festivals: [],
   festivalOffers: [] },
  culture: { prestige: 12, films: [], artists: [],
   boxOffice: 0, genreTrend: "drame", trendUntil: 0 },
  sport: { club: null, league: [], results: [], transfers: [],
   season: 1, round: 0, lastRoundDay: 0 },
  lastRevenue: 0, lastCost: 0,
  stats: { built: 0, rivalBuilt: 0, films: 0, festivals: 0,
   epidemics: 0, disasters: 0, trials: 0, matches: 0,
   transfers: 0, graduates: 0 }
 };
}

function socNextRng() {
 const S = socEnsure();
 S.counter++;
 return socRng(S.seed + S.counter * 2654435761);
}
function socRegisterSeen(sig) {
 const S = socEnsure();
 if (!S.seen.includes(sig)) S.seen.push(sig);
 if (S.seen.length > 700) S.seen = S.seen.slice(-700);
 if (typeof packaRegisterSeen === "function") {
  try { packaRegisterSeen("soc:" + sig); } catch (e) {}
 }
}
function socJournal(text) {
 const S = socEnsure();
 S.journal.unshift({ day: g.day || 1,
  text: String(text).slice(0, 420) });
 S.journal = S.journal.slice(0, 90);
}
function socHeadline(text, tone) {
 socJournal(text);
 if (typeof packaHeadline === "function") {
  try { packaHeadline(text, tone || "neutre"); return; } catch (e) {}
 }
 log(text);
}
function socPop() {
 return g.population && Number.isFinite(g.population.count) ?
  g.population.count : 45;
}
function socBuzz() {
 return (g.packa && g.packa.media &&
  Number.isFinite(g.packa.media.buzz)) ? g.packa.media.buzz : 0;
}
function socActiveLaws(domainId) {
 const laws = (g.packa && g.packa.ext &&
  Array.isArray(g.packa.ext.laws)) ? g.packa.ext.laws : [];
 return laws.filter(l => l.status === "active" &&
  (!domainId || l.domainId === domainId));
}
function socLawPressure(domainIds) {
 let total = 0;
 for (const law of socActiveLaws()) {
  if (!domainIds.includes(law.domainId)) continue;
  const k = (1 - (law.weakened || 0)) *
   (law.compliance ? 0.3 : 1);
  total += (law.magnitude || 1) * k;
 }
 return total;
}

/* ---------- Générateurs procéduraux ---------- */
const SOC_SPECIALTIES = {
 education: ["sciences et robotique", "médecine et santé",
  "lettres et langues", "commerce et gestion",
  "agriculture moderne", "arts et design",
  "informatique", "ingénierie civile"],
 sante: ["médecine générale", "pédiatrie", "chirurgie",
  "maternité", "urgences", "prévention"],
 justice: ["police de proximité", "patrouilles de nuit",
  "médiation de quartier", "lutte anti-corruption"],
 environnement: ["reboisement", "tri et recyclage",
  "protection du lac", "jardins partagés"],
 tourisme: ["accueil familial", "tourisme d'affaires",
  "découverte du patrimoine", "gastronomie locale"],
 culture: ["cinéma populaire", "documentaire", "animation",
  "théâtre et danse", "musique"],
 sport: ["football jeunes", "athlétisme", "boxe",
  "basket-ball", "natation"]
};
function socMakeFacility(rng, domain, kind, owner, rivalName) {
 const S = socEnsure();
 const def = SOC_DOMAINS[domain].kinds[kind];
 const taken = S.facilities.map(f => f.name);
 const brand = socGenName(rng, taken);
 const quartier = socPick(rng, SOC_QUARTIERS);
 const name = def.name + " " + brand;
 const cost = socRoundNice(def.baseCost *
  socBetween(rng, 0.82, 1.3));
 return {
  id: "f" + S.counter + "-" + socHash(name + domain + kind),
  domain, kind, name, owner,
  rivalName: rivalName || "",
  quartier,
  specialty: socPick(rng, SOC_SPECIALTIES[domain]),
  cost,
  capacity: Math.max(3, Math.round(def.capacity *
   socBetween(rng, 0.8, 1.35))),
  quality: socInt(rng, 38, 78),
  condition: socInt(rng, 82, 100),
  level: 1,
  staff: Math.max(2, Math.round(Math.sqrt(def.capacity) *
   socBetween(rng, 0.8, 1.3))),
  load: 0, lastRevenue: 0, lastCost: 0,
  builtDay: g.day || 1
 };
}
function socUnlocked(domain, kind) {
 const def = SOC_DOMAINS[domain].kinds[kind];
 const pop = socPop();
 if (pop >= def.unlockPop) return { ok: true, text: "" };
 return { ok: false,
  text: "🔒 " + def.icon + " " + def.name + " : débloqué à " +
   socNum(def.unlockPop) + " habitants (actuellement " +
   socNum(pop) + ")" };
}
function socOffers(domain) {
 const S = socEnsure();
 if (!Array.isArray(S.offers[domain]) ||
     S.offers[domain].length < 3) {
  const offers = [];
  const kinds = Object.keys(SOC_DOMAINS[domain].kinds)
   .filter(k => socUnlocked(domain, k).ok);
  let guard = 0;
  while (offers.length < 3 && guard++ < 30) {
   const rng = socNextRng();
   const kind = socPick(rng, kinds);
   const offer = socMakeFacility(rng, domain, kind, "samuel");
   const sig = socHash(["offer", domain, offer.name,
    offer.quartier, offer.specialty].join("|"));
   if (S.seen.includes(sig)) continue;
   socRegisterSeen(sig);
   offer.sig = sig;
   offers.push(offer);
  }
  S.offers[domain] = offers;
 }
 return S.offers[domain];
}
function socRefreshOffers(domain) {
 const S = socEnsure();
 S.offers[domain] = [];
 return socOffers(domain);
}
function socMyFacilities(domain) {
 return socEnsure().facilities.filter(f =>
  f.owner === "samuel" && (!domain || f.domain === domain));
}
function socRivalFacilities(domain) {
 return socEnsure().facilities.filter(f =>
  f.owner === "rival" && (!domain || f.domain === domain));
}
function socCapacity(domain, owner) {
 return socEnsure().facilities
  .filter(f => f.domain === domain &&
   (!owner || f.owner === owner))
  .reduce((s, f) => s + f.capacity * f.condition / 100 *
   (0.55 + f.quality / 130), 0);
}
function socBuild(domain, offerId) {
 const S = socEnsure();
 const offer = socOffers(domain).find(o => o.id === offerId);
 if (!offer) return { error: "Projet introuvable, recharge la liste." };
 if (!socUnlocked(domain, offer.kind).ok) {
  return { error: socUnlocked(domain, offer.kind).text };
 }
 if (S.facilities.length >= SOC_MAX_FACILITIES) {
  return { error: "Ta ville est saturée d'équipements de société." };
 }
 if (g.cash < offer.cost) {
  return { error: "Trésorerie insuffisante : il faut " +
   money(offer.cost) + "." };
 }
 g.cash -= offer.cost;
 const facility = Object.assign({}, offer,
  { builtDay: g.day || 1 });
 delete facility.sig;
 S.facilities.push(facility);
 S.offers[domain] = S.offers[domain].filter(o => o.id !== offerId);
 S.stats.built++;
 const def = SOC_DOMAINS[domain];
 socHeadline(def.icon + " " + facility.name + " ouvre ses portes " +
  "dans le quartier " + facility.quartier + " (" +
  facility.specialty + "). " + g.city.name + " grandit !",
  "positif");
 return { facility };
}
function socUpgrade(id) {
 const S = socEnsure();
 const f = S.facilities.find(x => x.id === id &&
  x.owner === "samuel");
 if (!f) return notify("Équipement introuvable.", true);
 if (f.level >= 5) return notify("Niveau maximum atteint.", true);
 const cost = socRoundNice(f.cost * 0.55 * f.level);
 if (g.cash < cost) {
  return notify("Amélioration : " + money(cost) + " nécessaires.",
   true);
 }
 g.cash -= cost;
 f.level++;
 f.capacity = Math.round(f.capacity * 1.35);
 f.quality = socClamp100(f.quality + socInt(socNextRng(), 5, 11));
 f.condition = 100;
 socJournal("⬆️ " + f.name + " passe au niveau " + f.level +
  " (capacité " + socNum(f.capacity) + ", qualité " +
  Math.round(f.quality) + "/100).");
 save(); render();
 notify("⬆️ " + f.name + " amélioré !");
}
function socMaintain(id) {
 const S = socEnsure();
 const f = S.facilities.find(x => x.id === id &&
  x.owner === "samuel");
 if (!f) return notify("Équipement introuvable.", true);
 const cost = socRoundNice(f.cost * 0.04 *
  (1.1 - f.condition / 100) + 2000);
 if (g.cash < cost) {
  return notify("Entretien : " + money(cost) + " nécessaires.", true);
 }
 g.cash -= cost;
 f.condition = 100;
 socJournal("🛠️ " + f.name + " est remis à neuf pour " +
  money(cost) + ".");
 save(); render();
 notify("🛠️ " + f.name + " remis à neuf.");
}

/* Programmes d'éducation générés (renouvelés chaque semaine). */
const SOC_PROGRAM_FIELDS = [
 ["ingénieurs", "⚙️", "Ingénierie et robotique"],
 ["medecins", "🩺", "Médecine et soins"],
 ["chercheurs", "🔬", "Recherche et IA"],
 ["artistes", "🎨", "Arts et cinéma"],
 ["enseignants", "📖", "Formation des enseignants"]
];
function socGenProgram(rng) {
 const [field, icon, label] = socPick(rng, SOC_PROGRAM_FIELDS);
 const themes = ["appliquée aux quartiers", "pour les jeunes",
  "en partenariat avec les entreprises", "numérique et à distance",
  "d'excellence", "pour les filles et les garçons",
  "tournée vers l'avenir", "de terrain"];
 const title = label + " " + socPick(rng, themes);
 return {
  id: "p" + socEnsure().counter + "-" + socHash(title + field),
  field, icon, title,
  cost: socRoundNice(socBetween(rng, 25000, 160000)),
  boost: socInt(rng, 3, 9),
  days: socInt(rng, 14, 45)
 };
}
function socRefreshPrograms() {
 const S = socEnsure();
 const programs = [];
 let guard = 0;
 while (programs.length < 3 && guard++ < 30) {
  const rng = socNextRng();
  const program = socGenProgram(rng);
  const sig = socHash(["program", program.title].join("|"));
  if (S.seen.includes(sig)) continue;
  socRegisterSeen(sig);
  programs.push(program);
 }
 S.edu.programs = programs;
 return programs;
}
function socLaunchProgram(id) {
 const S = socEnsure();
 if (!socMyFacilities("education").length) {
  return notify("Construis d'abord un centre de cours ou une " +
   "école pour lancer un programme.", true);
 }
 const program = S.edu.programs.find(p => p.id === id);
 if (!program) return notify("Programme introuvable.", true);
 if (g.cash < program.cost) {
  return notify("Programme : " + money(program.cost) +
   " nécessaires.", true);
 }
 g.cash -= program.cost;
 S.edu.skill = socClamp100(S.edu.skill + program.boost * 0.4);
 const grads = Math.round(program.boost *
  Math.max(1, socCapacity("education", "samuel") / 60));
 S.edu.graduates[program.field] =
  (S.edu.graduates[program.field] || 0) + grads;
 S.stats.graduates += grads;
 socHeadline(program.icon + " Programme « " + program.title +
  " » lancé : " + grads + " nouveaux diplômés en " +
  program.field + " rejoignent " + g.city.name + ".", "positif");
 socRefreshPrograms();
 save(); render();
 notify(program.icon + " Programme lancé : +" + grads + " diplômés !");
}
function socCycleScholarship() {
 const S = socEnsure();
 S.edu.scholarship = (S.edu.scholarship + 1) % 4;
 const labels = ["aucune", "petites bourses (15 000 F/mois)",
  "bourses généreuses (60 000 F/mois)",
  "bourses d'excellence (200 000 F/mois)"];
 socJournal("🎓 Bourses d'études : " +
  labels[S.edu.scholarship] + ".");
 save(); render();
 notify("🎓 Bourses : " + labels[S.edu.scholarship]);
}

/* ---------- Amorçage : concurrents et championnat dès le début -- */
function socSeedWorld() {
 const S = socEnsure();
 if (S.seeded) return;
 S.seeded = true;
 const rng = socNextRng();
 /* Un concurrent présent dans quelques domaines, les autres
    arriveront tout seuls en réagissant à tes constructions. */
 for (const domain of ["education", "sante", "tourisme",
      "culture"]) {
  const kind = Object.keys(SOC_DOMAINS[domain].kinds)[0];
  const f = socMakeFacility(rng, domain, kind, "rival",
   socRivalName(rng));
  f.builtDay = g.day || 1;
  S.facilities.push(f);
 }
 socRefreshPrograms();
 socGenFestivalOffers();
 /* Championnat : 7 clubs concurrents générés, autonomes. */
 S.sport.league = [];
 const taken = [];
 for (let i = 0; i < 7; i++) {
  const club = socGenClub(rng, taken);
  taken.push(club.name);
  S.sport.league.push(club);
 }
 socGenTransfers();
 const artists = [];
 for (let i = 0; i < 3; i++) {
  artists.push(socGenArtist(rng));
 }
 S.culture.artists = artists;
}
function socEnsure() {
 if (!g) return null;
 if (socEnsuring && g.societe) return g.societe;
 if (!g.societe || typeof g.societe !== "object" ||
     Array.isArray(g.societe)) {
  g.societe = socFresh();
 }
 const S = g.societe;
 const fresh = socFresh();
 for (const k of Object.keys(fresh)) {
  if (S[k] === undefined) S[k] = fresh[k];
 }
 if (!Array.isArray(S.seen)) S.seen = [];
 if (!Array.isArray(S.journal)) S.journal = [];
 if (!Array.isArray(S.facilities)) S.facilities = [];
 if (!S.offers || typeof S.offers !== "object" ||
     Array.isArray(S.offers)) S.offers = {};
 for (const section of ["edu", "health", "justice", "env",
      "tourism", "culture", "sport"]) {
  if (!S[section] || typeof S[section] !== "object" ||
      Array.isArray(S[section])) S[section] = fresh[section];
  for (const k of Object.keys(fresh[section])) {
   if (S[section][k] === undefined) {
    S[section][k] = fresh[section][k];
   }
  }
 }
 if (!S.edu.graduates || typeof S.edu.graduates !== "object") {
  S.edu.graduates = fresh.edu.graduates;
 }
 if (!Array.isArray(S.edu.programs)) S.edu.programs = [];
 if (!Array.isArray(S.justice.cases)) S.justice.cases = [];
 if (!Array.isArray(S.tourism.festivals)) S.tourism.festivals = [];
 if (!Array.isArray(S.tourism.festivalOffers)) {
  S.tourism.festivalOffers = [];
 }
 if (!Array.isArray(S.culture.films)) S.culture.films = [];
 if (!Array.isArray(S.culture.artists)) S.culture.artists = [];
 if (!Array.isArray(S.sport.league)) S.sport.league = [];
 if (!Array.isArray(S.sport.results)) S.sport.results = [];
 if (!Array.isArray(S.sport.transfers)) S.sport.transfers = [];
 if (!S.stats || typeof S.stats !== "object") S.stats = fresh.stats;
 for (const k of Object.keys(fresh.stats)) {
  if (!Number.isFinite(S.stats[k])) S.stats[k] = 0;
 }
 if (!Number.isFinite(S.seed)) S.seed = fresh.seed;
 if (!Number.isFinite(S.counter)) S.counter = 0;
 socEnsuring = true;
 try { socSeedWorld(); } finally { socEnsuring = false; }
 return S;
}

/* ---------- Culture : films et artistes générés ---------- */
const SOC_GENRES = [
 ["drame", "🎭", "Drame"], ["comedie", "😂", "Comédie"],
 ["action", "💥", "Action"], ["romance", "❤️", "Romance"],
 ["thriller", "🕵️", "Thriller"], ["famille", "👨‍👩‍👧", "Famille"],
 ["historique", "🏺", "Historique"],
 ["science-fiction", "🚀", "Science-fiction"]
];
function socGenreLabel(id) {
 const found = SOC_GENRES.find(x => x[0] === id);
 return found ? found[1] + " " + found[2] : id;
}
function socGenFilmTitle(rng) {
 const a = ["Le dernier", "La nuit", "Le secret", "Les enfants",
  "Le retour", "La promesse", "Le vent", "Les larmes",
  "Le marché", "La colline", "Le fleuve", "Les étoiles",
  "Le mariage", "La revanche", "Le trésor", "Les voix"];
 const b = ["de Lomé", "du quartier", "de ma mère", "du port",
  "de Nova City", "des manguiers", "du marché central",
  "de la lagune", "de mon père", "des artisans", "du lac",
  "de la vieille ville", "de la gare", "des jardins"];
 const c = ["", "", " : le commencement", " : la vérité",
  " : deuxième partie", " : le choix", " : l'héritage"];
 return socPick(rng, a) + " " + socPick(rng, b) +
  socPick(rng, c);
}
function socGenCasting(rng, budget) {
 const stars = budget >= 800000 ? 3 : budget >= 250000 ? 2 : 1;
 const cast = [];
 for (let i = 0; i < stars + 2; i++) {
  cast.push({ name: socPersonName(rng),
   fame: socInt(rng, 20, 55) + stars * socInt(rng, 6, 14) });
 }
 return cast;
}
function socStartFilm(data) {
 const S = socEnsure();
 const studios = socMyFacilities("culture")
  .filter(f => f.kind === "studio");
 const budget = Math.round(Number(data.budget) || 0);
 if (budget < 30000) {
  return { error: "Budget minimum d'un film : 30 000 F." };
 }
 if (g.cash < budget) {
  return { error: "Trésorerie insuffisante : il faut " +
   money(budget) + " pour ce film." };
 }
 const active = S.culture.films.filter(
  f => f.status === "production").length;
 const capacity = studios.length ?
  studios.reduce((s, f) => s + f.capacity, 0) : 1;
 if (active >= capacity) {
  return { error: "Tes studios tournent déjà " + active +
   " film(s). Construis ou améliore un studio, ou attends " +
   "la fin d'un tournage." };
 }
 const rng = socNextRng();
 g.cash -= budget;
 const cast = socGenCasting(rng, budget);
 const studioQuality = studios.length ?
  Math.max(...studios.map(f => f.quality)) : 35;
 const film = {
  id: "film" + S.counter + "-" + socHash(data.title + budget),
  title: String(data.title).trim().slice(0, 80),
  genre: data.genre,
  cast,
  budget,
  status: "production",
  daysLeft: socInt(rng, 7, 14) +
   Math.round(Math.log10(Math.max(10, budget / 30000)) * 18),
  quality: Math.round(clamp(studioQuality * 0.45 +
   S.edu.skill * 0.25 +
   cast.reduce((s, c) => s + c.fame, 0) / cast.length * 0.3 +
   (data.casting === "vedettes" ? 9 :
    data.casting === "stars" ? 4 : 0) +
   socBetween(rng, -14, 14))),
  revenue: 0, dailyRevenue: 0, releaseDay: 0, runDays: 0,
  owner: "samuel", studioName: studios.length ?
   studios[0].name : "Tournage indépendant"
 };
 S.culture.films.unshift(film);
 S.culture.films = S.culture.films.slice(0, SOC_MAX_FILMS);
 S.stats.films++;
 socHeadline("🎬 TOURNAGE : « " + film.title + " » (" +
  socGenreLabel(film.genre) + ") entre en production avec " +
  cast.map(c => c.name).join(", ") + ". Budget " +
  money(budget) + ", sortie dans environ " + film.daysLeft +
  " jours.", "positif");
 return { film };
}
function socGenArtist(rng) {
 return {
  name: socPersonName(rng),
  art: socPick(rng, ["cinéaste", "chanteuse", "chanteur",
   "peintre", "danseuse", "acteur", "actrice", "sculpteur",
   "photographe", "conteur"]),
  fame: socInt(rng, 15, 80)
 };
}
function socHireArtist() {
 const S = socEnsure();
 const rng = socNextRng();
 const artist = socGenArtist(rng);
 const cost = socRoundNice(20000 + artist.fame * 900);
 if (g.cash < cost) {
  return notify("Soutenir un artiste : " + money(cost) +
   " nécessaires.", true);
 }
 g.cash -= cost;
 S.culture.artists.unshift(artist);
 S.culture.artists = S.culture.artists.slice(0, 24);
 S.culture.prestige = socClamp100(S.culture.prestige +
  artist.fame / 40);
 socHeadline("🎨 " + artist.name + ", " + artist.art +
  " de talent, rejoint la scène culturelle de " + g.city.name +
  " grâce à ton soutien (" + money(cost) + ").", "positif");
 save(); render();
 notify("🎨 " + artist.name + " rejoint ta scène culturelle !");
}

/* ---------- Sport : clubs, championnat, transferts ---------- */
const SOC_CLUB_COLORS = [
 ["rouge et blanc", "🔴⚪"], ["bleu et or", "🔵🟡"],
 ["vert et jaune", "🟢🟡"], ["noir et blanc", "⚫⚪"],
 ["orange et noir", "🟠⚫"], ["violet et argent", "🟣⚪"],
 ["turquoise et blanc", "🩵⚪"], ["bordeaux et crème", "🍷🤍"]
];
const SOC_STADIUMS = [
 ["petit", "🏟️ Petit stade de quartier (2 000 places)", 0, 2000],
 ["moyen", "🏟️ Stade municipal (12 000 places)", 450000, 12000],
 ["grand", "🏟️ Grand stade moderne (40 000 places)", 2500000, 40000]
];
function socGenClub(rng, taken) {
 const prefixes = ["FC", "AS", "Étoile de", "Racing de",
  "Union de", "Olympique de", "Dynamo de", "Aigles de"];
 const places = ["Lomé", "Baguida", "Adétikopé", "Kara",
  "Sokodé", "Atakpamé", "Kpalimé", "Aného", "Tsévié",
  "Vogan", "Notsé", "Bassar", "Dapaong", "Mango"];
 let name = socPick(rng, prefixes) + " " + socPick(rng, places);
 let guard = 0;
 while (taken.includes(name) && guard++ < 30) {
  name = socPick(rng, prefixes) + " " + socPick(rng, places) +
   " " + socInt(rng, 2, 99);
 }
 const [colors, badge] = socPick(rng, SOC_CLUB_COLORS);
 return {
  name, colors, badge, owner: "rival",
  stadium: socPick(rng, ["petit", "moyen", "moyen", "grand"]),
  strength: socInt(rng, 38, 72),
  fans: socInt(rng, 800, 26000),
  points: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0,
  ticket: socInt(rng, 400, 1600)
 };
}
function socCreateClub(data) {
 const S = socEnsure();
 if (S.sport.club) return { error: "Ton club existe déjà : " +
  S.sport.club.name + "." };
 const stadium = SOC_STADIUMS.find(s => s[0] === data.stadium) ||
  SOC_STADIUMS[0];
 const total = SOC_CLUB_COST + stadium[2];
 if (g.cash < total) {
  return { error: "Créer le club coûte " + money(total) +
   " (création " + money(SOC_CLUB_COST) + " + stade " +
   money(stadium[2]) + ")." };
 }
 const rng = socNextRng();
 g.cash -= total;
 const academy = socCapacity("sport", "samuel");
 S.sport.club = {
  name: String(data.name).trim().slice(0, 50),
  colors: data.colors,
  badge: (SOC_CLUB_COLORS.find(c => c[0] === data.colors) ||
   ["", "⚽"])[1],
  owner: "samuel",
  stadium: stadium[0],
  strength: Math.round(clamp(42 + academy / 30 +
   socBetween(rng, -4, 6), 30, 85)),
  fans: socInt(rng, 600, 2400),
  points: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0,
  ticket: 600
 };
 socHeadline("⚽ NAISSANCE D'UN CLUB : " + S.sport.club.name +
  " (" + S.sport.club.colors + ") rejoint le championnat ! " +
  "Premier match dès la prochaine journée, supporters déjà " +
  "au rendez-vous.", "positif");
 g.reputation = clamp(g.reputation + 2);
 return { club: S.sport.club };
}
function socGenTransfers() {
 const S = socEnsure();
 const offers = [];
 const postes = ["gardien", "défenseur", "milieu défensif",
  "milieu créateur", "ailier", "attaquant", "avant-centre"];
 let guard = 0;
 while (offers.length < 3 && guard++ < 30) {
  const rng = socNextRng();
  const rating = socInt(rng, 45, 88);
  const player = {
   id: "tr" + S.counter + "-" + socHash("player" + S.counter),
   name: socPersonName(rng),
   poste: socPick(rng, postes),
   age: socInt(rng, 17, 34),
   rating,
   price: socRoundNice(Math.pow(rating - 38, 2.1) * 55 *
    socBetween(rng, 0.8, 1.35)),
   from: S.sport.league.length ?
    socPick(rng, S.sport.league).name : "club étranger",
   expiresDay: (g.day || 1) + socInt(rng, 6, 14)
  };
  const sig = socHash(["transfer", player.name, player.poste,
   player.rating].join("|"));
  if (S.seen.includes(sig)) continue;
  socRegisterSeen(sig);
  offers.push(player);
 }
 S.sport.transfers = offers;
 return offers;
}
function socBuyPlayer(id) {
 const S = socEnsure();
 if (!S.sport.club) {
  return notify("Crée d'abord ton club de foot.", true);
 }
 const offer = S.sport.transfers.find(t => t.id === id);
 if (!offer) return notify("Offre de transfert expirée.", true);
 if (g.cash < offer.price) {
  return notify("Transfert : " + money(offer.price) +
   " nécessaires.", true);
 }
 g.cash -= offer.price;
 const gain = Math.max(1, Math.round(
  (offer.rating - S.sport.club.strength) / 6));
 S.sport.club.strength = clamp(S.sport.club.strength + gain,
  25, 97);
 S.sport.club.fans += Math.round(offer.rating * 14);
 S.sport.transfers = S.sport.transfers.filter(t => t.id !== id);
 S.stats.transfers++;
 socHeadline("✍️ TRANSFERT : " + offer.name + " (" + offer.poste +
  ", " + offer.age + " ans, note " + offer.rating + ") signe à " +
  S.sport.club.name + " pour " + money(offer.price) +
  ". Les supporters chantent déjà son nom !", "positif");
 save(); render();
 notify("✍️ " + offer.name + " signe chez toi !");
}
function socCycleTicket() {
 const S = socEnsure();
 if (!S.sport.club) return notify("Crée d'abord ton club.", true);
 const prices = [300, 600, 1000, 1600, 2500];
 const idx = prices.indexOf(S.sport.club.ticket);
 S.sport.club.ticket = prices[(idx + 1) % prices.length];
 socJournal("🎟️ Billet de " + S.sport.club.name + " : " +
  money(S.sport.club.ticket) + ".");
 save(); render();
 notify("🎟️ Billet : " + money(S.sport.club.ticket));
}
function socTrainClub() {
 const S = socEnsure();
 if (!S.sport.club) return notify("Crée d'abord ton club.", true);
 const cost = socRoundNice(30000 + S.sport.club.strength * 900);
 if (g.cash < cost) {
  return notify("Stage d'entraînement : " + money(cost) +
   " nécessaires.", true);
 }
 g.cash -= cost;
 const gain = socBetween(socNextRng(), 0.6, 2.2);
 S.sport.club.strength = clamp(S.sport.club.strength + gain,
  25, 97);
 socJournal("🏃 Stage intensif pour " + S.sport.club.name +
  " : force " + Math.round(S.sport.club.strength) + "/100.");
 save(); render();
 notify("🏃 Équipe renforcée : force " +
  Math.round(S.sport.club.strength) + "/100");
}

/* ---------- Festivals générés ---------- */
function socGenFestivalOffers() {
 const S = socEnsure();
 const themes = [
  ["🎶", "Festival de musique", "concerts en plein air"],
  ["🍲", "Fête des saveurs", "cuisine et marchés de nuit"],
  ["🎭", "Semaine du théâtre", "troupes venues de partout"],
  ["⚽", "Tournoi des quartiers", "foot, musique et grillades"],
  ["🎨", "Biennale d'art", "expositions dans toute la ville"],
  ["🌊", "Fête du lac", "pirogues, danses et feux d'artifice"],
  ["📚", "Salon du livre", "auteurs et conteurs"],
  ["🎬", "Festival du film", "projections sous les étoiles"]
 ];
 const offers = [];
 let guard = 0;
 while (offers.length < 3 && guard++ < 30) {
  const rng = socNextRng();
  const [icon, label, desc] = socPick(rng, themes);
  const name = label + " de " + g.city.name + " " +
   socInt(rng, 2, 99);
  const sig = socHash(["festival", name].join("|"));
  if (S.seen.includes(sig)) continue;
  socRegisterSeen(sig);
  offers.push({
   id: "fest" + S.counter + "-" + socHash(name),
   icon, name, desc,
   cost: socRoundNice(socBetween(rng, 40000, 420000)),
   days: socInt(rng, 3, 9),
   power: socInt(rng, 30, 90)
  });
 }
 S.tourism.festivalOffers = offers;
 return offers;
}
function socLaunchFestival(id) {
 const S = socEnsure();
 const offer = S.tourism.festivalOffers.find(f => f.id === id);
 if (!offer) return notify("Festival introuvable.", true);
 if (g.cash < offer.cost) {
  return notify("Festival : " + money(offer.cost) +
   " nécessaires.", true);
 }
 g.cash -= offer.cost;
 S.tourism.festivals.unshift({
  name: offer.name, icon: offer.icon, desc: offer.desc,
  daysLeft: offer.days, power: offer.power, owner: "samuel"
 });
 S.tourism.festivals = S.tourism.festivals.slice(0, 8);
 S.stats.festivals++;
 g.happiness = clamp(g.happiness + 2);
 socHeadline(offer.icon + " " + offer.name + " commence à " +
  g.city.name + " : " + offer.desc + ", pendant " + offer.days +
  " jours. Les visiteurs affluent !", "positif");
 socGenFestivalOffers();
 save(); render();
 notify(offer.icon + " " + offer.name + " lancé !");
}

/* ---------- Actions santé / justice / environnement ---------- */
function socVaccinate() {
 const S = socEnsure();
 const cost = socRoundNice(Math.max(20000, socPop() * 260));
 if (g.cash < cost) {
  return notify("Campagne de vaccination : " + money(cost) +
   " nécessaires.", true);
 }
 g.cash -= cost;
 const gain = socBetween(socNextRng(), 9, 18) *
  (socCapacity("sante", "samuel") > 0 ? 1.25 : 0.8);
 S.health.vacc = socClamp100(S.health.vacc + gain);
 S.health.campaigns++;
 if (S.health.epidemic) {
  S.health.epidemic.severity = Math.max(5,
   S.health.epidemic.severity - gain * 0.8);
 }
 socHeadline("💉 Grande campagne de vaccination à " +
  g.city.name + " : couverture à " +
  Math.round(S.health.vacc) + " % de la population.",
  "positif");
 save(); render();
 notify("💉 Vaccination : " + Math.round(S.health.vacc) + " %");
}
function socCyclePolice() {
 const S = socEnsure();
 S.justice.police = (S.justice.police + 1) % 4;
 const labels = ["minimale", "normale", "renforcée",
  "maximale (patrouilles partout)"];
 socJournal("🚓 Budget sécurité : présence policière " +
  labels[S.justice.police] + ".");
 save(); render();
 notify("🚓 Police : " + labels[S.justice.police]);
}
function socTrial(id, choice) {
 const S = socEnsure();
 const kase = S.justice.cases.find(c => c.id === id);
 if (!kase) return notify("Affaire déjà jugée ou expirée.", true);
 const rng = socNextRng();
 let text = "";
 if (choice === "ferme") {
  S.justice.crime = socClamp100(S.justice.crime -
   kase.severity / 9);
  S.justice.stability = socClamp100(S.justice.stability + 2);
  g.happiness = clamp(g.happiness - 0.6);
  text = "⚖️ Procès de " + kase.accused + " (" + kase.charge +
   ") : peine ferme prononcée. La criminalité recule, " +
   "certains trouvent la justice dure.";
 } else if (choice === "equilibre") {
  S.justice.crime = socClamp100(S.justice.crime -
   kase.severity / 16);
  S.justice.stability = socClamp100(S.justice.stability + 3.5);
  S.justice.corruption = socClamp100(S.justice.corruption - 1.5);
  g.reputation = clamp(g.reputation + 1.2);
  text = "⚖️ Procès de " + kase.accused + " (" + kase.charge +
   ") : jugement équilibré et motivé. La confiance dans la " +
   "justice grandit.";
 } else if (choice === "clemence") {
  S.justice.stability = socClamp100(S.justice.stability + 1);
  g.happiness = clamp(g.happiness + 1.4);
  if (rng() < 0.35) {
   S.justice.crime = socClamp100(S.justice.crime + 1.6);
   text = "⚖️ Procès de " + kase.accused + " (" + kase.charge +
    ") : clémence accordée… mais des récidives sont signalées.";
  } else {
   text = "⚖️ Procès de " + kase.accused + " (" + kase.charge +
    ") : clémence et travaux d'intérêt général. Le quartier " +
    "applaudit la seconde chance.";
  }
 } else if (choice === "potdevin") {
  const bribe = socRoundNice(30000 + kase.severity * 2600);
  g.cash += bribe;
  S.justice.corruption = socClamp100(S.justice.corruption + 6);
  S.justice.stability = socClamp100(S.justice.stability - 4);
  if (rng() < 0.4) {
   g.reputation = clamp(g.reputation - 5);
   if (g.packa && g.packa.media) {
    g.packa.media.buzz = clamp(g.packa.media.buzz - 14,
     -100, 100);
   }
   text = "📰 SCANDALE : un pot-de-vin de " + money(bribe) +
    " dans l'affaire " + kase.accused + " éclate dans la " +
    "presse. Ta réputation en prend un coup.";
  } else {
   text = "🤫 Affaire " + kase.accused + " classée discrètement. " +
    money(bribe) + " changent de mains, la corruption " +
    "progresse en silence.";
  }
 } else {
  return notify("Choix de procès inconnu.", true);
 }
 S.justice.cases = S.justice.cases.filter(c => c.id !== id);
 S.justice.resolved++;
 S.stats.trials++;
 socHeadline(text, choice === "potdevin" ? "negatif" : "neutre");
 save(); render();
 notify("⚖️ Affaire jugée.");
}
function socCleanup() {
 const S = socEnsure();
 const cost = socRoundNice(Math.max(15000, socPop() * 90));
 if (g.cash < cost) {
  return notify("Grand nettoyage : " + money(cost) +
   " nécessaires.", true);
 }
 g.cash -= cost;
 S.env.clean = socClamp100(S.env.clean +
  socBetween(socNextRng(), 8, 16));
 S.env.pollution = socClamp100(S.env.pollution - 3);
 S.env.cleanups++;
 g.happiness = clamp(g.happiness + 1);
 socHeadline("🧹 Grand nettoyage de " + g.city.name +
  " : rues propres, habitants mobilisés, propreté à " +
  Math.round(S.env.clean) + "/100.", "positif");
 save(); render();
 notify("🧹 Ville nettoyée : propreté " +
  Math.round(S.env.clean) + "/100");
}
function socPlantTrees() {
 const S = socEnsure();
 const cost = socRoundNice(Math.max(20000, socPop() * 120));
 if (g.cash < cost) {
  return notify("Plantation d'arbres : " + money(cost) +
   " nécessaires.", true);
 }
 g.cash -= cost;
 const trees = socInt(socNextRng(), 120, 900);
 S.env.trees += trees;
 S.env.forest = socClamp100(S.env.forest +
  socBetween(socNextRng(), 3, 8));
 S.env.pollution = socClamp100(S.env.pollution - 2.5);
 socHeadline("🌳 " + socNum(trees) + " arbres plantés à " +
  g.city.name + " : l'air devient plus respirable, couverture " +
  "verte à " + Math.round(S.env.forest) + " %.", "positif");
 save(); render();
 notify("🌳 " + socNum(trees) + " arbres plantés !");
}
function socBuildAction(domain, offerId) {
 const result = socBuild(domain, offerId);
 if (result.error) return notify(result.error, true);
 save(); render();
 notify(SOC_DOMAINS[domain].icon + " " + result.facility.name +
  " ouvre ses portes !");
}
function socRefreshOffersAction(domain) {
 socRefreshOffers(domain);
 save(); render();
 notify("🔄 Nouveaux projets générés pour " +
  SOC_DOMAINS[domain].name + ".");
}

/* ---------- Indicateurs croisés ---------- */
function socScore() {
 const S = socEnsure();
 const parts = [
  S.edu.skill,
  clamp((S.health.life - 45) * 2.4),
  100 - S.justice.crime,
  S.justice.stability,
  100 - S.env.pollution,
  S.env.clean,
  clamp(S.tourism.visitors / Math.max(20, socPop()) * 160),
  S.culture.prestige,
  S.sport.club ? clamp(S.sport.club.fans / 400) : 18
 ];
 return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);
}
function socAttractBonus() {
 if (!g || !g.societe) return 0;
 const S = g.societe;
 let bonus = (socScore() - 42) * 0.22;
 bonus += Math.min(6, S.culture.prestige / 14);
 bonus += S.sport.club ? Math.min(4, S.sport.club.fans / 9000) : 0;
 bonus -= Math.max(0, S.justice.crime - 45) * 0.16;
 bonus -= Math.max(0, S.env.pollution - 55) * 0.14;
 if (S.health.epidemic) bonus -= 7;
 if (S.env.disaster) bonus -= 5;
 return Math.round(clamp(bonus, -16, 18) * 10) / 10;
}
function socProductivityFactor() {
 if (!g || !g.societe) return 1;
 const S = g.societe;
 let factor = 0.94 + S.edu.skill / 650 +
  (S.health.life - 65) / 900;
 if (S.health.epidemic) {
  factor -= 0.05 + S.health.epidemic.severity / 900;
 }
 factor -= Math.max(0, S.justice.crime - 50) / 700;
 return clamp(factor, 0.82, 1.18);
}
function socUnemployment() {
 const pop = socPop();
 let jobs = g.workers || 0;
 try {
  const stats = cityStats();
  jobs += stats.jobs || 0;
 } catch (e) {}
 if (g.population) jobs += g.population.businessJobs || 0;
 jobs += socEnsure().facilities
  .reduce((s, f) => s + f.staff, 0);
 const workforce = Math.max(10, pop * 0.45);
 return clamp(100 - jobs / workforce * 100, 2, 85);
}

/* ---------- Vie quotidienne des équipements ---------- */
const SOC_FEE_FACTOR = { education: 2, sante: 28, justice: 18,
 environnement: 1.6, tourisme: 0.05, culture: 0.14, sport: 6 };
const SOC_PUBLIC = ["education", "sante", "justice",
 "environnement"];
function socDemandPool(domain) {
 const S = socEnsure();
 const pop = socPop();
 if (domain === "education") {
  return pop * 0.22 * (0.75 + S.edu.skill / 220 +
   S.edu.scholarship * 0.09);
 }
 if (domain === "sante") {
  return pop * (0.026 + (S.health.epidemic ?
   S.health.epidemic.severity / 900 : 0) +
   Math.max(0, S.env.pollution - 50) / 4000);
 }
 if (domain === "justice") {
  return pop * (0.02 + S.justice.crime / 500);
 }
 if (domain === "environnement") return pop * 0.3;
 if (domain === "tourisme") return S.tourism.visitors;
 if (domain === "culture") {
  return pop * 0.07 + S.tourism.visitors * 0.12 +
   S.culture.prestige * 0.4;
 }
 if (domain === "sport") {
  return pop * 0.09 + (S.sport.club ?
   S.sport.club.fans * 0.01 : 0);
 }
 return pop * 0.1;
}
function socFacilitiesDaily(rng) {
 const S = socEnsure();
 let revenue = 0, cost = 0;
 for (const domain of SOC_DOMAIN_IDS) {
  const facilities = S.facilities.filter(f => f.domain === domain);
  if (!facilities.length) continue;
  const demand = socDemandPool(domain);
  const weights = facilities.map(f =>
   f.capacity * f.condition / 100 * (0.5 + f.quality / 110));
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
  facilities.forEach((f, i) => {
   const def = SOC_DOMAINS[domain].kinds[f.kind];
   f.load = Math.round(Math.min(f.capacity,
    demand * weights[i] / totalWeight) * 10) / 10;
   const upkeep = f.cost * 0.00045 + f.staff * 20;
   let rev = f.load * def.fee * SOC_FEE_FACTOR[domain] *
    (0.75 + f.quality / 220);
   if (SOC_PUBLIC.includes(domain)) rev += upkeep * 0.45;
   f.lastRevenue = Math.round(rev);
   f.lastCost = Math.round(upkeep);
   f.condition = clamp(f.condition -
    socBetween(rng, 0.015, 0.05) *
    (0.6 + f.load / Math.max(1, f.capacity)), 8, 100);
   if (f.owner === "samuel") {
    revenue += rev;
    cost += upkeep;
   }
  });
 }
 return { revenue, cost };
}

/* ---------- 9. Éducation quotidienne ---------- */
function socEducationDaily(rng) {
 const S = socEnsure();
 const myCap = socCapacity("education", "samuel");
 const rivalCap = socCapacity("education", "rival");
 const totalCap = myCap + rivalCap;
 const pop = socPop();
 const coverage = clamp(totalCap / Math.max(20, pop * 0.3), 0, 1.4);
 const target = clamp(24 + coverage * 42 +
  S.edu.scholarship * 4 +
  socLawPressure(["education"]) * 1.5 -
  Math.max(0, S.justice.crime - 55) * 0.12, 12, 96);
 S.edu.skill += (target - S.edu.skill) * 0.005 +
  socBetween(rng, -0.03, 0.05);
 S.edu.skill = socClamp100(S.edu.skill);
 /* Diplômés du jour, répartis selon les programmes et la
    spécialité des établissements. */
 if (totalCap > 0 && rng() < 0.55) {
  const fields = ["ingenieurs", "medecins", "chercheurs",
   "artistes", "enseignants"];
  const field = socPick(rng, fields);
  const count = Math.max(1, Math.round(
   totalCap / 90 * socBetween(rng, 0.4, 1.4)));
  S.edu.graduates[field] = (S.edu.graduates[field] || 0) + count;
  S.stats.graduates += count;
  if (field === "chercheurs" && g.nation && g.nation.founded) {
   g.nation.researchPoints =
    (g.nation.researchPoints || 0) + count * 0.6;
  }
  if (field === "medecins") {
   S.health.life = clamp(S.health.life + 0.004 * count, 45, 92);
  }
  if (field === "artistes" && rng() < 0.3) {
   S.culture.prestige = socClamp100(S.culture.prestige + 0.3);
  }
 }
 if ((g.day || 1) % 7 === 0) socRefreshPrograms();
 const scholarshipCost = [0, 500, 2000, 6700][S.edu.scholarship];
 return scholarshipCost;
}

/* ---------- 10. Santé quotidienne ---------- */
const SOC_EPIDEMICS = [
 ["fièvre des marais", "moustiques après les pluies"],
 ["grippe saisonnière", "virus respiratoire"],
 ["choléra", "eau contaminée"],
 ["rougeole", "couverture vaccinale insuffisante"],
 ["dengue", "eaux stagnantes dans les quartiers"],
 ["méningite", "poussière et promiscuité"],
 ["fièvre typhoïde", "aliments de rue mal conservés"]
];
function socHealthDaily(rng) {
 const S = socEnsure();
 const pop = socPop();
 const myCap = socCapacity("sante", "samuel");
 const totalCap = myCap + socCapacity("sante", "rival");
 const coverage = clamp(totalCap / Math.max(15, pop * 0.09),
  0, 1.5);
 S.health.vacc = socClamp100(S.health.vacc -
  socBetween(rng, 0.008, 0.03) + coverage * 0.012);
 /* Naissance d'une épidémie générative. */
 if (!S.health.epidemic) {
  const risk = 0.0016 + pop / 900000 +
   Math.max(0, 55 - S.health.vacc) / 26000 +
   Math.max(0, S.env.pollution - 50) / 30000 +
   S.tourism.visitors / 900000;
  if (rng() < risk) {
   const [name, cause] = socPick(rng, SOC_EPIDEMICS);
   const city = socPick(rng, SOC_QUARTIERS);
   S.health.epidemic = {
    name: name + " (" + city + ")", cause,
    severity: socInt(rng, 22, 68),
    daysLeft: socInt(rng, 10, 34),
    startedDay: g.day || 1
   };
   S.stats.epidemics++;
   socHeadline("🦠 ÉPIDÉMIE : " + S.health.epidemic.name +
    " se déclare à " + g.city.name + " (cause probable : " +
    cause + "). Gravité " + S.health.epidemic.severity +
    "/100. Hôpitaux et vaccination feront la différence.",
    "negatif");
  }
 }
 let sick = 0;
 if (S.health.epidemic) {
  const ep = S.health.epidemic;
  const care = clamp(coverage, 0, 1.2);
  ep.severity = clamp(ep.severity +
   socBetween(rng, -2.4, 2.1) - care * 1.1 -
   S.health.vacc / 90, 0, 100);
  ep.daysLeft--;
  sick = Math.round(pop * ep.severity / 2600);
  S.health.treated += Math.round(sick * care * 0.6);
  g.happiness = clamp(g.happiness - ep.severity / 900);
  if (ep.daysLeft <= 0 || ep.severity <= 4) {
   socHeadline("✅ Fin de l'épidémie de " + ep.name +
    " à " + g.city.name + ". La vie reprend, les soignants " +
    "sont applaudis dans les quartiers.", "positif");
   S.health.epidemic = null;
   sick = 0;
  }
 }
 S.health.sick = sick;
 const targetLife = clamp(56 + coverage * 7 +
  S.health.vacc * 0.07 + S.edu.skill * 0.05 -
  S.env.pollution * 0.07 - S.justice.crime * 0.03 -
  (S.health.epidemic ? 3.5 : 0), 45, 92);
 S.health.life += (targetLife - S.health.life) * 0.01;
 S.health.life = clamp(S.health.life, 45, 92);
 if (g.nation && g.nation.founded) {
  g.nation.health = Math.round(600 + coverage * 500 +
   S.health.vacc * 4);
 }
}

/* ---------- 14. Justice quotidienne ---------- */
const SOC_CHARGES = [
 ["vol à l'étalage au marché", 18],
 ["cambriolage de boutique", 42],
 ["fraude sur un chantier", 55],
 ["agression dans un quartier mal éclairé", 64],
 ["détournement de fonds associatifs", 70],
 ["trafic de faux médicaments", 78],
 ["incendie volontaire d'un entrepôt", 84],
 ["corruption d'un agent public", 88],
 ["vol de moto en bande organisée", 58],
 ["escroquerie aux fausses bourses d'études", 66]
];
function socJusticeDaily(rng) {
 const S = socEnsure();
 const pop = socPop();
 const unemployment = socUnemployment();
 const inequality = clamp(28 +
  Math.log10(Math.max(10, g.cash + g.personal)) * 5 -
  S.edu.scholarship * 3 - S.edu.skill * 0.18, 5, 90);
 const energyBalance = (g.eco && g.eco.energy) ?
  g.eco.energy.balance : 0;
 const lighting = clamp(45 + energyBalance * 0.8 +
  socCapacity("environnement", "samuel") / 25 -
  (energyBalance < 0 ? 22 : 0), 0, 100);
 const myCap = socCapacity("justice", "samuel");
 const totalCap = myCap + socCapacity("justice", "rival");
 const coverage = clamp(totalCap / Math.max(30, pop * 0.35),
  0, 1.5);
 const targetCrime = clamp(
  16 + unemployment * 0.34 + inequality * 0.2 +
  (100 - lighting) * 0.13 + S.justice.corruption * 0.16 -
  S.justice.police * 5.5 - coverage * 13 -
  S.edu.skill * 0.09 - socLawPressure(["justice"]) * 1.2,
  3, 94);
 S.justice.crime += (targetCrime - S.justice.crime) * 0.03 +
  socBetween(rng, -0.35, 0.35);
 S.justice.crime = socClamp100(S.justice.crime);
 S.justice.corruption = socClamp100(S.justice.corruption +
  socBetween(rng, -0.05, 0.07) - coverage * 0.02 -
  socLawPressure(["justice"]) * 0.01);
 const targetStability = clamp(78 - S.justice.crime * 0.42 -
  S.justice.corruption * 0.28 + S.edu.skill * 0.12 +
  (g.happiness - 50) * 0.1, 4, 97);
 S.justice.stability +=
  (targetStability - S.justice.stability) * 0.02;
 S.justice.stability = socClamp100(S.justice.stability);
 /* Procès génératif : une affaire arrive, à toi de juger. */
 S.justice.cases = S.justice.cases.filter(
  c => c.expiresDay >= (g.day || 1));
 if (S.justice.cases.length < 3 &&
     rng() < 0.02 + S.justice.crime / 2600) {
  const [charge, severity] = socPick(rng, SOC_CHARGES);
  const accused = socPersonName(rng);
  const sig = socHash(["trial", accused, charge,
   g.day || 1].join("|"));
  if (!S.seen.includes(sig)) {
   socRegisterSeen(sig);
   S.justice.cases.unshift({
    id: "case" + S.counter + "-" + socHash(accused + charge),
    accused, charge,
    severity: clamp(severity + socInt(rng, -12, 12), 5, 98),
    evidence: socInt(rng, 25, 96),
    quartier: socPick(rng, SOC_QUARTIERS),
    expiresDay: (g.day || 1) + socInt(rng, 9, 18)
   });
   socJournal("⚖️ Nouvelle affaire au tribunal : " + accused +
    ", " + charge + ". À toi de choisir le jugement dans " +
    "l'onglet Société.");
  }
 }
 if (S.justice.crime > 62) {
  const loss = Math.round(Math.min(g.cash * 0.0012,
   pop * S.justice.crime * 0.35));
  if (loss > 0) g.cash -= loss;
  g.happiness = clamp(g.happiness - 0.04);
 }
 const policeCost = [250, 800, 2100, 4600][S.justice.police] *
  (0.5 + pop / 600);
 return Math.round(policeCost);
}

/* ---------- 13. Environnement quotidien ---------- */
const SOC_DISASTERS = [
 ["🌊", "Inondation", "les pluies font déborder les canaux"],
 ["🌪️", "Tempête", "des vents violents arrachent les toits"],
 ["🔥", "Incendie de brousse", "le feu se propage aux abords"],
 ["☀️", "Sécheresse", "les réserves d'eau baissent"],
 ["⛰️", "Glissement de terrain", "la colline cède après la pluie"],
 ["🌫️", "Nuage de poussière", "l'harmattan étouffe la ville"]
];
function socEnvDaily(rng) {
 const S = socEnsure();
 const pop = socPop();
 const factories = g.city.lots.filter(id => id === "factory").length;
 const plants = (g.eco && g.eco.energy) ?
  g.eco.energy.plants : [];
 const fossil = plants.filter(p =>
  ["charbon", "gaz", "petrole", "fioul"].includes(p.kind)).length;
 const cleanPlants = plants.length - fossil;
 const lines = (g.eco && g.eco.transport) ?
  g.eco.transport.lines.length : 0;
 const greenCap = socCapacity("environnement", "samuel") +
  socCapacity("environnement", "rival");
 const targetPollution = clamp(
  22 + factories * 9 + fossil * 7 + pop / 260 +
  S.tourism.visitors / 500 - cleanPlants * 2.2 -
  lines * 1.4 - S.env.forest * 0.24 - greenCap / 90 -
  socLawPressure(["environnement"]) * 2.2, 2, 97);
 S.env.pollution += (targetPollution - S.env.pollution) * 0.025 +
  socBetween(rng, -0.25, 0.25);
 S.env.pollution = socClamp100(S.env.pollution);
 const targetForest = clamp(18 + greenCap / 55 +
  S.env.trees / 900 - factories * 2.5 -
  Math.max(0, S.env.pollution - 60) * 0.2, 2, 96);
 S.env.forest += (targetForest - S.env.forest) * 0.012;
 S.env.forest = socClamp100(S.env.forest);
 const targetClean = clamp(62 - S.env.pollution * 0.32 -
  S.justice.crime * 0.12 + greenCap / 70 +
  S.edu.skill * 0.14, 3, 97);
 S.env.clean += (targetClean - S.env.clean) * 0.02;
 S.env.clean = socClamp100(S.env.clean);
 /* Catastrophe naturelle générative. */
 if (!S.env.disaster) {
  const risk = 0.0012 + Math.max(0, S.env.pollution - 55) / 24000 +
   Math.max(0, 30 - S.env.forest) / 30000;
  if (rng() < risk) {
   const [icon, name, cause] = socPick(rng, SOC_DISASTERS);
   const quartier = socPick(rng, SOC_QUARTIERS);
   const severity = socInt(rng, 25, 85);
   S.env.disaster = { icon, name: name + " à " + quartier,
    cause, severity, daysLeft: socInt(rng, 3, 10) };
   S.stats.disasters++;
   const damage = Math.round(severity * pop * 1.6 *
    socBetween(rng, 0.5, 1.3));
   g.cash -= Math.min(damage, Math.max(0, g.cash * 0.25));
   for (const f of S.facilities) {
    if (rng() < 0.4) {
     f.condition = clamp(f.condition - severity / 4, 8, 100);
    }
   }
   g.happiness = clamp(g.happiness - severity / 28);
   socHeadline(icon + " CATASTROPHE : " + S.env.disaster.name +
    " — " + cause + ". Dégâts estimés " + money(damage) +
    ", secours mobilisés.", "negatif");
  }
 } else {
  S.env.disaster.daysLeft--;
  S.env.clean = socClamp100(S.env.clean - 0.7);
  if (S.env.disaster.daysLeft <= 0) {
   socHeadline("🌤️ Après " + S.env.disaster.name +
    ", la reconstruction avance à " + g.city.name +
    ". La solidarité des quartiers impressionne.", "positif");
   S.env.disaster = null;
  }
 }
}

/* ---------- 15. Culture quotidienne ---------- */
function socCultureDaily(rng) {
 const S = socEnsure();
 let revenue = 0;
 if ((g.day || 1) >= S.culture.trendUntil) {
  S.culture.genreTrend = socPick(rng, SOC_GENRES)[0];
  S.culture.trendUntil = (g.day || 1) + socInt(rng, 24, 45);
  socJournal("🎬 Le public réclame du " +
   socGenreLabel(S.culture.genreTrend) +
   " en ce moment : les studios s'adaptent.");
 }
 for (const film of S.culture.films) {
  if (film.status === "production") {
   film.daysLeft--;
   if (film.daysLeft <= 0) {
    film.status = "sorti";
    film.releaseDay = g.day || 1;
    film.runDays = socInt(rng, 14, 30);
    const trendBonus = film.genre === S.culture.genreTrend ?
     1.35 : 0.92;
    const fame = film.cast.reduce((s, c) => s + c.fame, 0) /
     Math.max(1, film.cast.length);
    const multiplier = clamp(
     (film.quality / 48) * trendBonus *
     (0.55 + S.culture.prestige / 130) *
     (0.7 + fame / 130) * socBetween(rng, 0.5, 2.0),
     0.12, 4.2);
    film.dailyRevenue = Math.round(
     film.budget * multiplier / film.runDays);
    socHeadline("🎬 SORTIE : « " + film.title + " » (" +
     socGenreLabel(film.genre) + ") arrive en salles. " +
     (multiplier >= 1.6 ? "Le public se précipite !" :
      multiplier >= 0.9 ? "Accueil chaleureux des spectateurs." :
      "Débuts timides au box-office…") +
     " Qualité " + film.quality + "/100.", "positif");
    S.culture.prestige = socClamp100(S.culture.prestige +
     (film.quality - 45) / 14);
    if (g.packa && g.packa.media) {
     g.packa.media.buzz = clamp(g.packa.media.buzz +
      (film.quality - 45) / 4, -100, 100);
    }
   }
  } else if (film.status === "sorti") {
   const decay = Math.pow(0.94,
    (g.day || 1) - film.releaseDay);
   const today = Math.round(film.dailyRevenue * decay *
    socBetween(rng, 0.75, 1.3));
   film.revenue += today;
   if (film.owner === "samuel") {
    revenue += today;
    S.culture.boxOffice += today;
   }
   film.runDays--;
   if (film.runDays <= 0) {
    film.status = "termine";
    const verdict = film.revenue >= film.budget * 1.8 ?
     "énorme succès" : film.revenue >= film.budget ?
     "succès rentable" : film.revenue >= film.budget * 0.55 ?
     "résultat mitigé" : "échec commercial";
    socHeadline("🎬 « " + film.title + " » quitte les salles : " +
     money(film.revenue) + " de box-office pour " +
     money(film.budget) + " de budget — " + verdict + ".",
     film.revenue >= film.budget ? "positif" : "negatif");
   }
  }
 }
 /* Les studios concurrents tournent aussi, tout seuls. */
 const rivalStudios = socRivalFacilities("culture")
  .filter(f => f.kind === "studio");
 if (rivalStudios.length && rng() < 0.012) {
  const studio = socPick(rng, rivalStudios);
  const title = socGenFilmTitle(rng);
  const sig = socHash(["rivalfilm", title].join("|"));
  if (!S.seen.includes(sig)) {
   socRegisterSeen(sig);
   const budget = socRoundNice(socBetween(rng, 60000, 900000));
   S.culture.films.unshift({
    id: "film" + S.counter + "-" + socHash(title),
    title, genre: socPick(rng, SOC_GENRES)[0],
    cast: socGenCasting(rng, budget), budget,
    status: "production", daysLeft: socInt(rng, 10, 26),
    quality: socInt(rng, 35, 82), revenue: 0, dailyRevenue: 0,
    releaseDay: 0, runDays: 0, owner: "rival",
    studioName: studio.name + " (" + studio.rivalName + ")"
   });
   S.culture.films = S.culture.films.slice(0, SOC_MAX_FILMS);
   socJournal("🎬 Le studio concurrent " + studio.name +
    " annonce « " + title + " ». La bataille du box-office " +
    "est lancée.");
  }
 }
 for (const artist of S.culture.artists) {
  artist.fame = clamp(artist.fame + socBetween(rng, -0.4, 0.55),
   3, 99);
 }
 const prestigeTarget = clamp(10 +
  S.culture.artists.reduce((s, a) => s + a.fame, 0) / 16 +
  socMyFacilities("culture").length * 4 +
  S.tourism.festivals.length * 3, 2, 97);
 S.culture.prestige +=
  (prestigeTarget - S.culture.prestige) * 0.008;
 S.culture.prestige = socClamp100(S.culture.prestige);
 return revenue;
}

/* ---------- 8. Sport quotidien et championnat ---------- */
function socPlayMatch(rng, home, away) {
 const S = socEnsure();
 const homeAdv = 5;
 const xgHome = clamp(1.25 + (home.strength + homeAdv -
  away.strength) / 26, 0.25, 3.6);
 const xgAway = clamp(1.05 + (away.strength -
  home.strength - homeAdv) / 26, 0.2, 3.2);
 const goals = xg => {
  let gcount = 0;
  let p = Math.exp(-xg), cum = p, u = rng();
  while (u > cum && gcount < 8) {
   gcount++;
   p *= xg / gcount;
   cum += p;
  }
  return gcount;
 };
 const hg = goals(xgHome), ag = goals(xgAway);
 home.gf += hg; home.ga += ag;
 away.gf += ag; away.ga += hg;
 if (hg > ag) {
  home.wins++; home.points += 3; away.losses++;
 } else if (ag > hg) {
  away.wins++; away.points += 3; home.losses++;
 } else {
  home.draws++; away.draws++;
  home.points++; away.points++;
 }
 home.fans = Math.max(150, Math.round(home.fans *
  (hg > ag ? socBetween(rng, 1.005, 1.03) :
   hg < ag ? socBetween(rng, 0.985, 0.998) : 1)));
 away.fans = Math.max(150, Math.round(away.fans *
  (ag > hg ? socBetween(rng, 1.005, 1.03) :
   ag < hg ? socBetween(rng, 0.985, 0.998) : 1)));
 S.stats.matches++;
 const result = {
  day: g.day || 1, home: home.name, away: away.name,
  hg, ag, mine: home.owner === "samuel" ||
   away.owner === "samuel"
 };
 S.sport.results.unshift(result);
 S.sport.results = S.sport.results.slice(0, 40);
 let revenue = 0;
 if (home.owner === "samuel") {
  const stadium = SOC_STADIUMS.find(s => s[0] === home.stadium) ||
   SOC_STADIUMS[0];
  const attendance = Math.round(Math.min(stadium[3],
   home.fans * 0.13 + socPop() * 0.06 +
   S.tourism.visitors * 0.05) *
   clamp(1.25 - home.ticket / 2600, 0.45, 1.2));
  revenue = attendance * home.ticket;
  socHeadline("⚽ " + home.name + " " + hg + "–" + ag + " " +
   away.name + " devant " + socNum(attendance) +
   " supporters. Recette billetterie : " + money(revenue) + ".",
   hg >= ag ? "positif" : "negatif");
  g.happiness = clamp(g.happiness + (hg > ag ? 1.1 :
   hg === ag ? 0.3 : -0.7));
  g.reputation = clamp(g.reputation + (hg > ag ? 0.5 : -0.2));
 } else if (away.owner === "samuel") {
  revenue = Math.round(away.fans * 6);
  socHeadline("⚽ " + home.name + " " + hg + "–" + ag + " " +
   away.name + " (déplacement). " +
   (ag > hg ? "Victoire à l'extérieur, les supporters " +
    "chantent dans le bus du retour !" :
    ag === hg ? "Point précieux pris dehors." :
    "Défaite à l'extérieur, il faudra réagir à domicile."),
   ag >= hg ? "positif" : "negatif");
  g.happiness = clamp(g.happiness + (ag > hg ? 0.9 :
   ag === hg ? 0.25 : -0.6));
 }
 return revenue;
}
function socSportDaily(rng) {
 const S = socEnsure();
 let revenue = 0, cost = 0;
 const club = S.sport.club;
 if (club) {
  cost += Math.round(2400 + club.strength * 125);
  const academy = socCapacity("sport", "samuel");
  club.strength = clamp(club.strength +
   socBetween(rng, -0.05, 0.05) + academy / 9000, 25, 97);
  club.fans = Math.max(200, Math.round(club.fans *
   (1 + (S.culture.prestige - 30) / 60000 +
    socBuzz() / 90000)));
 }
 for (const rival of S.sport.league) {
  rival.strength = clamp(rival.strength +
   socBetween(rng, -0.09, 0.09), 28, 94);
 }
 /* Journée de championnat chaque semaine. */
 if ((g.day || 1) - S.sport.lastRoundDay >= 7) {
  S.sport.lastRoundDay = g.day || 1;
  S.sport.round++;
  const teams = club ? [club, ...S.sport.league] :
   [...S.sport.league];
  const shuffled = teams.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
   const j = Math.floor(rng() * (i + 1));
   [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  for (let i = 0; i + 1 < shuffled.length; i += 2) {
   revenue += socPlayMatch(rng, shuffled[i], shuffled[i + 1]);
  }
  socGenTransfers();
  /* Un club concurrent recrute et le fait savoir. */
  if (rng() < 0.55 && S.sport.league.length) {
   const buyer = socPick(rng, S.sport.league);
   const player = socPersonName(rng);
   buyer.strength = clamp(buyer.strength +
    socBetween(rng, 0.4, 1.6), 28, 94);
   socJournal("✍️ " + buyer.name + " recrute " + player +
    " pour renforcer son équipe. Le championnat se resserre.");
  }
  if (S.sport.round >= 14) {
   const all = club ? [club, ...S.sport.league] :
    [...S.sport.league];
   const champion = all.slice().sort(
    (a, b) => b.points - a.points)[0];
   socHeadline("🏆 FIN DE SAISON " + S.sport.season + " : " +
    champion.name + " est champion avec " + champion.points +
    " points !" + (club && champion === club ?
     " TON CLUB soulève le trophée, la ville est en fête !" : ""),
    "positif");
   if (club && champion === club) {
    revenue += 350000;
    g.reputation = clamp(g.reputation + 6);
    g.happiness = clamp(g.happiness + 5);
    club.fans = Math.round(club.fans * 1.25);
   }
   for (const team of all) {
    team.points = 0; team.wins = 0; team.draws = 0;
    team.losses = 0; team.gf = 0; team.ga = 0;
   }
   S.sport.round = 0;
   S.sport.season++;
  }
 }
 S.sport.transfers = S.sport.transfers.filter(
  t => t.expiresDay >= (g.day || 1));
 if (!S.sport.transfers.length) socGenTransfers();
 return { revenue, cost };
}

/* ---------- 7. Tourisme quotidien ---------- */
function socTourismDaily(rng) {
 const S = socEnsure();
 const pop = socPop();
 const attract = g.population ?
  g.population.attractiveness : 40;
 const riders = (g.eco && g.eco.transport) ?
  g.eco.transport.riders : 0;
 const lines = (g.eco && g.eco.transport) ?
  g.eco.transport.lines.length : 0;
 const festivalPower = S.tourism.festivals.reduce(
  (s, f) => s + f.power, 0);
 const lodging = socCapacity("tourisme", "samuel") +
  socCapacity("tourisme", "rival");
 let visitors = pop * 0.04 +
  attract * 0.28 +
  S.culture.prestige * 0.45 +
  festivalPower * 0.9 +
  Math.min(220, riders * 0.2) + lines * 9 +
  Math.max(0, socBuzz()) * 0.45 +
  (S.sport.club ? S.sport.club.fans / 1100 : 0) +
  lodging * 0.1;
 visitors *= clamp(1.18 - S.justice.crime / 160 -
  S.env.pollution / 260 - (S.health.epidemic ? 0.45 : 0) -
  (S.env.disaster ? 0.3 : 0), 0.12, 1.25);
 visitors *= socBetween(rng, 0.82, 1.22);
 S.tourism.visitors = Math.max(0, Math.round(visitors));
 S.tourism.total += S.tourism.visitors;
 /* Taxe de séjour et dépenses locales captées par la ville. */
 const tax = Math.round(S.tourism.visitors *
  (38 + S.culture.prestige * 0.5));
 S.tourism.revenue += tax;
 let toNation = 0;
 if (g.nation && g.nation.founded) {
  toNation = Math.round(tax * 0.4);
  g.nation.cash += toNation;
 }
 /* Festivals : ils vivent puis se terminent. */
 for (const festival of S.tourism.festivals) {
  festival.daysLeft--;
  g.happiness = clamp(g.happiness + festival.power / 2600);
  if (festival.daysLeft <= 0) {
   socHeadline(festival.icon + " " + festival.name +
    " se termine en beauté : les visiteurs repartent avec " +
    "des souvenirs plein la tête.", "positif");
  }
 }
 S.tourism.festivals = S.tourism.festivals.filter(
  f => f.daysLeft > 0);
 /* Un concurrent lance parfois son propre festival. */
 if (rng() < 0.008) {
  const offers = socGenFestivalOffers();
  if (offers.length) {
   const offer = offers[0];
   S.tourism.festivals.unshift({
    name: offer.name, icon: offer.icon, desc: offer.desc,
    daysLeft: offer.days, power: Math.round(offer.power * 0.8),
    owner: "rival"
   });
   socJournal(offer.icon + " Un concurrent lance « " +
    offer.name + " » : à toi de faire mieux pour attirer " +
    "les visiteurs.");
  }
 }
 return tax - toNation;
}

/* ---------- Concurrents autonomes et réactifs ---------- */
function socRivalsDaily(rng) {
 const S = socEnsure();
 for (const domain of SOC_DOMAIN_IDS) {
  const myCap = socCapacity(domain, "samuel");
  const rivalCap = socCapacity(domain, "rival");
  const rivalCount = socRivalFacilities(domain).length;
  let chance = 0.004;
  if (myCap > rivalCap && myCap > 0) chance += 0.016;
  if (rivalCount === 0) chance += 0.01;
  if (S.facilities.length >= SOC_MAX_FACILITIES) continue;
  if (rng() >= chance) continue;
  const kinds = Object.keys(SOC_DOMAINS[domain].kinds)
   .filter(k => socUnlocked(domain, k).ok);
  if (!kinds.length) continue;
  const existing = socRivalFacilities(domain);
  if (existing.length && rng() < 0.45) {
   const target = socPick(rng, existing);
   if (target.level < 5) {
    target.level++;
    target.capacity = Math.round(target.capacity * 1.3);
    target.quality = socClamp100(target.quality +
     socInt(rng, 4, 10));
    target.condition = 100;
    socJournal(SOC_DOMAINS[domain].icon + " " + target.rivalName +
     " agrandit " + target.name + " (niveau " + target.level +
     "). La concurrence ne dort pas.");
    continue;
   }
  }
  const kind = socPick(rng, kinds);
  const facility = socMakeFacility(rng, domain, kind, "rival",
   socRivalName(rng));
  S.facilities.push(facility);
  S.stats.rivalBuilt++;
  socJournal(SOC_DOMAINS[domain].icon + " " + facility.rivalName +
   " ouvre " + facility.name + " (" + facility.quartier +
   ", " + facility.specialty + "). À toi de répondre !");
 }
}

/* ---------- Moteur quotidien Société (Moteur du Monde) ---------- */
function socDaily() {
 if (!g) return;
 const S = socEnsure();
 const rng = socNextRng();
 const scholarshipCost = socEducationDaily(rng);
 socHealthDaily(rng);
 const policeCost = socJusticeDaily(rng);
 socEnvDaily(rng);
 const filmRevenue = socCultureDaily(rng);
 const sport = socSportDaily(rng);
 const tourismTax = socTourismDaily(rng);
 const facilities = socFacilitiesDaily(rng);
 socRivalsDaily(rng);
 /* Lois du gouvernement dans ces domaines : coût de
    conformité quotidien, avantages déjà intégrés aux cibles. */
 const lawCost = Math.round(
  socLawPressure(["education", "sante", "justice",
   "environnement", "tourisme", "culture", "sport"]) *
  (120 + socPop() * 0.9));
 const revenue = facilities.revenue + filmRevenue +
  sport.revenue + tourismTax;
 const cost = facilities.cost + sport.cost + policeCost +
  scholarshipCost + lawCost;
 S.lastRevenue = Math.round(revenue);
 S.lastCost = Math.round(cost);
 g.cash += Math.round(revenue - cost);
 /* Effets croisés doux sur bonheur et réputation. */
 const score = socScore();
 g.happiness = clamp(g.happiness +
  clamp((score - 48) * 0.0016, -0.05, 0.05));
 g.reputation = clamp(g.reputation +
  clamp((S.culture.prestige - 30) * 0.0006 -
   Math.max(0, S.justice.corruption - 45) * 0.0012,
   -0.04, 0.04));
 if (g.nation && g.nation.founded) {
  g.nation.education = Math.round(600 + S.edu.skill * 16);
  if (g.nation.president) {
   g.nation.popularity = clamp(g.nation.popularity +
    clamp((score - 50) * 0.0012, -0.04, 0.04));
  }
 }
 if ((g.day || 1) % 7 === 0) {
  socJournal("🏙️ Bilan société de la semaine : score " + score +
   "/100 · " + socNum(S.tourism.visitors) + " visiteurs/jour · " +
   "criminalité " + Math.round(S.justice.crime) + "/100 · " +
   "pollution " + Math.round(S.env.pollution) + "/100 · " +
   "espérance de vie " +
   S.health.life.toFixed(1).replace(".", ",") + " ans.");
 }
}

/* ---------- Lois du gouvernement dans ces domaines ---------- */
(function socRegisterLawDomains() {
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
 extend("education",
  ["programme national de formation des ingénieurs",
   "cantines et transport scolaire subventionnés",
   "accréditation des écoles privées"],
  () => !!(g.societe && g.societe.facilities.some(
   f => f.domain === "education")));
 extend("sante",
  ["stock stratégique de médicaments",
   "tarifs encadrés des cliniques privées",
   "plan national anti-épidémies"],
  () => !!(g.societe && (g.societe.facilities.some(
   f => f.domain === "sante") || g.societe.health.epidemic)));
 extend("environnement",
  ["reboisement obligatoire des abords de la ville",
   "interdiction des dépôts sauvages",
   "fonds de reconstruction après catastrophe"],
  () => !!(g.societe && (g.societe.env.pollution > 40 ||
   g.societe.facilities.some(f => f.domain === "environnement"))));
 add({ id: "justice", icon: "⚖️", name: "Justice et sécurité",
  when: () => !!(g.societe && (g.societe.justice.crime > 32 ||
   g.societe.facilities.some(f => f.domain === "justice"))),
  clauses: ["renforcement des patrouilles de nuit",
   "aide juridictionnelle pour les plus pauvres",
   "lutte contre la corruption des agents",
   "éclairage public obligatoire des quartiers"],
  fx: m => ({ perWorker: 0.004 * m, happinessDaily: 0.03 * m }) });
 add({ id: "tourisme", icon: "🧳", name: "Tourisme",
  when: () => !!(g.societe && (g.societe.tourism.visitors > 25 ||
   g.societe.facilities.some(f => f.domain === "tourisme"))),
  clauses: ["taxe de séjour harmonisée",
   "normes d'accueil des hôtels",
   "protection du patrimoine et des monuments"],
  fx: m => ({ cashRate: 0.00004 * m, repDaily: 0.015 * m }) });
 add({ id: "culture", icon: "🎬", name: "Culture et cinéma",
  when: () => !!(g.societe && (g.societe.culture.films.length > 0 ||
   g.societe.facilities.some(f => f.domain === "culture"))),
  clauses: ["quota de films nationaux en salles",
   "fonds de soutien aux jeunes cinéastes",
   "protection des droits des artistes"],
  fx: m => ({ cashRate: 0.00003 * m, repDaily: 0.025 * m }) });
 add({ id: "sport", icon: "⚽", name: "Sport",
  when: () => !!(g.societe && (g.societe.sport.club ||
   g.societe.facilities.some(f => f.domain === "sport"))),
  clauses: ["sécurité obligatoire dans les stades",
   "formation des jeunes sportifs",
   "transparence des transferts de joueurs"],
  fx: m => ({ cashRate: 0.00003 * m, happinessDaily: 0.03 * m }) });
})();

/* ---------- Missions et défis liés (moteur existant) ---------- */
const socPrevPackaMetricDefs =
 typeof packaMetricDefs === "function" ? packaMetricDefs : null;
if (socPrevPackaMetricDefs) {
 packaMetricDefs = function () {
  const defs = socPrevPackaMetricDefs();
  const num = n => Math.round(n).toLocaleString("fr-FR");
  defs.socSkill = { domain: "ville", page: "societe",
   label: "Niveau d'éducation de la ville",
   get: () => Math.round(socEnsure().edu.skill),
   fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 3, 8) * Math.sqrt(d),
   cap: 97 };
  defs.socLife = { domain: "ville", page: "societe",
   label: "Espérance de vie (années)",
   get: () => Math.round(socEnsure().health.life * 10) / 10,
   fmt: n => String(Math.round(n * 10) / 10)
    .replace(".", ",") + " ans",
   inc: (d, rng) => packaBetween(rng, 0.6, 1.6) * Math.sqrt(d),
   cap: 90 };
  defs.socSafety = { domain: "ville", page: "societe",
   label: "Sécurité des quartiers",
   get: () => Math.round(100 - socEnsure().justice.crime),
   fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 4, 9) * Math.sqrt(d),
   cap: 97 };
  defs.socClean = { domain: "ville", page: "societe",
   label: "Propreté de la ville",
   get: () => Math.round(socEnsure().env.clean),
   fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 4, 9) * Math.sqrt(d),
   cap: 97 };
  defs.socVisitors = { domain: "ville", page: "societe",
   label: "Visiteurs étrangers par jour",
   get: () => socEnsure().tourism.visitors,
   fmt: n => num(n) + " visiteurs/jour",
   inc: (d, rng) => Math.max(15,
    socEnsure().tourism.visitors * 0.35) *
    packaBetween(rng, 0.8, 1.8) * Math.sqrt(d) };
  defs.socPrestige = { domain: "medias", page: "societe",
   label: "Prestige culturel",
   get: () => Math.round(socEnsure().culture.prestige),
   fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 4, 9) * Math.sqrt(d),
   cap: 97 };
  defs.socFans = { domain: "medias", page: "societe",
   label: "Supporters de ton club",
   get: () => socEnsure().sport.club ?
    socEnsure().sport.club.fans : 0,
   fmt: n => num(n) + " supporters",
   inc: (d, rng) => Math.max(300,
    (socEnsure().sport.club ?
     socEnsure().sport.club.fans : 0) * 0.3) *
    packaBetween(rng, 0.8, 1.8) * Math.sqrt(d),
   ok: () => !!socEnsure().sport.club };
  defs.socScore = { domain: "ville", page: "societe",
   label: "Score de société de la ville",
   get: () => socScore(), fmt: n => Math.round(n) + "/100",
   inc: (d, rng) => packaBetween(rng, 3, 7) * Math.sqrt(d),
   cap: 95 };
  return defs;
 };
}
const socPrevPackaCauses =
 typeof packaCauses === "function" ? packaCauses : null;
if (socPrevPackaCauses) {
 packaCauses = function () {
  const causes = socPrevPackaCauses();
  const S = socEnsure();
  if (S.health.epidemic) {
   causes.push({ id: "epidemie-soc",
    text: "l'épidémie de " + S.health.epidemic.name +
     " inquiète " + g.city.name,
    weight: 4, domains: ["ville", "finance"] });
  }
  if (S.justice.crime > 55) {
   causes.push({ id: "criminalite-soc",
    text: "la criminalité (" + Math.round(S.justice.crime) +
     "/100) fait peur dans les quartiers",
    weight: 3, domains: ["ville", "medias"] });
  }
  if (S.env.pollution > 60) {
   causes.push({ id: "pollution-soc",
    text: "la pollution (" + Math.round(S.env.pollution) +
     "/100) étouffe " + g.city.name,
    weight: 3, domains: ["ville", "medias"] });
  }
  if (S.tourism.visitors > 120) {
   causes.push({ id: "tourisme-soc",
    text: socNum(S.tourism.visitors) +
     " visiteurs étrangers découvrent " + g.city.name +
     " chaque jour",
    weight: 2, domains: ["ville", "medias", "business"] });
  }
  if (S.culture.prestige > 45) {
   causes.push({ id: "culture-soc",
    text: "le prestige culturel de " + g.city.name +
     " rayonne au-delà des frontières",
    weight: 2, domains: ["medias", "ville"] });
  }
  if (S.sport.club && S.sport.club.fans > 8000) {
   causes.push({ id: "sport-soc",
    text: S.sport.club.name + " rassemble déjà " +
     socNum(S.sport.club.fans) + " supporters",
    weight: 2, domains: ["medias", "ville"] });
  }
  if (S.edu.skill > 60) {
   causes.push({ id: "education-soc",
    text: "les diplômés de " + g.city.name +
     " sont recherchés partout",
    weight: 2, domains: ["ville", "business", "tech"] });
  }
  return causes;
 };
}
const socPrevPackaLockedDomains =
 typeof packaLockedDomains === "function" ?
  packaLockedDomains : null;
if (socPrevPackaLockedDomains) {
 packaLockedDomains = function () {
  const locks = socPrevPackaLockedDomains();
  const S = socEnsure();
  if (!S.sport.club) {
   locks.push("⚽ Missions sport : crée ton club de foot dans " +
    "l'onglet Société");
  }
  if (!S.culture.films.some(f => f.owner === "samuel")) {
   locks.push("🎬 Missions cinéma : tourne ton premier film " +
    "dans l'onglet Société");
  }
  if (!socMyFacilities("education").length) {
   locks.push("🎓 Missions éducation : ouvre un centre de " +
    "cours ou une école");
  }
  return locks;
 };
}

/* ---------- Interface contextuelle et désaturée ---------- */
function socInjectCss() {
 if (socCssDone) return;
 socCssDone = true;
 const style = document.createElement("style");
 style.id = "socCss";
 style.textContent = `
  .soc-card{border-color:#3a5a7a!important;
   background:linear-gradient(170deg,#12253f,#0b1829)}
  .soc-meta{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}
  .soc-pill{display:inline-flex;align-items:center;gap:5px;
   padding:6px 10px;border-radius:999px;background:#142a46;
   border:1px solid #2b4a6e;font-size:12.5px;color:#dbeafe}
  .soc-pill.good{border-color:#2b6b5c;color:#a7f3d0}
  .soc-pill.bad{border-color:#7a2b3a;color:#fecdd3}
  .soc-row{display:flex;justify-content:space-between;gap:10px;
   align-items:flex-start;padding:10px 0;
   border-bottom:1px solid #1d3552}
  .soc-row:last-child{border-bottom:none}
  .soc-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
  .soc-actions button{min-height:44px}
  .soc-locked{opacity:.62;font-size:13px;margin-top:6px}
  .soc-table{width:100%;border-collapse:collapse;font-size:13.5px}
  .soc-table td,.soc-table th{padding:6px 4px;
   border-bottom:1px solid #1d3552;text-align:left}
  .soc-table .num{text-align:right}
  .soc-me{color:#a7f3d0;font-weight:700}
 `;
 document.head.appendChild(style);
}
function socFacilityRow(f) {
 const def = SOC_DOMAINS[f.domain].kinds[f.kind];
 const net = f.lastRevenue - f.lastCost;
 return `<div class="soc-row"><div>
  <b>${def.icon} ${esc(f.name)}</b>
  <span class="muted">niv. ${f.level} · ${esc(f.quartier)}</span><br>
  <small class="muted">${esc(f.specialty)} · capacité
  ${socNum(f.capacity)} · fréquentation ${socNum(f.load)}/jour ·
  qualité ${Math.round(f.quality)}/100 · état
  ${Math.round(f.condition)} %</small><br>
  <small class="${net >= 0 ? "green" : "red"}">
  ${net >= 0 ? "+" : "−"}${money(Math.abs(net))}/jour</small>
  </div><div class="soc-actions" style="margin-top:0">
  <button class="secondary" onclick="socMaintain('${f.id}')">
  🛠️ Entretenir</button>
  ${f.level < 5 ?
   `<button class="secondary" onclick="socUpgrade('${f.id}')">
    ⬆️ Agrandir</button>` : ""}
  </div></div>`;
}
function socOfferRow(domain, offer) {
 const def = SOC_DOMAINS[domain].kinds[offer.kind];
 return `<div class="soc-row"><div>
  <b>${def.icon} ${esc(offer.name)}</b><br>
  <small class="muted">${esc(offer.quartier)} ·
  ${esc(offer.specialty)} · capacité ${socNum(offer.capacity)} ·
  qualité estimée ${Math.round(offer.quality)}/100</small>
  </div><div style="text-align:right">
  <b>${money(offer.cost)}</b><br>
  <button onclick="socBuildAction('${domain}','${offer.id}')"
  ${g.cash < offer.cost ? "disabled" : ""}>Construire</button>
  </div></div>`;
}
function socDomainCard(domain, extraHtml, pillsHtml) {
 const S = socEnsure();
 const def = SOC_DOMAINS[domain];
 const mine = socMyFacilities(domain);
 const rivals = socRivalFacilities(domain);
 const offers = socOffers(domain);
 const locked = Object.keys(def.kinds)
  .map(k => socUnlocked(domain, k))
  .filter(u => !u.ok);
 return `<div class="card soc-card" style="margin-top:15px">
  <h3>${def.icon} ${def.name}</h3>
  ${pillsHtml ? `<div class="soc-meta">${pillsHtml}</div>` : ""}
  ${extraHtml || ""}
  ${mine.length ? mine.slice(0, 6).map(socFacilityRow).join("") +
   (mine.length > 6 ? `<p class="muted">…et ${mine.length - 6}
    autre(s) équipement(s) à toi.</p>` : "") :
   `<p class="muted">Tu n'as encore rien construit ici. ` +
   `Choisis un projet généré ci-dessous, quand tu seras prêt.</p>`}
  ${rivals.length ? `<p class="muted">⚔️ Concurrence : ` +
   rivals.slice(0, 4).map(f =>
    esc(f.name) + " (" + esc(f.rivalName) + ", niv. " +
    f.level + ")").join(" · ") +
   (rivals.length > 4 ? " · +" + (rivals.length - 4) + " autre(s)" : "") +
   `</p>` : ""}
  <h4 style="margin:14px 0 4px">🏗️ Projets générés pour ta ville</h4>
  ${offers.map(o => socOfferRow(domain, o)).join("")}
  <div class="soc-actions">
   <button class="secondary"
    onclick="socRefreshOffersAction('${domain}')">
    🔄 Autres projets</button>
  </div>
  ${locked.map(u =>
   `<div class="soc-locked">${esc(u.text)}</div>`).join("")}
 </div>`;
}

function socEducationCard() {
 const S = socEnsure();
 if (!S.edu.programs.length) socRefreshPrograms();
 const grads = S.edu.graduates;
 const scholarshipLabels = ["aucune", "petites", "généreuses",
  "d'excellence"];
 const extra = `
  <p>Les citoyens se forment tout seuls dans tes établissements
  et ceux des concurrents : ingénieurs, médecins, chercheurs et
  artistes améliorent tes entreprises, ta recherche et ta ville.</p>
  <div class="soc-meta">
   <span class="soc-pill">⚙️ ${socNum(grads.ingenieurs || 0)}
    ingénieurs</span>
   <span class="soc-pill">🩺 ${socNum(grads.medecins || 0)}
    médecins</span>
   <span class="soc-pill">🔬 ${socNum(grads.chercheurs || 0)}
    chercheurs</span>
   <span class="soc-pill">🎨 ${socNum(grads.artistes || 0)}
    artistes</span>
   <span class="soc-pill">📖 ${socNum(grads.enseignants || 0)}
    enseignants</span>
  </div>
  <h4 style="margin:14px 0 4px">🎓 Programmes générés du moment</h4>
  ${S.edu.programs.map(p => `<div class="soc-row"><div>
   <b>${p.icon} ${esc(p.title)}</b><br>
   <small class="muted">Diplômés en ${esc(p.field)} · effet
   +${p.boost}</small></div>
   <button onclick="socLaunchProgram('${p.id}')"
   ${g.cash < p.cost ? "disabled" : ""}>Lancer · ${money(p.cost)}
   </button></div>`).join("")}
  <div class="soc-actions">
   <button class="secondary" onclick="socCycleScholarship()">
   🎓 Bourses : ${scholarshipLabels[S.edu.scholarship]}
   (changer)</button>
  </div>`;
 return socDomainCard("education", extra,
  `<span class="soc-pill good">🎓 Niveau d'éducation
   ${Math.round(S.edu.skill)}/100</span>
   <span class="soc-pill">👥 ${socNum(socDemandPool("education"))}
   élèves et étudiants</span>`);
}
function socHealthCard() {
 const S = socEnsure();
 const extra = `
  ${S.health.epidemic ? `<div class="notice">🦠 Épidémie en
   cours : <b>${esc(S.health.epidemic.name)}</b> — gravité
   ${Math.round(S.health.epidemic.severity)}/100,
   ${socNum(S.health.sick)} malades, encore environ
   ${S.health.epidemic.daysLeft} jours. Vaccine et soigne !</div>` :
   `<p class="muted">Aucune épidémie en cours. La vaccination et
   les hôpitaux gardent la ville en forme, productive et
   attractive.</p>`}
  <div class="soc-actions">
   <button onclick="socVaccinate()">💉 Campagne de vaccination ·
   ${money(socRoundNice(Math.max(20000, socPop() * 260)))}</button>
  </div>`;
 return socDomainCard("sante", extra,
  `<span class="soc-pill good">❤️ Espérance de vie
   ${S.health.life.toFixed(1).replace(".", ",")} ans</span>
   <span class="soc-pill">💉 Vaccination
   ${Math.round(S.health.vacc)} %</span>
   <span class="soc-pill">🩺 ${socNum(S.health.treated)}
   patients soignés</span>`);
}
function socJusticeCard() {
 const S = socEnsure();
 const policeLabels = ["minimale", "normale", "renforcée",
  "maximale"];
 const extra = `
  <p>La criminalité bouge chaque jour selon le chômage, les
  inégalités, l'éclairage des rues, l'éducation et tes forces
  de l'ordre. Les affaires arrivent au tribunal : à toi de juger.</p>
  ${S.justice.cases.length ? `<h4 style="margin:14px 0 4px">
   ⚖️ Affaires en attente de jugement</h4>` +
   S.justice.cases.map(c => `<div class="soc-row"><div>
    <b>${esc(c.accused)}</b> — ${esc(c.charge)}<br>
    <small class="muted">${esc(c.quartier)} · gravité
    ${Math.round(c.severity)}/100 · preuves ${c.evidence}/100 ·
    jugement avant le jour ${c.expiresDay}</small>
    <div class="soc-actions">
     <button class="secondary"
      onclick="socTrial('${c.id}','ferme')">🔨 Peine ferme</button>
     <button class="secondary"
      onclick="socTrial('${c.id}','equilibre')">⚖️ Équilibré</button>
     <button class="secondary"
      onclick="socTrial('${c.id}','clemence')">🕊️ Clémence</button>
     <button class="secondary"
      onclick="socTrial('${c.id}','potdevin')">🤫 Pot-de-vin</button>
    </div></div></div>`).join("") :
   `<p class="muted">Aucune affaire en attente. ` +
   `${socNum(S.justice.resolved)} affaire(s) déjà jugée(s).</p>`}
  <div class="soc-actions">
   <button class="secondary" onclick="socCyclePolice()">
   🚓 Police : ${policeLabels[S.justice.police]} (changer)</button>
  </div>`;
 return socDomainCard("justice", extra,
  `<span class="soc-pill ${S.justice.crime > 55 ? "bad" : "good"}">
   🚨 Criminalité ${Math.round(S.justice.crime)}/100</span>
   <span class="soc-pill">🏛️ Stabilité
   ${Math.round(S.justice.stability)}/100</span>
   <span class="soc-pill ${S.justice.corruption > 50 ? "bad" : ""}">
   💸 Corruption ${Math.round(S.justice.corruption)}/100</span>
   <span class="soc-pill">👷 Chômage
   ${Math.round(socUnemployment())} %</span>`);
}
function socEnvCard() {
 const S = socEnsure();
 const extra = `
  ${S.env.disaster ? `<div class="notice">${S.env.disaster.icon}
   Catastrophe en cours : <b>${esc(S.env.disaster.name)}</b> —
   ${esc(S.env.disaster.cause)}. Encore environ
   ${S.env.disaster.daysLeft} jours.</div>` : ""}
  <p>Usines, énergie fossile et transports polluent ; forêts,
  recyclage, transports propres et lois environnementales
  réparent. L'air pur rend les habitants heureux et en santé,
  et attire les visiteurs.</p>
  <div class="soc-actions">
   <button onclick="socCleanup()">🧹 Grand nettoyage ·
   ${money(socRoundNice(Math.max(15000, socPop() * 90)))}</button>
   <button class="secondary" onclick="socPlantTrees()">
   🌳 Planter des arbres ·
   ${money(socRoundNice(Math.max(20000, socPop() * 120)))}</button>
  </div>`;
 return socDomainCard("environnement", extra,
  `<span class="soc-pill ${S.env.pollution > 55 ? "bad" : "good"}">
   🏭 Pollution ${Math.round(S.env.pollution)}/100</span>
   <span class="soc-pill good">🌲 Couverture verte
   ${Math.round(S.env.forest)} %</span>
   <span class="soc-pill">🧹 Propreté
   ${Math.round(S.env.clean)}/100</span>
   <span class="soc-pill">🌳 ${socNum(S.env.trees)} arbres plantés
   </span>`);
}
function socTourismCard() {
 const S = socEnsure();
 if (!S.tourism.festivalOffers.length) socGenFestivalOffers();
 const extra = `
  <p>Les visiteurs étrangers arrivent chaque jour selon
  l'attractivité, la culture, les transports, les médias, la
  sécurité et l'air pur. Ils dorment dans tes auberges et
  hôtels, visitent tes monuments et dépensent en ville.</p>
  ${S.tourism.festivals.length ? `<h4 style="margin:14px 0 4px">
   🎉 Festivals en cours</h4>` +
   S.tourism.festivals.map(f => `<div class="soc-row"><div>
    <b>${f.icon} ${esc(f.name)}</b>
    <span class="muted">${f.owner === "samuel" ? "(à toi)" :
     "(concurrent)"}</span><br>
    <small class="muted">${esc(f.desc)} · encore
    ${f.daysLeft} jour(s)</small></div></div>`).join("") : ""}
  <h4 style="margin:14px 0 4px">🎉 Festivals générés à lancer</h4>
  ${S.tourism.festivalOffers.map(f => `<div class="soc-row"><div>
   <b>${f.icon} ${esc(f.name)}</b><br>
   <small class="muted">${esc(f.desc)} · ${f.days} jours ·
   puissance ${f.power}/100</small></div>
   <button onclick="socLaunchFestival('${f.id}')"
   ${g.cash < f.cost ? "disabled" : ""}>Lancer · ${money(f.cost)}
   </button></div>`).join("")}`;
 return socDomainCard("tourisme", extra,
  `<span class="soc-pill good">🧳 ${socNum(S.tourism.visitors)}
   visiteurs aujourd'hui</span>
   <span class="soc-pill">🌍 ${socNum(S.tourism.total)}
   visiteurs au total</span>
   <span class="soc-pill">💰 Taxes de séjour cumulées
   ${money(S.tourism.revenue)}</span>`);
}
function socCultureCard() {
 const S = socEnsure();
 const films = S.culture.films.slice(0, 6);
 const extra = `
  <p>Tes studios tournent des films générés un par un, avec
  titre, genre, casting et budget choisis dans l'assistant.
  Le box-office est incertain : qualité, genre à la mode,
  prestige et buzz décident. Les studios concurrents tournent
  aussi, tout seuls.</p>
  <div class="soc-actions">
   <button onclick="socWizard('socFilm')">🎬 Tourner un film
   (assistant guidé)</button>
   <button class="secondary" onclick="socHireArtist()">
   🎨 Soutenir un artiste</button>
  </div>
  ${S.culture.artists.length ? `<p class="muted">🎨 Artistes de
   la ville : ${S.culture.artists.slice(0, 5).map(a =>
    esc(a.name) + " (" + esc(a.art) + ", renommée " +
    Math.round(a.fame) + ")").join(" · ")}</p>` : ""}
  ${films.length ? `<h4 style="margin:14px 0 4px">🎞️ Films</h4>` +
   films.map(f => `<div class="soc-row"><div>
    <b>« ${esc(f.title)} »</b>
    <span class="muted">${f.owner === "samuel" ? "(à toi)" :
     "(concurrent)"}</span><br>
    <small class="muted">${socGenreLabel(f.genre)} ·
    ${esc(f.studioName)} · avec
    ${f.cast.map(c => esc(c.name)).join(", ")}<br>
    ${f.status === "production" ? "🎥 Tournage, sortie dans " +
     f.daysLeft + " jour(s)" :
     f.status === "sorti" ? "🍿 En salles : " +
     money(f.revenue) + " de box-office jusqu'ici" :
     "🏁 Terminé : " + money(f.revenue) + " de box-office pour " +
     money(f.budget) + " de budget"} · qualité ${f.quality}/100
    </small></div></div>`).join("") :
   `<p class="muted">Aucun film pour l'instant. Le premier peut
   coûter dès 40 000 F.</p>`}`;
 return socDomainCard("culture", extra,
  `<span class="soc-pill good">🌟 Prestige culturel
   ${Math.round(S.culture.prestige)}/100</span>
   <span class="soc-pill">🎬 Genre à la mode :
   ${socGenreLabel(S.culture.genreTrend)}</span>
   <span class="soc-pill">🍿 Box-office cumulé
   ${money(S.culture.boxOffice)}</span>`);
}
function socSportCard() {
 const S = socEnsure();
 const club = S.sport.club;
 const teams = (club ? [club, ...S.sport.league] :
  [...S.sport.league]).slice().sort((a, b) =>
   b.points - a.points || (b.gf - b.ga) - (a.gf - a.ga));
 const extra = `
  ${club ? `<p><b>${club.badge} ${esc(club.name)}</b>
   (${esc(club.colors)}) · force ${Math.round(club.strength)}/100 ·
   ${socNum(club.fans)} supporters · billet ${money(club.ticket)}.
   Le championnat se joue tout seul, une journée par semaine.</p>
   <div class="soc-actions">
    <button class="secondary" onclick="socTrainClub()">
    🏃 Stage d'entraînement</button>
    <button class="secondary" onclick="socCycleTicket()">
    🎟️ Prix du billet : ${money(club.ticket)} (changer)</button>
   </div>` :
   `<p>Le championnat tourne déjà sans toi, avec des clubs
   concurrents générés. Crée ton club : nom, couleurs et stade,
   une étape à la fois. Dès ${money(SOC_CLUB_COST)}.</p>
   <div class="soc-actions">
    <button onclick="socWizard('socClub')">⚽ Créer mon club de
    foot (assistant guidé)</button>
   </div>`}
  <h4 style="margin:14px 0 4px">🏆 Championnat — saison
  ${S.sport.season}, journée ${S.sport.round}</h4>
  <table class="soc-table"><tr><th>Club</th>
  <th class="num">Pts</th><th class="num">V</th>
  <th class="num">N</th><th class="num">D</th>
  <th class="num">Buts</th></tr>
  ${teams.map(t => `<tr class="${t.owner === "samuel" ?
   "soc-me" : ""}"><td>${t.badge} ${esc(t.name)}</td>
   <td class="num">${t.points}</td><td class="num">${t.wins}</td>
   <td class="num">${t.draws}</td><td class="num">${t.losses}</td>
   <td class="num">${t.gf}–${t.ga}</td></tr>`).join("")}
  </table>
  ${S.sport.results.length ? `<p class="muted">⚽ Derniers
   résultats : ${S.sport.results.slice(0, 4).map(r =>
    esc(r.home) + " " + r.hg + "–" + r.ag + " " + esc(r.away))
    .join(" · ")}</p>` : ""}
  ${club && S.sport.transfers.length ?
   `<h4 style="margin:14px 0 4px">✍️ Transferts proposés</h4>` +
   S.sport.transfers.map(t => `<div class="soc-row"><div>
    <b>${esc(t.name)}</b> — ${esc(t.poste)}, ${t.age} ans,
    note ${t.rating}/100<br>
    <small class="muted">Depuis ${esc(t.from)} · offre valable
    jusqu'au jour ${t.expiresDay}</small></div>
    <button onclick="socBuyPlayer('${t.id}')"
    ${g.cash < t.price ? "disabled" : ""}>Signer ·
    ${money(t.price)}</button></div>`).join("") : ""}`;
 return socDomainCard("sport", extra,
  club ? `<span class="soc-pill good">${club.badge}
   ${esc(club.name)} · ${club.points} pts</span>
   <span class="soc-pill">📣 ${socNum(club.fans)} supporters</span>` :
   `<span class="soc-pill">⚽ Championnat autonome en cours</span>`);
}
function socJournalCard() {
 const S = socEnsure();
 return `<div class="card soc-card" style="margin-top:15px">
  <h3>📖 Journal de la société</h3>
  ${S.journal.length ? S.journal.slice(0, 14).map(j =>
   `<p><small class="muted">Jour ${j.day}</small> ${esc(j.text)}</p>`
   ).join("") :
   `<p class="muted">La vie de la ville s'écrira ici, jour après
   jour.</p>`}
 </div>`;
}
function socView() {
 const S = socEnsure();
 socInjectCss();
 const net = S.lastRevenue - S.lastCost;
 return `
 <div class="hero">
  <span class="tag">🏙️ SOCIÉTÉ VIVANTE · ÉDUCATION · SANTÉ ·
   JUSTICE · ENVIRONNEMENT · TOURISME · CULTURE · SPORT</span>
  <h1 style="margin-top:10px">Ta ville vit, apprend, joue et rêve</h1>
  <p>Chaque jour, les citoyens étudient, se soignent, travaillent,
  visitent, regardent des films et supportent leur club. Les
  concurrents construisent aussi, les épidémies et les
  catastrophes peuvent frapper, et le gouvernement légifère.
  Tes décisions orientent tout, mais rien n'attend tes clics.</p>
  <div class="soc-meta">
   <span class="soc-pill good">🏙️ Score de société
    ${socScore()}/100</span>
   <span class="soc-pill">👥 ${socNum(socPop())} habitants</span>
   <span class="soc-pill">🧳 ${socNum(S.tourism.visitors)}
    visiteurs/jour</span>
   <span class="soc-pill ${S.justice.crime > 55 ? "bad" : ""}">
    🚨 Criminalité ${Math.round(S.justice.crime)}/100</span>
   <span class="soc-pill ${net >= 0 ? "good" : "bad"}">
    💰 Société : ${net >= 0 ? "+" : "−"}${money(Math.abs(net))}/jour
   </span>
  </div>
 </div>
 <details class="desat-fold" style="margin-top:15px" open>
  <summary>🎓 Éducation</summary>
  <div class="desat-fold-body">${socEducationCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>🏥 Santé publique</summary>
  <div class="desat-fold-body">${socHealthCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>⚖️ Justice et sécurité</summary>
  <div class="desat-fold-body">${socJusticeCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>🌿 Environnement</summary>
  <div class="desat-fold-body">${socEnvCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>🧳 Tourisme</summary>
  <div class="desat-fold-body">${socTourismCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>🎬 Culture et cinéma</summary>
  <div class="desat-fold-body">${socCultureCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>⚽ Sport</summary>
  <div class="desat-fold-body">${socSportCard()}</div>
 </details>
 <details class="desat-fold">
  <summary>📖 Journal de la société</summary>
  <div class="desat-fold-body">${socJournalCard()}</div>
 </details>`;
}
function socRivalsCard() {
 const S = socEnsure();
 const rivals = S.facilities.filter(f => f.owner === "rival");
 return `<div class="card soc-card" style="margin-top:15px">
  <h3>⚔️ Tes concurrents dans la société</h3>
  <p class="muted">Écoles privées, cliniques, hôtels, studios,
  sécurité et clubs : ils construisent, agrandissent et
  réagissent à tes investissements, jour après jour.</p>
  ${rivals.length ? rivals.slice(0, 8).map(f =>
   `<div class="soc-row"><div><b>${SOC_DOMAINS[f.domain].icon}
    ${esc(f.name)}</b> <span class="muted">(${esc(f.rivalName)})</span>
    <br><small class="muted">${SOC_DOMAINS[f.domain].name} ·
    ${esc(f.quartier)} · niveau ${f.level} · qualité
    ${Math.round(f.quality)}/100</small></div></div>`).join("") :
   `<p class="muted">Aucun concurrent de société pour l'instant…
   ça ne durera pas.</p>`}
  <div class="soc-actions">
   <button class="secondary" onclick="go('societe')">
   🏙️ Toute la société</button></div>
 </div>`;
}

/* ---------- Assistants guidés, une étape à la fois ---------- */
function socWizard(kind) {
 if (!g) return;
 socEnsure();
 if (kind === "socClub" && socEnsure().sport.club) {
  return notify("Ton club existe déjà : " +
   socEnsure().sport.club.name + ".", true);
 }
 reaWizardStart(kind);
}
const socPrevWizardStart = reaWizardStart;
const socPrevWizardSteps = reaWizardSteps;
const socPrevWizardFinish = reaWizardFinish;
const socPrevWizardRender = reaWizardRender;

reaWizardStart = function (kind) {
 if (kind === "socFilm") {
  socWizardFilmTitles = [];
  let guard = 0;
  while (socWizardFilmTitles.length < 3 && guard++ < 30) {
   const title = socGenFilmTitle(socNextRng());
   if (!socWizardFilmTitles.includes(title)) {
    socWizardFilmTitles.push(title);
   }
  }
 }
 socPrevWizardStart(kind);
};
reaWizardSteps = function (kind) {
 if (kind === "socFilm") {
  const S = socEnsure();
  const studios = socMyFacilities("culture")
   .filter(f => f.kind === "studio");
  return [
   { key: "title",
    title: "Quel titre pour ton film ? (titres générés pour toi)",
    type: "choice",
    choices: socWizardFilmTitles.map(t => [t, "🎬 « " + t + " »"]) },
   { key: "genre", title: "Quel genre de film ?",
    type: "choice",
    choices: SOC_GENRES.map(([id, icon, label]) => [id,
     icon + " " + label + (id === S.culture.genreTrend ?
      " — 🔥 genre à la mode en ce moment" : "")]) },
   { key: "budget", title: "Quel budget de production ?",
    type: "choice", choices: [
     ["40000", "🌱 Petit film : 40 000 F — jeunes talents, " +
      "tournage rapide, risque limité"],
     ["180000", "🎥 Film moyen : 180 000 F — casting local " +
      "connu, belles images"],
     ["700000", "🌟 Grand film : 700 000 F — stars, décors, " +
      "promotion nationale"],
     ["2500000", "🚀 Blockbuster : 2 500 000 F — vedettes, " +
      "effets, sortie événement"]] },
   { key: "casting", title: "Quel casting ?",
    type: "choice", choices: [
     ["jeunes", "🌱 Jeunes talents du quartier : authentiques, " +
      "peu connus"],
     ["stars", "⭐ Stars locales : le public les adore déjà"],
     ["vedettes", "👑 Vedettes nationales : qualité et buzz " +
      "au maximum"]] },
   { key: "recap", title: "Récapitulatif", type: "recap",
    recap: d => {
     const budget = Number(d.budget) || 0;
     return "🎬 <b>« " + esc(d.title) + " »</b><br>" +
      socGenreLabel(d.genre) + " · casting " + esc(d.casting) +
      "<br>" + (studios.length ?
       "Studio : <b>" + esc(studios[0].name) + "</b>" :
       "Tournage indépendant (un studio améliorerait la " +
       "qualité)") +
      "<br>💰 Budget : <b>" + money(budget) + "</b>" +
      "<br>Trésorerie après : " + money(g.cash - budget) +
      "<br>Le casting exact sera révélé au lancement du " +
      "tournage, et le box-office reste incertain : qualité, " +
      "genre à la mode et buzz décideront.";
    } }
  ];
 }
 if (kind === "socClub") {
  return [
   { key: "name", title: "Comment s'appelle ton club de foot ?",
    type: "text", placeholder: "Ex : FC Samuel, Étoile de Nova…",
    validate: v => v.trim().length >= 2 ? null :
     "Donne un nom d'au moins 2 lettres." },
   { key: "colors", title: "Quelles couleurs pour ton club ?",
    type: "choice",
    choices: SOC_CLUB_COLORS.map(([colors, badge]) =>
     [colors, badge + " " + colors]) },
   { key: "stadium", title: "Quel stade pour commencer ?",
    type: "choice",
    choices: SOC_STADIUMS.map(([id, label, cost]) => [id,
     label + (cost ? " — " + money(cost) : " — inclus")]) },
   { key: "recap", title: "Récapitulatif", type: "recap",
    recap: d => {
     const stadium = SOC_STADIUMS.find(s => s[0] === d.stadium) ||
      SOC_STADIUMS[0];
     const total = SOC_CLUB_COST + stadium[2];
     const badge = (SOC_CLUB_COLORS.find(
      c => c[0] === d.colors) || ["", "⚽"])[1];
     return badge + " <b>" + esc(d.name) + "</b> (" +
      esc(d.colors) + ")<br>" + esc(stadium[1]) +
      "<br>💰 Création + stade : <b>" + money(total) + "</b>" +
      "<br>Trésorerie après : " + money(g.cash - total) +
      "<br>Le championnat compte déjà " +
      socEnsure().sport.league.length +
      " clubs concurrents : premier match dès la prochaine " +
      "journée, transferts et supporters à gérer ensuite.";
    } }
  ];
 }
 return socPrevWizardSteps(kind);
};
reaWizardFinish = function () {
 if (!reaWizard) return;
 const kind = reaWizard.kind;
 const d = reaWizard.data;
 if (kind === "socFilm") {
  const result = socStartFilm(d);
  if (result.error) return reaWizardError(result.error);
  reaWizardClose();
  save(); render();
  notify("🎬 Tournage lancé : « " + result.film.title + " » !");
  return;
 }
 if (kind === "socClub") {
  const result = socCreateClub(d);
  if (result.error) return reaWizardError(result.error);
  reaWizardClose();
  save(); render();
  notify("⚽ Ton club est né : " + result.club.name + " !");
  return;
 }
 socPrevWizardFinish();
};
reaWizardRender = function () {
 socPrevWizardRender();
 if (!reaWizard) return;
 const labels = { socFilm: "🎬 Lancer le tournage",
  socClub: "⚽ Créer mon club" };
 if (!labels[reaWizard.kind]) return;
 const steps = reaWizardVisibleSteps();
 if (reaWizard.step < steps.length - 1) return;
 const btns = document.querySelectorAll(".rea-wiz-nav button");
 const last = btns[btns.length - 1];
 if (last) last.textContent = labels[reaWizard.kind];
};

/* ---------- Validation sauvegarde (attaques rejetées) ---------- */
function socHasDangerousKey(obj, depth) {
 if (!obj || typeof obj !== "object" || depth > 9) return false;
 for (const k of Object.keys(obj)) {
  if (k === "__proto__" || k === "constructor" ||
      k === "prototype") return true;
  if (socHasDangerousKey(obj[k], depth + 1)) return true;
 }
 return false;
}
function socValid(S) {
 if (S === undefined || S === null) return true;
 const num = x => typeof x === "number" && Number.isFinite(x) &&
  Math.abs(x) < 1e15;
 const str = x => typeof x === "string" && x.length <= 500;
 if (!S || typeof S !== "object" || Array.isArray(S)) return false;
 if (socHasDangerousKey(S, 0)) return false;
 if (!num(S.seed) || !num(S.counter)) return false;
 if (!Array.isArray(S.seen) || S.seen.length > 2000 ||
     !S.seen.every(x => typeof x === "string" && x.length <= 160)) {
  return false;
 }
 if (!Array.isArray(S.journal) || S.journal.length > 300 ||
     !S.journal.every(x => x && num(x.day) && str(x.text))) {
  return false;
 }
 const validFacility = f => f && str(f.id) && str(f.name) &&
  Object.prototype.hasOwnProperty.call(SOC_DOMAINS, f.domain) &&
  Object.prototype.hasOwnProperty.call(
   SOC_DOMAINS[f.domain].kinds, f.kind) &&
  ["samuel", "rival"].includes(f.owner) &&
  num(f.cost) && f.cost >= 0 && f.cost < 1e12 &&
  num(f.capacity) && f.capacity > 0 && f.capacity <= 100000 &&
  num(f.quality) && f.quality >= 0 && f.quality <= 100 &&
  num(f.condition) && f.condition >= 0 && f.condition <= 100 &&
  num(f.level) && f.level >= 1 && f.level <= 5 &&
  num(f.staff) && f.staff >= 0 && f.staff <= 10000;
 if (!Array.isArray(S.facilities) ||
     S.facilities.length > 160 ||
     !S.facilities.every(validFacility)) return false;
 if (!S.offers || typeof S.offers !== "object" ||
     Array.isArray(S.offers)) return false;
 for (const domain of Object.keys(S.offers)) {
  if (!Object.prototype.hasOwnProperty.call(SOC_DOMAINS, domain)) {
   return false;
  }
  if (!Array.isArray(S.offers[domain]) ||
      S.offers[domain].length > 12 ||
      !S.offers[domain].every(validFacility)) return false;
 }
 const section = name => S[name] && typeof S[name] === "object" &&
  !Array.isArray(S[name]);
 for (const name of ["edu", "health", "justice", "env",
      "tourism", "culture", "sport"]) {
  if (!section(name)) return false;
 }
 if (!num(S.edu.skill) || S.edu.skill < 0 || S.edu.skill > 100 ||
     !num(S.edu.scholarship) ||
     ![0, 1, 2, 3].includes(S.edu.scholarship) ||
     !S.edu.graduates || typeof S.edu.graduates !== "object" ||
     !Object.values(S.edu.graduates).every(v => num(v) && v >= 0) ||
     !Array.isArray(S.edu.programs) ||
     S.edu.programs.length > 12 ||
     !S.edu.programs.every(p => p && str(p.id) && str(p.title) &&
      num(p.cost) && p.cost >= 0)) return false;
 if (!num(S.health.life) || S.health.life < 30 ||
     S.health.life > 110 || !num(S.health.vacc) ||
     S.health.vacc < 0 || S.health.vacc > 100 ||
     !num(S.health.sick) || S.health.sick < 0) return false;
 if (S.health.epidemic !== null &&
     S.health.epidemic !== undefined) {
  const ep = S.health.epidemic;
  if (!ep || !str(ep.name) || !num(ep.severity) ||
      ep.severity < 0 || ep.severity > 100 ||
      !num(ep.daysLeft)) return false;
 }
 if (![S.justice.crime, S.justice.corruption,
      S.justice.stability].every(v => num(v) && v >= 0 && v <= 100) ||
     ![0, 1, 2, 3].includes(S.justice.police) ||
     !Array.isArray(S.justice.cases) ||
     S.justice.cases.length > 20 ||
     !S.justice.cases.every(c => c && str(c.id) &&
      str(c.accused) && str(c.charge) && num(c.severity) &&
      num(c.expiresDay))) return false;
 if (![S.env.pollution, S.env.forest, S.env.clean].every(
      v => num(v) && v >= 0 && v <= 100) ||
     !num(S.env.trees) || S.env.trees < 0) return false;
 if (S.env.disaster !== null && S.env.disaster !== undefined) {
  const d = S.env.disaster;
  if (!d || !str(d.name) || !num(d.severity) ||
      !num(d.daysLeft)) return false;
 }
 if (!num(S.tourism.visitors) || S.tourism.visitors < 0 ||
     !num(S.tourism.total) || S.tourism.total < 0 ||
     !Array.isArray(S.tourism.festivals) ||
     S.tourism.festivals.length > 20 ||
     !S.tourism.festivals.every(f => f && str(f.name) &&
      num(f.daysLeft) && num(f.power)) ||
     !Array.isArray(S.tourism.festivalOffers) ||
     S.tourism.festivalOffers.length > 12 ||
     !S.tourism.festivalOffers.every(f => f && str(f.id) &&
      str(f.name) && num(f.cost) && f.cost >= 0)) return false;
 if (!num(S.culture.prestige) || S.culture.prestige < 0 ||
     S.culture.prestige > 100 ||
     !Array.isArray(S.culture.films) ||
     S.culture.films.length > 80 ||
     !S.culture.films.every(f => f && str(f.id) && str(f.title) &&
      str(f.genre) && num(f.budget) && f.budget >= 0 &&
      ["production", "sorti", "termine"].includes(f.status) &&
      ["samuel", "rival"].includes(f.owner) &&
      num(f.revenue) && num(f.quality) &&
      Array.isArray(f.cast) && f.cast.length <= 12 &&
      f.cast.every(c => c && str(c.name) && num(c.fame))) ||
     !Array.isArray(S.culture.artists) ||
     S.culture.artists.length > 60 ||
     !S.culture.artists.every(a => a && str(a.name) &&
      num(a.fame))) return false;
 const validClub = c => c && str(c.name) && str(c.colors) &&
  ["samuel", "rival"].includes(c.owner) &&
  num(c.strength) && c.strength >= 0 && c.strength <= 100 &&
  num(c.fans) && c.fans >= 0 && c.fans < 1e9 &&
  [c.points, c.wins, c.draws, c.losses, c.gf, c.ga]
   .every(v => num(v) && v >= 0 && v < 10000);
 if (!Array.isArray(S.sport.league) ||
     S.sport.league.length > 24 ||
     !S.sport.league.every(validClub)) return false;
 if (S.sport.club !== null && S.sport.club !== undefined &&
     !validClub(S.sport.club)) return false;
 if (!Array.isArray(S.sport.results) ||
     S.sport.results.length > 80 ||
     !S.sport.results.every(r => r && str(r.home) &&
      str(r.away) && num(r.hg) && num(r.ag)) ||
     !Array.isArray(S.sport.transfers) ||
     S.sport.transfers.length > 20 ||
     !S.sport.transfers.every(t => t && str(t.id) &&
      str(t.name) && num(t.price) && t.price >= 0 &&
      num(t.rating))) return false;
 if (!S.stats || typeof S.stats !== "object" ||
     !Object.values(S.stats).every(num)) return false;
 return true;
}

/* ---------- Intégration au moteur ---------- */
const socPrevRender = render;
const socPrevSave = save;
const socPrevValidSave = validSave;
const socPrevNewGame = newGame;
const socPrevSettings = settingsView;
const socPrevTechSimulateDay = techSimulateDay;
const socPrevPopRefresh = popRefreshIndicators;
const socPrevCalculateDemand = calculateDemand;
const socPrevCityStats = cityStats;

techSimulateDay = function () {
 socPrevTechSimulateDay();
 try { socDaily(); } catch (e) { /* jamais bloquer le jeu */ }
};
/* Attractivité : éducation, santé, sécurité, air pur, culture
   et sport attirent (ou repoussent) les habitants. */
popRefreshIndicators = function () {
 const P = socPrevPopRefresh();
 try {
  if (P && g && g.societe) {
   P.attractiveness = Math.round(clamp(
    P.attractiveness + socAttractBonus()));
  }
 } catch (e) {}
 return P;
};
/* Productivité : des employés formés et en bonne santé
   vendent mieux ; une épidémie ou l'insécurité freinent. */
calculateDemand = function (p) {
 const base = socPrevCalculateDemand(p);
 if (!g || !g.societe) return base;
 return base * socProductivityFactor();
};
/* Emplois de société dans la ville : écoles, cliniques, hôtels,
   studios et clubs emploient de vrais habitants. */
cityStats = function () {
 const s = socPrevCityStats();
 try {
  if (g && g.societe) {
   const jobs = g.societe.facilities
    .filter(f => f.owner === "samuel")
    .reduce((sum, f) => sum + f.staff, 0);
   s.jobs += jobs;
   if (g.societe.facilities.some(f => f.owner === "samuel" &&
       f.domain === "education")) s.school += 1;
   if (g.societe.facilities.some(f => f.owner === "samuel" &&
       f.domain === "sante")) s.hospital += 1;
  }
 } catch (e) {}
 return s;
};
settingsView = function () {
 const S = socEnsure();
 return socPrevSettings() + `
 <div class="card soc-card" style="margin-top:15px">
  <h3>🏙️ Société vivante (Pack C)</h3>
  <p>Éducation, santé, justice, environnement, tourisme,
  culture et sport vivent chaque jour avec le Moteur du Monde.
  Score de société : ${socScore()}/100 · ${socNum(S.tourism.visitors)}
  visiteurs/jour · criminalité ${Math.round(S.justice.crime)}/100.</p>
  <button onclick="go('societe')">Ouvrir la société</button>
 </div>`;
};
save = function () {
 if (g) socEnsure();
 return socPrevSave();
};
validSave = function (data) {
 try {
  if (!socPrevValidSave(data)) return false;
  return socValid(data ? data.societe : undefined);
 } catch (e) {
  return false;
 }
};
newGame = function () {
 socPrevNewGame();
 if (g) {
  socEnsure();
  socJournal("🎓🏥 Premier centre de cours et première clinique " +
   "abordables dans l'onglet Société, quand tu seras prêt.");
  socJournal("⚽🎬 Le championnat de foot tourne déjà avec des " +
   "clubs concurrents : crée ton club et tourne ton premier " +
   "film dès 40 000 F, dans Société.");
  socJournal("🧳🌿 Les premiers visiteurs découvrent déjà " +
   g.city.name + " : auberge, parc et festival peuvent les " +
   "faire rester plus longtemps.");
  save();
  render();
 }
};

(function socInsertPage() {
 const idx = pages.findIndex(p => p[0] === "city");
 const at = idx >= 0 ? idx + 1 : pages.length;
 if (!pages.some(p => p[0] === "societe")) {
  pages.splice(at, 0, ["societe", "🏙️ Société"]);
 }
 if (typeof POP_CATEGORIES !== "undefined") {
  const ville = POP_CATEGORIES.find(c => c[0] === "ville");
  if (ville && !ville[3].includes("societe")) {
   const cIdx = ville[3].indexOf("city");
   ville[3].splice(cIdx >= 0 ? cIdx + 1 : ville[3].length,
    0, "societe");
  }
 }
})();

function socContextualHtml() {
 const fold = (title, html) =>
  `<details class="desat-fold" style="margin-top:15px">
   <summary>${title}</summary>
   <div class="desat-fold-body">${html}</div></details>`;
 if (page === "city") {
  return fold("🎓🏥 Éducation et santé de ta ville",
    socEducationCard() + socHealthCard()) +
   fold("🌿🧳 Environnement et tourisme",
    socEnvCard() + socTourismCard());
 }
 if (page === "nation") {
  const founded = !!(g.nation && g.nation.founded);
  return fold("⚖️ Justice, sécurité et stabilité" +
    (founded ? "" : " (les lois nationales viendront avec ta nation)"),
    socJusticeCard());
 }
 if (page === "life") {
  return fold("🎬⚽ Culture, cinéma et sport de ta ville",
    socCultureCard() + socSportCard());
 }
 if (page === "rivals") {
  return fold("⚔️ Concurrents de société", socRivalsCard());
 }
 if (page === "news") {
  return fold("📖 Journal de la société", socJournalCard());
 }
 if (page === "finance") {
  const S = socEnsure();
  const net = S.lastRevenue - S.lastCost;
  return fold("🏙️ Revenus et coûts de la société",
   `<div class="card soc-card" style="margin-top:15px">
    <h3>🏙️ La société dans tes finances</h3>
    <p>Recettes du jour (écoles, cliniques, hôtels, films,
    billetterie, taxes de séjour) : <b>${money(S.lastRevenue)}</b><br>
    Coûts du jour (personnel, police, bourses, lois) :
    <b>${money(S.lastCost)}</b><br>
    Solde : <b class="${net >= 0 ? "green" : "red"}">
    ${net >= 0 ? "+" : "−"}${money(Math.abs(net))}/jour</b></p>
    <div class="soc-actions">
     <button class="secondary" onclick="go('societe')">
     🏙️ Détail par domaine</button></div>
   </div>`);
 }
 if (page === "world" || page === "markets") {
  return fold("🧳 Tourisme et visiteurs étrangers",
    socTourismCard());
 }
 return "";
}
render = function () {
 if (!g) { socPrevRender(); socLastPage = page; return; }
 socEnsure();
 socInjectCss();
 const samePage = socLastPage === page;
 let scrollY = 0, trayLeft = null;
 try { scrollY = window.scrollY || 0; } catch (e) {}
 try {
  const tray = document.querySelector(".ui-tray");
  if (tray) trayLeft = tray.scrollLeft;
 } catch (e) {}
 if (page === "societe") {
  page = "home";
  try { socPrevRender(); } finally { page = "societe"; }
  const content = document.querySelector(".content");
  if (content) {
   content.innerHTML =
    (saveWarning ?
     `<div class="notice">Sauvegarde locale indisponible.</div>` :
     "") + socView();
   const safe = document.createElement("div");
   safe.className = "ui-bottom-safe";
   safe.setAttribute("aria-hidden", "true");
   content.appendChild(safe);
  }
  const buttons = document.querySelectorAll("nav button");
  buttons.forEach((button, i) => {
   button.classList.toggle("active",
    pages[i] && pages[i][0] === "societe");
  });
  if (typeof popSelectCategory === "function") {
   try { popSelectCategory("ville"); } catch (e) {}
  }
 } else {
  socPrevRender();
  try {
   const content = document.querySelector(".content");
   if (content && !content.querySelector(".soc-wrap")) {
    const html = socContextualHtml();
    if (html) {
     const wrap = document.createElement("div");
     wrap.className = "soc-wrap";
     wrap.innerHTML = html;
     const safe = content.querySelector(".ui-bottom-safe");
     if (safe) content.insertBefore(wrap, safe);
     else content.appendChild(wrap);
    }
   }
  } catch (e) { /* jamais bloquer le jeu */ }
 }
 /* Pastille discrète dans la bannière : score de société. */
 try {
  const hud = document.querySelector("header .pop-hud");
  if (hud && !hud.querySelector(".soc-pill-hud")) {
   const pill = document.createElement("span");
   pill.className = "pop-pill soc-pill-hud";
   pill.title = "Score de société de ta ville";
   pill.textContent = "🏙️ " + socScore() + "/100";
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
 socLastPage = page;
};

/* Gestionnaires appelés depuis le HTML. */
window.socBuildAction = socBuildAction;
window.socRefreshOffersAction = socRefreshOffersAction;
window.socUpgrade = socUpgrade;
window.socMaintain = socMaintain;
window.socLaunchProgram = socLaunchProgram;
window.socCycleScholarship = socCycleScholarship;
window.socVaccinate = socVaccinate;
window.socCyclePolice = socCyclePolice;
window.socTrial = socTrial;
window.socCleanup = socCleanup;
window.socPlantTrees = socPlantTrees;
window.socLaunchFestival = socLaunchFestival;
window.socHireArtist = socHireArtist;
window.socWizard = socWizard;
window.socBuyPlayer = socBuyPlayer;
window.socCycleTicket = socCycleTicket;
window.socTrainClub = socTrainClub;
