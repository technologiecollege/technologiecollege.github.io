// Escape game « Alerte au collège » : horloge, énigmes, vérification et bilan.
{
const $ = i => document.getElementById(i);
const {etapes: ETAPES, EMPREINTES} = ALERTE, FIN = ETAPES.length;
const DUREE = 40 * 60, DEBUT = 8 * 60 + 20, COUT = 120; // secondes de jeu, heure de départ (en minutes), prix d'un indice

// ---------- Vérification ----------
const hache = t => { // cyrb53
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (const c of t) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909);
  b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
};
const simple = t => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const MOIS = ['janv', 'fev', 'mars', 'avr', 'mai', 'juin', 'juil', 'aout', 'sept', 'oct', 'nov', 'dec'];
const normaliser = (type, v) => {
  if (type === 'coches' || type === 'plusieurs') return [...(v || [])].sort().join('');
  if (type === 'ordre') return v.join('');
  if (type === 'date') {
    const n = (v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[a-z]+/g, m => { const i = MOIS.findIndex(x => m.startsWith(x)); return i < 0 ? ' ' : ` ${i + 1} `; }).match(/\d+/g) || [];
    return n.map(x => x.padStart(2, '0')).join('');
  }
  return simple((v || '').replace(/^\s*https?:\/\//i, '').replace(/\.exemple\/?\s*$/i, ''));
};
const exacte = (e, p, v) => hache(`${e.id}/${p.id}/${normaliser(p.type, v)}`) === EMPREINTES[`${e.id}/${p.id}`];
// Le code de reprise est calculé à partir des bonnes réponses : il n'est écrit nulle part dans le site.
const codeDe = e => hache('code/' + e.id + '/' + e.parties.map(p => normaliser(p.type, S.r[cle(e, p)])).join('/')).toUpperCase().slice(-6).replace(/O/g, '0').replace(/I/g, '1');

// ---------- État ----------
const CLE = 'techno-alerte-college', cle = (e, p) => e.id + '/' + p.id;
const neuf = () => ({v: 1, etape: -1, faits: 0, r: {}, indices: ETAPES.map(() => 0), essais: ETAPES.map(() => 0), codes: [], ecoule: 0, reprise: null, fini: false, carnet: ''});
let S = neuf(), verdict = null;
try { const x = JSON.parse(sessionStorage.getItem(CLE)); if (x && x.v === 1) S = x; } catch {}
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(S)); } catch {} };
const duree = () => S.ecoule + (S.reprise ? (Date.now() - S.reprise) / 1000 : 0) + S.indices.reduce((a, b) => a + b, 0) * COUT;
const arreter = () => { if (S.reprise) { S.ecoule += (Date.now() - S.reprise) / 1000; S.reprise = null; } };
const heure = s => { const m = DEBUT + Math.floor(s / 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };

// Espaces insécables : « 9 h », « ? », « : », guillemets, « M. », « 4e B ».
const fine = t => t.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (h|min|minutes|E|N)\b/g, '$1\u00a0$2').replace(/ h (\d\d)/g, ' h\u00a0$1').replace(/\u00a0h (\d\d)/g, '\u00a0h\u00a0$1').replace(/\b(M\.|Mme|4e) (?=[A-Z])/g, '$1\u00a0');

// ---------- Horloge ----------
const CADENAS = ouvert => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ouvert ? 'M7 11V7a5 5 0 0 1 9.6-2' : 'M7 11V7a5 5 0 0 1 10 0v4'}" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="4" y="10.5" width="16" height="11" rx="2.5" fill="currentColor"/></svg>`;
function horloge() {
  const s = duree(), reste = Math.ceil((DUREE - s) / 60);
  $('al-heure').textContent = heure(s);
  $('al-reste').textContent = S.fini ? 'Message annulé' : S.etape < 0 ? 'Départ de l’enquête' : reste > 0 ? `Encore ${reste} min avant le second message` : 'Le second message est parti, mais l’enquête continue';
}
setInterval(() => { if (S.reprise && !$('vue-alerte').hidden) horloge(); }, 1000);

// ---------- Affichage ----------
function dessiner() {
  horloge();
  $('al-etapes').innerHTML = [...ETAPES.map((e, i) => `<button data-etape="${i}" ${i > S.faits ? 'disabled' : ''} ${i === S.etape ? 'aria-current="step"' : ''} aria-label="${e.titre}, ${i < S.faits ? 'résolue' : i === S.faits ? 'à résoudre' : 'verrouillée'}">${CADENAS(i < S.faits)}<span>${e.titre}</span></button>`),
    S.fini ? `<button data-etape="${FIN}" ${S.etape === FIN ? 'aria-current="step"' : ''}><span>Bilan</span></button>` : ''].join('');
  const nav = $('al-etapes'), ici = nav.querySelector('[aria-current]');
  const pause = S.etape >= 0 && !S.fini && !S.reprise;
  $('al-etapes').hidden = S.etape < 0 || pause;
  $('al-pause').hidden = S.etape < 0 || S.fini; $('al-pause').textContent = pause ? 'Reprendre' : 'Pause';
  $('al-intro').hidden = S.etape >= 0; $('al-attente').hidden = !pause;
  $('al-jeu').hidden = S.etape < 0 || S.etape === FIN || pause; $('al-bilan').hidden = S.etape !== FIN;
  if (ici) nav.scrollLeft = ici.offsetLeft - nav.offsetLeft - (nav.clientWidth - ici.offsetWidth) / 2;
  if (S.etape === FIN) bilan(); else if (S.etape >= 0 && !pause) enigme();
}

