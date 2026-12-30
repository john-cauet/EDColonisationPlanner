// 10. COMPTE : garde les systèmes du navigateur et ceux du compte à l'identique.
//
// Le navigateur garde toujours une copie : l'outil marche même sans réseau.
// Pour chaque système :
//   at     = date de la dernière modification
//   envoye = valeur de « at » au dernier envoi réussi. at !== envoye : il y a quelque chose à envoyer.
//   v      = numéro de version donné par le serveur. 0 : jamais envoyé.
// Le serveur refuse un envoi fait à partir d'une vieille version (code 409) : rien n'est écrasé en silence.

const KEY_SUPPR = KEY + ':suppr';
let suppr = []; // noms supprimés ici, à supprimer aussi sur le serveur
let minuteur = null,
  envoiEnCours = false,
  sessionFinie = false;

const aEnvoyer = s => s.at > 0 && s.at !== s.envoye;
const statut = t => {
  const e = $('synchro');
  if (e) e.textContent = t;
};
const lireLocal = (cle, defaut) => {
  try {
    return JSON.parse(localStorage.getItem(cle)) ?? defaut;
  } catch {
    return defaut;
  }
};
const ecrireLocal = (cle, v) => {
  try {
    localStorage.setItem(cle, JSON.stringify(v));
  } catch {}
};

// Appel à notre API. Renvoie {code, corps}.
async function appel(chemin, donnees) {
  const r = await fetch(
    RACINE + 'api/' + chemin,
    donnees === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': PAGE.jeton },
          body: JSON.stringify(donnees),
        },
  );
  let corps = {};
  try {
    corps = await r.json();
  } catch {}
  if (r.status === 401) sessionFinie = true;
  return { code: r.status, corps };
}

// Retire un système ici, et le note pour le serveur s'il y était
function oublier(nom) {
  if (COMPTE && LIB[nom]?.v) {
    suppr.push(nom);
    ecrireLocal(KEY_SUPPR, suppr);
  }
  delete LIB[nom];
}

// Appelée par save() à chaque changement : on attend une seconde de calme avant d'envoyer
function synchroPlusTard() {
  if (!COMPTE || sessionFinie) return;
  if (!suppr.length && !Object.values(LIB).some(aEnvoyer)) return;
  statut(tr('Enregistrement…'));
  clearTimeout(minuteur);
  minuteur = setTimeout(synchroniser, 1000);
}

async function synchroniser() {
  if (!COMPTE || sessionFinie) return;
  if (envoiEnCours) {
    synchroPlusTard();
    return;
  }
  envoiEnCours = true;
  let erreur = '';
  try {
    for (const nom of [...suppr]) {
      const { code } = await appel('systemes/supprimer', { nom });
      if (code !== 200) throw Error(tr('suppression refusée'));
      suppr = suppr.filter(n => n !== nom);
      ecrireLocal(KEY_SUPPR, suppr);
    }
    for (const nom of Object.keys(LIB).filter(n => aEnvoyer(LIB[n]))) {
      const at = LIB[nom].at,
        { v, envoye, ...plan } = LIB[nom];
      const { code, corps } = await appel('systemes', { nom, version: v, plan });
      const s = nom === S.name ? S : LIB[nom];
      if (code === 200) {
        s.v = corps.version;
        s.envoye = at;
        LIB[nom] = s;
      } else if (code === 409) conflit(nom, corps);
      else {
        erreur = corps.error || tr('réponse {n}', { n: code });
        if (sessionFinie) break;
      }
    }
  } catch {
    erreur = tr('pas de connexion');
  }
  envoiEnCours = false;
  ecrireLocal(KEY, { cur: S.name, lib: LIB });
  if (sessionFinie) statut(tr('Session terminée : reconnecte-toi. Tes changements sont gardés ici.'));
  else if (erreur) {
    statut(tr('Pas encore envoyé ({erreur}). Gardé dans ce navigateur.', { erreur }));
    clearTimeout(minuteur);
    minuteur = setTimeout(synchroniser, 30000);
  } else if (Object.values(LIB).some(aEnvoyer)) synchroPlusTard();
  else statut(tr('Enregistré dans ton compte'));
}

