// 2. ÉCONOMIES : bonus des planètes, liens forts et faibles, services, lecture de Spansh et Raven Colonial.
// Économies des ports et bonus des corps. Règles communautaires (Raven Colonial), réécrites pour cet outil.
const ECO = {
  agriculture: 'Agriculture',
  extraction: 'Extraction',
  hightech: 'Haute technologie',
  industrial: 'Industrie',
  military: 'Militaire',
  refinery: 'Raffinerie',
  terraforming: 'Terraformation',
  tourism: 'Tourisme',
  service: 'Services',
};
const ECO_KEY = Object.fromEntries(Object.entries(ECO).map(([k, v]) => [v, k]));
TYPES.forEach(t => (t.ek = t.eco === 'Colonie' ? 'colony' : ECO_KEY[t.eco] || 'none'));
for (const k in ECO) ECO[k] = tr(ECO[k]); // traduits seulement maintenant : ECO_KEY a besoin des noms français
const BODY = {
  st: tr('Étoile'),
  bh: tr('Trou noir'),
  ns: tr('Étoile à neutrons'),
  wd: tr('Naine blanche'),
  ac: tr('Ceinture d’astéroïdes'),
  elw: tr('Monde semblable à la Terre'),
  ww: tr('Monde aquatique'),
  aw: tr('Monde à ammoniac'),
  gg: tr('Géante gazeuse'),
  wg: tr('Géante aquatique'),
  hmc: tr('Monde riche en métaux lourds'),
  mrb: tr('Corps riche en métaux'),
  rb: tr('Corps rocheux'),
  ri: tr('Corps rocheux et glacé'),
  ib: tr('Corps glacé'),
  un: tr('Type inconnu'),
};
const FEAT = {
  bio: tr('Signaux biologiques'),
  geo: tr('Signaux géologiques'),
  vol: tr('Volcanisme'),
  ring: tr('Anneaux'),
  terra: tr('Terraformable'),
  tl: tr('Verrouillé face à l’étoile'),
  belt: tr('Ceinture d’astéroïdes'),
};
const isStar = k => ['st', 'bh', 'ns', 'wd'].includes(k);
const BASE = {
  bh: { hightech: 1, tourism: 1 },
  ns: { hightech: 1, tourism: 1 },
  wd: { hightech: 1, tourism: 1 },
  st: { military: 1 },
  elw: { agriculture: 1.8, hightech: 1, military: 1, tourism: 1 },
  ww: { agriculture: 1.4, tourism: 1 },
  aw: { hightech: 1, tourism: 1 },
  gg: { hightech: 1, industrial: 1 },
  wg: { hightech: 1, industrial: 1 },
  hmc: { extraction: 1 },
  mrb: { extraction: 1 },
  ri: { industrial: 1, refinery: 1 },
  rb: { refinery: 1 },
  ib: { industrial: 1 },
  ac: { extraction: 1 },
};
const hasKind = (S, k) => S.bodies.some(b => b.k === k);
const r2 = x => Math.round(x * 100) / 100;
const bump = (m, e, d) => {
  let v = (m[e] || 0) + d;
  if (v <= 0) v = 0.1;
  m[e] = r2(v);
};
const reserveMod = S =>
  ['major', 'pristine'].includes(S.reserve || 'pristine')
    ? 0.4
    : ['low', 'depleted'].includes(S.reserve)
      ? -0.4
      : 0;

