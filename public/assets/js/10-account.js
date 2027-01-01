// 10. COMPTE : garde les systèmes du navigateur et ceux du compte à l'identique.
//
// Le navigateur garde toujours une copie : l'outil marche même sans réseau.
// Pour chaque système :
//   at     = date de la dernière modification
//   sentAt = valeur de « at » au dernier envoi réussi. at !== sentAt : il y a quelque chose à envoyer.
//   v      = numéro de version donné par le serveur. 0 : jamais envoyé.
// Le serveur refuse un envoi fait à partir d'une vieille version (code 409) : rien n'est écrasé en silence.

const KEY_DELETED = KEY + ':suppr';
let deleted = []; // noms supprimés ici, à supprimer aussi sur le serveur
let timer = null,
  sending = false,
  sessionEnded = false;

const needsSending = s => s.at > 0 && s.at !== s.sentAt;
const showStatus = t => {
  const e = $('sync');
  if (e) e.textContent = t;
};
const readLocal = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const writeLocal = (key, v) => {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {}
};

// Appel à notre API. Renvoie {code, body}.
async function callApi(path, data) {
  const r = await fetch(
    BASE_URL + 'api/' + path,
    data === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': PAGE.token },
          body: JSON.stringify(data),
        },
  );
  let body = {};
  try {
    body = await r.json();
  } catch {}
  if (r.status === 401) sessionEnded = true;
  return { code: r.status, body };
}

// Retire un système ici, et le note pour le serveur s'il y était
function forget(name) {
  if (ACCOUNT && LIB[name]?.v) {
    deleted.push(name);
    writeLocal(KEY_DELETED, deleted);
  }
  delete LIB[name];
}

// Appelée par save() à chaque changement : on attend une seconde de calme avant d'envoyer
function syncLater() {
  if (!ACCOUNT || sessionEnded) return;
  if (!deleted.length && !Object.values(LIB).some(needsSending)) return;
  showStatus(tr('Enregistrement…'));
  clearTimeout(timer);
  timer = setTimeout(sync, 1000);
}

async function sync() {
  if (!ACCOUNT || sessionEnded) return;
  if (sending) {
    syncLater();
    return;
  }
  sending = true;
  let error = '';
  try {
    for (const name of [...deleted]) {
      const { code } = await callApi('systems/delete', { name });
      if (code !== 200) throw Error(tr('suppression refusée'));
      deleted = deleted.filter(n => n !== name);
      writeLocal(KEY_DELETED, deleted);
    }
    for (const name of Object.keys(LIB).filter(n => needsSending(LIB[n]))) {
      const at = LIB[name].at,
        { v, sentAt, ...plan } = LIB[name];
      const { code, body } = await callApi('systems', { name, version: v, plan });
      const s = name === S?.name ? S : LIB[name];
      if (code === 200) {
        s.v = body.version;
        s.sentAt = at;
        LIB[name] = s;
      } else if (code === 409) handleConflict(name, body);
      else {
        error = body.error || tr('réponse {n}', { n: code });
        if (sessionEnded) break;
      }
    }
  } catch {
    error = tr('pas de connexion');
  }
  sending = false;
  writeLocal(KEY, { cur: S?.name, lib: LIB });
  if (sessionEnded) showStatus(tr('Session terminée : reconnecte-toi. Tes changements sont gardés ici.'));
  else if (error) {
    showStatus(tr('Pas encore envoyé ({error}). Gardé dans ce navigateur.', { error }));
    clearTimeout(timer);
    timer = setTimeout(sync, 30000);
  } else if (Object.values(LIB).some(needsSending)) syncLater();
  else showStatus(tr('Enregistré dans ton compte'));
}