function champ(e, p, resolu) {
  const id = `r-${p.id}`, ok = verdict && !resolu ? `<p data-avis="${p.id}" class="${verdict[p.id] ? 'juste' : 'erreur'}">${verdict[p.id] ? 'Exact' : 'À revoir'}</p>` : '';
  if (p.type === 'choix' || p.type === 'plusieurs') return `<fieldset><legend>${p.texte}</legend>${p.options.map(([v, t]) => `<label><input type="${p.type === 'choix' ? 'radio' : 'checkbox'}" name="${id}" data-partie="${p.id}" value="${v}">${t}</label>`).join('')}${ok}</fieldset>`;
  if (p.type === 'texte' || p.type === 'date') return `<div class="partie"><label for="${id}">${p.texte}</label><input type="text" id="${id}" data-partie="${p.id}" autocomplete="off" spellcheck="false" placeholder="${p.exemple || ''}">${ok}</div>`;
  return `<div class="partie"><p>${p.texte}</p>${ok}</div>`;
}
function ordre(foyer) {
  const z = $('ordre'); if (!z) return;
  const e = ETAPES[S.etape], p = e.parties.find(x => x.type === 'ordre'), noms = Object.fromEntries(p.options), l = S.r[cle(e, p)], fige = S.etape < S.faits;
  z.innerHTML = l.map((v, i) => `<li><span>${fine(noms[v])}</span><button data-monte="${i}" aria-label="Monter : ${noms[v]}" ${i && !fige ? '' : 'disabled'}>↑</button><button data-descend="${i}" aria-label="Descendre : ${noms[v]}" ${i < l.length - 1 && !fige ? '' : 'disabled'}>↓</button></li>`).join('');
  if (foyer) (z.querySelector(`[data-${foyer[0]}="${foyer[1]}"]:not(:disabled)`) || z.children[foyer[1]].querySelector('button:not(:disabled)'))?.focus();
}
function enigme() {
  const e = ETAPES[S.etape], i = S.etape, resolu = i < S.faits, n = S.indices[i];
  for (const p of e.parties) if (p.type === 'ordre') S.r[cle(e, p)] ||= p.options.map(o => o[0]);
  $('al-mission').innerHTML = fine(`<h2 tabindex="-1" id="al-titre">${e.titre}</h2><p>${e.texte}</p>`);
  $('al-docs').innerHTML = fine(e.docs());
  $('al-reponse').innerHTML = fine(resolu
    ? `<div class="reussi"><h3>Énigme résolue</h3><p>${e.retenir}</p>${S.codes[i] ? `<p>Code de reprise : <b class="code">${S.codes[i]}</b><br>Note-le : il permet de continuer un autre jour ou sur un autre poste.</p>` : ''}<p>Avant de continuer, changez de pilote.</p><button class="bouton" data-etape="${S.fini ? FIN : S.faits}">${S.fini ? 'Voir le bilan' : S.faits === i + 1 ? 'Énigme suivante' : 'Retour à l’énigme en cours'}</button></div>`
    : `<form id="al-form"><h3>Votre réponse</h3>${e.parties.map(p => champ(e, p)).join('')}<div role="status">${verdict ? '<p class="erreur">Tout n’est pas encore exact. Relisez les documents ensemble.</p>' : ''}</div><button class="bouton">Valider</button></form>
      <div class="indices"><h3>Indices</h3>${n ? `<ol>${e.indices.slice(0, n).map(t => `<li>${t}</li>`).join('')}</ol>` : ''}${n < e.indices.length ? `<button class="lien" data-indice>${n ? 'Un autre indice' : 'Demander un indice'} (2 minutes de moins)</button>` : ''}</div>`);
  // Les réponses déjà données sont remises en place.
  for (const c of $('al-jeu').querySelectorAll('[data-partie]')) {
    const v = S.r[e.id + '/' + c.dataset.partie];
    if (c.type === 'checkbox') c.checked = !!v?.includes(c.value); else if (c.type === 'radio') c.checked = v === c.value; else c.value = v || '';
    c.disabled = resolu;
  }
  $('al-carnet').value = S.carnet;
  ordre();
}
function bilan() {
  const s = duree(), ind = S.indices.reduce((a, b) => a + b, 0), pl = (n, t) => `${n} ${t}${n > 1 ? 's' : ''}`, a = s <= DUREE;
  $('al-bilan').innerHTML = fine(`<h2 tabindex="-1" id="al-titre">${a ? 'Message annulé à temps' : 'L’attaque est arrêtée'}</h2>
    <p class="score">${heure(s)}, ${pl(ind, 'indice')}</p>
    <p>${a ? 'L’assistance a bloqué le second message.' : 'Le second message est parti à 9 h, mais votre rapport a permis de prévenir les familles tout de suite.'} Léo est innocent, et tout le collège le sait. Montrez cet écran à votre professeur.</p>
    <ul>${ETAPES.map((e, i) => `<li><strong>${e.titre}</strong><span>${e.notion}, ${pl(S.indices[i], 'indice')}, ${pl(S.essais[i], 'erreur')}</span><span class="retenu">${e.retenir}</span></li>`).join('')}</ul>
    <div class="reussi"><h3>Et dans la vraie vie ?</h3><p>Tu es victime ou témoin de violences en ligne : parle à un adulte de confiance et contacte le <b>3018</b>, gratuit et confidentiel. Pour un piratage ou une arnaque, un adulte peut demander de l’aide sur <b>17cyber.gouv.fr</b>.</p></div>
    <div class="rang"><button class="bouton contour" data-zero>Tout effacer pour une autre équipe</button></div>`);
}
function allerA(i) { S.etape = i; verdict = null; garder(); dessiner(); $('vue-alerte').scrollIntoView(); $('al-titre')?.focus({preventScroll: true}); }