// Économies de départ d'un port « colonie » : elles viennent du corps
function bodyEconomies(b) {
  const m = { ...(BASE[b.k] || {}) },
    own = new Set(Object.keys(m)),
    add = (e, skip) => {
      own.add(e);
      if (!skip && !m[e]) m[e] = 1;
    };
  if (b.belt && isStar(b.k)) add('extraction');
  const metal = ['hmc', 'mrb'].includes(b.k);
  if (b.ring) metal || add('extraction');
  if (b.bio) {
    if (!['elw', 'ww'].includes(b.k)) add('agriculture');
    add('terraforming');
  }
  if (b.geo) {
    if (!metal) add('extraction');
    if (!['gg', 'wg', 'ri', 'ib'].includes(b.k)) add('industrial');
  }
  return { m, own: [...own] };
}
// Bonus propres : appliqués une fois aux économies que le port ou la colonie possède déjà
function selfBuffs(S, b, m, settlement) {
  const rm = reserveMod(S);
  for (const e of ['industrial', 'extraction', 'refinery'])
    if (m[e] > 0 && (rm > 0 || (rm < 0 && !settlement))) bump(m, e, rm);
  if (m.agriculture > 0) {
    const plus = b.bio ? 1 : 0; // le bonus « terraformable » est annoncé mais ne marche pas en jeu
    for (let i = 0; i < plus; i++) bump(m, 'agriculture', 0.4);
    if ((b.k === 'ib' || b.tl) && (!settlement || plus)) bump(m, 'agriculture', -0.4);
  }
  if (m.hightech > 0) {
    const w = ['elw', 'aw'].includes(b.k),
      n = settlement ? !!b.bio + !!b.geo + w : +(b.bio || b.geo || w);
    for (let i = 0; i < n; i++) bump(m, 'hightech', 0.4);
  }
  if (m.extraction > 0 && b.vol) bump(m, 'extraction', 0.4);
  if (m.tourism > 0) {
    for (const k of ['bh', 'ns', 'wd']) if (hasKind(S, k)) bump(m, 'tourism', 0.4);
    if (b.bio || b.geo || ['elw', 'ww', 'aw'].includes(b.k)) bump(m, 'tourism', 0.4);
  }
}
// Bonus d'un lien fort selon le corps du port qui le reçoit : [libellé, valeur]
function linkBoosts(S, b, e) {
  const L = [],
    rm = reserveMod(S),
    nice = ['aw', 'elw', 'ww'].includes(b.k),
    res = () => rm && L.push([rm > 0 ? tr('réserves riches') : tr('réserves pauvres'), rm]);
  if (e === 'agriculture') {
    if (b.bio) L.push([tr('biologie'), 0.4]);
    if (b.k === 'elw') L.push([tr('monde terrestre'), 0.8]);
    if (b.k === 'ww') L.push([tr('monde aquatique'), 0.4]);
    if (b.k === 'ib' || b.tl)
      L.push([b.k === 'ib' ? tr('corps glacé') : tr('verrouillé face à l’étoile'), -0.4]);
  }
  if (e === 'extraction') {
    res();
    if (b.vol) L.push([tr('volcanisme'), 0.4]);
  }
  if (e === 'industrial' || e === 'refinery') res();
  if (e === 'hightech' || e === 'tourism') {
    if (nice) L.push([minus(BODY[b.k]), 0.4]);
    if (b.bio) L.push([tr('biologie'), 0.4]);
    if (b.geo) L.push([tr('géologie'), 0.4]);
  }
  if (e === 'tourism')
    for (const [k, l] of [
      ['ns', tr('étoile à neutrons')],
      ['bh', tr('trou noir')],
      ['wd', tr('naine blanche')],
    ])
      if (hasKind(S, k)) L.push([l, 0.4]);
  return L;
}
const isDock = t => t.cls === 'starport' || t.cls === 'outpost';
const groupOf = (S, i) => {
  const b = S.bodies[i];
  return b.k === 'ac' && b.star != null ? b.star : i;
};

// Renvoie, pour chaque structure de items : {eco:{…}, strong, weak, hub} (ports et colonies seulement)
function economies(S, items) {
  const N = items.map((it, i) => ({ i, t: BY[it.t], b: S.bodies[it.b], bi: it.b, g: groupOf(S, it.b) }));
  const best = l => [3, 2, 1].map(k => l.find(n => isDock(n.t) && n.t.tier === k)).find(Boolean);
  const groups = {};
  N.forEach(n => (groups[n.g] = groups[n.g] || []).push(n));
  const mains = new Set(),
    local = {};
  for (const g in groups) {
    const l = groups[g].sort((a, b) => (String(a.bi) === g ? 0 : 1) - (String(b.bi) === g ? 0 : 1));
    const surf = best(l.filter(n => !n.t.orb)),
      orb = best(l.filter(n => n.t.orb));
    local[g] = { l, surf, orb };
    if (surf) mains.add(surf);
    if (orb) mains.add(orb);
  }
  for (const g in local) {
    const { l, surf, orb } = local[g],
      taken = new Set();
    if (surf) {
      surf.strong = l.filter(n => n !== surf && n.t.ek !== 'none' && !(n.t.orb && (isDock(n.t) || orb)));
      surf.strong.forEach(n => taken.add(n));
    }
    if (orb) orb.strong = l.filter(n => n !== orb && n.t.ek !== 'none' && !taken.has(n));
    const far = N.filter(n => String(n.g) !== g && n.t.ek !== 'none' && !mains.has(n));
    if (surf) surf.weak = far;
    if (orb) orb.weak = far;
  }
  const start = n => {
    if (n.eco) return;
    const m = {};
    n.own = [];
    if (n.t.cls === 'settlement') m[n.t.ek] = 1;
    else if (n.t.ek !== 'colony') m[n.t.ek] = n.t.orb ? 1 : 0.5;
    else {
      const r = bodyEconomies(n.b);
      Object.assign(m, r.m);
      n.own = r.own;
    }
    selfBuffs(S, n.b, m, n.t.cls === 'settlement');
    n.eco = m;
  };
  N.forEach(n => {
    if (isDock(n.t) || n.t.cls === 'settlement') start(n);
  });
  const link = (p, list, sub) =>
    list.forEach(s => {
      const d = [0.4, 0.8, 1.2][s.t.tier - 1];
      (s.t.ek === 'colony' ? s.own : [s.t.ek]).forEach(e => {
        bump(p.eco, e, d);
        linkBoosts(S, p.b, e).forEach(([, v]) => bump(p.eco, e, v));
      });
      if (!sub && s.strong) link(p, s.strong, true);
    });
  mains.forEach(p => {
    link(p, p.strong || []);
    (p.weak || []).forEach(s => (s.t.ek === 'colony' ? s.own : [s.t.ek]).forEach(e => bump(p.eco, e, 0.05)));
  });
  // un port en orbite profite aussi des liens forts du port au sol de son corps
  const through = n => new Set((n.strong || []).flatMap(s => [s, ...(s.strong || [])]).map(s => s.t.id));
  return N.map(n =>
    n.eco
      ? {
          eco: n.eco,
          strong: (n.strong || []).length,
          weak: (n.weak || []).length,
          main: mains.has(n),
          links: through(n),
        }
      : null,
  );
}
const topEco = m =>
  Object.entries(m)
    .filter(x => x[1] > 0)
    .sort((a, b) => b[1] - a[1]);

