// 3. ÉTAT : le système ouvert (S), les systèmes enregistrés (LIB), la sauvegarde et les petites fonctions partagées.
//
// Les variables que tous les autres fichiers utilisent :
//   S    = le système ouvert (nom, planètes « bodies », structures « items »), ou null sur l'accueil.
//   LIB  = tous les systèmes enregistrés, rangés par nom : LIB['Sol'].
//   hist = les versions précédentes, pour le bouton Annuler.
//   $(x) = raccourci pour document.getElementById(x).
const $ = i => document.getElementById(i),
  esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),
  nf = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d || 0).toLocaleString(LANGUAGE).replace('-', '−'),
  sg = x => (x > 0 ? '+' : '') + nf(x);
const GOALS = ['industrial', 'hightech', 'refinery', 'extraction', 'agriculture', 'tourism', 'military'];
let S = null,
  hist = [],
  tab = 'home',
  result = null;
// Un visiteur sans compte et chaque compte ont leur propre rangement dans le navigateur.
const PAGE = document.documentElement.dataset,
  BASE_URL = PAGE.base,
  ACCOUNT = PAGE.account,
  KEY0 = 'colonisation-v1',
  KEY = ACCOUNT ? KEY0 + ':' + ACCOUNT : KEY0,
  ok = s =>
    s &&
    Array.isArray(s.items) &&
    s.items.length &&
    Array.isArray(s.bodies) &&
    s.bodies.length &&
    s.items.every(x => BY[x.t] && s.bodies[x.b]);
const clean = s => ({
  name: String(s.name || 'Système'),
  label: String(s.label || '')
    .trim()
    .slice(0, 80),
  at: Number.isFinite(s.at) ? s.at : 0,
  v: Number.isInteger(s.v) ? s.v : 0,
  // « envoye » : ancien nom de sentAt, encore présent dans les systèmes gardés par les navigateurs
  sentAt: [s.sentAt, s.envoye].find(Number.isFinite) ?? 0,
  quota: s.quota !== false,
  adj: true,
  noPirate: !!s.noPirate,
  high: !!s.high,
  nomil: !!s.nomil,
  solo: !!s.solo,
  prio: (l => (l.length ? [...l, '', ''].slice(0, 3) : ['bonus', 'score', 'pop']))(
    [...new Set(Array.isArray(s.prio) ? s.prio : [])].filter(k => PRIO[k]),
  ),
  eco:
    Array.isArray(s.eco) && GOALS.includes(s.eco[0])
      ? [s.eco[0], GOALS.includes(s.eco[1]) && s.eco[1] !== s.eco[0] ? s.eco[1] : '']
      : ['', ''],
  id64: /^\d+$/.test(s.id64) ? s.id64 : undefined,
  reserve: ['major', 'common', 'low', 'depleted'].includes(s.reserve) ? s.reserve : 'pristine',
  bodies: s.bodies.map(b => ({
    n: String(b.n),
    k: BODY[b.k] ? b.k : 'un',
    o: Math.max(0, +b.o || 0),
    g: Math.max(0, +b.g || 0),
    ls: +b.ls || 0,
    ...(Number.isInteger(b.star) && s.bodies[b.star] ? { star: b.star } : {}),
    ...Object.fromEntries(
      Object.keys(FEAT)
        .filter(f => b[f])
        .map(f => [f, true]),
    ),
  })),
  items: tidy(
    s.items.map(x => ({
      id: newId(),
      t: x.t,
      b: +x.b,
      st: ['done', 'wip'].includes(x.st) ? x.st : 'plan',
      nm: String(x.nm || ''),
      ...(Number.isFinite(x.cost) ? { cost: x.cost } : {}),
    })),
  ),
});
let LIB = {};
const save = () => {
  if (S) LIB[S.name] = S;
  try {
    localStorage.setItem(KEY, JSON.stringify({ cur: S?.name, lib: LIB }));
  } catch {}
  syncLater();
};
const pc = x => nf(x * 100, 0) + PCT,
  ecoTxt = (m, n = 4) =>
    topEco(m)
      .filter(x => x[1] >= 0.1)
      .slice(0, n)
      .map(([k, v], i) => {
        const t = `<i class="sw eco-${k}"></i>${ECO[k]} ${pc(v)}`;
        return `<span class="el">${i ? t : `<b>${t}</b>`}</span>`;
      })
      .join('');
// La largeur dépend du calcul : elle ne peut pas être une classe. La politique de sécurité du site interdit les
// attributs style="…" dans le HTML, mais JavaScript a le droit de modifier element.style.
new MutationObserver(() => {
  document.querySelectorAll('[data-part]').forEach(i => {
    i.style.flexGrow = i.dataset.part;
    i.removeAttribute('data-part');
  });
}).observe(document.body, { childList: true, subtree: true });
const ecoBar = (m, big) => /* HTML */ `
  <span class="ebar${big ? ' big' : ''}" aria-hidden="true">
    ${topEco(m)
      .map(([k, v]) => `<i class="eco-${k}" data-part="${v}"></i>`)
      .join('')}
  </span>
`;
const dualTxt = m => {
  const d = dualEco(m);
  return d
    ? /* HTML */ `
        <span class="dual">
          ${tr('Double économie : {a} et {b}', { a: ECO[d.p[0]], b: ECO[d.p[1]] })}${d.third ? '. ' + tr('{eco}, en 3e, peut réduire leur stock', { eco: ECO[d.third] }) : ''}
        </span>
      `
    : '';
};
const sysTxt = q =>
  q ? q.list.map(([k]) => `<i class="sw eco-${k}"></i>${ECO[k]}`).join(' / ') : tr('aucune');
