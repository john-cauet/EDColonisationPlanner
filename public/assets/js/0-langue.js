// 0. LANGUE : traduit les textes. Même principe que utils/langue.php côté serveur.
//
// Dans le code, les textes sont en français, dans tr('…'). Le texte français sert de clé :
//   tr('Fermer')                          → « Close » si la page est en anglais
//   tr('Corps {nom}', { nom: '2 a' })     → remplace les mots entre accolades
//   trn(3, '{n} port', '{n} ports')       → choisit le singulier ou le pluriel
// Les traductions viennent de lang/en.json, lang/de.json… : le serveur les met dans la page (voir ViewOutil.php).
const LANGUE = document.documentElement.lang;
const TEXTES = JSON.parse(document.getElementById('textes').textContent);

const tr = (texte, valeurs = {}) =>
  (TEXTES[texte] ?? texte).replace(/\{(\w+)\}/g, (tout, nom) => valeurs[nom] ?? tout);

// En français 0 est au singulier, dans les autres langues au pluriel
const trn = (n, un, plusieurs, valeurs = {}) =>
  tr((LANGUE === 'fr' ? n < 2 : n === 1) ? un : plusieurs, { n, ...valeurs });

// « 12 % » partout, sauf en anglais : « 12% »
const PCT = LANGUE === 'en' ? '%' : ' %';

// Met en minuscules au milieu d'une phrase, sauf en allemand où les noms gardent leur majuscule
const minus = texte => (LANGUE === 'de' ? texte : texte.toLowerCase());