// Services des ports : note officielle « Trailblazers Update 3.3 » de Frontier.
// Marché : les avant-postes au sol et militaires relevés sur Spansh l'ont tous, même sans la condition annoncée.
// Chaque règle renvoie true (toujours actif), null (jamais) ou {link:[…], sys:[…]} : une seule de ces structures suffit.
const COMMS = ['aletheia', 'enodia'],
  SAT = ['angelia', 'aletheia', 'enodia'],
  LARGE = t => t.tier > 1;
const SERVICES = [
  {
    k: 'market',
    l: tr('Marché'),
    f: t =>
      ['dysnomia', 'prometheus'].includes(t.id) ? { link: COMMS, sys: ['bacchus', 'hedone', 'io'] } : true,
  },
  {
    k: 'yard',
    l: tr('Chantier naval'),
    tech: true,
    f: t => (LARGE(t) ? true : t.orb ? null : { link: ['janus'], sys: ['alastor', 'eunostus'] }),
  },
  {
    k: 'outfit',
    l: tr('Équipement'),
    tech: true,
    f: t =>
      LARGE(t) || ['nemesis', 'bia'].includes(t.id)
        ? true
        : { link: ['eunostus'], sys: ['alastor', 'janus'] },
  },
  {
    k: 'carto',
    l: tr('Universal Cartographics'),
    f: t => (t.tier === 3 || t.id === 'prometheus' ? true : { link: SAT, sys: ['astraeus', 'tellus_e'] }),
  },
  {
    k: 'vista',
    l: tr('Vista Genomics'),
    f: t =>
      t.tier === 3 ? true : t.tier === 2 || !t.orb ? { link: SAT, sys: ['asclepius', 'athena'] } : null,
  },
  { k: 'black', l: tr('Marché noir'), f: t => (t.id === 'dysnomia' ? true : { link: ['apate'], sys: [] }) },
  {
    k: 'crew',
    l: tr('Salon des équipages'),
    f: t =>
      LARGE(t) || ['dysnomia', 'vesta', 'atropos'].includes(t.id) ? true : { link: [], sys: ['bacchus'] },
  },
];
// Services d'un port : {on, never, rule, tech}. rows vient de economies()
function servicesOf(items, i, E, techOk) {
  const t = BY[items[i].t],
    have = new Set(items.map(x => x.t));
  return SERVICES.map(s => {
    const r = s.f(t),
      base = r === true || (!!r && (r.link.some(x => E[i].links.has(x)) || r.sys.some(x => have.has(x))));
    return {
      k: s.k,
      l: s.l,
      on: base && (!s.tech || techOk),
      never: r === null,
      rule: r && r !== true ? r : null,
      tech: !!s.tech && !techOk && base,
    };
  });
}
const techReady = (items, adj) =>
  items.some(x => {
    const t = BY[x.t];
    return t.port;
  }) || totals(items, adj).tech >= 35;
// Ce que chaque structure débloque, pour le catalogue
const UNLOCKS = {};
{
  const ex = {
    market: tr('avant-postes pirates et scientifiques'),
    yard: tr('ports au sol T1'),
    outfit: tr('ports T1'),
    carto: tr('ports T1 et T2'),
    vista: tr('ports T2 et ports au sol T1'),
    black: tr('tous les ports'),
    crew: tr('ports T1'),
  };
  for (const s of SERVICES) {
    const R = TYPES.filter(isDock)
      .map(s.f)
      .filter(r => r && r !== true);
    if (!R.length) continue;
    for (const [m, w] of [
      ['sys', tr('dans tout le système')],
      ['link', tr('par lien fort')],
    ])
      for (const id of new Set(R.flatMap(r => r[m])))
        (UNLOCKS[id] = UNLOCKS[id] || []).push(`${s.l} ${w} (${ex[s.k]})`);
  }
}

// Emplacements au sol estimés (formule communautaire)
function guessGround(b) {
  if (!b.land || b.temp > 700 || b.grav > 2.7) return 0;
  let n = b.rad < 1500 ? 1 : b.rad < 3750 ? 2 : b.rad < 6000 ? 3 : 4;
  if (b.k === 'hmc') n++;
  if (b.terra) n++;
  if (b.vol || b.geo) n++;
  if (b.atm) n += 2;
  return Math.min(7, n);
}
const kindOf = s => {
  s = String(s || '').toLowerCase();
  const T = [
    ['black hole', 'bh'],
    ['neutron', 'ns'],
    ['white dwarf', 'wd'],
    ['earth-like', 'elw'],
    ['earthlike', 'elw'],
    ['water world', 'ww'],
    ['ammonia world', 'aw'],
    ['water giant', 'wg'],
    ['gas giant', 'gg'],
    ['high metal', 'hmc'],
    ['metal-rich', 'mrb'],
    ['metal rich', 'mrb'],
    ['rocky ice', 'ri'],
    ['rocky', 'rb'],
    ['icy', 'ib'],
  ];
  const f = T.find(x => s.includes(x[0]));
  return f ? f[1] : 'un';
};

