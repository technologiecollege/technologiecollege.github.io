// Ce qui est propre au mBot dans la page : commandes, graphique et suivi. Le reste est dans ../blocs/atelier.js.
const SIGNAUX = {
  bouton: {nom: 'Bouton appuyé', etat: x => x.bouton ? 'oui' : ''}, touche: {nom: 'Touche appuyée', etat: x => ({haut: '↑', bas: '↓', gauche: '←', droite: '→'}[x.touche] || '')},
  proche: {nom: 'Obstacle < 15 cm', etat: x => x.distance < 15 ? 'oui' : ''},
  lg: {nom: 'Gauche voit noir', etat: x => x.lg ? 'oui' : ''}, ld: {nom: 'Droit voit noir', etat: x => x.ld ? 'oui' : ''},
  mouvement: {nom: 'Mouvement', etat: x => x.mouvement}, bip: {nom: 'Bip', etat: x => x.bip ? 'marche' : ''}
};
const ACTIVITE = (() => {
  const $ = i => document.getElementById(i);
  const TOUCHES = [['gauche', '←'], ['haut', '↑'], ['bas', '↓'], ['droite', '→']], CHOIX = {piste: 'Piste à suivre', salle: 'Pièce vide', arrivee: 'Ligne d’arrivée', carre: 'Repères au sol'};
  let retour = false, terrain = 'piste', tenue = false;
  const depart = X => X?.commandes.includes('terrain') ? terrain === 'piste' ? PISTE : {terrain, x: terrain === 'carre' ? 70 : 25, y: terrain === 'carre' ? 28 : 50, a: 0} : X?.commandes.includes('sens') && retour ? RETOUR : X?.depart || PISTE;
  return {
    cle: 'techno-mbot', version: 1, accroche: 'Un robot à programmer, trois niveaux', noms: false,
    demo: {main: [suivreLigne(si({l: [{s: 'lg', n: true}, {s: 'ld'}], op: 'et'}, [rouler('droite', 30)]))]},
    depart,
    lignes(X) {
      const c = X?.commandes || [], q = X?.capteurs || [];
      return [...(c.includes('bouton') ? ['bouton'] : []), ...(c.includes('telecommande') ? ['touche'] : []), 'proche', ...(depart(X).terrain === 'piste' ? ['lg', 'ld'] : []), 'mouvement', ...(X?.palette?.includes('bip') ? ['bip'] : [])];
    },
    commandes(X, m) {
      const c = X ? X.commandes : [];
      const B = {bouton: '<button class="tele" data-c="bouton">Bouton du robot</button>', carton: `<button data-c="carton">${m?.cartons.length ? 'Retirer le carton' : 'Poser un carton devant'}</button>`,
        sens: `<button data-c="sens">${retour ? 'Partir avec des virages à droite' : 'Partir avec des virages à gauche'}</button>`,
        telecommande: `<div class="touches" role="group" aria-label="Télécommande">${TOUCHES.map(([k, t]) => `<button class="tele" data-touche="${k}" aria-label="Touche ${k}">${t}</button>`).join('')}<span>Garde la touche appuyée.</span></div>`,
        terrain: `<label for="terrain">Terrain <select id="terrain">${Object.entries(CHOIX).map(([k, t]) => `<option value="${k}" ${k === terrain ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`,
        compteur: '<span class="valeur">Variable compteur : <b id="v-compteur"></b></span>'};
      return c.map(k => B[k]).join('') + `<dl class="direct"><div><dt>Distance</dt><dd id="v-distance"></dd></div>${!X || depart(X).terrain === 'piste' || depart(X).terrain === 'arrivee' ? '<div><dt>Capteur gauche</dt><dd id="v-lg"></dd></div><div><dt>Capteur droit</dt><dd id="v-ld"></dd></div>' : ''}</dl>`;
    },
    direct(m) {
      const mettre = (i, t) => { const e = $(i); if (e) e.textContent = t; };
      mettre('v-distance', m.distance >= 400 ? 'rien' : Math.round(m.distance) + ' cm'); mettre('v-lg', m.lg ? 'noir' : 'blanc'); mettre('v-ld', m.ld ? 'noir' : 'blanc'); mettre('v-compteur', m.compteur);
    },
    reglage(champ, m, o) { if (champ.id === 'terrain' && champ.value !== terrain) { terrain = champ.value; o.remettre(); } },
    // Les touches de la télécommande restent actives tant qu'on les tient.
    presse(d, o) { if (d.touche) { tenue = true; o.agir(m => m.tenir(d.touche)); } },
    relache(m) { if (tenue) m.lacher(); },
    geste(d, {agir, dire, commandes, remettre, monde, redessiner}) {
      if (d.touche) { if (!tenue) agir(m => m.tenir(d.touche, 1)); tenue = false; }
      else if (d.c === 'bouton') agir(m => { m.appuyer(); dire('Appui sur le bouton du robot.'); });
      else if (d.c === 'sens') { retour = !retour; remettre(); dire('Le robot est tourné dans l’autre sens.'); }
      else if (d.c === 'carton') {
        const m = monde();
        if (m.cartons.length) { m.cartons = []; m.mesurer(); dire('Le carton est retiré.'); }
        else dire(m.poser() ? 'Un carton est posé devant le robot.' : 'Il n’y a pas la place de poser un carton devant le robot.', !m.cartons.length);
        redessiner(); commandes();
      }
    },
    suivre({m, essai, fini}, o) {
      if (m.t % .3 < PAS) this.direct(m);
      if (!m.vu && m.distance < 20 && !m.mouvement && m.hist.some(h => h.mouvement)) { m.vu = true; o.fait(); }
      if (o.mission?.releve && !essai && !m.note && (fini && m.immobile || m.panne)) {
        m.note = true; let duree; parcourir(o.programme, b => { if (b.m) duree = b.s; });
        o.noter([duree + ' s', cm(parcouru(m)), dansZone(m) ? 'Oui' : 'Non']);
      }
    },
    schema: () => `<svg class="schema" viewBox="0 0 640 230" role="img" aria-label="Le robot vu de dessus et ses éléments"><g transform="translate(300 118) scale(2.3)">${Scene.robot()}</g>
      ${[['Capteur à ultrasons', 'mesure la distance', 535, 40, 418, 98], ['Suiveur de ligne', 'sous le robot', 535, 176, 400, 130], ['LED de couleur', '', 105, 40, 326, 94], ['Bouton', '', 105, 118, 306, 118], ['Moteurs et roues', '', 105, 196, 268, 182]].map(([t, s, x, y, a, b]) => `<path d="M${x} ${y}L${a} ${b}" stroke="#ffd137" stroke-width="3"/><circle cx="${a}" cy="${b}" r="4" fill="#ffd137"/><rect x="${x - 98}" y="${y - (s ? 26 : 17)}" width="196" height="${s ? 50 : 34}" rx="8" fill="#14183d"/><text x="${x}" y="${y + (s ? -4 : 6)}" font-weight="600">${t}</text>${s ? `<text x="${x}" y="${y + 15}" font-size="14">${s}</text>` : ''}`).join('')}</svg>`
  };
})();
