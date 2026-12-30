<p align="center">
  <img src="public/assets/icone.svg" width="110" alt="">
</p>

<h1 align="center">Kaito's tool</h1>

<p align="center">
  A free colonisation planner for Elite Dangerous.<br>
  <a href="https://kaitostool.alwaysdata.net/"><strong>Open the tool</strong></a> · <a href="https://kaitostool.alwaysdata.net/guide">Quick guide</a> · <a href="README.fr.md">Lire en français</a>
</p>

![A system plan with its T2 and T3 points and the economy of each station](docs/images/stations.png)

Colonising a system means placing dozens of structures in the right order, with points to manage and planets that change the economy of your stations. Give this tool a system name: it loads the planets, works out what to build and tells you in which order.

It runs in the browser, without an account, in English, French, German and Spanish.

## What it does

- **Builds a plan for you.** Choose up to three priorities (bonuses, score, population, technology and more) and the economy you want.
- **Tracks T2 and T3 points** at every step, including the rising cost of ports, and flags blocked steps.
- **Estimates station economies** from planet bonuses, strong links and weak links.
- **Finds missing services**, such as the shipyard or outfitting, and shows what unlocks them.
- **Loads real systems** from Spansh and imports Raven Colonial plans.
- **Saves your systems** in the browser, or in an account to find them on all your devices.

## A closer look

The system view shows every planet, its slots and what goes on them.

![System view, planet by planet](docs/images/system.png)

The plan lists each structure in build order, with its cost and the points left.

![Build order with points](docs/images/plan.png)

## How the plan is calculated

The plan is a linear programming problem, solved in the browser with [javascript-lp-solver](https://github.com/JWally/jsLPSolver). The slots, the points and your settings are the constraints, and your priorities are the goals, handled one after the other. The tool then looks for an order in which every step can be paid for.

Frontier doesn’t publish all the rules of the game, so they come from community research. Some results, such as the system economy or the high security threshold, are estimates.

## Under the hood

| Part | Choice |
|---|---|
| Back end | PHP 8.1+, object-oriented MVC, no framework |
| Database | MySQL or MariaDB, through PDO |
| Front end | HTML, CSS and JavaScript, no framework and no build step |
| Security | Prepared statements, output escaping, CSRF tokens, hashed passwords, rate limiting, Content Security Policy |
| Privacy | No ads, no tracking, no files loaded from other sites |

## Run it locally

You need PHP 8.1+ with cURL, and MySQL or MariaDB.

```bash
git clone https://github.com/john-cauet/EDColonisationPlanner.git
cd EDColonisationPlanner
mysql -u root -p -e "CREATE DATABASE colonisation"
mysql -u root -p colonisation < sql/schema.sql
cp env.example.php env.php      # then fill in the database settings and APP_KEY
php -S localhost:8000 -t public public/index.php
```

Then open <http://localhost:8000>. The [developer guide](docs/DEVELOPPEUR.md) (in French) covers XAMPP, going live, the code structure and translations.

## Bugs and ideas

Found a wrong value or a bug? [Open an issue](https://github.com/john-cauet/EDColonisationPlanner/issues) with the system name and what you expected. Corrections to the German and Spanish translations are welcome too: they are in the `lang/` folder.

## Credits and licence

Made by [John Cauet](https://www.linkedin.com/in/john-cauet/), web development student in Toulouse, France, with the help of an AI assistant (Claude).

- Structure data and some of the rules: [Raven Colonial](https://github.com/njthomson/RavenColonialWeb) by CMDR Grinning2001, GPL v3
- Other rules: *Elite Dangerous Colonization Mega Guide* by CMDR Mechan and contributors, CC BY-SA 4.0
- System data: [Spansh](https://spansh.co.uk/)
- Fonts: Saira and Inter, SIL OFL 1.1

The code is released under the [GNU GPL v3](LICENSE).

*Non-commercial fan project. It is not endorsed by Frontier Developments and does not reflect their views. Elite Dangerous is a trademark of Frontier Developments plc.*