// Verrouillage gravitationnel remonté jusqu'à l'étoile. L : [{num, k:'bc'|…, tidal, par:[…], name}]
function tidalToStar(L, b, par) {
  par = par || b.par.slice();
  if (!b.tidal && b.k !== 'bc') return false;
  const p = L.find(x => x.num === par[0]);
  par = par.slice(1);
  if (!p) return false;
  if (isStar(p.k)) return true;
  if (p.k === 'bc') {
    const ch = L.filter(x => x.par[0] === p.num);
    if (ch.length > 1) {
      const i = ch.indexOf(b);
      if (i >= 0 && i < 2 && isStar(ch[1 - i].k)) return true;
      if (i >= 0 && i < 2) {
        const up = L.find(x => x.num === par[0]);
        if (up && up.k === 'st') return true;
      }
      if (i > 1 && isStar(ch[0].k) && isStar(ch[1].k)) return true;
    }
  }
  return tidalToStar(L, p, par);
}
const shortName = (n, sys) => {
  const s = String(n).startsWith(sys) ? String(n).slice(sys.length).trim() : String(n);
  return s || 'Étoile';
};

const FAM = {
  Agriculture: 'consus picumnus ceres',
  Extraction: 'ourea mantus aerecura',
  Industrial: 'fontus meteope gaea',
  Military: 'ioke bellona minerva',
  'High Tech': 'pheobe asteria chronos',
  Tourism: 'aergia comus fufluns',
};
const EN = {
    Agriculture: 'agriculture',
    Extraction: 'extraction',
    'High Tech': 'hightech',
    Industrial: 'industrial',
    Military: 'military',
    Refinery: 'refinery',
    Terraforming: 'terraforming',
    Tourism: 'tourism',
    Service: 'service',
  },
  KIND = {
    Settlement: tr('Colonie au sol'),
    Outpost: tr('Avant-poste'),
    'Planetary Outpost': tr('Avant-poste ou port au sol'),
    'Planetary Port': tr('Port au sol'),
    'Coriolis Starport': tr('Coriolis'),
    'Orbis Starport': tr('Orbis'),
    'Ocellus Starport': tr('Ocellus'),
    'Asteroid base': tr('Base d’astéroïde'),
    'Dodec Starport': tr('Dodécaèdre'),
  };
const describe = s =>
  [
    KIND[s.type] || s.type || tr('Type non précisé'),
    ...topEco(s.economies || {})
      .slice(0, 3)
      .map(([k]) => (k === 'Colony' ? tr('Colonie') : ECO[EN[k]] || k)),
  ].join(', ');
