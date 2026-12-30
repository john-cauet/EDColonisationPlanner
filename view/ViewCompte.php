<?php
declare(strict_types=1);

class ViewCompte extends View
{
    public function __construct(private int $nombre, private string $erreur = '')
    {
    }

    protected function titre(): string
    {
        return 'Mon compte – ' . SITE_NOM;
    }

    protected function contenu(): string
    {
        $creation = date('d/m/Y', strtotime($this->utilisateur['date_creation']));
        $systemes = $this->nombre . ($this->nombre > 1 ? ' systèmes enregistrés' : ' système enregistré');
        $minimum = ControllerAuth::MDP_MINIMUM;

        ob_start(); ?>
<main class="w etroit">
  <h1>Mon compte</h1>
  <p>
    <?= e($this->utilisateur['email']) ?>
    <br>
    <span class="mut">Créé le <?= e($creation) ?>, <?= e($systemes) ?></span>
  </p>
  <p><a class="btn" href="<?= e(url()) ?>">Ouvrir l’outil</a></p>

  <?php if ($this->erreur): ?>
    <p class="bad" role="alert"><strong><?= e($this->erreur) ?></strong></p>
  <?php endif ?>

  <h2>Changer de mot de passe</h2>
  <form method="post" action="<?= e(url('compte')) ?>" class="formulaire">
    <?= champCsrf() ?>
    <input type="hidden" name="action" value="mot_de_passe">
    <label>
      Mot de passe actuel
      <input type="password" name="actuel" autocomplete="current-password" required>
    </label>
    <label>
      Nouveau mot de passe (<?= $minimum ?> caractères au moins)
      <input
        type="password"
        name="mot_de_passe"
        autocomplete="new-password"
        minlength="<?= $minimum ?>"
        required
      >
    </label>
    <label>
      Confirme le nouveau mot de passe
      <input type="password" name="confirmation" autocomplete="new-password" required>
    </label>
    <button class="go">Changer le mot de passe</button>
  </form>

  <h2>Supprimer mon compte</h2>
  <p>
    Ton compte et tes systèmes sont effacés tout de suite, sans retour possible.
    Pour garder une copie, utilise d’abord « Tout exporter » dans l’onglet « Mes systèmes ».
  </p>
  <form method="post" action="<?= e(url('compte')) ?>" class="formulaire">
    <?= champCsrf() ?>
    <input type="hidden" name="action" value="supprimer">
    <label>
      Mot de passe actuel
      <input type="password" name="actuel" autocomplete="current-password" required>
    </label>
    <button class="danger">Supprimer définitivement mon compte</button>
  </form>
</main>
<?php
        return ob_get_clean();
    }
}
