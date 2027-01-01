# Developer guide

How the code is organised, and how to set up, translate and deploy the site.
For a presentation of the project, see the [README](../README.md).

Names in the code are in English, comments are in French. The [glossary](#glossary) covers the ones you will meet most.

## Settings

Copy `env.example.php` to `env.php` and fill it in. Git ignores `env.php`: never commit it.

| Setting | What it is |
|---|---|
| `ENV` | `dev` shows errors and writes emails to `storage/mails.log`. `prod` hides errors and sends real emails. |
| `SITE_URL` | Protocol and domain, with no folder and no trailing slash: `https://example.com` |
| `BASE_URL` | `/`, or `/folder/` if the site is in a subfolder |
| `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Database access |
| `APP_KEY` | A long random string: `php -r "echo bin2hex(random_bytes(32));"` |
| `SITE_NAME`, `MAIL_FROM` | Site name and sender address |
| `PUBLISHER_NAME`, `PUBLISHER_EMAIL`, `HOSTING_PROVIDER` | Publisher, contact email and host, shown on the legal pages |
| `SOURCE_URL` | Link to the source code of your version, shown on the About page |
| `DONATION_URL` | Donation page. Leave it empty to hide the link. |

With XAMPP, put the project in `htdocs/colonisation`, then set `SITE_URL` to `http://localhost` and `BASE_URL` to `/colonisation/`.

## Project structure

    browser → public/index.php (router) → controller → model (database) → view → HTML

| Folder | Role |
|---|---|
| `public/` | The only folder the web should see: router, CSS, JavaScript, fonts, images |
| `controller/` | Reads the request, checks it and decides what to do |
| `model/` | SQL queries |
| `view/` | HTML. Long texts are in `view/texts/<language>/`. |
| `utils/` | Helpers: escaping, CSRF token, emails, translations |
| `lang/` | Translations, one JSON file per language |
| `sql/` | Database schema |

To add a page, add a `case` in `public/index.php` and a method in a controller.

## JavaScript

The files in `public/assets/js/` are plain scripts, loaded in the order of their number. They share their variables, and there is no build step.

| File | Role |
|---|---|
| `0-solver.js` | javascript-lp-solver library, not to be edited |
| `0-language.js` | Translations |
| `1-engine.js` | Structure data, T2 and T3 points, build order, optimiser |
| `2-economies.js` | Station economies, services, Spansh and Raven Colonial formats |
| `3-state.js` | State of the open system, saving, undo |
| `4-display.js` | Tabs: plan, stations, planets |
| `5-system-view.js` | System view, planet by planet |
| `6-actions.js` | Buttons, navigation, optimiser screen |
| `7-import.js` | Loading a system |
| `8-my-systems.js` | Saved systems, import and export |
| `9-spansh.js` | System search |
| `10-account.js` | Sync with the account |
| `11-start.js` | Start-up |

One rule holds it together: an action changes the state `S`, then `draw()` redraws the page from `S`.

### Glossary

| Name | Meaning |
|---|---|
| `S` | The open system, or `null` on the home page |
| `S.bodies` | Its planets: `n` name, `k` type, `o` orbital slots, `g` surface slots |
| `S.items` | Its structures in build order: `t` type, `b` index of the body, `st` status |
| `LIB` | All saved systems, by name |
| `BY` | All structure types in the game, by id: `BY['no_truss']` is the Coriolis |
| `$('x')` | Shortcut for `document.getElementById('x')` |
| `edit(() => { … })` | Makes a change, keeps the previous state for undo, saves and redraws |
| `simulate()` | Goes through the plan in order and counts the points |
| `optimize()` | Looks for the best plan |

## API

Used by the site's own pages. Everything is JSON. The `systems` routes need a logged-in user, and `POST` requests need the `X-CSRF-Token` header.

| Route | Role |
|---|---|
| `GET api/spansh?q=name` | Searches for a system by name |
| `GET api/spansh?id=id64` | Gets the planets of a system |
| `GET api/systems` | Lists the user's systems |
| `POST api/systems` | Saves a system: `{name, version, plan}` |
| `POST api/systems/delete` | Deletes a system: `{name}` |

Each saved system has a version number. If it was changed on another device in the meantime, the server answers `409` with its own version, and the browser keeps both.

Spansh answers are cached in the database, and searches are limited per visitor and for the whole site. Please keep both in place, so that Spansh doesn't receive needless requests.

## Translations

French is the source language. Texts are written in French in the code, inside `tr('…')`, and that French text is the key in `lang/en.json`, `lang/de.json` and `lang/es.json`. This is why there is no `fr.json`.

- **Fix a translation:** edit the right-hand side in the language file.
- **Add a text:** write it in `tr('…')`, then add the same key to the three files.
- **Use a number:** `trn(n, '{n} port', '{n} ports')` picks the singular or the plural.
- **Add a language:** add it to `LANGUAGES` in `utils/language.php`, then copy and translate `lang/en.json` and `view/texts/en/`.

Then check that nothing is missing:

```bash
php lang/check.php
```

## Security rules

- Escape every text when you display it: `e()` in PHP, `esc()` in JavaScript before `innerHTML`.
- Send every SQL query through `query()` in `model/Model.php`, with `?` placeholders.
- Start every form handler with `checkCsrf()`, and put `csrfField()` in the form.
- Filter on `id_user` in every query about saved systems.
- Don't add inline scripts, `style="…"` attributes or files from other sites: the Content Security Policy blocks them. Use a class in `style.css` instead.

## Going live

1. You need PHP 8.1+ with cURL and PDO MySQL, MySQL or MariaDB, HTTPS, and Apache with `mod_rewrite`.
2. Upload the files and point the domain to `public/`. If you can't, the `.htaccess` files at the root redirect to it.
3. Import `sql/schema.sql` (to update an older database, run the `sql/update-*.sql` files it has not had yet instead, in order) and create `env.php` on the server, with `ENV = 'prod'` and a new `APP_KEY`.
4. Fill in the legal settings, and set `SOURCE_URL` to the code of your version, as the GPL requires.
5. Check that `/env.php` and `/sql/schema.sql` can't be read, that a system search works and that “Forgot password” sends an email.
6. Back up the `user` and `star_system` tables regularly. `attempt` and `spansh_cache` can be emptied at any time.
