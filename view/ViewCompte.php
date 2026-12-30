<?php
declare(strict_types=1);

class ViewCompte extends View
{
    public function __construct(private int $nombre, private string $erreur = '')
    {
    }

    protected function titre(): string
    {
        return tr('Mon compte') . ' – ' . SITE_NOM;
    }

    protected function contenu(): string
    {
        $creation = substr($this->utilisateur['date_creation'], 0, 10);
        $systemes = trn($this->nombre, '{n} système enregistré', '{n} systèmes enregistrés');
        $minimum = ControllerAuth::MDP_MINIMUM;

        ob_start(); ?>
<main class="w etroit">
  <h1><?= e(tr('Mon compte')) ?></h1>
  <p>
    <?= e($this->utilisateur['email']) ?>
    <br>
    <span class="mut"><?= e(tr('Créé le {date}', ['date' => $creation])) ?>, <?= e($systemes) ?></span>
  </p>
  <p><a class="btn" href="<?= e(url()) ?>"><?= e(tr('Ouvrir l’outil')) ?></a></p>

  <?php if ($this->erreur): ?>
    <p class="bad" role="alert"><strong><?= e($this->erreur) ?></strong></p>
  <?php endif ?>

  <h2><?= e(tr('Changer de mot de passe')) ?></h2>
  <form method="post" action="<?= e(url('compte')) ?>" class="formulaire">
    <?= champCsrf() ?>
    <input type="hidden" name="action" value="mot_de_passe">
    <label>
      <?= e(tr('Mot de passe actuel')) ?>
      <input type="password" name="actuel" autocomplete="current-password" required>
    </label>
    <label>
      <?= e(tr('Nouveau mot de passe ({n} caractères au moins)', ['n' => $minimum])) ?>
      <input
        type="password"
        name="mot_de_passe"
        autocomplete="new-password"
        minlength="<?= $minimum ?>"
        required
      >
      <small><?= e(tr(ControllerAuth::MDP_REGLE)) ?></small>
    </label>
    <label>
      <?= e(tr('Confirme le nouveau mot de passe')) ?>
      <input type="password" name="confirmation" autocomplete="new-password" required>
    </label>
    <button class="go"><?= e(tr('Changer le mot de passe')) ?></button>
  </form>

  <h2><?= e(tr('Supprimer mon compte')) ?></h2>
  <p>
    <?= e(tr('Ton compte et tes systèmes sont effacés tout de suite, sans retour possible. Pour garder une copie, utilise d’abord « Tout exporter » dans l’onglet « Mes systèmes ».')) ?>
  </p>
  <form method="post" action="<?= e(url('compte')) ?>" class="formulaire">
    <?= champCsrf() ?>
    <input type="hidden" name="action" value="supprimer">
    <?php // « new-password » : le navigateur ne remplit pas le champ tout seul (il ignore souvent « off ») ?>
    <label>
      <?= e(tr('Mot de passe actuel')) ?>
      <input type="password" name="actuel" autocomplete="new-password" required>
    </label>
    <button class="danger"><?= e(tr('Supprimer définitivement mon compte')) ?></button>
  </form>
</main>
<?php
        return ob_get_clean();
    }
}
