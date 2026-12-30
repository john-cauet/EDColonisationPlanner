<p>Cinq étapes pour passer d’un nom de système à un plan de construction.</p>
<ol class="etapes">
  <li>
    <strong>Cherche ton système</strong>
    <p>Écris son nom sur l’accueil. L’outil récupère ses planètes auprès de Spansh.</p>
  </li>
  <li>
    <strong>Indique ce qui existe déjà</strong>
    <p>Si Spansh connaît des structures, vérifie leur type et coche le port principal : c’est la première station du système. Si le système est vide, choisis le type du port principal en haut de l’onglet Plan.</p>
  </li>
  <li>
    <strong>Vérifie les emplacements</strong>
    <p>Dans l’onglet Planètes, compare les nombres avec la carte du système en jeu et corrige-les. C’est l’étape la plus importante : Spansh ne connaît pas les emplacements, et un mauvais nombre fausse tout le plan.</p>
  </li>
  <li>
    <strong>Lance le calcul</strong>
    <p>Dans l’onglet Optimiser, choisis tes priorités et l’économie voulue, puis clique sur « Calculer ». Un grand système peut prendre environ une minute.</p>
  </li>
  <li>
    <strong>Suis le plan</strong>
    <p>Clique sur « Remplacer mon plan ». L’onglet Plan donne l’ordre de construction. Passe chaque structure de « Prévu » à « Construit » au fur et à mesure.</p>
  </li>
</ol>
<p><a class="btn" href="<?= e(url()) ?>">Ouvrir l’outil</a></p>
<h2>Comprendre les points T2 et T3</h2>
<ul>
  <li>Une structure T1 ne coûte aucun point et rapporte des points T2.</li>
  <li>Une structure T2 coûte des points T2 et rapporte des points T3.</li>
  <li>Une structure T3 coûte des points T3.</li>
</ul>
<p>Les ports T2 et T3 coûtent de plus en plus cher. On les compte ensemble, sans le port principal :</p>
<div class="scroll">
  <table>
    <tr><th>Port numéro</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>
    <tr><td>S’il est T2 (points T2)</td><td>3</td><td>3</td><td>5</td><td>7</td><td>9</td></tr>
    <tr><td>S’il est T3 (points T3)</td><td>6</td><td>6</td><td>12</td><td>18</td><td>24</td></tr>
  </table>
</div>
<h2>Liens forts et liens faibles</h2>
<p>Les structures d’une planète renforcent surtout le plus grand port de cette planète : ce sont les liens forts. Elles aident un peu les ports du reste du système : ce sont les liens faibles. C’est pour ça que l’outil évite deux grands ports sur la même planète.</p>
<h2>Retrouver ses systèmes</h2>
<p>Tout est enregistré automatiquement dans ton navigateur. Avec un compte, tu retrouves tes systèmes sur tous tes appareils. Tu peux aussi les exporter dans un fichier depuis « Mes systèmes ».</p>
