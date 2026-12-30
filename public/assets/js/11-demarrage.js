// 11. DÉMARRAGE : charge les systèmes enregistrés, puis affiche la page.
const DEMO2 = () => {
  const d = DEMO(),
    X = {
      0: { k: 'st' },
      1: { k: 'hmc', bio: 1, ls: 2090 },
      2: { k: 'hmc', tl: 1, ls: 2937 },
      3: { k: 'hmc', tl: 1, ls: 2937 },
      4: { k: 'ri', ls: 3586 },
      5: { k: 'ib', ls: 3584 },
      6: { k: 'ib', vol: 1, ls: 5182 },
      7: { k: 'ib', bio: 1, ls: 5185 },
      8: { k: 'ib', bio: 1, ls: 6789 },
    };
  d.bodies.forEach((b, i) => Object.assign(b, X[i]));
  d.id64 = 908553556642;
  return d;
};
const start = () => {
  try {
    const q = JSON.parse(localStorage.getItem(KEY));
    for (const n in q.lib) if (ok(q.lib[n])) LIB[n] = q.lib[n];
    S = LIB[q.cur];
  } catch {}
  for (const n in LIB) LIB[n] = clean(LIB[n]);
  S = clean(ok(S) ? S : DEMO2());
  LIB[S.name] = S;
  show('vue');
  draw();
};
start();
demarrerCompte();
