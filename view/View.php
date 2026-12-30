<?php
declare(strict_types=1);

// Classe mère des vues : l'en-tête et le pied de page communs. Chaque vue fournit son titre et son contenu.
abstract class View
{
    public ?array $utilisateur = null;

    abstract protected function titre(): string;

    abstract protected function contenu(): string;

    protected function scripts(): string
    {
        return '';
    }

    public function page(): string
    {
        $contenu = $this->contenu();
        $idCompte = (string) ($this->utilisateur['id_utilisateur'] ?? '');
        $jeton = $this->utilisateur ? jetonCsrf() : '';
        $flash = $_SESSION['flash'] ?? '';
        unset($_SESSION['flash']);

        ob_start(); ?>
<!DOCTYPE html>
<html lang="fr" data-base="<?= e(BASE_URL) ?>" data-compte="<?= e($idCompte) ?>" data-jeton="<?= e($jeton) ?>">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title><?= e($this->titre()) ?></title>
  <meta
    name="description"
    content="Planifie la colonisation d’un système d’Elite Dangerous : points T2 et T3, bonus des planètes, économies des stations et plan de construction automatique."
  >
  <link rel="icon" href="<?= e(asset('icone.svg')) ?>" type="image/svg+xml">
  <link rel="stylesheet" href="<?= e(asset('css/style.css')) ?>">
</head>
<body>
  <div class="barre">
    <div class="w">
      <a class="marque" href="<?= e(url()) ?>"><?= e(SITE_NOM) ?></a>
      <span id="synchro" role="status"></span>
      <?php if ($this->utilisateur): ?>
        <a href="<?= e(url('compte')) ?>">Mon compte</a>
        <form method="post" action="<?= e(url('deconnexion')) ?>">
          <?= champCsrf() ?>
          <button class="lien">Se déconnecter</button>
        </form>
      <?php else: ?>
        <a href="<?= e(url('connexion')) ?>">Se connecter</a>
        <a href="<?= e(url('inscription')) ?>">Créer un compte</a>
      <?php endif ?>
    </div>
  </div>

  <?php if ($flash): ?>
    <p class="flash w" role="status"><?= e($flash) ?></p>
  <?php endif ?>

<?= $contenu ?>

  <footer class="w mut pied">
    <p>
      Outil de fan non commercial. Il n’est ni approuvé par Frontier Developments, ni représentatif de leurs
      opinions, et aucun de leurs employés n’y a participé. Elite Dangerous est une marque de Frontier
      Developments plc.
    </p>
    <p>
      Règles relevées par la communauté : <a href="https://ravencolonial.com/">Raven Colonial</a>
      et le Mega Guide de CMDR Mechan.
      Données des systèmes : <a href="https://spansh.co.uk/">Spansh</a>.
    </p>
    <p>
      <a href="<?= e(url('a-propos')) ?>">À propos et licence</a>
      <a href="<?= e(url('confidentialite')) ?>">Confidentialité</a>
      <a href="<?= e(url('mentions-legales')) ?>">Mentions légales</a>
    </p>
  </footer>

<?= $this->scripts() ?>

</body>
</html>
<?php
        return ob_get_clean();
    }
}
