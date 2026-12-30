// 8. MES SYSTÈMES : liste, noms personnalisés, export, import, suppression.
// Page « Mes systèmes »
let RN = null,
  SUP = null,
  ATT = [];
function drawList() {
  const l = Object.values(LIB).sort((a, b) => titre(a).localeCompare(titre(b), 'fr'));
  $('lst').innerHTML = l
    .map(s => {
      const done = s.items.filter(x => x.st !== 'plan').length,
        plan = s.items.length - done,
        z = totals(s.items, true),
        q = systemEco(s.items, economies(s, s.items)),
        n = esc(s.name),
        ici = s.name === S.name;
      return /* HTML */ `
        <div class="sy${ici ? ' ici' : ''}" data-n="${n}">
          ${
            RN === s.name
              ? /* HTML */ `
                  <form data-f="nom">
                    <input id="rnV" value="${esc(titre(s))}" maxlength="80" aria-label="Nouveau nom" />
                    <button class="go">Valider</button>
                    <button type="button" data-a="non">Annuler</button>
                  </form>
                `
              : /* HTML */ `
                  <div>
                    <strong>${esc(titre(s))}</strong>
                    ${s.label ? `<small class="mut">Nom en jeu : ${n}</small>` : ''}
                    <small class="mut">
                      ${ici ? 'Ouvert en ce moment. ' : ''}${done} construite${done > 1 ? 's' : ''}, ${plan}
                      prévue${plan > 1 ? 's' : ''}, score final
                      ${nf(z.score, 0)}${s.at ? ', modifié le ' + new Date(s.at).toLocaleDateString('fr-FR') : ''}
                    </small>
                    <small>${q ? sysTxt(q) : ''}</small>
                  </div>
                `
          }
          <div class="row">
            ${
              SUP === s.name
                ? /* HTML */ `
                    <span>Supprimer pour de bon ?</span>
                    <button data-a="oui" class="go">Supprimer</button>
                    <button data-a="non">Garder</button>
                  `
                : `${ici ? '' : '<button data-a="ouvrir" class="go">Ouvrir</button>'}<button data-a="nom">Renommer</button><button data-a="exp">Exporter</button><button data-a="sup">Supprimer</button>`
            }
          </div>
        </div>
      `;
    })
    .join('');
}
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
        ? 'mes-systemes-' + jour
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
    dit(l.length > 1 ? `${l.length} systèmes exportés dans ${nom}.` : `${titre(l[0])} exporté dans ${nom}.`);
  } catch (e) {
    dit('Export non terminé : ' + (e.message || 'annulé') + '.');
  }
};
// Reçoit un export : ajoute les nouveaux, demande quoi faire de ceux qui existent déjà
function recevoir(j) {
  const l = (Array.isArray(j.systems) ? j.systems : [j.plan])
      .filter(ok)
      .map(x => clean({ ...x, at: Date.now(), v: 0, envoye: 0 })),
    tot = Array.isArray(j.systems) ? j.systems.length : 1;
  if (!l.length) throw Error('Ce fichier ne contient aucun système valide.');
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
      neufs.length && `${neufs.length} système${neufs.length > 1 ? 's ajoutés' : ' ajouté'}`,
      pareil > 0 && `${pareil} déjà à jour`,
      tot > l.length &&
        `${tot - l.length} illisible${tot - l.length > 1 ? 's' : ''}, ignoré${tot - l.length > 1 ? 's' : ''}`,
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
              ${ATT.length > 1 ? ATT.length + ' systèmes existent' : 'Ce système existe'} déjà, avec un plan
              différent :
            </strong>
            ${ATT.map(s => esc(titre(s))).join(', ')}.
          </p>
          <div class="row">
            <button data-k="r" class="go">Remplacer par le fichier</button>
            <button data-k="2">Garder les deux</button>
            <button data-k="m">Garder les miens</button>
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
      if (S.name === s.name) {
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
      ? 'Tes versions ont été gardées.'
      : `${n} système${n > 1 ? 's' : ''} ${k === 'r' ? 'remplacé' : 'ajouté'}${n > 1 ? 's' : ''}.`,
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
      dit(`${f.name} : ${x instanceof SyntaxError ? 'fichier illisible' : x.message}`);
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
      const k = Object.keys(LIB)[0];
      S = clean(k ? LIB[k] : DEMO2());
      hist = [];
      drop();
    }
    save();
    draw();
    dit(`${t} supprimé.`);
  }
};
$('lst').onsubmit = e => {
  e.preventDefault();
  const n = RN,
    v = $('rnV').value;
  RN = null;
  nommer(n, v);
};
