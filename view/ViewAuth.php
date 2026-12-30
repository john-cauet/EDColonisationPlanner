<?php
declare(strict_types=1);

// Les quatre formulaires liés à la connexion.
class ViewAuth extends View
{
    private const TITRES = [
        'connexion' => 'Se connecter',
        'inscription' => 'Créer un compte',
        'oublie' => 'Mot de passe oublié',
        'reinitialiser' => 'Nouveau mot de passe',
    ];

    public function __construct(
        private string $formulaire,
        private string $erreur = '',
        private string $email = '',
        private string $message = '',
        private string $jeton = ''
    ) {
    }

    protected function titre(): string
    {
        return self::TITRES[$this->formulaire] . ' – ' . SITE_NOM;
    }

    // Texte du bouton d'envoi
    private function bouton(): string
    {
        return match ($this->formulaire) {
            'oublie' => 'Recevoir un lien',
            'reinitialiser' => 'Changer le mot de passe',
            default => self::TITRES[$this->formulaire],
        };
    }

    protected function contenu(): string
    {
        $avecEmail = $this->formulaire !== 'reinitialiser';
        $avecMdp = $this->formulaire !== 'oublie';
        $nouveauMdp = in_array($this->formulaire, ['inscription', 'reinitialiser'], true);
        $action = $this->formulaire === 'oublie' ? 'mot-de-passe-oublie' : $this->formulaire;
        $minimum = ControllerAuth::MDP_MINIMUM;

        ob_start(); ?>
<main class="w etroit">
  <h1><?= e(self::TITRES[$this->formulaire]) ?></h1>

  <?php if ($this->formulaire === 'inscription'): ?>
    <p>Le compte sert seulement à retrouver tes systèmes sur tous tes appareils. L’outil marche aussi sans.</p>
  <?php endif ?>

  <?php if ($this->message): ?>
    <p class="g" role="status"><strong><?= e($this->message) ?></strong></p>
  <?php endif ?>

  <?php if ($this->erreur): ?>
    <p class="bad" role="alert"><strong><?= e($this->erreur) ?></strong></p>
  <?php endif ?>

  <form method="post" action="<?= e(url($action)) ?>" class="formulaire">
    <?= champCsrf() ?>

    <?php if ($this->jeton): ?>
      <input type="hidden" name="jeton" value="<?= e($this->jeton) ?>">
    <?php endif ?>

    <?php if ($avecEmail): ?>
      <label>
        Email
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

    <?php if ($nouveauMdp): ?>
      <label>
        Mot de passe (<?= $minimum ?> caractères au moins)
        <input
          type="password"
          name="mot_de_passe"
          autocomplete="new-password"
          minlength="<?= $minimum ?>"
          required
        >
      </label>
      <label>
        Confirme le mot de passe
        <input type="password" name="confirmation" autocomplete="new-password" required>
      </label>
    <?php elseif ($avecMdp): ?>
      <label>
        Mot de passe
        <input type="password" name="mot_de_passe" autocomplete="current-password" required>
      </label>
    <?php endif ?>

    <button class="go"><?= e($this->bouton()) ?></button>
  </form>

  <?php if ($this->formulaire === 'connexion'): ?>
    <p><a href="<?= e(url('mot-de-passe-oublie')) ?>">Mot de passe oublié</a></p>
    <p>
      Pas encore de compte ?
      <a href="<?= e(url('inscription')) ?>">Créer un compte</a>
    </p>
  <?php elseif ($this->formulaire === 'inscription'): ?>
    <p>
      Déjà un compte ?
      <a href="<?= e(url('connexion')) ?>">Se connecter</a>
    </p>
    <p class="mut">
      Ce que nous gardons est expliqué dans la
      <a href="<?= e(url('confidentialite')) ?>">page Confidentialité</a>.
    </p>
  <?php endif ?>
</main>
<?php
        return ob_get_clean();
    }
}
