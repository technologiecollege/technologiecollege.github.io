// Le catalogue. Pour ajouter une activité : copier un bloc, le remplir (theme : un nom de js/themes.js), et donner une "adresse" quand elle est prête.
const ACTIVITES = [
  {titre:'Le réseau local', theme:'reseaux', texte:'Branche les appareils, règle leurs adresses IP et dépanne le réseau de la salle.', rubrique:'simuler', niveaux:['4e'], notion:'Réseaux', duree:30, adresse:'#reseau-local', image:'reseau'},
  {titre:'Les instruments de mesure', theme:'fabrication', texte:'Manipule une règle, une équerre, un rapporteur et un pied à coulisse pour contrôler des pièces.', rubrique:'simuler', niveaux:['5e','4e','3e'], notion:'Mesure', duree:30, adresse:'instruments-mesure/', image:'mesure'},
  {titre:'L’atelier des machines', theme:'fabrication', texte:'Découvre l’imprimante 3D, la fraiseuse et la découpeuse laser, règle une fabrication et choisis la bonne machine.', rubrique:'simuler', niveaux:['5e','4e','3e'], notion:'Fabrication', duree:30, adresse:'machines/', image:'machines'},
  {titre:'Modéliser en 3D', theme:'fabrication', texte:'Découvre les logiciels de modélisation, puis reconstruis six objets en ajoutant et en enlevant des formes de base.', rubrique:'s-entrainer', niveaux:['5e','4e','3e'], notion:'Modélisation 3D', duree:45, adresse:'modelisation-3d/', image:'modele'},
  {titre:'CyberEnquête', theme:'cybersecurite', texte:'Fouille la scène de crime numérique, accède à l’ordinateur et trouve le suspect.', rubrique:'escape-games', niveaux:['4e','3e'], notion:'Cybersécurité', duree:20, adresse:'cyberenquete/', image:'enquete'},
  {titre:'CyberEscape', theme:'cybersecurite', texte:'Repère les messages piégés, passe la double authentification et protège le réseau du collège.', rubrique:'escape-games', niveaux:['5e','4e','3e'], notion:'Cybersécurité', duree:45, adresse:'cyberattaque/', image:'hamecon'},
  {titre:'Tempête sur l’archipel', theme:'reseaux', texte:'Guide un SOS d’île en île : lis les tables des routeurs et contourne le câble coupé.', rubrique:'escape-games', niveaux:['3e'], notion:'Réseaux', duree:45, adresse:'tempete-archipel/', image:'archipel'},
  {titre:'La chaîne d’énergie', theme:'energie', texte:'Découvre comment l’énergie circule dans un objet, puis complète huit chaînes d’énergie.', rubrique:'s-entrainer', niveaux:['5e','4e','3e'], notion:'Énergie', duree:30, adresse:'chaine-energie/', image:'energie'},
  {titre:'Simulateur de serre Arduino', theme:'programmation', texte:'Observe une serre connectée, puis règle son programme en blocs pour piloter le toit et la lampe.', rubrique:'simuler', niveaux:['4e','3e'], notion:'Programmation', duree:30, adresse:'serre-arduino/', image:'serre'},
  {titre:'Le portail automatisé', theme:'programmation', texte:'Choisis ton niveau, puis règle, complète ou écris en blocs le programme d’un portail coulissant.', rubrique:'simuler', niveaux:['5e','4e','3e'], notion:'Programmation', duree:45, adresse:'portail/', image:'portail'},
  {titre:'Le robot mBot', theme:'robotique', texte:'Choisis ton niveau, puis programme en blocs un robot qui évite les obstacles et suit une ligne.', rubrique:'simuler', niveaux:['5e','4e','3e'], notion:'Programmation', duree:45, adresse:'mbot/', image:'robot'},
  {titre:'Le feu tricolore', theme:'programmation', texte:'Choisis ton niveau, puis règle, complète ou écris en blocs le programme d’un feu devant un collège.', rubrique:'simuler', niveaux:['5e','4e','3e'], notion:'Programmation', duree:45, adresse:'feu-tricolore/', image:'feu'},
  {titre:'Engrenages', theme:'mouvement', texte:'Change la taille des roues et prévois la vitesse de sortie.', rubrique:'simuler', niveaux:['4e'], notion:'Mécanismes', duree:20, image:'engrenage'},
  {titre:'Les mots du réseau', theme:'reseaux', texte:'Associe chaque composant à son rôle.', rubrique:'s-entrainer', niveaux:['5e'], notion:'Réseaux', duree:10, image:'mots'},
  {titre:'Trier et filtrer des données', theme:'informatique', texte:'Retrouve l’information utile dans une table de mesures.', rubrique:'s-entrainer', niveaux:['4e'], notion:'Données', duree:15, image:'table'},
  {titre:'Alerte au collège', theme:'cybersecurite', texte:'Une enquête de cybersécurité à résoudre en équipe.', rubrique:'escape-games', niveaux:['4e','3e'], notion:'Cybersécurité', duree:50, adresse:'#alerte-college', image:'cadenas'}
];
const RUBRIQUES = {'s-entrainer':'S’entraîner', simuler:'Simuler', 'escape-games':'Escape games'};
const TYPES = {'s-entrainer':'Exercice', simuler:'Simulation', 'escape-games':'Escape game'};

