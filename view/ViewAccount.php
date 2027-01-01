<?php
declare(strict_types=1);

class ViewAccount extends View
{
    public function __construct(private int $count, private string $error = '')
    {
    }

    protected function title(): string
    {
        return tr('Mon compte') . ' – ' . SITE_NAME;
    }

    protected function content(): string
    {
        $createdAt = substr($this->user['created_at'], 0, 10);
        $systems = trn($this->count, '{n} système enregistré', '{n} systèmes enregistrés');
        $minimum = ControllerAuth::PASSWORD_MIN;

        ob_start(); ?>
<main class="w narrow">
  <h1><?= e(tr('Mon compte')) ?></h1>
  <p>
    <?= e($this->user['email']) ?>
    <br>
    <span class="mut"><?= e(tr('Créé le {date}', ['date' => $createdAt])) ?>, <?= e($systems) ?></span>
  </p>
  <p><a class="btn" href="<?= e(url()) ?>"><?= e(tr('Ouvrir l’outil')) ?></a></p>

  <?php if ($this->error): ?>
    <p class="bad" role="alert"><strong><?= e($this->error) ?></strong></p>
  <?php endif ?>

  <h2><?= e(tr('Changer de mot de passe')) ?></h2>
  <form method="post" action="<?= e(url('account')) ?>" class="form">
    <?= csrfField() ?>
    <input type="hidden" name="action" value="password">
    <label>
      <?= e(tr('Mot de passe actuel')) ?>
      <input type="password" name="current_password" autocomplete="current-password" required>
    </label>
    <label>
      <?= e(tr('Nouveau mot de passe ({n} caractères au moins)', ['n' => $minimum])) ?>
      <input
        type="password"
        name="password"
        autocomplete="new-password"
        minlength="<?= $minimum ?>"
        required
      >
      <small><?= e(tr(ControllerAuth::PASSWORD_RULE)) ?></small>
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
  <form method="post" action="<?= e(url('account')) ?>" class="form">
    <?= csrfField() ?>
    <input type="hidden" name="action" value="delete">
    <?php // « new-password » : le navigateur ne remplit pas le champ tout seul (il ignore souvent « off ») ?>
    <label>
      <?= e(tr('Mot de passe actuel')) ?>
      <input type="password" name="current_password" autocomplete="new-password" required>
    </label>
    <button class="danger"><?= e(tr('Supprimer définitivement mon compte')) ?></button>
  </form>
</main>
<?php
        return ob_get_clean();
    }
}
