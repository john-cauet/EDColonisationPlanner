<?php
declare(strict_types=1);

// Pages de texte : à propos, confidentialité, mentions légales, page introuvable.
class ViewInformation extends View
{
    private const TITRES = [
        'a-propos' => 'À propos et licence',
        'confidentialite' => 'Confidentialité',
        'mentions-legales' => 'Mentions légales',
        'introuvable' => 'Page introuvable',
    ];

    public function __construct(private string $page)
    {
    }

    protected function titre(): string
    {
        return self::TITRES[$this->page] . ' – ' . SITE_NOM;
    }

    // Affiche une valeur de env.php, ou un rappel bien visible si elle est vide.
    private function info(string $valeur): string
    {
        return $valeur !== '' ? nl2br(e($valeur)) : '<strong class="bad">[À COMPLÉTER dans env.php]</strong>';
    }

    protected function contenu(): string
    {
        ob_start(); ?>
<main class="w etroit texte">
  <h1><?= e(self::TITRES[$this->page]) ?></h1>
<?php switch ($this->page): case 'a-propos': ?>
  <p>
    Cet outil aide à planifier la colonisation d’un système dans Elite Dangerous. Il est gratuit et sans
    publicité.
  </p>
  <h2>Sources</h2>
  <p>
    Les données des structures et une partie des règles viennent de <a href="https://github.com/njthomson/RavenColonialWeb">Raven Colonial</a>, créé par CMDR
    Grinning2001 et publié sous licence GPL v3. Elles ont été adaptées et traduites.
  </p>
  <p>
    D’autres règles viennent de l’<em>Elite Dangerous Colonization Mega Guide</em> de CMDR Mechan et de
    ses contributeurs, sous licence <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr">CC BY-SA 4.0</a>.
  </p>
  <p>Les informations sur les systèmes viennent de <a href="https://spansh.co.uk/">Spansh</a>.</p>
  <h2>Licence</h2>
  <p>
    Le code de ce site est libre, sous licence <a href="https://www.gnu.org/licenses/gpl-3.0.html">GNU GPL v3</a>.
    Code source :
    <?php if (SOURCE_URL !== ''): ?>
      <a href="<?= e(SOURCE_URL) ?>"><?= e(SOURCE_URL) ?></a>
    <?php else: ?>
      <?= $this->info('') ?>
    <?php endif ?>
  </p>
  <p>
    Le calcul utilise javascript-lp-solver (domaine public). Les polices Saira et Inter sont sous
    licence SIL OFL 1.1.
  </p>
  <h2>Limites</h2>
  <p>
    Frontier ne publie pas toutes les règles du jeu. Certains résultats, comme l’économie du système ou
    le seuil de haute sécurité, sont des estimations.
  </p>
<?php break; case 'confidentialite': ?>
  <h2>Sans compte</h2>
  <p>Tes systèmes restent dans ton navigateur. Ils ne sont pas envoyés au site.</p>
  <h2>Avec un compte</h2>
  <p>
    Nous gardons ton adresse email, ton mot de passe sous une forme illisible (haché), la date de
    création du compte et les systèmes que tu enregistres. Ces données servent uniquement à faire
    fonctionner ton compte. Elles ne sont ni vendues ni partagées.
  </p>
  <p>
    Elles sont gardées tant que ton compte existe. Tu peux le supprimer toi-même dans « Mon compte » :
    tout est alors effacé de la base.
  </p>
  <h2>Recherche de systèmes</h2>
  <p>
    Quand tu cherches un système, notre serveur transmet son nom à Spansh. Spansh ne reçoit pas ton
    adresse IP.
  </p>
  <h2>Sécurité</h2>
  <p>
    Pour bloquer les abus, nous gardons pendant 24 heures environ une empreinte de ton adresse IP, pas
    l’adresse elle-même. L’hébergeur peut aussi tenir ses propres journaux techniques.
  </p>
  <h2>Cookies</h2>
  <p>
    Le site utilise un seul cookie, nécessaire à la connexion et à la protection des formulaires. Il n’y
    a ni publicité, ni mesure d’audience, ni fichier chargé depuis un autre site.
  </p>
  <h2>Tes droits</h2>
  <p>
    Tu peux demander à voir, corriger ou effacer tes données, en écrivant à <?= $this->info(EDITEUR_EMAIL) ?>. Tu peux aussi saisir la
    <a href="https://www.cnil.fr/">CNIL</a>. Responsable du site : <?= $this->info(EDITEUR_NOM) ?>
  </p>
<?php break; case 'mentions-legales': ?>
  <h2>Éditeur</h2>
  <p><?= $this->info(EDITEUR_NOM) ?><br>Contact : <?= $this->info(EDITEUR_EMAIL) ?></p>
  <h2>Hébergeur</h2>
  <p><?= $this->info(HEBERGEUR) ?></p>
  <h2>Marques</h2>
  <p>Ce site est un projet de fan non commercial, sans lien avec Frontier Developments plc.</p>
<?php break; default: ?>
  <p>Cette page n’existe pas. <a href="<?= e(url()) ?>">Retour à l’outil</a></p>
<?php endswitch ?>
</main>
<?php
        return ob_get_clean();
    }
}
