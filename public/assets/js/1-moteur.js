// 1. MOTEUR : liste des structures, points T2/T3, ordre de construction, optimiseur.
//
// Pour lire ce fichier :
//   ROWS        = le tableau de toutes les structures du jeu (coût, points, bonus).
//   BY          = les mêmes structures, rangées par identifiant : BY['no_truss'] est la Coriolis.
//   simulate()  = parcourt le plan dans l'ordre et compte les points T2 et T3.
//   la fin      = l'optimiseur. C'est la partie la plus difficile : garde-la pour la fin.
// Données adaptées de Raven Colonial (CMDR Grinning2001, GPL v3) et du Mega Guide (CMDR Mechan, CC BY-SA 4.0).
// Données : table Raven Colonial (ravencolonial.com/#table), relevée le 29/12/2026.
// Colonnes : id, nom FR, nom en jeu, classe, palier, orbital, points requis, points donnés, plateforme,
// économie, score, pop, popMax, sécurité, tech, richesse, niveau de vie, développement, prérequis, variantes
// prettier-ignore
const ROWS = [
["no_truss","Coriolis","Coriolis Starport","starport",2,1,3,1,"L","Colonie",8,1,1,-2,2,3,3,3,"","dual_truss quad_truss no truss coriolis"],
["asteroid","Base d’astéroïde","Asteroid Starport","starport",2,1,3,1,"L","Extraction",8,1,1,-1,3,5,-4,7,"",""],
["dodec","Dodécaèdre","Dodec Starport","starport",3,1,6,0,"L","Colonie",15,8,4,-4,8,9,7,10,"","quint_truss dec_truss"],
["ocellus","Ocellus","Ocellus Starport","starport",3,1,6,0,"L","Colonie",15,5,1,-3,7,8,5,9,"",""],
["apollo","Orbis","Orbis Starport","starport",3,1,6,0,"L","Colonie",15,5,1,-3,7,8,5,9,"","artemis orbis"],
["plutus","Avant-poste commercial","Commercial Outpost","outpost",1,1,0,1,"M","Colonie",3,1,1,-1,0,3,5,0,"",""],
["vulcan","Avant-poste industriel","Industrial Outpost","outpost",1,1,0,1,"M","Industrie",3,1,1,0,3,0,0,3,"",""],
["dysnomia","Avant-poste pirate","Pirate Outpost","outpost",1,1,0,1,"M","Services",3,1,1,-2,0,3,0,0,"",""],
["vesta","Avant-poste civil","Civilian Outpost","outpost",1,1,0,1,"M","Colonie",3,1,1,-1,0,1,2,1,"",""],
["prometheus","Avant-poste scientifique","Scientific Outpost","outpost",1,1,0,1,"M","Haute technologie",3,1,1,0,3,0,0,0,"",""],
["nemesis","Avant-poste militaire","Military Outpost","outpost",1,1,0,1,"M","Militaire",3,1,1,2,0,0,0,0,"",""],
["angelia","Satellite","Satellite Installation","installation",1,1,0,1,"–","–",3,0,0,0,0,1,2,1,"","eirene hermes"],
["aletheia","Station de communication","Communication Installation","installation",1,1,0,1,"–","–",3,0,0,1,3,0,0,0,"","pistis soter"],
["demeter","Ferme spatiale","Space Farm","installation",1,1,0,1,"–","Agriculture",2,0,0,0,0,0,5,1,"",""],
["apate","Base pirate","Pirate Base Installation","installation",1,1,0,1,"–","Services",3,0,0,-4,0,4,0,0,"","laverna"],
["euthenia","Installation minière","Mining/Industrial Installation","installation",1,1,0,1,"–","Extraction",2,0,0,0,0,4,-2,0,"","phorcys"],
["enodia","Station relais","Relay Installation","installation",1,1,0,1,"–","Haute technologie",3,0,0,1,0,0,0,1,"","ichnaea"],
["alastor","Installation militaire","Military Installation","installation",2,1,1,1,"–","Militaire",4,0,0,7,0,0,0,0,"settlementMilitary","vacuna"],
["dicaeosyne","Station de sécurité","Security Installation","installation",2,1,1,1,"–","Militaire",3,0,0,9,0,0,3,3,"relay","eunomia nomos poena"],
["harmonia","Installation gouvernementale","Government Installation","installation",2,1,1,1,"–","–",3,0,0,2,0,0,7,3,"",""],
["asclepius","Installation médicale","Medical Installation","installation",2,1,1,1,"–","Haute technologie",4,0,0,0,3,0,5,0,"","eupraxia"],
["astraeus","Installation de recherche","Research Installation","installation",2,1,1,1,"–","Haute technologie",4,0,0,0,8,0,0,3,"settlementBio","coeus dione dodona"],
["hedone","Installation touristique","Tourist Installation","installation",2,1,1,1,"–","Tourisme",3,0,0,-3,0,6,0,3,"settlementTourist","opora pasithea"],
["bacchus","Bar spatial","Space Bar Installation","installation",2,1,1,1,"–","Tourisme",4,0,0,-2,0,3,3,0,"","dionysus"],
["atropos","Avant-poste au sol civil","Civilian Surface Outpost","outpost",1,0,0,1,"L","Colonie",4,2,1,-2,0,0,3,0,"","clotho decima hestia lachesis nona"],
["bia","Avant-poste au sol industriel","Industrial Surface Outpost","outpost",1,0,0,1,"L","Industrie",4,1,1,-1,0,3,0,0,"","hephaestus mefitis opis ponos tethys"],
["ananke","Avant-poste au sol scientifique","Scientific Surface Outpost","outpost",1,0,0,1,"L","Haute technologie",4,1,1,-1,5,0,0,1,"","antevorta fauna necessitas porrima providentia"],
["aphrodite","Port planétaire","Large Planetary Port","starport",3,0,6,0,"L","Colonie",15,10,10,-3,5,5,7,10,"","hera poseidon zeus"],
["consus","Colonie agricole (petite)","Agriculture Settlement: Small","settlement",1,0,0,1,"S","Agriculture",1,1,1,0,0,0,3,0,"",""],
["annona","Colonie agricole (moyenne)","Agriculture Settlement: Medium","settlement",1,0,0,1,"L","Agriculture",2,1,1,0,0,0,7,0,"","picumnus"],
["ceres","Colonie agricole (grande)","Agriculture Settlement: Large","settlement",2,0,1,2,"L","Agriculture",4,1,1,0,0,0,10,0,"","fornax"],
["ourea","Colonie minière (petite)","Mining Settlement: Small","settlement",1,0,0,1,"S","Extraction",1,1,1,0,0,3,0,0,"",""],
["mantus","Colonie minière (moyenne)","Mining Settlement: Medium","settlement",1,0,0,1,"L","Extraction",2,1,1,0,0,5,0,0,"","orcus"],
["aerecura","Colonie minière (grande)","Mining Settlement: Large","settlement",2,0,1,2,"L","Extraction",4,1,1,0,2,8,-2,0,"","erebus"],
["fontus","Colonie industrielle (petite)","Industrial Settlement: Small","settlement",1,0,0,1,"S","Industrie",1,1,1,0,0,0,0,3,"",""],
["meteope","Colonie industrielle (moyenne)","Industrial Settlement: Medium","settlement",1,0,0,1,"L","Industrie",2,1,1,0,0,0,0,6,"","minthe palici"],
["gaea","Colonie industrielle (grande)","Industrial Settlement: Large","settlement",2,0,1,2,"L","Industrie",4,1,1,0,0,3,0,9,"",""],
["ioke","Colonie militaire (petite)","Military Settlement: Small","settlement",1,0,0,1,"M","Militaire",1,1,1,2,0,0,0,0,"",""],
["bellona","Colonie militaire (moyenne)","Military Settlement: Medium","settlement",1,0,0,1,"M","Militaire",2,1,1,4,0,0,0,0,"","enyo polemos"],
["minerva","Colonie militaire (grande)","Military Settlement: Large","settlement",2,0,1,2,"L","Militaire",4,1,1,7,0,0,0,3,"",""],
["pheobe","Colonie bio (petite)","Bio Settlement: Small","settlement",2,0,1,1,"S","Haute technologie",2,1,1,0,3,0,0,1,"",""],
["asteria","Colonie bio (moyenne)","Bio Settlement: Medium","settlement",2,0,1,1,"S","Haute technologie",2,1,1,0,7,0,0,1,"","caerus"],
["chronos","Colonie bio (grande)","Bio Settlement: Large","settlement",2,0,1,2,"L","Haute technologie",4,1,1,0,10,0,0,3,"",""],
["aergia","Colonie touristique (petite)","Tourist Settlement: Small","settlement",2,0,1,1,"M","Tourisme",1,1,1,-1,0,1,0,0,"satellite",""],
["comus","Colonie touristique (moyenne)","Tourist Settlement: Medium","settlement",2,0,1,1,"L","Tourisme",2,1,1,-1,0,3,0,0,"satellite","gelos comos"],
["fufluns","Colonie touristique (grande)","Tourist Settlement: Large","settlement",2,0,1,2,"L","Tourisme",4,1,1,-2,0,5,0,0,"satellite",""],
["tartarus","Centre d’extraction","Extraction Hub","hub",2,0,1,1,"–","Extraction",5,1,1,0,0,10,-4,3,"settlementExtraction",""],
["aegle","Centre civil","Civilian Hub","hub",2,0,1,1,"–","–",5,1,1,-3,0,0,3,3,"settlementAgr",""],
["tellus_e","Centre d’exploration","Exploration Hub","hub",2,0,1,1,"–","Tourisme",5,1,1,-1,7,0,0,3,"comms",""],
["io","Centre d’avant-poste","Outpost Hub","hub",2,0,1,1,"–","–",5,1,1,-2,0,0,3,3,"installationAgr",""],
["athena","Centre scientifique","Scientific Hub","hub",2,0,1,1,"–","Haute technologie",5,1,1,0,10,0,0,0,"","caelus"],
["alala","Centre militaire","Military Hub","hub",2,0,1,1,"–","Militaire",5,1,1,10,0,0,0,0,"installationMil","ares"],
["silenus","Raffinerie (centre)","Refinery Hub","hub",2,0,1,1,"–","Raffinerie",5,1,1,-1,3,5,-2,7,"",""],
["janus","Centre haute technologie","High Tech Hub","hub",2,0,1,1,"–","Haute technologie",5,1,1,-2,10,3,0,0,"",""],
["eunostus","Centre industriel","Industrial Hub","hub",2,0,1,1,"–","Industrie",5,1,1,0,3,5,-4,3,"outpostMining","molae tellus_i tellus"]
];
const STATS = [
  ['score', tr('Score système')],
  ['pop', tr('Population')],
  ['mpop', tr('Population max')],
  ['sec', tr('Sécurité')],
  ['tech', tr('Technologie')],
  ['wealth', tr('Richesse')],
  ['sol', tr('Niveau de vie')],
  ['dev', tr('Développement')],
];
const TYPES = ROWS.map(r => {
  const [
    id,
    fr,
    en,
    cls,
    tier,
    orb,
    need,
    give,
    pad,
    eco,
    score,
    pop,
    mpop,
    sec,
    tech,
    wealth,
    sol,
    dev,
    pre,
    alt,
  ] = r;
  return {
    id,
    nom: tr(fr), // nom affiché, dans la langue de la page
    en, // nom dans le jeu
    cls,
    tier,
    orb: !!orb,
    need,
    give,
    pad,
    eco,
    score,
    pop,
    mpop,
    sec,
    tech,
    wealth,
    sol,
    dev,
    pre,
    alt: alt.split(' ').filter(Boolean),
    port: cls === 'starport',
  };
});
const isPirate = t => t.id === 'dysnomia' || t.id === 'apate'; // avant-poste pirate et base pirate
const BY = Object.fromEntries(TYPES.map(t => [t.id, t]));
const ALIAS = {};
TYPES.forEach(t => [t.id, ...t.alt].forEach(a => (ALIAS[a] = t.id)));
const PRE = {
  satellite: { ids: ['hermes', 'angelia'], fr: 'un satellite' },
  comms: { ids: ['pistis', 'aletheia'], fr: 'une station de communication' },
  settlementAgr: { fr: 'une colonie agricole', re: /^Agriculture Settlement/ },
  installationAgr: { fr: 'une ferme spatiale', re: /^Space Farm/ },
  installationMil: { fr: 'une installation militaire', re: /^Military Installation/ },
  outpostMining: { fr: 'une installation minière', re: /^Mining\/Industrial Inst/ },
  relay: { fr: 'une station relais', re: /^Relay/ },
  settlementBio: { fr: 'une colonie bio', re: /^Bio Settlement/ },
  settlementTourist: { fr: 'une colonie touristique', re: /^Tourist Settlement/ },
  settlementMilitary: { fr: 'une colonie militaire', re: /^Military Settlement/ },
  settlementExtraction: { fr: 'une colonie minière', re: /^Mining Settlement/ },
};
PRE.satellite.re = /^Satellite/;
PRE.comms.re = /^Communication/;
for (const k in PRE) {
  PRE[k].nom = tr(PRE[k].fr);
  PRE[k].ids = TYPES.filter(t => PRE[k].re.test(t.en)).map(t => t.id);
}

