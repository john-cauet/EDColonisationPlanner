// 6. ACTIONS : réglages de l'optimiseur, onglets, boutons et modifications du plan.
function drawOpt() {
  [0, 1, 2].forEach(i => {
    const e = $('p' + i);
    e.innerHTML =
      (i ? `<option value="">${tr('Aucune')}</option>` : '') +
      Object.entries(PRIO)
        .map(([k, [l]]) => `<option value="${k}">${l}</option>`)
        .join('');
    e.value = S.prio[i];
    $('h' + i).textContent = S.prio[i] ? PRIO[S.prio[i]][1] : '';
  });
  const o = (z, no) =>
    `<option value="">${z}</option>` +
    GOALS.filter(k => k !== no)
      .map(k => `<option value="${k}">${ECO[k]}</option>`)
      .join('');
  $('e0').innerHTML = o(tr('Au choix de l’outil'));
  $('e0').value = S.eco[0];
  $('e1').innerHTML = o(tr('Au choix de l’outil'), S.eco[0]);
  $('e1').value = S.eco[1];
  $('e1').disabled = !S.eco[0];
  $('pir').checked = !S.noPirate;
  $('high').checked = S.high;
  $('nomil').checked = S.nomil;
  $('solo').checked = S.solo;
  $('quota').checked = S.quota;
  $('highI').textContent = tr(
    'Au moins {n} de sécurité pour ce système. C’est une estimation : Frontier ne publie pas le seuil.',
    { n: highSec(S) },
  );
}
const inQ = s => Object.keys(CAPS).reduce((a, k) => a + Math.min(s[k], CAPS[k](S)), 0);
const popNote = (S, l) =>
  [...new Set(l.filter(x => BY[x.t].tier === 3 && BY[x.t].orb && POPB[S.bodies[x.b].k]).map(x => x.b))]
    .map(
      b => /* HTML */ `
        <p class="margin-6">
          ${tr(
            'Grande station autour de {body} ({type}) : environ {n} milliards d’habitants à long terme, d’après des relevés de joueurs.',
            {
              body: esc(bname(b)),
              type: lower(BODY[S.bodies[b].k]),
              n: nf(S.bodies[b].k === 'elw' ? 3 : 1.8),
            },
          )}
        </p>
      `,
    )
    .join('');
const setOpt = f => {
  drop();
  f();
  S.at = Date.now();
  save();
  draw();
};
[0, 1, 2].forEach(
  i =>
    ($('p' + i).onchange = e =>
      setOpt(() => {
        const v = e.target.value,
          j = S.prio.indexOf(v);
        if (v && j >= 0 && j !== i) S.prio[j] = S.prio[i];
        S.prio[i] = v;
        S.prio = [...S.prio.filter(Boolean), '', ''].slice(0, 3);
      })),
);
$('e0').onchange = e =>
  setOpt(() => {
    S.eco[0] = e.target.value;
    if (!S.eco[0] || S.eco[1] === S.eco[0]) S.eco[1] = '';
  });
