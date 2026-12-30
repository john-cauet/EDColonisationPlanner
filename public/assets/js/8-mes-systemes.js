// 8. MES SYSTÈMES : liste, noms personnalisés, export, import, suppression.
// Page « Mes systèmes »
let RN = null,
  SUP = null,
  ATT = [];
function drawList() {
  const l = Object.values(LIB).sort((a, b) => titre(a).localeCompare(titre(b), LANGUE));
  $('lst').innerHTML = l
    .map(s => {
      const done = s.items.filter(x => x.st !== 'plan').length,
        plan = s.items.length - done,
        z = totals(s.items, true),
        q = systemEco(s.items, economies(s, s.items)),
        n = esc(s.name),
        ici = s.name === S?.name;
      return /* HTML */ `
        <div class="sy${ici ? ' ici' : ''}" data-n="${n}">
          ${
            RN === s.name
              ? /* HTML */ `
                  <form data-f="nom">
                    <input
                      id="rnV"
                      value="${esc(titre(s))}"
                      maxlength="80"
                      aria-label="${tr('Nouveau nom')}"
                    />
                    <button class="go">${tr('Valider')}</button>
                    <button type="button" data-a="non">${tr('Fermer')}</button>
                  </form>
                `
              : /* HTML */ `
                  <div>
                    <strong>${esc(titre(s))}</strong>
                    ${s.label ? `<small class="mut">${tr('Nom en jeu : {nom}', { nom: n })}</small>` : ''}
                    <small class="mut">
                      ${ici ? tr('Ouvert en ce moment.') : ''}
                      ${[
                        trn(done, '{n} construite', '{n} construites'),
                        trn(plan, '{n} prévue', '{n} prévues'),
                        tr('score final {n}', { n: nf(z.score, 0) }),
                        s.at &&
                          tr('modifié le {date}', {
                            date: new Date(s.at).toLocaleDateString(LANGUE, { dateStyle: 'medium' }),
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
              SUP === s.name
                ? /* HTML */ `
                    <span>${tr('Supprimer pour de bon ?')}</span>
                    <button data-a="oui" class="go">${tr('Supprimer')}</button>
                    <button data-a="non">${tr('Garder')}</button>
                  `
                : /* HTML */ `
                    ${ici ? '' : `<button data-a="ouvrir" class="go">${tr('Ouvrir')}</button>`}
                    <button data-a="nom">${tr('Renommer')}</button>
                    <button data-a="exp">${tr('Exporter')}</button>
                    <button data-a="sup">${tr('Supprimer')}</button>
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
  const l = parDate();
  $('mesSys').textContent = tr('Mes systèmes') + (l.length ? ` (${l.length})` : '');
  $('recents').innerHTML = l.length
    ? /* HTML */ `
        <h2>${tr('Reprendre un système')}</h2>
        <div class="recents">
          ${l
            .slice(0, 6)
            .map(
              s => /* HTML */ `
                <button data-n="${esc(s.name)}">
                  <strong>${esc(titre(s))}</strong>
                  <small>
                    ${tr('modifié le {date}', {
                      date: new Date(s.at).toLocaleDateString(LANGUE, { dateStyle: 'medium' }),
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
$('recents').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  ouvrir(b.dataset.n);
  show('vue');
};
$('mesSys').onclick = () => {
  if (parDate().length) show('liste');
  else $('ioMsg').textContent = tr('Tu n’as pas encore de système. Cherche son nom ci-dessus pour commencer.');
};
const dit = t => ($('lMsg').textContent = t);
const enregistrer = async (nom, txt) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
  a.download = nom;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
const exporter = async l => {
  save();
  const jour = new Date().toLocaleDateString('sv-SE'),
    nom =
      (l.length > 1
        ? tr('mes-systemes') + '-' + jour
        : titre(l[0])
            .normalize('NFD')
            .replace(/[^\w -]/g, '')
            .trim()
            .replace(/ +/g, '-') || 'systeme') + '.json';
  try {
    await enregistrer(
      nom,
      JSON.stringify(
        { app: 'colonisation', version: 2, systems: l.map(({ v, envoye, ...s }) => s) },
        null,
        1,
      ),
    );
    dit(
      l.length > 1
        ? tr('{n} systèmes exportés dans {fichier}.', { n: l.length, fichier: nom })
        : tr('{nom} exporté dans {fichier}.', { nom: titre(l[0]), fichier: nom }),
    );
  } catch (e) {
    dit(tr('Export non terminé : {erreur}.', { erreur: e.message }));
  }
};
// Reçoit un export : ajoute les nouveaux, demande quoi faire de ceux qui existent déjà
function recevoir(j) {
  const l = (Array.isArray(j.systems) ? j.systems : [j.plan])
      .filter(ok)
      .map(x => clean({ ...x, at: Date.now(), v: 0, envoye: 0 })),
    tot = Array.isArray(j.systems) ? j.systems.length : 1;
  if (!l.length) throw Error(tr('Ce fichier ne contient aucun système valide.'));
  const neufs = l.filter(s => !LIB[s.name]);
  neufs.forEach(s => (LIB[s.name] = s));
  const diff = l.filter(
      s =>
        !neufs.includes(s) &&
        JSON.stringify({ ...s, at: 0, v: 0, envoye: 0, items: s.items.map(x => ({ ...x, id: 0 })) }) !==
          JSON.stringify({
            ...clean(LIB[s.name]),
            at: 0,
            v: 0,
            envoye: 0,
            items: clean(LIB[s.name]).items.map(x => ({ ...x, id: 0 })),
          }),
    ),
    pareil = l.length - neufs.length - diff.length;
  ATT = [...ATT.filter(a => !l.some(s => s.name === a.name)), ...diff];
  save();
  draw();
  demander();
  dit(
    [
      neufs.length && trn(neufs.length, '{n} système ajouté', '{n} systèmes ajoutés'),
      pareil > 0 && tr('{n} déjà à jour', { n: pareil }),
      tot > l.length && trn(tot - l.length, '{n} illisible, ignoré', '{n} illisibles, ignorés'),
    ]
      .filter(Boolean)
      .join(', ')
      .replace(/$/, '.')
      .replace(/^\.$/, ''),
  );
}
function demander() {
  $('lAsk').innerHTML = ATT.length
    ? /* HTML */ `
        <div class="step">
          <p>
            <strong>
              ${trn(ATT.length, 'Ce système existe déjà, avec un plan différent :', '{n} systèmes existent déjà, avec un plan différent :')}
            </strong>
            ${ATT.map(s => esc(titre(s))).join(', ')}.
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
  const n = ATT.length;
  ATT.forEach(s => {
    if (k === 'r') {
      s.v = LIB[s.name].v;
      s.envoye = LIB[s.name].envoye;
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
  ATT = [];
  demander();
  save();
  draw();
  dit(
    k === 'm'
      ? tr('Tes versions ont été gardées.')
      : (k === 'r'
          ? trn(n, '{n} système remplacé', '{n} systèmes remplacés')
          : trn(n, '{n} système ajouté', '{n} systèmes ajoutés')) + '.',
  );
};
$('lNew').onclick = () => show('charger');
$('lAll').onclick = () => exporter(Object.values(LIB));
$('lImp').onclick = () => $('lFile').click();
$('lFile').onchange = async e => {
  for (const f of e.target.files)
    try {
      const t = await f.text(),
        j = JSON.parse(t);
      if (j.app === 'colonisation') recevoir(j);
      else {
        load(t);
        if (tab === 'liste') dit($('ioMsg').textContent);
      }
    } catch (x) {
      dit(`${f.name} : ${x instanceof SyntaxError ? tr('fichier illisible') : x.message}`);
    }
  e.target.value = '';
};
$('lst').onclick = e => {
  const a = e.target.dataset.a,
    n = e.target.closest('.sy')?.dataset.n;
  if (!a || !n) return;
  if (a === 'ouvrir') {
    ouvrir(n);
    show('vue');
  }
  if (a === 'exp') exporter([LIB[n]]);
  if (a === 'nom') {
    RN = n;
    SUP = null;
    drawList();
    $('rnV').select();
  }
  if (a === 'sup') {
    SUP = n;
    RN = null;
    drawList();
  }
  if (a === 'non') {
    RN = SUP = null;
    drawList();
  }
  if (a === 'oui') {
    const t = titre(LIB[n]);
    SUP = null;
    oublier(n);
    if (S.name === n) {
      S = parDate()[0] || null; // plus aucun système : retour à l'accueil
      hist = [];
      drop();
      if (!S) show('charger');
    }
    save();
    draw();
    dit(tr('{nom} supprimé.', { nom: t }));
  }
};
$('lst').onsubmit = e => {
  e.preventDefault();
  const n = RN,
    v = $('rnV').value;
  RN = null;
  nommer(n, v);
};