// n = rang du port parmi TOUS les ports T2 et T3 du système, port principal exclu (1, 2, 3…)
const portCost = (tier, n) => (tier === 3 ? 6 * Math.max(1, n - 1) : Math.max(3, 2 * n - 1));

const FIRST = { sec: 1.4, tech: 1.2, wealth: 1.4, sol: 1.4, dev: 1.4 },
  NEXT = { sec: 0.9, tech: 0.75, wealth: 0.75, sol: 0.8, dev: 0.9 };
const statOf = (t, k, primary, adj) => t[k] * (adj ? (primary ? FIRST : NEXT)[k] || 1 : 1);

// Rejoue le plan structure par structure, dans l'ordre.
// b2 et b3 = points T2 et T3 en réserve : une structure en dépense, ou en rapporte une fois construite.
// Renvoie chaque ligne avec son coût et ses erreurs éventuelles (« pas assez de points », « il faut d'abord… »).
// items[0] est le port principal. it = {id, t, b, st:'done'|'wip'|'plan', cost?}
function simulate(items) {
  let b2 = 0,
    b3 = 0,
    n = 0;
  const seen = new Set(),
    rows = [],
    now = { t2: 0, t3: 0, ports: 0 };
  items.forEach((it, i) => {
    const t = BY[it.t],
      err = [];
    let cost = 0,
      rank = 0;
    if (i > 0) {
      cost = t.need;
      if (t.port) {
        rank = ++n;
        cost = portCost(t.tier, n);
      }
      if (t.port && Number.isFinite(it.cost)) cost = it.cost;
      if (t.pre && !PRE[t.pre].ids.some(x => seen.has(x)))
        err.push(tr('Il faut d’abord {quoi}', { quoi: PRE[t.pre].nom }));
    }
    if (t.tier === 2) b2 -= cost;
    else if (t.tier === 3) b3 -= cost;
    if (it.st === 'plan' && cost) {
      if (t.tier === 2 && b2 < 0) err.push(trn(-b2, 'Il manque {n} point T2', 'Il manque {n} points T2'));
      if (t.tier === 3 && b3 < 0) err.push(trn(-b3, 'Il manque {n} point T3', 'Il manque {n} points T3'));
    }
    if (t.tier === 1) b2 += t.give;
    else b3 += t.give;
    if (it.st !== 'plan') {
      if (t.tier === 2) now.t2 -= cost;
      else if (t.tier === 3) now.t3 -= cost;
      if (it.st === 'done') {
        if (t.tier === 1) now.t2 += t.give;
        else now.t3 += t.give;
      }
      now.ports = n;
    }
    seen.add(it.t);
    rows.push({ it, t, cost, rank, b2, b3, err });
  });
  return { rows, now, end: { t2: b2, t3: b3, ports: n } };
}

