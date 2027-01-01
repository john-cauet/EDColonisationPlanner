<?php
declare(strict_types=1);

// Classe mère des vues : l'en-tête et le pied de page communs. Chaque vue fournit son titre et son contenu.
abstract class View
{
    public ?array $user = null;

    abstract protected function title(): string;

    abstract protected function content(): string;

    // Résumé affiché par les moteurs de recherche
    protected function description(): string
    {
        return tr('Planifie la colonisation d’un système d’Elite Dangerous : points T2 et T3, bonus des planètes, économies des stations et plan de construction automatique.');
    }

    // Adresse de la page si elle doit apparaître dans les moteurs de recherche ('' pour l'accueil), sinon null
    protected function path(): ?string
    {
        return null;
    }

    private function indexable(): bool
    {
        return $this->path() !== null;
    }

    protected function scripts(): string
    {
        return '';
    }

    // La même page dans une autre langue, en gardant le reste de l'adresse (?token=… par exemple)
    private function languageLink(string $code): string
    {
        return '?' . http_build_query(['lang' => $code] + $_GET);
    }

    public function page(): string
    {
        $content = $this->content();
        $accountId = (string) ($this->user['id_user'] ?? '');
        $token = $this->user ? csrfToken() : '';
        $flash = $_SESSION['flash'] ?? '';
        unset($_SESSION['flash']);

        $path = $this->path();

        ob_start(); ?>
<!DOCTYPE html>
<html lang="<?= e(language()) ?>" data-base="<?= e(BASE_URL) ?>" data-account="<?= e($accountId) ?>" data-token="<?= e($token) ?>">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title><?= e($this->title()) ?></title>
  <meta name="description" content="<?= e($this->description()) ?>">
  <?php if ($this->indexable()): ?>
    <?php // Pour les moteurs de recherche : l'adresse officielle de la page et ses autres langues ?>
    <link rel="canonical" href="<?= e(pageUrl($path, language())) ?>">
    <?php foreach (LANGUAGES as $code => $name): ?>
      <link rel="alternate" hreflang="<?= $code ?>" href="<?= e(pageUrl($path, $code)) ?>">
    <?php endforeach ?>
    <link rel="alternate" hreflang="x-default" href="<?= e(pageUrl($path, DEFAULT_LANGUAGE)) ?>">
    <?php // Pour l'aperçu quand on partage le lien (Discord, forums…) ?>
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="<?= e(SITE_NAME) ?>">
    <meta property="og:title" content="<?= e($this->title()) ?>">
    <meta property="og:description" content="<?= e($this->description()) ?>">
    <meta property="og:url" content="<?= e(pageUrl($path, language())) ?>">
    <meta property="og:image" content="<?= e(SITE_URL . asset('share.png')) ?>">
    <meta name="twitter:card" content="summary_large_image">
  <?php else: ?>
    <meta name="robots" content="noindex">
  <?php endif ?>
  <link rel="icon" href="<?= e(asset('icon.svg')) ?>" type="image/svg+xml">
  <link rel="apple-touch-icon" href="<?= e(asset('icon-180.png')) ?>">
  <link rel="stylesheet" href="<?= e(asset('css/style.css')) ?>">
</head>
<body>
  <div class="topbar">
    <div class="w">
      <a class="brand" href="<?= e(url()) ?>">
        <?php require __DIR__ . '/logo.svg' ?>
        <?= e(SITE_NAME) ?>
      </a>
      <span id="sync" role="status"></span>
      <a href="<?= e(url('guide')) ?>"><?= e(tr('Guide')) ?></a>
      <?php if ($this->user): ?>
        <a href="<?= e(url('account')) ?>"><?= e(tr('Mon compte')) ?></a>
        <form method="post" action="<?= e(url('logout')) ?>">
          <?= csrfField() ?>
          <button class="link"><?= e(tr('Se déconnecter')) ?></button>
        </form>
      <?php else: ?>
        <a href="<?= e(url('login')) ?>"><?= e(tr('Se connecter')) ?></a>
        <a href="<?= e(url('register')) ?>"><?= e(tr('Créer un compte')) ?></a>
      <?php endif ?>
      <span class="languages">
        <?php foreach (LANGUAGES as $code => $name): ?>
          <a
            href="<?= e($this->languageLink($code)) ?>"
            lang="<?= $code ?>"
            aria-label="<?= e($name) ?>"
            title="<?= e($name) ?>"
            <?= $code === language() ? 'aria-current="true"' : '' ?>
          ><?= strtoupper($code) ?></a>
        <?php endforeach ?>
      </span>
    </div>
  </div>

  <?php if ($flash): ?>
    <p class="flash w" role="status"><?= e($flash) ?></p>
  <?php endif ?>

<?= $content ?>

  <footer class="mut footer">
    <div class="w">
      <p>
        <?= e(tr('Outil de fan non commercial. Il n’est ni approuvé par Frontier Developments, ni représentatif de leurs opinions, et aucun de leurs employés n’y a participé. Elite Dangerous est une marque de Frontier Developments plc.')) ?>
      </p>
      <p>
        <?= e(tr('Règles relevées par la communauté :')) ?>
        <a href="https://ravencolonial.com/">Raven Colonial</a>, Elite Dangerous Colonization Mega Guide (CMDR Mechan).
        <?= e(tr('Données des systèmes :')) ?> <a href="https://spansh.co.uk/">Spansh</a>.
      </p>
      <p class="footer-links">
        <a href="<?= e(url('about')) ?>"><?= e(tr('À propos et licence')) ?></a>
        <a href="<?= e(url('privacy')) ?>"><?= e(tr('Confidentialité')) ?></a>
        <a href="<?= e(url('legal-notice')) ?>"><?= e(tr('Mentions légales')) ?></a>
        <?php if (donationLink() !== ''): ?>
          <a href="<?= e(donationLink()) ?>" target="_blank" rel="noopener"><?= e(tr('Faire un don')) ?></a>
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
