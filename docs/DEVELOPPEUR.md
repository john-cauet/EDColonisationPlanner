# Guide du développeur

Comment installer le site, le mettre en ligne et comprendre son code.
Pour la présentation du projet, voir le [README](../README.fr.md).

PHP 8.1 ou plus, MySQL ou MariaDB, JavaScript sans framework.

## Installer sur ton PC (XAMPP)

1. Copie le dossier `colonisation` dans `C:\xampp\htdocs\`.
2. Dans phpMyAdmin, crée une base `colonisation`, puis importe `sql/schema.sql`.
3. Copie `env.example.php` en `env.php` et change :
   - `SITE_URL` : `http://localhost`
   - `BASE_URL` : `/colonisation/`
   - `APP_KEY` : le résultat de `php -r "echo bin2hex(random_bytes(32));"`
4. Ouvre `http://localhost/colonisation/`.

Avec `ENV = 'dev'`, les mails ne partent pas : ils sont écrits dans `storage/mails.log`.

## Mettre en ligne

1. Il faut un hébergement avec PHP 8.1+, l'extension cURL, MySQL, HTTPS et Apache (pour les `.htaccess`).
2. Envoie tous les fichiers sauf `env.php` et `storage/mails.log`. Si l'hébergeur le permet, fais pointer le domaine sur `public/`.
3. Importe `sql/schema.sql`, puis crée un `env.php` sur le serveur :
   `ENV = 'prod'`, `SITE_URL` en `https://`, une nouvelle `APP_KEY`, un utilisateur MySQL avec un vrai mot de passe.
4. Remplis `MAIL_FROM`, `EDITEUR_NOM`, `EDITEUR_EMAIL`, `HEBERGEUR` et `SOURCE_URL`.
5. Vérifie : `/env.php` et `/sql/schema.sql` doivent être refusés, « Mot de passe oublié » doit t'envoyer un mail, la recherche doit trouver un système.
6. Sauvegarde la base régulièrement.

Ne mets jamais `env.php` sur GitHub (il est déjà dans `.gitignore`).

## Se faire trouver

- `/sitemap.xml` et `/robots.txt` sont créés par `ControllerAccueil.php` à partir de `SITE_URL`.
- Le titre, la description et l'aperçu des liens partagés sont dans `view/View.php`. Image d'aperçu : `public/assets/partage.png`.
- Logo : `view/logo.svg` (barre du haut) et `public/assets/icone.svg` (onglet du navigateur).
- Mini guide : `view/textes/<langue>/guide.php`.

## Le bouton de don

Mets l'adresse de ta page de dons dans `env.php` : `const DON_URL = 'https://ko-fi.com/tonpseudo';`
Le lien apparaît sur l'accueil et en bas de chaque page. Vide ou absent : aucun lien.

## Le chemin d'une page

    navigateur → .htaccess → public/index.php (switch) → Controller → Model (base) → View → HTML

| Dossier | Rôle |
|---|---|
| `public/` | Le seul dossier visible depuis le web : routeur, css, js, polices |
| `controller/` | Reçoit la demande, vérifie, choisit quoi faire |
| `model/` | Les requêtes SQL, et rien d'autre |
| `view/` | Le HTML |
| `utils/` | Petites fonctions : `e()` contre le XSS, CSRF, mail |
| `sql/` | La création des tables |
| `lang/` | Les traductions, un fichier par langue |

Tout le style est dans `public/assets/css/style.css`. Il ne reste dans le JavaScript que les couleurs et les tailles calculées.

Ordre de lecture conseillé pour le PHP : `public/index.php`, `Controller.php`, `ControllerAuth.php`,
`ModelUtilisateur.php`, `ViewAuth.php`, puis `ControllerSysteme.php` (l'API en JSON) et `ControllerSpansh.php`.

## Les langues

Le site est en anglais par défaut. Le visiteur change avec EN, FR, DE, ES en haut de la page, et un cookie retient son choix.
On peut aussi donner un lien direct dans une langue : `https://tonsite/?langue=fr`.

Dans le code, les textes sont écrits en français dans `tr('…')`. Ce texte sert de clé dans `lang/en.json`, `lang/de.json` et `lang/es.json`.
Il n'y a pas de `fr.json` : le français est déjà dans le code.

- **Changer une traduction** : modifie la partie de droite dans le fichier de la langue.
- **Ajouter ou modifier un texte** : écris-le en français dans `tr('…')`, puis ajoute la même phrase dans les trois fichiers.
- **Ajouter une langue** : ajoute-la dans `LANGUES` (`utils/langue.php`), copie `lang/en.json` et `view/textes/en/`, puis traduis.
- **Changer la langue par défaut** : `LANGUE_DEFAUT` dans `utils/langue.php`.
- **Vérifier** : `php lang/verifier.php` affiche les textes oubliés.

Avec un nombre, `trn(n, '{n} port', '{n} ports')` choisit le singulier ou le pluriel.
Les pages longues (confidentialité, mentions légales, à propos) sont dans `view/textes/`, un dossier par langue.

## Le JavaScript

Les fichiers sont chargés dans l'ordre de leur numéro et partagent leurs variables.

| À lire en | Fichier | Ce que tu y apprends |
|---|---|---|
| 1 | `11-demarrage.js` | Ce qui se passe à l'ouverture de la page |
| 2 | `3-etat.js` | L'état `S`, `localStorage`, `JSON.parse` et `JSON.stringify` |
| 3 | `4-affichage.js` | `map`, `join`, les textes à trous `` `${x}` ``, `innerHTML` |
| 4 | `6-actions.js` | Les événements : `onclick`, `onchange` |
| 5 | `9-spansh.js` | `fetch`, `async`, `await`, `try` et `catch` |
| 6 | `10-compte.js` | Appeler sa propre API, gérer les conflits |
| 7 | `8-mes-systemes.js`, `7-import.js`, `5-vue-systeme.js` | Fichiers, import, export, vue par planète |
| 8 | `1-moteur.js` (le début), `2-economies.js` | Les règles du jeu traduites en code |
| 9 | `1-moteur.js` (`optimize`) | L'algorithme d'optimisation, bien plus difficile |

`0-solver.js` est une bibliothèque : pas besoin de la lire.

Petit lexique :

- `/* HTML */` devant un texte : simple indication pour que l'éditeur colore et indente le HTML.
- `S` : le système ouvert. `S.bodies` : ses planètes. `S.items` : ses structures, dans l'ordre de construction.
- `LIB` : tous les systèmes enregistrés, rangés par nom.
- `BY` : toutes les structures du jeu, rangées par identifiant.
- `$('x')` : raccourci pour `document.getElementById('x')`.
- `esc()` : protège un texte avant de le mettre dans la page.
- `edit(() => { … })` : fait un changement, le garde pour « Annuler », enregistre et redessine.
- `draw()` : redessine tout à partir de `S`.

Bon premier exercice : dans la console du navigateur (F12), tape `S`, puis `S.items`, puis `BY['no_truss']`.

## Licence et sources

Code sous GNU GPL v3 (voir [`LICENSE`](../LICENSE)), car une partie des données et des règles vient de
[Raven Colonial](https://github.com/njthomson/RavenColonialWeb), sous la même licence.
Autres règles : *Elite Dangerous Colonization Mega Guide*, CMDR Mechan et contributeurs, CC BY-SA 4.0.
Données des systèmes : [Spansh](https://spansh.co.uk/). Calcul : javascript-lp-solver (domaine public).
Polices Inter et Saira : SIL OFL 1.1 (`public/assets/fonts/`).

Projet de fan non commercial, sans lien avec Frontier Developments plc.