function totals(items, adj, filter) {
  const s = {};
  STATS.forEach(([k]) => (s[k] = 0));
  items.forEach((it, i) => {
    if (filter && !filter(it)) return;
    const t = BY[it.t];
    STATS.forEach(([k]) => (s[k] += statOf(t, k, i === 0, adj)));
  });
  return s;
}

// Ordre des ports le moins cher qui reste finançable. need3 : points T3 fournis par tout le reste.
function bestPortOrder(ports, n0, have2, have3) {
  const a = ports.filter(p => BY[p.t].tier === 2),
    b = ports.filter(p => BY[p.t].tier === 3);
  const memo = new Map();
  const go = (i, j, p2, p3) => {
    // i ports T2 et j ports T3 déjà placés
    if (i === a.length && j === b.length) return { c: 0, seq: [] };
    const key = i + ',' + j + ',' + p2 + ',' + p3;
    if (memo.has(key)) return memo.get(key);
    let best = null;
    const n = n0 + i + j + 1;
    if (j < b.length) {
      const it = b[j],
        c = Number.isFinite(it.cost) ? it.cost : portCost(3, n);
      if (p3 >= c) {
        const r = go(i, j + 1, p2, p3 - c);
        if (r && (!best || r.c + c * 2 < best.c)) best = { c: r.c + c * 2, seq: [it, ...r.seq] };
      }
    }
    if (i < a.length) {
      const it = a[i],
        c = Number.isFinite(it.cost) ? it.cost : portCost(2, n);
      if (p2 >= c) {
        const r = go(i + 1, j, p2 - c, p3 + 1);
        if (r && (!best || r.c + c < best.c)) best = { c: r.c + c, seq: [it, ...r.seq] };
      }
    }
    memo.set(key, best);
    return best;
  };
  const r = go(0, 0, have2, have3);
  return r ? r.seq : null;
}