function guessStation(s) {
  const t = String(s.type || ''),
    e = topEco(s.economies || {}).map(x => x[0]),
    pad = s.landingPads || {};
  if (/carrier/i.test(t) || /^\$|depot|ColonisationShip/i.test(s.name + t)) return null;
  const big = {
    Coriolis: 'no_truss',
    Orbis: 'apollo',
    Ocellus: 'ocellus',
    Dodec: 'dodec',
    Asteroid: 'asteroid',
  };
  for (const k in big) if (t.includes(k)) return ALIAS[big[k]];
  if (t === 'Settlement' && FAM[e[0]]) {
    const f = FAM[e[0]].split(' ');
    return ALIAS[f[pad.large ? 1 : 0]];
  }
  if (!t && e.length === 1 && e[0] === 'Refinery') return ALIAS.silenus;
  return '';
}
function importSpansh(j) {
  const y = j && (j.system || j);
  if (!y || !Array.isArray(y.bodies) || !y.bodies.some(b => 'bodyId' in b))
    throw Error(tr('Ce ne sont pas les données détaillées d’un système Spansh.'));
  const sys = String(y.name || 'Système'),
    par = b => (b.parents || []).map(p => +Object.values(p)[0]);
  const L = y.bodies.map(b => ({
    raw: b,
    num: b.bodyId,
    k:
      b.type === 'Barycentre'
        ? 'bc'
        : b.type === 'Star'
          ? kindOf(b.subType).length === 2 && ['bh', 'ns', 'wd'].includes(kindOf(b.subType))
            ? kindOf(b.subType)
            : 'st'
          : kindOf(b.subType),
    tidal: !!b.rotationalPeriodTidallyLocked,
    par: par(b),
  }));
  // les barycentres arrivent sans parents : on les retrouve grâce à leurs enfants
  L.forEach(b => {
    if (b.k === 'bc' && !b.par.length) {
      const c = L.find(x => x.par.includes(b.num));
      if (c) b.par = c.par.slice(c.par.indexOf(b.num) + 1);
    }
  });
  const bodies = [],
    idx = {},
    found = [],
    unk = [];
  L.filter(b => b.k !== 'bc').forEach(b => {
    const r = b.raw,
      sig = r.signals && r.signals.signals,
      vol = !!r.volcanismType && !/^no /i.test(r.volcanismType),
      star = isStar(b.k);
    const q = {
      n: shortName(r.name, sys),
      k: b.k,
      o: 1,
      bio: !!(sig && sig['$SAA_SignalType_Biological;']),
      geo: !!(sig && sig['$SAA_SignalType_Geological;']),
      vol,
      ring: !star && !!(r.rings || []).length,
      belt: star && !!(r.belts || []).length,
      terra: r.terraformingState === 'Terraformable',
      tl: !star && tidalToStar(L, b),
    };
    q.g = guessGround({
      k: b.k,
      land: r.isLandable,
      temp: r.surfaceTemperature || 0,
      grav: r.gravity || 0,
      rad: r.radius || 0,
      terra: q.terra,
      vol,
      geo: q.geo,
      atm: !!r.atmosphereType && !/^no /i.test(r.atmosphereType),
    });
    q.ls = Math.round(r.distanceToArrival || 0);
    if (r.isLandable && !sig) unk.push(q.n);
    idx[b.num] = bodies.length;
    bodies.push(q);
    if (star)
      (r.belts || []).forEach(z =>
        bodies.push({ n: shortName(z.name, sys), k: 'ac', o: 1, g: 0, star: idx[b.num], ls: q.ls }),
      );
    (r.stations || []).forEach(s => {
      const t = guessStation(s);
      if (t !== null) found.push({ nm: String(s.name), b: idx[b.num], t, info: describe(s) });
    });
  });
  (y.stations || []).forEach(s => {
    const t = guessStation(s);
    if (t !== null) found.push({ nm: String(s.name), b: 0, t, info: describe(s) });
  });
  const rs = y.bodies.map(b => b.reserveLevel).find(Boolean),
    first = Math.max(
      0,
      bodies.findIndex(b => b.o > 0 && b.k !== 'ac'),
    );
  return {
    state: {
      name: sys,
      id64: y.id64,
      reserve: rs ? rs.toLowerCase() : 'pristine',
      bodies,
      items: [{ id: newId(), t: 'plutus', b: first, st: 'plan', nm: '' }],
    },
    found,
    unk,
    reserveKnown: !!rs,
  };
}
// Raven Colonial : même format que l'export, avec les caractéristiques des corps
function importRavenFull(j) {
  if (!j || !Array.isArray(j.sites) || !Array.isArray(j.bodies))
    throw Error(tr('Ce fichier n’est pas un export Raven Colonial.'));
  const sys = String(j.name || 'Système'),
    L = j.bodies.map(b => ({
      raw: b,
      num: b.num,
      k: b.type,
      tidal: (b.features || []).includes('tidal'),
      par: b.parents || [],
    }));
  const bodies = [],
    idx = {},
    skipped = [];
  L.filter(b => b.k !== 'bc').forEach(b => {
    const r = b.raw,
      f = x => (r.features || []).includes(x),
      s = (j.slots || {})[b.num] || [],
      star = isStar(b.k);
    const q = {
      n: shortName(r.name, sys),
      k: BODY[b.k] ? b.k : 'un',
      bio: f('bio'),
      geo: f('geo'),
      vol: f('volcanism'),
      ring: f('rings'),
      terra: f('terraformable'),
      tl: !star && b.k !== 'ac' && tidalToStar(L, b),
      ls: Math.round(r.distLS || 0),
    };
    q.o = s[0] >= 0 ? s[0] : 1;
    q.g =
      s[1] >= 0
        ? s[1]
        : guessGround({
            k: b.k,
            land: f('landable'),
            temp: r.temp,
            grav: r.gravity > 0 ? r.gravity / 9.80665 : 0,
            rad: r.radius,
            terra: q.terra,
            vol: q.vol,
            geo: q.geo,
            atm: f('atmosphere'),
          });
    if (star) q.belt = j.bodies.some(x => x.type === 'ac' && String(x.name).startsWith(r.name));
    idx[b.num] = bodies.length;
    bodies.push(q);
  });
  L.forEach(b => {
    if (b.k === 'ac' && idx[b.par[0]] != null) bodies[idx[b.num]].star = idx[b.par[0]];
  });
  const items = [];
  j.sites.forEach(x => {
    if (x.status === 'demolish') return;
    const t = ALIAS[String(x.buildType || '').replace(/\?$/, '')];
    if (!t || idx[x.bodyNum] == null) {
      skipped.push(String(x.name || x.buildType));
      return;
    }
    items.push({
      id: newId(),
      t,
      b: idx[x.bodyNum],
      st: x.status === 'complete' ? 'done' : x.status === 'build' ? 'wip' : 'plan',
      nm: String(x.name || ''),
    });
  });
  if (!items.length) items.push({ id: newId(), t: 'plutus', b: 0, st: 'plan', nm: '' });
  return {
    state: {
      name: sys,
      id64: j.id64,
      reserve: ['pristine', 'major', 'common', 'low', 'depleted'].includes(j.reserveLevel)
        ? j.reserveLevel
        : 'pristine',
      bodies,
      items: tidy(items),
    },
    skipped,
  };
}
// Une structure peut-elle aller sur ce corps ?
// Une ceinture d'astéroïdes accepte tout ce qui est en orbite, sauf les installations.
const fits = (t, b) =>
  t.id === 'asteroid' ? !!(b.k === 'ac' || b.ring) : b.k !== 'ac' || (t.orb && t.cls !== 'installation');

