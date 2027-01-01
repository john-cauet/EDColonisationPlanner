<?php
// Le HTML de l'outil. Les zones vides (id=…) sont remplies par le JavaScript.
// Accueil : la section « home ». Les éléments .when-open n'apparaissent que si un système est ouvert (body.has-system).
?>
<header class="w when-open">
  <div class="row">
    <h1><?= e(tr('Planificateur de colonisation')) ?></h1>
    <div class="row">
      <select id="sys" aria-label="<?= e(tr('Systèmes enregistrés')) ?>"></select>
      <button class="go" id="goLoad"><?= e(tr('Charger un système')) ?></button>
      <button id="undo"><?= e(tr('Annuler')) ?></button>
    </div>
  </div>
  <input id="name" aria-label="<?= e(tr('Nom personnalisé du système')) ?>" maxlength="80" />
  <small id="realName" class="real-name"></small>
</header>
<div class="pts when-open">
  <div>
    <span class="t"><?= e(tr('Points T2')) ?></span>
    <div>
      <b id="n2"></b>
      <br />
      <span><?= e(tr('maintenant')) ?></span>
    </div>
    <div>
      <b id="e2"></b>
      <br />
      <span><?= e(tr('fin du plan')) ?></span>
    </div>
  </div>
  <div>
    <span class="t"><?= e(tr('Points T3')) ?></span>
    <div>
      <b id="n3"></b>
      <br />
      <span><?= e(tr('maintenant')) ?></span>
    </div>
    <div>
      <b id="e3"></b>
      <br />
      <span><?= e(tr('fin du plan')) ?></span>
    </div>
  </div>
</div>
<div id="verdict" class="when-open">
  <div class="w">
    <strong id="v1" role="status"></strong>
    <span id="v2"></span>
  </div>
</div>
<div id="sysE" class="when-open" hidden></div>
<nav class="when-open">
  <div class="w" role="tablist" id="tabs">
    <button role="tab" data-tab="system"><?= e(tr('Système')) ?></button>
    <button role="tab" data-tab="plan"><?= e(tr('Plan')) ?></button>
    <button role="tab" data-tab="optimizer"><?= e(tr('Optimiser')) ?></button>
    <button role="tab" data-tab="stations"><?= e(tr('Stations')) ?></button>
    <button role="tab" data-tab="planets"><?= e(tr('Planètes')) ?></button>
    <button role="tab" data-tab="systems"><?= e(tr('Mes systèmes')) ?></button>
  </div>
