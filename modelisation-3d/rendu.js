/* Le moteur 3D, écrit pour ce site, sans bibliothèque.
   Une forme : {f, d, c, m, trou, couleur}
     f : boite, cylindre, toit, cone ou sphere     d : dimensions [largeur, profondeur, hauteur] avant rotation
     c : centre [x, y, z], z vers le haut          m : les trois axes de la forme, vus depuis le plan (rotations)
     trou : true pour un perçage                   couleur : '#rrggbb'
   Chaque pixel envoie un rayon. Un rayon entre une fois et sort une fois de chaque forme de base :
   on additionne les morceaux de rayon des solides, on enlève ceux des perçages, et la première matière restante est la surface visible. */
const Rendu = (() => {
const MAX = 12, TYPES = ['boite', 'cylindre', 'toit', 'cone', 'sphere'];
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];

// ---------- Calculs sur les formes ----------
const DROIT = [[1,0,0],[0,1,0],[0,0,1]];
// Demi-dimensions sur le plan, une fois la forme tournée.
const demi = o => [0,1,2].map(k => o.m.reduce((s, a, i) => s + Math.abs(a[k]) * o.d[i] / 2, 0));
const tourner = o => { o.m = o.m.map(([x, y, z]) => [-y || 0, x, z]); };
const basculer = o => { o.m = o.m.map(([x, y, z]) => [x, -z || 0, y]); };
const local = (o, v) => o.m.map((a, i) => dot(a, v) * 2 / o.d[i]);
function dedans(o, p) {
  const [x, y, z] = local(o, [p[0]-o.c[0], p[1]-o.c[1], p[2]-o.c[2]]);
  if (o.f === 'sphere') return x*x + y*y + z*z < 1;
  if (Math.abs(z) >= 1) return false;
  if (o.f === 'cylindre') return x*x + y*y < 1;
  if (o.f === 'cone') return Math.hypot(x, y) < (1 - z) / 2;
  return Math.abs(y) < 1 && Math.abs(x) < (o.f === 'toit' ? (1 - z) / 2 : 1);
}
const matiere = (l, p) => l.some(o => !o.trou && dedans(o, p)) && !l.some(o => o.trou && dedans(o, p));
// Entrée et sortie du rayon dans une forme, pour savoir ce que l'élève touche.
function traverse(o, ro, rd) {
  const [a, b] = [local(o, [ro[0]-o.c[0], ro[1]-o.c[1], ro[2]-o.c[2]]), local(o, rd)];
  let t0 = -1e9, t1 = 1e9;
  const bande = (p, v) => { if (Math.abs(v) < 1e-9) { if (Math.abs(p) > 1) t1 = -1e9; return; } const u = (-1-p)/v, w = (1-p)/v; t0 = Math.max(t0, Math.min(u, w)); t1 = Math.min(t1, Math.max(u, w)); };
  const demiPlan = (p, v) => { if (Math.abs(v) < 1e-9) { if (p > 0) t1 = -1e9; } else if (v > 0) t1 = Math.min(t1, -p/v); else t0 = Math.max(t0, -p/v); };
  if (o.f !== 'sphere') bande(a[2], b[2]);
  if (o.f === 'boite') bande(a[0], b[0]);
  if (o.f === 'boite' || o.f === 'toit') bande(a[1], b[1]);
  if (o.f === 'toit') { demiPlan(a[0] + (a[2]-1)/2, b[0] + b[2]/2); demiPlan(-a[0] + (a[2]-1)/2, -b[0] + b[2]/2); }
  if (o.f === 'cylindre' || o.f === 'sphere' || o.f === 'cone') {
    const s = o.f === 'sphere', k = o.f === 'cone', g = k ? (1-a[2])/2 : 0, h = k ? -b[2]/2 : 0;
    const A = b[0]**2 + b[1]**2 + (s ? b[2]**2 : 0) - h*h, B = a[0]*b[0] + a[1]*b[1] + (s ? a[2]*b[2] : 0) - g*h, C = a[0]**2 + a[1]**2 + (s ? a[2]**2 : 0) - (k ? g*g : 1);
    const D = B*B - A*C;
    if (Math.abs(A) < 1e-9) { if (C > 0) return null; }
    else if (D < 0) { if (A > 0) return null; }
    else {
      const q = Math.sqrt(D), u = Math.min((-B-q)/A, (-B+q)/A), w = Math.max((-B-q)/A, (-B+q)/A);
      if (A > 0) { t0 = Math.max(t0, u); t1 = Math.min(t1, w); } else if (b[2] < 0) t0 = Math.max(t0, w); else t1 = Math.min(t1, u);
    }
  }
  return t0 < t1 ? [t0, t1] : null;
}

// ---------- Carte graphique ----------
const SOMMETS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FORMES = `precision highp float;
#define N ${MAX}
uniform vec4 A[N],B[N],Z[N],C[N],K[N];   // axes divisés par les demi-dimensions, centre, couleur. A.w type, B.w perçage, C.w utilisé
uniform vec3 O,X,Y,F,fond;uniform vec2 taille;uniform int nb;uniform float echelle,groupe,sortie,plan;
float T0[N],T1[N];
void bande(float p,float v,inout float a,inout float b){if(abs(v)<1e-7){if(abs(p)>1.)b=-1e9;return;}float u=(-1.-p)/v,w=(1.-p)/v;a=max(a,min(u,w));b=min(b,max(u,w));}
void demi(float p,float v,inout float a,inout float b){if(abs(v)<1e-7){if(p>0.)b=-1e9;}else if(v>0.)b=min(b,-p/v);else a=max(a,-p/v);}
void traverse(float ty,vec3 a,vec3 b,out float t0,out float t1){
  t0=0.;t1=1e9;
  if(ty<3.5)bande(a.z,b.z,t0,t1);
  if(ty<.5)bande(a.x,b.x,t0,t1);
  if(ty<.5||(ty>1.5&&ty<2.5))bande(a.y,b.y,t0,t1);
  if(ty>1.5&&ty<2.5){demi(a.x+(a.z-1.)*.5,b.x+b.z*.5,t0,t1);demi(-a.x+(a.z-1.)*.5,-b.x+b.z*.5,t0,t1);}
  if((ty>.5&&ty<1.5)||ty>2.5){
    float s=ty>3.5?1.:0.,k=ty>2.5&&ty<3.5?1.:0.,g=k*(1.-a.z)*.5,h=-k*b.z*.5;
    float P=dot(b.xy,b.xy)+s*b.z*b.z-h*h,Q=dot(a.xy,b.xy)+s*a.z*b.z-g*h,R=dot(a.xy,a.xy)+s*a.z*a.z-(k>.5?g*g:1.),D=Q*Q-P*R;
    if(abs(P)<1e-9){if(R>0.)t1=-1e9;}
    else if(D<0.){if(P>0.)t1=-1e9;}
    else{float q=sqrt(D),u=min((-Q-q)/P,(-Q+q)/P),w=max((-Q-q)/P,(-Q+q)/P);if(P>0.){t0=max(t0,u);t1=min(t1,w);}else if(b.z<0.)t0=max(t0,w);else t1=min(t1,u);}
  }
}
// Première matière rencontrée. Renvoie le numéro de la forme dont on voit la surface, ou -1.
float cherche(vec3 o,vec3 d,out float t){
  for(int i=0;i<N;i++){if(i>=nb)break;T0[i]=1e9;T1[i]=-1e9;if(C[i].w<.5)continue;vec3 e=o-C[i].xyz;float a,b;traverse(A[i].w,vec3(dot(A[i].xyz,e),dot(B[i].xyz,e),dot(Z[i].xyz,e)),vec3(dot(A[i].xyz,d),dot(B[i].xyz,d),dot(Z[i].xyz,d)),a,b);if(b>a+1e-4){T0[i]=a;T1[i]=b;}}
  t=-1.;float s=-1.;
  for(int k=0;k<20;k++){
    bool bouge=false,dans=false;float suite=1e8,n=-1.;
    if(groupe>.5)for(int i=0;i<N;i++)if(i>=nb)break;else if(B[i].w>.5&&T0[i]<=t+.002&&t<T1[i]-.002){t=T1[i];s=float(i);bouge=true;}
    for(int i=0;i<N;i++)if(i>=nb)break;else if(B[i].w<.5&&C[i].w>.5){if(T0[i]<=t+.002&&t<T1[i]-.002)dans=true;else if(T0[i]>t&&T0[i]<suite){suite=T0[i];n=float(i);}}
    if(!dans){if(n<0.)return -1.;t=suite;s=n;}else if(!bouge)return s;
  }
  return s;
}`;
const PEINDRE = FORMES + `
float hasard(vec4 v){return fract(sin(dot(v,vec4(12.9898,78.233,37.719,9.151)))*43758.5453);}
// Normale vers l'extérieur de la forme s au point p, couleur, et numéro de face (deux faces dans le même plan ont le même numéro).
void surface(float s,vec3 p,vec3 d,out vec3 n,out vec3 col,out float face){
  n=vec3(0.,0.,1.);col=vec3(1.);face=.5;
  for(int i=0;i<N;i++)if(i>=nb)break;else if(abs(float(i)-s)<.5){
    vec3 e=p-C[i].xyz,q=vec3(dot(A[i].xyz,e),dot(B[i].xyz,e),dot(Z[i].xyz,e)),m;float ty=A[i].w,plat=1.;vec3 a=abs(q);
    if(ty<.5)m=a.x>a.y&&a.x>a.z?vec3(sign(q.x),0.,0.):a.y>a.z?vec3(0.,sign(q.y),0.):vec3(0.,0.,sign(q.z));
    else if(ty>3.5){m=q;plat=0.;}
    else{
      float bord=ty<1.5?length(q.xy)-1.:ty<2.5?a.x-(1.-q.z)*.5:length(q.xy)-(1.-q.z)*.5;
      float haut=ty<1.5?a.z-1.:-q.z-1.;
      if(haut>bord&&(ty>2.5||ty<1.5||haut>a.y-1.))m=vec3(0.,0.,sign(q.z));
      else if(ty<1.5){m=vec3(q.xy,0.);plat=0.;}
      else if(ty<2.5)m=a.y-1.>bord?vec3(0.,sign(q.y),0.):vec3(sign(q.x),0.,.5);
      else{m=vec3(normalize(q.xy+1e-6),.5);plat=0.;}
    }
    n=normalize(A[i].xyz*m.x+B[i].xyz*m.y+Z[i].xyz*m.z);col=K[i].rgb;
    if(dot(n,d)>0.)n=-n;
    float num=groupe>.5?0.:s+1.;
    face=plat>.5?hasard(vec4(floor(n*20.+.5),floor(dot(n,p)*2.+.37)+num*101.)):hasard(vec4(C[i].xyz,s+7.));
  }
}
void main(){
  vec2 u=(gl_FragCoord.xy-taille*.5)/echelle;
  vec3 o=O+X*u.x+Y*u.y-F*600.,L=normalize(vec3(-.45,-.6,1.));
  float t,s=cherche(o,F,t),face=0.;vec3 col=fond;float devant=1e8,ta=t;
  if(s>=0.){
    vec3 p=o+F*t,n;surface(s,p,F,n,col,face);
    float lum=.5+.5*max(dot(n,L),0.)+.12*max(-dot(n,F),0.);
    devant=ta;
    float t2;if(dot(n,L)>0.&&cherche(p+n*.05,L,t2)>=0.)lum=.56+.12*max(-dot(n,F),0.);
    col*=min(lum,1.06);
  }else if(plan>0.&&F.z<-.02){
    vec3 p=o+F*(-o.z/F.z);
    if(max(abs(p.x),abs(p.y))<=plan){
      devant=-o.z/F.z;
      vec2 g=abs(fract(p.xy/10.+.5)-.5)*10.,g5=abs(fract(p.xy/50.+.5)-.5)*50.;float e=.75/echelle;
      col=mix(fond,vec3(1.),.09);
      col=mix(col,vec3(1.),.2*(1.-smoothstep(e*.6,e*1.8,min(g.x,g.y))));
      col=mix(col,vec3(1.),.22*(1.-smoothstep(e*.6,e*1.8,min(g5.x,g5.y))));
      float t2;if(cherche(p+vec3(0.,0.,.02),L,t2)>=0.)col*=.62;
      face=.11;
    }
  }
  // Formes séparées : les perçages sont gris, rayés et transparents.
  if(groupe<.5){
    float m=1e8,h=-1.;
    for(int i=0;i<N;i++)if(i>=nb)break;else if(C[i].w>.5&&B[i].w>.5){vec3 e=o-C[i].xyz;float a,b;traverse(A[i].w,vec3(dot(A[i].xyz,e),dot(B[i].xyz,e),dot(Z[i].xyz,e)),vec3(dot(A[i].xyz,F),dot(B[i].xyz,F),dot(Z[i].xyz,F)),a,b);if(b>a+1e-4&&a<m){m=a;h=float(i);}}
    if(h>=0.&&m<=devant+.01){
      vec3 n,c;float f2;surface(h,o+F*m,F,n,c,f2);
      float r=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)/taille.y*26.));
      col=mix(col,mix(vec3(.62,.65,.76),vec3(.9,.92,.98),r)*(.72+.3*max(dot(n,L),0.)),.66);
      face=fract(face+f2*.77+.013);
    }
  }
  gl_FragColor=sortie<.5?vec4(col,1.):vec4(floor(face*255.)/255.,fract(face*255.),0.,1.);
}`;
// Deuxième passage : bords lissés et traits foncés entre deux faces.
const FINIR = `precision highp float;uniform sampler2D couleurs,faces;uniform vec2 pas;uniform float fin;
vec3 c(vec2 q){return texture2D(couleurs,(floor(q)+.5)*pas).rgb;}
vec2 f(vec2 q){return texture2D(faces,(floor(q)+.5)*pas).rg;}
float d(vec2 a,vec2 b){vec2 e=abs(a-b);return max(e.x,e.y)>.006?1.:0.;}
void main(){vec2 q=(gl_FragCoord.xy-.5)*fin;vec3 s=vec3(0.);float e=0.;
  for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 r=q+vec2(float(i),float(j))*(fin-1.);vec2 g=f(r);s+=c(r);e+=max(d(g,f(r+vec2(1.,0.))),max(d(g,f(r+vec2(0.,1.))),fin>1.5?max(d(g,f(r-vec2(1.,0.))),d(g,f(r-vec2(0.,1.)))):0.));}
  gl_FragColor=vec4(mix(s*.25,vec3(.05,.06,.18),e*.25*.85),1.);}`;

let gl = null, toile, P1, P2, FB = [], TX = [], LT = [0, 0];
function programme(fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, SOMMETS], [gl.FRAGMENT_SHADER, fs]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(o));
    gl.attachShader(p, o);
  }
  gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
  const u = {}; return {p, u: n => u[n] ??= gl.getUniformLocation(p, n)};
}
function preparer() {
  P1 = programme(PEINDRE); P2 = programme(FINIR);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  FB = [0, 1].map(() => gl.createFramebuffer()); TX = [0, 1].map(() => gl.createTexture()); LT = [0, 0];
}
const vues = new Set();
try {
  toile = document.createElement('canvas');
  gl = toile.getContext('webgl', {antialias: false, alpha: false, depth: false});
  if (gl) preparer();
  toile.addEventListener('webglcontextlost', e => e.preventDefault());
  toile.addEventListener('webglcontextrestored', () => { preparer(); vues.forEach(v => v.demander()); });
} catch (e) { console.error(e); gl = null; }