const portHere = b => {
  const { m } = bodyEconomies(b);
  selfBuffs(S, b, m, false);
  return m;
};
const drop = () => {
  if (result) {
    result = null;
    $('res').innerHTML = '';
    $('prog').textContent = tr('Le plan ou les réglages ont changé : relance « Calculer ».');
  }
};
const edit = f => {
  drop();
  hist.push(JSON.stringify(S));
  if (hist.length > 60) hist.shift();
  f();
  S.items = tidy(S.items);
  S.at = Date.now();
  save();
  draw();
};
const titleOf = s => s.label || s.name;
// Les systèmes enregistrés, du dernier modifié au plus ancien
const byDate = () => Object.values(LIB).sort((a, b) => b.at - a.at);
const bname = i =>
  S.bodies[i].k === 'ac'
    ? S.bodies[i].n
    : S.bodies[i].n === 'Étoile'
      ? tr('Étoile') // enregistré en français, traduit à l'affichage
      : /^\d/.test(S.bodies[i].n)
        ? tr('Corps {name}', { name: S.bodies[i].n })
        : S.bodies[i].n;
const free = t => {
  const u = usage(S.bodies, S.items),
    k = t.orb ? 'o' : 'g';
  return S.bodies.map((b, i) => (fits(t, b) ? b[k] - u[i][k] : 0));
};
const groups = [
  [tr('Ports T2 et T3'), t => t.port],
  [tr('Avant-postes'), t => t.cls === 'outpost'],
  [tr('Installations'), t => t.cls === 'installation'],
  [tr('Colonies'), t => t.cls === 'settlement'],
  [tr('Centres'), t => t.cls === 'hub'],
];
const optT = (sel, f = () => 1) =>
  groups
    .map(([g, q]) => {
      const l = TYPES.filter(t => q(t) && f(t));
      return l.length
        ? /* HTML */ `
            <optgroup label="${g}">
              ${l.map(t => `<option value="${t.id}"${t.id === sel ? ' selected' : ''}>${t.name}</option>`).join('')}
            </optgroup>
          `
        : '';
    })
    .join('');
const cube = (v, c) => (v ? `<span class="${c}">${sg(v)} ${c === 'y' ? 'T2' : 'T3'}</span>` : '');
const okP = t => !(S.noPirate && isPirate(t));
const nextCost = t => (t.port ? portCost(t.tier, simulate(S.items).end.ports + 1) : t.need);
function add(id, b) {
  const t = BY[id];
  if (b == null) b = free(t).findIndex(x => x > 0);
  if (b < 0) b = 0;
  edit(() => S.items.push({ id: newId(), t: id, b, st: 'plan', nm: '' }));
}
function drawAdd() {
  const t = BY[$('aT').value] || TYPES[0],
    f = free(t),
    old = $('aB').value;
  $('aB').innerHTML = S.bodies
    .map(
      (b, i) => /* HTML */ `
        <option value="${i}" ${f[i] > 0 ? '' : ' disabled'}>
          ${esc(bname(i))} (${trn(Math.max(0, f[i]), '{n} libre', '{n} libres')})
        </option>
      `,
    )
    .join('');
  const w = f[+old] > 0 && old !== '' ? +old : f.findIndex(x => x > 0);
  $('aB').value = w < 0 ? '' : w;
  $('aGo').disabled = w < 0;
  const c = nextCost(t),
    bonus = STATS.filter(([k]) => t[k]).map(([k, l]) => l + ' ' + sg(t[k])),
    unlocks = UNLOCKS[t.id] || [];
  // une phrase par information ; filter(Boolean) enlève celles qui ne s'appliquent pas
  $('aI').textContent = [
    w < 0 &&
      (t.orb ? tr('Plus aucun emplacement orbital libre.') : tr('Plus aucun emplacement au sol libre.')),
    t.en + '.',
    c ? tr('Coûte {n} {tier}.', { n: c, tier: 'T' + t.tier }) : tr('Gratuit en points.'),
    t.give && tr('Rapporte {n} {tier}.', { n: t.give, tier: t.tier === 1 ? 'T2' : 'T3' }),
    t.pre && tr('Demande {what}.', { what: PRE[t.pre].name }),
    bonus.length && bonus.join(', ') + '.',
    ECO[t.ek] && tr('Économie : {eco}.', { eco: ECO[t.ek] }),
    unlocks.length && tr('Débloque {what}.', { what: unlocks.join(', ') }),
  ]
    .filter(Boolean)
    .join(' ');
}