// Note d'économie : ports spécialisés, ou proches des économies voulues [principale, secondaire]
function ecoScore(S, items, want = [], E = economies(S, items)) {
  const [e1, e2] = want,
    have = new Set(items.map(x => x.t));
  let v = 0;
  E.forEach((r, i) => {
    const t = BY[items[i].t];
    if (!r || !isDock(t)) return;
    // les deux premières économies sont protégées (mise à jour 4.2.0.1), les suivantes réduisent le stock
    // seuls les grands ports comptent vraiment : sinon des dizaines d'avant-postes vaudraient mieux qu'une station T3
    const w = t.port ? t.tier : 0.1,
      e = topEco(r.eco),
      good = e1 ? [e1, e2 || (e.find(x => x[0] !== e1) || [])[0]] : e.slice(0, 2).map(x => x[0]),
      junk = e.reduce((a, x) => a + (good.includes(x[0]) ? 0 : x[1]), 0);
    v +=
      w *
      (e1
        ? (r.eco[e1] || 0) + (e2 ? 0.5 * (r.eco[e2] || 0) : 0) - 0.5 * junk
        : e.length
          ? e[0][1] + (e[1] ? 0.3 * e[1][1] : 0) - 0.5 * junk
          : 0);
    // chaque service obtenu grâce au reste du système compte aussi
    for (const s of SERVICES) {
      const q = s.f(t);
      if (q && q !== true && (q.sys.some(x => have.has(x)) || q.link.some(x => r.links.has(x))))
        v += 0.4 * t.tier;
    }
  });
  return v;
}
// Écart entre l'économie du système et celles voulues. 0 = objectif atteint.
function ecoMiss(items, E, [e1, e2] = []) {
  if (!e1) return 0;
  const q = systemEco(items, E);
  if (!q) return 400;
  const m = E[q.i].eco,
    top = no =>
      Math.max(
        0,
        ...Object.entries(m)
          .filter(([k]) => !no.includes(k))
          .map(x => x[1]),
      ),
    a = m[e1] || 0;
  let v = 0;
  if (a < top([e1]) + 0.05) v += 200 + 40 * (top([e1]) - a);
  if (e2) {
    const b = m[e2] || 0;
    if (b < top([e1, e2]) + 0.05) v += 100 + 40 * (top([e1, e2]) - b);
  }
  return v;
}
// Ports en trop sur un même corps : un seul reçoit les liens forts.
// Par défaut, grands ports au sol entre eux et en orbite entre eux. solo : tous les ports, sol et orbite confondus.
function crowd(items, solo) {
  const n = {};
  let v = 0;
  for (const x of items) {
    const t = BY[x.t];
    if (solo ? isDock(t) : t.port) {
      const k = solo ? x.b : x.b + (t.orb ? 'o' : 'g');
      if (n[k]) v++;
      n[k] = 1;
    }
  }
  return v;
}
const missing = (items, E, want, solo) => ecoMiss(items, E, want) + 300 * crowd(items, solo);
// Choisit le type et le corps de chaque structure prévue, une priorité après l'autre.
// La 2e priorité ne peut coûter que 3 % de la 1re, et la 3e que 3 % des deux premières.
const BONUS_W = 3,
  LOSS = 0.03;
