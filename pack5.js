"use strict";

/*
 DOMINIA PACK APPROFONDI 5/5 (dernier) — 2026-12-25, demande
 de Samuel.
 ESPACE 71,72,73,74,75,76,79,80 + CULTURE
 91,92,93,96,97,98,99,100.
 71 astronautes nommés, entraînement, risques, héros
 nationaux · 72 station spatiale, expériences, brevets ·
 73 mines d'astéroïdes, métaux rares qui changent
 l'économie · 74 colonie lunaire qui grandit et demande son
 indépendance · 75 mission Mars habitée, voyage de plusieurs
 années de jeu · 76 satellites espions et météo
 ultra-précise · 79 défense planétaire contre les
 astéroïdes · 80 entreprises spatiales concurrentes qui
 peuvent devancer Samuel.
 91 cinéma, sagas, stars, festivals, prix · 92 musique,
 artistes signés, tubes générés, tournées · 93 sport,
 ligues, transferts, supporters, paris · 96 studio de jeux
 vidéo, communauté de joueurs · 97 influenceurs du pays
 sponsorisés par les marques de Samuel · 98 université qui
 forme des génies et attire le monde · 99 musées et
 patrimoine qui attirent les touristes · 100 histoire
 personnelle de Samuel écrite par les historiens du jeu.
 Tout vit chaque jour via le Moteur du Monde
 (techSimulateDay), rien n'est écrit d'avance : astronautes,
 expériences, astéroïdes, colons, équipages, entreprises
 rivales, films, tubes, matchs, transferts, jeux,
 influenceurs, génies, expositions et chapitres de la
 chronique sont générés selon le contexte (agence, station,
 programmes de puissance.js, produits, quartiers, presse,
 buzz, trésorerie, nation) sans doublons (registre « seen »).
 Les systèmes interagissent : métaux rares -> prix et
 demande ; météo ultra-précise -> récoltes et alertes ;
 satellites espions -> services secrets (pack 4) ; colonie
 lunaire -> politique et indépendance ; Mars -> prestige et
 chronique ; cinéma/musique/sport/jeux/influenceurs ->
 bonheur, réputation, ventes des marques de Samuel ;
 université -> recherche et brevets ; musées -> tourisme ;
 tout ce que Samuel accomplit -> chronique des historiens.
 Le socle spatial existant est respecté : agence, fusées et
 station de life.js, base lunaire / Mars / astéroïdes de
 puissance.js servent de conditions réelles, jamais doublés.
 Décisions journalisées au centre (pack 1) via l'IA
 secrétaire (stabilisation) : le mineur part en résumé,
 seules les vraies décisions remontent, en petit nombre.
 Propositions (candidats astronautes, artistes,
 influenceurs, sponsors, contrats de lancement) stables
 10 jours. Assistants guidés une étape à la fois. Affichage
 contextuel : 2 écrans (Espace approfondi dans Vie, Culture
 et loisirs dans Ville) + cartes repliées là où chaque
 système sert (agence spatiale, nation, ville, produits).
 Verrous discrets avec condition écrite. Paris sportifs :
 petites mises seulement, jamais un chemin vers la fortune.
 État additif g.pack5, migration douce, noms préfixés
 « p5 » / « P5 », extensions protégées try/catch.
*/

const P5_OFFER_CYCLE_DAYS = 10;
const P5_FIRST = ["Kossi", "Ama", "Yao", "Akou", "Komlan", "Esi",
 "Mensah", "Afi", "Koffi", "Adjoua", "Sena", "Mawuli",
 "Akossiwa", "Tété", "Abla", "Koku", "Dede", "Fofo", "Selom",
 "Eyram", "Kafui", "Nana", "Abalo", "Siméon", "Ruth", "Grâce",
 "Espoir", "Bénédicte", "Aristide", "Florence", "Dieudonné",
 "Patience", "Sika", "Gisèle", "Adjo", "Élise", "Rodrigue",
 "Chantal", "Fabrice", "Larissa", "Ornella", "Prisca", "Jules",
 "Modeste", "Clarisse", "Honoré", "Victoire", "Séraphin",
 "Aïcha", "Fatou", "Mariam", "Ibrahim", "Kwame", "Efua",
 "Chidi", "Ngozi", "Zainab", "Tunde", "Aminata", "Sékou"];
const P5_LAST = ["Agbo", "Mensah", "Kpodar", "Agbeko", "Tete",
 "Amouzou", "Dossou", "Houngbo", "Adekambi", "Soglo", "Kouadio",
 "Traoré", "Diallo", "Ndiaye", "Osei", "Boateng", "Adeyemi",
 "Okafor", "Mbeki", "Hounkpati", "Gbaguidi", "Azanledji",
 "Kponton", "Lawson", "Wilson", "Bruce", "Olympio", "Agbodjan",
 "Tossou", "Ahouandjinou", "Boukari", "Adjovi", "Kponou",
 "Degboe", "Sossou", "Tchalla", "Kodjo", "Elikem", "Zinsou",
 "Folly", "Amegan", "Dabla", "Kpadenou", "Sewonou"];
const P5_SPECIALTIES = ["pilote", "médecin de bord",
 "ingénieur systèmes", "scientifique", "géologue",
 "spécialiste robotique", "commandant de mission"];
const P5_EXPERIMENTS = ["croissance de plantes en apesanteur",
 "nouvel alliage fondu en orbite", "médicament cristallisé",
 "batterie au graphène", "recyclage d'eau à 99 %",
 "fibres optiques ultra-pures", "vaccin en microgravité",
 "impression 3D d'organes simples", "capteur climatique fin",
 "protéines cultivées en orbite"];
const P5_METALS = [["platine", 42000], ["iridium", 61000],
 ["terres rares", 28000], ["nickel", 9000], ["or", 55000],
 ["glace d'eau", 4000], ["cobalt", 16000], ["titane", 12000]];
const P5_ASTEROID_A = ["Kora", "Sika", "Vela", "Ondo", "Mira",
 "Kavi", "Sole", "Nia", "Dolo", "Eben", "Faro", "Gama", "Hilo",
 "Ivo", "Jara", "Lumo", "Astra", "Zena", "Nova", "Yara"];
const P5_SHIP_A = ["Espoir", "Lagune", "Baobab", "Aurore",
 "Horizon", "Vaillant", "Sika", "Kora", "Équateur", "Avenir"];
const P5_COMPANY_A = ["Kora", "Sika", "Vela", "Ondo", "Mira",
 "Astra", "Nova", "Zena", "Lumo", "Faro", "Atlas", "Sahel"];
const P5_COMPANY_B = ["Space", "Orbital", "Astro", "Cosmos",
 "Lunaire", "Orbit", "Stellaire"];
const P5_MILESTONES = ["premier satellite commercial",
 "fusée réutilisable", "équipage en orbite",
 "module de station privé", "sonde lunaire",
 "atterrisseur lunaire", "mine d'astéroïde robotisée",
 "sonde martienne", "tourisme orbital"];
const P5_GENRES_FILM = ["drame familial", "comédie de quartier",
 "thriller politique", "épopée historique", "romance",
 "film d'action", "conte fantastique", "polar portuaire",
 "science-fiction africaine", "biographie"];
const P5_FILM_A = ["La Lagune", "Le Baobab", "Les Manguiers",
 "La Dernière", "Le Secret", "Les Enfants", "La Reine",
 "Le Marché", "La Nuit", "Les Héritiers", "Le Vent",
 "La Maison", "Les Tambours", "Le Fleuve", "La Promesse"];
const P5_FILM_B = ["de Sika", "des Collines", "du Golfe",
 "de minuit", "des ancêtres", "de Lomé", "des saisons",
 "oubliée", "de feu", "des pêcheurs", "du retour",
 "des étoiles", "de la pluie", "des marchandes"];
const P5_MUSIC_STYLES = ["afrobeats", "coupé-décalé", "highlife",
 "rap conscient", "gospel moderne", "jazz lagunaire",
 "rumba nouvelle", "électro sahélienne", "soul acoustique"];
const P5_SONG_A = ["Danse", "Lumière", "Cœur", "Nuit", "Soleil",
 "Rêve", "Route", "Vague", "Fête", "Amour", "Étoile", "Vent"];
const P5_SONG_B = ["de la lagune", "sur les collines",
 "de minuit", "des quartiers", "du marché", "en or",
 "sans fin", "de ma mère", "des pêcheurs", "du retour"];
const P5_CLUB_A = ["Étoiles", "Lions", "Aigles", "Requins",
 "Baobabs", "Flambeaux", "Guépards", "Hippopotames",
 "Antilopes", "Faucons"];
const P5_CLUB_B = ["de la Lagune", "du Golfe", "des Collines",
 "du Littoral", "de Baguida", "d'Agoè", "du Port",
 "de Tokoin", "d'Adidogomé", "du Centre"];
const P5_GAME_GENRES = ["aventure narrative", "stratégie",
 "course arcade", "jeu de gestion", "action coopérative",
 "puzzle musical", "football de rue", "exploration spatiale",
 "simulation de ville", "rpg fantastique"];
const P5_GAME_A = ["Royaume", "Légende", "Empire", "Aventure",
 "Chroniques", "Gardiens", "Course", "Mystère", "Cité",
 "Héros"];
const P5_GAME_B = ["de la Lagune", "des Étoiles", "du Baobab",
 "perdue", "des Collines", "de Sika", "en feu", "des ancêtres",
 "du Golfe", "oubliée"];
const P5_NICHES = ["humour", "cuisine", "mode", "football",
 "musique", "beauté", "tech", "voyage", "famille", "danse"];
const P5_FIELDS = ["physique", "médecine", "mathématiques",
 "intelligence artificielle", "agronomie", "énergie solaire",
 "linguistique", "robotique", "climatologie", "chimie verte"];
const P5_EXHIBITIONS = ["masques et rituels anciens",
 "photographies des quartiers", "or des royaumes",
 "instruments de musique traditionnels",
 "textiles et tissages", "pêcheurs du golfe",
 "architecture coloniale et moderne",
 "sculptures contemporaines", "manuscrits anciens",
 "faune des lagunes"];
const P5_HERITAGE = ["forteresse du littoral",
 "maison des ancêtres", "phare historique",
 "marché centenaire", "palais royal",
 "gare coloniale", "temple des lagunes",
 "quartier des artisans"];

let p5Wizard = null;
let p5OpenFolds = Object.create(null);
let p5CssDone = false;
let p5Ensuring = false;
let p5LastProposalDay = -99;

/* ---------- Utilitaires ---------- */

function p5Day() { return (g && g.day) || ((g.week - 1) * 7 + 1); }
function p5Num(n, fallback) {
 return Number.isFinite(n) ? n : (fallback || 0);
}
function p5Pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function p5Chance(p) { return Math.random() < p; }
function p5Between(min, max) { return min + Math.random() * (max - min); }
function p5Hash(text) {
 let h = 2166136261;
 const s = String(text);
 for (let i = 0; i < s.length; i++) {
  h ^= s.charCodeAt(i);
  h = Math.imul(h, 16777619);
 }
 return (h >>> 0).toString(36);
}
function p5Offline() { return !!globalThis.__dominiaOffline; }
function p5NationFounded() { return !!(g && g.nation && g.nation.founded); }
function p5NationName() {
 return p5NationFounded() ? (g.nation.name || "ta nation")
  : "le pays hôte";
}
function p5Spend(amount) {
 amount = Math.round(p5Num(amount));
 if (amount <= 0) return true;
 if (g.cash < amount) return false;
 g.cash -= amount;
 return true;
}
function p5PayState(amount) {
 amount = Math.round(p5Num(amount));
 if (amount <= 0) return true;
 if (p5NationFounded() && g.nation.cash >= amount) {
  g.nation.cash -= amount;
  return true;
 }
 if (g.cash >= amount) { g.cash -= amount; return true; }
 return false;
}
function p5Lock(text) { return `<p class="muted">🔒 ${text}</p>`; }
function p5Space() {
 return (g.life && g.life.space) ? g.life.space
  : { agency: false, rockets: 0, telecom: 0, weather: 0,
      station: false, prestige: 0, missions: 0, successes: 0 };
}
function p5Agency() { return !!p5Space().agency; }
function p5Station() { return !!p5Space().station; }
function p5ProgramDone(kind) {
 try {
  return typeof puisProgramDone === "function" &&
   puisProgramDone(kind);
 } catch (e) { return false; }
}
function p5ResearchLevel() {
 return (g.world && g.world.research)
  ? p5Num(g.world.research.level, 1) : 1;
}
function p5Buzz() {
 return (g.pack3 && g.pack3.social)
  ? p5Num(g.pack3.social.buzz, 20) : 20;
}
function p5PressPressure() {
 return (g.pack3 && g.pack3.press)
  ? p5Num(g.pack3.press.pressure, 20) : 20;
}
function p5QuartierMood() {
 if (!g.pack3 || !Array.isArray(g.pack3.quartiers) ||
     !g.pack3.quartiers.length) return 58;
 return g.pack3.quartiers.reduce((s, q) => s + p5Num(q.mood, 58), 0) /
  g.pack3.quartiers.length;
}
function p5Products() {
 return Array.isArray(g.products) ? g.products : [];
}

/* Journalisation au centre (pack 1) via l'IA secrétaire : le
   mineur part en résumé, l'important et les décisions
   remontent. Le journal du jeu est alimenté directement (sans
   repasser par log()) pour ne jamais créer de double entrée. */
