<?php
declare(strict_types=1);

// Les quatre formulaires liés à la connexion.
class ViewAuth extends View
{
    private const TITLES = [
        'login' => 'Se connecter',
        'register' => 'Créer un compte',
        'forgot' => 'Mot de passe oublié',
        'reset-password' => 'Nouveau mot de passe',
    ];

    public function __construct(
        private string $form,
        private string $error = '',
        private string $email = '',
        private string $message = '',
        private string $token = ''
    ) {
    }

    protected function title(): string
    {
        return tr(self::TITLES[$this->form]) . ' – ' . SITE_NAME;
    }

    // Texte du bouton d'envoi
    private function buttonLabel(): string
    {
        return match ($this->form) {
            'forgot' => tr('Recevoir un lien'),
            'reset-password' => tr('Changer le mot de passe'),
            default => tr(self::TITLES[$this->form]),
        };
    }

    protected function content(): string
    {
        $withEmail = $this->form !== 'reset-password';
        $withPassword = $this->form !== 'forgot';
        $newPassword = in_array($this->form, ['register', 'reset-password'], true);
        $action = $this->form === 'forgot' ? 'forgot-password' : $this->form;
        $minimum = ControllerAuth::PASSWORD_MIN;

        ob_start(); ?>
<main class="w narrow">
  <h1><?= e(tr(self::TITLES[$this->form])) ?></h1>

  <?php if ($this->form === 'register'): ?>
    <p><?= e(tr('Le compte sert seulement à retrouver tes systèmes sur tous tes appareils. L’outil marche aussi sans.')) ?></p>
  <?php endif ?>

  <?php if ($this->message): ?>
    <p class="g" role="status"><strong><?= e($this->message) ?></strong></p>
  <?php endif ?>

  <?php if ($this->error): ?>
    <p class="bad" role="alert"><strong><?= e($this->error) ?></strong></p>
  <?php endif ?>

  <form method="post" action="<?= e(url($action)) ?>" class="form">
    <?= csrfField() ?>

    <?php if ($this->token): ?>
      <input type="hidden" name="token" value="<?= e($this->token) ?>">
    <?php endif ?>

    <?php if ($withEmail): ?>
      <label>
        <?= e(tr('Email')) ?>
        <input
          type="email"
          name="email"
          value="<?= e($this->email) ?>"
          autocomplete="email"
          maxlength="190"
          required
        >
      </label>
    <?php endif ?>

    <?php if ($newPassword): ?>
      <label>
        <?= e(tr('Mot de passe ({n} caractères au moins)', ['n' => $minimum])) ?>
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
        <?= e(tr('Confirme le mot de passe')) ?>
        <input type="password" name="confirmation" autocomplete="new-password" required>
      </label>
    <?php elseif ($withPassword): ?>
      <label>
        <?= e(tr('Mot de passe')) ?>
        <input type="password" name="password" autocomplete="current-password" required>
      </label>
    <?php endif ?>

    <button class="go"><?= e($this->buttonLabel()) ?></button>
  </form>

  <?php if ($this->form === 'login'): ?>
    <p><a href="<?= e(url('forgot-password')) ?>"><?= e(tr('Mot de passe oublié')) ?></a></p>
    <p>
      <?= e(tr('Pas encore de compte ?')) ?>
      <a href="<?= e(url('register')) ?>"><?= e(tr('Créer un compte')) ?></a>
    </p>
  <?php elseif ($this->form === 'register'): ?>
    <p>
      <?= e(tr('Déjà un compte ?')) ?>
      <a href="<?= e(url('login')) ?>"><?= e(tr('Se connecter')) ?></a>
    </p>
    <p class="mut">
      <a href="<?= e(url('privacy')) ?>"><?= e(tr('Ce que nous gardons sur toi')) ?></a>
    </p>
  <?php endif ?>
</main>
<?php
        return ob_get_clean();
    }
}