// Réordonne le « prévu » : ports au plus tôt, coût total minimal, prérequis respectés.
function autoOrder(items) {
  const fixed = items.filter((x, i) => i === 0 || x.st !== 'plan'),
    plan = items.filter((x, i) => i > 0 && x.st === 'plan');
  const s = simulate(fixed);
  let p2 = s.end.t2,
    p3 = s.end.t3,
    n = s.end.ports;
  let rest = plan.filter(x => !BY[x.t].port);
  const ports = plan.filter(x => BY[x.t].port);
  let g2 = p2,
    g3 = p3;
  rest.forEach(x => {
    const t = BY[x.t];
    if (t.tier === 1) g2 += t.give;
    else {
      g2 -= t.need;
      g3 += t.give;
    }
  });
  const seq = bestPortOrder(ports, n, g2, g3);
  const queue = (
    seq || [...ports.filter(p => BY[p.t].tier === 3), ...ports.filter(p => BY[p.t].tier === 2)]
  ).slice();
  const seen = new Set(fixed.map(x => x.t)),
    out = [...fixed];
  const okPre = t => !t.pre || PRE[t.pre].ids.some(x => seen.has(x));
  const put = it => {
    const t = BY[it.t];
    let c = t.need;
    if (t.port) {
      n++;
      c = Number.isFinite(it.cost) ? it.cost : portCost(t.tier, n);
    }
    if (t.tier === 2) p2 -= c;
    if (t.tier === 3) p3 -= c;
    if (t.tier === 1) p2 += t.give;
    else p3 += t.give;
    seen.add(it.t);
    out.push(it);
  };
  const take = it => {
    rest = rest.filter(x => x !== it);
    put(it);
  };
  while (queue.length || rest.length) {
    const p = queue[0];
    if (p) {
      const t = BY[p.t],
        c = Number.isFinite(p.cost) ? p.cost : portCost(t.tier, n + 1);
      if ((t.tier === 2 ? p2 : p3) >= c) {
        queue.shift();
        put(p);
        continue;
      }
    }
    const wants3 = !p || BY[p.t].tier === 3;
    const t2s = rest.filter(x => BY[x.t].tier > 1),
      ready = t2s.filter(x => p2 >= 1 && okPre(BY[x.t]));
    if (wants3 && ready.length) {
      take(ready.reduce((m, x) => (BY[x.t].give > BY[m.t].give ? x : m)));
      continue;
    }
    const t1 = rest.filter(x => BY[x.t].tier === 1);
    if (t1.length) {
      const unlock = t1.find(x =>
        t2s.some(y => {
          const q = BY[y.t];
          return q.pre && !okPre(q) && PRE[q.pre].ids.includes(x.t);
        }),
      );
      take(unlock && (p2 >= 1 || !t2s.some(y => okPre(BY[y.t]))) ? unlock : t1[0]);
      continue;
    }
    if (ready.length) {
      take(ready[0]);
      continue;
    }
    if (queue.length && !rest.length) {
      put(queue.shift());
      continue;
    }
    const left = rest.find(x => okPre(BY[x.t])) || rest[0];
    take(left);
  }
  return out;
}

const usage = (bodies, items) =>
  bodies.map((b, i) => {
    const u = { o: 0, g: 0 };
    items.forEach(it => {
      if (it.b === i) u[BY[it.t].orb ? 'o' : 'g']++;
    });
    return u;
  });

