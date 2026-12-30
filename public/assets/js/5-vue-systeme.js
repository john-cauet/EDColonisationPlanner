// 5. VUE SYSTÈME : l'étoile, ses planètes, ses lunes et leurs structures.
// Vue par planète : la hiérarchie vient des noms (« 5 a » tourne autour de « 5 »)
const TINT = {
    st: '#f7b733',
    bh: '#26262b',
    ns: '#9fd8ff',
    wd: '#e9eef5',
    hmc: '#a5643c',
    mrb: '#c08a4a',
    rb: '#97897a',
    ri: '#a9b4b8',
    ib: '#bfe3ee',
    gg: '#d9a066',
    wg: '#5fa8d3',
    ww: '#2f7fc4',
    elw: '#3f9e63',
    aw: '#c9a13b',
    ac: '#7d7568',
    un: '#8b8f96',
  },
  SIZE = { st: 40, bh: 30, ns: 24, wd: 26, gg: 38, wg: 36, ac: 16 };
let SEL = null,
  vOnly = false;
const tree = () => {
  const L = S.bodies,
    at = new Map();
  L.forEach((b, i) => {
    if (!at.has(b.n)) at.set(b.n, i);
  });
  const first = L.findIndex(b => isStar(b.k)),
    stars = L.filter(b => isStar(b.k)).length,
    kids = L.map(() => []),
    top = [];
  L.forEach((b, i) => {
    let p = -1;
    if (b.k === 'ac' && L[b.star]) p = b.star;
    else if (!isStar(b.k)) {
      const w = b.n.split(' ').slice(0, -1).join(' ');
      p = w && at.has(w) ? at.get(w) : !w && stars === 1 ? first : -1;
    }
    if (p < 0 || p === i) top.push(i);
    else kids[p].push(i);
  });
  const out = [],
    walk = (i, d) => {
      out.push([i, d]);
      kids[i].forEach(j => walk(j, Math.min(d + 1, 3)));
    };
  top.forEach(i => walk(i, 0));
  return out;
};
function drawMap(E, u) {
  const LS = S.items.map((x, i) => i),
    fill = i => {
      const t = BY[S.items[i].t],
        m = E[i] && topEco(E[i].eco)[0];
      return isDock(t) && m ? m[0] : ECOL[t.ek] ? t.ek : '';
    };
  const tile = (i, over) => {
    const x = S.items[i],
      t = BY[x.t],
      e = fill(i),
      on = SEL && SEL.id === x.id;
    return /* HTML */ `
      <button
        class="t1 ${x.st === 'plan' ? 'plan' : 'done'}${t.port ? ' port' : ''}${on ? ' on' : ''}${over ? ' trop' : ''}"
        style="--c:${e ? ECOL[e][0] : 'var(--line)'}"
        data-id="${x.id}"
        aria-pressed="${!!on}"
      >
        <b>${t.nom}</b>
        <small class="mut">
          ${x.nm ? esc(x.nm) + ', ' : ''}${i ? tr('n° {n}', { n: i + 1 }) : tr('port principal')}${x.st === 'wip' ? ', ' + tr('en chantier') : x.st === 'done' ? ', ' + tr('construit') : ''}
        </small>
      </button>
    `;
  };
  const box = (b, i, k, l) => {
    const has = LS.filter(j => S.items[j].b === i && BY[S.items[j].t].orb === (k === 'o')),
      n = Math.max(0, b[k] - has.length);
    return has.length + n
      ? /* HTML */ `
          <div class="zone">
            <small class="mut">
              ${l}
              <br />
              ${has.length} / ${b[k]}
            </small>
            <div class="tl">
              ${has.map((j, q) => tile(j, q >= b[k])).join('')}${Array.from(
                { length: n },
                (_, q) => /* HTML */ `
                  <button
                    class="t1 vide${SEL && SEL.b === i && SEL.k === k && !q ? ' on' : ''}"
                    data-b="${i}"
                    data-k="${k}"
                    aria-label="${tr(k === 'o' ? 'Ajouter en orbite : {nom}' : 'Ajouter au sol : {nom}', { nom: esc(bname(i)) })}"
                  >
                    +
                  </button>
                `,
              ).join('')}
            </div>
          </div>
        `
      : '';
  };
  const ed = i => {
    if (!SEL) return '';
    if (SEL.id) {
      const j = S.items.findIndex(x => x.id === SEL.id);
      if (j < 0 || S.items[j].b !== i) return '';
      const x = S.items[j],
        t = BY[x.t];
      return /* HTML */ `
        <div class="edit">
          <div>
            <strong>${t.nom}</strong>
            <span class="mut">${t.en === t.nom ? '' : t.en}</span>
            <p class="petit">
              ${STATS.filter(([k]) => t[k])
                .map(([k, l]) => l + ' ' + sg(t[k]))
                .join(', ')}
            </p>
            ${E[j] && topEco(E[j].eco).length ? `${ecoBar(E[j].eco)}<span class="eco">${ecoTxt(E[j].eco, 5)}${isDock(t) ? dualTxt(E[j].eco) : ''}</span>` : ''}${E[j] && isDock(t) ? `<span class="eco">${svTxt(S.items, j, E)}</span>` : ''}
          </div>
          <div class="row">
            <label>
              ${tr('État')}
              <select id="mSt">
                ${[
                  ['done', tr('Construit')],
                  ['wip', tr('En chantier')],
                  ['plan', tr('Prévu')],
                ]
                  .map(([k, l]) => `<option value="${k}"${x.st === k ? ' selected' : ''}>${l}</option>`)
                  .join('')}
              </select>
            </label>
            ${j ? `<button id="mRm">${tr('Retirer')}</button>` : ''}
            <button id="mX">${tr('Fermer')}</button>
          </div>
        </div>
      `;
    }
    if (SEL.b !== i) return '';
    const b = S.bodies[i],
      o = optT('', t => okP(t) && t.orb === (SEL.k === 'o') && fits(t, b));
    return o
      ? /* HTML */ `
          <div class="edit">
            ${b.k === 'ac' ? `<p class="petit">${tr('Une ceinture accepte tout ce qui va en orbite, sauf les installations.')}</p>` : ''}
            <div class="row">
              <label class="large-240">
                ${SEL.k === 'o' ? tr('Ajouter en orbite') : tr('Ajouter au sol')}
                <select id="mT">
                  ${o}
                </select>
              </label>
              <button class="go" id="mAdd">${tr('Ajouter')}</button>
              <button id="mX">${tr('Fermer')}</button>
            </div>
          </div>
        `
      : '';
  };
  const L = tree().filter(([i]) => !vOnly || u[i].o + u[i].g);
  $('map').innerHTML =
    L.map(([i, d]) => {
      const b = S.bodies[i],
        z = SIZE[b.k] || (d > 1 ? 22 : 30),
        w = [box(b, i, 'o', tr('Orbite')), box(b, i, 'g', tr('Au sol'))].join('');
      return /* HTML */ `
        <div class="bd1" style="--d:${d}">
          <div class="who">
            <span
              class="disc${b.ring ? ' rg' : ''}"
              style="width:${z}px;height:${z}px;background:${TINT[b.k] || TINT.un}"
            ></span>
            <span>
              <strong>${esc(bname(i))}</strong>
              <small>${BODY[b.k]}${b.ls ? ', ' + nf(b.ls, 0) + ' ls' : ''}</small>
            </span>
          </div>
          <div>${w || `<small class="mut">${tr('Aucun emplacement')}</small>`}</div>
          ${ed(i)}
        </div>
      `;
    }).join('') || `<p>${tr('Aucune structure pour le moment.')}</p>`;
  const used = [...new Set(LS.map(fill).filter(Boolean))];
  $('vLeg').innerHTML =
    used.map(k => `<span><i class="sw" style="background:${ECOL[k][0]}"></i>${ECO[k]}</span>`).join('') +
    `<span class="mut">${tr('Bord pointillé : prévu. Touche une structure pour la voir, ou un « + » pour construire.')}</span>`;
}
$('vOnly').onchange = e => {
  vOnly = e.target.checked;
  draw();
};
$('map').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const key = b.dataset.id
    ? `[data-id="${b.dataset.id}"]`
    : b.dataset.b
      ? `[data-b="${b.dataset.b}"][data-k=${b.dataset.k}]`
      : '';
  if (b.dataset.id) SEL = SEL && SEL.id === b.dataset.id ? null : { id: b.dataset.id };
  else if (b.dataset.b)
    SEL = SEL && SEL.b === +b.dataset.b && SEL.k === b.dataset.k ? null : { b: +b.dataset.b, k: b.dataset.k };
  else if (b.id === 'mX') SEL = null;
  else if (b.id === 'mRm') {
    const id = SEL.id;
    SEL = null;
    return edit(() => (S.items = S.items.filter(x => x.id !== id)));
  } else if (b.id === 'mAdd') {
    const t = $('mT').value,
      c = SEL.b;
    SEL = null;
    return add(t, c);
  }
  draw();
  if (key) $('map').querySelector(key)?.focus({ preventScroll: true });
};
$('map').onchange = e => {
  if (e.target.id === 'mSt') {
    const v = e.target.value,
      id = SEL.id;
    edit(() => (S.items.find(x => x.id === id).st = v));
  }
};