async function refine(S, items, o, tick) {
  const first = items;
  items = items.map(x => ({ ...x }));
  const mv = items.map((x, i) => i).filter(i => o.movable(items[i]));
  if (!mv.length) return items;
  let seed = 4242;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296,
    pick = l => l[Math.floor(rnd() * l.length)];
  const k = i => (BY[items[i].t].orb ? 'o' : 'g'),
    alt = {},
    want = o.eco || [];
  TYPES.forEach(
    t =>
      (alt[t.id] = t.port
        ? []
        : TYPES.filter(
            q =>
              q !== t &&
              !q.port &&
              q.orb === t.orb &&
              !(o.noPirate && isPirate(q)) &&
              !(o.nomil && q.ek === 'military'),
          ).map(q => q.id)),
  );
  const p2 = t => (t.tier === 1 ? t.give : -t.need),
    p3 = t => (t.tier === 1 ? 0 : t.give),
    mins = Object.entries(o.min || {});
  let u, cnt, end;
  const reset = l => {
    l.forEach(([t, b], i) => {
      items[i].t = t;
      items[i].b = b;
    });
    u = usage(S.bodies, items);
    cnt = {};
    items.forEach(x => (cnt[x.t] = (cnt[x.t] || 0) + 1));
    end = simulate(items).end;
  };
  const pts = (a, b) => {
      end.t2 += p2(b) - p2(a);
      end.t3 += p3(b) - p3(a);
    },
    has = l => l.some(x => cnt[x] > 0);
  const legal = () =>
    end.t2 >= 0 &&
    end.t3 >= 0 &&
    items.every(x => {
      const p = BY[x.t].pre;
      return !p || has(PRE[p].ids);
    });
  const prio = o.prio.filter(Boolean),
    steps = prio.some(x => x === 'bonus' || x === 'eco') ? prio : [...prio, 'bonus'],
    floors = [];
  const note = (q, s, eco) =>
    q === 'bonus'
      ? usefulSum(S, s) + scoreBonus(S, s.score) + BONUS_W * eco() + popBody(S, items)
      : q === 'eco'
        ? eco() * BONUS_W
        : q === 'pop'
          ? s.pop + s.mpop + popBody(S, items)
          : useful(S, q, s[q]);
  let missMax = Infinity;
  const rate = n => {
    const s = totals(items, o.adj);
    if (mins.some(([q, v]) => s[q] < v - 1e-6)) return -Infinity;
    let E, z;
    const ec = () => (E = E || economies(S, items)),
      eco = () => (z = z ?? ecoScore(S, items, want, ec()));
    if (
      floors.some(f => f.q !== 'bonus' && f.q !== 'eco' && s[f.q] !== undefined && note(f.q, s) < f.v - 1e-6)
    )
      return -Infinity;
    if (floors.some(f => note(f.q, s, eco) < f.v - 1e-6)) return -Infinity;
    const miss = (want[0] ? ecoMiss(items, ec(), want) : 0) + 300 * crowd(items, o.solo);
    if (miss > missMax + 1e-6) return -Infinity;
    return note(steps[n], s, eco) + (steps[n + 1] ? 0.02 * note(steps[n + 1], s, eco) : 0) - miss;
  };
  let keep = items.map(x => [x.t, x.b]);
  const N = Math.min(40000, 8000 + mv.length * 900) / (o.quick ? 4 : 1),
    quick = o.quick,
    plan = quick || o.long ? [1] : steps.map(() => 1),
    all = plan.reduce((a, x) => a + x, 0);
  let done = 0;
  for (let n = 0; n < plan.length; n++) {
    reset(keep);
    let best = rate(n);
    for (let g = 0; g < plan[n]; g++, done++) {
      if (n || g) reset(keep);
      let cur = rate(n);
      for (let q = 0; q < N; q++) {
        if (q % 500 === 499) {
          tick && tick(Math.round(((done + q / N) / all) * 100));
          await new Promise(r => setTimeout(r));
        }
        const T = (n ? 3 : o.warm ? 4 : 14) * Math.pow(0.004, q / N),
          i = pick(mv),
          a = items[i].b,
          r = rnd();
        let undo;
        if (r < 0.45 && alt[items[i].t].length) {
          const was = items[i].t,
            to = pick(alt[was]);
          pts(BY[was], BY[to]);
          cnt[was]--;
          cnt[to] = (cnt[to] || 0) + 1;
          items[i].t = to;
          undo = () => {
            pts(BY[to], BY[was]);
            cnt[to]--;
            cnt[was]++;
            items[i].t = was;
          };
          if (!fits(BY[to], S.bodies[a]) || !legal()) {
            undo();
            continue;
          }
        } else if (r < 0.75) {
          const j = pick(mv),
            c = items[j].b;
          if (c === a || k(i) !== k(j)) continue;
          items[i].b = c;
          items[j].b = a;
          undo = () => {
            items[i].b = a;
            items[j].b = c;
          };
          if (!fits(BY[items[i].t], S.bodies[c]) || !fits(BY[items[j].t], S.bodies[a])) {
            undo();
            continue;
          }
        } else {
          const c = Math.floor(rnd() * S.bodies.length),
            z = k(i);
          if (c === a || u[c][z] >= S.bodies[c][z] || !fits(BY[items[i].t], S.bodies[c])) continue;
          items[i].b = c;
          u[a][z]--;
          u[c][z]++;
          undo = () => {
            items[i].b = a;
            u[a][z]++;
            u[c][z]--;
          };
        }
        const v = rate(n);
        if (v >= cur || rnd() < Math.exp((v - cur) / T)) {
          cur = v;
          if (v > best + 1e-9) {
            best = v;
            keep = items.map(x => [x.t, x.b]);
          }
        } else undo();
      }
    }
    reset(keep);
    const s = totals(items, o.adj),
      E = economies(S, items),
      v = note(steps[n], s, () => ecoScore(S, items, want, E));
    missMax = Math.min(missMax, missing(items, E, want, o.solo));
    floors.push({ q: steps[n], v: v - LOSS * Math.abs(v) });
  }
  const out = autoOrder(items);
  return simulate(out).rows.some(r => r.err.length && r.it.st === 'plan') ? first : out;
}
// Sécurité à viser pour la haute sécurité. Estimation tirée de relevés de joueurs : Frontier ne publie aucun seuil.
const highSec = S => {
  const n = S.bodies.reduce((a, b) => a + (b.k === 'ac' ? 0 : b.o + b.g), 0);
  return n < 20 ? 10 : n <= 60 ? 15 : 20;
};
// Dépense les points qui restent : remplace une structure prévue par un grand port, tant que le plan s'améliore.
// note(plan) donne la valeur d'un plan, valide(plan) dit s'il respecte les réglages.
async function agrandir(S, items, movable, note, valide) {
  const grands = TYPES.filter(t => t.port);
  let best = items,
    v = note(items);
  for (let tour = 0; tour < 12; tour++) {
    let mieux = null;
    for (let i = 1; i < best.length; i++) {
      const t = BY[best[i].t];
      if (!movable(best[i]) || t.port) continue;
      if (i % 8 === 0) await new Promise(r => setTimeout(r)); // laisse la page respirer
      for (const p of grands) {
        if (p.orb !== t.orb || !fits(p, S.bodies[best[i].b])) continue;
        const essai = autoOrder(best.map((x, k) => (k === i ? { ...x, t: p.id } : x)));
        if (simulate(essai).rows.some(r => r.err.length && r.it.st === 'plan') || !valide(essai)) continue;
        const n = note(essai);
        if (n > v + 1e-6) {
          v = n;
          mieux = essai;
        }
      }
    }
    if (!mieux) break;
    best = mieux;
  }
  return best;
}
// Tout l'optimiseur. o.high : haute sécurité obligatoire, null si c'est impossible.
// Sinon, sécurité non négative si c'est possible, ou sans cette limite.
// 1) essais rapides depuis plusieurs nombres de ports et plusieurs économies, 2) recherche longue depuis le meilleur.
async function solve(S, base, o, tick = () => {}) {
  const fix = new Set(base.map(x => x.id)),
    movable = x => !fix.has(x.id),
    top = o.prio.find(Boolean),
    want = o.eco || [];
  const goal = highSec(S);
  // sans militaire, la haute sécurité est souvent hors d'atteinte : on vise alors le plus haut possible
  for (const min of o.high
    ? (o.nomil ? [1, 0.8, 0.6, 0.4, 0.2, 0] : [1]).map(q => ({ sec: goal * q }))
    : [{ sec: 0 }, {}]) {
    const L = await optimize(S, base, { ...o, min }, (i, n) => tick(Math.round((i / n) * 20)));
    if (!L.length) continue;
    const mark = l => {
      const E = economies(S, l),
        s = totals(l, o.adj),
        e = () => BONUS_W * ecoScore(S, l, want, E);
      return (
        (top === 'bonus'
          ? usefulSum(S, s) + scoreBonus(S, s.score) + e() + popBody(S, l)
          : top === 'eco'
            ? e()
            : top === 'pop'
              ? s.pop + s.mpop + popBody(S, l)
              : useful(S, top, s[top])) - missing(l, E, want, o.solo)
      );
    };
    const guess = want[0]
      ? L.map(l => [l, want])
      : top === 'bonus' || top === 'eco'
        ? [
            ...L.map(l => [l, []]),
            ...['industrial', 'hightech', 'agriculture', 'refinery', 'extraction'].map(e => [L[0], [e]]),
          ]
        : [[L[0], []]];
    // le meilleur essai pour chaque nombre de ports, puis une recherche longue sur les deux premiers
    const got = {},
      ports = l => l.filter(x => BY[x.t].tier === 3).length,
      keepBest = l => {
        const z = mark(l),
          k = ports(l);
        if (!got[k] || z > got[k].z) got[k] = { z, l };
      };
    let n = 0;
    L.forEach(keepBest);
    for (const [l, eco] of guess) {
      keepBest(
        await refine(S, l, { ...o, eco, min, movable, quick: true }, p =>
          tick(Math.round(20 + ((n + p / 100) / guess.length) * 25)),
        ),
      );
      n++;
    }
    const two = Object.values(got)
      .sort((p, q) => q.z - p.z)
      .slice(0, 2);
    n = 0;
    for (const c of two) {
      const r = await refine(S, c.l, { ...o, min, movable, long: true }, p =>
          tick(Math.round(45 + ((n + p / 100) / two.length) * 30)),
        ),
        z = mark(r);
      n++;
      if (z > c.z) {
        c.z = z;
        c.l = r;
      }
    }
    two.sort((p, q) => q.z - p.z);
    const plusGrand = l =>
      agrandir(S, l, movable, mark, q => min.sec === undefined || totals(q, o.adj).sec >= min.sec - 1e-6);
    const affine = await refine(S, await plusGrand(two[0].l), { ...o, min, movable, warm: true }, p =>
      tick(Math.round(75 + p * 0.24)),
    );
    return plusGrand(affine);
  }
  return null;
}