// Priorités proposées : clé → [nom, ce que ça change en jeu]
const PRIO = {
  bonus: [tr('Bonus'), tr('Toutes les statistiques utiles, la population et l’économie des ports.')],
  eco: [tr('Économie des ports'), tr('Des ports bien spécialisés, avec le plus de liens forts possible.')],
  score: [tr('Score du système'), tr('Compte pour la paie hebdomadaire de l’architecte.')],
  pop: [tr('Population'), tr('Plus d’habitants, donc plus de marchandises produites.')],
  tech: [tr('Technologie'), tr('Ouvre le chantier naval et l’équipement, avec plus de modules.')],
  wealth: [tr('Richesse'), tr('Effet exact inconnu des joueurs.')],
  sol: [tr('Niveau de vie'), tr('Effet exact inconnu des joueurs.')],
  dev: [tr('Développement'), tr('Semble augmenter le volume des marchés.')],
};
// Avec quotas (S.quota) : un point au-delà ne rapporte rien et coûte même un peu. Le calcul cherche alors la population,
// le score et l'économie des ports. Une pénalité trop forte ferait éviter les stations T3, qui augmentent tout à la fois.
// Sans quotas : un point au-delà compte seulement pour 2 %.
// dev : relevés de joueurs. tech : 35 suffit aux services, 100 seulement si on vise la haute technologie. sec : seuil estimé. wealth, sol : inconnu, prudence.
const CAPS = {
  sec: S => highSec(S),
  tech: S => ((S.eco || []).includes('hightech') || (S.prio || []).includes('tech') ? 100 : 35),
  wealth: () => 20,
  sol: () => 20,
  dev: () => 20,
};
const rest = S => (S.quota === false ? 0.02 : -0.1),
  scoreBonus = (S, score) => (S.quota === false ? score / 1000 : score / 2);
