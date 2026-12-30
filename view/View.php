<?php
declare(strict_types=1);

// Classe mère des vues : l'en-tête et le pied de page communs. Chaque vue fournit son titre et son contenu.
abstract class View
{
    public ?array $utilisateur = null;

    abstract protected function titre(): string;

    abstract protected function contenu(): string;

    // Résumé affiché par les moteurs de recherche
    protected function description(): string
    {
        return tr('Planifie la colonisation d’un système d’Elite Dangerous : points T2 et T3, bonus des planètes, économies des stations et plan de construction automatique.');
    }

    // Adresse de la page si elle doit apparaître dans les moteurs de recherche ('' pour l'accueil), sinon null
    protected function chemin(): ?string
    {
        return null;
    }

    private function indexable(): bool
    {
        return $this->chemin() !== null;
    }

    protected function scripts(): string
    {
        return '';
    }

    // La même page dans une autre langue, en gardant le reste de l'adresse (?jeton=… par exemple)
    private function lienLangue(string $code): string
    {
        return '?' . http_build_query(['langue' => $code] + $_GET);
    }

    public function page(): string
    {
        $contenu = $this->contenu();
        $idCompte = (string) ($this->utilisateur['id_utilisateur'] ?? '');
        $jeton = $this->utilisateur ? jetonCsrf() : '';
        $flash = $_SESSION['flash'] ?? '';
        unset($_SESSION['flash']);

        $chemin = $this->chemin();

        ob_start(); ?>
<!DOCTYPE html>
<html lang="<?= e(langue()) ?>" data-base="<?= e(BASE_URL) ?>" data-compte="<?= e($idCompte) ?>" data-jeton="<?= e($jeton) ?>">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title><?= e($this->titre()) ?></title>
  <meta name="description" content="<?= e($this->description()) ?>">
  <?php if ($this->indexable()): ?>
    <?php // Pour les moteurs de recherche : l'adresse officielle de la page et ses autres langues ?>
    <link rel="canonical" href="<?= e(adressePage($chemin, langue())) ?>">
    <?php foreach (LANGUES as $code => $nom): ?>
      <link rel="alternate" hreflang="<?= $code ?>" href="<?= e(adressePage($chemin, $code)) ?>">
    <?php endforeach ?>
    <link rel="alternate" hreflang="x-default" href="<?= e(adressePage($chemin, LANGUE_DEFAUT)) ?>">
    <?php // Pour l'aperçu quand on partage le lien (Discord, forums…) ?>
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="<?= e(SITE_NOM) ?>">
    <meta property="og:title" content="<?= e($this->titre()) ?>">
    <meta property="og:description" content="<?= e($this->description()) ?>">
    <meta property="og:url" content="<?= e(adressePage($chemin, langue())) ?>">
    <meta property="og:image" content="<?= e(SITE_URL . asset('partage.png')) ?>">
    <meta name="twitter:card" content="summary_large_image">
  <?php else: ?>
    <meta name="robots" content="noindex">
  <?php endif ?>
  <link rel="icon" href="<?= e(asset('icone.svg')) ?>" type="image/svg+xml">
  <link rel="apple-touch-icon" href="<?= e(asset('icone-180.png')) ?>">
  <link rel="stylesheet" href="<?= e(asset('css/style.css')) ?>">
</head>
<body>
  <div class="barre">
    <div class="w">
      <a class="marque" href="<?= e(url()) ?>">
        <?php require __DIR__ . '/logo.svg' ?>
        <?= e(SITE_NOM) ?>
      </a>
      <span id="synchro" role="status"></span>
      <a href="<?= e(url('guide')) ?>"><?= e(tr('Guide')) ?></a>
      <?php if ($this->utilisateur): ?>
        <a href="<?= e(url('compte')) ?>"><?= e(tr('Mon compte')) ?></a>
        <form method="post" action="<?= e(url('deconnexion')) ?>">
          <?= champCsrf() ?>
          <button class="lien"><?= e(tr('Se déconnecter')) ?></button>
        </form>
      <?php else: ?>
        <a href="<?= e(url('connexion')) ?>"><?= e(tr('Se connecter')) ?></a>
        <a href="<?= e(url('inscription')) ?>"><?= e(tr('Créer un compte')) ?></a>
      <?php endif ?>
      <span class="langues">
        <?php foreach (LANGUES as $code => $nom): ?>
          <a
            href="<?= e($this->lienLangue($code)) ?>"
            lang="<?= $code ?>"
            aria-label="<?= e($nom) ?>"
            title="<?= e($nom) ?>"
            <?= $code === langue() ? 'aria-current="true"' : '' ?>
          ><?= strtoupper($code) ?></a>
        <?php endforeach ?>
      </span>
    </div>
  </div>

  <?php if ($flash): ?>
    <p class="flash w" role="status"><?= e($flash) ?></p>
  <?php endif ?>

<?= $contenu ?>

  <footer class="mut pied">
    <div class="w">
      <p>
        <?= e(tr('Outil de fan non commercial. Il n’est ni approuvé par Frontier Developments, ni représentatif de leurs opinions, et aucun de leurs employés n’y a participé. Elite Dangerous est une marque de Frontier Developments plc.')) ?>
      </p>
      <p>
        <?= e(tr('Règles relevées par la communauté :')) ?>
        <a href="https://ravencolonial.com/">Raven Colonial</a>, Elite Dangerous Colonization Mega Guide (CMDR Mechan).
        <?= e(tr('Données des systèmes :')) ?> <a href="https://spansh.co.uk/">Spansh</a>.
      </p>
      <p class="pied-liens">
        <a href="<?= e(url('a-propos')) ?>"><?= e(tr('À propos et licence')) ?></a>
        <a href="<?= e(url('confidentialite')) ?>"><?= e(tr('Confidentialité')) ?></a>
        <a href="<?= e(url('mentions-legales')) ?>"><?= e(tr('Mentions légales')) ?></a>
        <?php if (lienDon() !== ''): ?>
          <a href="<?= e(lienDon()) ?>" target="_blank" rel="noopener"><?= e(tr('Faire un don')) ?></a>
        <?php endif ?>
      </p>
    </div>
  </footer>

<?= $this->scripts() ?>

</body>
</html>
<?php
        return ob_get_clean();
    }
}