// Couleurs proches de celles du jeu : [fond, texte]
const ECOL = {
  agriculture: ['#7ccf1d', '#15171b'],
  extraction: ['#d92b26', '#fff'],
  hightech: ['#19c3d6', '#15171b'],
  industrial: ['#f0cf1b', '#15171b'],
  military: ['#c02fc0', '#fff'],
  refinery: ['#f5821f', '#15171b'],
  terraforming: ['#1a7d33', '#fff'],
  tourism: ['#7040dc', '#fff'],
  service: ['#2a5fe0', '#fff'],
};
// Économie du système : Frontier ne publie pas la règle. Estimation = les deux premières économies du plus grand port
// (palier le plus haut, puis économie totale la plus forte). Juste sur 3 systèmes réels sur 4.
function systemEco(items, E) {
  let b = -1,
    k = -1;
  items.forEach((x, i) => {
    const t = BY[x.t];
    if (!isDock(t) || !E[i]) return;
    const l = topEco(E[i].eco);
    if (!l.length) return;
    const v = t.tier * 1000 + l.reduce((a, z) => a + z[1], 0);
    if (v > k) {
      k = v;
      b = i;
    }
  });
  return b < 0 ? null : { i: b, list: topEco(E[b].eco).slice(0, 2) };
}
// Port à double économie : la deuxième pèse au moins la moitié de la première
function dualEco(m) {
  const [a, b, c] = topEco(m);
  if (!a || !b || b[1] < a[1] / 2) return null;
  return { p: [a[0], b[0]], third: c && c[1] >= b[1] / 2 ? c[0] : '' };
}