$('e1').onchange = e => setOpt(() => (S.eco[1] = e.target.value));
$('pir').onchange = e => setOpt(() => (S.noPirate = !e.target.checked));
['high', 'nomil', 'solo', 'quota'].forEach(
  k => ($(k).onchange = e => setOpt(() => (S[k] = e.target.checked))),
);
// Change de page. L'accueil est la section « home », les autres ont besoin d'un système ouvert.
const PAGES = ['system', 'plan', 'optimizer', 'stations', 'planets', 'systems'];
function show(t, pushHistory = true) {
  if (t !== 'home' && !S) {
    S = byDate()[0] || null;
    if (!S) t = 'home';
    draw();
  }
  const change = t !== tab;
  tab = t;
  document.body.classList.toggle('has-system', PAGES.includes(t));
  document.querySelectorAll('main>section').forEach(s => (s.hidden = s.id !== t));
  document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t));
  if (!change) return;
  // l'adresse suit la page (#plan…) : le bouton Retour et l'actualisation du navigateur marchent
  if (pushHistory && (t === 'home' || PAGES.includes(t)))
    history.pushState(null, '', location.pathname + location.search + (t === 'home' ? '' : '#' + t));
  // chaque page s'ouvre par son début, avec les onglets juste au-dessus
  const pageTop = document.querySelector('main').offsetTop - document.querySelector('nav').offsetHeight;
  scrollTo(0, PAGES.includes(t) ? Math.min(scrollY, pageTop) : 0);
}
const requestedPage = () => (PAGES.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home');
window.onpopstate = () => show(requestedPage(), false);
// Changer de langue recharge le site : on garde la page ouverte
document.querySelectorAll('.languages a').forEach(a => (a.onclick = () => (a.hash = location.hash)));
$('tabs').onclick = e => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  $('notice').textContent = '';
  show(b.dataset.tab);
};
const renameSystem = (n, v) => {
  const s = n === S.name ? S : LIB[n];
  if (!s) return;
  v = v.trim().slice(0, 80);
  s.label = v === s.name ? '' : v;
  s.at = Date.now();
  LIB[n] = s;
  save();
  draw();
};
$('name').onchange = e => {
  renameSystem(S.name, e.target.value);
  e.target.value = titleOf(S);
};
const openSystem = n => {
  save();
  S = clean(LIB[n]);
  hist = [];
  result = null;
  $('res').innerHTML = '';
  $('found').innerHTML = '';
  $('ioMsg').textContent = $('notice').textContent = $('lMsg').textContent = '';
  SEL = null;
  save();
  draw();
};
$('sys').onchange = e => openSystem(e.target.value);
$('goLoad').onclick = () => show('home');
$('rsv').onchange = e => edit(() => (S.reserve = e.target.value));
$('undo').onclick = () => {
  if (hist.length) {
    drop();
    delete LIB[S.name];
    S = {
      ...JSON.parse(hist.pop()),
      prio: S.prio,
      eco: S.eco,
      noPirate: S.noPirate,
      high: S.high,
      nomil: S.nomil,
      solo: S.solo,
      quota: S.quota,
      label: S.label,
      v: S.v,
      sentAt: S.sentAt,
      at: Date.now(),
    };
    save();
    draw();
  }
};
$('aT').innerHTML = optT('aphrodite'); // structures à ajouter pour id, prérequis compris ; null si un emplacement manque
function chain(id, b, u = usage(S.bodies, S.items), have = new Set(S.items.map(x => x.t))) {
  const t = BY[id],
    k = t.orb ? 'o' : 'g';
  u[b][k]++;
  if (u[b][k] > S.bodies[b][k]) return null;
  if (!t.pre || PRE[t.pre].ids.some(x => have.has(x))) return [{ t: id, b }];
  for (const p of PRE[t.pre].ids) {
    const q = BY[p],
      z = q.orb ? 'o' : 'g',
      c = S.bodies.findIndex((s, i) => fits(q, s) && u[i][z] < s[z]);
    if (c < 0 || !okP(q)) continue;
    const r = chain(
      p,
      c,
      u.map(x => ({ ...x })),
      have,
    );
    if (r) return [...r, { t: id, b }];
  }
  return null;
}
$('svO').onclick = e => {
  const o = OPS[e.target.dataset.op],
    c = o && (chain(o.id, o.b) || [{ t: o.id, b: o.b }]);
  if (c) edit(() => c.forEach(x => S.items.push({ id: newId(), t: x.t, b: x.b, st: 'plan', nm: '' })));
};
$('aT').onchange = drawAdd;
$('aGo').onclick = () => add($('aT').value, +$('aB').value);
$('auto').onclick = () => edit(() => (S.items = autoOrder(S.items)));
$('list').onclick = e => {
  const a = e.target.dataset.a,
    r = e.target.closest('.it');
  if (!r) return;
  const i = +r.dataset.i;
  if (a === 'rm') edit(() => S.items.splice(i, 1));
  if (a === 'up' || a === 'dn') {
    const j = i + (a === 'up' ? -1 : 1);
    edit(() => {
      [S.items[i], S.items[j]] = [S.items[j], S.items[i]];
    });
    const b = $('list').children[j]?.querySelector(`[data-a=${a}]`);
    b && !b.disabled && b.focus();
  }
};
$('list').onchange = e => {
  const a = e.target.dataset.a,
    i = +e.target.closest('.it').dataset.i,
    v = e.target.value;
  edit(() => {
    const x = S.items[i];
    if (a === 'st') x.st = v;
    if (a === 'b') x.b = +v;
    if (a === 't') x.t = v;
    if (a === 'cost') {
      delete x.cost;
      const n = parseInt(v, 10);
      if (n >= 0 && n !== simulate(S.items).rows[i].cost) x.cost = n;
    }
  });
};
let from = null;
$('list').ondragstart = e => {
  const r = e.target.closest?.('.it');
  if (
    !r ||
    (/INPUT|SELECT/.test(document.activeElement.tagName) &&
      r.contains(document.activeElement) &&
      e.target !== r)
  ) {
    return;
  }
  from = +r.dataset.i;
  r.classList.add('drag');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', '');
};
$('list').ondragover = e => {
  if (from != null) e.preventDefault();
};
$('list').ondragend = () => {
  from = null;
  document.querySelector('.drag')?.classList.remove('drag');
};
$('list').ondrop = e => {
  e.preventDefault();
  const r = e.target.closest('.it');
  if (from == null || !r) return;
  const f = from,
    to = Math.max(1, +r.dataset.i);
  from = null;
  if (f !== to)
    edit(() => {
      const [x] = S.items.splice(f, 1);
      S.items.splice(to, 0, x);
    });
};
$('run').onclick = async () => {
  const b = $('run');
  b.disabled = true;
  result = null;
  $('res').innerHTML = '';
  $('prog').textContent = tr('Calcul en cours…');
  try {
    const base = S.items.filter((x, i) => i === 0 || x.st !== 'plan').map(x => ({ ...x })),
      snap = JSON.parse(JSON.stringify(S)),
      r = await solve(
        snap,
        base,
        {
          prio: S.prio,
          eco: S.eco,
          noPirate: S.noPirate,
          high: S.high,
          nomil: S.nomil,
          solo: S.solo,
          adj: S.adj,
        },
        p => ($('prog').textContent = tr('Calcul en cours : {n}', { n: p + PCT })),
      );
    if (!r)
      $('prog').textContent = S.high
        ? tr(
            'Impossible d’atteindre {n} de sécurité avec les emplacements libres. Décoche « Haute sécurité obligatoire », ou vérifie les emplacements dans l’onglet Planètes.',
            { n: highSec(S) },
          )
        : tr('Aucune solution avec ces emplacements.');
    else if (JSON.stringify(S) !== JSON.stringify(snap))
      $('prog').textContent = tr('Le plan a changé pendant le calcul. Relance-le.');
    else {
      result = r;
      const s = simulate(r),
        z = totals(r, S.adj),
        o = totals(S.items, S.adj),
        c = {},
        old = new Set(base.map(x => x.id)),
        E = economies(snap, r),
        miss = ecoMiss(r, E, S.eco);
      r.filter(x => !old.has(x.id)).forEach(x => (c[x.t] = (c[x.t] || 0) + 1));
      $('prog').textContent = '';
      const rank = k => {
        const i = S.prio.indexOf(k === 'mpop' ? 'pop' : k);
        return i < 0 ? '' : `<span class="pn" title="${tr('Priorité {n}', { n: i + 1 })}">${i + 1}</span>`;
      };
      $('res').innerHTML = /* HTML */ `
        <h3>${tr('Proposition')}</h3>
        ${
          S.high
            ? z.sec >= highSec(snap) - 1e-6
              ? /* HTML */ `
                  <p class="g margin-6">
                    <strong>
                      ${tr('Haute sécurité visée : {n} pour {max} demandés (estimation).', { n: nf(z.sec), max: highSec(snap) })}
                    </strong>
                  </p>
                `
              : /* HTML */ `
                  <p class="bad margin-6">
                    <strong>
                      ${tr('Haute sécurité non atteinte sans militaire : {n} sur {max}. Autorise le militaire pour y arriver.', { n: nf(z.sec), max: highSec(snap) })}
                    </strong>
                  </p>
                `
            : ''
        }${
          S.solo
            ? (n =>
                n
                  ? /* HTML */ `
                      <p class="bad margin-6">
                        <strong>
                          ${trn(n, '{n} port de trop : il en reste plusieurs sur une même planète, souvent parce qu’ils sont déjà construits.', '{n} ports de trop : il en reste plusieurs sur une même planète, souvent parce qu’ils sont déjà construits.')}
                        </strong>
                      </p>
                    `
                  : `<p class="g margin-6"><strong>${tr('Un seul port par planète : respecté.')}</strong></p>`)(
                crowd(r, true),
              )
            : ''
        }${popNote(snap, r)}${
          S.eco[0]
            ? /* HTML */ `
                <p class="${miss ? 'bad' : 'g'} margin-6">
                  <strong>
                    ${
                      miss
                        ? [
                            tr('Économie demandée non atteinte.'),
                            base.some(x => BY[x.t].port)
                              ? tr(
                                  'Les stations déjà construites l’empêchent, ou il manque des emplacements.',
                                )
                              : tr('Il manque des emplacements adaptés.'),
                            S.high ? tr('La haute sécurité obligatoire réduit aussi le choix.') : '',
                          ].join(' ')
                        : tr('Économie demandée atteinte (estimation).')
                    }
                  </strong>
                </p>
              `
            : ''
        }
        <p class="margin-8">
          ${
            Object.entries(c)
              .sort((a, b) => BY[b[0]].tier - BY[a[0]].tier)
              .map(([t, n]) => `${n} × ${BY[t].name}`)
              .join(', ') || tr('Rien à ajouter')
          }.
        </p>
        <div class="scroll">
          <table class="narrow-table">
            <tr>
              <th>${tr('Total du système')}</th>
              <th>${tr('Plan actuel')}</th>
              <th>${tr('Proposition')}</th>
              <th>${tr('Utile jusqu’à')}</th>
            </tr>
            ${
              S.prio.includes('bonus')
                ? /* HTML */ `
                    <tr>
                      <td>${tr('Statistiques utiles')}${rank('bonus')}</td>
                      <td>${nf(inQ(o))}</td>
                      <td><strong>${nf(inQ(z))}</strong></td>
                      <td></td>
                    </tr>
                  `
                : ''
            }${STATS.map(
              ([k, l]) => /* HTML */ `
                <tr>
                  <td>${l}${rank(k)}</td>
                  <td>${nf(o[k])}</td>
                  <td><strong>${nf(z[k])}</strong></td>
                  <td class="mut">
                    ${CAPS[k] ? CAPS[k](snap) + (z[k] > CAPS[k](snap) + 0.5 ? ' ' + tr('(dépassé de {n})', { n: nf(z[k] - CAPS[k](snap), 0) }) : '') : tr('sans limite')}
                  </td>
                </tr>
              `,
            ).join('')}
            <tr>
              <td>${tr('Points restants')}</td>
              <td>${(e => `${e.t2} T2, ${e.t3} T3`)(simulate(S.items).end)}</td>
              <td><strong>${s.end.t2} T2, ${s.end.t3} T3</strong></td>
              <td></td>
            </tr>
          </table>
        </div>
        ${
          s.end.t2 >= portCost(2, s.end.ports + 1)
            ? `<p class="mut top-8">${tr('Il reste assez de points pour un port T2 de plus, mais il prendrait la place d’une structure plus utile à ce plan.')}</p>`
            : ''
        }
        <button class="go top-14" id="apply">${tr('Remplacer mon plan')}</button>
        <h3 class="top-16">${tr('Économies obtenues')}</h3>
        <p class="margin-6"><strong>${tr('Système (estimation) :')} ${sysTxt(systemEco(r, E))}</strong></p>
        ${r
          .map((x, i) =>
            BY[x.t].port
              ? /* HTML */ `
                  <p>
                    <strong>${BY[x.t].name}, ${esc(bname(x.b))}</strong>
                    ${ecoBar(E[i].eco)}
                    <span class="eco">
                      ${ecoTxt(E[i].eco, 5)}${dualTxt(E[i].eco)}
                      <br />
                      ${svTxt(r, i, E)}
                    </span>
                  </p>
                `
              : '',
          )
          .join('')}
      `;
      $('apply').onclick = () => {
        const r = result;
        result = null;
        edit(() => (S.items = r));
        $('res').innerHTML = '';
        $('prog').textContent = '';
        show('system');
      };
    }
  } catch (e) {
    $('prog').textContent = tr('Calcul impossible : {error}', { error: e.message });
  }
  b.disabled = false;
};
$('bodies').onchange = e => {
  const i = +e.target.closest('.bo').dataset.i,
    k = e.target.dataset.k,
    f = e.target.dataset.f,
    b = S.bodies[i];
  if (f) edit(() => (b[f] = e.target.checked));
  if (k)
    edit(
      () =>
        (b[k] =
          k === 'n'
            ? e.target.value || tr('Corps')
            : k === 'k'
              ? e.target.value
              : Math.max(0, parseInt(e.target.value, 10) || 0)),
    );
};
$('bodies').onclick = e => {
  if (e.target.dataset.del == null) return;
  const i = +e.target.closest('.bo').dataset.i;
  edit(() => {
    S.bodies.splice(i, 1);
    S.items.forEach(x => {
      if (x.b > i) x.b--;
    });
    S.bodies.forEach(b => {
      if (b.star === i) delete b.star;
      else if (b.star > i) b.star--;
    });
  });
};
$('bAdd').onclick = () => edit(() => S.bodies.push({ n: String(S.bodies.length), k: 'rb', o: 1, g: 0 }));
