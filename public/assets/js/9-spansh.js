// 9. RECHERCHE : cherche un système par son nom.
// Recherche Spansh. Le navigateur n'a pas le droit d'appeler spansh.co.uk : c'est notre serveur (ControllerSpansh) qui le fait.
const api = async q => {
  const r = await fetch(BASE_URL + 'api/spansh?' + q);
  let j;
  try {
    j = JSON.parse((await r.text()).replace(/"id64":\s*(\d{16,})/g, '"id64":"$1"'));
  } catch {
    throw Error(tr('Le serveur a renvoyé une réponse illisible.'));
  }
  if (j.error) throw Error(j.error);
  return j;
};
const getDump = async id => {
  $('ioMsg').textContent = tr('Téléchargement depuis Spansh…');
  try {
    load(JSON.stringify(await api('id=' + id)));
  } catch (e) {
    $('ioMsg').textContent = e.message;
  }
};
$('hits').onclick = e => {
  const id = e.target.dataset.id;
  if (id) getDump(id);
};
$('search').onsubmit = async e => {
  e.preventDefault();
  const q = $('dq').value.trim();
  if (!q) return;
  $('ioMsg').textContent = tr('Recherche…');
  $('hits').innerHTML = '';
  try {
    const l = ((await api('q=' + encodeURIComponent(q))).min_max || []).filter(x => /^\d+$/.test(x.id64)),
      x = l.find(x => x.name.toLowerCase() === q.toLowerCase());
    if (x) await getDump(x.id64);
    else {
      hits(l);
      $('ioMsg').textContent = '';
    }
  } catch (e) {
    $('ioMsg').textContent = e.message;
  }
};
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(JSON.stringify({ app: 'colonisation', plan: S }));
    notify(tr('Plan copié.'));
  } catch {
    notify(tr('Copie impossible ici. Utilise « Exporter ».'));
  }
};
