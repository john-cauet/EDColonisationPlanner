// 0. LANGUE : traduit les textes. Même principe que utils/language.php côté serveur.
//
// Dans le code, les textes sont en français, dans tr('…'). Le texte français sert de clé :
//   tr('Fermer')                          → « Close » si la page est en anglais
//   tr('Corps {name}', { name: '2 a' })     → remplace les mots entre accolades
//   trn(3, '{n} port', '{n} ports')       → choisit le singulier ou le pluriel
// Les traductions viennent de lang/en.json, lang/de.json… : le serveur les met dans la page (voir ViewTool.php).
const LANGUAGE = document.documentElement.lang;
const TEXTS = JSON.parse(document.getElementById('texts').textContent);

const tr = (text, values = {}) =>
  (TEXTS[text] ?? text).replace(/\{(\w+)\}/g, (whole, name) => values[name] ?? whole);

// En français 0 est au singulier, dans les autres langues au pluriel
const trn = (n, one, many, values = {}) =>
  tr((LANGUAGE === 'fr' ? n < 2 : n === 1) ? one : many, { n, ...values });

// « 12 % » partout, sauf en anglais : « 12% »
const PCT = LANGUAGE === 'en' ? '%' : ' %';

// Met en minuscules au milieu d'une phrase, sauf en allemand où les noms gardent leur majuscule
const lower = text => (LANGUAGE === 'de' ? text : text.toLowerCase());
