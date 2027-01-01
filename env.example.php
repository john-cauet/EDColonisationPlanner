<?php
// Copie ce fichier en « env.php » et remplis-le. env.php ne doit jamais aller sur GitHub.

const ENV = 'dev';                       // 'dev' sur ton PC, 'prod' en ligne
const SITE_URL = 'http://localhost:8000'; // début de l'adresse : https + domaine, sans dossier et sans / à la fin
const BASE_URL = '/';                    // '/' à la racine, ou '/colonisation/' dans un sous-dossier

const DB_HOST = '127.0.0.1';
const DB_NAME = 'colonisation';
const DB_USER = 'root';
const DB_PASSWORD = '';

// Longue phrase au hasard. Génère-la avec : php -r "echo bin2hex(random_bytes(32));"
const APP_KEY = 'A_REMPLACER';

const SITE_NAME = 'Colonisation';
const MAIL_FROM = 'ne-pas-repondre@exemple.fr'; // adresse qui existe chez ton hébergeur

// Pages légales : à compléter avant de rendre le site public.
const PUBLISHER_NAME = '';
const PUBLISHER_EMAIL = '';
const HOSTING_PROVIDER = '';                    // nom, adresse et téléphone de l'hébergeur
const SOURCE_URL = '';                   // adresse du code sur GitHub (demandé par la licence GPL)

// Page de dons (Ko-fi, Liberapay, Tipeee…). Laisse vide pour cacher le bouton.
const DONATION_URL = '';

const SPANSH_API = 'https://spansh.co.uk/api';