function p5Notify(domain, text, opts) {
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
function p5PendingKind(kind, ref) {
 if (!g.pack1 || !Array.isArray(g.pack1.notifs)) return false;
 return g.pack1.notifs.some(n => n.action &&
  n.action.status === "pending" && n.action.kind === kind &&
  String((n.action.payload || {}).ref || "") === String(ref || ""));
}
function p5PendingCount() {
 if (!g.pack1 || !Array.isArray(g.pack1.notifs)) return 0;
 return g.pack1.notifs.filter(n => n.action &&
  n.action.status === "pending" &&
  String(n.action.kind || "").startsWith("p5-")).length;
}
/* Décision à valider par Samuel au centre. Anti-flood : au
   plus 2 décisions pack 5 en attente, espacées, et rien de
   non urgent pendant l'absence. */
function p5Propose(domain, text, kind, label, payload, opts) {
 opts = opts || {};
 if (p5PendingKind(kind, payload && payload.ref)) return null;
 if (p5Offline() && !opts.urgent) return null;
 if (!opts.urgent) {
  if (p5PendingCount() >= 2) return null;
  if (p5Day() - p5LastProposalDay < 2) return null;
 }
 p5LastProposalDay = p5Day();
 p5Notify(domain, text, Object.assign({}, opts, {
  action: { kind, label, payload: payload || {} } }));
 return true;
}

/* ---------- Génération sans doublons ---------- */

function p5RegisterSeen(sig) {
 const P = p5Ensure();
 if (!P.seen.includes(sig)) P.seen.push(sig);
 if (P.seen.length > 5000) P.seen = P.seen.slice(-5000);
}
function p5Unique(make, kind) {
 const P = p5Ensure();
 for (let i = 0; i < 50; i++) {
  const value = make();
  const sig = p5Hash(kind + "|" + String(value).toLowerCase());
  if (!P.seen.includes(sig)) { p5RegisterSeen(sig); return value; }
 }
 const value = make() + " " + random(100, 999);
 p5RegisterSeen(p5Hash(kind + "|" + value.toLowerCase()));
 return value;
}
function p5PersonName() {
 return p5Unique(() => p5Pick(P5_FIRST) + " " + p5Pick(P5_LAST),
  "personne5");
}
function p5StageName() {
 return p5Unique(() => p5Pick(P5_FIRST) +
  (p5Chance(0.5) ? " " + p5Pick(["Star", "Lumière", "Royale",
   "du Golfe", "Belle", "Choco", "Perle", "Soleil"]) : " " +
   p5Pick(P5_LAST)), "scene5");
}

/* ---------- État ---------- */

function p5Fresh() {
 return {
  v: 1, startedDay: 0, seen: [],
  astronauts: { roster: [], nextId: 1, centerLevel: 0,
   heroes: [], crewedMission: null, nextMissionId: 1,
   worldHeroes: [] },
  station: { modules: [], nextModuleId: 1, experiments: [],
   nextExpId: 1, patents: [], nextPatentId: 1, crew: [],
   focus: "sciences", rivalStations: 3 },
  mining: { asteroids: [], nextAstId: 1, operations: [],
   nextOpId: 1, metalIndex: 100, supply: 0, stockValue: 0,
   lastSale: 0 },
  colony: { founded: false, name: "", population: 0,
   habitats: 0, autonomy: 20, morale: 60, governor: "",
   independence: 0, status: "aucune", supplyDays: 0,
   births: 0, rivalBases: 2, foundedDay: 0 },
  mars: { mission: null, nextId: 1, landed: false,
   basePopulation: 0, rivalProgress: 12 },
  sats: { mine: [], nextId: 1, worldSpy: 14, worldWeather: 22,
   forecast: 62, intelBoost: 0 },
  defense: { telescopes: 30, programLevel: 0, threats: [],
   nextThreatId: 1, deflected: 0, nearMisses: 0, impacts: 0,
   lastScanDay: 0 },
  spaceRivals: { companies: [], nextId: 1, contracts: 0,
   contractIncome: 0, launchPriceIndex: 100 },
  cinema: { studios: [], nextStudioId: 1, films: [],
   nextFilmId: 1, stars: [], nextStarId: 1,
   festival: { nextDay: 0, history: [] }, myStudioId: 0 },
  music: { artists: [], nextArtistId: 1, songs: [],
   nextSongId: 1, myLabel: false, tours: [] },
  sport: { clubs: [], nextClubId: 1, players: [],
   nextPlayerId: 1, season: 1, round: 0, nextMatchDay: 0,
   transfers: [], bets: [], sponsoredClubId: 0,
   supporters: 55 },
  games: { studios: [], nextStudioId: 1, titles: [],
   nextTitleId: 1, myStudioId: 0, community: 0 },
  influencers: { people: [], nextId: 1, campaigns: [],
   nextCampaignId: 1 },
  university: { name: "", ranking: 420, students: 8400,
   foreignShare: 6, faculties: [], geniuses: [],
   nextGeniusId: 1, chairs: 0, breakthroughs: 0,
   attractiveness: 38 },
  museums: { places: [], nextId: 1, heritage: [],
   nextHeritageId: 1, tourists: 0, lastTouristIncome: 0 },
  chronicle: { historians: [], entries: [], nextEntryId: 1,
   milestones: [], legacy: 0, booksSold: 0, lastChapterDay: 0 },
  offers: { cycleStart: 0, items: [] },
  stats: { astronautsRecruited: 0, crewedMissions: 0,
   heroesMade: 0, injuries: 0, experimentsDone: 0,
   patentsFiled: 0, patentRoyalties: 0, miningOps: 0,
   miningRevenue: 0, colonyBirths: 0, marsLaunches: 0,
   marsLandings: 0, satsLaunched: 0, threatsDeflected: 0,
   rivalMilestones: 0, filmsReleased: 0, boxOffice: 0,
   awards: 0, songsReleased: 0, hits: 0, musicRevenue: 0,
   matchesPlayed: 0, transfersDone: 0, betsWon: 0, betsLost: 0,
   gamesReleased: 0, gameRevenue: 0, campaignsDone: 0,
   geniusesFormed: 0, breakthroughs: 0, museumVisitors: 0,
   touristRevenue: 0, chronicleEntries: 0 }
 };
}

const P5_SECTIONS = ["astronauts", "station", "mining", "colony",
 "mars", "sats", "defense", "spaceRivals", "cinema", "music",
 "sport", "games", "influencers", "university", "museums",
 "chronicle", "offers", "stats"];
const P5_ARRAYS = [
 ["astronauts", "roster"], ["astronauts", "heroes"],
 ["astronauts", "worldHeroes"], ["station", "modules"],
 ["station", "experiments"], ["station", "patents"],
 ["station", "crew"], ["mining", "asteroids"],
 ["mining", "operations"], ["sats", "mine"],
 ["defense", "threats"], ["spaceRivals", "companies"],
 ["cinema", "studios"], ["cinema", "films"], ["cinema", "stars"],
 ["music", "artists"], ["music", "songs"], ["music", "tours"],
 ["sport", "clubs"], ["sport", "players"],
 ["sport", "transfers"], ["sport", "bets"],
 ["games", "studios"], ["games", "titles"],
 ["influencers", "people"], ["influencers", "campaigns"],
 ["university", "faculties"], ["university", "geniuses"],
 ["museums", "places"], ["museums", "heritage"],
 ["chronicle", "historians"], ["chronicle", "entries"],
 ["chronicle", "milestones"], ["offers", "items"]];

function p5Ensure() {
 if (!g) return null;
 if (p5Ensuring && g.pack5) return g.pack5;
 if (!g.pack5 || typeof g.pack5 !== "object" ||
     Array.isArray(g.pack5)) {
  g.pack5 = p5Fresh();
 }
 const P = g.pack5;
 const fresh = p5Fresh();
 for (const k of Object.keys(fresh)) {
  if (P[k] === undefined) P[k] = fresh[k];
 }
 if (!Array.isArray(P.seen)) P.seen = [];
 for (const k of P5_SECTIONS) {
  if (!P[k] || typeof P[k] !== "object" || Array.isArray(P[k])) {
   P[k] = fresh[k];
  }
  for (const sub of Object.keys(fresh[k])) {
   if (P[k][sub] === undefined) P[k][sub] = fresh[k][sub];
  }
 }
 for (const [section, key] of P5_ARRAYS) {
  if (!Array.isArray(P[section][key])) P[section][key] = [];
 }
 if (!P.cinema.festival || typeof P.cinema.festival !== "object") {
  P.cinema.festival = fresh.cinema.festival;
 }
 if (!Array.isArray(P.cinema.festival.history)) {
  P.cinema.festival.history = [];
 }
 for (const k of Object.keys(fresh.stats)) {
  if (!Number.isFinite(P.stats[k])) P.stats[k] = 0;
 }
 if (!P.startedDay) P.startedDay = p5Day();
 if (!P.cinema.festival.nextDay) {
  P.cinema.festival.nextDay = p5Day() + random(90, 180);
 }
 if (!P.sport.nextMatchDay) P.sport.nextMatchDay = p5Day() + 3;
 p5Ensuring = true;
 try { p5SeedWorld(P); } finally { p5Ensuring = false; }
 return P;
}

/* Le monde vit dès le premier jour (héros étrangers,
   entreprises spatiales rivales, astéroïdes catalogués,
   studios, artistes, clubs, influenceurs, université,
   musées, historiens) mais Samuel part à zéro : aucun
   astronaute recruté, aucun module, aucune mine, aucune
   colonie, aucun satellite espion, aucun studio, aucun
   artiste signé, aucun club sponsorisé, aucune campagne. */
function p5SeedWorld(P) {
 if (!P.astronauts.worldHeroes.length) {
  for (let i = 0; i < 3; i++) {
   P.astronauts.worldHeroes.push({
    name: p5PersonName(), country: p5Pick(["un pays voisin",
     "une grande puissance", "un pays allié"]),
    missions: random(2, 6), fame: random(55, 92) });
  }
 }
 if (!P.mining.asteroids.length) {
  for (let i = 0; i < 6; i++) P.mining.asteroids.push(p5MakeAsteroid());
 }
 if (!P.spaceRivals.companies.length) {
  for (let i = 0; i < 4; i++) {
   P.spaceRivals.companies.push(p5MakeSpaceCompany());
  }
 }
 if (!P.cinema.studios.length) {
  for (let i = 0; i < 3; i++) {
   P.cinema.studios.push(p5MakeStudio("concurrent"));
  }
  for (let i = 0; i < 5; i++) P.cinema.stars.push(p5MakeStar());
  for (const studio of P.cinema.studios) {
   P.cinema.films.push(p5MakeFilm(studio));
  }
 }
 if (!P.music.artists.length) {
  for (let i = 0; i < 6; i++) {
   P.music.artists.push(p5MakeArtist("concurrent"));
  }
  for (const artist of P.music.artists.slice(0, 4)) {
   P.music.songs.push(p5MakeSong(artist));
  }
 }
 if (!P.sport.clubs.length) {
  for (let i = 0; i < 8; i++) P.sport.clubs.push(p5MakeClub());
  for (const club of P.sport.clubs) {
   for (let i = 0; i < 3; i++) {
    P.sport.players.push(p5MakePlayer(club));
   }
  }
 }
 if (!P.games.studios.length) {
  for (let i = 0; i < 3; i++) {
   P.games.studios.push(p5MakeGameStudio("concurrent"));
  }
  for (const studio of P.games.studios) {
   P.games.titles.push(p5MakeGame(studio));
  }
 }
 if (!P.influencers.people.length) {
  for (let i = 0; i < 6; i++) {
   P.influencers.people.push(p5MakeInfluencer());
  }
 }
 if (!P.university.name) {
  P.university.name = p5Unique(() => "Université " +
   p5Pick(["de la Lagune", "du Golfe", "des Collines",
    "du Littoral", "de Tokoin"]), "universite");
  P.university.faculties = P5_FIELDS.slice(0, 6).map(field => ({
   field, level: random(30, 68), students: random(600, 2400),
   dean: p5PersonName() }));
  for (let i = 0; i < 2; i++) {
   P.university.geniuses.push(p5MakeGenius());
  }
 }
 if (!P.museums.places.length) {
  for (let i = 0; i < 3; i++) P.museums.places.push(p5MakeMuseum());
  for (let i = 0; i < 4; i++) {
   P.museums.heritage.push(p5MakeHeritage());
  }
 }
 if (!P.chronicle.historians.length) {
  for (let i = 0; i < 3; i++) {
   P.chronicle.historians.push({ name: p5PersonName(),
    specialty: p5Pick(["histoire économique",
     "histoire politique", "histoire des sciences",
     "histoire culturelle"]), reputation: random(45, 85) });
  }
 }
}

/* ---------- Fabriques génératives ---------- */

function p5MakeAstronaut() {
 const P = g.pack5;
 return { id: P.astronauts.nextId++, name: p5PersonName(),
  age: random(26, 44), specialty: p5Pick(P5_SPECIALTIES),
  training: random(8, 30), fitness: random(55, 95),
  morale: random(55, 90), talent: random(40, 96),
  missions: 0, fame: random(2, 18), hero: false,
  status: "entraînement", salary: Math.round(p5Between(60000, 160000)),
  injuredUntil: 0, recruitedDay: p5Day() };
}
function p5MakeAsteroid() {
 const P = g.pack5;
 const [metal, basePrice] = p5Pick(P5_METALS);
 return { id: P.mining.nextAstId++,
  name: p5Unique(() => p5Pick(P5_ASTEROID_A) + "-" +
   random(100, 9999), "asteroide"),
  metal, basePrice, richness: random(25, 95),
  distance: random(1, 5), sizeKm: Math.round(p5Between(0.2, 4) * 10) / 10,
  claimedBy: "", surveyed: random(20, 80) };
}
function p5MakeSpaceCompany() {
 const P = g.pack5;
 const rivals = (g.world && Array.isArray(g.world.rivals))
  ? g.world.rivals.filter(r => !r.bankrupt) : [];
 return { id: P.spaceRivals.nextId++,
  name: p5Unique(() => p5Pick(P5_COMPANY_A) + " " +
   p5Pick(P5_COMPANY_B), "entreprise-spatiale"),
  ceo: p5PersonName(),
  backer: rivals.length && p5Chance(0.5) ? p5Pick(rivals).name : "",
  funding: Math.round(p5Between(20000000, 400000000)),
  rockets: random(0, 6), milestoneIdx: random(0, 3),
  progress: random(10, 70), reputation: random(35, 85),
  ambition: p5Pick(["prudente", "agressive", "visionnaire",
   "commerciale"]) };
}
function p5MakeStudio(owner) {
 const P = g.pack5;
 return { id: P.cinema.nextStudioId++,
  name: p5Unique(() => p5Pick(["Studios", "Films", "Cinéma"]) +
   " " + p5Pick(["Lagune", "Baobab", "Sika", "Manguiers",
    "Golfe", "Aurore", "Collines"]), "studio-cinema"),
  owner: owner || "concurrent", director: p5PersonName(),
  reputation: random(35, 85), cash: Math.round(p5Between(3000000, 60000000)),
  filmsDone: random(0, 24), awards: 0 };
}
function p5MakeStar() {
 const P = g.pack5;
 return { id: P.cinema.nextStarId++, name: p5StageName(),
  fame: random(30, 92), talent: random(40, 96),
  fee: Math.round(p5Between(400000, 4000000)),
  films: random(1, 30), awards: random(0, 4) };
}
function p5MakeFilm(studio) {
 const P = g.pack5;
 const star = P.cinema.stars.length ? p5Pick(P.cinema.stars) : null;
 return { id: P.cinema.nextFilmId++,
  title: p5Unique(() => p5Pick(P5_FILM_A) + " " + p5Pick(P5_FILM_B),
   "film"),
  genre: p5Pick(P5_GENRES_FILM), studioId: studio.id,
  studioName: studio.name, owner: studio.owner,
  director: p5PersonName(),
  star: star ? star.name : p5StageName(),
  budget: Math.round(p5Between(1500000, 18000000)),
  progress: random(0, 60), stage: "production",
  quality: random(35, 92), boxOffice: 0, dailyBox: 0,
  saga: 1, parentTitle: "", releaseDay: 0, critics: 0,
  marketing: 0 };
}
function p5MakeArtist(owner) {
 const P = g.pack5;
 return { id: P.music.nextArtistId++, name: p5StageName(),
  style: p5Pick(P5_MUSIC_STYLES), owner: owner || "concurrent",
  talent: random(40, 96), fame: random(15, 85),
  fans: Math.round(p5Between(20000, 3000000)),
  signedDay: 0, contractCost: Math.round(p5Between(500000, 3500000)),
  morale: random(50, 90), hits: 0, touringUntil: 0 };
}
function p5MakeSong(artist) {
 const P = g.pack5;
 return { id: P.music.nextSongId++,
  title: p5Unique(() => p5Pick(P5_SONG_A) + " " + p5Pick(P5_SONG_B),
   "tube"),
  artistId: artist.id, artistName: artist.name,
  owner: artist.owner, style: artist.style,
  quality: clamp(Math.round(artist.talent * p5Between(0.6, 1.15))),
  streams: Math.round(p5Between(10000, 900000)),
  dailyStreams: 0, chart: 0, releaseDay: p5Day() - random(0, 40),
  hit: false };
}
function p5MakeClub() {
 const P = g.pack5;
 return { id: P.sport.nextClubId++,
  name: p5Unique(() => p5Pick(P5_CLUB_A) + " " + p5Pick(P5_CLUB_B),
   "club"),
  city: p5Pick(["Lomé", "Baguida", "Agoè", "Tokoin", "Adidogomé",
   "le Port", "les Collines"]),
  strength: random(38, 82), points: 0, wins: 0, draws: 0,
  losses: 0, goalsFor: 0, goalsAgainst: 0,
  fans: Math.round(p5Between(8000, 400000)),
  budget: Math.round(p5Between(2000000, 40000000)),
  coach: p5PersonName(), morale: random(45, 80) };
}
function p5MakePlayer(club) {
 const P = g.pack5;
 return { id: P.sport.nextPlayerId++, name: p5PersonName(),
  age: random(17, 34),
  position: p5Pick(["gardien", "défenseur", "milieu",
   "attaquant", "ailier"]),
  rating: random(45, 92), clubId: club.id, clubName: club.name,
  value: Math.round(p5Between(300000, 12000000)),
  goals: 0 };
}
function p5MakeGameStudio(owner) {
 const P = g.pack5;
 return { id: P.games.nextStudioId++,
  name: p5Unique(() => p5Pick(["Studio", "Atelier", "Pixel",
   "Forge"]) + " " + p5Pick(["Lagune", "Baobab", "Sika", "Nova",
    "Manguiers", "Kora"]), "studio-jeux"),
  owner: owner || "concurrent", lead: p5PersonName(),
  reputation: random(35, 85), team: random(4, 60),
  gamesDone: random(0, 12) };
}
function p5MakeGame(studio) {
 const P = g.pack5;
 return { id: P.games.nextTitleId++,
  title: p5Unique(() => p5Pick(P5_GAME_A) + " " + p5Pick(P5_GAME_B),
   "jeu"),
  genre: p5Pick(P5_GAME_GENRES), studioId: studio.id,
  studioName: studio.name, owner: studio.owner,
  budget: Math.round(p5Between(800000, 9000000)),
  progress: random(0, 65), stage: "développement",
  quality: random(35, 92), players: 0, dailyPlayers: 0,
  revenue: 0, reviews: 0, releaseDay: 0, toxicity: random(5, 40) };
}
function p5MakeInfluencer() {
 const P = g.pack5;
 return { id: P.influencers.nextId++, name: p5StageName(),
  niche: p5Pick(P5_NICHES),
  followers: Math.round(p5Between(30000, 4000000)),
  engagement: random(25, 92), authenticity: random(30, 95),
  fee: Math.round(p5Between(200000, 2500000)),
  scandals: 0, campaigns: 0 };
}
function p5MakeGenius() {
 const P = g.pack5;
 return { id: P.university.nextGeniusId++, name: p5PersonName(),
  age: random(19, 38), field: p5Pick(P5_FIELDS),
  brilliance: random(72, 99), origin: p5Pick(["la ville",
   "un quartier populaire", "un pays voisin", "l'étranger",
   "une famille de pêcheurs", "une famille d'enseignants"]),
  breakthroughs: 0, fame: random(10, 60) };
}
function p5MakeMuseum() {
 const P = g.pack5;
 return { id: P.museums.nextId++,
  name: p5Unique(() => "Musée " + p5Pick(["de la Lagune",
   "des Ancêtres", "du Golfe", "des Arts", "de la Ville",
   "des Pêcheurs", "du Patrimoine"]), "musee"),
  curator: p5PersonName(), collection: random(30, 85),
  visitors: 0, dailyVisitors: 0,
  exhibition: p5Pick(P5_EXHIBITIONS),
  exhibitionUntil: p5Day() + random(30, 120),
  ticket: random(500, 3000), mine: false };
}
function p5MakeHeritage() {
 const P = g.pack5;
 return { id: P.museums.nextHeritageId++,
  name: p5Unique(() => p5Pick(P5_HERITAGE), "patrimoine"),
  condition: random(35, 90), protected: p5Chance(0.5),
  visitors: 0 };
}

/* ---------- Propositions stables 10 jours ---------- */

function p5GenOffers() {
 const P = p5Ensure();
 const items = [];
 for (let i = 0; i < 3; i++) {
  const candidate = p5MakeAstronaut();
  items.push({ id: "astro-" + i + "-" + candidate.id,
   kind: "astronaute", name: candidate.name, age: candidate.age,
   specialty: candidate.specialty, talent: candidate.talent,
   fitness: candidate.fitness, salary: candidate.salary,
   cost: Math.round(p5Between(900000, 2200000)), used: false,
   data: candidate });
 }
 for (const artist of [...P.music.artists.filter(a =>
      a.owner === "concurrent")]
      .sort(() => Math.random() - 0.5).slice(0, 3)) {
  items.push({ id: "artiste-" + artist.id, kind: "artiste",
   artistId: artist.id, name: artist.name, style: artist.style,
   fame: artist.fame, fans: artist.fans,
   cost: artist.contractCost, used: false });
 }
 for (const inf of [...P.influencers.people]
      .sort(() => Math.random() - 0.5).slice(0, 3)) {
  items.push({ id: "influenceur-" + inf.id, kind: "influenceur",
   influencerId: inf.id, name: inf.name, niche: inf.niche,
   followers: inf.followers, engagement: inf.engagement,
   cost: inf.fee, used: false });
 }
 for (const club of [...P.sport.clubs]
      .sort(() => Math.random() - 0.5).slice(0, 3)) {
  items.push({ id: "club-" + club.id, kind: "club",
   clubId: club.id, name: club.name, city: club.city,
   fans: club.fans, strength: club.strength,
   cost: Math.round(p5Between(1500000, 6000000)), used: false });
 }
 for (const co of [...P.spaceRivals.companies]
      .sort(() => Math.random() - 0.5).slice(0, 2)) {
  items.push({ id: "contrat-" + co.id, kind: "contrat-spatial",
   companyId: co.id, name: co.name,
   service: p5Pick(["lancement de satellites clients",
    "ravitaillement de station", "tourisme orbital",
    "observation de la Terre", "transport de fret lunaire"]),
   price: Math.round(p5Between(3000000, 16000000)), used: false });
 }
 P.offers = { cycleStart: p5Day(), items };
 return P.offers;
}
function p5Offers() {
 const P = p5Ensure();
 if (!P.offers.items.length ||
     p5Day() - P.offers.cycleStart >= P5_OFFER_CYCLE_DAYS) {
  /* Une proposition en cours de sélection ne disparaît jamais
     sous les doigts de Samuel. */
  if (p5Wizard && P.offers.items.length) return P.offers;
  return p5GenOffers();
 }
 return P.offers;
}
function p5OfferById(id) {
 return p5Offers().items.find(o => o.id === id) || null;
}
function p5OffersLeftText() {
 const left = P5_OFFER_CYCLE_DAYS -
  (p5Day() - p5Offers().cycleStart);
 return "propositions stables encore " + Math.max(0, left) +
  " jour(s)";
}

/* ---------- 100. Chronique (utilisée par tous) ---------- */

function p5Chronicle(key, title, text) {
 const P = p5Ensure();
 if (key && P.chronicle.milestones.includes(key)) return null;
 if (key) P.chronicle.milestones.push(key);
 const historian = P.chronicle.historians.length
  ? p5Pick(P.chronicle.historians) : { name: "un historien" };
 const entry = { id: P.chronicle.nextEntryId++, day: p5Day(),
  week: g.week, title, text, historian: historian.name };
 P.chronicle.entries.unshift(entry);
 P.chronicle.entries = P.chronicle.entries.slice(0, 200);
 P.stats.chronicleEntries++;
 P.chronicle.legacy = clamp(P.chronicle.legacy +
  p5Between(0.5, 2.5), 0, 1000);
 return entry;
}
function p5DailyChronicle() {
 const P = p5Ensure();
 const C = P.chronicle;
 if (!C.milestones.includes("debut")) {
  p5Chronicle("debut", "Les débuts de " + (g.player || "Samuel"),
   "Les historiens ouvrent le premier chapitre : " +
   (g.player || "Samuel") + " fonde « " + (g.company || "son entreprise") +
   " » avec " + money(Math.max(0, g.cash)) +
   " de trésorerie. Personne ne sait encore jusqu'où cette " +
   "histoire ira — c'est pour cela qu'on l'écrit au jour le jour.");
 }
 const cashMilestones = [[1000000, "premier million"],
  [10000000, "dix millions"], [100000000, "cent millions"],
  [1000000000, "premier milliard"]];
 for (const [amount, label] of cashMilestones) {
  if (g.cash >= amount) {
   p5Chronicle("cash-" + amount, "Le cap des " + label,
    "La trésorerie de « " + (g.company || "l'entreprise") +
    " » franchit les " + label + " (" + money(g.cash) +
    "). Les historiens notent le jour, les témoins, et les " +
    "quartiers qui en profitent déjà.");
  }
 }
 if (p5NationFounded()) {
  p5Chronicle("nation", "La fondation de " + p5NationName(),
   (g.player || "Samuel") + " fonde la nation « " +
   p5NationName() + " ». Les historiens du jeu datent de ce " +
   "jour le début de sa vie d'homme d'État.");
  if (g.nation.president) {
   p5Chronicle("president", "Président de " + p5NationName(),
    "Élu à la tête de " + p5NationName() + ", " +
    (g.player || "Samuel") + " devient président. Le chapitre " +
    "politique de sa chronique s'ouvre.");
  }
 }
 if (p5Agency()) {
  p5Chronicle("agence", "Une agence spatiale naît",
   "L'agence spatiale de " + p5NationName() + " voit le jour " +
   "sous l'impulsion de " + (g.player || "Samuel") +
   ". Les enfants des quartiers lèvent déjà les yeux.");
 }
 if (p5Station()) {
  p5Chronicle("station", "Une station en orbite",
   "La station orbitale est en place : le drapeau de " +
   p5NationName() + " flotte au-dessus de la Terre, jour et nuit.");
 }
 if (p5ProgramDone("lune") || P.colony.founded) {
  p5Chronicle("lune", "Premiers pas durables sur la Lune",
   "La présence lunaire devient permanente. Les historiens " +
   "parlent d'un deuxième foyer pour " + p5NationName() + ".");
 }
 if (P.mars.landed) {
  p5Chronicle("mars", "L'atterrissage sur Mars",
   "Le vaisseau se pose sur Mars. C'est, disent les " +
   "historiens, le chapitre le plus lu de toute la chronique.");
 }
 /* Chapitre annuel : bilan écrit par les historiens. */
 if (p5Day() - C.lastChapterDay >= 365 && p5Day() > 365) {
  C.lastChapterDay = p5Day();
  const year = Math.floor(p5Day() / 365);
  const entry = p5Chronicle("annee-" + year,
   "Chapitre de l'année " + year,
   "Bilan des historiens, année " + year + " : trésorerie " +
   money(g.cash) + ", réputation " + Math.round(g.reputation) +
   "/100, bonheur du pays " + Math.round(g.happiness) +
   "/100, " + P.stats.filmsReleased + " film(s), " +
   P.stats.songsReleased + " tube(s), " +
   P.stats.crewedMissions + " mission(s) habitée(s), " +
   P.chronicle.entries.length + " pages déjà écrites. " +
   "L'histoire continue, et elle n'est écrite nulle part d'avance.");
  if (entry) {
   const sales = Math.round(p5Between(20000, 400000) *
    (1 + C.legacy / 120));
   C.booksSold += sales;
   g.cash += Math.round(sales * 12);
   p5Notify("vie", "📖 Les historiens publient le chapitre de " +
    "l'année " + year + " de ta chronique : " +
    sales.toLocaleString("fr-FR") + " exemplaires vendus, " +
    "droits d'auteur " + money(Math.round(sales * 12)) +
    ". Ton histoire personnelle s'écrit en direct.",
    { page: "culture" });
  }
 }
 /* Héritage : ce que la postérité retiendra, recalculé. */
 C.legacy = clamp(
  Math.min(220, Math.max(0, g.cash) / 4000000) +
  g.reputation * 1.4 + P.stats.heroesMade * 18 +
  (P.colony.founded ? 60 + P.colony.population / 20 : 0) +
  (P.mars.landed ? 180 : 0) + P.stats.awards * 8 +
  P.stats.breakthroughs * 10 + P.stats.patentsFiled * 4 +
  C.entries.length * 1.2, 0, 1000);
}

/* ---------- 71. Astronautes, entraînement, héros ---------- */

function p5ReadyAstronauts() {
 return p5Ensure().astronauts.roster.filter(a =>
  a.status === "prêt" && a.injuredUntil <= p5Day());
}
function p5DailyAstronauts() {
 const P = p5Ensure();
 const A = P.astronauts;
 /* Les héros étrangers vivent leur vie, Samuel ou pas. */
 for (const hero of A.worldHeroes) {
  hero.fame = clamp(hero.fame + p5Between(-0.15, 0.2));
  if (p5Chance(0.0015)) {
   hero.missions++;
   p5Notify("espace", "🧑‍🚀 " + hero.name + " (" + hero.country +
    ") rentre de sa mission n°" + hero.missions +
    " : accueil en héros national, les enfants veulent " +
    "devenir astronautes.", { page: "spatial" });
  }
 }
 if (!p5Agency()) return;
 const centerBoost = 1 + A.centerLevel * 0.35;
 for (const astro of A.roster) {
  if (astro.status === "retraité") continue;
  if (astro.injuredUntil > p5Day()) {
   astro.morale = clamp(astro.morale - 0.1);
   continue;
  }
  if (astro.status === "entraînement") {
   astro.training = clamp(astro.training +
    p5Between(0.25, 0.7) * centerBoost * (astro.talent / 70),
    0, 100);
   astro.fitness = clamp(astro.fitness + p5Between(-0.2, 0.35));
   /* Risque d'entraînement : centrifugeuse, piscine,
      simulations d'urgence — réel mais rarement grave. */
   if (p5Chance(0.0016 - A.centerLevel * 0.0002)) {
    astro.injuredUntil = p5Day() + random(10, 45);
    astro.morale = clamp(astro.morale - 8);
    P.stats.injuries++;
    p5Notify("espace", "🩹 " + astro.name + " (" +
     astro.specialty + ") se blesse à l'entraînement : " +
     "repos forcé jusqu'au jour " + astro.injuredUntil +
     ". L'agence renforce ses protocoles de sécurité.",
     { page: "spatial" });
   }
   if (astro.training >= 100) {
    astro.status = "prêt";
    astro.fame = clamp(astro.fame + 6);
    p5Notify("espace", "🧑‍🚀 " + astro.name + " (" +
     astro.specialty + ") termine son entraînement : " +
     "apte au vol, prêt pour la station, la Lune ou Mars.",
     { page: "spatial" });
   }
  }
  /* Salaires et vieillissement. */
  if (p5Day() % 30 === 0) {
   g.cash -= astro.salary;
   if (p5Chance(0.08)) astro.age++;
   if (astro.age >= 58 && astro.status !== "en mission") {
    astro.status = "retraité";
    p5Notify("espace", "🎖️ " + astro.name + " prend sa " +
     "retraite d'astronaute après " + astro.missions +
     " mission(s) : il formera la relève au centre " +
     "d'entraînement.", { page: "spatial" });
    if (astro.hero) {
     p5Chronicle("retraite-" + astro.id,
      "La retraite du héros " + astro.name,
      astro.name + ", héros national, raccroche sa combinaison " +
      "après " + astro.missions + " mission(s). Les écoles " +
      "portent déjà son nom.");
    }
   }
  }
 }
 /* Mission habitée en cours (orbite / station). */
 const mission = A.crewedMission;
 if (mission) {
  mission.daysLeft--;
  mission.progress = clamp(100 - mission.daysLeft /
   mission.totalDays * 100);
  for (const id of mission.crewIds) {
   const astro = A.roster.find(a => a.id === id);
   if (astro) astro.morale = clamp(astro.morale +
    p5Between(-0.3, 0.25));
  }
  if (!mission.incidentDone && mission.daysLeft > 3 &&
      p5Chance(0.012)) {
   mission.incidentDone = true;
   p5Propose("espace", "⚠️ Incident à bord de « " + mission.name +
    " » : une pompe d'oxygène faiblit. L'équipage peut " +
    "réparer en orbite (risque maîtrisé) ou rentrer tout de " +
    "suite. Décision au centre, sans panique.",
    "p5-incident-mission", "Réparer en orbite",
    { ref: "mission-" + mission.id, missionId: mission.id,
      cost: 600000 }, { urgent: true, page: "spatial" });
  }
  if (mission.daysLeft <= 0) p5FinishCrewedMission(mission);
 }
}
function p5LaunchCrewedMission(kind) {
 const P = p5Ensure();
 const A = P.astronauts;
 const crew = p5ReadyAstronauts().slice(0, 3);
 if (!crew.length) return null;
 const mission = { id: A.nextMissionId++,
  name: p5Unique(() => p5Pick(P5_SHIP_A) + " " + random(2, 99),
   "mission-habitee"),
  kind: kind || (p5Station() ? "station" : "orbite"),
  crewIds: crew.map(a => a.id),
  crewNames: crew.map(a => a.name),
  totalDays: random(45, 120), daysLeft: 0, progress: 0,
  incidentDone: false, launchedDay: p5Day() };
 mission.daysLeft = mission.totalDays;
 for (const astro of crew) astro.status = "en mission";
 A.crewedMission = mission;
 P.stats.crewedMissions++;
 if (g.life && g.life.space) {
  g.life.space.missions++;
  g.life.space.prestige += 12;
 }
 p5Notify("espace", "🚀 Décollage de « " + mission.name + " » : " +
  mission.crewNames.join(", ") + " partent pour " +
  mission.totalDays + " jours " +
  (mission.kind === "station" ? "à bord de la station" :
   "en orbite terrestre") + ". Tout le pays regarde.",
  { page: "spatial" });
 return mission;
}
function p5FinishCrewedMission(mission) {
 const P = p5Ensure();
 const A = P.astronauts;
 A.crewedMission = null;
 const success = p5Chance(0.88 + p5ResearchLevel() * 0.008);
 for (const id of mission.crewIds) {
  const astro = A.roster.find(a => a.id === id);
  if (!astro) continue;
  astro.missions++;
  astro.status = "prêt";
  astro.training = clamp(astro.training - 6, 40, 100);
  if (success) {
   astro.fame = clamp(astro.fame + random(14, 30));
   if (!astro.hero && astro.fame >= 55) {
    astro.hero = true;
    P.stats.heroesMade++;
    A.heroes.push({ name: astro.name, day: p5Day(),
     missions: astro.missions });
    g.reputation = clamp(g.reputation + 3);
    g.happiness = clamp(g.happiness + 2.5);
    p5Notify("espace", "🏅 " + astro.name + " devient un héros " +
     "national de " + p5NationName() + " : rues rebaptisées, " +
     "timbre à son effigie, les enfants des quartiers " +
     "rêvent d'espace.", { page: "spatial" });
    p5Chronicle("heros-" + astro.id,
     astro.name + ", héros national",
     "Au retour de « " + mission.name + " », " + astro.name +
     " (" + astro.specialty + ") est accueilli en héros " +
     "national. Les historiens notent que " +
     (g.player || "Samuel") + " lui a remis la médaille " +
     "devant les caméras du monde entier.");
   }
  } else {
   astro.injuredUntil = p5Day() + random(20, 70);
   astro.morale = clamp(astro.morale - 14);
   P.stats.injuries++;
  }
 }
 if (success) {
  if (g.life && g.life.space) g.life.space.successes++;
  g.reputation = clamp(g.reputation + 2);
  p5Notify("espace", "🪂 « " + mission.name + " » rentre saine " +
   "et sauve : " + mission.crewNames.join(", ") +
   " sont accueillis en héros. Expériences et images " +
   "rapportées nourriront la recherche.", { page: "spatial" });
  if (P.station.experiments.length) {
   for (const exp of P.station.experiments) {
    exp.progress = clamp(exp.progress + 12);
   }
  }
 } else {
  g.reputation = clamp(g.reputation - 2);
  p5Notify("espace", "⚠️ Retour difficile pour « " + mission.name +
   " » : atterrissage brutal, équipage blessé mais vivant. " +
   "Enquête de sécurité et soutien aux familles, sans délai.",
   { urgent: true, page: "spatial" });
  p5Propose("espace", "🏥 Les familles de l'équipage de « " +
   mission.name + " » attendent un soutien officiel : soins, " +
   "indemnisation, cérémonie. La façon dont un pays traite " +
   "ses héros dit tout de lui.", "p5-familles-heros",
   "Soutenir les familles",
   { ref: "heros-" + mission.id, cost: 900000 },
   { page: "spatial" });
 }
}

/* ---------- 72. Station, expériences, brevets ---------- */

function p5DailyStation() {
 const P = p5Ensure();
 const S = P.station;
 /* Les stations rivales vivent aussi. */
 if (p5Chance(0.002)) {
  S.rivalStations = Math.min(9, S.rivalStations + 1);
  p5Notify("espace", "🛰️ Une nouvelle station rivale entre en " +
   "service (" + S.rivalStations + " stations étrangères en " +
   "orbite) : la course aux expériences et aux brevets " +
   "s'intensifie.", { page: "spatial" });
 }
 if (!p5Station()) return;
 /* Modules en construction. */
 for (const mod of S.modules) {
  if (mod.stage === "construction") {
   mod.progress = clamp(mod.progress + p5Between(0.8, 1.8));
   if (mod.progress >= 100) {
    mod.stage = "en service";
    if (g.life && g.life.space) g.life.space.prestige += 15;
    p5Notify("espace", "🛰️ Module « " + mod.name + " » (" +
     mod.kind + ") arrimé à la station : capacité " +
     "d'expériences et d'équipage en hausse.",
     { page: "spatial" });
   }
  }
 }
 const capacity = 2 + S.modules.filter(m =>
  m.stage === "en service").length;
 /* Équipage à bord : les astronautes prêts tournent. */
 S.crew = p5ReadyAstronauts().slice(0, capacity).map(a => a.name);
 /* Expériences : lancées selon le focus, résultats, brevets. */
 while (S.experiments.filter(e => e.stage === "en cours").length <
        capacity && p5Chance(0.25)) {
  const exp = { id: S.nextExpId++,
   name: p5Unique(() => p5Pick(P5_EXPERIMENTS), "experience"),
   focus: S.focus, progress: 0, stage: "en cours",
   scientist: p5PersonName(), startedDay: p5Day() };
  S.experiments.unshift(exp);
 }
 for (const exp of S.experiments.filter(e => e.stage === "en cours")) {
  exp.progress = clamp(exp.progress +
   p5Between(0.7, 1.9) * (0.7 + p5ResearchLevel() * 0.08));
  if (exp.progress >= 100) {
   exp.stage = "terminée";
   P.stats.experimentsDone++;
   if (g.world && g.world.research) {
    g.world.research.points += random(20, 80);
   }
   const patentChance = 0.35 + capacity * 0.05 +
    (S.focus === "industrie" ? 0.18 : 0);
   if (p5Chance(patentChance)) {
    const patent = { id: S.nextPatentId++,
     name: p5Unique(() => "Brevet « " + exp.name + " »",
      "brevet"),
     value: Math.round(p5Between(2000000, 30000000)),
     royaltyPerDay: 0, filedDay: p5Day(), expiresDay: p5Day() + 3650 };
    patent.royaltyPerDay = Math.round(patent.value *
     p5Between(0.0004, 0.0012));
    S.patents.unshift(patent);
    P.stats.patentsFiled++;
    p5Notify("espace", "📜 Brevet déposé depuis la station : " +
     patent.name + " (valeur estimée " + money(patent.value) +
     ", redevances ~" + money(patent.royaltyPerDay) +
     "/jour). La recherche spatiale paie sur Terre.",
     { page: "spatial" });
    if (P.stats.patentsFiled === 1) {
     p5Chronicle("premier-brevet", "Le premier brevet orbital",
      "La station dépose son premier brevet : " + patent.name +
      ". Les historiens des sciences retiennent la date.");
    }
   } else {
    p5Notify("espace", "🔬 Expérience terminée à bord : « " +
     exp.name + " » (" + exp.scientist + "). Résultats " +
     "publiés, recherche du pays renforcée.",
     { page: "spatial" });
   }
  }
 }
 S.experiments = S.experiments.slice(0, 24);
 /* Redevances des brevets encore valides. */
 let royalties = 0;
 for (const patent of S.patents) {
  if (patent.expiresDay > p5Day()) royalties += patent.royaltyPerDay;
 }
 if (royalties > 0) {
  g.cash += royalties;
  P.stats.patentRoyalties += royalties;
 }
 S.patents = S.patents.slice(0, 40);
}

/* ---------- 73. Mines d'astéroïdes, métaux rares ---------- */

function p5DailyMining() {
 const P = p5Ensure();
 const M = P.mining;
 /* Indice des métaux rares : offre, demande tech, spéculation. */
 const demand = 0.6 + p5ResearchLevel() * 0.06 +
  (g.pack1 && g.pack1.agents ? g.pack1.agents.length * 0.01 : 0);
 M.metalIndex = clamp(M.metalIndex +
  (demand - M.supply / 900) * p5Between(0.1, 0.6) +
  p5Between(-1.1, 1.1), 35, 320);
 M.supply = Math.max(0, M.supply * 0.995);
 /* Nouveaux astéroïdes catalogués par les télescopes. */
 if (M.asteroids.length < 14 && p5Chance(0.01)) {
  const ast = p5MakeAsteroid();
  M.asteroids.push(ast);
  p5Notify("espace", "☄️ Nouvel astéroïde catalogué : " + ast.name +
   " (" + ast.metal + ", richesse " + ast.richness +
   "/100, distance " + ast.distance + "/5). Les entreprises " +
   "spatiales étudient déjà sa trajectoire.",
   { page: "spatial" });
 }
 /* Les concurrents prospectent et revendiquent. */
 for (const ast of M.asteroids) {
  if (!ast.claimedBy && p5Chance(0.0012)) {
   const co = P.spaceRivals.companies.length
    ? p5Pick(P.spaceRivals.companies) : null;
   ast.claimedBy = co ? co.name : "une agence étrangère";
   p5Notify("espace", "⛏️ " + ast.claimedBy + " revendique " +
    "l'astéroïde " + ast.name + " (" + ast.metal +
    ") : si tu veux tes propres métaux rares, il faudra " +
    "aller plus vite qu'eux.", { page: "spatial" });
  }
 }
 /* Opérations de Samuel : sondes, extraction, retours. */
 for (const op of M.operations.filter(o => o.stage !== "terminée")) {
  op.daysLeft--;
  op.progress = clamp(100 - op.daysLeft / op.totalDays * 100);
  if (op.daysLeft === Math.floor(op.totalDays / 2)) {
   op.stage = "extraction";
   p5Notify("espace", "⛏️ La sonde « " + op.name + " » est " +
    "ancrée sur " + op.asteroidName + " : extraction du " +
    op.metal + " en cours, robots au travail jour et nuit.",
    { page: "spatial" });
  }
  if (op.daysLeft <= 0) {
   op.stage = "terminée";
   const ast = M.asteroids.find(a => a.id === op.asteroidId);
   const richness = ast ? ast.richness : 50;
   const basePrice = ast ? ast.basePrice : 10000;
   const boost = p5ProgramDone("asteroide") ? 1.5 : 1;
   const units = Math.round(richness * p5Between(6, 16) * boost);
   const revenue = Math.round(units * basePrice *
    M.metalIndex / 100 * (op.share || 1));
   M.supply += units;
   M.stockValue += revenue;
   M.lastSale = revenue;
   g.cash += revenue;
   P.stats.miningRevenue += revenue;
   p5Notify("espace", "💎 Retour de minerais de " +
    op.asteroidName + " : " + units.toLocaleString("fr-FR") +
    " unités de " + op.metal + " vendues " + money(revenue) +
    " (indice des métaux à " + Math.round(M.metalIndex) +
    "). L'offre nouvelle fait baisser les prix sur Terre : " +
    "l'électronique et les batteries respirent.",
    { page: "spatial" });
   p5Chronicle("mine-" + op.id, "Les métaux de " + op.asteroidName,
    "Les premiers minerais de " + op.asteroidName + " (" +
    op.metal + ") arrivent sur Terre et rapportent " +
    money(revenue) + ". L'économie des métaux rares change " +
    "d'échelle sous " + (g.player || "Samuel") + ".");
  }
 }
 M.operations = M.operations.slice(0, 20);
}

/* ---------- 74. Colonie lunaire et indépendance ---------- */

function p5FoundColony(name, style) {
 const P = p5Ensure();
 const C = P.colony;
 C.founded = true;
 C.name = name || p5Unique(() => p5Pick(["Nouvelle Lagune",
  "Port Sika", "Havre Lunaire", "Cité des Étoiles",
  "Baobab Lunaire"]), "colonie");
 C.population = random(18, 42);
 C.habitats = 2;
 C.autonomy = style === "autonome" ? 42 : 24;
 C.morale = 68;
 C.governor = p5PersonName();
 C.independence = 4;
 C.status = "colonie";
 C.supplyDays = 180;
 C.foundedDay = p5Day();
 p5Notify("espace", "🌕 Colonie lunaire « " + C.name + " » fondée : " +
  C.population + " colons, gouverneur " + C.governor +
  ". Ils écrivent déjà à leurs familles restées sur Terre.",
  { page: "spatial" });
 p5Chronicle("colonie", "La fondation de " + C.name,
  "Sur la Lune, « " + C.name + " » accueille ses premiers " +
  "colons sous le gouvernorat de " + C.governor +
  ". Les historiens ouvrent le chapitre lunaire de " +
  (g.player || "Samuel") + ".");
 return C;
}
function p5DailyColony() {
 const P = p5Ensure();
 const C = P.colony;
 /* Les bases rivales grandissent aussi. */
 if (p5Chance(0.002)) C.rivalBases = Math.min(8, C.rivalBases + 1);
 /* Base lunaire de puissance.js terminée = colonie naissante
    si Samuel n'en a pas encore fondé une lui-même. */
 if (!C.founded && p5ProgramDone("lune")) {
  p5FoundColony("", "equilibree");
  return;
 }
 if (!C.founded) return;
 /* Croissance : arrivées, naissances, habitats. */
 const growth = C.population * p5Between(0.0006, 0.0022) *
  (C.morale / 60);
 C.population = Math.max(6, Math.round(C.population + growth +
  (p5Chance(0.02) ? random(2, 14) : 0)));
 if (p5Chance(0.012) && C.population > 40) {
  const babies = random(1, 4);
  C.population += babies;
  C.births += babies;
  P.stats.colonyBirths += babies;
  if (C.births <= 4) {
   p5Notify("espace", "👶 Naissance sur la Lune à « " + C.name +
    " » : un enfant qui n'a jamais vu la Terre autrement " +
    "que comme une bille bleue dans le ciel. Les colons " +
    "fêtent ça comme une fondation.", { page: "spatial" });
   p5Chronicle("naissance-lune-" + C.births,
    "Un enfant de la Lune",
    "Un enfant naît à « " + C.name + " », citoyen de deux " +
    "mondes. Les historiens notent son prénom dans la marge.");
  }
 }
 const neededHabitats = Math.ceil(C.population / 60);
 if (neededHabitats > C.habitats && p5Chance(0.05)) {
  C.habitats++;
  C.morale = clamp(C.morale + 3);
  p5Notify("espace", "🏠 Nouvel habitat pressurisé à « " + C.name +
   " » (" + C.habitats + " habitats, " +
   C.population.toLocaleString("fr-FR") + " colons) : " +
   "serres, école et petite place du marché sous dôme.",
   { page: "spatial" });
 }
 /* Autonomie : eau, oxygène, nourriture produits sur place. */
 C.autonomy = clamp(C.autonomy + p5Between(0.01, 0.09) *
  (0.5 + p5ResearchLevel() * 0.1), 0, 98);
 C.supplyDays = Math.max(0, C.supplyDays - 1 +
  (C.autonomy > 70 ? 0.6 : 0));
 if (C.supplyDays < 45 && p5Chance(0.08)) {
  const cost = Math.round(p5Between(4000000, 12000000));
  if (p5PayState(cost)) {
   C.supplyDays += 240;
   C.morale = clamp(C.morale + 2);
   p5Notify("espace", "🚀 Cargo de ravitaillement pour « " +
    C.name + " » (" + money(cost) + ") : nourriture, pièces " +
    "détachées et lettres des familles. La colonie respire.",
    { page: "spatial" });
  } else {
   C.morale = clamp(C.morale - 1.2);
   if (p5Chance(0.1)) {
    p5Propose("espace", "🌕 « " + C.name + " » manque de " +
     "ravitaillement (réserves " + Math.round(C.supplyDays) +
     " jours) et la trésorerie ne suit pas : un cargo " +
     "d'urgence s'impose, les colons comptent sur toi.",
     "p5-cargo-lune", "Envoyer le cargo d'urgence",
     { ref: "cargo-" + Math.floor(p5Day() / 30), cost: 6000000 },
     { urgent: C.supplyDays < 15, page: "spatial" });
   }
  }
 }
 /* Économie lunaire : hélium-3, tourisme, taxes ou commerce. */
 if (p5Day() % 30 === 0) {
  const income = Math.round(C.population *
   p5Between(900, 2600) * (C.status === "indépendante" ? 0.45 : 1));
  g.cash += income;
  C.morale = clamp(C.morale + p5Between(-2, 2.4));
 }
 /* Sentiment d'indépendance : population, autonomie, distance,
    moral, et façon dont la Terre les traite. */
 const target = clamp(C.population / 14 + C.autonomy * 0.45 +
  (62 - C.morale) * 0.35 +
  (C.status === "autonome" ? -18 : 0), 0, 100);
 C.independence = clamp(C.independence +
  (target - C.independence) * 0.004 + p5Between(-0.05, 0.09));
 if (C.status === "colonie" && C.independence > 58 &&
     C.population > 260) {
  p5Propose("gouvernement", "🌕 Les colons de « " + C.name +
   " » (" + C.population.toLocaleString("fr-FR") +
   " habitants, autonomie " + Math.round(C.autonomy) +
   " %) demandent un statut d'autonomie large, avec leur " +
   "propre assemblée. Le gouverneur " + C.governor +
   " attend ta réponse : accorder apaise et fidélise, " +
   "refuser nourrira l'indépendantisme.",
   "p5-autonomie-lune", "Accorder l'autonomie",
   { ref: "autonomie-lune", cost: 2000000 },
   { page: "spatial" });
 }
 if (C.status === "autonome" && C.independence > 78 &&
     C.population > 700) {
  p5Propose("gouvernement", "🌕 Référendum à « " + C.name +
   " » : les colons votent pour l'indépendance totale " +
   "(" + C.population.toLocaleString("fr-FR") +
   " habitants). Reconnaître le nouvel État lunaire en fera " +
   "un allié commercial fidèle ; refuser risque une crise " +
   "que tout le monde regardera en direct.",
   "p5-independance-lune", "Reconnaître l'indépendance",
   { ref: "independance-lune", cost: 5000000 },
   { urgent: true, page: "spatial" });
 }
 if (C.status === "indépendante" && p5Chance(0.004)) {
  const trade = Math.round(p5Between(500000, 3000000));
  g.cash += trade;
  p5Notify("monde", "🤝 Commerce avec l'État lunaire de « " +
   C.name + " » : " + money(trade) +
   " d'échanges ce mois-ci. L'ancienne colonie est devenue " +
   "un partenaire, pas un fardeau.", { page: "spatial" });
 }
}

/* ---------- 75. Mission Mars habitée, plusieurs années ---------- */

function p5MarsUnlocked() {
 return p5ProgramDone("lune") || p5Ensure().colony.founded;
}
function p5LaunchMars(crewSize, ambition) {
 const P = p5Ensure();
 const crew = p5ReadyAstronauts().slice(0, crewSize || 4);
 const totalDays = ambition === "audacieuse" ? random(760, 920)
  : ambition === "prudente" ? random(1150, 1400)
  : random(920, 1120);
 const mission = { id: P.mars.nextId++,
  ship: p5Unique(() => p5Pick(P5_SHIP_A) + " de Mars",
   "vaisseau-mars"),
  crewIds: crew.map(a => a.id),
  crewNames: crew.map(a => a.name),
  ambition: ambition || "standard",
  stage: "préparation", totalDays, daysLeft: totalDays,
  progress: 0, morale: 78, supplies: 100, incidents: 0,
  launchedDay: p5Day(), landedDay: 0 };
 for (const astro of crew) astro.status = "en mission";
 P.mars.mission = mission;
 P.stats.marsLaunches++;
 p5Notify("espace", "🔴 Le vaisseau « " + mission.ship +
  " » entre en préparation finale : " +
  (mission.crewNames.join(", ") || "équipage à compléter") +
  ", voyage de " + Math.round(totalDays / 365 * 10) / 10 +
  " années de jeu. Mars ne se conquiert pas en un jour.",
  { page: "spatial" });
 p5Chronicle("mars-depart-" + mission.id,
  "Le départ pour Mars",
  "« " + mission.ship + " » se prépare à quitter la Terre " +
  "avec " + (mission.crewNames.join(", ") || "son équipage") +
  ". Les historiens écrivent : « Ils partent pour des années ; " +
  "le pays entier part un peu avec eux. »");
 return mission;
}
function p5DailyMars() {
 const P = p5Ensure();
 /* La course rivale vers Mars avance sans Samuel. */
 P.mars.rivalProgress = clamp(P.mars.rivalProgress +
  p5Between(0.004, 0.02), 0, 100);
 if (P.mars.rivalProgress >= 100 && !P.mars.landed &&
     !P.mars.rivalLanded) {
  P.mars.rivalLanded = true;
  p5Notify("espace", "🔴 Une entreprise rivale pose son " +
   "atterrisseur habité sur Mars avant toi : les caméras du " +
   "monde entier filment leur drapeau. La course n'est pas " +
   "finie — arriver deuxième avec une vraie base compte aussi.",
   { urgent: true, page: "spatial" });
 }
 const M = P.mars.mission;
 if (!M) {
  if (P.mars.landed && p5Day() % 30 === 0) {
   P.mars.basePopulation = Math.max(4,
    P.mars.basePopulation + (p5Chance(0.5) ? 1 : 0));
   const income = Math.round(P.mars.basePopulation *
    p5Between(4000, 9000));
   g.cash += income;
  }
  return;
 }
 M.daysLeft--;
 M.progress = clamp(100 - M.daysLeft / M.totalDays * 100);
 const frac = M.progress / 100;
 M.stage = frac < 0.12 ? "préparation et fenêtre de lancement"
  : frac < 0.45 ? "voyage aller (communication différée)"
  : frac < 0.55 ? "approche et atterrissage"
  : frac < 0.8 ? "base martienne et exploration"
  : "voyage retour";
 M.morale = clamp(M.morale + p5Between(-0.14, 0.12) +
  (M.stage.includes("base") ? 0.05 : 0));
 M.supplies = clamp(M.supplies - 100 / M.totalDays * 0.82 +
  (M.stage.includes("base") ? 0.03 : 0), 0, 100);
 /* Événements de bord : générés, jamais écrits d'avance. */
 if (p5Chance(0.006)) {
  M.incidents++;
  const event = p5Pick([
   "une tempête de radiations solaires oblige l'équipage à " +
    "se réfugier dans le compartiment blindé",
   "un recycleur d'eau tombe en panne et est réparé avec des " +
    "pièces imprimées à bord",
   "l'équipage fête un anniversaire à 200 millions de " +
    "kilomètres de la maison",
   "une expérience de serre martienne donne ses premières " +
    "pousses vertes",
   "le médecin de bord soigne une dent cassée en apesanteur, " +
    "première mondiale",
   "les images de la Terre, minuscule point bleu, font " +
    "pleurer tout l'équipage"]);
  p5Notify("espace", "🔴 Journal de bord de « " + M.ship +
   " » (étape : " + M.stage + ") : " + event +
   ". Moral " + Math.round(M.morale) + "/100, réserves " +
   Math.round(M.supplies) + " %.", { page: "spatial" });
  if (M.morale < 38) {
   p5Propose("espace", "🔴 Le moral de l'équipage de « " +
    M.ship + " » tombe à " + Math.round(M.morale) +
    "/100, à des mois de la Terre : messages des familles, " +
    "psychologue en différé, fête surprise organisée depuis " +
    "le centre de contrôle. Ça coûte peu, ça change tout.",
    "p5-moral-mars", "Soutenir l'équipage",
    { ref: "moral-mars-" + Math.floor(p5Day() / 60),
      cost: 400000 }, { page: "spatial" });
  }
 }
 if (!M.landedDay && frac >= 0.52) {
  M.landedDay = p5Day();
  P.mars.landed = true;
  P.mars.basePopulation = Math.max(4, M.crewIds.length);
  P.stats.marsLandings++;
  g.reputation = clamp(g.reputation + 8);
  g.happiness = clamp(g.happiness + 6);
  if (g.life && g.life.space) g.life.space.prestige += 120;
  for (const id of M.crewIds) {
   const astro = P.astronauts.roster.find(a => a.id === id);
   if (astro) {
    astro.fame = clamp(astro.fame + 35);
    if (!astro.hero) {
     astro.hero = true;
     P.stats.heroesMade++;
     P.astronauts.heroes.push({ name: astro.name,
      day: p5Day(), missions: astro.missions + 1 });
    }
   }
  }
  p5Notify("espace", "🔴 ATTERRISSAGE SUR MARS ! « " + M.ship +
   " » se pose, " + M.crewNames.join(", ") +
   " marchent sur le sol rouge. " + p5NationName() +
   " entre dans l'histoire de l'humanité, en direct devant " +
   "des milliards de spectateurs.",
   { urgent: true, page: "spatial" });
  p5Chronicle("mars-atterrissage",
   "Les premiers pas sur Mars",
   "« " + M.ship + " » atterrit sur Mars avec " +
   M.crewNames.join(", ") + ". Les historiens écrivent la " +
   "page la plus célèbre de la chronique de " +
   (g.player || "Samuel") + " : un pays parti des quartiers " +
   "de la lagune jusqu'à une autre planète.");
 }
 if (M.daysLeft <= 0) {
  for (const id of M.crewIds) {
   const astro = P.astronauts.roster.find(a => a.id === id);
   if (astro) {
    astro.missions++;
    astro.status = "prêt";
    astro.fame = clamp(astro.fame + 18);
   }
  }
  p5Notify("espace", "🪂 « " + M.ship + " » est de retour sur " +
   "Terre après " + Math.round(M.totalDays / 365 * 10) / 10 +
   " années de voyage : " + M.crewNames.join(", ") +
   " sont des légendes vivantes. La base martienne, elle, " +
   "continue de vivre.", { page: "spatial" });
  p5Chronicle("mars-retour-" + M.id, "Le retour de Mars",
   "L'équipage de « " + M.ship + " » rentre après des années " +
   "d'absence. Les historiens ferment le chapitre martien — " +
   "provisoirement.");
  P.mars.mission = null;
 }
}

/* ---------- 76. Satellites espions et météo ultra-précise ---------- */

function p5DailySats() {
 const P = p5Ensure();
 const S = P.sats;
 /* Constellations étrangères. */
 if (p5Chance(0.004)) S.worldSpy++;
 if (p5Chance(0.005)) S.worldWeather++;
 const mySpy = S.mine.filter(s => s.type === "espion" &&
  s.health > 15);
 const myWeather = S.mine.filter(s => s.type === "météo" &&
  s.health > 15);
 S.intelBoost = clamp(mySpy.length * 9, 0, 45);
 S.forecast = clamp(58 + myWeather.length * 11 +
  p5Space().weather * 4 + p5ResearchLevel() * 1.5, 40, 99);
 /* Vieillissement et pannes. */
 for (const sat of S.mine) {
  sat.ageDays++;
  sat.health = clamp(sat.health - p5Between(0.01, 0.05) -
   (sat.ageDays > 1800 ? 0.05 : 0));
  if (sat.health <= 15 && !sat.warned) {
   sat.warned = true;
   p5Propose("espace", "🛰️ Ton satellite " + sat.type + " « " +
    sat.name + " » arrive en fin de vie (santé " +
    Math.round(sat.health) + " %) : le remplacer garde " +
    (sat.type === "espion" ? "tes yeux ouverts sur les rivaux" :
     "ta météo ultra-précise") + ", l'abandonner crée un trou.",
    "p5-remplacer-sat", "Remplacer le satellite",
    { ref: "sat-" + sat.id, satId: sat.id, cost: 14000000 },
    { page: "spatial" });
  }
 }
 S.mine = S.mine.filter(s => s.health > 2).slice(0, 30);
 /* Espions : renseignements réels pour les services secrets. */
 if (mySpy.length && g.pack4 && g.pack4.intel) {
  g.pack4.intel.counter = clamp(g.pack4.intel.counter + 0.02);
  if (p5Chance(0.008 * mySpy.length)) {
   const co = P.spaceRivals.companies.length
    ? p5Pick(P.spaceRivals.companies) : null;
   p5Notify("gouvernement", "🛰️ Tes satellites espions " +
    "repèrent " + (co ? "un lancement discret de " + co.name :
     "des mouvements militaires inhabituels chez un rival") +
    " : les services secrets sont prévenus avant tout le " +
    "monde, tensions mieux anticipées.", { page: "defense" });
   if (g.pack4.race) {
    g.pack4.race.index = clamp(g.pack4.race.index - 1.5);
   }
  }
 }
 /* Météo ultra-précise : récoltes, alertes, marchés. */
 if (myWeather.length) {
  if (g.pack3 && g.pack3.nature) {
   g.pack3.nature.harvest = clamp(g.pack3.nature.harvest + 0.03);
   if ((g.pack3.nature.flood > 55 || g.pack3.nature.drought > 55) &&
       p5Chance(0.05)) {
    g.pack3.nature.flood = clamp(g.pack3.nature.flood - 4);
    g.pack3.nature.drought = clamp(g.pack3.nature.drought - 4);
    p5Notify("ville", "🌦️ Météo ultra-précise : l'alerte " +
     "satellite permet d'évacuer et de protéger les récoltes " +
     "à temps (précision " + Math.round(S.forecast) +
     " %). Les pêcheurs et les agriculteurs bénissent tes " +
     "satellites.", { page: "nature" });
   }
  }
  if (p5Day() % 30 === 0) {
   const income = myWeather.length * random(60000, 160000);
   g.cash += income;
  }
 }
}

/* ---------- 79. Défense planétaire ---------- */

function p5SpawnThreat(force) {
 const P = p5Ensure();
 const D = P.defense;
 const threat = { id: D.nextThreatId++,
  name: p5Unique(() => p5Pick(P5_ASTEROID_A) + "-" +
   random(1000, 99999), "menace"),
  sizeM: force ? random(80, 420) : random(18, 380),
  probability: Math.round(p5Between(force ? 22 : 2,
   force ? 68 : 42) * 10) / 10,
  daysLeft: random(force ? 60 : 120, 720),
  totalDays: 0, status: "surveillée", deflected: false };
 threat.totalDays = threat.daysLeft;
 D.threats.unshift(threat);
 p5Notify("espace", "☄️ Défense planétaire : l'astéroïde " +
  threat.name + " (" + threat.sizeM + " m) croise la " +
  "trajectoire terrestre, probabilité d'impact estimée " +
  threat.probability + " % dans ~" + threat.daysLeft +
  " jours. Les télescopes du monde entier le suivent.",
  { urgent: threat.probability > 30, page: "spatial" });
 if (threat.probability > 18) {
  p5Propose("espace", "☄️ " + threat.name + " menace la Terre " +
   "(" + threat.probability + " %, " + threat.sizeM +
   " m, ~" + threat.daysLeft + " jours) : financer une " +
   "mission de déviation (impacteur cinétique) avec les " +
   "autres agences peut écarter le danger. Attendre rendra " +
   "la déviation plus dure et plus chère.",
   "p5-deviation", "Financer la déviation",
   { ref: "menace-" + threat.id, threatId: threat.id,
     cost: 45000000 }, { urgent: true, page: "spatial" });
 }
 return threat;
}
function p5DailyDefense() {
 const P = p5Ensure();
 const D = P.defense;
 /* Surveillance du ciel : plus de télescopes, plus de
    détections tôt — et moins de surprises. */
 D.telescopes = clamp(D.telescopes + D.programLevel * 0.01 +
  p5Between(-0.02, 0.05));
 if (p5Chance(0.0016 + D.telescopes * 0.00002) &&
     D.threats.filter(t => t.status === "surveillée").length < 4) {
  p5SpawnThreat(false);
 }
 for (const threat of D.threats.filter(t =>
      t.status === "surveillée")) {
  threat.daysLeft--;
  /* Les mesures affinent la probabilité, dans les deux sens. */
  threat.probability = clamp(threat.probability +
   p5Between(-0.7, 0.55) - D.telescopes * 0.002, 0, 96);
  if (threat.probability < 1.2 && threat.daysLeft > 30) {
   threat.status = "écartée";
   D.nearMisses++;
   p5Notify("espace", "☄️ Soulagement : " + threat.name +
    " passera au large de la Terre (probabilité tombée sous " +
    "1 %). La défense planétaire a fait son travail de " +
    "surveillance.", { page: "spatial" });
   continue;
  }
  if (threat.daysLeft <= 0) {
   if (threat.deflected || !p5Chance(threat.probability / 100)) {
    threat.status = threat.deflected ? "déviée" : "frôlée";
    D.nearMisses++;
    p5Notify("espace", "☄️ " + threat.name + " frôle la Terre " +
     "sans dommage" + (threat.deflected
      ? " grâce à la mission de déviation financée à temps" : "") +
     " : le ciel s'illumine une nuit, tout le monde filme.",
     { page: "spatial" });
   } else {
    threat.status = "impact";
    D.impacts++;
    const damage = Math.round(threat.sizeM *
     p5Between(60000, 220000));
    g.cash -= damage;
    g.happiness = clamp(g.happiness - 7);
    g.reputation = clamp(g.reputation - 3);
    if (g.pack4 && g.pack4.reconstruction) {
     g.pack4.reconstruction.damage = clamp(
      g.pack4.reconstruction.damage + threat.sizeM / 14);
    }
    if (g.pack3) {
     for (const q of g.pack3.quartiers || []) {
      q.mood = clamp(q.mood - 6);
     }
    }
    p5Notify("espace", "💥 IMPACT de " + threat.name + " (" +
     threat.sizeM + " m) : dégâts estimés " + money(damage) +
     ", quartiers secoués, reconstruction à lancer. La " +
     "défense planétaire n'était pas un luxe.",
     { urgent: true, page: "spatial" });
    p5Chronicle("impact-" + threat.id,
     "Le jour où le ciel est tombé",
     threat.name + " frappe la Terre. Les historiens racontent " +
     "la solidarité des quartiers et la reconstruction menée " +
     "sous " + (g.player || "Samuel") + ".");
   }
  }
 }
 D.threats = D.threats.slice(0, 16);
}

/* ---------- 80. Entreprises spatiales concurrentes ---------- */

function p5DailySpaceRivals() {
 const P = p5Ensure();
 const R = P.spaceRivals;
 /* Concurrence = lancements moins chers pour tout le monde. */
 const totalRockets = R.companies.reduce((s, c) =>
  s + c.rockets, 0) + p5Space().rockets;
 R.launchPriceIndex = clamp(118 - totalRockets * 1.6, 45, 130);
 for (const co of R.companies) {
  const speed = co.ambition === "agressive" ? 1.5
   : co.ambition === "visionnaire" ? 1.25
   : co.ambition === "prudente" ? 0.7 : 1;
  co.progress = clamp(co.progress +
   p5Between(0.05, 0.34) * speed *
   (0.6 + co.funding / 300000000), 0, 100);
  co.funding = Math.max(0, co.funding +
   Math.round(p5Between(-400000, 1400000)));
  if (co.progress >= 100 &&
      co.milestoneIdx < P5_MILESTONES.length) {
   const milestone = P5_MILESTONES[co.milestoneIdx];
   co.milestoneIdx++;
   co.progress = random(4, 26);
   co.rockets += milestone.includes("fusée") ? 2 : 1;
   co.reputation = clamp(co.reputation + random(4, 10));
   P.stats.rivalMilestones++;
   const ahead = (milestone.includes("équipage") &&
     !P.astronauts.roster.length) ||
    (milestone.includes("lunaire") && !P.colony.founded) ||
    (milestone.includes("martienne") && !P.mars.mission &&
     !P.mars.landed) ||
    (milestone.includes("astéroïde") &&
     !P.mining.operations.length);
   p5Notify("espace", "🚀 " + co.name + " (PDG " + co.ceo +
    (co.backer ? ", soutenue par " + co.backer : "") +
    ") réussit : " + milestone + "." + (ahead
     ? " Ils te devancent sur ce terrain — à toi de répondre."
     : " La course spatiale continue, le public adore."),
    { page: "spatial" });
   if (ahead && p5Chance(0.5)) {
    g.reputation = clamp(g.reputation - 1);
   }
  }
  /* Faillite ou rachat : le marché spatial bouge. */
  if (co.funding <= 0 && R.companies.length > 3) {
   co.funding = Math.round(p5Between(30000000, 120000000));
   co.ceo = p5PersonName();
   co.name = p5Unique(() => p5Pick(P5_COMPANY_A) + " " +
    p5Pick(P5_COMPANY_B), "entreprise-spatiale");
   co.milestoneIdx = Math.max(0, co.milestoneIdx - 1);
   p5Notify("espace", "🚀 Rachat dans le spatial : une " +
    "entreprise en difficulté renaît sous le nom " + co.name +
    " (nouveau PDG " + co.ceo + "). Le secteur ne dort jamais.",
    { page: "spatial" });
  }
 }
 if (R.companies.length < 6 && p5Chance(0.0018)) {
  const co = p5MakeSpaceCompany();
  R.companies.push(co);
  p5Notify("espace", "🚀 Nouvelle entreprise spatiale : " +
   co.name + " (PDG " + co.ceo + ", ambition " + co.ambition +
   "). Encore un concurrent pour les contrats et la gloire.",
   { page: "spatial" });
 }
 /* Contrats de lancement pour l'agence de Samuel. */
 if (p5Agency() && p5Day() % 30 === 0) {
  const attractiveness = p5Space().prestige / 4 +
   (p5Station() ? 18 : 0) + P.astronauts.heroes.length * 6 -
   R.companies.reduce((s, c) => s + c.milestoneIdx, 0);
  if (attractiveness > 8) {
   const income = Math.round(attractiveness *
    p5Between(60000, 180000));
   g.cash += income;
   R.contracts++;
   R.contractIncome += income;
   p5Notify("entreprise", "🚀 Contrats de lancement remportés " +
    "par ton agence : " + money(income) +
    " ce mois-ci. Ton prestige spatial se monnaye.",
    { page: "spatial" });
  }
 }
}

/* ---------- 91. Cinéma, sagas, stars, festivals, prix ---------- */

function p5DailyCinema() {
 const P = p5Ensure();
 const C = P.cinema;
 /* Les studios rivaux produisent sans Samuel. */
 for (const studio of C.studios.filter(s =>
      s.owner === "concurrent")) {
  const active = C.films.filter(f => f.studioId === studio.id &&
   f.stage === "production").length;
  if (!active && p5Chance(0.02)) {
   const film = p5MakeFilm(studio);
   film.progress = 0;
   C.films.unshift(film);
   p5Notify("vie", "🎬 " + studio.name + " lance le tournage " +
    "de « " + film.title + " » (" + film.genre + ", avec " +
    film.star + "). Les affiches fleurissent dans les quartiers.",
    { page: "culture" });
  }
 }
 for (const film of C.films) {
  if (film.stage === "production") {
   film.progress = clamp(film.progress + p5Between(0.7, 1.9));
   if (film.progress >= 100) {
    film.stage = "en salle";
    film.releaseDay = p5Day();
    film.critics = clamp(Math.round(film.quality *
     p5Between(0.7, 1.2) + film.marketing * 0.15));
    film.dailyBox = Math.round(film.budget *
     p5Between(0.012, 0.05) * (0.5 + film.critics / 70) *
     (1 + p5Buzz() / 160));
    P.stats.filmsReleased++;
    const studio = C.studios.find(s => s.id === film.studioId);
    if (studio) studio.filmsDone++;
    const star = C.stars.find(s => s.name === film.star);
    if (star) {
     star.films++;
     star.fame = clamp(star.fame +
      (film.critics > 65 ? random(4, 11) : random(-3, 2)));
    }
    p5Notify("vie", "🎬 Sortie de « " + film.title + " » (" +
     film.genre + ", " + film.studioName + ", avec " +
     film.star + ") : critiques " + film.critics +
     "/100, files d'attente devant les cinémas.",
     { page: "culture" });
    if (film.owner === "samuel" && film.critics > 78) {
     p5Chronicle("film-" + film.id,
      "Le triomphe de « " + film.title + " »",
      "Le film « " + film.title + " » de ton studio conquiert " +
      "critiques et public (" + film.critics + "/100). Les " +
      "historiens culturels datent de là ton entrée dans le " +
      "cinéma national.");
    }
   }
  } else if (film.stage === "en salle") {
   const age = p5Day() - film.releaseDay;
   const decay = Math.max(0.04, 1 - age / 110);
   const today = Math.round(film.dailyBox * decay *
    p5Between(0.75, 1.3));
   film.boxOffice += today;
   if (film.owner === "samuel") {
    g.cash += Math.round(today * 0.55);
    P.stats.boxOffice += today;
   }
   if (age > 120 || today < film.budget * 0.0006) {
    film.stage = "terminé";
    const hit = film.boxOffice > film.budget * 2.4;
    const flop = film.boxOffice < film.budget * 0.55;
    p5Notify("vie", "🎬 Fin d'exploitation de « " + film.title +
     " » : " + money(film.boxOffice) + " au box-office pour " +
     money(film.budget) + " de budget" +
     (hit ? " — un triomphe, la saga peut continuer." :
      flop ? " — un échec que le studio devra digérer." :
      " — un résultat honnête."), { page: "culture" });
    if (hit) {
     g.happiness = clamp(g.happiness + 1.2);
     /* Saga : suite générée, jamais écrite d'avance. */
     const studio = C.studios.find(s => s.id === film.studioId);
     if (studio && p5Chance(0.75)) {
      const sequel = p5MakeFilm(studio);
      sequel.title = p5Unique(() => film.parentTitle ||
       film.title, "saga") === film.title
       ? film.title + " " + (film.saga + 1)
       : film.title + " " + (film.saga + 1);
      sequel.parentTitle = film.parentTitle || film.title;
      sequel.saga = film.saga + 1;
      sequel.genre = film.genre;
      sequel.star = film.star;
      sequel.budget = Math.round(film.budget * p5Between(1.15, 1.7));
      sequel.quality = clamp(film.quality + random(-12, 10));
      sequel.progress = 0;
      C.films.unshift(sequel);
      p5Notify("vie", "🎬 Saga : « " + sequel.title +
       " » entre en production chez " + studio.name +
       ", avec " + sequel.star + ". Les fans comptent déjà " +
       "les jours.", { page: "culture" });
     }
    }
    if (film.owner === "samuel" && flop) {
     p5Propose("entreprise", "🎬 Ton film « " + film.title +
      " » a déçu (" + money(film.boxOffice) + " pour " +
      money(film.budget) + ") : relancer le studio avec une " +
      "campagne et un nouveau projet, ou laisser passer " +
      "l'orage ?", "p5-relance-cinema", "Relancer le studio",
      { ref: "film-" + film.id, cost: 1800000 },
      { page: "culture" });
    }
   }
  }
 }
 C.films = C.films.slice(0, 40);
 /* Stars : vie publique, scandales, nouvelles têtes. */
 for (const star of C.stars) {
  star.fame = clamp(star.fame + p5Between(-0.12, 0.14));
  if (p5Chance(0.0012)) {
   star.fame = clamp(star.fame - random(5, 14));
   if (g.pack3) {
    g.pack3.press.pressure = clamp(g.pack3.press.pressure + 2);
   }
   p5Notify("vie", "⭐ Scandale autour de " + star.name +
    " : les journaux s'en donnent à cœur joie, son prochain " +
    "film fera quand même salle comble.", { page: "culture" });
  }
 }
 if (C.stars.length < 12 && p5Chance(0.004)) {
  const star = p5MakeStar();
  star.fame = random(18, 45);
  C.stars.push(star);
  p5Notify("vie", "⭐ Nouvelle star repérée : " + star.name +
   ", les castings se l'arrachent déjà.", { page: "culture" });
 }
 /* Festival : prix, palmarès, tourisme culturel. */
 if (p5Day() >= C.festival.nextDay) {
  C.festival.nextDay = p5Day() + random(170, 210);
  const candidates = C.films.filter(f =>
   f.stage !== "production" && f.critics > 0);
  const winner = candidates.length
   ? [...candidates].sort((a, b) =>
      b.critics + b.boxOffice / 1000000 -
      (a.critics + a.boxOffice / 1000000))[0] : null;
  const bestStar = C.stars.length
   ? [...C.stars].sort((a, b) => b.fame - a.fame)[0] : null;
  const record = { day: p5Day(),
   film: winner ? winner.title : "aucun film",
   studio: winner ? winner.studioName : "",
   star: bestStar ? bestStar.name : "" };
  C.festival.history.unshift(record);
  C.festival.history = C.festival.history.slice(0, 12);
  if (winner) {
   const studio = C.studios.find(s => s.id === winner.studioId);
   if (studio) {
    studio.awards++;
    studio.reputation = clamp(studio.reputation + 6);
   }
   if (winner.owner === "samuel") {
    P.stats.awards++;
    g.reputation = clamp(g.reputation + 4);
    g.cash += random(800000, 3000000);
    p5Chronicle("festival-" + p5Day(), "Un prix au festival",
     "« " + winner.title + " » remporte le grand prix du " +
     "festival. Les historiens notent les larmes de l'équipe " +
     "et le discours de " + (g.player || "Samuel") + ".");
   }
  }
  if (bestStar) bestStar.awards++;
  g.happiness = clamp(g.happiness + 1.5);
  P.museums.tourists += random(4000, 22000);
  p5Notify("vie", "🏆 Festival du cinéma : grand prix pour « " +
   record.film + " » (" + record.studio + "), prix " +
   "d'interprétation pour " + record.star +
   ". Tapis rouge, touristes, quartiers en fête.",
   { page: "culture" });
 }
}

/* ---------- 92. Musique, artistes signés, tubes, tournées ---------- */

function p5DailyMusic() {
 const P = p5Ensure();
 const M = P.music;
 /* Nouveaux titres des artistes (signés ou concurrents). */
 for (const artist of M.artists) {
  artist.fame = clamp(artist.fame + p5Between(-0.1, 0.16));
  artist.fans = Math.max(1000, Math.round(artist.fans *
   (1 + p5Between(-0.001, 0.003) + artist.fame / 90000)));
  const recent = M.songs.some(s => s.artistId === artist.id &&
   p5Day() - s.releaseDay < 45);
  if (!recent && p5Chance(artist.owner === "samuel" ? 0.03 : 0.016)) {
   const song = p5MakeSong(artist);
   song.releaseDay = p5Day();
   song.streams = Math.round(artist.fans * p5Between(0.02, 0.2));
   M.songs.unshift(song);
   P.stats.songsReleased++;
   p5Notify("vie", "🎵 Nouveau titre : « " + song.title + " » de " +
    artist.name + " (" + artist.style + ")" +
    (artist.owner === "samuel" ? ", ton artiste signé" : "") +
    ". Les radios et les taxis le passent déjà en boucle.",
    { page: "culture" });
  }
  /* Tournées : villes, salles, revenus, fatigue. */
  if (artist.touringUntil <= p5Day() && artist.fame > 42 &&
      p5Chance(0.006)) {
   artist.touringUntil = p5Day() + random(21, 70);
   const tour = { artistId: artist.id, artistName: artist.name,
    owner: artist.owner, untilDay: artist.touringUntil,
    cities: random(4, 14), revenue: 0 };
   M.tours.unshift(tour);
   p5Notify("vie", "🎤 " + artist.name + " part en tournée (" +
    tour.cities + " villes) : les billets s'arrachent, les " +
    "quartiers fredonnent ses refrains.", { page: "culture" });
  }
 }
 for (const tour of M.tours.filter(t => t.untilDay > p5Day())) {
  const artist = M.artists.find(a => a.id === tour.artistId);
  const daily = Math.round((artist ? artist.fans : 50000) *
   p5Between(0.004, 0.014));
  tour.revenue += daily;
  if (tour.owner === "samuel") {
   g.cash += Math.round(daily * 0.5);
   P.stats.musicRevenue += Math.round(daily * 0.5);
  }
  if (artist) artist.morale = clamp(artist.morale +
   p5Between(-0.25, 0.18));
 }
 M.tours = M.tours.slice(0, 16);
 /* Charts et streams : les tubes montent, puis retombent. */
 for (const song of M.songs) {
  const age = p5Day() - song.releaseDay;
  const artist = M.artists.find(a => a.id === song.artistId);
  const base = (artist ? artist.fans : 40000) *
   (song.quality / 900) * Math.max(0.05, 1 - age / 150);
  song.dailyStreams = Math.round(base * p5Between(0.7, 1.35) *
   (1 + p5Buzz() / 220));
  song.streams += song.dailyStreams;
  if (song.owner === "samuel") {
   const income = Math.round(song.dailyStreams * 0.9);
   g.cash += income;
   P.stats.musicRevenue += income;
  }
  if (!song.hit && song.streams > 4000000 && song.quality > 62) {
   song.hit = true;
   P.stats.hits++;
   if (artist) {
    artist.hits++;
    artist.fame = clamp(artist.fame + 12);
    artist.fans = Math.round(artist.fans * 1.18);
   }
   g.happiness = clamp(g.happiness + 1.4);
   p5Notify("vie", "🔥 TUBE : « " + song.title + " » de " +
    song.artistName + " dépasse les " +
    (song.streams / 1000000).toFixed(1) +
    " millions d'écoutes. On l'entend dans tous les marchés, " +
    "tous les taxis, toutes les fêtes.", { page: "culture" });
   if (song.owner === "samuel") {
    p5Chronicle("tube-" + song.id,
     "Le tube « " + song.title + " »",
     "« " + song.title + " » de " + song.artistName +
     ", artiste signé par ton label, devient l'hymne de " +
     "l'année. Les historiens culturels le citent en exemple.");
   }
  }
 }
 const chart = [...M.songs].sort((a, b) =>
  b.dailyStreams - a.dailyStreams);
 chart.forEach((song, i) => { song.chart = i + 1; });
 M.songs = M.songs.filter(s => p5Day() - s.releaseDay < 400)
  .slice(0, 40);
 /* Scandale d'artiste signé : décision au centre. */
 const mine = M.artists.filter(a => a.owner === "samuel");
 if (mine.length && p5Chance(0.004)) {
  const artist = p5Pick(mine);
  artist.fame = clamp(artist.fame - 6);
  p5Propose("entreprise", "🎵 " + artist.name + ", ton artiste " +
   "signé, dérape en public et les sponsors s'inquiètent : " +
   "campagne d'apaisement et excuses publiques, ou laisser " +
   "la polémique nourrir les écoutes ?",
   "p5-scandale-artiste", "Apaiser et protéger l'artiste",
   { ref: "artiste-" + artist.id + "-" +
     Math.floor(p5Day() / 90), artistId: artist.id,
     cost: 700000 }, { page: "culture" });
 }
 if (M.artists.length < 14 && p5Chance(0.004)) {
  const artist = p5MakeArtist("concurrent");
  artist.fame = random(10, 40);
  M.artists.push(artist);
  p5Notify("vie", "🎵 Nouveau talent repéré : " + artist.name +
   " (" + artist.style + "). Les labels tournent déjà autour.",
   { page: "culture" });
 }
}

/* ---------- 93. Sport, ligues, transferts, supporters, paris ---------- */

function p5DailySport() {
 const P = p5Ensure();
 const S = P.sport;
 /* Journée de championnat chaque semaine de jeu. */
 if (p5Day() >= S.nextMatchDay) {
  S.nextMatchDay = p5Day() + 7;
  S.round++;
  const clubs = [...S.clubs].sort(() => Math.random() - 0.5);
  const results = [];
  for (let i = 0; i + 1 < clubs.length; i += 2) {
   const home = clubs[i], away = clubs[i + 1];
   const homeGoals = Math.max(0, Math.round(
    p5Between(-0.6, 2.6) + (home.strength - away.strength) / 28 +
    0.35));
   const awayGoals = Math.max(0, Math.round(
    p5Between(-0.7, 2.3) + (away.strength - home.strength) / 28));
   home.goalsFor += homeGoals; home.goalsAgainst += awayGoals;
   away.goalsFor += awayGoals; away.goalsAgainst += homeGoals;
   if (homeGoals > awayGoals) {
    home.wins++; home.points += 3; away.losses++;
    home.morale = clamp(home.morale + 4);
    away.morale = clamp(away.morale - 3);
   } else if (awayGoals > homeGoals) {
    away.wins++; away.points += 3; home.losses++;
    away.morale = clamp(away.morale + 4);
    home.morale = clamp(home.morale - 3);
   } else {
    home.draws++; away.draws++;
    home.points++; away.points++;
   }
   home.fans = Math.max(2000, Math.round(home.fans *
    (1 + p5Between(-0.004, 0.009))));
   away.fans = Math.max(2000, Math.round(away.fans *
    (1 + p5Between(-0.004, 0.009))));
   results.push(home.name + " " + homeGoals + "-" + awayGoals +
    " " + away.name);
   /* Buteurs nommés. */
   const scorers = S.players.filter(p =>
    (p.clubId === home.id || p.clubId === away.id) &&
    p.position !== "gardien");
   for (let goal = 0; goal < homeGoals + awayGoals; goal++) {
    if (scorers.length) p5Pick(scorers).goals++;
   }
   P.stats.matchesPlayed++;
  }
  const leader = [...S.clubs].sort((a, b) =>
   b.points - a.points)[0];
  S.supporters = clamp(S.supporters + p5Between(-2.5, 3) +
   (S.sponsoredClubId ? 0.4 : 0));
  g.happiness = clamp(g.happiness +
   (S.supporters > 62 ? 0.35 : S.supporters < 38 ? -0.3 : 0));
  p5Notify("vie", "⚽ Ligue, journée " + S.round + " : " +
   results.slice(0, 3).join(" · ") + ". Leader : " +
   leader.name + " (" + leader.points + " pts). Les " +
   "supporters chantent jusqu'à la nuit.", { page: "culture" });
  /* Sponsor : visibilité réelle pour les marques de Samuel. */
  if (S.sponsoredClubId) {
   const club = S.clubs.find(c => c.id === S.sponsoredClubId);
   if (club) {
    const income = Math.round(club.fans * p5Between(0.5, 1.6));
    g.cash += income;
    g.reputation = clamp(g.reputation + 0.25);
   }
  }
  /* Paris en cours réglés sur la journée. */
  for (const bet of S.bets.filter(b => b.status === "en cours")) {
   const club = S.clubs.find(c => c.id === bet.clubId);
   const won = club && results.some(r =>
    r.startsWith(club.name) &&
    parseInt(r.split(" ").slice(-1)[0].split("-")[0], 10) >
    parseInt(r.split(" ").slice(-1)[0].split("-")[1], 10));
   bet.status = won ? "gagné" : "perdu";
   if (won) {
    const gain = Math.round(bet.stake * bet.odds);
    g.cash += gain;
    P.stats.betsWon++;
    p5Notify("vie", "🎲 Pari gagné sur " + bet.clubName +
     " : " + money(gain) + " pour " + money(bet.stake) +
     " misés. Le jeu reste un jeu — les petites mises, " +
     "jamais le budget du mois.", { page: "culture" });
   } else {
    P.stats.betsLost++;
    p5Notify("vie", "🎲 Pari perdu sur " + bet.clubName + " (" +
     money(bet.stake) + ") : le football ne doit rien à " +
     "personne. Petites mises, tête froide.", { page: "culture" });
   }
  }
  S.bets = S.bets.slice(0, 20);
  /* Fin de saison : champion, fête, remise à zéro. */
  if (S.round >= 14) {
   const champion = [...S.clubs].sort((a, b) =>
    b.points - a.points ||
    (b.goalsFor - b.goalsAgainst) -
    (a.goalsFor - a.goalsAgainst))[0];
   p5Notify("vie", "🏆 CHAMPION : " + champion.name + " (" +
    champion.city + ") remporte la ligue saison " + S.season +
    " ! Fête immense dans les quartiers, les supporters " +
    "ne dorment pas.", { page: "culture" });
   if (S.sponsoredClubId === champion.id) {
    g.reputation = clamp(g.reputation + 5);
    g.cash += random(2000000, 6000000);
    p5Chronicle("champion-" + S.season,
     "Le titre de " + champion.name,
     "Le club sponsorisé par tes marques, " + champion.name +
     ", est champion. Les historiens notent la photo : toi, " +
     "le trophée, et tout un peuple derrière.");
   }
   S.season++;
   S.round = 0;
   for (const club of S.clubs) {
    club.points = 0; club.wins = 0; club.draws = 0;
    club.losses = 0; club.goalsFor = 0; club.goalsAgainst = 0;
    club.strength = clamp(club.strength + random(-6, 6), 30, 94);
   }
  }
 }
 /* Transferts : marché vivant, joueurs qui bougent. */
 if (p5Chance(0.02) && S.players.length) {
  const player = p5Pick(S.players);
  const from = S.clubs.find(c => c.id === player.clubId);
  const to = p5Pick(S.clubs.filter(c => c.id !== player.clubId));
  if (from && to && to.budget > player.value * 0.4) {
   const fee = Math.round(player.value * p5Between(0.7, 1.6));
   to.budget -= fee;
   from.budget += fee;
   player.clubId = to.id;
   player.clubName = to.name;
   player.value = Math.round(player.value * p5Between(0.9, 1.25));
   to.strength = clamp(to.strength + (player.rating - 65) / 18,
    30, 94);
   from.strength = clamp(from.strength - (player.rating - 65) / 24,
    30, 94);
   S.transfers.unshift({ day: p5Day(), player: player.name,
    from: from.name, to: to.name, fee });
   S.transfers = S.transfers.slice(0, 24);
   P.stats.transfersDone++;
   p5Notify("vie", "⚽ Transfert : " + player.name + " (" +
    player.position + ", " + player.age + " ans) quitte " +
    from.name + " pour " + to.name + " contre " + money(fee) +
    ". Les supporters débattent déjà du prix.",
    { page: "culture" });
  }
 }
 /* Jeunes talents qui percent. */
 if (S.players.length < 60 && p5Chance(0.006)) {
  const club = p5Pick(S.clubs);
  const player = p5MakePlayer(club);
  player.age = random(16, 20);
  player.rating = random(58, 86);
  S.players.push(player);
  p5Notify("vie", "⚽ Pépite repérée : " + player.name + " (" +
   player.age + " ans, " + player.position + ") signe chez " +
   club.name + ". Tout le quartier le connaît déjà.",
   { page: "culture" });
 }
 for (const player of S.players) {
  player.rating = clamp(player.rating + p5Between(-0.03, 0.05),
   35, 97);
  if (p5Day() % 365 === 0) player.age++;
 }
 S.players = S.players.filter(p => p.age < 40).slice(0, 80);
}

/* ---------- 96. Studio de jeux vidéo, communauté ---------- */

function p5DailyGames() {
 const P = p5Ensure();
 const G = P.games;
 for (const studio of G.studios.filter(s =>
      s.owner === "concurrent")) {
  const active = G.titles.filter(t => t.studioId === studio.id &&
   t.stage === "développement").length;
  if (!active && p5Chance(0.018)) {
   const game = p5MakeGame(studio);
   game.progress = 0;
   G.titles.unshift(game);
   p5Notify("vie", "🎮 " + studio.name + " annonce « " +
    game.title + " » (" + game.genre + ") : la communauté " +
    "des joueurs spécule déjà sur la date de sortie.",
    { page: "culture" });
  }
 }
 let community = 0;
 for (const game of G.titles) {
  if (game.stage === "développement") {
   game.progress = clamp(game.progress + p5Between(0.6, 1.7));
   if (game.progress >= 100) {
    game.stage = "en ligne";
    game.releaseDay = p5Day();
    game.reviews = clamp(Math.round(game.quality *
     p5Between(0.7, 1.2)));
    game.players = Math.round(p5Between(8000, 900000) *
     (0.4 + game.reviews / 80));
    P.stats.gamesReleased++;
    const studio = G.studios.find(s => s.id === game.studioId);
    if (studio) {
     studio.gamesDone++;
     studio.reputation = clamp(studio.reputation +
      (game.reviews > 70 ? 5 : -3));
    }
    p5Notify("vie", "🎮 Sortie de « " + game.title + " » (" +
     game.genre + ", " + game.studioName + ") : notes " +
     game.reviews + "/100, " +
     game.players.toLocaleString("fr-FR") +
     " joueurs dès le lancement.", { page: "culture" });
    if (game.owner === "samuel" && game.reviews > 80) {
     p5Chronicle("jeu-" + game.id,
      "Le succès de « " + game.title + " »",
      "Ton studio sort « " + game.title + " », acclamé par " +
      "les joueurs (" + game.reviews + "/100). Les historiens " +
      "du numérique retiennent la date.");
    }
   }
  } else if (game.stage === "en ligne") {
   const age = p5Day() - game.releaseDay;
   const drift = p5Between(-0.012, 0.016) +
    (game.reviews - 60) / 9000 - age / 90000;
   game.players = Math.max(0, Math.round(game.players *
    (1 + drift)));
   game.dailyPlayers = Math.round(game.players *
    p5Between(0.12, 0.3));
   community += game.players;
   const revenue = Math.round(game.dailyPlayers *
    p5Between(6, 22));
   game.revenue += revenue;
   if (game.owner === "samuel") {
    g.cash += revenue;
    P.stats.gameRevenue += revenue;
   }
   /* Communauté : événements, toxicité, modération. */
   game.toxicity = clamp(game.toxicity + p5Between(-0.25, 0.3));
   if (game.owner === "samuel" && game.toxicity > 62 &&
       p5Chance(0.05)) {
    p5Propose("entreprise", "🎮 La communauté de « " +
     game.title + " » devient toxique (" +
     Math.round(game.toxicity) + "/100) : modérateurs, " +
     "charte claire et sanctions peuvent sauver l'ambiance " +
     "— et les joueurs qui partent en silence.",
     "p5-moderation-jeu", "Renforcer la modération",
     { ref: "jeu-" + game.id + "-" + Math.floor(p5Day() / 90),
       gameId: game.id, cost: 600000 }, { page: "culture" });
   }
   if (p5Chance(0.004)) {
    game.players = Math.round(game.players * p5Between(1.04, 1.16));
    p5Notify("vie", "🎮 Événement communautaire sur « " +
     game.title + " » : tournoi, contenu créé par les " +
     "joueurs, " + game.players.toLocaleString("fr-FR") +
     " joueurs actifs. La communauté fait vivre le jeu.",
     { page: "culture" });
   }
   if (game.players < 400 && age > 180) {
    game.stage = "terminé";
    p5Notify("vie", "🎮 « " + game.title + " » ferme ses " +
     "serveurs après " + money(game.revenue) +
     " de revenus : les joueurs se disent au revoir, une " +
     "page se tourne.", { page: "culture" });
   }
  }
 }
 G.community = community;
 G.titles = G.titles.slice(0, 36);
}

/* ---------- 97. Influenceurs sponsorisés par tes marques ---------- */

function p5DailyInfluencers() {
 const P = p5Ensure();
 const I = P.influencers;
 for (const inf of I.people) {
  inf.followers = Math.max(5000, Math.round(inf.followers *
   (1 + p5Between(-0.0015, 0.004) + inf.engagement / 60000)));
  inf.engagement = clamp(inf.engagement + p5Between(-0.25, 0.25));
  if (p5Chance(0.0016)) {
   inf.scandals++;
   inf.followers = Math.round(inf.followers * p5Between(0.86, 0.96));
   inf.authenticity = clamp(inf.authenticity - random(4, 12));
   if (g.pack3) {
    g.pack3.social.buzz = clamp(g.pack3.social.buzz + 4);
   }
   p5Notify("vie", "📱 Polémique autour de " + inf.name + " (" +
    inf.niche + ", " + inf.followers.toLocaleString("fr-FR") +
    " abonnés) : les marques partenaires retiennent leur " +
    "souffle, les commentaires brûlent.", { page: "culture" });
   const active = I.campaigns.find(c =>
    c.influencerId === inf.id && c.stage === "en cours");
   if (active) {
    p5Propose("entreprise", "📱 " + inf.name + ", qui " +
     "sponsorise ta marque « " + active.productName +
     " », est au cœur d'une polémique : couper la campagne " +
     "protège ton image, la maintenir peut retourner le buzz " +
     "en ventes. À toi de trancher.",
     "p5-crise-influenceur", "Couper la campagne proprement",
     { ref: "campagne-" + active.id, campaignId: active.id,
       cost: 300000 }, { page: "culture" });
   }
  }
 }
 if (I.people.length < 14 && p5Chance(0.004)) {
  const inf = p5MakeInfluencer();
  inf.followers = Math.round(p5Between(20000, 500000));
  I.people.push(inf);
  p5Notify("vie", "📱 Nouvel influenceur qui monte : " + inf.name +
   " (" + inf.niche + ", " +
   inf.followers.toLocaleString("fr-FR") +
   " abonnés). Les marques du pays le courtisent déjà.",
   { page: "culture" });
 }
 /* Campagnes de Samuel : ventes et réputation réelles. */
 for (const campaign of I.campaigns.filter(c =>
      c.stage === "en cours")) {
  campaign.daysLeft--;
  const inf = I.people.find(x => x.id === campaign.influencerId);
  const product = p5Products().find(p =>
   p.name === campaign.productName);
  const reach = inf ? inf.followers * inf.engagement / 100 *
   inf.authenticity / 100 : 20000;
  const sales = Math.round(reach * p5Between(0.0004, 0.0016));
  campaign.sales += sales;
  if (product) {
   product.sold = p5Num(product.sold) + sales;
   product.last = p5Num(product.last) + sales;
   product.stock = Math.max(0, p5Num(product.stock) - sales);
   g.cash += Math.round(sales * p5Num(product.price, 1000) * 0.8);
  } else {
   g.cash += Math.round(sales * 700);
  }
  if (campaign.daysLeft <= 0) {
   campaign.stage = "terminée";
   P.stats.campaignsDone++;
   if (inf) inf.campaigns++;
   const roi = campaign.sales > campaign.cost / 900;
   g.reputation = clamp(g.reputation + (roi ? 1.6 : -0.6));
   if (g.pack3) {
    g.pack3.social.buzz = clamp(g.pack3.social.buzz +
     (roi ? 5 : 1));
   }
   p5Notify("entreprise", "📱 Campagne terminée : " +
    campaign.influencerName + " × « " + campaign.productName +
    " » = " + campaign.sales.toLocaleString("fr-FR") +
    " ventes attribuées pour " + money(campaign.cost) +
    " investis" + (roi ? ". Le sponsoring paie." :
    ". Résultat décevant, on choisira mieux la prochaine fois."),
    { page: "culture" });
  }
 }
 I.campaigns = I.campaigns.slice(0, 24);
}

/* ---------- 98. Université, génies, monde attiré ---------- */

function p5DailyUniversity() {
 const P = p5Ensure();
 const U = P.university;
 const hasBuilding = Array.isArray(g.city && g.city.lots) &&
  g.city.lots.includes("university");
 const quality = U.faculties.length
  ? U.faculties.reduce((s, f) => s + f.level, 0) /
    U.faculties.length : 45;
 U.attractiveness = clamp(quality * 0.7 + U.chairs * 3 +
  P.stats.breakthroughs * 1.2 + (hasBuilding ? 10 : 0) +
  g.reputation * 0.15);
 U.ranking = Math.max(18, Math.round(620 -
  U.attractiveness * 5.4 - U.chairs * 14));
 U.foreignShare = clamp(3 + U.attractiveness / 6, 2, 42);
 U.students = Math.max(2000, Math.round(U.students *
  (1 + p5Between(-0.0004, 0.0012) +
   (hasBuilding ? 0.0004 : 0))));
 for (const faculty of U.faculties) {
  faculty.level = clamp(faculty.level + p5Between(-0.04, 0.07) +
   U.chairs * 0.002);
  faculty.students = Math.max(120, Math.round(faculty.students *
   (1 + p5Between(-0.001, 0.002))));
 }
 /* Un génie émerge : quartiers, familles, hasard de la vie. */
 if (p5Chance(0.005 + quality / 9000) && U.geniuses.length < 24) {
  const genius = p5MakeGenius();
  U.geniuses.unshift(genius);
  P.stats.geniusesFormed++;
  p5Notify("ville", "🎓 Génie repéré à " + U.name + " : " +
   genius.name + " (" + genius.age + " ans, " + genius.field +
   ", venu de " + genius.origin + "). Les universités du " +
   "monde entier lui écrivent déjà.", { page: "culture" });
  if (genius.brilliance > 93) {
   p5Propose("ville", "🎓 " + genius.name + " (" + genius.field +
    ", brillance " + genius.brilliance + "/100) risque de " +
    "partir à l'étranger : une bourse et un laboratoire à " +
    U.name + " peuvent le garder au pays — et changer son " +
    "avenir scientifique.", "p5-bourse-genie",
    "Financer sa bourse et son labo",
    { ref: "genie-" + genius.id, geniusId: genius.id,
      cost: 1600000 }, { page: "culture" });
  }
 }
 /* Percées scientifiques : recherche, brevets, prestige. */
 for (const genius of U.geniuses) {
  genius.fame = clamp(genius.fame + p5Between(-0.08, 0.14));
  if (p5Chance(0.0022 * genius.brilliance / 80)) {
   genius.breakthroughs++;
   U.breakthroughs++;
   P.stats.breakthroughs++;
   if (g.world && g.world.research) {
    g.world.research.points += random(60, 220);
   }
   g.reputation = clamp(g.reputation + 1.8);
   const discovery = p5Unique(() => p5Pick([
    "un filtre d'eau bon marché pour les quartiers",
    "un panneau solaire flexible et réparable sur place",
    "un diagnostic médical par téléphone",
    "une semence résistante à la sécheresse",
    "un algorithme qui préserve les langues locales",
    "une batterie au sel marin",
    "un ciment fait de coquillages recyclés"]), "decouverte");
   p5Notify("ville", "🔬 Percée à " + U.name + " : " +
    genius.name + " (" + genius.field + ") présente " +
    discovery + ". La presse scientifique mondiale en parle, " +
    "les étudiants étrangers affluent.", { page: "culture" });
   p5Chronicle("percee-" + genius.id + "-" + genius.breakthroughs,
    "La percée de " + genius.name,
    genius.name + " présente " + discovery + " à " + U.name +
    ". Les historiens des sciences notent que l'université " +
    "soutenue sous " + (g.player || "Samuel") +
    " attire désormais le monde entier.");
  }
 }
 U.geniuses = U.geniuses.slice(0, 24);
 /* Étudiants étrangers : tourisme, loyers, vie des quartiers. */
 if (p5Day() % 30 === 0) {
  const foreign = Math.round(U.students * U.foreignShare / 100);
  const income = Math.round(foreign * p5Between(220, 640));
  g.cash += Math.round(income * 0.35);
  P.museums.tourists += Math.round(foreign * 0.4);
  if (foreign > 2500 && p5Chance(0.4)) {
   p5Notify("ville", "🎓 " + U.name + " attire " +
    foreign.toLocaleString("fr-FR") + " étudiants étrangers " +
    "(classement mondial ~" + U.ranking + ") : loyers, " +
    "cafés et librairies des quartiers en profitent.",
    { page: "culture" });
  }
 }
}

/* ---------- 99. Musées, patrimoine, touristes ---------- */

function p5DailyMuseums() {
 const P = p5Ensure();
 const M = P.museums;
 let visitorsToday = 0;
 let incomeToday = 0;
 for (const museum of M.places) {
  if (p5Day() > museum.exhibitionUntil) {
   museum.exhibition = p5Unique(() => p5Pick(P5_EXHIBITIONS),
    "exposition");
   museum.exhibitionUntil = p5Day() + random(45, 140);
   museum.collection = clamp(museum.collection +
    p5Between(-2, 5));
   p5Notify("ville", "🏛️ Nouvelle exposition au " + museum.name +
    " : « " + museum.exhibition + " » (conservateur " +
    museum.curator + "). Les écoles réservent déjà leurs " +
    "visites.", { page: "culture" });
  }
  const appeal = museum.collection / 100 *
   (0.6 + g.reputation / 130) * (1 + p5Buzz() / 260);
  museum.dailyVisitors = Math.round(p5Between(60, 900) * appeal);
  museum.visitors += museum.dailyVisitors;
  visitorsToday += museum.dailyVisitors;
  incomeToday += museum.dailyVisitors * museum.ticket;
  /* Vol d'œuvre : rare, décision au centre. */
  if (p5Chance(0.0009)) {
   museum.collection = clamp(museum.collection - random(4, 11));
   p5Propose("ville", "🏛️ Vol au " + museum.name +
    " : une pièce de l'exposition « " + museum.exhibition +
    " » a disparu. Renforcer la sécurité et lancer la " +
    "recherche protège le patrimoine — et la réputation " +
    "touristique de la ville.", "p5-vol-musee",
    "Sécuriser et rechercher l'œuvre",
    { ref: "musee-" + museum.id + "-" +
      Math.floor(p5Day() / 120), museumId: museum.id,
      cost: 900000 }, { page: "culture" });
  }
 }
 for (const site of M.heritage) {
  site.condition = clamp(site.condition -
   p5Between(0.005, 0.03) + (site.protected ? 0.012 : 0));
  const visitors = Math.round(p5Between(30, 520) *
   site.condition / 80 * (0.6 + g.reputation / 140));
  site.visitors += visitors;
  visitorsToday += visitors;
  incomeToday += visitors * random(300, 1200);
  if (site.condition < 32 && !site.warned) {
   site.warned = true;
   p5Propose("ville", "🏛️ Le patrimoine « " + site.name +
    " » se dégrade (état " + Math.round(site.condition) +
    "/100) : restaurer maintenant coûte moins cher que " +
    "reconstruire demain, et les touristes le remarquent.",
    "p5-restauration", "Restaurer le patrimoine",
    { ref: "patrimoine-" + site.id, heritageId: site.id,
      cost: 2400000 }, { page: "culture" });
  }
 }
 M.tourists = Math.max(0, Math.round(M.tourists * 0.96) +
  visitorsToday);
 M.lastTouristIncome = Math.round(incomeToday * 0.4);
 g.cash += M.lastTouristIncome;
 P.stats.museumVisitors += visitorsToday;
 P.stats.touristRevenue += M.lastTouristIncome;
 if (visitorsToday > 2600 && p5Chance(0.03)) {
  g.happiness = clamp(g.happiness + 0.6);
  p5Notify("ville", "🧳 Tourisme culturel en plein essor : " +
   visitorsToday.toLocaleString("fr-FR") +
   " visiteurs aujourd'hui dans les musées et sites du " +
   "patrimoine. Hôtels, guides et artisans sourient.",
   { page: "culture" });
 }
}

/* ---------- Moteur quotidien ---------- */

function p5Daily() {
 if (!g) return;
 const P = p5Ensure();
 p5Offers();
 const systems = [
  p5DailyAstronauts, p5DailyStation, p5DailyMining,
  p5DailyColony, p5DailyMars, p5DailySats, p5DailyDefense,
  p5DailySpaceRivals, p5DailyCinema, p5DailyMusic,
  p5DailySport, p5DailyGames, p5DailyInfluencers,
  p5DailyUniversity, p5DailyMuseums, p5DailyChronicle
 ];
 for (const system of systems) {
  try { system(); } catch (e) { /* un système ne bloque jamais les autres */ }
 }
 /* Hygiène numérique : aucun NaN ne survit à la journée. */
 if (!Number.isFinite(g.cash)) g.cash = 0;
 if (g.nation && !Number.isFinite(g.nation.cash)) {
  g.nation.cash = 0;
 }
 g.reputation = clamp(p5Num(g.reputation, 35));
 g.happiness = clamp(p5Num(g.happiness, 70));
 P.mining.metalIndex = clamp(p5Num(P.mining.metalIndex, 100),
  20, 400);
 P.mining.supply = Math.max(0, p5Num(P.mining.supply));
 P.colony.population = Math.max(0,
  Math.round(p5Num(P.colony.population)));
 P.colony.independence = clamp(p5Num(P.colony.independence));
 P.colony.autonomy = clamp(p5Num(P.colony.autonomy, 20));
 P.mars.rivalProgress = clamp(p5Num(P.mars.rivalProgress, 12));
 P.sats.forecast = clamp(p5Num(P.sats.forecast, 62), 30, 99);
 P.defense.telescopes = clamp(p5Num(P.defense.telescopes, 30));
 P.spaceRivals.launchPriceIndex = clamp(
  p5Num(P.spaceRivals.launchPriceIndex, 100), 35, 150);
 P.sport.supporters = clamp(p5Num(P.sport.supporters, 55));
 P.games.community = Math.max(0,
  Math.round(p5Num(P.games.community)));
 P.university.ranking = Math.max(1,
  Math.round(p5Num(P.university.ranking, 420)));
 P.museums.tourists = Math.max(0,
  Math.round(p5Num(P.museums.tourists)));
 P.chronicle.legacy = clamp(p5Num(P.chronicle.legacy), 0, 1000);
 for (const astro of P.astronauts.roster) {
  astro.training = clamp(p5Num(astro.training), 0, 100);
  astro.fame = clamp(p5Num(astro.fame));
 }
 /* Plafonds mémoire. */
 if (P.astronauts.roster.length > 40) {
  P.astronauts.roster = P.astronauts.roster.filter(a =>
   a.status !== "retraité").slice(0, 40);
 }
 if (P.spaceRivals.companies.length > 8) {
  P.spaceRivals.companies = P.spaceRivals.companies.slice(0, 8);
 }
 if (P.cinema.studios.length > 8) {
  P.cinema.studios = P.cinema.studios.slice(0, 8);
 }
 if (P.music.artists.length > 20) {
  P.music.artists = P.music.artists.slice(0, 20);
 }
 if (P.influencers.people.length > 20) {
  P.influencers.people = P.influencers.people.slice(0, 20);
 }
}

/* ---------- Décisions du centre : exécution ---------- */

function p5ExecuteAction(action, approved) {
 const P = p5Ensure();
 const p = action.payload || {};
 switch (action.kind) {
  case "p5-incident-mission": {
   const mission = P.astronauts.crewedMission;
   if (!approved) {
    if (mission) mission.daysLeft = Math.min(mission.daysLeft, 6);
    return "Retour anticipé ordonné : la sécurité d'abord.";
   }
   if (!p5Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (mission && p5Chance(0.82)) {
    p5Notify("espace", "🧑‍🚀 Réparation réussie à bord de « " +
     mission.name + " » : la pompe d'oxygène repart, " +
     "l'équipage salue le centre de contrôle. Sang-froid " +
     "exemplaire.", { page: "spatial" });
    return "Réparation en orbite réussie.";
   }
   if (mission) mission.daysLeft = Math.min(mission.daysLeft, 9);
   p5Notify("espace", "⚠️ Réparation impossible à bord de « " +
    (mission ? mission.name : "la mission") +
    " » : retour anticipé, équipage sain et sauf. La " +
    "prudence n'est jamais un échec.", { page: "spatial" });
   return "Retour anticipé après incident.";
  }
  case "p5-familles-heros": {
   if (!approved) {
    g.reputation = clamp(g.reputation - 2);
    return "Pas de soutien officiel : les familles s'en souviendront.";
   }
   if (!p5PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   g.reputation = clamp(g.reputation + 3);
   g.happiness = clamp(g.happiness + 1.5);
   p5Notify("espace", "🏥 Familles de l'équipage soutenues (" +
    money(p.cost) + ") : soins, indemnisation et cérémonie " +
    "publique. Un pays qui honore ses héros garde ses héros.",
    { page: "spatial" });
   return "Familles des héros soutenues.";
  }
  case "p5-cargo-lune": {
   if (!approved) {
    P.colony.morale = clamp(P.colony.morale - 8);
    P.colony.independence = clamp(P.colony.independence + 5);
    return "Pas de cargo : les colons serrent les dents et s'éloignent.";
   }
   if (!p5PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   P.colony.supplyDays += 300;
   P.colony.morale = clamp(P.colony.morale + 7);
   p5Notify("espace", "🚀 Cargo d'urgence livré à « " +
    P.colony.name + " » (" + money(p.cost) +
    ") : les colons respirent, la Terre n'oublie pas les siens.",
    { page: "spatial" });
   return "Cargo lunaire livré.";
  }
  case "p5-autonomie-lune": {
   if (!approved) {
    P.colony.independence = clamp(P.colony.independence + 9);
    P.colony.morale = clamp(P.colony.morale - 6);
    return "Autonomie refusée : l'indépendantisme grandit sur la Lune.";
   }
   if (!p5PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   P.colony.status = "autonome";
   P.colony.independence = clamp(P.colony.independence - 22);
   P.colony.morale = clamp(P.colony.morale + 10);
   g.reputation = clamp(g.reputation + 3);
   p5Notify("gouvernement", "🌕 « " + P.colony.name +
    " » devient une colonie autonome avec sa propre " +
    "assemblée, sous le drapeau de " + p5NationName() +
    ". Les colons fêtent leur maturité, la Terre garde un " +
    "partenaire fidèle.", { page: "spatial" });
   p5Chronicle("autonomie-lune", "L'autonomie de " + P.colony.name,
    "Les colons de « " + P.colony.name + " » obtiennent leur " +
    "assemblée. Les historiens saluent une décolonisation " +
    "sans une goutte de sang, négociée entre deux mondes.");
   return "Autonomie lunaire accordée.";
  }
  case "p5-independance-lune": {
   if (!approved) {
    P.colony.independence = clamp(P.colony.independence + 8);
    P.colony.morale = clamp(P.colony.morale - 9);
    if (g.pack3) {
     g.pack3.press.pressure = clamp(g.pack3.press.pressure + 8);
    }
    return "Indépendance refusée : crise lunaire en direct devant le monde.";
   }
   if (!p5PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   P.colony.status = "indépendante";
   P.colony.independence = 100;
   P.colony.morale = clamp(P.colony.morale + 14);
   g.reputation = clamp(g.reputation + 5);
   g.happiness = clamp(g.happiness + 3);
   p5Notify("gouvernement", "🌕 Naissance de l'État lunaire " +
    "de « " + P.colony.name + " » (" +
    P.colony.population.toLocaleString("fr-FR") +
    " habitants), reconnu par " + p5NationName() +
    " : allié commercial, partenaire spatial, fierté " +
    "partagée. L'histoire s'écrit en direct.",
    { page: "spatial" });
   p5Chronicle("independance-lune",
    "L'indépendance de " + P.colony.name,
    "« " + P.colony.name + " » devient un État indépendant, " +
    "reconnu pacifiquement par " + (g.player || "Samuel") +
    ". Les historiens écrivent : « Il a fondé un pays sur " +
    "Terre, puis laissé naître un monde sur la Lune. »");
   return "Indépendance lunaire reconnue.";
  }
  case "p5-moral-mars": {
   if (!approved) {
    if (P.mars.mission) {
     P.mars.mission.morale = clamp(P.mars.mission.morale - 6);
    }
    return "Pas de soutien : l'équipage se débrouille seul, loin de tout.";
   }
   if (!p5Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (P.mars.mission) {
    P.mars.mission.morale = clamp(P.mars.mission.morale + 16);
   }
   p5Notify("espace", "🔴 Messages des familles transmis à « " +
    (P.mars.mission ? P.mars.mission.ship : "Mars") +
    " » : rires, larmes et chansons à des millions de " +
    "kilomètres. Le moral repart.", { page: "spatial" });
   return "Équipage martien soutenu.";
  }
  case "p5-remplacer-sat": {
   const sat = P.sats.mine.find(s => s.id === p.satId);
   if (!approved) {
    return "Satellite laissé à son destin : un trou dans la couverture.";
   }
   if (!p5PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (sat) {
    sat.health = 100;
    sat.ageDays = 0;
    sat.warned = false;
    sat.name = p5Unique(() => p5Pick(P5_SHIP_A) + "-" +
     random(2, 99), "satellite");
   }
   P.stats.satsLaunched++;
   p5Notify("espace", "🛰️ Satellite remplacé : « " +
    (sat ? sat.name : "nouveau") + " » prend le relais en " +
    "orbite, couverture restaurée.", { page: "spatial" });
   return "Satellite remplacé.";
  }
  case "p5-deviation": {
   const threat = P.defense.threats.find(t => t.id === p.threatId);
   if (!approved) {
    return "Pas de déviation financée : on compte sur la chance et les autres agences.";
   }
   if (!p5PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   P.defense.programLevel++;
   const success = threat && p5Chance(clamp(
    0.45 + threat.daysLeft / 900 + P.defense.programLevel * 0.05,
    0.3, 0.95));
   if (threat && success) {
    threat.deflected = true;
    threat.probability = clamp(threat.probability * 0.08);
    P.defense.deflected++;
    P.stats.threatsDeflected++;
    g.reputation = clamp(g.reputation + 4);
    p5Notify("espace", "☄️ DÉVIATION RÉUSSIE : l'impacteur " +
     "financé par " + p5NationName() + " écarte " + threat.name +
     " de la trajectoire terrestre. La défense planétaire " +
     "vient de prouver sa valeur devant le monde entier.",
     { page: "spatial" });
    p5Chronicle("deviation-" + threat.id,
     "L'astéroïde dévié",
     threat.name + " est écarté de la Terre grâce à la " +
     "mission financée sous " + (g.player || "Samuel") +
     ". Les historiens écrivent : « Ce jour-là, l'humanité a " +
     "cessé d'être une cible. »");
    return "Astéroïde dévié, Terre protégée.";
   }
   if (threat) threat.probability = clamp(threat.probability * 0.55);
   p5Notify("espace", "☄️ Déviation partielle de " +
    (threat ? threat.name : "l'astéroïde") +
    " : la trajectoire bouge, le risque baisse sans " +
    "disparaître. Les télescopes restent braqués.",
    { page: "spatial" });
   return "Déviation partielle, surveillance renforcée.";
  }
  case "p5-relance-cinema": {
   if (!approved) return "Studio laissé au repos après l'échec.";
   if (!p5Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   const studio = P.cinema.studios.find(s =>
    s.id === P.cinema.myStudioId);
   if (studio) {
    studio.reputation = clamp(studio.reputation + 7);
    const film = p5MakeFilm(studio);
    film.progress = 0;
    film.quality = clamp(film.quality + 10);
    P.cinema.films.unshift(film);
    p5Notify("vie", "🎬 Relance du studio : nouveau tournage " +
     "« " + film.title + " » (" + film.genre + ", avec " +
     film.star + "). On apprend plus d'un échec que d'un succès.",
     { page: "culture" });
   }
   return "Studio de cinéma relancé.";
  }
  case "p5-scandale-artiste": {
   const artist = P.music.artists.find(a => a.id === p.artistId);
   if (!approved) {
    if (artist) {
     artist.fans = Math.round(artist.fans * 1.05);
     artist.fame = clamp(artist.fame + 3);
    }
    return "Polémique laissée libre : les écoutes montent, l'image trinque.";
   }
   if (!p5Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (artist) {
    artist.morale = clamp(artist.morale + 8);
    artist.fame = clamp(artist.fame + 2);
   }
   g.reputation = clamp(g.reputation + 1.5);
   p5Notify("vie", "🎵 Excuses publiques et campagne " +
    "d'apaisement pour " + (artist ? artist.name : "l'artiste") +
    " : les sponsors restent, les fans pardonnent, la musique " +
    "reprend.", { page: "culture" });
   return "Artiste protégé, image sauvée.";
  }
  case "p5-moderation-jeu": {
   const game = P.games.titles.find(t => t.id === p.gameId);
   if (!approved) {
    if (game) {
     game.players = Math.round(game.players * 0.92);
     game.toxicity = clamp(game.toxicity + 6);
    }
    return "Sans modération, les joueurs paisibles partent en silence.";
   }
   if (!p5Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (game) {
    game.toxicity = clamp(game.toxicity - 34);
    game.players = Math.round(game.players * 1.06);
   }
   p5Notify("vie", "🎮 Modération renforcée sur « " +
    (game ? game.title : "le jeu") +
    " » : charte claire, sanctions justes, communauté qui " +
    "respire à nouveau.", { page: "culture" });
   return "Communauté assainie.";
  }
  case "p5-crise-influenceur": {
   const campaign = P.influencers.campaigns.find(c =>
    c.id === p.campaignId);
   if (!approved) {
    if (campaign) campaign.sales = Math.round(campaign.sales * 1.1);
    g.reputation = clamp(g.reputation - 1.5);
    return "Campagne maintenue dans la polémique : ventes en hausse, image écornée.";
   }
   if (!p5Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (campaign) campaign.stage = "terminée";
   g.reputation = clamp(g.reputation + 2);
   p5Notify("entreprise", "📱 Campagne coupée proprement, " +
    "influenceur payé et remercié sans esclandre : ta marque " +
    "sort grandie de la polémique.", { page: "culture" });
   return "Campagne coupée, image protégée.";
  }
  case "p5-bourse-genie": {
   const genius = P.university.geniuses.find(x => x.id === p.geniusId);
   if (!approved) {
    if (genius && p5Chance(0.6)) {
     P.university.geniuses = P.university.geniuses.filter(x =>
      x.id !== genius.id);
     return genius.name + " part à l'étranger : un génie de perdu pour le pays.";
    }
    return "Pas de bourse : le génie hésite encore.";
   }
   if (!p5PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (genius) {
    genius.fame = clamp(genius.fame + 14);
    genius.brilliance = clamp(genius.brilliance + 3, 0, 99);
   }
   P.university.chairs++;
   P.university.attractiveness = clamp(
    P.university.attractiveness + 5);
   g.reputation = clamp(g.reputation + 2.5);
   p5Notify("ville", "🎓 " + (genius ? genius.name : "Le génie") +
    " reste au pays : bourse, laboratoire et chaire à " +
    P.university.name + ". Les étudiants du monde entier " +
    "veulent travailler avec lui.", { page: "culture" });
   return "Génie gardé au pays.";
  }
  case "p5-vol-musee": {
   const museum = P.museums.places.find(m => m.id === p.museumId);
   if (!approved) {
    g.reputation = clamp(g.reputation - 1.5);
    return "Vol sans réponse forte : les touristes s'inquiètent.";
   }
   if (!p5Spend(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (museum && p5Chance(0.65)) {
    museum.collection = clamp(museum.collection + random(5, 12));
    p5Notify("ville", "🏛️ Œuvre retrouvée et sécurité " +
     "renforcée au " + museum.name +
     " : le patrimoine est sauf, les visiteurs reviennent " +
     "en nombre.", { page: "culture" });
    return "Œuvre retrouvée, musée sécurisé.";
   }
   p5Notify("ville", "🏛️ Sécurité renforcée au " +
    (museum ? museum.name : "musée") +
    ", recherche de l'œuvre toujours en cours. Le patrimoine " +
    "restant est désormais bien gardé.", { page: "culture" });
   return "Musée sécurisé.";
  }
  case "p5-restauration": {
   const site = P.museums.heritage.find(h => h.id === p.heritageId);
   if (!approved) {
    if (site) site.condition = clamp(site.condition - 5);
    return "Restauration reportée : le patrimoine continue de s'abîmer.";
   }
   if (!p5PayState(p.cost)) return "Trésorerie insuffisante (" +
    money(p.cost) + " nécessaires).";
   if (site) {
    site.condition = clamp(site.condition + 42);
    site.protected = true;
    site.warned = false;
   }
   g.reputation = clamp(g.reputation + 2);
   P.museums.tourists += random(3000, 12000);
   p5Notify("ville", "🏛️ « " + (site ? site.name : "Le site") +
    " » restauré et protégé (" + money(p.cost) +
    ") : les guides racontent déjà sa renaissance aux " +
    "touristes.", { page: "culture" });
   return "Patrimoine restauré.";
  }
  default:
   return "Décision appliquée : " + action.label;
 }
}

/* ---------- Actions directes ---------- */

function p5TrainCenter() {
 const P = p5Ensure();
 if (!p5Agency()) return notify("Crée d'abord ton agence spatiale (écran Espace).", true);
 const cost = 2500000 * (P.astronauts.centerLevel + 1);
 if (!p5Spend(cost)) return notify("Il faut " + money(cost) + ".", true);
 P.astronauts.centerLevel++;
 for (const astro of P.astronauts.roster) {
  astro.training = clamp(astro.training + 8, 0, 100);
 }
 p5Notify("espace", "🧑‍🚀 Centre d'entraînement des astronautes " +
  "renforcé (niveau " + P.astronauts.centerLevel + ", " +
  money(cost) + ") : centrifugeuse, piscine d'apesanteur, " +
  "simulateurs. Tes équipages seront prêts plus vite, et " +
  "plus sûrement.", { page: "spatial" });
 save(); render();
 notify("Centre d'entraînement niveau " + P.astronauts.centerLevel + ".");
}
function p5LaunchCrewed() {
 const P = p5Ensure();
 if (!p5Agency()) return notify("Crée d'abord ton agence spatiale (écran Espace).", true);
 if (P.astronauts.crewedMission) {
  return notify("Une mission habitée est déjà en cours.", true);
 }
 if (!p5ReadyAstronauts().length) {
  return notify("Aucun astronaute prêt : recrute et entraîne d'abord.", true);
 }
 const cost = Math.round(9000000 *
  P.spaceRivals.launchPriceIndex / 100);
 if (!p5Spend(cost)) return notify("Il faut " + money(cost) + " pour le lancement.", true);
 const mission = p5LaunchCrewedMission();
 save(); render();
 notify(mission ? "« " + mission.name + " » a décollé !" :
  "Lancement impossible.", !mission);
}
function p5FundDefense() {
 const P = p5Ensure();
 const cost = 6000000;
 if (!p5PayState(cost)) return notify("Il faut " + money(cost) + ".", true);
 P.defense.programLevel++;
 P.defense.telescopes = clamp(P.defense.telescopes + 9);
 p5Notify("espace", "☄️ Défense planétaire renforcée (niveau " +
  P.defense.programLevel + ", " + money(cost) +
  ") : télescopes, calcul d'orbites, impacteurs en réserve. " +
  "Le ciel est surveillé, jour et nuit.", { page: "spatial" });
 save(); render();
 notify("Défense planétaire niveau " + P.defense.programLevel + ".");
}
function p5CelebrateHero(name) {
 const P = p5Ensure();
 const cost = 500000;
 if (!p5PayState(cost)) return notify("Il faut " + money(cost) + ".", true);
 g.happiness = clamp(g.happiness + 2);
 g.reputation = clamp(g.reputation + 1.5);
 p5Notify("espace", "🏅 Cérémonie nationale pour " + name +
  " (" + money(cost) + ") : médaille, discours, enfants des " +
  "quartiers invités. Les héros inspirent la relève.",
  { page: "spatial" });
 save(); render();
 notify("Héros célébré : " + name + ".");
}
function p5PublishChronicle() {
 const P = p5Ensure();
 const cost = 400000;
 if (!p5Spend(cost)) return notify("Il faut " + money(cost) + ".", true);
 const sales = Math.round(p5Between(30000, 600000) *
  (1 + P.chronicle.legacy / 100));
 P.chronicle.booksSold += sales;
 const income = Math.round(sales * 14);
 g.cash += income;
 g.reputation = clamp(g.reputation + 2);
 p5Notify("vie", "📖 Ta chronique est publiée par les " +
  "historiens (" + P.chronicle.entries.length + " chapitres, " +
  sales.toLocaleString("fr-FR") + " exemplaires, droits " +
  money(income) + ") : ton histoire personnelle devient un " +
  "livre que les écoles lisent.", { page: "culture" });
 save(); render();
 notify("Chronique publiée : " + money(income) + " de droits.");
}

/* ---------- Assistants guidés : une étape à la fois ---------- */

function p5WizardStart(kind) {
 p5Offers(); /* fige les propositions du cycle */
 p5Wizard = { kind, step: 0, data: {} };
 render();
}
function p5WizardCancel() { p5Wizard = null; render(); }
function p5WizardBack() {
 if (p5Wizard && p5Wizard.step > 0) p5Wizard.step--;
 render();
}
function p5WizardChoose(field, value) {
 if (!p5Wizard) return;
 p5Wizard.data[field] = value;
 p5Wizard.step++;
 render();
}
function p5MyStudio() {
 const P = p5Ensure();
 return P.cinema.studios.find(s => s.id === P.cinema.myStudioId) ||
  null;
}
function p5MyGameStudio() {
 const P = p5Ensure();
 return P.games.studios.find(s => s.id === P.games.myStudioId) ||
  null;
}

function p5WizardFinish() {
 if (!p5Wizard) return;
 const P = p5Ensure();
 const d = p5Wizard.data;
 const kind = p5Wizard.kind;
 let result = null;
 if (kind === "astronaute") {
  const offer = p5OfferById(d.offerId);
  if (!p5Agency()) {
   result = "🔒 Crée d'abord ton agence spatiale (écran Espace).";
  } else if (!offer || offer.used) {
   result = "Candidat introuvable.";
  } else if (!p5Spend(offer.cost)) {
   result = "Il faut " + money(offer.cost) + " pour recruter.";
  } else {
   const astro = offer.data;
   astro.id = P.astronauts.nextId++;
   astro.specialty = d.specialty || astro.specialty;
   astro.status = "entraînement";
   astro.recruitedDay = p5Day();
   P.astronauts.roster.push(astro);
   P.stats.astronautsRecruited++;
   offer.used = true;
   p5Notify("espace", "🧑‍🚀 " + astro.name + " (" + astro.age +
    " ans, " + astro.specialty + ", talent " + astro.talent +
    "/100) rejoint ton corps d'astronautes : entraînement " +
    "intensif, risques réels, rêve de héros national.",
    { page: "spatial" });
   result = astro.name + " recruté, entraînement commencé.";
  }
 } else if (kind === "module") {
  const costs = { laboratoire: 26000000, habitat: 22000000,
   serre: 18000000, observatoire: 30000000, usine: 34000000 };
  const cost = costs[d.moduleKind] || 24000000;
  if (!p5Station()) {
   result = "🔒 Lance d'abord ta station orbitale (écran Espace).";
  } else if (!p5Spend(cost)) {
   result = "Il faut " + money(cost) + " pour ce module.";
  } else {
   const mod = { id: P.station.nextModuleId++,
    name: p5Unique(() => p5Pick(P5_SHIP_A) + " " +
     random(2, 40), "module"),
    kind: d.moduleKind || "laboratoire", stage: "construction",
    progress: 0, cost };
   P.station.modules.push(mod);
   P.station.focus = d.focus || P.station.focus;
   p5Notify("espace", "🛰️ Module « " + mod.name + " » (" +
    mod.kind + ", " + money(cost) + ") en construction pour " +
    "ta station : expériences " + P.station.focus +
    " renforcées, brevets en perspective.", { page: "spatial" });
   result = "Module " + mod.kind + " en construction.";
  }
 } else if (kind === "mine") {
  const ast = P.mining.asteroids.find(a =>
   a.id === Number(d.asteroidId));
  const share = d.partner === "seul" ? 1
   : d.partner === "pays" ? 0.6 : 0.75;
  const cost = Math.round((ast ? 14000000 + ast.distance * 9000000
   : 30000000) * share *
   P.spaceRivals.launchPriceIndex / 100);
  if (!p5Station()) {
   result = "🔒 Les mines d'astéroïdes demandent ta station orbitale (écran Espace).";
  } else if (!ast) {
   result = "Astéroïde introuvable.";
  } else if (ast.claimedBy && ast.claimedBy !== "toi") {
   result = "Astéroïde déjà revendiqué par " + ast.claimedBy + ".";
  } else if (!p5Spend(cost)) {
   result = "Il faut " + money(cost) + " pour la mission minière.";
  } else {
   ast.claimedBy = "toi";
   const totalDays = random(240, 520) + ast.distance * 60;
   const op = { id: P.mining.nextOpId++,
    name: p5Unique(() => "Sonde " + p5Pick(P5_SHIP_A),
     "sonde-mine"),
    asteroidId: ast.id, asteroidName: ast.name,
    metal: ast.metal, stage: "voyage", totalDays,
    daysLeft: totalDays, progress: 0, share, cost };
   P.mining.operations.unshift(op);
   P.stats.miningOps++;
   p5Notify("espace", "⛏️ Mission minière lancée : « " + op.name +
    " » vers " + ast.name + " (" + ast.metal + ", richesse " +
    ast.richness + "/100, " + money(cost) + ", retour dans ~" +
    totalDays + " jours). Les métaux rares changeront " +
    "l'économie d'ici.", { page: "spatial" });
   result = "Sonde minière vers " + ast.name + ".";
  }
 } else if (kind === "colonie") {
  const cost = d.style === "autonome" ? 340000000 : 280000000;
  if (!p5Station()) {
   result = "🔒 La colonie lunaire demande ta station orbitale (écran Espace).";
  } else if (P.colony.founded) {
   result = "Ta colonie lunaire existe déjà : « " +
    P.colony.name + " ».";
  } else if (!p5PayState(cost)) {
   result = "Il faut " + money(cost) + " pour fonder la colonie.";
  } else {
   p5FoundColony(d.name || "", d.style || "equilibree");
   result = "Colonie « " + P.colony.name + " » fondée sur la Lune.";
  }
 } else if (kind === "mars") {
  const costs = { prudente: 980000000, standard: 820000000,
   audacieuse: 680000000 };
  const cost = costs[d.ambition] || 820000000;
  if (!p5MarsUnlocked()) {
   result = "🔒 Mars exige d'abord une base lunaire terminée ou ta colonie lunaire.";
  } else if (P.mars.mission) {
   result = "Une mission Mars est déjà en cours.";
  } else if (p5ReadyAstronauts().length < 2) {
   result = "Il faut au moins 2 astronautes prêts (entraînement terminé).";
  } else if (!p5PayState(cost)) {
   result = "Il faut " + money(cost) + " pour la mission Mars.";
  } else {
   const mission = p5LaunchMars(Number(d.crewSize) || 4,
    d.ambition || "standard");
   result = "« " + mission.ship + " » prépare son départ pour Mars.";
  }
 } else if (kind === "satellite") {
  const type = d.satType || "météo";
  const cost = Math.round((type === "espion" ? 24000000
   : 19000000) * P.spaceRivals.launchPriceIndex / 100);
  if (!p5Agency()) {
   result = "🔒 Crée d'abord ton agence spatiale (écran Espace).";
  } else if (!p5Spend(cost)) {
   result = "Il faut " + money(cost) + " pour ce satellite.";
  } else {
   if (g.life && g.life.space && g.life.space.rockets > 0) {
    g.life.space.rockets--;
   }
   const sat = { id: P.sats.nextId++,
    name: p5Unique(() => p5Pick(P5_SHIP_A) + "-" + random(2, 99),
     "satellite"),
    type, health: 100, ageDays: 0, warned: false,
    launchedDay: p5Day() };
   P.sats.mine.push(sat);
   P.stats.satsLaunched++;
   if (g.life && g.life.space) {
    g.life.space.missions++;
    g.life.space.successes++;
    g.life.space.prestige += type === "espion" ? 9 : 7;
    if (type === "météo") g.life.space.weather++;
   }
   p5Notify("espace", "🛰️ Satellite " + type + " « " + sat.name +
    " » en orbite (" + money(cost) + ") : " +
    (type === "espion"
     ? "tes services secrets voient désormais les mouvements " +
       "rivaux avant tout le monde."
     : "météo ultra-précise pour les agriculteurs, les " +
       "pêcheurs et les alertes de la ville."),
    { page: "spatial" });
   result = "Satellite " + type + " « " + sat.name + " » en orbite.";
  }
 } else if (kind === "cinema") {
  if (!p5MyStudio()) {
   const cost = 9000000;
   if (!p5Spend(cost)) {
    result = "Il faut " + money(cost) + " pour fonder ton studio.";
   } else {
    const studio = p5MakeStudio("samuel");
    studio.name = p5Unique(() => "Studios " +
     (g.company || "Samuel"), "studio-samuel");
    studio.filmsDone = 0;
    studio.awards = 0;
    P.cinema.myStudioId = studio.id;
    P.cinema.studios.push(studio);
    p5Notify("vie", "🎬 Ton studio de cinéma ouvre : " +
     studio.name + " (" + money(cost) +
     "). Sagas, stars, festivals et prix t'attendent — " +
     "à toi les histoires que le pays racontera.",
     { page: "culture" });
    result = studio.name + " fondé.";
   }
  } else {
   const budgets = { petit: 2500000, moyen: 7000000,
    grand: 16000000 };
   const budget = budgets[d.budget] || 7000000;
   if (!p5Spend(budget)) {
    result = "Il faut " + money(budget) + " pour ce film.";
   } else {
    const studio = p5MyStudio();
    const film = p5MakeFilm(studio);
    film.genre = d.genre || film.genre;
    film.budget = budget;
    film.progress = 0;
    film.marketing = d.marketing === "fort" ? 55 : 25;
    film.quality = clamp(film.quality +
     (d.budget === "grand" ? 9 : d.budget === "petit" ? -4 : 3));
    P.cinema.films.unshift(film);
    p5Notify("vie", "🎬 Tournage lancé chez " + studio.name +
     " : « " + film.title + " » (" + film.genre + ", avec " +
     film.star + ", budget " + money(budget) +
     "). Le pays attendra sa sortie.", { page: "culture" });
    result = "« " + film.title + " » en tournage.";
   }
  }
 } else if (kind === "artiste") {
  const offer = p5OfferById(d.offerId);
  const artist = offer ? P.music.artists.find(a =>
   a.id === offer.artistId) : null;
  if (!offer || offer.used || !artist) {
   result = "Artiste introuvable.";
  } else if (!p5Spend(offer.cost)) {
   result = "Il faut " + money(offer.cost) + " pour signer.";
  } else {
   artist.owner = "samuel";
   artist.signedDay = p5Day();
   artist.morale = clamp(artist.morale + 10);
   P.music.myLabel = true;
   offer.used = true;
   for (const song of P.music.songs) {
    if (song.artistId === artist.id) song.owner = "samuel";
   }
   p5Notify("vie", "🎵 Tu signes " + artist.name + " (" +
    artist.style + ", " + artist.fans.toLocaleString("fr-FR") +
    " fans, " + money(offer.cost) +
    ") sur ton label : tubes, tournées et redevances " +
    "partagées dès aujourd'hui.", { page: "culture" });
   result = artist.name + " signé sur ton label.";
  }
 } else if (kind === "club") {
  const offer = p5OfferById(d.offerId);
  const club = offer ? P.sport.clubs.find(c =>
   c.id === offer.clubId) : null;
  if (!offer || offer.used || !club) {
   result = "Club introuvable.";
  } else if (!p5Spend(offer.cost)) {
   result = "Il faut " + money(offer.cost) + " pour sponsoriser.";
  } else {
   P.sport.sponsoredClubId = club.id;
   club.budget += Math.round(offer.cost * 0.7);
   club.morale = clamp(club.morale + 8);
   offer.used = true;
   g.reputation = clamp(g.reputation + 2);
   p5Notify("vie", "⚽ Tes marques deviennent sponsor officiel " +
    "de " + club.name + " (" + club.city + ", " +
    club.fans.toLocaleString("fr-FR") + " supporters, " +
    money(offer.cost) + ") : ton nom sur les maillots, " +
    "dans les chants, partout.", { page: "culture" });
   result = club.name + " sponsorisé par tes marques.";
  }
 } else if (kind === "pari") {
  const club = P.sport.clubs.find(c => c.id === Number(d.clubId));
  const stake = Number(d.stake) || 100000;
  if (!club) {
   result = "Club introuvable.";
  } else if (stake > 500000) {
   result = "Mise plafonnée à " + money(500000) +
    " : le pari reste un jeu, jamais un risque pour ta vie.";
  } else if (!p5Spend(stake)) {
   result = "Il faut " + money(stake) + " pour cette mise.";
  } else {
   const odds = Math.round(clamp(2.6 - club.strength / 45,
    1.25, 3.4) * 100) / 100;
   P.sport.bets.unshift({ clubId: club.id, clubName: club.name,
    stake, odds, status: "en cours", day: p5Day() });
   result = "Pari de " + money(stake) + " sur " + club.name +
    " (cote " + odds + "), réglé à la prochaine journée.";
  }
 } else if (kind === "jeux") {
  if (!p5MyGameStudio()) {
   const cost = 6000000;
   if (!p5Spend(cost)) {
    result = "Il faut " + money(cost) + " pour fonder ton studio de jeux.";
   } else {
    const studio = p5MakeGameStudio("samuel");
    studio.name = p5Unique(() => "Studio " +
     (g.company || "Samuel") + " Games", "studio-jeux-samuel");
    studio.gamesDone = 0;
    P.games.myStudioId = studio.id;
    P.games.studios.push(studio);
    p5Notify("vie", "🎮 Ton studio de jeux vidéo ouvre : " +
     studio.name + " (" + money(cost) +
     "). Communauté de joueurs, notes de la presse et " +
     "revenus quotidiens à construire.", { page: "culture" });
    result = studio.name + " fondé.";
   }
  } else {
   const budgets = { petit: 1200000, moyen: 3500000,
    grand: 8000000 };
   const budget = budgets[d.budget] || 3500000;
   if (!p5Spend(budget)) {
    result = "Il faut " + money(budget) + " pour ce jeu.";
   } else {
    const studio = p5MyGameStudio();
    const game = p5MakeGame(studio);
    game.genre = d.genre || game.genre;
    game.budget = budget;
    game.progress = 0;
    game.quality = clamp(game.quality +
     (d.budget === "grand" ? 9 : d.budget === "petit" ? -4 : 3));
    P.games.titles.unshift(game);
    p5Notify("vie", "🎮 Développement lancé chez " + studio.name +
     " : « " + game.title + " » (" + game.genre + ", budget " +
     money(budget) + "). La communauté attend déjà la démo.",
     { page: "culture" });
    result = "« " + game.title + " » en développement.";
   }
  }
 } else if (kind === "influenceur") {
  const offer = p5OfferById(d.offerId);
  const inf = offer ? P.influencers.people.find(x =>
   x.id === offer.influencerId) : null;
  const productName = d.productName ||
   (p5Products()[0] ? p5Products()[0].name : g.company);
  if (!offer || offer.used || !inf) {
   result = "Influenceur introuvable.";
  } else if (!p5Spend(offer.cost)) {
   result = "Il faut " + money(offer.cost) + " pour la campagne.";
  } else {
   const campaign = { id: P.influencers.nextCampaignId++,
    influencerId: inf.id, influencerName: inf.name,
    productName, cost: offer.cost, daysLeft: 30, sales: 0,
    stage: "en cours", style: d.style || "authentique" };
   P.influencers.campaigns.unshift(campaign);
   offer.used = true;
   if (g.pack3) {
    g.pack3.social.buzz = clamp(g.pack3.social.buzz + 4);
   }
   p5Notify("entreprise", "📱 Campagne lancée : " + inf.name +
    " (" + inf.niche + ", " +
    inf.followers.toLocaleString("fr-FR") +
    " abonnés) sponsorise « " + productName + " » pour " +
    money(offer.cost) + " sur 30 jours. Ventes et réputation " +
    "suivront en direct.", { page: "culture" });
   result = "Campagne " + inf.name + " × « " + productName + " » lancée.";
  }
 } else if (kind === "universite") {
  const costs = { chaire: 4500000, bourses: 2200000,
   laboratoire: 7000000, bibliotheque: 3000000 };
  const cost = costs[d.program] || 3000000;
  if (!p5PayState(cost)) {
   result = "Il faut " + money(cost) + " pour ce programme.";
  } else {
   P.university.chairs += d.program === "chaire" ? 1 : 0;
   P.university.attractiveness = clamp(
    P.university.attractiveness + 6);
   for (const faculty of P.university.faculties) {
    faculty.level = clamp(faculty.level + 3);
   }
   if (g.world && g.world.research) {
    g.world.research.points += 120;
   }
   g.reputation = clamp(g.reputation + 2);
   p5Notify("ville", "🎓 Investissement à " + P.university.name +
    " : programme « " + (d.program || "chaire") + " » (" +
    money(cost) + "). Génies formés, étudiants du monde " +
    "entier attirés, recherche renforcée.", { page: "culture" });
   result = "Programme universitaire financé.";
  }
 } else if (kind === "musee") {
  const museum = P.museums.places.find(m =>
   m.id === Number(d.museumId)) || P.museums.places[0];
  const cost = d.program === "aile" ? 8000000 : 1800000;
  if (!museum) {
   result = "Musée introuvable.";
  } else if (!p5Spend(cost)) {
   result = "Il faut " + money(cost) + " pour ce programme.";
  } else {
   museum.collection = clamp(museum.collection +
    (d.program === "aile" ? 16 : 8));
   museum.exhibition = p5Unique(() => p5Pick(P5_EXHIBITIONS),
    "exposition");
   museum.exhibitionUntil = p5Day() + 120;
   museum.mine = true;
   P.museums.tourists += random(6000, 20000);
   g.reputation = clamp(g.reputation + 2);
   p5Notify("ville", "🏛️ Tu finances le " + museum.name +
    " (" + money(cost) + ") : nouvelle exposition « " +
    museum.exhibition + " », collection enrichie, touristes " +
    "attendus de partout.", { page: "culture" });
   result = museum.name + " soutenu, exposition lancée.";
  }
 } else if (kind === "contrat-spatial") {
  const offer = p5OfferById(d.offerId);
  if (!p5Agency()) {
   result = "🔒 Crée d'abord ton agence spatiale (écran Espace).";
  } else if (!offer || offer.used) {
   result = "Contrat introuvable.";
  } else {
   offer.used = true;
   const income = Math.round(offer.price *
    p5Between(0.55, 0.9));
   g.cash += income;
   P.spaceRivals.contracts++;
   P.spaceRivals.contractIncome += income;
   if (g.life && g.life.space) g.life.space.prestige += 6;
   p5Notify("entreprise", "🚀 Contrat spatial honoré pour " +
    offer.name + " : " + offer.service + ", " + money(income) +
    " encaissés. Ton agence devient un acteur du marché " +
    "spatial, pas seulement un rêveur.", { page: "spatial" });
   result = "Contrat spatial honoré : " + money(income) + ".";
  }
 }
 p5Wizard = null;
 save();
 render();
 if (result) notify(result, result.startsWith("🔒") ||
  result.startsWith("Il faut"));
}

/* ---------- Affichage des assistants guidés ---------- */

function p5InjectCss() {
 if (p5CssDone) return;
 p5CssDone = true;
 const style = document.createElement("style");
 style.id = "p5Css";
 style.textContent = `
  .p5-wiz{border:1px solid #2b6b5c;border-radius:16px;padding:16px;
   margin:12px 0;background:linear-gradient(170deg,#12283a,#0c1729)}
  .p5-wiz .p5-step{color:var(--green);font-weight:800;font-size:12px}
  .p5-choices{display:grid;gap:8px;margin:12px 0}
  .p5-choices button{text-align:left;min-height:52px;padding:10px 14px;
   border-radius:14px;background:#14243e;color:var(--text);
   border:1px solid #2a4262;font-size:14px}
  .p5-choices button small{display:block;color:var(--muted);
   font-size:12px;margin-top:2px}
 `;
 document.head.appendChild(style);
}
function p5ToggleFold(summary) {
 const details = summary.parentNode;
 const key = details.dataset.p5Key;
 if (key) p5OpenFolds[key] = !details.open;
}
function p5Fold(key, title, body, openByDefault) {
 const open = Object.prototype.hasOwnProperty.call(p5OpenFolds, key)
  ? p5OpenFolds[key] : !!openByDefault;
 return `<details class="desat-fold" data-p5-key="${key}" ${open ? "open" : ""}>
  <summary onclick="p5ToggleFold(this)">${title}</summary>
  <div class="desat-fold-body">${body}</div></details>`;
}
function p5WizardHtml() {
 if (!p5Wizard) return "";
 const P = p5Ensure();
 const offers = p5Offers().items;
 const kind = p5Wizard.kind;
 const step = p5Wizard.step;
 const d = p5Wizard.data;
 const head = (title, stepLabel) => `<div class="p5-wiz">
  <div class="p5-step">${stepLabel}</div><h3>${title}</h3>`;
 const foot = `<div class="row">
  ${step > 0 ? `<button class="secondary" onclick="p5WizardBack()">← Retour</button>` : ""}
  <button class="secondary" onclick="p5WizardCancel()">Annuler</button>
 </div></div>`;
 const choice = (field, value, label, sub) =>
  `<button onclick="p5WizardChoose('${field}','${value}')">${label}` +
  (sub ? `<small>${sub}</small>` : "") + `</button>`;
 const finish = label => `<div class="p5-choices">
  <button onclick="p5WizardFinish()">${label}</button></div>`;
 const confirm = (title, stepLabel, text, label) =>
  head(title, stepLabel) + `<p>${text}</p>` + finish(label) + foot;

 if (kind === "astronaute") {
  if (!p5Agency()) return head("🧑‍🚀 Recruter un astronaute",
   "Condition") + p5Lock("Crée d'abord ton agence spatiale " +
   "dans l'écran Espace (20 000 000 F), puis reviens recruter " +
   "tes astronautes nommés.") + foot;
  if (step === 0) return head("🧑‍🚀 Recruter un astronaute",
   "Étape 1 sur 3 · choisis le candidat") +
   `<p class="muted">${p5OffersLeftText()}. Entraînement, ` +
   `risques réels, et peut-être un héros national.</p>` +
   `<div class="p5-choices">` +
   offers.filter(o => o.kind === "astronaute" && !o.used)
    .map(o => choice("offerId", o.id,
     "🧑‍🚀 " + esc(o.name) + " · " + o.age + " ans",
     esc(o.specialty) + " · talent " + o.talent +
     "/100 · forme " + o.fitness + "/100 · recrutement " +
     money(o.cost))).join("") + `</div>` + foot;
  if (step === 1) return head("🧑‍🚀 Spécialité de mission",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p5-choices">` +
   P5_SPECIALTIES.slice(0, 6).map(sp =>
    choice("specialty", sp, "🎯 " + sp,
     "Son entraînement visera ce rôle")).join("") +
   `</div>` + foot;
  const offer = p5OfferById(d.offerId);
  return confirm("🧑‍🚀 Confirmer le recrutement",
   "Étape 3 sur 3 · vérifie avant de payer",
   "<b>" + esc(offer ? offer.name : "?") + "</b> comme <b>" +
   esc(d.specialty || "astronaute") + "</b> pour <b>" +
   (offer ? money(offer.cost) : "?") +
   "</b>. Il s'entraînera chaque jour ; les missions et la " +
   "gloire viendront ensuite.",
   "✅ Recruter et commencer l'entraînement");
 }
 if (kind === "module") {
  if (!p5Station()) return head("🛰️ Module de station",
   "Condition") + p5Lock("Lance d'abord ta station orbitale " +
   "dans l'écran Espace, puis ajoute-lui des modules.") + foot;
  if (step === 0) return head("🛰️ Ajouter un module à la station",
   "Étape 1 sur 3 · choisis le module") +
   `<div class="p5-choices">` +
   choice("moduleKind", "laboratoire", "🔬 Laboratoire",
    money(26000000) + " · expériences et brevets") +
   choice("moduleKind", "habitat", "🏠 Habitat",
    money(22000000) + " · plus d'équipage à bord") +
   choice("moduleKind", "serre", "🌱 Serre orbitale",
    money(18000000) + " · plantes et autonomie") +
   choice("moduleKind", "observatoire", "🔭 Observatoire",
    money(30000000) + " · science et prestige") +
   choice("moduleKind", "usine", "🏭 Usine orbitale",
    money(34000000) + " · brevets industriels") +
   `</div>` + foot;
  if (step === 1) return head("🛰️ Priorité des expériences",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p5-choices">` +
   choice("focus", "sciences", "🔬 Sciences",
    "Recherche du pays renforcée") +
   choice("focus", "industrie", "🏭 Industrie",
    "Plus de brevets et de redevances") +
   choice("focus", "sante", "🏥 Santé",
    "Médecine en apesanteur") +
   `</div>` + foot;
  return confirm("🛰️ Confirmer le module",
   "Étape 3 sur 3 · vérifie avant de payer",
   "Module <b>" + esc(d.moduleKind || "laboratoire") +
   "</b>, expériences <b>" + esc(d.focus || "sciences") +
   "</b>. Construction puis arrimage : la station grandira " +
   "sous les yeux du monde.",
   "✅ Lancer la construction du module");
 }
 if (kind === "mine") {
  if (!p5Station()) return head("⛏️ Mine d'astéroïde",
   "Condition") + p5Lock("Les mines d'astéroïdes demandent " +
   "ta station orbitale (écran Espace) comme base logistique.") +
   foot;
  if (step === 0) return head("⛏️ Choisir l'astéroïde",
   "Étape 1 sur 3 · métaux rares") +
   `<p class="muted">Indice des métaux rares : ` +
   Math.round(P.mining.metalIndex) +
   `. Plus l'offre grandit, plus les prix baissent sur Terre.</p>` +
   `<div class="p5-choices">` +
   P.mining.asteroids.filter(a => !a.claimedBy).slice(0, 6)
    .map(a => choice("asteroidId", String(a.id),
     "☄️ " + esc(a.name) + " · " + esc(a.metal),
     "richesse " + a.richness + "/100 · distance " +
     a.distance + "/5")).join("") +
   (P.mining.asteroids.some(a => !a.claimedBy) ? "" :
    `<p class="muted">Tous les astéroïdes catalogués sont ` +
    `revendiqués : les télescopes en trouveront d'autres.</p>`) +
   `</div>` + foot;
  if (step === 1) return head("⛏️ Partenaire de mission",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p5-choices">` +
   choice("partner", "seul", "🏢 Seul",
    "Tout le coût, tous les minerais") +
   choice("partner", "pays", "🤝 Avec un pays allié",
    "Coût partagé, minerais partagés") +
   choice("partner", "prive", "💼 Investisseurs privés",
    "Financement, redevances") +
   `</div>` + foot;
  const ast = P.mining.asteroids.find(a =>
   a.id === Number(d.asteroidId));
  return confirm("⛏️ Confirmer la mission minière",
   "Étape 3 sur 3 · vérifie avant de payer",
   "Sonde vers <b>" + esc(ast ? ast.name : "?") + "</b> (" +
   esc(ast ? ast.metal : "") + "), partenaire <b>" +
   esc(d.partner || "seul") +
   "</b>. Voyage, ancrage, extraction, retour : des mois de " +
   "jeu, puis des métaux qui changent l'économie.",
   "✅ Lancer la sonde minière");
 }
 if (kind === "colonie") {
  if (!p5Station()) return head("🌕 Colonie lunaire",
   "Condition") + p5Lock("La colonie lunaire demande ta " +
   "station orbitale (écran Espace) comme étape logistique.") +
   foot;
  if (step === 0) return head("🌕 Fonder la colonie lunaire",
   "Étape 1 sur 3 · choisis le nom") +
   `<div class="p5-choices">` +
   ["Nouvelle Lagune", "Port Sika", "Havre Lunaire",
    "Cité des Étoiles", "Baobab Lunaire"].map(name =>
    choice("name", name, "🌕 " + name,
     "Le nom que les enfants de la Lune porteront")).join("") +
   `</div>` + foot;
  if (step === 1) return head("🌕 Style de gouvernance",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p5-choices">` +
   choice("style", "equilibree", "⚖️ Équilibrée",
    money(280000000) + " · gouverneur nommé, autonomie progressive") +
   choice("style", "autonome", "🗳️ Autonome dès le départ",
    money(340000000) + " · assemblée locale, colons plus fidèles") +
   `</div>` + foot;
  return confirm("🌕 Confirmer la fondation",
   "Étape 3 sur 3 · vérifie avant de payer",
   "Colonie <b>« " + esc(d.name || "Nouvelle Lagune") +
   " »</b>, gouvernance <b>" + esc(d.style || "equilibree") +
   "</b>. Elle grandira, naîtra des enfants, et demandera " +
   "un jour son autonomie — peut-être son indépendance.",
   "✅ Fonder la colonie lunaire");
 }
 if (kind === "mars") {
  if (!p5MarsUnlocked()) return head("🔴 Mission Mars habitée",
   "Condition") + p5Lock("Mars exige d'abord une base lunaire " +
   "terminée (Puissance) ou ta colonie lunaire fondée.") + foot;
  if (step === 0) return head("🔴 Mission Mars habitée",
   "Étape 1 sur 3 · taille de l'équipage") +
   `<p class="muted">Astronautes prêts : ` +
   p5ReadyAstronauts().length +
   `. Voyage de plusieurs années de jeu, sans retour rapide.</p>` +
   `<div class="p5-choices">` +
   choice("crewSize", "3", "🧑‍🚀 Équipage de 3",
    "Léger, rapide, fragile") +
   choice("crewSize", "4", "🧑‍🚀 Équipage de 4",
    "Équilibre classique") +
   choice("crewSize", "6", "🧑‍🚀 Équipage de 6",
    "Base plus forte, réserves plus lourdes") +
   `</div>` + foot;
  if (step === 1) return head("🔴 Ambition de la mission",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p5-choices">` +
   choice("ambition", "prudente", "🐢 Prudente",
    money(980000000) + " · plus lente, plus sûre") +
   choice("ambition", "standard", "🚀 Standard",
    money(820000000) + " · équilibre vitesse / risque") +
   choice("ambition", "audacieuse", "🔥 Audacieuse",
    money(680000000) + " · rapide, prestigieuse, risquée") +
   `</div>` + foot;
  return confirm("🔴 Confirmer la mission Mars",
   "Étape 3 sur 3 · vérifie avant de payer",
   "Équipage de <b>" + esc(d.crewSize || "4") +
   "</b>, ambition <b>" + esc(d.ambition || "standard") +
   "</b>. Préparation, voyage aller, atterrissage, base, " +
   "retour : plusieurs années de jeu que tout le pays suivra.",
   "✅ Lancer la préparation Mars");
 }
 if (kind === "satellite") {
  if (!p5Agency()) return head("🛰️ Satellite espion ou météo",
   "Condition") + p5Lock("Crée d'abord ton agence spatiale " +
   "dans l'écran Espace.") + foot;
  if (step === 0) return head("🛰️ Lancer un satellite",
   "Étape 1 sur 2 · choisis le type") +
   `<div class="p5-choices">` +
   choice("satType", "espion", "🕵️ Satellite espion",
    "Voir les mouvements rivaux, nourrir tes services secrets") +
   choice("satType", "météo", "🌦️ Météo ultra-précise",
    "Récoltes, pêche, alertes inondation/sécheresse à temps") +
   `</div>` + foot;
  return confirm("🛰️ Confirmer le lancement",
   "Étape 2 sur 2 · vérifie avant de payer",
   "Satellite <b>" + esc(d.satType || "météo") +
   "</b> en orbite : il vieillira, faudra le remplacer un " +
   "jour, et servira chaque jour d'ici là.",
   "✅ Lancer le satellite");
 }
 if (kind === "contrat-spatial") {
  if (step === 0) return head("🚀 Contrat spatial",
   "Étape 1 sur 2 · choisis le client") +
   `<p class="muted">${p5OffersLeftText()}.</p>` +
   `<div class="p5-choices">` +
   offers.filter(o => o.kind === "contrat-spatial" && !o.used)
    .map(o => choice("offerId", o.id,
     "🚀 " + esc(o.name), esc(o.service) + " · " +
     money(o.price))).join("") + `</div>` + foot;
  const offer = p5OfferById(d.offerId);
  return confirm("🚀 Confirmer le contrat",
   "Étape 2 sur 2 · vérifie",
   "Servir <b>" + esc(offer ? offer.name : "?") + "</b> : " +
   esc(offer ? offer.service : "") +
   ". Ton agence encaisse et gagne en prestige spatial.",
   "✅ Honorer le contrat");
 }
 if (kind === "cinema") {
  if (!p5MyStudio()) {
   if (step === 0) return head("🎬 Fonder ton studio de cinéma",
    "Étape 1 sur 2 · le projet") +
    `<div class="p5-choices">` +
    choice("projet", "studio", "🎬 Studio de cinéma",
     money(9000000) + " · sagas, stars, festivals, prix") +
    `</div>` + foot;
   return confirm("🎬 Confirmer la fondation",
    "Étape 2 sur 2 · vérifie avant de payer",
    "Ton studio racontera les histoires du pays : films, " +
    "sagas si le public suit, stars et festivals.",
    "✅ Fonder mon studio");
  }
  if (step === 0) return head("🎬 Lancer un film",
   "Étape 1 sur 3 · choisis le genre") +
   `<div class="p5-choices">` +
   P5_GENRES_FILM.slice(0, 8).map(genre =>
    choice("genre", genre, "🎬 " + genre,
     "Le public décidera du box-office")).join("") +
   `</div>` + foot;
  if (step === 1) return head("🎬 Budget du film",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p5-choices">` +
   choice("budget", "petit", "🌱 Petit budget", money(2500000)) +
   choice("budget", "moyen", "🎥 Budget moyen", money(7000000)) +
   choice("budget", "grand", "🏆 Grand budget", money(16000000) +
    " · stars et décors") +
   `</div>` + foot;
  if (step === 2) return head("🎬 Campagne de sortie",
   "Étape 3 sur 4 · une seule décision") +
   `<div class="p5-choices">` +
   choice("marketing", "discret", "🤫 Discrète",
    "Le bouche-à-oreille fera le travail") +
   choice("marketing", "fort", "📣 Forte",
    "Affiches, radios, réseaux : tout le pays saura") +
   `</div>` + foot;
  return confirm("🎬 Confirmer le tournage",
   "Étape 4 sur 4 · vérifie avant de payer",
   "Film <b>" + esc(d.genre || "") + "</b>, budget <b>" +
   esc(d.budget || "moyen") + "</b>, campagne <b>" +
   esc(d.marketing || "discret") +
   "</b>. Titre, star et destin seront générés par la vie " +
   "du studio.",
   "✅ Lancer le tournage");
 }
 if (kind === "artiste") {
  if (step === 0) return head("🎵 Signer un artiste",
   "Étape 1 sur 2 · choisis l'artiste") +
   `<p class="muted">${p5OffersLeftText()}.</p>` +
   `<div class="p5-choices">` +
   offers.filter(o => o.kind === "artiste" && !o.used)
    .map(o => choice("offerId", o.id,
     "🎵 " + esc(o.name) + " · " + esc(o.style),
     o.fans.toLocaleString("fr-FR") + " fans · renommée " +
     Math.round(o.fame) + "/100 · signature " + money(o.cost)))
    .join("") + `</div>` + foot;
  const offer = p5OfferById(d.offerId);
  return confirm("🎵 Confirmer la signature",
   "Étape 2 sur 2 · vérifie avant de payer",
   "<b>" + esc(offer ? offer.name : "?") +
   "</b> sur ton label pour <b>" +
   (offer ? money(offer.cost) : "?") +
   "</b> : tubes générés, tournées, redevances partagées.",
   "✅ Signer l'artiste");
 }
 if (kind === "club") {
  if (step === 0) return head("⚽ Sponsoriser un club",
   "Étape 1 sur 2 · choisis le club") +
   `<p class="muted">${p5OffersLeftText()}.</p>` +
   `<div class="p5-choices">` +
   offers.filter(o => o.kind === "club" && !o.used)
    .map(o => choice("offerId", o.id,
     "⚽ " + esc(o.name) + " · " + esc(o.city),
     o.fans.toLocaleString("fr-FR") + " supporters · force " +
     Math.round(o.strength) + "/100 · " + money(o.cost)))
    .join("") + `</div>` + foot;
  const offer = p5OfferById(d.offerId);
  return confirm("⚽ Confirmer le sponsoring",
   "Étape 2 sur 2 · vérifie avant de payer",
   "Tes marques sur les maillots de <b>" +
   esc(offer ? offer.name : "?") + "</b> pour <b>" +
   (offer ? money(offer.cost) : "?") +
   "</b> : visibilité chaque journée de ligue.",
   "✅ Sponsoriser le club");
 }
 if (kind === "pari") {
  if (step === 0) return head("🎲 Parier sur un match",
   "Étape 1 sur 3 · choisis le club") +
   `<p class="muted">Petites mises seulement (plafond ` +
   money(500000) + `) : le pari reste un jeu, jamais un ` +
   `budget.</p><div class="p5-choices">` +
   [...P.sport.clubs].sort((a, b) => b.points - a.points)
    .slice(0, 6).map(club =>
    choice("clubId", String(club.id),
     "⚽ " + esc(club.name),
     club.points + " pts · force " + Math.round(club.strength) +
     "/100")).join("") + `</div>` + foot;
  if (step === 1) return head("🎲 Ta mise",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p5-choices">` +
   choice("stake", "50000", "🎲 " + money(50000), "Mise prudente") +
   choice("stake", "150000", "🎲 " + money(150000), "Mise modérée") +
   choice("stake", "400000", "🎲 " + money(400000),
    "Mise forte, toujours plafonnée") +
   `</div>` + foot;
  const club = P.sport.clubs.find(c => c.id === Number(d.clubId));
  return confirm("🎲 Confirmer le pari",
   "Étape 3 sur 3 · vérifie avant de payer",
   money(Number(d.stake) || 0) + " sur <b>" +
   esc(club ? club.name : "?") +
   "</b>, réglé à la prochaine journée de ligue. Le football " +
   "ne doit rien à personne.",
   "✅ Placer le pari");
 }
 if (kind === "jeux") {
  if (!p5MyGameStudio()) {
   if (step === 0) return head("🎮 Fonder ton studio de jeux",
    "Étape 1 sur 2 · le projet") +
    `<div class="p5-choices">` +
    choice("projet", "studio", "🎮 Studio de jeux vidéo",
     money(6000000) + " · communauté de joueurs, notes, revenus") +
    `</div>` + foot;
   return confirm("🎮 Confirmer la fondation",
    "Étape 2 sur 2 · vérifie avant de payer",
    "Ton studio créera des jeux que la communauté fera vivre " +
    "— ou désertera si tu la négliges.",
    "✅ Fonder mon studio de jeux");
  }
  if (step === 0) return head("🎮 Lancer un jeu",
   "Étape 1 sur 3 · choisis le genre") +
   `<div class="p5-choices">` +
   P5_GAME_GENRES.slice(0, 8).map(genre =>
    choice("genre", genre, "🎮 " + genre,
     "La communauté jugera à la sortie")).join("") +
   `</div>` + foot;
  if (step === 1) return head("🎮 Budget du jeu",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p5-choices">` +
   choice("budget", "petit", "🌱 Petit budget", money(1200000)) +
   choice("budget", "moyen", "🎮 Budget moyen", money(3500000)) +
   choice("budget", "grand", "🏆 Grand budget", money(8000000)) +
   `</div>` + foot;
  return confirm("🎮 Confirmer le développement",
   "Étape 3 sur 3 · vérifie avant de payer",
   "Jeu <b>" + esc(d.genre || "") + "</b>, budget <b>" +
   esc(d.budget || "moyen") +
   "</b>. Titre et destin générés par la vie du studio.",
   "✅ Lancer le développement");
 }
 if (kind === "influenceur") {
  if (step === 0) return head("📱 Sponsoriser un influenceur",
   "Étape 1 sur 3 · choisis l'influenceur") +
   `<p class="muted">${p5OffersLeftText()}.</p>` +
   `<div class="p5-choices">` +
   offers.filter(o => o.kind === "influenceur" && !o.used)
    .map(o => choice("offerId", o.id,
     "📱 " + esc(o.name) + " · " + esc(o.niche),
     o.followers.toLocaleString("fr-FR") + " abonnés · " +
     "engagement " + Math.round(o.engagement) + "/100 · " +
     money(o.cost))).join("") + `</div>` + foot;
  if (step === 1) {
   const products = p5Products().slice(0, 6);
   return head("📱 Quelle marque promouvoir ?",
    "Étape 2 sur 3 · une seule décision") +
    `<div class="p5-choices">` +
    (products.length ? products.map(p =>
     choice("productName", p.name, "🏷️ " + esc(p.name),
      "Ventes attribuées en direct pendant 30 jours")).join("")
     : choice("productName", g.company || "ta marque",
       "🏷️ " + esc(g.company || "Ta marque"),
       "Crée un produit pour des ventes mesurées")) +
    `</div>` + foot;
  }
  const offer = p5OfferById(d.offerId);
  return confirm("📱 Confirmer la campagne",
   "Étape 3 sur 3 · vérifie avant de payer",
   "<b>" + esc(offer ? offer.name : "?") + "</b> sponsorise " +
   "« <b>" + esc(d.productName || "") + "</b> » pour <b>" +
   (offer ? money(offer.cost) : "?") +
   "</b> sur 30 jours. Polémique possible : tu trancheras " +
   "au centre.",
   "✅ Lancer la campagne");
 }
 if (kind === "universite") {
  if (step === 0) return head("🎓 Investir dans l'université",
   "Étape 1 sur 2 · choisis le programme") +
   `<p class="muted">` + esc(P.university.name) +
   ` · classement mondial ~` + P.university.ranking + `.</p>` +
   `<div class="p5-choices">` +
   choice("program", "chaire", "🎓 Chaire de recherche",
    money(4500000) + " · attirer un génie") +
   choice("program", "bourses", "🎒 Bourses étudiants",
    money(2200000) + " · talents des quartiers") +
   choice("program", "laboratoire", "🔬 Laboratoire",
    money(7000000) + " · percées scientifiques") +
   choice("program", "bibliotheque", "📚 Bibliothèque",
    money(3000000) + " · attirer le monde entier") +
   `</div>` + foot;
  return confirm("🎓 Confirmer l'investissement",
   "Étape 2 sur 2 · vérifie avant de payer",
   "Programme <b>" + esc(d.program || "chaire") + "</b> à " +
   esc(P.university.name) +
   " : génies formés, étudiants étrangers attirés, recherche " +
   "renforcée.",
   "✅ Financer le programme");
 }
 if (kind === "musee") {
  if (step === 0) return head("🏛️ Soutenir un musée",
   "Étape 1 sur 3 · choisis le musée") +
   `<div class="p5-choices">` +
   P.museums.places.slice(0, 5).map(m =>
    choice("museumId", String(m.id), "🏛️ " + esc(m.name),
     "collection " + Math.round(m.collection) + "/100 · " +
     esc(m.exhibition))).join("") + `</div>` + foot;
  if (step === 1) return head("🏛️ Type de soutien",
   "Étape 2 sur 3 · une seule décision") +
   `<div class="p5-choices">` +
   choice("program", "exposition", "🖼️ Nouvelle exposition",
    money(1800000) + " · visiteurs et écoles") +
   choice("program", "aile", "🏛️ Nouvelle aile",
    money(8000000) + " · collection et tourisme durables") +
   `</div>` + foot;
  const museum = P.museums.places.find(m =>
   m.id === Number(d.museumId));
  return confirm("🏛️ Confirmer le soutien",
   "Étape 3 sur 3 · vérifie avant de payer",
   "<b>" + esc(museum ? museum.name : "?") + "</b>, programme " +
   "<b>" + esc(d.program || "exposition") +
   "</b> : patrimoine vivant et touristes attirés.",
   "✅ Soutenir le musée");
 }
 return "";
}

/* ---------- Vues Espace ---------- */

function p5AstronautsHtml() {
 const P = p5Ensure();
 const A = P.astronauts;
 const mission = A.crewedMission;
 return `<div class="card">
  <h3>🧑‍🚀 Astronautes nommés, entraînement, héros</h3>
  ${p5Agency() ? `<p class="muted">Centre d'entraînement niveau
   ${A.centerLevel} · ${A.roster.length} astronaute(s) ·
   ${p5ReadyAstronauts().length} prêt(s) au vol ·
   ${A.heroes.length} héros national(aux).
   ${p5OffersLeftText()} pour recruter.</p>
   <div class="row">
    <button onclick="p5WizardStart('astronaute')">🧑‍🚀 Recruter — assistant guidé</button>
    <button class="secondary" onclick="p5TrainCenter()">🏋️ Renforcer le centre (${money(2500000 * (A.centerLevel + 1))})</button>
    <button class="secondary" onclick="p5LaunchCrewed()" ${mission ? "disabled" : ""}>🚀 Mission habitée</button>
   </div>
   ${mission ? `<p><b>Mission « ${esc(mission.name)} »</b>
    (${esc(mission.kind)}) : ${mission.crewNames.map(esc).join(", ")}
    · retour dans ${Math.max(0, mission.daysLeft)} jour(s).</p>
    ${bar("Avancement de la mission", mission.progress)}` : ""}
   ${A.roster.map(a => `<div class="item"><b>${esc(a.name)}</b>
    <small class="muted">· ${a.age} ans · ${esc(a.specialty)} ·
    ${esc(a.status)}${a.hero ? " · 🏅 héros national" : ""} ·
    ${a.missions} mission(s) · renommée ${Math.round(a.fame)}/100
    ${a.injuredUntil > p5Day() ? " · 🩹 blessé jusqu'au jour " + a.injuredUntil : ""}</small>
    ${bar("Entraînement", a.training)}${bar("Forme", a.fitness)}
    ${a.hero ? `<div class="row"><button class="secondary" onclick="p5CelebrateHero('${esc(a.name).replace(/'/g, "")}')">🏅 Cérémonie nationale (${money(500000)})</button></div>` : ""}
   </div>`).join("") || `<p class="muted">Aucun astronaute recruté :
   les héros étrangers, eux, volent déjà.</p>`}`
  : p5Lock("Crée ton agence spatiale dans l'écran Espace pour " +
    "recruter tes astronautes nommés, les entraîner et en " +
    "faire des héros nationaux.")}
  <div><small class="muted">Héros étrangers : ${A.worldHeroes.map(h =>
   esc(h.name) + " (" + esc(h.country) + ", " + h.missions +
   " missions)").join(" · ")}</small></div>
 </div>`;
}
function p5StationHtml() {
 const P = p5Ensure();
 const S = P.station;
 return `<div class="card">
  <h3>🛰️ Station spatiale, expériences, brevets</h3>
  ${p5Station() ? `<p class="muted">${S.modules.filter(m =>
    m.stage === "en service").length} module(s) en service ·
   équipage à bord : ${S.crew.map(esc).join(", ") || "rotation en cours"} ·
   priorité ${esc(S.focus)} · ${S.patents.length} brevet(s) ·
   redevances cumulées ${money(P.stats.patentRoyalties)}.</p>
   <div class="row"><button onclick="p5WizardStart('module')">🛰️ Ajouter un module — assistant guidé</button></div>
   ${S.modules.map(m => `<div class="item"><b>${esc(m.name)}</b>
    <small class="muted">· ${esc(m.kind)} · ${esc(m.stage)}</small>
    ${m.stage === "construction" ? bar("Construction", m.progress) : ""}
   </div>`).join("")}
   ${S.experiments.slice(0, 5).map(e => `<div class="item">🔬
    <small>${esc(e.name)} (${esc(e.scientist)}) · ${esc(e.stage)}</small>
    ${e.stage === "en cours" ? bar("Expérience", e.progress) : ""}
   </div>`).join("")}
   ${S.patents.slice(0, 5).map(p => `<div class="item">📜
    <small>${esc(p.name)} · valeur ${money(p.value)} ·
    redevances ~${money(p.royaltyPerDay)}/jour</small></div>`).join("")}`
  : p5Lock("Lance ta station orbitale dans l'écran Espace : " +
    "modules, expériences en apesanteur et brevets suivront. " +
    S.rivalStations + " station(s) rivale(s) tournent déjà.")}
 </div>`;
}
function p5MiningHtml() {
 const P = p5Ensure();
 const M = P.mining;
 return `<div class="card">
  <h3>⛏️ Mines d'astéroïdes et métaux rares</h3>
  <p class="muted">Indice des métaux rares :
  <b>${Math.round(M.metalIndex)}</b> · offre nouvelle
  ${Math.round(M.supply).toLocaleString("fr-FR")} unités ·
  revenus miniers cumulés ${money(P.stats.miningRevenue)}.
  Quand tes minerais arrivent, l'électronique et les batteries
  coûtent moins cher sur Terre : la demande respire.</p>
  ${p5Station()
   ? `<div class="row"><button onclick="p5WizardStart('mine')">⛏️ Mission minière — assistant guidé</button></div>`
   : p5Lock("Les mines demandent ta station orbitale (écran Espace).")}
  ${M.operations.slice(0, 4).map(o => `<div class="item"><b>${esc(o.name)}</b>
   <small class="muted">· ${esc(o.asteroidName)} (${esc(o.metal)}) ·
   ${esc(o.stage)}${o.stage !== "terminée" ? " · retour dans " +
   Math.max(0, o.daysLeft) + " jour(s)" : ""}</small>
   ${o.stage !== "terminée" ? bar("Mission", o.progress) : ""}
  </div>`).join("")}
  ${M.asteroids.slice(0, 8).map(a => `<div class="item">☄️
   <small><b>${esc(a.name)}</b> · ${esc(a.metal)} · richesse
   ${a.richness}/100 · distance ${a.distance}/5
   ${a.claimedBy ? "· revendiqué par " + esc(a.claimedBy) : "· libre"}</small>
  </div>`).join("")}
 </div>`;
}
function p5ColonyHtml() {
 const P = p5Ensure();
 const C = P.colony;
 return `<div class="card">
  <h3>🌕 Colonie lunaire</h3>
  ${C.founded ? `<p><b>« ${esc(C.name)} »</b> ·
   ${C.population.toLocaleString("fr-FR")} colons ·
   ${C.habitats} habitat(s) · gouverneur ${esc(C.governor)} ·
   statut : <b>${esc(C.status)}</b> · réserves
   ${Math.round(C.supplyDays)} jours · ${C.births} naissance(s)
   sur la Lune.</p>
   ${bar("Autonomie (eau, oxygène, nourriture)", C.autonomy)}
   ${bar("Moral des colons", C.morale)}
   ${bar("Sentiment d'indépendance", C.independence)}
   <p class="muted">Plus la colonie grandit et devient autonome,
   plus elle demandera à décider seule : autonomie d'abord,
   indépendance ensuite. Tes réponses au centre écriront cette
   histoire.</p>`
  : `<p class="muted">${C.rivalBases} base(s) lunaire(s) rivale(s)
   grandissent déjà. Une base lunaire terminée (Puissance) ou
   ta propre fondation ouvrira la colonie.</p>
   ${p5Station()
    ? `<div class="row"><button onclick="p5WizardStart('colonie')">🌕 Fonder la colonie — assistant guidé</button></div>`
    : p5Lock("La fondation demande ta station orbitale (écran Espace).")}`}
 </div>`;
}
function p5MarsHtml() {
 const P = p5Ensure();
 const M = P.mars.mission;
 return `<div class="card">
  <h3>🔴 Mission Mars habitée</h3>
  ${M ? `<p><b>« ${esc(M.ship)} »</b> · étape :
   ${esc(M.stage)} · équipage ${M.crewNames.map(esc).join(", ")} ·
   encore ${Math.max(0, M.daysLeft)} jour(s) de voyage
   (${(M.totalDays / 365).toFixed(1)} années au total).</p>
   ${bar("Voyage martien", M.progress)}
   ${bar("Moral de l'équipage", M.morale)}
   ${bar("Réserves", M.supplies)}`
  : P.mars.landed ? `<p>🏆 Mars a été atteinte : base de
   ${P.mars.basePopulation} personne(s) qui continue de vivre.
   Une nouvelle mission peut repartir.</p>
   <div class="row"><button onclick="p5WizardStart('mars')">🔴 Nouvelle mission Mars — assistant guidé</button></div>`
  : p5MarsUnlocked()
   ? `<p class="muted">La Lune est acquise : Mars est à portée.
     Voyage de plusieurs années de jeu, équipage de héros,
     course avec les rivaux (${Math.round(P.mars.rivalProgress)} %
     de leur préparation).</p>
     <div class="row"><button onclick="p5WizardStart('mars')">🔴 Préparer Mars — assistant guidé</button></div>`
   : p5Lock("Mars exige d'abord une base lunaire terminée " +
     "(Puissance) ou ta colonie lunaire. Préparation rivale : " +
     Math.round(P.mars.rivalProgress) + " %.")}
 </div>`;
}
function p5SatsHtml() {
 const P = p5Ensure();
 const S = P.sats;
 return `<div class="card">
  <h3>🛰️ Satellites espions et météo ultra-précise</h3>
  <p class="muted">Tes satellites : ${S.mine.length} ·
  précision météo <b>${Math.round(S.forecast)} %</b> ·
  bonus renseignement +${Math.round(S.intelBoost)} ·
  constellations étrangères : ${S.worldSpy} espions,
  ${S.worldWeather} météo.</p>
  ${p5Agency()
   ? `<div class="row"><button onclick="p5WizardStart('satellite')">🛰️ Lancer un satellite — assistant guidé</button></div>`
   : p5Lock("Crée ton agence spatiale dans l'écran Espace.")}
  ${S.mine.map(s => `<div class="item"><b>${esc(s.name)}</b>
   <small class="muted">· ${esc(s.type)} · santé
   ${Math.round(s.health)} % · ${s.ageDays} jour(s) en orbite</small>
   ${bar("Santé du satellite", s.health)}</div>`).join("") ||
   `<p class="muted">Aucun satellite espion ni météo à toi :
   tes services secrets et tes agriculteurs attendent.</p>`}
 </div>`;
}
function p5DefenseHtml() {
 const P = p5Ensure();
 const D = P.defense;
 return `<div class="card">
  <h3>☄️ Défense planétaire contre les astéroïdes</h3>
  <p class="muted">Réseau de télescopes ${Math.round(D.telescopes)}/100 ·
  programme niveau ${D.programLevel} · ${D.deflected} déviation(s) ·
  ${D.nearMisses} passage(s) au large · ${D.impacts} impact(s).</p>
  ${bar("Surveillance du ciel", D.telescopes)}
  <div class="row"><button onclick="p5FundDefense()">🔭 Renforcer la défense planétaire (${money(6000000)})</button></div>
  ${D.threats.filter(t => t.status === "surveillée").map(t =>
   `<div class="item">☄️ <b>${esc(t.name)}</b>
    <small class="muted">· ${t.sizeM} m · probabilité d'impact
    ${t.probability.toFixed(1)} % · croisement dans
    ${Math.max(0, t.daysLeft)} jour(s)
    ${t.deflected ? "· déviée" : ""}</small>
    ${bar("Probabilité d'impact", t.probability)}</div>`).join("") ||
   `<p class="muted">Aucune menace suivie pour l'instant : le ciel
   est surveillé, jour et nuit.</p>`}
 </div>`;
}
function p5SpaceRivalsHtml() {
 const P = p5Ensure();
 const R = P.spaceRivals;
 return `<div class="card">
  <h3>🚀 Entreprises spatiales concurrentes</h3>
  <p class="muted">Indice des prix de lancement :
  <b>${Math.round(R.launchPriceIndex)}</b> (la concurrence les
  fait baisser) · contrats remportés par ton agence :
  ${R.contracts} (${money(R.contractIncome)}).
  ${p5OffersLeftText()} pour les contrats.</p>
  ${p5Agency()
   ? `<div class="row"><button onclick="p5WizardStart('contrat-spatial')">🚀 Contrat spatial — assistant guidé</button></div>`
   : p5Lock("Crée ton agence spatiale pour disputer les contrats.")}
  ${[...R.companies].sort((a, b) =>
    b.milestoneIdx - a.milestoneIdx).map(co =>
   `<div class="item"><b>${esc(co.name)}</b>
    <small class="muted">· PDG ${esc(co.ceo)}${co.backer ?
    " · soutenue par " + esc(co.backer) : ""} · ambition
    ${esc(co.ambition)} · ${co.rockets} fusée(s) · dernière étape :
    ${esc(P5_MILESTONES[Math.max(0, co.milestoneIdx - 1)] || "débuts")}</small>
    ${bar("Prochaine étape : " +
     esc(P5_MILESTONES[co.milestoneIdx] || "domination orbitale"),
     co.progress)}
   </div>`).join("")}
 </div>`;
}
function p5SpatialView() {
 const P = p5Ensure();
 return `<h1>🚀 Espace approfondi</h1>
 <p class="muted">Astronautes héros, station et brevets, mines
 d'astéroïdes, colonie lunaire, Mars, satellites espions et
 météo, défense planétaire et concurrents qui peuvent te
 devancer. Le socle (agence, fusées, station) reste dans
 l'écran Espace ; ici, tout ce qui vit au-delà.</p>
 <div class="grid">
  ${block("Astronautes prêts", p5ReadyAstronauts().length,
   P.astronauts.heroes.length + " héros national(aux)", "blue")}
  ${block("Brevets orbitaux", P.station.patents.length,
   money(P.stats.patentRoyalties) + " de redevances", "green")}
  ${block("Indice métaux rares", Math.round(P.mining.metalIndex),
   money(P.stats.miningRevenue) + " de minerais vendus", "gold")}
  ${block("Colonie lunaire", P.colony.founded
    ? P.colony.population.toLocaleString("fr-FR") + " colons"
    : "Non fondée", P.colony.founded ? esc(P.colony.name) +
    " · " + esc(P.colony.status) : "La Lune t'attend", "blue")}
  ${block("Mars", P.mars.landed ? "Atteinte 🏆"
    : P.mars.mission ? Math.round(P.mars.mission.progress) + " %"
    : "À préparer", "Course rivale " +
    Math.round(P.mars.rivalProgress) + " %", "gold")}
  ${block("Météo ultra-précise", Math.round(P.sats.forecast) + " %",
   P.sats.mine.length + " satellite(s) à toi", "green")}
 </div>
 ${p5Wizard ? p5WizardHtml() : ""}
 ${p5Fold("p5-astronautes", "🧑‍🚀 Astronautes, entraînement, héros nationaux", p5AstronautsHtml(), true)}
 ${p5Fold("p5-station", "🛰️ Station spatiale, expériences, brevets", p5StationHtml())}
 ${p5Fold("p5-mines", "⛏️ Mines d'astéroïdes, métaux rares", p5MiningHtml())}
 ${p5Fold("p5-colonie", "🌕 Colonie lunaire et indépendance", p5ColonyHtml())}
 ${p5Fold("p5-mars", "🔴 Mission Mars habitée, plusieurs années", p5MarsHtml())}
 ${p5Fold("p5-satellites", "🛰️ Satellites espions et météo ultra-précise", p5SatsHtml())}
 ${p5Fold("p5-defense-planetaire", "☄️ Défense planétaire", p5DefenseHtml())}
 ${p5Fold("p5-concurrents-spatiaux", "🚀 Entreprises spatiales concurrentes", p5SpaceRivalsHtml())}`;
}

/* ---------- Vues Culture ---------- */

function p5CinemaHtml() {
 const P = p5Ensure();
 const C = P.cinema;
 const mine = p5MyStudio();
 return `<div class="card">
  <h3>🎬 Cinéma, sagas, stars, festivals, prix</h3>
  <p class="muted">${mine ? "Ton studio : <b>" + esc(mine.name) +
   "</b> · " + mine.filmsDone + " film(s) · " + mine.awards +
   " prix." : "Tu n'as pas encore de studio : les concurrents " +
   "tournent déjà."} Prochain festival dans
   ${Math.max(0, C.festival.nextDay - p5Day())} jour(s).</p>
  <div class="row"><button onclick="p5WizardStart('cinema')">${mine
   ? "🎬 Lancer un film" : "🎬 Fonder mon studio"} — assistant guidé</button></div>
  ${C.films.slice(0, 7).map(f => `<div class="item"><b>« ${esc(f.title)} »</b>
   <small class="muted">· ${esc(f.genre)} · ${esc(f.studioName)} ·
   avec ${esc(f.star)} · ${esc(f.stage)}
   ${f.saga > 1 ? "· saga épisode " + f.saga : ""}
   ${f.critics ? "· critiques " + f.critics + "/100" : ""}
   ${f.boxOffice ? "· box-office " + money(f.boxOffice) : ""}</small>
   ${f.stage === "production" ? bar("Tournage", f.progress) : ""}
  </div>`).join("")}
  <div><small class="muted">Stars : ${[...C.stars]
   .sort((a, b) => b.fame - a.fame).slice(0, 5).map(s =>
   esc(s.name) + " (" + Math.round(s.fame) + ", " + s.awards +
   " prix)").join(" · ")}</small></div>
  ${C.festival.history.slice(0, 3).map(h => `<div class="item">🏆
   <small>Festival jour ${h.day} : « ${esc(h.film)} » (${esc(h.studio)}),
   interprétation ${esc(h.star)}.</small></div>`).join("")}
 </div>`;
}
function p5MusicHtml() {
 const P = p5Ensure();
 const M = P.music;
 return `<div class="card">
  <h3>🎵 Musique, artistes signés, tubes, tournées</h3>
  <p class="muted">${M.myLabel ? "Ton label signe " +
   M.artists.filter(a => a.owner === "samuel").length +
   " artiste(s) · revenus " + money(P.stats.musicRevenue) + "."
   : "Aucun artiste signé sur ton label pour l'instant."}
   ${p5OffersLeftText()} pour signer.</p>
  <div class="row"><button onclick="p5WizardStart('artiste')">🎵 Signer un artiste — assistant guidé</button></div>
  ${[...M.songs].sort((a, b) => a.chart - b.chart).slice(0, 6)
   .map(s => `<div class="item"><b>#${s.chart} « ${esc(s.title)} »</b>
    <small class="muted">· ${esc(s.artistName)} · ${esc(s.style)}
    ${s.owner === "samuel" ? "· ton artiste" : ""}
    ${s.hit ? "· 🔥 tube" : ""} ·
    ${s.streams.toLocaleString("fr-FR")} écoutes</small>
   </div>`).join("")}
  ${M.artists.slice(0, 7).map(a => `<div class="item"><b>${esc(a.name)}</b>
   <small class="muted">· ${esc(a.style)} ·
   ${a.fans.toLocaleString("fr-FR")} fans · renommée
   ${Math.round(a.fame)}/100${a.owner === "samuel" ?
   " · <b>signé chez toi</b>" : ""}
   ${a.touringUntil > p5Day() ? " · 🎤 en tournée" : ""}</small>
  </div>`).join("")}
 </div>`;
}
function p5SportHtml() {
 const P = p5Ensure();
 const S = P.sport;
 const standings = [...S.clubs].sort((a, b) =>
  b.points - a.points ||
  (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst));
 return `<div class="card">
  <h3>⚽ Sport, ligues, transferts, supporters, paris</h3>
  <p class="muted">Ligue saison ${S.season}, journée ${S.round} ·
  prochaine journée dans ${Math.max(0, S.nextMatchDay - p5Day())}
  jour(s) · supporters ${Math.round(S.supporters)}/100 ·
  ${P.stats.transfersDone} transfert(s) ·
  paris : ${P.stats.betsWon} gagné(s), ${P.stats.betsLost} perdu(s)
  (petites mises seulement).</p>
  <div class="row">
   <button onclick="p5WizardStart('club')">⚽ Sponsoriser un club — assistant guidé</button>
   <button class="secondary" onclick="p5WizardStart('pari')">🎲 Parier (petite mise)</button>
  </div>
  ${standings.map((club, i) => `<div class="item"><b>${i + 1}.
   ${esc(club.name)}</b> <small class="muted">· ${esc(club.city)} ·
   ${club.points} pts (${club.wins}V ${club.draws}N ${club.losses}D) ·
   ${club.fans.toLocaleString("fr-FR")} supporters
   ${S.sponsoredClubId === club.id ? "· <b>sponsorisé par tes marques</b>" : ""}</small>
  </div>`).join("")}
  ${S.transfers.slice(0, 4).map(t => `<div class="item">⚽
   <small>Transfert : ${esc(t.player)} de ${esc(t.from)} à
   ${esc(t.to)} pour ${money(t.fee)} (jour ${t.day}).</small></div>`).join("")}
  <div><small class="muted">Meilleurs buteurs : ${[...S.players]
   .sort((a, b) => b.goals - a.goals).slice(0, 4).map(p =>
   esc(p.name) + " (" + p.goals + ", " + esc(p.clubName) + ")")
   .join(" · ")}</small></div>
 </div>`;
}
function p5GamesHtml() {
 const P = p5Ensure();
 const G = P.games;
 const mine = p5MyGameStudio();
 return `<div class="card">
  <h3>🎮 Studio de jeux vidéo et communauté</h3>
  <p class="muted">${mine ? "Ton studio : <b>" + esc(mine.name) +
   "</b> · revenus " + money(P.stats.gameRevenue) + "." :
   "Pas encore de studio de jeux à toi."}
   Communauté totale : ${G.community.toLocaleString("fr-FR")}
   joueurs actifs.</p>
  <div class="row"><button onclick="p5WizardStart('jeux')">${mine
   ? "🎮 Lancer un jeu" : "🎮 Fonder mon studio"} — assistant guidé</button></div>
  ${G.titles.slice(0, 7).map(t => `<div class="item"><b>« ${esc(t.title)} »</b>
   <small class="muted">· ${esc(t.genre)} · ${esc(t.studioName)} ·
   ${esc(t.stage)}${t.reviews ? " · notes " + t.reviews + "/100" : ""}
   ${t.players ? " · " + t.players.toLocaleString("fr-FR") +
   " joueurs" : ""}${t.owner === "samuel" ?
   " · toxicité " + Math.round(t.toxicity) + "/100" : ""}</small>
   ${t.stage === "développement" ? bar("Développement", t.progress) : ""}
  </div>`).join("")}
 </div>`;
}
function p5InfluencersHtml() {
 const P = p5Ensure();
 const I = P.influencers;
 return `<div class="card">
  <h3>📱 Influenceurs sponsorisés par tes marques</h3>
  <p class="muted">${p5OffersLeftText()} pour lancer une campagne
  de 30 jours : ventes attribuées et réputation en direct,
  polémiques possibles à trancher au centre.</p>
  <div class="row"><button onclick="p5WizardStart('influenceur')">📱 Campagne influenceur — assistant guidé</button></div>
  ${I.campaigns.slice(0, 4).map(c => `<div class="item"><b>${esc(c.influencerName)}
   × « ${esc(c.productName)} »</b>
   <small class="muted">· ${esc(c.stage)} ·
   ${c.sales.toLocaleString("fr-FR")} ventes ·
   ${money(c.cost)} investis</small></div>`).join("")}
  ${[...I.people].sort((a, b) => b.followers - a.followers)
   .slice(0, 7).map(inf => `<div class="item"><b>${esc(inf.name)}</b>
   <small class="muted">· ${esc(inf.niche)} ·
   ${inf.followers.toLocaleString("fr-FR")} abonnés · engagement
   ${Math.round(inf.engagement)}/100 · authenticité
   ${Math.round(inf.authenticity)}/100</small></div>`).join("")}
 </div>`;
}
function p5UniversityHtml() {
 const P = p5Ensure();
 const U = P.university;
 return `<div class="card">
  <h3>🎓 Université, génies, monde attiré</h3>
  <p><b>${esc(U.name)}</b> · classement mondial ~${U.ranking} ·
  ${U.students.toLocaleString("fr-FR")} étudiants ·
  ${U.foreignShare.toFixed(1)} % d'étrangers · ${U.chairs}
  chaire(s) financée(s) · ${U.breakthroughs} percée(s).</p>
  ${bar("Attractivité mondiale", U.attractiveness)}
  <div class="row"><button onclick="p5WizardStart('universite')">🎓 Investir dans l'université — assistant guidé</button></div>
  ${U.faculties.map(f => `<div class="item"><b>${esc(f.field)}</b>
   <small class="muted">· doyen ${esc(f.dean)} ·
   ${f.students.toLocaleString("fr-FR")} étudiants</small>
   ${bar("Niveau de la faculté", f.level)}</div>`).join("")}
  ${U.geniuses.slice(0, 6).map(genius => `<div class="item">🎓
   <b>${esc(genius.name)}</b>
   <small class="muted">· ${genius.age} ans · ${esc(genius.field)} ·
   brillance ${Math.round(genius.brilliance)}/100 · venu de
   ${esc(genius.origin)} · ${genius.breakthroughs} percée(s)</small>
  </div>`).join("")}
 </div>`;
}
function p5MuseumsHtml() {
 const P = p5Ensure();
 const M = P.museums;
 return `<div class="card">
  <h3>🏛️ Musées, patrimoine, touristes</h3>
  <p class="muted">Touristes culturels présents :
  ${M.tourists.toLocaleString("fr-FR")} · revenus touristiques
  cumulés ${money(P.stats.touristRevenue)} ·
  ${P.stats.museumVisitors.toLocaleString("fr-FR")} visites.</p>
  <div class="row"><button onclick="p5WizardStart('musee')">🏛️ Soutenir un musée — assistant guidé</button></div>
  ${M.places.map(m => `<div class="item"><b>${esc(m.name)}</b>
   <small class="muted">· conservateur ${esc(m.curator)} ·
   exposition « ${esc(m.exhibition)} » ·
   ${m.dailyVisitors.toLocaleString("fr-FR")} visiteurs/jour ·
   billet ${money(m.ticket)}${m.mine ? " · <b>soutenu par toi</b>" : ""}</small>
   ${bar("Collection", m.collection)}</div>`).join("")}
  ${M.heritage.map(h => `<div class="item">🏛️
   <small><b>${esc(h.name)}</b> · état ${Math.round(h.condition)}/100 ·
   ${h.protected ? "protégé" : "non protégé"} ·
   ${h.visitors.toLocaleString("fr-FR")} visites</small>
   ${bar("État du patrimoine", h.condition)}</div>`).join("")}
 </div>`;
}
function p5ChronicleHtml() {
 const P = p5Ensure();
 const C = P.chronicle;
 return `<div class="card">
  <h3>📖 Ton histoire, écrite par les historiens</h3>
  <p class="muted">Historiens : ${C.historians.map(h =>
   esc(h.name) + " (" + esc(h.specialty) + ")").join(" · ")} ·
  ${C.entries.length} chapitre(s) · héritage
  ${Math.round(C.legacy)}/1000 ·
  ${C.booksSold.toLocaleString("fr-FR")} exemplaires vendus.
  Rien n'est écrit d'avance : chaque page vient de ta partie.</p>
  ${bar("Héritage historique", C.legacy / 10)}
  <div class="row"><button onclick="p5PublishChronicle()">📖 Publier la chronique (${money(400000)})</button></div>
  ${C.entries.slice(0, 12).map(e => `<div class="item">
   <b>Jour ${e.day} — ${esc(e.title)}</b>
   <div><small>${esc(e.text)}</small></div>
   <div><small class="muted">— ${esc(e.historian)}, historien du jeu</small></div>
  </div>`).join("") || `<p class="muted">Les historiens ouvrent
   leur premier cahier…</p>`}
 </div>`;
}
function p5CultureView() {
 const P = p5Ensure();
 return `<h1>🎭 Culture et loisirs</h1>
 <p class="muted">Cinéma et sagas, musique et tubes, ligues et
 transferts, jeux vidéo et communauté, influenceurs de tes
 marques, université des génies, musées et touristes — et ton
 histoire personnelle, écrite chaque jour par les historiens
 du jeu.</p>
 <div class="grid">
  ${block("Films sortis", P.stats.filmsReleased,
   P.stats.awards + " prix au festival", "blue")}
  ${block("Tubes", P.stats.hits,
   P.stats.songsReleased + " titre(s) sorti(s)", "green")}
  ${block("Ligue", "Saison " + P.sport.season,
   "Supporters " + Math.round(P.sport.supporters) + "/100", "gold")}
  ${block("Joueurs actifs", P.games.community.toLocaleString("fr-FR"),
   P.stats.gamesReleased + " jeu(x) sorti(s)", "blue")}
  ${block("Université", "~" + P.university.ranking + " mondial",
   P.stats.geniusesFormed + " génie(s) formé(s)", "green")}
  ${block("Héritage", Math.round(P.chronicle.legacy) + "/1000",
   P.chronicle.entries.length + " chapitre(s) écrit(s)", "gold")}
 </div>
 ${p5Wizard ? p5WizardHtml() : ""}
 ${p5Fold("p5-cinema", "🎬 Cinéma, sagas, stars, festivals, prix", p5CinemaHtml(), true)}
 ${p5Fold("p5-musique", "🎵 Musique, artistes signés, tubes, tournées", p5MusicHtml())}
 ${p5Fold("p5-sport", "⚽ Sport, ligues, transferts, supporters, paris", p5SportHtml())}
 ${p5Fold("p5-jeux", "🎮 Studio de jeux vidéo, communauté", p5GamesHtml())}
 ${p5Fold("p5-influenceurs", "📱 Influenceurs sponsorisés par tes marques", p5InfluencersHtml())}
 ${p5Fold("p5-universite", "🎓 Université qui forme des génies", p5UniversityHtml())}
 ${p5Fold("p5-musees", "🏛️ Musées et patrimoine, touristes", p5MuseumsHtml())}
 ${p5Fold("p5-chronique", "📖 Ton histoire écrite par les historiens", p5ChronicleHtml())}`;
}

/* Affichage contextuel : chaque système là où il sert, replié. */
function p5ContextualHtml() {
 const P = p5Ensure();
 if (page === "space") {
  return p5Fold("p5-ctx-espace",
   "🚀 Astronautes, station, satellites, défense planétaire",
   p5AstronautsHtml() + p5StationHtml() + p5SatsHtml() +
   p5DefenseHtml(), true);
 }
 if (page === "puissance") {
  return p5Fold("p5-ctx-puissance",
   "🚀 Concurrents spatiaux, mines, Lune et Mars",
   p5SpaceRivalsHtml() + p5MiningHtml() + p5ColonyHtml() +
   p5MarsHtml());
 }
 if (page === "nation") {
  return p5Fold("p5-ctx-nation",
   "🌕 Colonie lunaire, Mars et chronique nationale",
   p5ColonyHtml() + p5MarsHtml() + p5ChronicleHtml(),
   p5NationFounded());
 }
 if (page === "city" || page === "citizens" ||
     page === "quartiers" || page === "habitants") {
  return p5Fold("p5-ctx-ville",
   "🎭 Culture de la ville : sport, université, musées",
   p5SportHtml() + p5UniversityHtml() + p5MuseumsHtml());
 }
 if (page === "products" || page === "finance" ||
     page === "entreprises" || page === "economie") {
  return p5Fold("p5-ctx-entreprise",
   "🎬 Cinéma, musique, jeux, influenceurs et brevets",
   p5CinemaHtml() + p5MusicHtml() + p5GamesHtml() +
   p5InfluencersHtml() + p5StationHtml());
 }
 if (page === "life" || page === "family") {
  return p5Fold("p5-ctx-vie",
   "📖 Ton histoire écrite par les historiens",
   p5ChronicleHtml());
 }
 if (page === "home") {
  const alerts = [];
  if (P.astronauts.crewedMission) {
   alerts.push("🧑‍🚀 Mission habitée « " +
    esc(P.astronauts.crewedMission.name) + " » en cours, retour " +
    "dans " + Math.max(0, P.astronauts.crewedMission.daysLeft) +
    " jour(s).");
  }
  if (P.mars.mission) {
   alerts.push("🔴 « " + esc(P.mars.mission.ship) + " » vers Mars : " +
    esc(P.mars.mission.stage) + " (" +
    Math.round(P.mars.mission.progress) + " %).");
  }
  if (P.colony.founded && P.colony.independence > 55) {
   alerts.push("🌕 « " + esc(P.colony.name) +
    " » demande plus d'autonomie (sentiment " +
    Math.round(P.colony.independence) + "/100).");
  }
  const threat = P.defense.threats.find(t =>
   t.status === "surveillée" && t.probability > 15);
  if (threat) {
   alerts.push("☄️ Défense planétaire : " + esc(threat.name) +
    " menace la Terre (" + threat.probability.toFixed(1) +
    " %).");
  }
  const hit = P.music.songs.find(s => s.hit && s.owner === "samuel");
  if (hit) {
   alerts.push("🔥 Ton tube « " + esc(hit.title) + " » de " +
    esc(hit.artistName) + " cartonne partout.");
  }
  if (!alerts.length) return "";
  return `<div class="card" style="margin-top:15px">
   <h3>🚀🎭 Espace et culture</h3>
   ${alerts.map(a => `<div class="item">${a}</div>`).join("")}
   <div class="row"><button onclick="go('spatial')">🚀 Voir l'espace approfondi</button>
   <button class="secondary" onclick="go('culture')">🎭 Voir la culture</button></div></div>`;
 }
 return "";
}

/* ---------- Navigation : 2 écrans, aucune option supprimée ---------- */

(function p5InsertPages() {
 const insertAfter = (id, entry) => {
  if (pages.some(p => p[0] === entry[0])) return;
  const at = pages.findIndex(p => p[0] === id);
  pages.splice(at >= 0 ? at + 1 : pages.length, 0, entry);
 };
 insertAfter("space", ["spatial", "🚀 Espace approfondi"]);
 insertAfter("habitants", ["culture", "🎭 Culture et loisirs"]);
 if (typeof POP_CATEGORIES !== "undefined") {
  const addTo = (catId, afterId, pageId) => {
   const cat = POP_CATEGORIES.find(c => c[0] === catId);
   if (!cat || cat[3].includes(pageId)) return;
   const at = cat[3].indexOf(afterId);
   cat[3].splice(at >= 0 ? at + 1 : cat[3].length, 0, pageId);
  };
  addTo("vie", "space", "spatial");
  addTo("ville", "habitants", "culture");
 }
})();

/* ---------- Intégration au moteur ---------- */

const p5PrevRender = render;
const p5PrevTechSimulateDay = techSimulateDay;
const p5PrevValidSave = validSave;
const p5PrevNewGame = newGame;
const p5PrevSave = save;
const p5PrevCalculateDemand = calculateDemand;
const p5PrevActOnNotif = (typeof p1ActOnNotif === "function")
 ? p1ActOnNotif : null;
const p5PrevExecuteAction = (typeof p1ExecuteAction === "function")
 ? p1ExecuteAction : null;

techSimulateDay = function () {
 p5PrevTechSimulateDay();
 try { p5Daily(); } catch (e) { /* jamais bloquer le jeu */ }
};

/* Métaux rares, météo ultra-précise, culture et tourisme
   pèsent vraiment, mais doucement, sur la demande. */
calculateDemand = function (p) {
 const base = p5PrevCalculateDemand(p);
 if (!g || !g.pack5) return base;
 const P = g.pack5;
 let factor = 1;
 /* Métaux rares abondants et bon marché : produits tech
    moins chers, demande qui respire. */
 factor *= clamp(1.05 - P.mining.metalIndex / 1600, 0.94, 1.05);
 factor *= clamp(1 + Math.min(0.04, P.sats.mine.filter(s =>
  s.type === "météo").length * 0.012), 1, 1.04);
 factor *= clamp(1 + Math.min(0.05,
  P.museums.tourists / 900000), 1, 1.05);
 factor *= clamp(1 + (P.sport.supporters - 55) / 2200,
  0.98, 1.02);
 if (P.colony.status === "indépendante") factor *= 1.015;
 if (P.mars.landed) factor *= 1.02;
 return base * clamp(factor, 0.62, 1.2);
};

/* Les décisions pack 5 se valident au centre du pack 1, et la
   secrétaire (stabilisation) les exécute via p1ExecuteAction
   quand elles sont mineures et autorisées. */
if (p5PrevExecuteAction) {
 p1ExecuteAction = function (action, approved) {
  if (action && String(action.kind || "").startsWith("p5-")) {
   return p5ExecuteAction(action, approved);
  }
  return p5PrevExecuteAction(action, approved);
 };
 window.p1ExecuteAction = p1ExecuteAction;
}
if (p5PrevActOnNotif) {
 p1ActOnNotif = function (id, approved) {
  try {
   const P1 = (typeof p1Ensure === "function") ? p1Ensure() : null;
   const notif = P1 ? P1.notifs.find(n => n.id === id) : null;
   if (notif && notif.action && notif.action.status === "pending" &&
       String(notif.action.kind || "").startsWith("p5-")) {
    const result = p5ExecuteAction(notif.action, approved);
    const failed = /insuffisante/.test(result);
    if (!failed) {
     notif.action.status = approved ? "done" : "refused";
     notif.read = true;
    }
    save(); render(); notify(result, failed);
    return;
   }
  } catch (e) { /* repli sur le centre pack 1 */ }
  return p5PrevActOnNotif(id, approved);
 };
 window.p1ActOnNotif = p1ActOnNotif;
}

save = function () {
 if (g) { try { p5Ensure(); } catch (e) { /* idem */ } }
 return p5PrevSave();
};

validSave = function (data) {
 try {
  if (!p5PrevValidSave(data)) return false;
  if (data.pack5 !== undefined && data.pack5 !== null) {
   const P = data.pack5;
   if (typeof P !== "object" || Array.isArray(P)) return false;
   for (const k of P5_SECTIONS) {
    if (P[k] !== undefined &&
        (typeof P[k] !== "object" || Array.isArray(P[k]))) {
     return false;
    }
   }
   if (P.seen !== undefined &&
       (!Array.isArray(P.seen) || P.seen.length > 20000)) {
    return false;
   }
  }
  return true;
 } catch (e) {
  return false;
 }
};

newGame = function () {
 p5PrevNewGame();
 if (g) {
  /* Équilibre nouvelle partie à zéro : le monde vit (héros
     étrangers, concurrents spatiaux, studios, artistes, clubs,
     influenceurs, université, musées, historiens) mais Samuel
     n'a ni astronaute, ni module, ni mine, ni colonie, ni
     satellite, ni studio, ni artiste signé, ni campagne, et
     sa trésorerie est intacte. */
  g.pack5 = p5Fresh();
  g.pack5.startedDay = p5Day();
  p5Wizard = null;
  p5OpenFolds = Object.create(null);
  p5LastProposalDay = -99;
  p5Ensure();
  p5Offers();
  try { p5DailyChronicle(); } catch (e) { /* idem */ }
  p5Notify("espace", "🚀🎭 L'espace et la culture vivent déjà " +
   "sans toi : astronautes héros, concurrents spatiaux, " +
   "cinéma, tubes, ligues, jeux vidéo, influenceurs, " +
   "université des génies, musées et historiens qui écrivent " +
   "ton histoire t'attendent dans Vie → Espace approfondi et " +
   "Ville → Culture et loisirs.",
   { page: "spatial" });
  save();
  render();
 }
};

render = function () {
 if (!g) { p5PrevRender(); return; }
 p5Ensure();
 p5InjectCss();
 if (["spatial", "culture"].includes(page)) {
  const target = page;
  page = "home";
  try { p5PrevRender(); } finally { page = target; }
  const content = document.querySelector(".content");
  if (content) {
   content.innerHTML =
    (saveWarning
     ? `<div class="notice">Sauvegarde locale indisponible.</div>` : "") +
    (target === "spatial" ? p5SpatialView() : p5CultureView()) +
    `<div class="ui-bottom-safe" aria-hidden="true"></div>`;
  }
  document.querySelectorAll("nav button").forEach((button, i) => {
   button.classList.toggle("active",
    pages[i] && pages[i][0] === target);
  });
  /* Catégorie synchronisée seulement à l'arrivée sur l'écran :
     le choix manuel de Samuel n'est jamais écrasé par un tick
     (correctif urgent navigation). */
  if (typeof popSelectCategory === "function" &&
      typeof popUiCategory !== "undefined" &&
      popUiCategory !== (target === "spatial" ? "vie" : "ville") &&
      !(typeof uiManualCategory !== "undefined" &&
        uiManualCategory)) {
   try {
    popSelectCategory(target === "spatial" ? "vie" : "ville");
   } catch (e) { /* idem */ }
  }
 } else {
  p5PrevRender();
  try {
   const content = document.querySelector(".content");
   if (content && !content.querySelector(".p5-wrap")) {
    let html = "";
    if (p5Wizard) html += p5WizardHtml();
    html += p5ContextualHtml();
    if (html) {
     const wrap = document.createElement("div");
     wrap.className = "p5-wrap";
     wrap.style.marginTop = "15px";
     wrap.innerHTML = html;
     const safe = content.querySelector(".ui-bottom-safe");
     if (safe) content.insertBefore(wrap, safe);
     else content.appendChild(wrap);
    }
   }
  } catch (e) { /* jamais bloquer le jeu */ }
 }
 /* Cartes pack 5 enregistrées aussi dans le registre global
    d'état (etat.js) : ouvertes, elles le restent pendant les
    ticks. */
 try {
  if (typeof etatRestore === "function") etatRestore();
 } catch (e) { /* idem */ }
};

/* Gestionnaires appelés depuis le HTML : exposition explicite. */
window.p5ToggleFold = p5ToggleFold;
window.p5WizardStart = p5WizardStart;
window.p5WizardCancel = p5WizardCancel;
window.p5WizardBack = p5WizardBack;
window.p5WizardChoose = p5WizardChoose;
window.p5WizardFinish = p5WizardFinish;
window.p5TrainCenter = p5TrainCenter;
window.p5LaunchCrewed = p5LaunchCrewed;
window.p5FundDefense = p5FundDefense;
window.p5CelebrateHero = p5CelebrateHero;
window.p5PublishChronicle = p5PublishChronicle;