// Le même système a été modifié ailleurs : on garde les deux versions
function conflit(nom, serveur) {
  const mien = nom === S.name ? S : LIB[nom];
  let i = 1,
    autre;
  do autre = `${nom} (${tr('copie')}${i > 1 ? ' ' + i : ''})`;
  while (LIB[autre] && ++i);
  const etaitOuvert = S.name === nom;
  Object.assign(mien, { name: autre, label: `${mien.label || nom} (${tr('copie')})`, v: 0, envoye: 0 });
  LIB[autre] = mien;
  LIB[nom] = clean({ ...serveur.plan, v: serveur.version, envoye: serveur.plan.at });
  if (etaitOuvert) S = mien;
  draw();
  dit(
    tr(
      '« {nom} » a été modifié sur un autre appareil. Les deux versions sont gardées, la tienne s’appelle « {copie} ».',
      { nom, copie: titre(mien) },
    ),
  );
}

// L'exemple de départ, jamais modifié (at = 0), laisse la place au système modifié en dernier
function remplacerExemple() {
  const recent = Object.values(LIB).sort((a, b) => b.at - a.at)[0];
  if (S.at === 0 && recent && recent.at > 0) {
    delete LIB[S.name];
    S = recent;
  }
}

// À l'ouverture de la page : récupère les systèmes du compte
async function recuperer() {
  statut(tr('Chargement de ton compte…'));
  let r;
  try {
    r = await appel('systemes');
  } catch {
    statut(tr('Pas de connexion. Tes systèmes sont gardés dans ce navigateur.'));
    return;
  }
  if (r.code !== 200) {
    statut(
      sessionFinie ? tr('Session terminée : reconnecte-toi.') : tr('Ton compte n’a pas pu être chargé.'),
    );
    return;
  }
  const distants = new Map(r.corps.systemes.map(s => [s.nom, s]));
  for (const [nom, d] of distants) {
    const ici = LIB[nom];
    if (suppr.includes(nom) || !ok(d.plan)) continue;
    if (!ici || (!aEnvoyer(ici) && ici.v !== d.version))
      LIB[nom] = clean({ ...d.plan, v: d.version, envoye: d.plan.at });
  }
  for (const nom of Object.keys(LIB)) {
    if (!LIB[nom].v || distants.has(nom)) continue;
    if (aEnvoyer(LIB[nom]))
      LIB[nom].v = 0; // supprimé ailleurs mais modifié ici : on le renvoie
    else delete LIB[nom];
  }
  // le système ouvert a pu être supprimé sur un autre appareil : on ouvre l'exemple, ou le plus récent
  S = LIB[S.name] || clean(DEMO2());
  remplacerExemple();
  LIB[S.name] = S;
  hist = [];
  ecrireLocal(KEY, { cur: S.name, lib: LIB });
  draw();
  await synchroniser();
}

// Systèmes créés avant la connexion : on propose de les ajouter au compte
function proposerLocaux() {
  const l = Object.values(lireLocal(KEY0, {}).lib || {}).filter(s => ok(s) && s.at > 0);
  $('lCompte').innerHTML = l.length
    ? /* HTML */ `
        <div class="step">
          <p>
            <strong>
              ${trn(l.length, 'Un système créé sans compte dans ce navigateur :', '{n} systèmes créés sans compte dans ce navigateur :')}
            </strong>
            ${l.map(s => esc(titre(s))).join(', ')}.
          </p>
          <div class="row">
            <button class="go" data-c="oui">${tr('Ajouter à mon compte')}</button>
            <button data-c="non">${tr('Pas maintenant')}</button>
          </div>
        </div>
      `
    : '';
  if (l.length) statut(tr('Des systèmes de ce navigateur peuvent être ajoutés, voir « Mes systèmes ».'));
  $('lCompte').onclick = e => {
    if (!e.target.dataset.c) return;
    $('lCompte').innerHTML = '';
    if (e.target.dataset.c === 'oui') {
      localStorage.removeItem(KEY0);
      recevoir({ systems: l });
      remplacerExemple();
      save();
      draw();
    }
  };
}

async function demarrerCompte() {
  $('lOu').textContent = COMPTE
    ? tr('Tes systèmes sont enregistrés dans ton compte : tu les retrouves sur tous tes appareils.')
    : tr(
        'Tes systèmes sont enregistrés dans ce navigateur seulement. Avec un compte, tu les retrouves partout.',
      );
  if (!COMPTE) {
    // déconnecté : on efface la copie des comptes, sauf s'il reste des changements non envoyés
    for (const cle of Object.keys(localStorage)) {
      if (!cle.startsWith(KEY0 + ':') || cle.endsWith(':suppr')) continue;
      if (!Object.values(lireLocal(cle, {}).lib || {}).some(aEnvoyer)) localStorage.removeItem(cle);
    }
    return;
  }
  suppr = lireLocal(KEY_SUPPR, []);
  await recuperer();
  proposerLocaux();
}
window.addEventListener('online', synchroPlusTard);