{
  const $ = i => document.getElementById(i);
  const roue = (x, y, r, n, c) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${c}"/>${Array.from({length:n},(_, i)=>`<rect x="-6" y="${-r-9}" width="12" height="16" rx="2" fill="${c}" transform="rotate(${i*360/n})"/>`).join('')}<circle r="${r*.3}" fill="#14183d"/></g>`;
  const a = (n, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${DESSINS[n]}</g>`;
  const IMAGES = {
    reseau: `<path d="M70 70C80 130 130 110 150 120M230 70C220 130 170 110 150 120" stroke="#ffd137" stroke-width="6" fill="none"/>${a('poste',70,52,1.15)}${a('poste',230,52,1.15)}${a('commutateur',150,118,1.15)}`,
    mesure: `<path d="M96 60h40V38h28v22h40z" fill="#ffd137"/><path d="M40 60h220v26H40z" fill="#fff"/><path d="M52 86V60${Array.from({length:19},(_, i)=>`M${62+i*10} 60v${i%5===4?14:8}`).join('')}" stroke="#14183d" stroke-width="2.5"/><path d="M40 22h28v38H40zM74 86h22v48L74 116z" fill="#dfe3ff"/><path d="M204 52h52v44h-28l-24 38z" fill="#aeb6ea"/><path d="M214 74h32M214 84h20" stroke="#14183d" stroke-width="4"/><circle cx="244" cy="98" r="9" fill="#ff6b4a"/>`,
    machines: `<rect x="82" y="16" width="136" height="118" rx="10" fill="#14183d"/><rect x="96" y="32" width="108" height="86" rx="4" fill="#fff"/><path d="M96 50h108" stroke="#aeb6ea" stroke-width="7"/><rect x="138" y="38" width="28" height="26" rx="4" fill="#14183d"/><path d="M145 64h14l-4 10h-6z" fill="#ff6b4a"/><path d="M130 76h44v10h-44zM136 88h32v8h-32zM126 98h52v8h-52z" fill="#ffd137"/><path d="M112 110h76" stroke="#14183d" stroke-width="6"/><circle cx="236" cy="54" r="26" fill="#ffd137"/><circle cx="236" cy="54" r="8" fill="#14183d"/>`,
    modele: `<path d="M30 62l34-18 34 18v36l-34 18-34-18z" fill="#ffd137"/><path d="M30 62l34 18 34-18M64 80v36" fill="none" stroke="#14183d" stroke-width="4"/><path d="M112 80h22M123 69v22" stroke="#fff" stroke-width="7"/><path d="M150 58v44a22 10 0 0 0 44 0V58" fill="#fff"/><ellipse cx="172" cy="58" rx="22" ry="10" fill="#dfe3ff" stroke="#14183d" stroke-width="4"/><path d="M206 80h20" stroke="#fff" stroke-width="7"/><ellipse cx="256" cy="80" rx="20" ry="24" fill="none" stroke="#14183d" stroke-width="5" stroke-dasharray="9 6"/>`,
    enquete: `<rect x="62" y="22" width="140" height="92" rx="8" fill="#14183d"/><rect x="72" y="32" width="120" height="72" fill="#fff"/><path d="M122 114h20v14h-20zM100 126h64v8h-64z" fill="#14183d"/><path d="M84 48h50M84 64h34M84 80h42" stroke="#8a90c0" stroke-width="6"/><path d="M212 104l26 26" stroke="#14183d" stroke-width="14" stroke-linecap="round"/><circle cx="188" cy="80" r="32" fill="#ffd137" stroke="#14183d" stroke-width="8"/><circle cx="188" cy="72" r="9" fill="#14183d"/><path d="M170 98a18 16 0 0 1 36 0z" fill="#14183d"/>`,
    hamecon: `<rect x="66" y="50" width="132" height="84" rx="8" fill="#fff"/><path d="M66 58l66 44 66-44" fill="none" stroke="#14183d" stroke-width="7"/><path d="M226 0v82a24 24 0 0 1-48 0v-8" fill="none" stroke="#14183d" stroke-width="9" stroke-linecap="round"/><path d="M164 84l14-24 14 24z" fill="#14183d"/><circle cx="82" cy="48" r="19" fill="#ffd137" stroke="#14183d" stroke-width="6"/><path d="M82 38v11M82 55v3" stroke="#14183d" stroke-width="6"/>`,
    archipel: `<path d="M62 92Q150 20 238 92" fill="none" stroke="#14183d" stroke-width="7" stroke-dasharray="14 12"/><path d="M62 92Q150 170 238 92" fill="none" stroke="#ffd137" stroke-width="7"/><path d="M14 104q48-34 96 0zM190 104q48-34 96 0z" fill="#14183d"/><rect x="34" y="66" width="56" height="24" rx="6" fill="#fff"/><path d="M44 66l-6-20M80 66l6-20" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M44 78h8M58 78h8M72 78h8" stroke="#14183d" stroke-width="6"/><path d="M228 92l4-56h16l4 56z" fill="#fff"/><path d="M230 58h20l1 14h-22z" fill="#14183d"/><path d="M230 36l10-14 10 14z" fill="#ffd137"/><path d="M154 14l-18 30h14l-8 26 24-34h-14l10-22z" fill="#ffd137"/><path d="M134 116h36v24h-36z" fill="#fff"/><path d="M134 116l18 13 18-13" fill="none" stroke="#14183d" stroke-width="4"/>`,
    energie: `<circle cx="66" cy="75" r="26" fill="#ffd137"/>${[0,45,90,135,180,225,270,315].map(r=>`<path d="M66 38v-12" stroke="#ffd137" stroke-width="6" stroke-linecap="round" transform="rotate(${r} 66 75)"/>`).join('')}<path d="M124 100l20-52h50l-20 52z" fill="#14183d"/><path d="M151 48l-20 52M168 48l-20 52M133 74h50" stroke="#aeb6ea" stroke-width="2"/><path d="M184 76h34" stroke="#ffd137" stroke-width="6"/><circle cx="240" cy="66" r="22" fill="#fff"/><path d="M231 88h18v14h-18z" fill="#aeb6ea"/>`,
    serre: `<path d="M0 126h300v24H0z" fill="#14183d"/><path d="M76 66h148v60H76z" fill="#dfe3ff"/><path d="M76 126V66l74-38M224 126V66M76 66h148" fill="none" stroke="#14183d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M224 66l-54-62" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M106 72h88" stroke="#ff6b4a" stroke-width="7"/><path d="M150 108V86" stroke="#1f9d61" stroke-width="5"/><ellipse cx="139" cy="93" rx="12" ry="6" fill="#1f9d61" transform="rotate(25 139 93)"/><ellipse cx="161" cy="87" rx="12" ry="6" fill="#1f9d61" transform="rotate(-25 161 87)"/><path d="M134 106h32l-4 20h-24z" fill="#ff6b4a"/><circle cx="36" cy="34" r="17" fill="#ffd137"/>`,
    portail: `<path d="M0 124h300v26H0z" fill="#14183d"/><path d="M44 40h20v84H44zM236 40h20v84h-20z" fill="#fff"/><path d="M40 32h28v10H40zM232 32h28v10h-28z" fill="#dfe3ff"/><circle cx="54" cy="24" r="8" fill="#ff6b4a"/><path d="M100 56h132v62H100z" fill="none" stroke="#ffd137" stroke-width="6"/><path d="M122 56v62M144 56v62M166 56v62M188 56v62M210 56v62" stroke="#ffd137" stroke-width="5"/>`,
    robot: `<path d="M0 118h300v14H0z" fill="#14183d"/><path d="M84 62q0-16 16-16h84q14 0 22 14l12 22v22H84z" fill="#5fb0f0"/><rect x="98" y="30" width="72" height="22" rx="5" fill="#fff"/><circle cx="116" cy="41" r="6" fill="#ff6b4a"/><circle cx="138" cy="41" r="6" fill="#1f9d61"/><rect x="200" y="54" width="30" height="30" rx="8" fill="#fff"/><circle cx="220" cy="69" r="9" fill="#14183d"/><circle cx="118" cy="98" r="24" fill="#14183d"/><circle cx="118" cy="98" r="10" fill="#ffd137"/><circle cx="200" cy="110" r="9" fill="#ffd137"/><path d="M244 54q12 15 0 30M258 46q20 23 0 46" fill="none" stroke="#ffd137" stroke-width="6" stroke-linecap="round"/>`,
    feu: `<path d="M0 118h300v32H0z" fill="#14183d"/><path d="M168 126h22v16h-22zM206 126h22v16h-22zM244 126h22v16h-22z" fill="#fff"/><rect x="76" y="14" width="44" height="104" rx="12" fill="#14183d" stroke="#fff" stroke-width="5"/><circle cx="98" cy="36" r="12" fill="#ff6b4a"/><circle cx="98" cy="66" r="12" fill="#ffd137"/><circle cx="98" cy="96" r="12" fill="#3ddc84"/><path d="M160 108V84q0-8 9-9l12-19q3-5 9-5h34q6 0 10 5l12 19 14 3q6 1 6 8v22z" fill="#fff"/><path d="M185 74l8-14h12v14zM211 60h12l9 14h-21z" fill="#5fb0f0"/><circle cx="185" cy="109" r="11" fill="#ffd137"/><circle cx="240" cy="109" r="11" fill="#ffd137"/>`,
    engrenage: roue(112,78,42,12,'#ffd137') + roue(192,78,24,8,'#fff'),
    mots: `<rect x="34" y="30" width="96" height="34" rx="8" fill="#fff"/><rect x="34" y="86" width="96" height="34" rx="8" fill="#fff"/><rect x="172" y="30" width="96" height="34" rx="8" fill="#14183d"/><rect x="172" y="86" width="96" height="34" rx="8" fill="#14183d"/><path d="M130 47C152 47 150 103 172 103M130 103C152 103 150 47 172 47" stroke="#ff6b4a" stroke-width="5" fill="none"/><path d="M50 47h60M50 103h42" stroke="#14183d" stroke-width="6"/><path d="M188 47h48M188 103h62" stroke="#fff" stroke-width="6"/>`,
    table: `<rect x="50" y="22" width="200" height="108" rx="8" fill="#fff"/><path d="M50 30a8 8 0 0 1 8-8h184a8 8 0 0 1 8 8v18H50z" fill="#14183d"/><path d="M50 74h200v28H50z" fill="#ff6b4a"/><path d="M117 22v108M184 22v108" stroke="#8a90c0" stroke-width="2"/><path d="M64 61h34M130 61h26M198 61h36M64 88h26M130 88h38M198 88h24M64 116h36M130 116h22M198 116h34" stroke="#14183d" stroke-width="5"/>`,
    cadenas: `<path d="M118 74V50a32 32 0 0 1 64 0v24" fill="none" stroke="#fff" stroke-width="13"/><rect x="100" y="68" width="100" height="66" rx="10" fill="#14183d"/><path d="M100 110h100v14a10 10 0 0 1-10 10h-80a10 10 0 0 1-10-10z" fill="#070a24"/><circle cx="150" cy="94" r="10" fill="#ffd137"/><path d="M146 96h8l4 22h-16z" fill="#ffd137"/>`
  };
  const options = (id, tout, l) => $(id).innerHTML = `<option value="">${tout}</option>` + l.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  options('f-rubrique', 'Tous les types', Object.entries(TYPES));
  options('f-niveau', 'Tous les niveaux', ['5e','4e','3e'].map(n => [n, n]));
  options('f-duree', 'Toutes les durées', [['0-15','15 min ou moins'],['16-30','16 à 30 min'],['31-999','Plus de 30 min']]);

  const icone = t => `<svg class="icone" style="--c:${THEMES[t].couleur}" viewBox="0 0 24 24" aria-hidden="true">${THEMES[t].icone}</svg>`;
  const themes = Object.keys(THEMES).filter(t => ACTIVITES.some(x => x.theme === t));
  $('themes').innerHTML = '<li><a href="#themes">Tous les thèmes</a></li>' + themes.map(t => `<li><a href="#theme-${t}" style="--c:${THEMES[t].couleur}">${icone(t)}${THEMES[t].nom}</a></li>`).join('');

  const simple = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'");
  const vignette = x => `<li class="${x.adresse ? 'prete' : ''}">
      <h4>${x.adresse ? `<a href="${x.adresse}">${x.titre}</a>` : x.titre}</h4><p>${x.texte}</p>
      <div class="v-bas"><p><span class="pastille type">${TYPES[x.rubrique]}</span> <span class="pastille niveau">${x.niveaux.join(', ')}</span> <span class="pastille">${x.duree} min</span>${x.adresse ? '' : ' <span class="pastille">Pas encore prête</span>'}</p>
      <svg viewBox="0 0 300 150" aria-hidden="true"><rect width="300" height="150" fill="${THEMES[x.theme].couleur}"/>${IMAGES[x.image]}</svg></div></li>`;
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

  let theme = '';
  window.choisirTheme = t => { theme = themes.includes(t) ? t : ''; afficherCatalogue(); };
  window.afficherCatalogue = () => {
    const [r, n, d] = ['rubrique','niveau','duree'].map(k => $('f-' + k).value);
    const [min, max] = d ? d.split('-').map(Number) : [0, 999];
    const mots = simple($('f-texte').value).split(/\s+/).filter(Boolean);
    const l = ACTIVITES.filter(x => {
      const contenu = simple([x.titre, x.texte, x.notion, THEMES[x.theme].nom, RUBRIQUES[x.rubrique], TYPES[x.rubrique]].join(' '));
      return (!theme || x.theme === theme) && (!r || x.rubrique === r) && (!n || x.niveaux.includes(n)) && x.duree >= min && x.duree <= max && mots.every(m => contenu.includes(m));
    });
    const p = l.filter(x => x.adresse).length;
    $('compte').textContent = l.length ? `${pluriel(l.length, 'activité')}, ${p ? `dont ${pluriel(p, 'prête')}` : 'pas encore prête' + (l.length > 1 ? 's' : '')}` : 'Aucune activité ne correspond à cette recherche.';
    $('themes').querySelectorAll('a').forEach(a => a.setAttribute('aria-current', a.hash === (theme ? '#theme-' + theme : '#themes')));
    $('liste').innerHTML = themes.map(t => [t, l.filter(x => x.theme === t)]).filter(([, a]) => a.length).map(([t, a]) => `<section class="theme" style="--c:${THEMES[t].couleur}" aria-labelledby="t-${t}">
      <div class="theme-titre">${icone(t)}<div><h3 id="t-${t}">${THEMES[t].nom}</h3><p>${THEMES[t].texte}</p></div><span class="nombre">${pluriel(a.length, 'activité')}</span></div>
      <ul class="vignettes">${a.map(vignette).join('')}</ul></section>`).join('');
  };
  $('n-pretes').textContent = ACTIVITES.filter(x => x.adresse).length;
  $('n-themes').textContent = themes.length;
  $('filtres').addEventListener('input', afficherCatalogue);
  $('filtres').addEventListener('submit', e => e.preventDefault());
  // « Tout afficher » enlève aussi le thème choisi, y compris dans l'adresse.
  $('f-reset').addEventListener('click', () => { history.replaceState(null, '', '#themes'); setTimeout(() => choisirTheme('')); });
}
