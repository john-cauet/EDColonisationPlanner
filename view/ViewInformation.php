<?php
declare(strict_types=1);

// Pages de texte : à propos, confidentialité, mentions légales, page introuvable.
// Les longs textes sont dans view/texts/, un dossier par langue.
class ViewInformation extends View
{
    private const TITLES = [
        'guide' => 'Mini guide',
        'about' => 'À propos et licence',
        'privacy' => 'Confidentialité',
        'legal-notice' => 'Mentions légales',
        'not-found' => 'Page introuvable',
    ];

    public function __construct(private string $page)
    {
    }

    protected function title(): string
    {
        return tr(self::TITLES[$this->page]) . ' – ' . SITE_NAME;
    }

    protected function description(): string
    {
        return $this->page === 'guide'
            ? tr('Guide pour planifier la colonisation d’un système d’Elite Dangerous : étapes, points T2 et T3, liens forts et faibles.')
            : tr(self::TITLES[$this->page]);
    }

    protected function path(): ?string
    {
        return $this->page === 'not-found' ? null : $this->page;
    }

    // Affiche une valeur de env.php, ou un rappel bien visible si elle est vide.
    private function info(string $value): string
    {
        return $value !== '' ? nl2br(e($value)) : '<strong class="bad">[' . e(tr('À COMPLÉTER dans env.php')) . ']</strong>';
    }

    protected function content(): string
    {
        ob_start(); ?>
<main class="w narrow prose">
  <h1><?= e(tr(self::TITLES[$this->page])) ?></h1>
<?php if ($this->page === 'not-found'): ?>
  <p>
    <?= e(tr('Cette page n’existe pas.')) ?>
    <a href="<?= e(url()) ?>"><?= e(tr('Retour à l’outil')) ?></a>
  </p>
<?php else: ?>
  <?php require __DIR__ . '/texts/' . language() . '/' . $this->page . '.php' ?>
<?php endif ?>
</main>
<?php
        return ob_get_clean();
    }
}