const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function axes(cam) {
  const a = cam.lacet, b = cam.hauteur, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  return {X: [ca, sa, 0], Y: [-sa*sb, ca*sb, cb], F: [-sa*cb, ca*cb, -sb]};
}
function dessiner(ctx, w, h, o) {
  if (!gl || gl.isContextLost()) return;
  const fin = o.rapide ? 1 : 2, W = w * fin, H = h * fin, a = axes(o.cam);
  if (toile.width < w || toile.height < h) { toile.width = Math.max(toile.width, w); toile.height = Math.max(toile.height, h); }
  if (LT[0] < W || LT[1] < H) {
    LT = [Math.max(LT[0], W), Math.max(LT[1], H)];
    TX.forEach((t, i) => {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, LT[0], LT[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, FB[i]);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    });
  }
  const V = {A: [], B: [], Z: [], C: [], K: []};
  for (let i = 0; i < MAX; i++) {
    const s = o.formes[i];
    if (!s) { for (const k in V) V[k].push(0, 0, 0, 0); continue; }
    const [x, y, z] = s.m.map((v, k) => v.map(e => e * 2 / s.d[k]));
    V.A.push(...x, TYPES.indexOf(s.f)); V.B.push(...y, s.trou ? 1 : 0); V.Z.push(...z, 0); V.C.push(...s.c, 1);
    V.K.push(...rvb(o.groupe && o.couleur || s.couleur), 1);
  }
  gl.useProgram(P1.p);
  for (const k in V) gl.uniform4fv(P1.u(k), new Float32Array(V[k]));
  gl.uniform3fv(P1.u('O'), o.cam.vise); for (const k of 'XYF') gl.uniform3fv(P1.u(k), a[k]);
  gl.uniform3fv(P1.u('fond'), rvb(o.fond)); gl.uniform2f(P1.u('taille'), W, H);
  gl.uniform1i(P1.u('nb'), Math.min(o.formes.length, MAX)); gl.uniform1f(P1.u('echelle'), o.echelle * fin); gl.uniform1f(P1.u('groupe'), o.groupe ? 1 : 0); gl.uniform1f(P1.u('plan'), o.plan || 0);
  gl.viewport(0, 0, W, H);
  for (const i of [0, 1]) { gl.bindFramebuffer(gl.FRAMEBUFFER, FB[i]); gl.uniform1f(P1.u('sortie'), i); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(P2.p);
  TX.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
  gl.uniform1i(P2.u('couleurs'), 0); gl.uniform1i(P2.u('faces'), 1); gl.uniform2f(P2.u('pas'), 1 / LT[0], 1 / LT[1]); gl.uniform1f(P2.u('fin'), fin);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
  ctx.drawImage(toile, 0, toile.height - h, w, h, 0, 0, w, h);
}

const FACE = {lacet: 0, hauteur: 0}, ANGLE = {lacet: -.6, hauteur: .56};
// Une vue 3D dans une balise canvas. donnees() renvoie {formes, groupe, couleur, plan} ; dessus(ctx, vue) ajoute des traits et du texte.
class Vue {
  constructor(canvas, donnees, {largeur = 120, vise = [0, 0, 15], cam, dessus, fixe} = {}) {
    Object.assign(this, {canvas, donnees, largeur, dessus, ctx: canvas.getContext('2d'), cam: cam || {...ANGLE}, vise, liees: [this]});
    if (!gl) return;
    this.ro = new ResizeObserver(() => this.demander()); this.ro.observe(canvas);
    vues.add(this);
    if (!fixe) this.pivoter();
  }
  fermer() { this.ro?.disconnect(); vues.delete(this); }
  demander(rapide) {
    clearTimeout(this.net);
    this.rapide = !!rapide;
    if (rapide) this.net = setTimeout(() => this.demander(), 140);
    this.prevue ||= requestAnimationFrame(() => { this.prevue = 0; this.peindre(); });
  }
  peindre() {
    const l = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!l || !h || !gl) return;
    const dpr = this.rapide ? 1 : Math.min(devicePixelRatio || 1, 2), w = Math.round(l * dpr), H = Math.round(h * dpr);
    if (this.canvas.width !== w || this.canvas.height !== H) { this.canvas.width = w; this.canvas.height = H; }
    this.l = l; this.h = h; this.k = Math.min(l, h * 1.5) / this.largeur;
    const fond = getComputedStyle(this.canvas).getPropertyValue('--fond').trim() || '#2b3fe0';
    dessiner(this.ctx, w, H, {...this.donnees(), cam: {...this.cam, vise: this.vise}, echelle: this.k * dpr, rapide: this.rapide, fond});
    if (this.dessus) { this.ctx.save(); this.ctx.scale(dpr, dpr); this.dessus(this.ctx, this); this.ctx.restore(); }
  }
  // Point du plan vers écran, et écran vers rayon.
  ecran(p) { const a = axes(this.cam), v = [0,1,2].map(i => p[i] - this.vise[i]); return [this.l/2 + dot(v, a.X) * this.k, this.h/2 - dot(v, a.Y) * this.k]; }
  rayon(x, y) { const a = axes(this.cam), u = (x - this.l/2) / this.k, w = (this.h/2 - y) / this.k; return {o: [0,1,2].map(i => this.vise[i] + a.X[i]*u + a.Y[i]*w - a.F[i]*600), d: a.F}; }
  angle(lacet, hauteur) { Object.assign(this.cam, {lacet, hauteur: Math.max(-.7, Math.min(1.5707, hauteur))}); this.liees.forEach(v => v.demander(true)); }
  pivoter() {
    const c = this.canvas; let d = null;
    c.addEventListener('pointerdown', e => { if (e.defaultPrevented || e.button > 0) return; d = [e.clientX, e.clientY, this.cam.lacet, this.cam.hauteur]; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (d) this.angle(d[2] - (e.clientX - d[0]) * .01, d[3] + (e.clientY - d[1]) * .01); });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => d = null);
  }
}
return {Vue, MAX, DROIT, FACE, ANGLE, demi, tourner, basculer, matiere, traverse, axes, disponible: !!gl};
})();