// ---------- Actions ----------
function valider() {
  const e = ETAPES[S.etape];
  verdict = Object.fromEntries(e.parties.map(p => [p.id, exacte(e, p, S.r[cle(e, p)])]));
  if (e.parties.every(p => verdict[p.id])) {
    S.codes[S.etape] = S.etape < FIN - 1 ? codeDe(e) : ''; S.faits++; verdict = null;
    if (S.faits === FIN) { arreter(); S.fini = true; return allerA(FIN); }
    garder(); dessiner(); $('al-reponse').scrollIntoView({block: 'nearest'}); $('al-reponse').querySelector('.bouton').focus({preventScroll: true}); return;
  }
  S.essais[S.etape]++; garder(); dessiner(); $('al-form').querySelector('.bouton').focus({preventScroll: true});
}
function reprendre() {
  const code = $('al-code').value.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').replace(/I/g, '1'), i = ETAPES.findIndex(e => hache('reprise/' + code) === EMPREINTES['code/' + e.id]);
  if (i < 0) { $('al-code-err').textContent = 'Ce code n’est pas reconnu. Vérifie chaque lettre et chaque chiffre.'; return; }
  S = neuf(); S.faits = i + 1; S.reprise = Date.now(); allerA(i + 1);
}
const effacerAvis = p => V.querySelector(`[data-avis="${p}"]`)?.remove(); // l'avis ne vaut plus dès que la réponse change
const deplacer = (i, d) => { const e = ETAPES[S.etape], l = S.r[cle(e, e.parties.find(p => p.type === 'ordre'))]; [l[i], l[i + d]] = [l[i + d], l[i]]; effacerAvis('ordre'); garder(); ordre([d < 0 ? 'monte' : 'descend', i + d]); };

const V = $('vue-alerte');
V.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.etape) allerA(+d.etape);
  else if ('indice' in d) { S.indices[S.etape]++; garder(); dessiner(); ($('al-reponse').querySelector('[data-indice]') || $('al-form').querySelector('.bouton')).focus({preventScroll: true}); }
  else if (d.monte) deplacer(+d.monte, -1);
  else if (d.descend) deplacer(+d.descend, 1);
  else if ('zero' in d) { S = neuf(); $('al-code').value = $('al-code-err').textContent = ''; allerA(-1); }
  else if (b.id === 'al-debut') { S = neuf(); S.reprise = Date.now(); allerA(0); }
  else if (b.id === 'al-pause' || b.id === 'al-reprise') { if (S.reprise) arreter(); else S.reprise = Date.now(); garder(); dessiner(); (S.reprise ? $('al-pause') : $('al-reprise')).focus({preventScroll: true}); }
});
V.addEventListener('input', ev => {
  const c = ev.target;
  if (c.id === 'al-carnet') S.carnet = c.value;
  else if (c.id === 'j-compte') { for (const l of V.querySelectorAll('.journal tbody tr')) l.hidden = !!c.value && l.dataset.compte !== c.value; return; }
  else if (c.dataset.partie) {
    const k = ETAPES[S.etape].id + '/' + c.dataset.partie;
    if (c.type === 'checkbox') { const l = new Set(S.r[k] || []); c.checked ? l.add(c.value) : l.delete(c.value); S.r[k] = [...l]; } else S.r[k] = c.value;
  } else return;
  if (c.dataset.partie) effacerAvis(c.dataset.partie);
  garder();
});
V.addEventListener('submit', ev => { ev.preventDefault(); ev.target.id === 'al-form' ? valider() : reprendre(); });

$('al-programme').innerHTML = ALERTE.programme.map(t => `<li>${t}</li>`).join('');
for (const p of V.querySelectorAll('#al-intro p, .programme p, .programme li')) if (!p.id) p.textContent = fine(p.textContent);
window.alerteVisible = dessiner;
}
