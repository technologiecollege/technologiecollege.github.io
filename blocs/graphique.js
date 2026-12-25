// Le graphique des données au cours du temps. Chaque activité décrit ses lignes dans SIGNAUX : nom, et etat(mesure) qui donne
// '' (rien), 'oui' (signal reçu), 'marche' (ordre en cours) ou un mot à écrire sur la barre.
function chronogramme(m, lignes, duree) {
  const h = m.hist, fin = duree || Math.max(20, m.t), debut = Math.max(0, m.t - 40, duree ? 0 : fin - 40), L = 640, G = 160, H = 26, W = L - G - 18;
  const X = t => G + (t - debut) / (fin - debut) * W;
  let s = '';
  lignes.forEach((k, i) => {
    const y = 6 + i * H; let a = null, v = '';
    const clore = t => { if (v) { const x1 = X(Math.max(a, debut)), l = Math.max(2, X(t) - x1); s += `<rect x="${x1.toFixed(1)}" y="${y + 3}" width="${l.toFixed(1)}" height="${H - 8}" class="${v}"/>${l > 46 && v !== 'oui' && v !== 'marche' ? `<text x="${(x1 + l / 2).toFixed(1)}" y="${y + 17}" text-anchor="middle" class="sur">${v}</text>` : ''}`; } };
    s += `<text x="0" y="${y + 17}">${SIGNAUX[k].nom}</text><path d="M${G} ${y + H - 4}H${L - 18}" class="base"/>`;
    for (const x of h) { if (x.t < debut) continue; const e = SIGNAUX[k].etat(x); if (e !== v) { clore(x.t); v = e; a = x.t; } }
    clore(m.t);
  });
  const bas = 6 + lignes.length * H, pas = 5;
  for (let t = Math.ceil(debut / pas) * pas; t <= fin; t += pas) s += `<path d="M${X(t).toFixed(1)} 4V${bas}" class="grille"/><text x="${X(t).toFixed(1)}" y="${bas + 14}" text-anchor="middle" class="temps">${t} s</text>`;
  if (m.panne) s += `<path d="M${X(m.t).toFixed(1)} 2V${bas}" class="panne"/><text x="${X(m.t) + 6}" y="16" class="panne-t">${m.panne.split(' :')[0]}</text>`;
  return `<svg viewBox="0 0 ${L} ${bas + 20}" role="img" aria-label="Graphique des données au cours du temps">${s}</svg>`;
}