</nav>
<main class="w">
  <section id="home">
    <h1><?= e(tr('Planificateur de colonisation')) ?></h1>
    <p><?= e(tr('Cherche un système d’Elite Dangerous pour préparer sa colonisation : points T2 et T3, bonus des planètes et économies des stations.')) ?></p>
    <form id="search" class="search" role="search">
      <input
        id="dq"
        type="search"
        aria-label="<?= e(tr('Nom du système')) ?>"
        placeholder="<?= e(tr('Nom du système')) ?>"
        autocomplete="off"
        spellcheck="false"
        required
        autofocus
      />
      <button class="go"><?= e(tr('Chercher')) ?></button>
    </form>
    <div class="row">
      <button id="mySystems"><?= e(tr('Mes systèmes')) ?></button>
      <a class="btn secondary" href="<?= e(url('guide')) ?>"><?= e(tr('Mini guide')) ?></a>
    </div>
    <p id="ioMsg" role="status"></p>
    <div id="hits"></div>
    <div id="lAccount"></div>
    <div id="recent"></div>
    <details>
      <summary class="expand"><?= e(tr('Importer un plan ou un fichier')) ?></summary>
      <div class="stack">
        <label>
          <?= e(tr('Coller ici')) ?>
          <textarea
            id="paste"
            placeholder="<?= e(tr('Résultat Spansh, export Raven Colonial, ou plan copié depuis cet outil')) ?>"
          ></textarea>
        </label>
        <label>
          <?= e(tr('Ou choisir un fichier')) ?>
          <input type="file" id="file" accept=".json,.txt,application/json" />
        </label>
      </div>
    </details>
    <div class="intro">
      <h2><?= e(tr('Ce que fait l’outil')) ?></h2>
      <p><?= e(tr('{site} est un planificateur gratuit de colonisation de systèmes pour Elite Dangerous. Il s’utilise dans le navigateur, sans compte obligatoire.', ['site' => SITE_NAME])) ?></p>
      <ul>
        <li><?= e(tr('Il calcule quoi construire et dans quel ordre, selon tes priorités : bonus, score, population ou économie.')) ?></li>
        <li><?= e(tr('Il suit les points T2 et T3 à chaque étape et signale celles qui sont bloquées.')) ?></li>
        <li><?= e(tr('Il estime l’économie de chaque station, avec les bonus des planètes, les liens forts et les liens faibles.')) ?></li>
        <li><?= e(tr('Il montre les services qui manquent, comme le chantier naval ou l’équipement, et comment les débloquer.')) ?></li>
        <li><?= e(tr('Il charge les planètes d’un système depuis Spansh et importe les plans de Raven Colonial.')) ?></li>
      </ul>
    </div>
    <?php if (donationLink() !== ''): ?>
      <p class="mut">
        <?= e(tr('Cet outil est gratuit. Tu peux aider à payer l’hébergement et le développement.')) ?>
        <a href="<?= e(donationLink()) ?>" target="_blank" rel="noopener"><?= e(tr('Faire un don')) ?></a>
      </p>
    <?php endif ?>
  </section>
  <section id="system" hidden>
    <p id="notice" role="status"></p>
    <div class="row spread">
      <h2><?= e(tr('Vue du système')) ?></h2>
      <label class="chk">
        <input type="checkbox" id="vOnly" />
        <span><?= e(tr('Seulement les planètes avec des structures')) ?></span>
      </label>
    </div>
    <div class="lg" id="vLeg"></div>
    <div id="map"></div>
  </section>
  <section id="plan" hidden>
    <div class="row add">
      <label>
        <?= e(tr('Ajouter une structure')) ?>
        <select id="aT"></select>
      </label>
      <label class="width-200">
        <?= e(tr('Corps')) ?>
        <select id="aB"></select>
      </label>
      <button class="go" id="aGo"><?= e(tr('Ajouter')) ?></button>
      <p id="aI" class="mut full-row"></p>
    </div>
    <div class="grid">
      <div>
        <div class="row spread-tight">
          <h2><?= e(tr('Ordre de construction')) ?></h2>
          <button id="auto"><?= e(tr('Trouver le meilleur ordre')) ?></button>
        </div>
        <div class="it hd">
          <span></span>
          <span><?= e(tr('État')) ?></span>
          <span><?= e(tr('Structure')) ?></span>
          <span><?= e(tr('Corps')) ?></span>
          <span><?= e(tr('Points')) ?></span>
          <span><?= e(tr('Solde T2 / T3')) ?></span>
          <span></span>
        </div>
        <div id="list"></div>
      </div>
      <aside>
        <h2 class="bottom-10"><?= e(tr('Système')) ?></h2>
        <div class="st" id="stats"></div>
      </aside>
    </div>
  </section>
  <section id="optimizer" hidden>
    <h2><?= e(tr('Remplir le système automatiquement')) ?></h2>
    <p>
      <?= e(tr('Choisis ce qui compte le plus. L’outil garde ce qui est déjà construit et remplace tout ce qui est prévu. Il évite de mettre deux grands ports sur la même planète, car un seul reçoit les liens forts.')) ?>
    </p>
    <div class="prio" id="prio">
      <label>
        <span class="r"><?= e(tr('1re priorité')) ?></span>
        <select id="p0"></select>
        <small id="h0"></small>
      </label>
      <label>
        <span class="r"><?= e(tr('2e priorité')) ?></span>
        <select id="p1"></select>
        <small id="h1"></small>
      </label>
      <label>
        <span class="r"><?= e(tr('3e priorité')) ?></span>
        <select id="p2"></select>
        <small id="h2"></small>
      </label>
    </div>
    <p class="mut">
      <?= e(tr('La 2e priorité peut coûter au plus 3 % de la première, et la 3e au plus 3 % des deux autres. Au-delà d’une certaine valeur, une statistique n’a plus d’effet connu en jeu.')) ?>
    </p>
    <div id="two">
      <label>
        <span><?= e(tr('Économie principale du système')) ?></span>
        <select id="e0"></select>
      </label>
      <label>
        <span><?= e(tr('Économie secondaire')) ?></span>
        <select id="e1"></select>
      </label>
    </div>
    <label class="chk">
      <input type="checkbox" id="high" />
      <span>
        <?= e(tr('Haute sécurité obligatoire')) ?>
        <small id="highI" class="block"></small>
      </span>
    </label>
    <label class="chk">
      <input type="checkbox" id="nomil" />
      <span>
        <?= e(tr('Sans structures militaires')) ?>
        <small class="block">
          <?= e(tr('La sécurité vient des stations de communication, relais et installations gouvernementales. Elle monte moins haut.')) ?>
        </small>
      </span>
    </label>
    <label class="chk">
      <input type="checkbox" id="solo" />
      <span>
        <?= e(tr('Un seul port par planète')) ?>
        <small class="block">
          <?= e(tr('Sol et orbite confondus, petits avant-postes compris. Conseil du Mega Guide.')) ?>
        </small>
      </span>
    </label>
    <label class="chk">
      <input type="checkbox" id="quota" />
      <span>
        <?= e(tr('Respecter les valeurs utiles')) ?>
        <small class="block">
          <?= e(tr('Dépasser une valeur utile ne rapporte rien : le calcul préfère alors la population, le score et l’économie des ports.')) ?>
        </small>
      </span>
    </label>
    <label class="chk">
      <input type="checkbox" id="pir" />
      <span><?= e(tr('Autoriser les structures pirates')) ?></span>
    </label>
    <div class="row">
      <button class="go" id="run"><?= e(tr('Calculer')) ?></button>
      <span id="prog" role="status"></span>
    </div>
    <div id="res"></div>
  </section>
  <section id="stations" hidden>
    <h2><?= e(tr('Économies des stations')) ?></h2>
    <div class="row spaced" id="ecoNow"></div>
    <div id="ecoL"></div>
    <p class="mut">
      <?= e(tr('Avec deux économies, une station échange les marchandises des deux. Ses deux premières économies ne se gênent plus depuis la mise à jour 4.2.0.1, mais une 3e ou une 4e forte peut réduire leur stock. L’économie du système est une estimation, juste sur 3 systèmes réels sur 4.')) ?>
    </p>
    <h2 class="top-22"><?= e(tr('Services en fin de plan')) ?></h2>
    <div class="scroll"><table class="sv" id="svT"></table></div>
    <details id="svD">
      <summary class="expand"><?= e(tr('Débloquer un service manquant')) ?></summary>
      <div id="svO" class="stack"></div>
    </details>
  </section>
  <section id="planets" hidden>
    <h2><?= e(tr('Planètes et bonus')) ?></h2>
    <p>
      <?= e(tr('« Port colonie ici » donne l’économie de départ d’un Coriolis, d’un Orbis, d’un port planétaire ou d’un avant-poste civil ou commercial construit sur ce corps. Les bonus s’ajoutent à chaque structure du même corps qui fournit cette économie.')) ?>
    </p>
    <div class="row">
      <label>
        <?= e(tr('Réserves du système')) ?>
        <select id="rsv">
          <option value="pristine"><?= e(tr('Vierges')) ?></option>
          <option value="major"><?= e(tr('Majeures')) ?></option>
          <option value="common"><?= e(tr('Communes')) ?></option>
          <option value="low"><?= e(tr('Faibles')) ?></option>
          <option value="depleted"><?= e(tr('Épuisées')) ?></option>
        </select>
      </label>
      <p id="sysB" class="width-300"></p>
    </div>
    <p class="mut">
      <?= e(tr('Spansh ne connaît pas les emplacements. Au sol, ils sont calculés avec la formule de la communauté. En orbite, l’outil met 1 par défaut : corrige avec la carte du système en jeu.')) ?>
    </p>
    <div>
      <div class="bo bh">
        <span><?= e(tr('Corps')) ?></span>
        <span><?= e(tr('Orbital')) ?></span>
        <span><?= e(tr('Au sol')) ?></span>
        <span><?= e(tr('Port colonie ici')) ?></span>
        <span><?= e(tr('Bonus des liens forts')) ?></span>
      </div>
      <div id="bodies"></div>
    </div>
    <div class="row"><button id="bAdd"><?= e(tr('Ajouter un corps')) ?></button></div>
  </section>
  <section id="systems" hidden>
    <h2><?= e(tr('Mes systèmes')) ?></h2>
    <p id="lWhere"></p>
    <div class="row">
      <button class="go" id="lNew"><?= e(tr('Ajouter un système')) ?></button>
      <button id="copy"><?= e(tr('Copier mon plan')) ?></button>
      <button id="lAll"><?= e(tr('Tout exporter')) ?></button>
      <button id="lImp"><?= e(tr('Importer un fichier')) ?></button>
      <input type="file" id="lFile" accept=".json,.txt,application/json" multiple hidden />
    </div>
    <p id="lMsg" role="status"></p>
    <div id="lAsk"></div>
    <div id="lst"></div>
  </section>
  <section id="review" hidden>
    <div id="found"></div>
    <p id="fMsg" role="status"></p>
  </section>
</main>
<noscript>
  <p class="w flash"><?= e(tr('Cet outil a besoin de JavaScript.')) ?></p>
</noscript>
