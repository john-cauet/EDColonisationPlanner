<p>
  This tool helps you plan the colonisation of a system in Elite Dangerous. It is free and has no
  ads.
</p>
<h2>Sources</h2>
<p>
  The structure data and some of the rules come from <a href="https://github.com/njthomson/RavenColonialWeb">Raven Colonial</a>, created by CMDR
  Grinning2001 and released under the GPL v3 licence. They have been adapted and translated.
</p>
<p>
  Other rules come from the <em>Elite Dangerous Colonization Mega Guide</em> by CMDR Mechan and
  contributors, under the <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.en">CC BY-SA 4.0</a> licence.
</p>
<p>
  System information comes from <a href="https://spansh.co.uk/">Spansh</a>.
</p>
<h2>Licence</h2>
<p>
  The code of this site is free software, under the <a href="https://www.gnu.org/licenses/gpl-3.0.html">GNU GPL v3</a> licence.
  Source code:
  <?php if (SOURCE_URL !== ''): ?>
    <a href="<?= e(SOURCE_URL) ?>"><?= e(SOURCE_URL) ?></a>
  <?php else: ?>
    <?= $this->info('') ?>
  <?php endif ?>
</p>
<p>
  Calculations use javascript-lp-solver (public domain). The Saira and Inter fonts are under the SIL
  OFL 1.1 licence.
</p>
<h2>Limits</h2>
<p>
  Frontier doesn’t publish all the rules of the game. Some results, such as the system economy or
  the high security threshold, are estimates.
</p>
