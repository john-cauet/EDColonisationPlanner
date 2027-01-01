// 8. MES SYSTÈMES : liste, noms personnalisés, export, import, suppression.
// Page « Mes systèmes »
let RENAMING = null,
  DELETING = null,
  PENDING = [];
function drawList() {
  const l = Object.values(LIB).sort((a, b) => titleOf(a).localeCompare(titleOf(b), LANGUAGE));
  $('lst').innerHTML = l
    .map(s => {
      const done = s.items.filter(x => x.st !== 'plan').length,
        plan = s.items.length - done,
        z = totals(s.items, true),
        q = systemEco(s.items, economies(s, s.items)),
        n = esc(s.name),
        current = s.name === S?.name;
      return /* HTML */ `
        <div class="sy${current ? ' current' : ''}" data-n="${n}">
          ${
            RENAMING === s.name
              ? /* HTML */ `
                  <form data-f="name">
                    <input
                      id="rnV"
                      value="${esc(titleOf(s))}"
                      maxlength="80"
                      aria-label="${tr('Nouveau nom')}"
                    />
                    <button class="go">${tr('Valider')}</button>
                    <button type="button" data-a="no">${tr('Fermer')}</button>
                  </form>
                `
              : /* HTML */ `
                  <div>
                    <strong>${esc(titleOf(s))}</strong>
                    ${s.label ? `<small class="mut">${tr('Nom en jeu : {name}', { name: n })}</small>` : ''}
                    <small class="mut">
                      ${current ? tr('Ouvert en ce moment.') : ''}
                      ${[
                        trn(done, '{n} construite', '{n} construites'),
                        trn(plan, '{n} prévue', '{n} prévues'),
                        tr('score final {n}', { n: nf(z.score, 0) }),
                        s.at &&
                          tr('modifié le {date}', {
                            date: new Date(s.at).toLocaleDateString(LANGUAGE, { dateStyle: 'medium' }),
                          }),
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </small>
                    <small>${q ? sysTxt(q) : ''}</small>
                  </div>
                `
          }
          <div class="row">
            ${
              DELETING === s.name
                ? /* HTML */ `
                    <span>${tr('Supprimer pour de bon ?')}</span>
                    <button data-a="yes" class="go">${tr('Supprimer')}</button>
                    <button data-a="no">${tr('Garder')}</button>
                  `
                : /* HTML */ `
                    ${current ? '' : `<button data-a="open" class="go">${tr('Ouvrir')}</button>`}
                    <button data-a="name">${tr('Renommer')}</button>
                    <button data-a="exp">${tr('Exporter')}</button>
                    <button data-a="del">${tr('Supprimer')}</button>
                  `
            }
          </div>
        </div>
      `;
    })
    .join('');
}
// Accueil : reprendre un de ses systèmes
function drawRecents() {
  const l = byDate();
  $('mySystems').textContent = tr('Mes systèmes') + (l.length ? ` (${l.length})` : '');
  $('recent').innerHTML = l.length
    ? /* HTML */ `
        <h2>${tr('Reprendre un système')}</h2>
        <div class="recent">
          ${l
            .slice(0, 6)
            .map(
              s => /* HTML */ `
                <button data-n="${esc(s.name)}">
                  <strong>${esc(titleOf(s))}</strong>
                  <small>
                    ${tr('modifié le {date}', {
                      date: new Date(s.at).toLocaleDateString(LANGUAGE, { dateStyle: 'medium' }),
                    })}
                  </small>
                </button>
              `,
            )
            .join('')}
        </div>
      `
    : '';
}
$('recent').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  openSystem(b.dataset.n);
  show('system');
};
$('mySystems').onclick = () => {
  if (byDate().length) show('systems');
  else
    $('ioMsg').textContent = tr('Tu n’as pas encore de système. Cherche son nom ci-dessus pour commencer.');
};
const notify = t => ($('lMsg').textContent = t);
const saveFile = async (name, txt) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
const exportSystems = async l => {
  save();
  const day = new Date().toLocaleDateString('sv-SE'),
    name =
      (l.length > 1
        ? tr('mes-systemes') + '-' + day
        : titleOf(l[0])
            .normalize('NFD')
            .replace(/[^\w -]/g, '')
            .trim()
            .replace(/ +/g, '-') || 'system') + '.json';
  try {
    await saveFile(
      name,
      JSON.stringify(
        { app: 'colonisation', version: 2, systems: l.map(({ v, sentAt, ...s }) => s) },
        null,
        1,
      ),
    );
    notify(
      l.length > 1
        ? tr('{n} systèmes exportés dans {file}.', { n: l.length, file: name })
        : tr('{name} exporté dans {file}.', { name: titleOf(l[0]), file: name }),
    );
  } catch (e) {
    notify(tr('Export non terminé : {error}.', { error: e.message }));
  }
};
// Reçoit un export : ajoute les nouveaux, demande quoi faire de ceux qui existent déjà
function receiveExport(j) {
  const l = (Array.isArray(j.systems) ? j.systems : [j.plan])
      .filter(ok)
      .map(x => clean({ ...x, at: Date.now(), v: 0, sentAt: 0 })),
    tot = Array.isArray(j.systems) ? j.systems.length : 1;
  if (!l.length) throw Error(tr('Ce fichier ne contient aucun système valide.'));
  const newOnes = l.filter(s => !LIB[s.name]);
  newOnes.forEach(s => (LIB[s.name] = s));
  const diff = l.filter(
      s =>
        !newOnes.includes(s) &&
        JSON.stringify({ ...s, at: 0, v: 0, sentAt: 0, items: s.items.map(x => ({ ...x, id: 0 })) }) !==
          JSON.stringify({
            ...clean(LIB[s.name]),
            at: 0,
            v: 0,
            sentAt: 0,
            items: clean(LIB[s.name]).items.map(x => ({ ...x, id: 0 })),
          }),
    ),
    same = l.length - newOnes.length - diff.length;
  PENDING = [...PENDING.filter(a => !l.some(s => s.name === a.name)), ...diff];
  save();
  draw();
  askDuplicates();
  notify(
    [
      newOnes.length && trn(newOnes.length, '{n} système ajouté', '{n} systèmes ajoutés'),
      same > 0 && tr('{n} déjà à jour', { n: same }),
      tot > l.length && trn(tot - l.length, '{n} illisible, ignoré', '{n} illisibles, ignorés'),
    ]
      .filter(Boolean)
      .join(', ')
      .replace(/$/, '.')
      .replace(/^\.$/, ''),
  );
}
function askDuplicates() {
  $('lAsk').innerHTML = PENDING.length
    ? /* HTML */ `
        <div class="step">
          <p>
            <strong>
              ${trn(PENDING.length, 'Ce système existe déjà, avec un plan différent :', '{n} systèmes existent déjà, avec un plan différent :')}
            </strong>
            ${PENDING.map(s => esc(titleOf(s))).join(', ')}.
          </p>
          <div class="row">
            <button data-k="r" class="go">${tr('Remplacer par le fichier')}</button>
            <button data-k="2">${tr('Garder les deux')}</button>
            <button data-k="m">${tr('Garder les miens')}</button>
          </div>
        </div>
      `
    : '';
}
$('lAsk').onclick = e => {
  const k = e.target.dataset.k;
  if (!k) return;
  const n = PENDING.length;
  PENDING.forEach(s => {
    if (k === 'r') {
      s.v = LIB[s.name].v;
      s.sentAt = LIB[s.name].sentAt;
      LIB[s.name] = s;
      if (S?.name === s.name) {
        S = s;
        hist = [];
        drop();
      }
    }
    if (k === '2') {
      let i = 2,
        t;
      do t = `${s.name} (${i++})`;
      while (LIB[t]);
      if (s.label) s.label += ` (${i - 1})`;
      s.name = t;
      LIB[t] = s;
    }
  });
  PENDING = [];
  askDuplicates();
  save();
  draw();
  notify(
    k === 'm'
      ? tr('Tes versions ont été gardées.')
      : (k === 'r'
          ? trn(n, '{n} système remplacé', '{n} systèmes remplacés')
          : trn(n, '{n} système ajouté', '{n} systèmes ajoutés')) + '.',
  );
};
$('lNew').onclick = () => show('home');
$('lAll').onclick = () => exportSystems(Object.values(LIB));
$('lImp').onclick = () => $('lFile').click();
$('lFile').onchange = async e => {
  for (const f of e.target.files)
    try {
      const t = await f.text(),
        j = JSON.parse(t);
      if (j.app === 'colonisation') receiveExport(j);
      else {
        load(t);
        if (tab === 'systems') notify($('ioMsg').textContent);
      }
    } catch (x) {
      notify(`${f.name} : ${x instanceof SyntaxError ? tr('fichier illisible') : x.message}`);
    }
  e.target.value = '';
};
$('lst').onclick = e => {
  const a = e.target.dataset.a,
    n = e.target.closest('.sy')?.dataset.n;
  if (!a || !n) return;
  if (a === 'open') {
    openSystem(n);
    show('system');
  }
  if (a === 'exp') exportSystems([LIB[n]]);
  if (a === 'name') {
    RENAMING = n;
    DELETING = null;
    drawList();
    $('rnV').select();
  }
  if (a === 'del') {
    DELETING = n;
    RENAMING = null;
    drawList();
  }
  if (a === 'no') {
    RENAMING = DELETING = null;
    drawList();
  }
  if (a === 'yes') {
    const t = titleOf(LIB[n]);
    DELETING = null;
    forget(n);
    if (S.name === n) {
      S = byDate()[0] || null; // plus aucun système : retour à l'accueil
      hist = [];
      drop();
      if (!S) show('home');
    }
    save();
    draw();
    notify(tr('{name} supprimé.', { name: t }));
  }
};
$('lst').onsubmit = e => {
  e.preventDefault();
  const n = RENAMING,
    v = $('rnV').value;
  RENAMING = null;
  renameSystem(n, v);
};
