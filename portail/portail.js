// Ce qui est propre au portail dans la page : commandes, graphique et suivi. Le reste est dans ../blocs/atelier.js.
const oui = k => x => x[k] ? 'oui' : '', marche = k => x => x[k] !== 'eteindre' ? 'marche' : '';
const SIGNAUX = {
  telecommande: {nom: 'Télécommande', etat: oui('telecommande')}, pieton: {nom: 'Bouton piéton', etat: oui('pieton')}, code: {nom: 'Code tapé', etat: oui('code')},
  occupe: {nom: 'Passage occupé', etat: oui('occupe')}, ouvert: {nom: 'Portail ouvert', etat: oui('ouvert')}, ferme: {nom: 'Portail fermé', etat: oui('ferme')},
  moteur: {nom: 'Moteur', etat: x => ({ouvrir: 'ouvre', fermer: 'ferme'}[x.moteur] || '')}, feu: {nom: 'Feu', etat: marche('feu')}, lampe: {nom: 'Lampe', etat: marche('lampe')}, alarme: {nom: 'Alarme', etat: marche('alarme')}
};
const ACTIVITE = (() => {
  const $ = i => document.getElementById(i);
  let saisie = '';
  return {
    cle: 'techno-portail', version: 2, accroche: 'Un portail à programmer, trois niveaux',
    demo: {main: [toujours(jus('telecommande'), feu('clignoter'), ...ouvrir(), att(3), ...fermerSur(), feu('eteindre'))]},
    depart(X, m) { saisie = ''; return {lum: X && !X.commandes.includes('lumiere') ? 90 : m?.lum ?? 90}; },
    lignes(X) {
      const c = X?.commandes || ['tele'];
      return [...(c.includes('tele') ? ['telecommande'] : []), ...(c.includes('bpieton') ? ['pieton'] : []), ...(c.includes('digicode') ? ['code'] : []), 'occupe', 'ouvert', 'ferme', 'moteur', 'feu', ...(c.includes('lumiere') ? ['lampe'] : []), ...(c.includes('digicode') ? ['alarme'] : [])];
    },
    commandes(X, m) {
      const c = X ? X.commandes : ['tele', 'velo'], deux = c.includes('bpieton'), velo = m?.objets.some(o => o.type === 'velo'), lum = m?.lum ?? 90;
      const B = {tele: `<button class="tele" data-c="tele">${deux ? 'Bouton « Voiture »' : 'Télécommande'}</button>`, bpieton: '<button class="tele" data-c="bpieton">Bouton « Piéton »</button>', voiture: '<button data-c="voiture">Faire venir une voiture</button>', pieton: '<button data-c="pieton">Faire venir un piéton</button>', poussette: '<button data-c="poussette">Faire venir la poussette</button>', velo: `<button data-c="velo" aria-pressed="${!!velo}">${velo ? 'Retirer le vélo' : 'Mettre un vélo dans le passage'}</button>`,
        lumiere: `<label for="lum">Luminosité <input id="lum" type="range" min="0" max="100" step="5" value="${lum}"><output id="lum-v">${lum} %</output></label>`,
        digicode: `<div class="clavier" role="group" aria-label="Digicode"><output id="ecran">${saisie.padEnd(4, '·')}</output>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-chiffre="${n}">${n}</button>`).join('')}<span>Variable erreurs : <b id="v-erreurs">${m?.erreurs ?? 0}</b></span></div>`};
      return c.map(k => B[k]).join('');
    },
    direct(m) { const e = $('lum-v'), v = $('v-erreurs'); if (e) e.textContent = m.lum + ' %'; if (v) v.textContent = m.erreurs; },
    reglage(champ, m) { if (champ.id === 'lum') { m.lum = +champ.value; this.direct(m); } },
    geste(d, {agir, dire, commandes}) {
      if (d.chiffre) {
        const code = saisie + d.chiffre; saisie = code; $('ecran').textContent = code.padEnd(4, '·');
        if (code.length === 4) { agir(m => m.taper(+code)); dire(`Code ${code} envoyé.`); saisie = ''; $('ecran').textContent = code; setTimeout(() => { if (!saisie && $('ecran')) $('ecran').textContent = '····'; }, 700); }
      }
      else if (d.c === 'tele') agir(m => { m.appuyer(); dire('Appui sur la télécommande.'); });
      else if (d.c === 'bpieton') agir(m => { m.appuyerPieton(); dire('Appui sur le bouton « Piéton ».'); });
      else if (d.c === 'velo') agir(m => {
        if (m.objets.some(o => o.type === 'velo')) { m.retirer(); dire('Le vélo est parti.'); }
        else dire(m.poser() ? 'Un vélo est arrêté dans le passage.' : 'Le portail n’est pas assez ouvert pour le vélo.', !m.occupe);
        commandes();
      });
      else if (d.c) agir(m => { m.arriver(d.c); dire({voiture: 'La voiture attend l’ouverture.', pieton: 'Le piéton attend l’ouverture.', poussette: 'La personne avec la poussette attend l’ouverture.'}[d.c]); });
    },
    // Repère les cycles complets : pour la mission « Observer », et pour le tableau des mesures.
    suivre({m, essai}, o) {
      const X = o.mission;
      if (!m.mesure && m.pos > 0) m.mesure = {ouvert: null, ferme: null};
      const q = m.mesure; if (!q) return;
      if (q.ouvert === null && m.pos >= 100) q.ouvert = m.t;
      if (q.ouvert !== null && q.ferme === null && m.moteur === 'fermer') q.ferme = m.t;
      const clos = q.ferme !== null && m.pos <= 0;
      if (!clos && !m.panne) return;
      m.mesure = null;
      if (clos) o.fait();
      if (X?.releve && !essai && q.ouvert !== null) {
        let duree; parcourir(o.programme, b => { if (b.m) duree = b.s; });
        o.noter([duree + ' s', secondes((q.ferme ?? m.t) - q.ouvert), m.sortis.includes('poussette') ? 'Oui' : m.panne || m.objets.some(x => x.type === 'poussette') ? 'Non' : 'Pas testé']);
      }
    }
  };
})();
