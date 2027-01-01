// 7. IMPORT : lit un système venu de Spansh, de Raven Colonial ou d'un export.
const dump = id => 'https://spansh.co.uk/api/dump/' + id;
let direct = true;
const open = (s, msg) => {
  if (S) save();
  const existing = LIB[s.name] || {};
  S = clean({ noPirate: S && S.noPirate, ...s, at: Date.now(), v: existing.v, sentAt: existing.sentAt });
  hist = [];
  result = null;
  $('res').innerHTML = '';
  save();
  draw();
  $('notice').textContent = msg();
  $('ioMsg').textContent = $('hits').innerHTML = $('dq').value = '';
};
function hits(l) {
  $('hits').innerHTML = l.length
    ? /* HTML */ `
        <h3>${tr('Quel système ?')}</h3>
        ${l
          .slice(0, 12)
          .map(
            x => /* HTML */ `
              <p class="margin-8">
                ${direct ? `<button data-id="${x.id64}">${esc(x.name)}</button>` : `<a class="btn" target="_blank" rel="noopener" href="${dump(x.id64)}">${esc(x.name)}</a>`}
              </p>
            `,
          )
          .join(
            '',
          )}${direct ? '' : `<p>${tr('Ouvre le bon système, copie toute la page, puis colle-la ci-dessous.')}</p>`}
      `
    : `<p>${tr('Aucun système trouvé avec ce nom.')}</p>`;
}
// Reprend le plan existant sur les nouvelles données, si tous ses corps existent encore
function keepPlan(old, neu) {
  const at = old.bodies.map(b => neu.bodies.findIndex(x => x.n === b.n));
  if (old.items.some(x => at[x.b] < 0)) return false;
  old.bodies.forEach((b, i) => {
    if (at[i] >= 0) {
      neu.bodies[at[i]].o = b.o;
      neu.bodies[at[i]].g = b.g;
    }
  });
  neu.items = old.items.map(x => ({ ...x, b: at[x.b] }));
  neu.prio = old.prio;
  neu.eco = old.eco;
  neu.label = old.label;
  neu.high = old.high;
  neu.nomil = old.nomil;
  neu.solo = old.solo;
  neu.quota = old.quota;
  neu.noPirate = old.noPirate;
  return true;
}
let F = [];
function showFound(l) {
  F = l;
  $('fMsg').textContent = '';
  show(l.length ? 'review' : 'system');
  $('found').innerHTML = l.length
    ? /* HTML */ `
        <h1>${esc(titleOf(S))}</h1>
        <h2 class="top-16">${tr('Structures connues de Spansh')}</h2>
        <p class="margin-8">
          ${tr('Spansh ne donne pas le type exact. Vérifie chaque ligne, et coche le port principal.')}
        </p>
        ${l
          .map(
            (s, i) => /* HTML */ `
              <div class="fd">
                <span>
                  <strong>${esc(s.nm)}</strong>
                  <span class="eco">${esc(bname(s.b))}, ${esc(s.info)}</span>
                </span>
                <select id="fs${i}" aria-label="${tr('Type de {name}', { name: esc(s.nm) })}">
                  <option value="">${tr('Ignorer')}</option>
                  ${optT(s.t, t => fits(t, S.bodies[s.b]))}
                </select>
                <label class="chk" id="fl${i}">
                  <input type="radio" name="prim" id="fp${i}" value="${i}" />
                  <span class="small">${tr('Principal')}</span>
                </label>
              </div>
            `,
          )
          .join('')}
        <div class="row top-12">
          <button class="go" id="fAdd">${tr('Ajouter comme construites')}</button>
          <button id="fSkip">${tr('Passer cette étape')}</button>
        </div>
      `
    : '';
  if (!l.length) return;
  // « Principal » n'apparaît que pour les ports en orbite ; s'il n'y en a qu'un, il est déjà coché
  const updatePrimary = () => {
    const ports = l
      .map((_, i) => i)
      .filter(i => {
        const t = BY[$('fs' + i).value];
        return t && t.orb && isDock(t);
      });
    l.forEach((_, i) => {
      $('fl' + i).style.visibility = ports.includes(i) ? '' : 'hidden';
      if (!ports.includes(i)) $('fp' + i).checked = false;
    });
    if (ports.length === 1) $('fp' + ports[0]).checked = true;
  };
  updatePrimary();
  l.forEach((_, i) => ($('fs' + i).onchange = updatePrimary));
  $('fSkip').onclick = () => show('system');
  $('fAdd').onclick = () => {
    const p = document.querySelector('[name=prim]:checked'),
      pi = p ? +p.value : -1,
      mk = i => ({ id: newId(), t: $('fs' + i).value, b: F[i].b, st: 'done', nm: F[i].nm }),
      all = F.map((_, i) => i).filter(i => $('fs' + i).value);
    if (pi < 0 || !all.includes(pi) || !(BY[$('fs' + pi).value].orb && isDock(BY[$('fs' + pi).value]))) {
      $('fMsg').textContent = tr(
        'Coche le port principal et donne-lui un type d’avant-poste ou de station en orbite.',
      );
      return;
    }
    edit(() => (S.items = [mk(pi), ...all.filter(i => i !== pi).map(mk)]));
    $('found').innerHTML = '';
    $('notice').textContent =
      trn(all.length, '{n} structure ajoutée.', '{n} structures ajoutées.') + ' ' + $('notice').textContent;
    show('system');
  };
}
function load(txt) {
  try {
    txt = txt.trim();
    const id = txt.match(/^(\d{5,})$|spansh\.co\.uk\/(?:system|api\/dump)\/(\d+)$/);
    if (id) {
      const n = id[1] || id[2];
      if (direct) getDump(n);
      else hits([{ id64: n, name: tr('Système {name}', { name: n }) }]);
      $('ioMsg').textContent = '';
      return;
    }
    const a = txt.indexOf('{'),
      z = txt.lastIndexOf('}');
    if (a < 0 || z < a) throw new SyntaxError();
    const j = JSON.parse(txt.slice(a, z + 1).replace(/"id64":\s*(\d{16,})/g, '"id64":"$1"'));
    if (Array.isArray(j.min_max)) {
      hits(j.min_max.filter(x => /^\d+$/.test(x.id64)));
      $('ioMsg').textContent = '';
    } else if (j.app === 'colonisation') {
      receiveExport(j);
      $('ioMsg').textContent = '';
      show('systems');
    } else if (Array.isArray(j.sites)) {
      const r = importRavenFull(j);
      if (LIB[r.state.name]) r.state.label = LIB[r.state.name].label;
      open(
        r.state,
        () =>
          tr('{name} : {body} corps et {n} structures importés.', {
            name: S.name,
            body: S.bodies.length,
            n: S.items.length,
          }) + (r.skipped.length ? ' ' + tr('Ignorées : {list}', { list: r.skipped.join(', ') }) : ''),
      );
      showFound([]);
    } else {
      const r = importSpansh(j),
        old =
          LIB[r.state.name] ||
          Object.values(LIB).find(x => x.id64 && String(x.id64) === String(r.state.id64)),
        had = old && keepPlan(old, r.state);
      if (had && old.name !== r.state.name) {
        r.state.label = old.label || old.name;
        if (S === old || S?.name === old.name) S = null;
        forget(old.name);
      }
      open(r.state, () =>
        [
          tr('{name} chargé : {n} corps.', { name: S.name, n: S.bodies.length }),
          had && tr('Ton plan et tes emplacements ont été gardés.'),
          !r.reserveKnown && tr('Réserves inconnues, considérées comme vierges.'),
          r.unk.length &&
            tr('Signaux biologiques et géologiques non relevés : {list}.', {
              list: r.unk.length > 8 ? tr('{n} corps', { n: r.unk.length }) : r.unk.join(', '),
            }),
          tr('Vérifie les emplacements orbitaux dans l’onglet Planètes.'),
        ]
          .filter(Boolean)
          .join(' '),
      );
      showFound(had ? [] : r.found);
    }
    $('paste').value = '';
  } catch (e) {
    $('ioMsg').textContent =
      e instanceof SyntaxError
        ? tr(
            'Texte incomplet ou illisible. Recopie toute la page, ou enregistre-la (Ctrl+S) et choisis le fichier.',
          )
        : e.message;
  }
}
$('paste').oninput = e => {
  if (e.target.value.trim().length > 4) load(e.target.value);
};
$('file').onchange = async e => {
  const f = e.target.files[0];
  if (f) load(await f.text());
  e.target.value = '';
};
