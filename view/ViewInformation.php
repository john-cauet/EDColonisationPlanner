<?php
declare(strict_types=1);

// Pages de texte : à propos, confidentialité, mentions légales, page introuvable.
// Les longs textes sont dans view/textes/, un dossier par langue.
class ViewInformation extends View
{
    private const TITRES = [
        'guide' => 'Mini guide',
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
        return tr(self::TITRES[$this->page]) . ' – ' . SITE_NOM;
    }

    protected function description(): string
    {
        return $this->page === 'guide'
            ? tr('Guide pour planifier la colonisation d’un système d’Elite Dangerous : étapes, points T2 et T3, liens forts et faibles.')
            : tr(self::TITRES[$this->page]);
    }

    protected function chemin(): ?string
    {
        return $this->page === 'introuvable' ? null : $this->page;
    }

    // Affiche une valeur de env.php, ou un rappel bien visible si elle est vide.
    private function info(string $valeur): string
    {
        return $valeur !== '' ? nl2br(e($valeur)) : '<strong class="bad">[' . e(tr('À COMPLÉTER dans env.php')) . ']</strong>';
    }

    protected function contenu(): string
    {
        ob_start(); ?>
<main class="w etroit texte">
  <h1><?= e(tr(self::TITRES[$this->page])) ?></h1>
<?php if ($this->page === 'introuvable'): ?>
  <p>
    <?= e(tr('Cette page n’existe pas.')) ?>
    <a href="<?= e(url()) ?>"><?= e(tr('Retour à l’outil')) ?></a>
  </p>
<?php else: ?>
  <?php require __DIR__ . '/textes/' . langue() . '/' . $this->page . '.php' ?>
<?php endif ?>
</main>
<?php
        return ob_get_clean();
    }
}
