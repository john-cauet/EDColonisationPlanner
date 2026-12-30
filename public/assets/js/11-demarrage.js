// 11. DÉMARRAGE : charge les systèmes enregistrés, puis affiche l'accueil ou la page demandée.
const start = () => {
  let ouvert;
  try {
    const q = JSON.parse(localStorage.getItem(KEY)) || {};
    // at = 0 : l'ancien système d'exemple, jamais modifié. On ne le garde pas.
    for (const n in q.lib) if (ok(q.lib[n]) && q.lib[n].at) LIB[n] = clean(q.lib[n]);
    ouvert = LIB[q.cur];
  } catch {}
  // page actualisée avec un système ouvert (adresse en #plan, #vue…) : on le rouvre
  const page = pageDemandee();
  if (page !== 'charger' && ouvert) S = ouvert;
  draw();
  show(page, false);
};
start();
demarrerCompte();