const useful = (S, k, v) => (CAPS[k] ? Math.min(v, CAPS[k](S)) + rest(S) * Math.max(0, v - CAPS[k](S)) : v);
const usefulSum = (S, s) => ALLSTATS.reduce((a, k) => a + useful(S, k, s[k]), 0);
const ALLSTATS = ['pop', 'mpop', 'sec', 'tech', 'wealth', 'sol', 'dev'];
// Optimiseur : combien de ports et quelles structures. Un programme linéaire par nombre de ports.
// Renvoie jusqu'à 3 plans de départ, du meilleur au moins bon.
// opt = {prio:[1re, 2e, 3e], eco:[principale, secondaire], noPirate, min:{stat:val}, adj}
// Une grande station autour d'un monde terrestre ou aquatique : population très supérieure, comptée une fois par corps.
// Mega Guide 2.3, à long terme : 3,1 et 1,8 milliards au palier 3, 100 millions pour un Coriolis autour d'un monde terrestre.
// Port au sol : environ 48 millions même au palier 1, contre 0,4 pour un avant-poste en orbite. Compté une fois par corps.
const POPG = 2;
// Même échelle que POPG (2 pour 48 millions) : 3,1 milliards valent donc environ 120. Avec moins, le calcul laisserait
// un avant-poste autour du monde terrestre et mettrait la station T3 près de colonies qui renforcent son économie.
const POPB = { elw: [0, 0, 4, 120], ww: [0, 0, 2, 75] };
const popBody = (S, items) => {
  const m = {};
  for (const x of items) {
    const t = BY[x.t],
      p = POPB[S.bodies[x.b].k];
    if (p && t.port && t.orb) m[x.b] = Math.max(m[x.b] || 0, p[t.tier]);
    if (!t.orb && ['starport', 'outpost'].includes(t.cls)) m[x.b + 'g'] = POPG;
  }
  let v = 0;
  for (const k in m) v += m[k];
  return v;
};
async function optimize(state, base, opt, tick) {
  const Solver = globalThis.solver,
    s0 = simulate(base),
    tot = totals(base, opt.adj),
    n0 = s0.end.ports;
  const u = usage(state.bodies, base);
  let O = 0,
    G = 0;
  state.bodies.forEach((b, i) => {
    if (b.k !== 'ac') O += Math.max(0, b.o - u[i].o);
    G += Math.max(0, b.g - u[i].g);
  });
  // ceintures d'astéroïdes : ports et avant-postes, mais pas d'installations
  // avec un seul port par corps, chaque ceinture n'en reçoit qu'un
  const port = x => ['starport', 'outpost'].includes(BY[x.t].cls);
  const belts = state.bodies.reduce((v, b, i) => {
    if (b.k !== 'ac') return v;
    const libre = Math.max(0, b.o - u[i].o);
    return v + (opt.solo ? (base.some(x => x.b === i && port(x)) ? 0 : Math.min(1, libre)) : libre);
  }, 0);
  const have = new Set(base.map(x => x.t)),
    [e1, e2] = opt.eco || [],
    st = (t, k) => statOf(t, k, false, opt.adj);
  const bonus = t => ALLSTATS.reduce((a, k) => a + st(t, k), 0),
    pull = t => [0.4, 0.8, 1.2][t.tier - 1];
  const REST = rest(state),
    lin = (t, k) =>
      k === 'bonus'
        ? ALLSTATS.reduce((a, q) => a + st(t, q) * (CAPS[q] ? REST : 1), scoreBonus(state, t.score))
        : k === 'pop'
          ? st(t, 'pop') + st(t, 'mpop') + (!t.orb && t.cls === 'outpost' ? POPG : 0)
          : k === 'eco'
            ? t.port
              ? 8 * t.tier
              : t.ek === 'none' || t.ek === 'colony'
                ? 0
                : 5 * pull(t)
            : st(t, k) * (CAPS[k] ? REST : 1);
  // la 1re priorité domine, les suivantes départagent ; léger appui aux économies voulues
  const prio = opt.prio.filter(Boolean),
    caps = Object.keys(CAPS)
      .map(k => ({
        k,
        cap: CAPS[k](state),
        w: (1 - REST) * prio.reduce((a, q, i) => a + (q === k || q === 'bonus' ? [1, 0.02, 0.001][i] : 0), 0),
      }))
      .filter(c => c.w),
    val = t =>
      prio.reduce((a, k, i) => a + lin(t, k) * [1, 0.02, 0.001][i], 0) +
      bonus(t) / 5000 +
      (e1 && t.ek === e1 ? 3 * pull(t) : e2 && t.ek === e2 ? 1.5 * pull(t) : 0);
  const non = TYPES.filter(
      t => !t.port && !(opt.noPirate && isPirate(t)) && !(opt.nomil && t.ek === 'military'),
    ),
    P3o = [BY.dodec, BY.ocellus].reduce((m, t) => (bonus(t) > bonus(m) ? t : m)),
    P3g = BY.aphrodite,
    P2 = BY.no_truss;
  if (O + G + belts === 0)
    throw Error(
      tr(
        'aucun emplacement libre. Tout est déjà construit. Vérifie les emplacements dans l’onglet Planètes.',
      ),
    );
  // gain de population si x stations T3 et a Coriolis vont sur les meilleurs corps libres
  const rich = state.bodies
    .map((b, i) => ({ b, i }))
    .filter(({ b, i }) => POPB[b.k] && b.o > u[i].o)
    .map(({ b, i }) =>
      POPB[b.k].map(v =>
        Math.max(
          0,
          v -
            popBody(
              state,
              base.filter(z => z.b === i),
            ),
        ),
      ),
    )
    .sort((p, q) => q[3] - p[3]);
  const wPop = opt.prio
      .filter(Boolean)
      .reduce((a, k, i) => a + (k === 'pop' || k === 'bonus' ? [1, 0.02, 0.001][i] : 0), 0),
    gain = (x, a) => wPop * rich.reduce((v, r, i) => v + (i < x ? r[3] : i < x + a ? r[2] : 0), 0);
  // un seul port par corps : nombre de corps encore sans port
  const lone = opt.solo
    ? state.bodies.filter(
        (b, i) =>
          b.o + b.g > u[i].o + u[i].g &&
          !base.some(z => z.b === i && ['starport', 'outpost'].includes(BY[z.t].cls)),
      ).length
    : Infinity;
  const jobs = [];
  // x stations T3 en orbite, y ports T3 au sol, a stations T2. Leur prix qui monte limite vite le nombre possible.
  const MAX = 12;
  for (let x = 0; x <= Math.min(MAX, O + belts); x++)
    for (let y = 0; y <= Math.min(MAX, G, MAX - x); y++)
      for (let a = 0; a <= Math.min(MAX, O + belts - x); a++) {
        const z = Math.min(a, belts),
          c = a - z; // z bases d'astéroïde d'abord, elles laissent les autres emplacements libres
        if (x + y + a > lone) continue;
        const seqs = [
          Array(x + y)
            .fill(3)
            .concat(Array(a).fill(2)),
        ];
        if (a && x + y) seqs.push([2].concat(Array(x + y).fill(3), Array(a - 1).fill(2)));
        for (const q of seqs) {
          let n = n0,
            c2 = 0,
            c3 = 0,
            g = 0,
            need3 = 0;
          q.forEach(t => {
            n++;
            if (t === 2) {
              c2 += portCost(2, n);
              g++;
            } else {
              c3 += portCost(3, n);
              need3 = Math.max(need3, c3 - g);
            }
          });
          // borne haute : 2 points T3 au plus par emplacement au sol, 1 par orbital
          if (need3 - s0.end.t3 > 2 * (G - y) + (O + belts - x - a)) continue;
          jobs.push({ x, y, a: c, z, c2, need3 });
        }
      }
  const mins = Object.entries(opt.min || {})
    .filter(([, v]) => v !== '' && v != null && Number.isFinite(+v))
    .map(([k, v]) => [k, +v]);
  const model = j => {
    const ports = [
      ...Array(j.x).fill(P3o),
      ...Array(j.y).fill(P3g),
      ...Array(j.z).fill(BY.asteroid),
      ...Array(j.a).fill(P2),
    ];
    // contraintes « >= » : coefficients par type, puis valeur à atteindre
    const use = non
      .map(t => ({ t, v: val(t), cap: !t.orb ? G : t.cls === 'installation' ? O : O + belts }))
      .filter(z => z.cap);
    const rows = [
      [z => (z.t.orb ? -1 : 0), -(O + belts - j.x - j.a - j.z)],
      [z => (z.t.orb && z.t.cls === 'installation' ? -1 : 0), -O],
      [z => (z.t.orb ? 0 : -1), -(G - j.y)],
      [z => (z.t.tier === 1 ? z.t.give : -z.t.need), j.c2 - s0.end.t2],
      [z => (z.t.tier === 1 ? 0 : z.t.give), j.need3 - s0.end.t3],
      ...(opt.solo ? [[z => (z.t.cls === 'outpost' ? -1 : 0), j.x + j.y + j.a + j.z - lone]] : []),
      ...mins.map(([k, v]) => [
        z => statOf(z.t, k, false, opt.adj),
        v - tot[k] - ports.reduce((q, t) => q + statOf(t, k, false, opt.adj), 0),
      ]),
    ];
    const K = caps.map(c => ({
      ...c,
      base: tot[c.k] + ports.reduce((q, t) => q + st(t, c.k), 0),
      co: use.map(z => st(z.t, c.k)),
    }));
    return {
      j,
      ports,
      use,
      K,
      pv: gain(j.x, j.a) + ports.reduce((q, t) => q + val(t), 0),
      A: rows.map(([f]) => use.map(f)),
      rhs: rows.map(x => x[1]),
      need: use.map(z =>
        z.t.pre && !PRE[z.t.pre].ids.some(x => have.has(x))
          ? PRE[z.t.pre].ids.map(x => use.findIndex(q => q.t.id === x)).filter(x => x >= 0)
          : null,
      ),
    };
  };
  // borne : relaxation continue
  const relax = M => {
    const m = { optimize: 'v', opType: 'max', constraints: {}, variables: {} };
    M.rhs.forEach((r, c) => (m.constraints['r' + c] = { min: r }));
    M.use.forEach((z, i) => {
      const v = { v: z.v, ['u' + i]: 1 };
      M.A.forEach((row, c) => {
        if (row[i]) v['r' + c] = row[i];
      });
      m.constraints['u' + i] = { max: z.cap };
      m.variables['x' + i] = v;
    });
    M.need.forEach((p, i) => {
      if (!p) return;
      const c = 'p' + i;
      m.constraints[c] = { max: 0 };
      m.variables['x' + i][c] = 1;
      p.forEach(q => (m.variables['x' + q][c] = -M.use[i].cap));
    });
    // part plafonnée de chaque statistique, décalée de 500 pour rester positive
    M.K.forEach((c, n) => {
      m.constraints['k' + n] = { max: c.base + 500 };
      m.constraints['q' + n] = { max: c.cap + 500 };
      m.variables['y' + n] = { v: c.w, ['k' + n]: 1, ['q' + n]: 1 };
      c.co.forEach((q, i) => {
        if (q) m.variables['x' + i]['k' + n] = -q;
      });
    });
    const r = Solver.Solve(m);
    if (!r.feasible) return null;
    return {
      b: r.result - M.K.reduce((a, c) => a + 500 * c.w, 0) + M.pv,
      x: M.use.map((_, i) => Math.floor((r['x' + i] || 0) + 1e-6)),
    };
  };
  const models = [];
  for (let i = 0; i < jobs.length; i++) {
    const M = model(jobs[i]),
      r = relax(M);
    if (r) models.push({ M, ...r });
    if (i % 15 === 14) await new Promise(q => setTimeout(q));
  }
  models.sort((p, q) => q.b - p.b);
  // la meilleure solution pour chaque nombre de ports T3 : elles servent toutes de départ à la suite
  const best = {};
  for (let k = 0; k < models.length && k < 40; k++) {
    const { M, b, x } = models[k],
      id = M.j.x + M.j.y;
    if ((!best[id] && Object.keys(best).length >= 3) || (best[id] && b <= best[id].v + 1e-6)) continue;
    if (best[id] && ++best[id].n > 3) continue;
    tick && tick(k + 1, Math.min(models.length, 40));
    await new Promise(r => setTimeout(r));
    const r = anneal(M, x, 4);
    if (!r) continue;
    const v = r.v + M.pv;
    if (best[id] && v <= best[id].v + 1e-9) continue;
    const list = [];
    M.use.forEach((z, i) => {
      for (let q = 0; q < r.x[i]; q++) list.push(z.t);
    });
    const cand = place(state, base, [...M.ports, ...list]);
    if (!cand) continue;
    const ord = autoOrder(cand),
      chk = simulate(ord),
      sum = totals(ord, opt.adj); // on ne propose que ce que le calculateur valide
    if (chk.rows.some(r => r.err.length && r.it.st === 'plan') || mins.some(([k, q]) => sum[k] < q - 1e-6))
      continue;
    best[id] = { v, n: best[id] ? best[id].n : 0, items: ord };
  }
  return Object.values(best)
    .sort((p, q) => q.v - p.v)
    .map(x => x.items);
}
// Recuit simulé à graine fixe : même réglage, même réponse
function anneal(M, x0, runs) {
  const n = M.use.length,
    m = M.rhs.length,
    K = M.K,
    cup = l => {
      let a = 0;
      for (let c = 0; c < K.length; c++) a += K[c].w * Math.min(l[c], K[c].cap);
      return a;
    };
  if (!n) return M.rhs.every(r => r <= 1e-9) ? { v: cup(K.map(c => c.base)), x: [] } : null;
  let seed = 12345;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const top =
      Math.max(...M.use.map((z, i) => Math.abs(z.v) + K.reduce((a, c) => a + c.w * Math.abs(c.co[i]), 0))) ||
      1,
    w = M.rhs.map((_, c) => (c < 5 ? top * 1.5 : (top / Math.max(1, ...M.A[c].map(Math.abs))) * 1.5));
  const byslot = [0, 1].map(o => M.use.map((z, i) => i).filter(i => +M.use[i].t.orb === o));
  // sans aucun emplacement au sol (ou en orbite), une des deux listes est vide : on ne pioche pas dedans
  const pleines = byslot.filter(l => l.length);
  let best = null;
  for (let run = 0; run < runs; run++) {
    const x = x0.slice(),
      s = M.A.map(r => r.reduce((a, c, i) => a + c * x[i], 0));
    const l = K.map(c => c.base + x.reduce((a, q, i) => a + q * c.co[i], 0));
    let v = x.reduce((a, q, i) => a + q * M.use[i].v, 0);
    const pen = () => {
      let p = 0;
      for (let c = 0; c < m; c++) if (s[c] < M.rhs[c] - 1e-9) p += (M.rhs[c] - s[c]) * w[c];
      for (let i = 0; i < n; i++) if (M.need[i] && x[i] && !M.need[i].some(q => x[q])) p += top * 1.5;
      return p;
    };
    const chg = (i, d) => {
      x[i] += d;
      v += d * M.use[i].v;
      for (let c = 0; c < K.length; c++) l[c] += d * K[c].co[i];
      for (let c = 0; c < m; c++) s[c] += d * M.A[c][i];
    };
    let P = pen(),
      E = v + cup(l) - P;
    const N = 200000;
    for (let k = 0; k < N; k++) {
      const T = top * (run % 2 ? 0.35 : 1) * Math.pow(0.004, k / N),
        u = rnd(),
        mv = [];
      const pick = l => l[Math.floor(rnd() * l.length)],
        all = Math.floor(rnd() * n);
      const gone = l => {
        let i = pick(l);
        for (let z = 0; z < 30 && !x[i]; z++) i = pick(l);
        return i;
      }; // retire un type vraiment présent
      if (u < 0.12) mv.push([all, 1]);
      else if (u < 0.22) mv.push([gone(pick(pleines)), -1]);
      else {
        const q = u < 0.65 ? 1 : u < 0.88 ? 2 : 3;
        for (let z = 0; z < q; z++) {
          const l = byslot[+M.use[Math.floor(rnd() * n)].t.orb];
          mv.push([gone(l), -1], [pick(l), 1]);
        }
      }
      let done = 0,
        okk = true;
      for (const [i, d] of mv) {
        if (x[i] + d < 0 || x[i] + d > M.use[i].cap) {
          okk = false;
          break;
        }
        chg(i, d);
        done++;
      }
      let nP, nE;
      if (okk) {
        nP = pen();
        nE = v + cup(l) - nP;
        okk = nE >= E || rnd() < Math.exp((nE - E) / T);
      }
      if (!okk) {
        while (done--) chg(mv[done][0], -mv[done][1]);
        continue;
      }
      P = nP;
      E = nE;
      if (P < 1e-9 && (!best || E > best.v + 1e-9)) best = { v: E, x: x.slice() };
    }
  }
  return best;
}
let uid = 1;
const newId = () => 'n' + Date.now().toString(36) + uid++;
function place(state, base, types) {
  const big = state.bodies.map(() => ({ o: 0, g: 0 }));
  base.forEach(x => {
    if (BY[x.t].port) big[x.b][BY[x.t].orb ? 'o' : 'g']++;
  });
  const items = base.slice(),
    u = usage(state.bodies, base),
    free = state.bodies.map((b, i) => ({ o: b.o - u[i].o, g: b.g - u[i].g })),
    belt = i => state.bodies[i].k === 'ac';
  // les installations ne vont pas sur les ceintures : on leur garde assez d'emplacements ailleurs
  let reste = types.filter(t => t.cls === 'installation' && t.orb).length;
  const ailleurs = () => free.reduce((v, f, i) => v + (belt(i) ? 0 : Math.max(0, f.o)), 0);
  // la ceinture libre la moins occupée, -1 s'il n'y en a pas
  const ceinture = () => {
    let m = -1;
    const pris = i => state.bodies[i].o - free[i].o;
    free.forEach((f, i) => {
      if (belt(i) && f.o > 0 && (m < 0 || pris(i) < pris(m))) m = i;
    });
    return m;
  };
  for (const t of types) {
    const k = t.orb ? 'o' : 'g';
    let bi = -1;
    if (t.id === 'asteroid') {
      bi = ceinture();
      if (bi < 0) return null;
      free[bi].o--;
      items.push({ id: newId(), t: t.id, b: bi, st: 'plan' });
      continue;
    }
    const inst = t.orb && t.cls === 'installation',
      surCeinture = t.orb && !inst && ailleurs() <= reste, // il ne reste ailleurs que la place des installations
      ok = (f, i) => f[k] > 0 && (!t.orb || (inst ? !belt(i) : !surCeinture || belt(i)));
    if (inst) reste--;
    if (t.port) {
      free.forEach((f, i) => {
        if (ok(f, i) && (bi < 0 || big[i][k] < big[bi][k] || (big[i][k] === big[bi][k] && f.g > free[bi].g)))
          bi = i;
      });
      if (bi >= 0) big[bi][k]++;
    } else {
      // un avant-poste en orbite va d'abord sur une ceinture
      if (t.orb && !inst) bi = ceinture();
      if (bi < 0) bi = free.findIndex(ok);
    }
    if (bi < 0) return null;
    free[bi][k]--;
    items.push({ id: newId(), t: t.id, b: bi, st: 'plan' });
  }
  return items;
}

const tidy = a => [
  a[0],
  ...a.slice(1).filter(x => x.st !== 'plan'),
  ...a.slice(1).filter(x => x.st === 'plan'),
];
