// 4. AFFICHAGE : draw() redessine tout à partir de S. Onglets Plan, Stations et Planètes.
//
// Principe : on ne modifie jamais la page morceau par morceau.
// Une action change S, puis draw() redessine tout à partir de S.
function draw() {
  drawRecents();
  if (!S) return; // accueil : aucun système ouvert
  const s = simulate(S.items),
    u = usage(S.bodies, S.items);
  if (document.activeElement !== $('name')) $('name').value = titre(S);
  $('vrai').textContent = S.label ? tr('Nom en jeu : {nom}', { nom: S.name }) : '';
  $('undo').disabled = !hist.length;
  [
    ['n2', s.now.t2],
    ['n3', s.now.t3],
    ['e2', s.end.t2],
    ['e3', s.end.t3],
  ].forEach(([i, v]) => ($(i).textContent = nf(v)));
  const over = S.bodies.flatMap((b, i) =>
    [
      ['o', tr('{corps} : {n} structures en orbite pour {max} emplacements')],
      ['g', tr('{corps} : {n} structures au sol pour {max} emplacements')],
    ]
      .filter(([k]) => u[i][k] > b[k])
      .map(([k, l]) => l.replace('{corps}', bname(i)).replace('{n}', u[i][k]).replace('{max}', b[k])),
  );
  S.items.forEach(x => {
    if (!fits(BY[x.t], S.bodies[x.b]))
      over.push(
        tr('{corps} : {structure} impossible sur ce corps', { corps: bname(x.b), structure: BY[x.t].nom }),
      );
  });
  const er = s.rows.filter(r => r.err.length).length;
  $('v1').className = er || over.length ? 'bad' : 'g';
  TK = techReady(S.items, S.adj);
  $('v1').textContent =
    er || over.length
      ? [er && trn(er, '{n} étape bloquée', '{n} étapes bloquées'), ...over].filter(Boolean).join(' · ')
      : tr('Plan réalisable dans cet ordre');
  const n = s.end.ports + 1;
  $('v2').innerHTML = tr('Un port de plus coûterait {a} ou {b}', {
    a: `<strong class="g">${portCost(3, n)} T3</strong>`,
    b: `<strong class="y">${portCost(2, n)} T2</strong>`,
  });
  const E = economies(S, S.items);
  $('list').innerHTML = s.rows
    .map((r, i) => {
      const { it, t } = r,
        p = i === 0,
        c2 = t.tier === 2 ? -r.cost : t.give,
        c3 = t.tier === 3 ? -r.cost : t.tier === 2 ? t.give : 0,
        al = it.nm || t.nom;
      return /* HTML */ `
        <div class="it${t.port && !p ? ' port' : ''}" data-i="${i}" ${!p ? ' draggable="true"' : ''}>
          <span class="n">${i + 1}</span>
          <span class="s">
            ${
              /* HTML */ `
                <select data-a="st" aria-label="${tr('État de {nom}', { nom: esc(al) })}">
                  ${[
                    ['done', tr('Construit')],
                    ['wip', tr('En chantier')],
                    ['plan', tr('Prévu')],
                  ]
                    .map(([k, l]) => `<option value="${k}"${it.st === k ? ' selected' : ''}>${l}</option>`)
                    .join('')}
                </select>
              `
            }
          </span>
          <span class="nm">
            ${
              p
                ? /* HTML */ `
                    <select data-a="t" aria-label="${tr('Port principal')}">
                      ${optT(it.t, x => (okP(x) || x.id === it.t) && x.orb && (x.port || x.cls === 'outpost'))}
                    </select>
                    <small>${tr('Port principal')}${it.nm ? ', ' + esc(it.nm) : ''}</small>
                  `
                : `<strong>${t.nom}</strong><small>${esc(it.nm || (t.en === t.nom ? '' : t.en))}</small>`
            }${r.err.map(e => `<span class="er">${e}</span>`).join('')}
          </span>
          <span class="bd">
            <select data-a="b" aria-label="${tr('Corps de {nom}', { nom: esc(al) })}">
              ${S.bodies.map((b, j) => `<option value="${j}"${j === it.b ? ' selected' : ''}>${esc(bname(j))}</option>`).join('')}
            </select>
          </span>
          <span class="d">
            ${
              t.port && !p
                ? /* HTML */ `
                    <span class="${t.tier === 2 ? 'y' : 'g'}">
                      −
                      <input
                        type="number"
                        min="0"
                        data-a="cost"
                        id="c${i}"
                        value="${r.cost}"
                        aria-label="${tr('Coût du port {nom}', { nom: t.nom })}"
                      />
                      T${t.tier}
                    </span>
                    ${it.cost != null ? `<br><small>${tr('saisi à la main')}</small>` : ''}${t.tier === 2 ? '<br>' + cube(t.give, 'g') : ''}
                  `
                : [cube(c2, 'y'), cube(c3, 'g')].filter(Boolean).join('<br>')
            }
          </span>
          <span class="bal">
            <span class="${r.b2 < 0 && it.st === 'plan' ? 'bad' : 'y'}">${nf(r.b2)}</span>
            /
            <span class="${r.b3 < 0 && it.st === 'plan' ? 'bad' : 'g'}">${nf(r.b3)}</span>
          </span>
          <span class="ac">
            ${
              p
                ? ''
                : /* HTML */ `
                    <button
                      data-a="up"
                      aria-label="${tr('Monter {nom}', { nom: t.nom })}"
                      ${i < 2 || (S.items[i - 1].st === 'plan') !== (it.st === 'plan') ? ' disabled' : ''}
                    >
                      ↑
                    </button>
                    <button
                      data-a="dn"
                      aria-label="${tr('Descendre {nom}', { nom: t.nom })}"
                      ${i === S.items.length - 1 || (S.items[i + 1].st === 'plan') !== (it.st === 'plan') ? ' disabled' : ''}
                    >
                      ↓
                    </button>
                    <button data-a="rm" aria-label="${tr('Retirer {nom}', { nom: t.nom })}">×</button>
                  `
            }
          </span>
          <div class="ex">
            ${
              E[i] && topEco(E[i].eco).length
                ? `${isDock(t) ? ecoBar(E[i].eco) : ''}<span class="eco">${ecoTxt(E[i].eco, 3)}${isDock(t) ? dualTxt(E[i].eco) : ''}${
                    E[i].main
                      ? /* HTML */ `
                          <br />
                          ${trn(E[i].strong, '{n} lien fort', '{n} liens forts')},
                          ${trn(E[i].weak, '{n} lien faible', '{n} liens faibles')}
                        `
                      : ''
                  }</span>`
                : ''
            }${E[i] && isDock(t) ? `<span class="eco">${svTxt(S.items, i, E)}</span>` : ''}
          </div>
        </div>
      `;
    })
    .join('');
  const a = totals(S.items, S.adj, x => x.st === 'done'),
    z = totals(S.items, S.adj),
    O = S.bodies.reduce((q, b) => q + b.o, 0),
    G = S.bodies.reduce((q, b) => q + b.g, 0),
    uo = u.reduce((q, x) => q + x.o, 0),
    ug = u.reduce((q, x) => q + x.g, 0);
  $('stats').innerHTML =
    `<span class="h"></span><span class="h">${tr('Construit')}</span><span class="h">${tr('Fin')}</span>` +
    STATS.map(
      ([k, l]) => /* HTML */ `
        <span>
          ${l}${CAPS[k] ? `<small class="bloc">${tr('utile jusqu’à {n}', { n: CAPS[k](S) })}</small>` : ''}
        </span>
        <b class="${a[k] < 0 ? 'bad' : ''}">${nf(a[k])}</b>
        <b class="${z[k] < 0 ? 'bad' : ''}">${nf(z[k])}</b>
      `,
    ).join('') +
    /* HTML */ `
      <span>${tr('Orbital libre')}</span>
      <b></b>
      <b>${O - uo} / ${O}</b>
      <span>${tr('Au sol libre')}</span>
      <b></b>
      <b>${G - ug} / ${G}</b>
    `;
  if ($('aT').dataset.p !== String(S.noPirate)) {
    const v = $('aT').value;
    $('aT').innerHTML = optT(v, okP);
    $('aT').dataset.p = S.noPirate;
  }
  drawEco(E);
  drawSv(E);
  drawAdd();
  drawOpt();
  drawMap(E, u);
  $('rsv').value = S.reserve || 'pristine';
  drawSys();
  const rm = reserveMod(S),
    rem = [
      ['bh', tr('trou noir')],
      ['ns', tr('étoile à neutrons')],
      ['wd', tr('naine blanche')],
    ].filter(([k]) => hasKind(S, k));
  $('sysB').innerHTML =
    tr('Bonus dans tout le système :') +
    ' ' +
    ([
      rm
        ? `${ECO.extraction}, ${ECO.industrial}, ${ECO.refinery} <strong>${sg(rm * 100)}${PCT}</strong> (${tr('réserves')})`
        : '',
      ...rem.map(([, l]) => `${ECO.tourism} <strong>+40${PCT}</strong> (${l})`),
    ]
      .filter(Boolean)
      .join(', ') || tr('aucun')) +
    '.';
  const neutral = { reserve: 'common', bodies: [] },
    open = new Set([...document.querySelectorAll('#bodies details[open]')].map(d => d.dataset.d));
  if (!(
    document.activeElement.type === 'number' &&
    $('bodies').contains(document.activeElement) &&
    $('bodies').children.length === S.bodies.length &&
    drawn === S.name
  ))
    $('bodies').innerHTML = S.bodies
      .map((b, i) => {
        const bo = ['agriculture', 'extraction', 'hightech', 'tourism']
            .map(e => [e, linkBoosts(neutral, b, e)])
            .filter(x => x[1].length),
          used = u[i].o + u[i].g;
        return /* HTML */ `
          <div class="bo" data-i="${i}">
            <span>
              <strong>${esc(bname(i))}</strong>
              <small>${BODY[b.k]}${b.ls ? ', ' + nf(b.ls, 0) + ' ls' : ''}</small>
              <small>
                ${Object.keys(FEAT)
                  .filter(f => b[f])
                  .map(f => FEAT[f])
                  .join(', ')}
              </small>
            </span>
            <span>
              <input
                type="number"
                min="0"
                id="bo${i}"
                data-k="o"
                value="${b.o}"
                aria-label="${tr('Emplacements orbitaux de {nom}', { nom: esc(bname(i)) })}"
              />
              <small>${tr('{n} pris', { n: u[i].o })}</small>
            </span>
            <span>
              ${
                b.k === 'ac'
                  ? ''
                  : /* HTML */ `
                      <input
                        type="number"
                        min="0"
                        id="bg${i}"
                        data-k="g"
                        value="${b.g}"
                        aria-label="${tr('Emplacements au sol de {nom}', { nom: esc(bname(i)) })}"
                      />
                      <small>${tr('{n} pris', { n: u[i].g })}</small>
                    `
              }
            </span>
            <span class="e1" data-titre="${tr('Port colonie ici')}">
              <span class="eco">
                ${b.k === 'ac' ? tr('Base d’astéroïde seulement') : ecoTxt(portHere(b), 6) || tr('Inconnue')}
              </span>
            </span>
            <ul class="e2" data-titre="${tr('Bonus des liens forts')}">
              ${
                bo
                  .map(([e, l]) => {
                    const v = l.reduce((a, x) => a + x[1], 0);
                    return /* HTML */ `
                      <li>
                        ${ECO[e]}
                        <strong class="${v < 0 ? 'bad' : v > 0 ? 'g' : ''}">${sg(v * 100)}${PCT}</strong>
                        <small class="en-ligne">${l.map(x => x[0]).join(', ')}</small>
                      </li>
                    `;
                  })
                  .join('') || `<li class="mut">${tr('Aucun')}</li>`
              }
            </ul>
            <details data-d="${i}" ${open.has(String(i)) ? ' open' : ''}>
              <summary>${tr('Modifier ce corps')}</summary>
              <div class="ch">
                <label><input data-k="n" id="bn${i}" value="${esc(b.n)}" aria-label="${tr('Nom')}" /></label>
                <label>
                  <select data-k="k" id="bk${i}" aria-label="${tr('Type')}">
                    ${Object.entries(BODY)
                      .map(([k, l]) => `<option value="${k}"${k === b.k ? ' selected' : ''}>${l}</option>`)
                      .join('')}
                  </select>
                </label>
                ${Object.entries(FEAT)
                  .filter(([f]) =>
                    f === 'belt' ? isStar(b.k) : f === 'ring' || f === 'tl' ? !isStar(b.k) : true,
                  )
                  .map(
                    ([f, l]) => /* HTML */ `
                      <label>
                        <input type="checkbox" data-f="${f}" id="bf${i}${f}" ${b[f] ? ' checked' : ''} />
                        <span>${l}</span>
                      </label>
                    `,
                  )
                  .join('')}
                <button
                  data-del
                  ${used || S.bodies.length < 2 ? `disabled title="${tr('Retire d’abord ses structures')}"` : ''}
                >
                  ${tr('Supprimer')}
                </button>
              </div>
            </details>
          </div>
        `;
      })
      .join('');
  drawn = S.name;
}
let drawn = '';
const drawSys = () => {
  $('sys').innerHTML = Object.keys(LIB)
    .sort((a, b) => titre(LIB[a]).localeCompare(titre(LIB[b]), LANGUE))
    .map(n => `<option value="${esc(n)}"${n === S.name ? ' selected' : ''}>${esc(titre(LIB[n]))}</option>`)
    .join('');
  drawList();
};
let TK = false;
const svTxt = (items, i, E) => {
  const l = servicesOf(items, i, E, techReady(items, S.adj)).filter(x => !x.never),
    no = l.filter(x => !x.on);
  return no.length
    ? tr('Services : {n} sur {total}. Manque {liste}', {
        n: l.length - no.length,
        total: l.length,
        liste: no.map(x => x.l).join(', '),
      })
    : tr('Services : tous disponibles');
};
function drawEco(E) {
  const q = systemEco(S.items, E),
    el = $('sysE');
  el.hidden = !q;
  if (q)
    el.innerHTML = q.list
      .map(
        ([k], i) => /* HTML */ `
          <div
            style="background:${ECOL[k][0]};color:${ECOL[k][1]}${q.list.length < 2 ? ';grid-column:1/-1' : ''}"
          >
            <span>
              ${i ? tr('Économie secondaire') : tr('Économie du système en fin de plan (estimation)')}
            </span>
            <b>${ECO[k]}</b>
          </div>
        `,
      )
      .join('');
  const D = S.items.filter(x => x.st === 'done'),
    q0 = D.length ? systemEco(D, economies(S, D)) : null;
  $('ecoNow').innerHTML = /* HTML */ `
    <p>
      ${tr('Aujourd’hui :')}
      <strong>${sysTxt(q0)}</strong>
    </p>
    <p>
      ${tr('Fin du plan :')}
      <strong>${sysTxt(q)}</strong>
    </p>
  `;
  const w = i => {
      const t = BY[S.items[i].t];
      return isDock(t) * 10 + t.port * 5 + t.tier;
    },
    l = S.items
      .map((x, i) => i)
      .filter(i => E[i] && topEco(E[i].eco).length)
      .sort((a, b) => w(b) - w(a));
  $('ecoL').innerHTML = l
    .map(i => {
      const x = S.items[i],
        t = BY[x.t],
        m = E[i].eco;
      return /* HTML */ `
        <div class="er2">
          <span>
            <strong>${esc(x.nm || t.nom)}</strong>
            <small>
              ${x.nm ? t.nom + ', ' : ''}${esc(bname(x.b))}${q && q.i === i ? '. ' + tr('Donne son économie au système') : ''}
            </small>
          </span>
          <span>
            ${ecoBar(m, isDock(t))}
            <span class="ek haut-6">${ecoTxt(m, 9)}</span>
            ${isDock(t) ? dualTxt(m) : ''}
          </span>
        </div>
      `;
    })
    .join('');
}
let OPS = [];
function drawSv(E) {
  const ports = S.items.map((x, i) => i).filter(i => isDock(BY[S.items[i].t])),
    sv = Object.fromEntries(ports.map(i => [i, servicesOf(S.items, i, E, TK)]));
  $('svT').innerHTML = /* HTML */ `
    <thead>
      <tr>
        <th>${tr('Port')}</th>
        ${SERVICES.map(s => `<th>${s.l}</th>`).join('')}
      </tr>
    </thead>
    <tbody>
      ${ports
        .map(
          i => /* HTML */ `
            <tr>
              <td>
                <strong>${esc(S.items[i].nm || BY[S.items[i].t].nom)}</strong>
                <small>${S.items[i].nm ? BY[S.items[i].t].nom + ', ' : ''}${esc(bname(S.items[i].b))}</small>
              </td>
              ${sv[i].map(x => (x.never ? `<td class="mut">${tr('jamais')}</td>` : x.on ? `<td class="oui">${tr('oui')}</td>` : `<td class="non">${tr('non')}</td>`)).join('')}
            </tr>
          `,
        )
        .join('')}
    </tbody>
  `;
  const u = usage(S.bodies, S.items),
    have = new Set(S.items.map(x => x.t));
  OPS = [];
  $('svO').innerHTML = SERVICES.map((s, si) => {
    const miss = ports.filter(i => !sv[i][si].on && !sv[i][si].never);
    if (!miss.length) return '';
    if (miss.every(i => sv[i][si].tech))
      return `<div><h3>${s.l}</h3><p>${tr('Il manque un niveau technologique de 35, ou un port T2 ou T3.')}</p></div>`;
    const opts = [],
      ids = m =>
        [...new Set(miss.flatMap(i => (sv[i][si].rule || { [m]: [] })[m]))].filter(id => okP(BY[id]));
    const gain = (id, b) => {
      const it = [...S.items, { id: 'x', t: id, b, st: 'plan' }],
        E2 = economies(S, it);
      return miss.filter(i => servicesOf(it, i, E2, true)[si].on).length;
    };
    const best = (id, bs) => {
      const t = BY[id],
        k = t.orb ? 'o' : 'g';
      let r = null;
      bs.filter(b => fits(t, S.bodies[b])).forEach(b => {
        const n = gain(id, b),
          fr = S.bodies[b][k] - u[b][k] > 0;
        if (n && (!r || fr > r.fr || (fr === r.fr && n > r.n))) r = { id, b, n, fr };
      });
      return r;
    };
    const all = S.bodies.map((_, i) => i),
      sys = ids('sys');
    sys.forEach(id => {
      const t = BY[id],
        k = t.orb ? 'o' : 'g',
        b = all.find(b => fits(t, S.bodies[b]) && S.bodies[b][k] - u[b][k] > 0),
        n = gain(id, b ?? 0);
      if (n) opts.push({ id, b: b ?? 0, n, fr: b != null, w: tr('dans tout le système') });
    });
    const mb = [...new Set(miss.map(i => S.items[i].b))];
    ids('link')
      .filter(id => !sys.includes(id))
      .forEach(id => {
        const r = best(id, mb);
        if (r) opts.push({ ...r, w: tr('par lien fort') + ', ' + esc(bname(r.b)) });
      });
    opts.sort((a, b) => b.fr - a.fr || b.n - a.n);
    return /* HTML */ `
      <div>
        <h3>${s.l}</h3>
        <p class="marge-6">
          ${trn(miss.length, 'Manque sur {n} port.', 'Manque sur {n} ports.')}
          ${tr('Une seule de ces structures suffit pour les ports indiqués.')}
        </p>
        ${
          opts
            .map(o => {
              const t = BY[o.id],
                q = OPS.push(o) - 1;
              return /* HTML */ `
                <div class="op">
                  <span>
                    <strong>${t.nom}</strong>
                    <small>
                      ${o.w},
                      ${trn(o.n, 'active {n} port', 'active {n} ports')}${t.need ? ', ' + tr('coûte {n} T2', { n: t.need }) : ''}${
                        t.pre && !PRE[t.pre].ids.some(x => have.has(x))
                          ? (c =>
                              ', ' +
                              (c
                                ? tr('ajoute aussi : {liste}', {
                                    liste: c
                                      .slice(0, -1)
                                      .map(x => minus(BY[x.t].nom))
                                      .join(', '),
                                  })
                                : tr('demande {quoi}', { quoi: PRE[t.pre].nom })))(o.fr && chain(o.id, o.b))
                          : ''
                      }${o.fr ? '' : '. ' + (t.orb ? tr('Plus aucun emplacement orbital libre.') : tr('Plus aucun emplacement au sol libre.'))}
                    </small>
                  </span>
                  <button data-op="${q}" ${o.fr ? '' : ' disabled'}>${tr('Ajouter')}</button>
                </div>
              `;
            })
            .join('') ||
          `<p class="mut">${tr('Aucune structure ne peut l’activer sur ces ports avec tes réglages.')}</p>`
        }${opts.length && !opts.some(o => o.fr) ? `<p class="mut haut-8">${tr('Retire une structure prévue pour faire de la place.')}</p>` : ''}
      </div>
    `;
  }).join('');
}