// Le même système a été modifié ailleurs : on garde les deux versions
function handleConflict(name, server) {
  const mine = name === S?.name ? S : LIB[name];
  let i = 1,
    otherName;
  do otherName = `${name} (${tr('copie')}${i > 1 ? ' ' + i : ''})`;
  while (LIB[otherName] && ++i);
  const wasOpen = S?.name === name;
  Object.assign(mine, { name: otherName, label: `${mine.label || name} (${tr('copie')})`, v: 0, sentAt: 0 });
  LIB[otherName] = mine;
  LIB[name] = clean({ ...server.plan, v: server.version, sentAt: server.plan.at });
  if (wasOpen) S = mine;
  draw();
  notify(
    tr(
      '« {name} » a été modifié sur un autre appareil. Les deux versions sont gardées, la tienne s’appelle « {copy} ».',
      { name, copy: titleOf(mine) },
    ),
  );
}

// À l'ouverture de la page : récupère les systèmes du compte
async function fetchSystems() {
  showStatus(tr('Chargement de ton compte…'));
  let r;
  try {
    r = await callApi('systems');
  } catch {
    showStatus(tr('Pas de connexion. Tes systèmes sont gardés dans ce navigateur.'));
    return;
  }
  if (r.code !== 200) {
    showStatus(
      sessionEnded ? tr('Session terminée : reconnecte-toi.') : tr('Ton compte n’a pas pu être chargé.'),
    );
    return;
  }
  const remote = new Map(r.body.systems.map(s => [s.name, s]));
  for (const [name, d] of remote) {
    const current = LIB[name];
    if (deleted.includes(name) || !ok(d.plan)) continue;
    if (!current || (!needsSending(current) && current.v !== d.version))
      LIB[name] = clean({ ...d.plan, v: d.version, sentAt: d.plan.at });
  }
  for (const name of Object.keys(LIB)) {
    if (!LIB[name].v || remote.has(name)) continue;
    if (needsSending(LIB[name]))
      LIB[name].v = 0; // supprimé ailleurs mais modifié ici : on le renvoie
    else delete LIB[name];
  }
  // le système ouvert a pu être modifié ou supprimé sur un autre appareil
  if (S) S = LIB[S.name] || null;
  if (!S) show('home', false);
  hist = [];
  writeLocal(KEY, { cur: S?.name, lib: LIB });
  draw();
  await sync();
}

// Systèmes créés avant la connexion : on propose de les ajouter au compte
function offerLocal() {
  const l = Object.values(readLocal(KEY0, {}).lib || {}).filter(s => ok(s) && s.at > 0);
  $('lAccount').innerHTML = l.length
    ? /* HTML */ `
        <div class="step">
          <p>
            <strong>
              ${trn(l.length, 'Un système créé sans compte dans ce navigateur :', '{n} systèmes créés sans compte dans ce navigateur :')}
            </strong>
            ${l.map(s => esc(titleOf(s))).join(', ')}.
          </p>
          <div class="row">
            <button class="go" data-c="yes">${tr('Ajouter à mon compte')}</button>
            <button data-c="no">${tr('Pas maintenant')}</button>
          </div>
        </div>
      `
    : '';
  $('lAccount').onclick = e => {
    if (!e.target.dataset.c) return;
    $('lAccount').innerHTML = '';
    if (e.target.dataset.c === 'yes') {
      localStorage.removeItem(KEY0);
      receiveExport({ systems: l });
      if (PENDING.length) show('systems'); // certains existent déjà : la question est posée là-bas
    }
  };
}

async function startAccount() {
  $('lWhere').textContent = ACCOUNT
    ? tr('Tes systèmes sont enregistrés dans ton compte : tu les retrouves sur tous tes appareils.')
    : tr(
        'Tes systèmes sont enregistrés dans ce navigateur seulement. Avec un compte, tu les retrouves partout.',
      );
  if (!ACCOUNT) {
    // déconnecté : on efface la copie des comptes, sauf s'il reste des changements non envoyés
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(KEY0 + ':') || key.endsWith(':suppr')) continue;
      if (!Object.values(readLocal(key, {}).lib || {}).some(needsSending)) localStorage.removeItem(key);
    }
    return;
  }
  deleted = readLocal(KEY_DELETED, []);
  await fetchSystems();
  offerLocal();
}
window.addEventListener('online', syncLater);
