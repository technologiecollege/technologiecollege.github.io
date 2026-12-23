// Règles du réseau, sans affichage. Masque fixe 255.255.255.0 : les trois premiers nombres désignent le réseau.
// Un réseau : { app: [{id, type, nom, ip, x, y}], fils: [[idA, idB]] }
const Moteur = {
  prises: a => a.type === 'commutateur' ? 8 : 1,
  trouve: (r, id) => r.app.find(a => a.id === id),
  filsDe: (r, id) => r.fils.filter(f => f.includes(id)),
  prefixe: ip => ip.split('.').slice(0, 3).join('.'),

  // Renvoie {ip} si l'adresse est utilisable, {erreur} sinon.
  lireIP(texte) {
    const t = texte.trim().replace(/[,;\s]+/g, '.');
    if (!t) return {ip: ''};
    if (!/^\d+(\.\d+){3}$/.test(t)) return {erreur: 'Une adresse IP contient quatre nombres séparés par des points.'};
    const n = t.split('.').map(Number);
    if (n.some(x => x > 255)) return {erreur: 'Chaque nombre doit être compris entre 0 et 255.'};
    if (n[0] === 0 || n[0] === 127 || n[0] > 223) return {erreur: `Une adresse d’appareil ne peut pas commencer par ${n[0]}.`};
    if (n[3] === 0) return {erreur: 'Le dernier nombre ne peut pas être 0 : cette adresse désigne le réseau entier.'};
    if (n[3] === 255) return {erreur: 'Le dernier nombre ne peut pas être 255 : cette adresse sert à parler à tous les appareils à la fois.'};
    return {ip: n.join('.')};
  },

  // Renvoie un message d'erreur, ou '' si le câble a été posé.
  brancher(r, a, b) {
    const A = this.trouve(r, a), B = this.trouve(r, b);
    if (a === b) return 'Un câble relie deux appareils différents.';
    if (r.fils.some(f => f.includes(a) && f.includes(b))) return 'Ces deux appareils sont déjà reliés.';
    for (const x of [A, B]) if (this.filsDe(r, x.id).length >= this.prises(x))
      return x.type === 'commutateur' ? `Les 8 prises de ${x.nom} sont occupées.` : `${x.nom} n’a qu’une prise réseau, et elle est déjà occupée.`;
    r.fils.push([a, b]);
    return '';
  },

  chemin(r, a, b) {
    const vus = {[a]: null}, file = [a];
    while (file.length) {
      const c = file.shift();
      if (c === b) { const p = []; for (let x = b; x !== null; x = vus[x]) p.unshift(x); return p; }
      if (c !== a && this.trouve(r, c).type !== 'commutateur') continue;
      for (const f of this.filsDe(r, c)) { const v = f[0] === c ? f[1] : f[0]; if (!(v in vus)) { vus[v] = c; file.push(v); } }
    }
    return null;
  },

  // Envoie un message de a vers b. "constat" est ce que l'élève voit, "cause" est l'explication donnée sur demande.
  envoyer(r, a, b) {
    const A = this.trouve(r, a), B = this.trouve(r, b);
    const non = (chemin, constat, cause) => ({ok: false, chemin, constat, cause});
    if (!A.ip) return non([a], `Le message ne part pas de ${A.nom}.`, `${A.nom} n’a pas d’adresse IP. Sans adresse, un appareil ne peut pas communiquer.`);
    if (!B.ip) return non([a], `Le message ne part pas : destination inconnue.`, `${B.nom} n’a pas d’adresse IP. On ne peut pas lui adresser de message.`);
    if (!this.filsDe(r, a).length) return non([a], `Le message ne part pas de ${A.nom}.`, `${A.nom} n’est relié à rien. Il lui faut un câble.`);
    if (A.ip === B.ip) return non([a], `${A.nom} garde le message pour lui.`, `${A.nom} et ${B.nom} ont la même adresse, ${A.ip}. Chaque appareil du réseau doit avoir une adresse unique.`);
    if (this.prefixe(A.ip) !== this.prefixe(B.ip)) return non([a], `Le message ne part pas : ${B.ip} n’est pas joignable.`, `Compare les trois premiers nombres : ${A.nom} est dans le réseau ${this.prefixe(A.ip)} et ${B.nom} dans le réseau ${this.prefixe(B.ip)}. Pour se parler ici, ils doivent être dans le même réseau.`);
    const p = this.chemin(r, a, b);
    if (!p) {
      const f = this.filsDe(r, a)[0], v = f[0] === a ? f[1] : f[0];
      return non(this.trouve(r, v).type === 'commutateur' ? [a, v] : [a], `Le message part, mais ${B.nom} ne répond pas.`, `Suis les câbles : aucun chemin ne va de ${A.nom} à ${B.nom}.`);
    }
    for (const [x, rôle] of [[B, 'b'], [A, 'a']]) {
      const d = r.app.find(c => c.id !== x.id && c.ip === x.ip && this.chemin(r, x.id, c.id));
      if (d) return non(rôle === 'b' ? p.slice(0, -1) : p, rôle === 'b' ? `Le message part, mais la réponse est incohérente.` : `Le message arrive, mais la réponse se perd.`,
        `${x.nom} et ${d.nom} ont la même adresse, ${x.ip}. Chaque appareil du réseau doit avoir une adresse unique.`);
    }
    return {ok: true, chemin: p, constat: `${B.nom} a répondu à ${A.nom}.`, cause: ''};
  }
};
if (typeof module !== 'undefined') module.exports = Moteur;
