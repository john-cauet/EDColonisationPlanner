<p align="center">
  <img src="public/assets/icone.svg" width="110" alt="">
</p>

<h1 align="center">Kaito's tool</h1>

<p align="center">
  Un planificateur de colonisation gratuit pour Elite Dangerous.<br>
  <a href="https://kaitostool.alwaysdata.net/?langue=fr"><strong>Ouvrir l’outil</strong></a> · <a href="https://kaitostool.alwaysdata.net/guide?langue=fr">Mini guide</a> · <a href="README.md">Read in English</a>
</p>

![Le plan d’un système avec ses points T2 et T3 et l’économie de chaque station](docs/images/stations.png)

Coloniser un système, c’est placer des dizaines de structures dans le bon ordre, avec des points à gérer et des planètes qui changent l’économie des stations. Donne un nom de système à cet outil : il charge les planètes, calcule quoi construire et t’indique dans quel ordre.

Il s’utilise dans le navigateur, sans compte, en anglais, français, allemand et espagnol.

## Ce qu’il fait

- **Il construit un plan à ta place.** Choisis jusqu’à trois priorités (bonus, score, population, technologie…) et l’économie voulue.
- **Il suit les points T2 et T3** à chaque étape, avec le prix des ports qui augmente, et signale les étapes bloquées.
- **Il estime l’économie des stations** à partir des bonus des planètes, des liens forts et des liens faibles.
- **Il trouve les services manquants**, comme le chantier naval ou l’équipement, et montre ce qui les débloque.
- **Il charge de vrais systèmes** depuis Spansh et importe les plans de Raven Colonial.
- **Il garde tes systèmes** dans le navigateur, ou dans un compte pour les retrouver sur tous tes appareils.

## En images

La vue du système montre chaque planète, ses emplacements et ce qu’on y construit.

![Vue du système, planète par planète](docs/images/system.png)

Le plan liste les structures dans l’ordre de construction, avec leur coût et les points restants.

![Ordre de construction avec les points](docs/images/plan.png)

## Comment le plan est calculé

Le plan est un problème d’optimisation linéaire, résolu dans le navigateur avec [javascript-lp-solver](https://github.com/JWally/jsLPSolver). Les emplacements, les points et tes réglages sont les contraintes, et tes priorités sont les objectifs, traités l’un après l’autre. L’outil cherche ensuite un ordre où chaque étape peut être payée.

Frontier ne publie pas toutes les règles du jeu : elles viennent des recherches de la communauté. Certains résultats, comme l’économie du système ou le seuil de haute sécurité, sont des estimations.

## Côté technique

| Partie | Choix |
|---|---|
| Serveur | PHP 8.1+, orienté objet, MVC, sans framework |
| Base de données | MySQL ou MariaDB, avec PDO |
| Interface | HTML, CSS et JavaScript, sans framework ni étape de compilation |
| Sécurité | Requêtes préparées, échappement des textes, jetons CSRF, mots de passe hachés, limitation des essais, Content Security Policy |
| Vie privée | Ni publicité, ni pistage, ni fichier chargé depuis un autre site |

## L’installer chez soi

Il faut PHP 8.1+ avec cURL, et MySQL ou MariaDB.

```bash
git clone https://github.com/john-cauet/EDColonisationPlanner.git
cd EDColonisationPlanner
mysql -u root -p -e "CREATE DATABASE colonisation"
mysql -u root -p colonisation < sql/schema.sql
cp env.example.php env.php      # puis remplis les accès à la base et APP_KEY
php -S localhost:8000 -t public public/index.php
```

Ouvre ensuite <http://localhost:8000>. Le [guide du développeur](docs/DEVELOPERS.md), en anglais, explique les réglages, l’organisation du code, les traductions et la mise en ligne.

## Bugs et idées

Une valeur fausse ou un bug ? [Ouvre une issue](https://github.com/john-cauet/EDColonisationPlanner/issues) avec le nom du système et ce que tu attendais. Les corrections des traductions allemande et espagnole sont aussi les bienvenues : elles sont dans le dossier `lang/`.

## Crédits et licence

Réalisé par [John Cauet](https://www.linkedin.com/in/john-cauet/), étudiant en développement web à Toulouse, avec l’aide d’une IA (Claude).

- Données des structures et une partie des règles : [Raven Colonial](https://github.com/njthomson/RavenColonialWeb) de CMDR Grinning2001, GPL v3
- Autres règles : *Elite Dangerous Colonization Mega Guide* de CMDR Mechan et contributeurs, CC BY-SA 4.0
- Données des systèmes : [Spansh](https://spansh.co.uk/)
- Polices : Saira et Inter, SIL OFL 1.1

Le code est publié sous licence [GNU GPL v3](LICENSE).

*Projet de fan non commercial. Il n’est pas approuvé par Frontier Developments et ne représente pas leurs opinions. Elite Dangerous est une marque de Frontier Developments plc.*
