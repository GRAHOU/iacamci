// Studio 3D des vidéos : décor, lumière, texte en volume, robot et accessoires.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { TTFLoader } from "three/addons/loaders/TTFLoader.js";
import { Font } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";

export { THREE };
export const C = { navy: "#0a2559", blanc: "#ffffff", bleu: "#2f7bff", orange: "#f7891f", jaune: "#ffc61a", vert: "#2fd36a", violet: "#a35cff", cyan: "#45dcf2", rouge: "#e23b2e" };
export const cl = (x) => Math.max(0, Math.min(1, x));
export const out = (x) => 1 - Math.pow(1 - cl(x), 4);
export const doux = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
export const dos = (x) => { x = cl(x); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
export const rebond = (x) => { x = cl(x); const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; };
export const alea = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export const choc = (u, t, d = .4) => (u > t && u < t + d ? Math.sin((u - t) * 60) * (1 - (u - t) / d) : 0);

export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .35, ...o });
const vernis = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .28, clearcoat: 1, clearcoatRoughness: .12, ...o });
export const maille = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export const groupe = (...e) => { const g = new THREE.Group(); if (e.length) g.add(...e); return g; };
export const poser = (o, x, y, z = 0) => { o.position.set(x, y, z); return o; };

let police;
export async function charger() {
  police = new Font(new TTFLoader().parse(await (await fetch("https://cdn.jsdelivr.net/fontsource/fonts/montserrat@5.2.8/latin-900-normal.ttf")).arrayBuffer()));
}

export function moteur() {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(1080, 1920);
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = 1.12;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.append(r.domElement);
  const env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
  return { r, env };
}

// Fond de studio sans angle : le sol remonte en courbe derrière les objets.
export function plateau(env, couleur) {
  const s = new THREE.Scene();
  s.environment = env; s.environmentIntensity = .5;
  const p = [[14, 0], [-1, 0]];
  for (let i = 1; i <= 16; i++) { const a = i / 16 * Math.PI / 2; p.push([-1 - Math.sin(a) * 4, 4 - Math.cos(a) * 4]); }
  p.push([-5, 22]);
  const pos = [], idx = [];
  p.forEach(([z, y], i) => { pos.push(-20, y, z, 20, y, z); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const fond = new THREE.Mesh(g, mat(couleur, { roughness: .85, side: THREE.DoubleSide })); fond.receiveShadow = true;
  const cle = new THREE.DirectionalLight("#fff6e8", 2.3);
  cle.position.set(-5, 11, 9); cle.target.position.set(0, 2.5, 0); cle.castShadow = true;
  Object.assign(cle.shadow.camera, { left: -7, right: 7, top: 8, bottom: -7, near: 1, far: 30 });
  cle.shadow.mapSize.set(2048, 2048); cle.shadow.radius = 5; cle.shadow.bias = -.0004; cle.shadow.normalBias = .02;
  const contre = new THREE.DirectionalLight("#bcd4ff", 1.6); contre.position.set(7, 6, -3);
  s.add(fond, cle, cle.target, contre);
  return s;
}

// Texte en volume, une pièce par lettre pour pouvoir les animer. Centré en x, base à y = 0.
const glyphes = new Map();
export function texte(str, taille, couleur, { cote, epaisseur = .3 } = {}) {
  const g = groupe(), k = taille / police.data.resolution;
  const face = mat(couleur, { roughness: .3 }), flanc = mat(cote ?? new THREE.Color(couleur).multiplyScalar(.55), { roughness: .5 });
  let x = 0;
  for (const c of str) {
    const gl = police.data.glyphs[c];
    if (!gl) throw new Error("Caractère absent : " + c);
    if (c !== " ") {
      const cle = [c, taille, epaisseur].join();
      if (!glyphes.has(cle)) glyphes.set(cle, new TextGeometry(c, { font: police, size: taille, depth: epaisseur, curveSegments: 8, bevelEnabled: true, bevelThickness: taille * .035, bevelSize: taille * .018, bevelSegments: 3 }));
      const m = maille(glyphes.get(cle), [face, flanc], x, 0, 0); g.add(m);
    }
    x += gl.ha * k - taille * .035;
  }
  g.children.forEach((m) => { m.position.x -= x / 2; m.userData.o = m.position.clone(); });
  g.userData.largeur = x;
  return g;
}
export const lignes = (t, taille, couleur, inter = 1.42, o) => { const g = groupe(); t.forEach((l, i) => g.add(poser(texte(l, taille, couleur, o), 0, -i * taille * inter))); g.userData.lignes = g.children.slice(); return g; };
// Entrées et sorties des lettres.
export const pluie = (g, u, t, pas = .025) => g.children.forEach((m, i) => { const k = (u - t - i * pas) / .5, o = m.userData.o; m.visible = k > 0; m.position.set(o.x, o.y + (1 - rebond(k)) * 5, o.z); m.rotation.z = (1 - cl(k)) * (alea(i) - .5) * 2; });
export const ecrouler = (g, u, t, sol) => g.children.forEach((m, i) => { const k = Math.max(0, u - t - i * .03), o = m.userData.o, y = Math.max(sol, o.y - 9 * k * k), pose = y <= sol ? Math.sqrt((o.y - sol) / 9) : k; m.position.set(o.x + (alea(i) - .5) * 1.4 * pose, y, o.z + pose * (1 + alea(i + 5))); m.rotation.set(-pose * 1.9, 0, (alea(i + 9) - .5) * 2.4 * pose); });
export const surgir = (o, u, t, d = .35) => { o.visible = u > t; o.scale.setScalar(Math.max(.001, dos((u - t) / d))); };
export const claquer = (o, u, t, z = 7) => { o.visible = u >= t; o.userData.z ??= o.position.z; o.position.z = o.userData.z + (1 - out((u - t) / .28)) * z; };

// Plaque arrondie avec une image dessinée sur la face avant.
const PX = 260;
export function plaque(w, h, couleur, dessin, { r = .22, e = .2 } = {}) {
  const s = new THREE.Shape(), a = w / 2, b = h / 2;
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2);
  s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
  const g = groupe(maille(new THREE.ExtrudeGeometry(s, { depth: e, bevelThickness: .035, bevelSize: .03, bevelSegments: 4, curveSegments: 12 }), mat(couleur, { roughness: .4 }), 0, 0, -e));
  if (dessin) {
    const c = document.createElement("canvas"); c.width = Math.round(w * PX); c.height = Math.round(h * PX);
    const x = c.getContext("2d"), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .5 })); m.position.z = .045; m.receiveShadow = true; g.add(m);
    g.userData.peindre = (...p) => { const cle = JSON.stringify(p); if (cle === g.userData.cle) return; g.userData.cle = cle; x.clearRect(0, 0, c.width, c.height); x.save(); x.beginPath(); x.roundRect(0, 0, c.width, c.height, r * PX); x.clip(); dessin(x, c.width, c.height, ...p); x.restore(); tex.needsUpdate = true; };
    g.userData.peindre();
  }
  return g;
}
export function couper(x, t, max) { const l = []; let c = ""; for (const m of t.split(" ")) { if (c && x.measureText(c + " " + m).width > max) { l.push(c); c = m; } else c = c ? c + " " + m : m; } l.push(c); return l; }
// Bulle de message : petit nom en haut, texte dessous. n = lettres visibles.
export const bulle = (nom, msg, w, h, fond, encre, accent, corps = .225) => plaque(w, h, fond, (x, W, H, n = 999) => {
  const m = .22 * PX; x.textBaseline = "top"; x.fillStyle = accent; x.font = `700 ${.16 * PX}px Poppins`; x.fillText(nom, m, .17 * PX);
  x.fillStyle = encre; x.font = `600 ${corps * PX}px Poppins`; let reste = n;
  couper(x, msg, W - 2 * m).forEach((l, i) => { x.fillText(l.slice(0, Math.max(0, reste)), m, (.42 + i * corps * 1.3) * PX); reste -= l.length + 1; });
});
export const etiquette = (t, w, h, fond, encre, corps = .3) => plaque(w, h, fond, (x, W, H) => { x.fillStyle = encre; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `700 ${corps * PX}px Poppins`; const l = t.split("|"); l.forEach((s, i) => x.fillText(s, W / 2, H / 2 + (i - (l.length - 1) / 2) * corps * 1.28 * PX + .02 * PX)); });
export async function image(src, w, h) {
  const t = await new THREE.TextureLoader().loadAsync(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  m.position.z = .05; return m;
}

// Robot étudiant : environ 3,9 unités de haut, pieds à y = 0.
export function robot() {
  const corps = vernis("#f4f7ff"), bleu = vernis(C.bleu), orange = vernis(C.orange), noir = vernis("#071633", { roughness: .12 }), lueur = new THREE.MeshStandardMaterial({ color: "#0a2a33", emissive: C.cyan, emissiveIntensity: 1.5 });
  const sph = new THREE.SphereGeometry(1, 40, 28), ell = (m, x, y, z, a, b, c) => { const o = maille(sph, m, x, y, z); o.scale.set(a, b, c); return o; };
  const r = groupe(), buste = groupe(), tete = groupe();
  const pieds = [-1, 1].map((s) => ell(bleu, s * .34, .17, .1, .3, .19, .42)); r.add(...pieds, buste);
  buste.add(ell(corps, 0, 1.02, 0, .76, .84, .64));
  const ia = texte("IA", .26, C.bleu, { epaisseur: .06 }); poser(ia, 0, .93, .62); ia.rotation.x = -.02; buste.add(ia);
  [C.vert, C.jaune, C.orange].forEach((c, i) => { const t = maille(new THREE.TorusGeometry(.47 - i * .02, .085, 16, 48), mat(c, { roughness: .7 }), 0, 1.6 + i * .12, 0); t.rotation.x = Math.PI / 2; buste.add(t); });
  const pan = maille(new RoundedBoxGeometry(.24, .62, .1, 4, .05), mat(C.orange, { roughness: .7 }), .36, 1.36, .56); pan.rotation.set(-.12, 0, .16); buste.add(pan);
  const bras = [-1, 1].map((s) => { const b = groupe(maille(new THREE.CapsuleGeometry(.14, .55, 8, 20), corps, 0, -.42, 0), ell(bleu, 0, -.86, 0, .22, .22, .22)); poser(b, s * .74, 1.42, 0); buste.add(b); return b; });
  buste.add(poser(tete, 0, 1.9, 0));
  tete.add(maille(new RoundedBoxGeometry(2, 1.5, 1.35, 8, .55), corps, 0, .72, 0), maille(new RoundedBoxGeometry(1.62, 1.06, .34, 8, .165), noir, 0, .7, .58));
  [-1, 1].forEach((s) => { const o = maille(new THREE.CylinderGeometry(.3, .3, .2, 32), orange, s * 1.03, .72, 0); o.rotation.z = Math.PI / 2; tete.add(o); });
  // Visages : un seul visible à la fois.
  const arc = (rx, a, e = .055) => maille(new THREE.TorusGeometry(rx, e, 12, 28, a), lueur), yeux = (f) => groupe(...[-1, 1].map((s) => { const o = f(s); o.position.x += s * .38; o.position.y += .78; return o; }));
  const oeil = (a, b) => ell(lueur, 0, 0, 0, a, b, .05), barre = (s, a) => { const o = maille(new THREE.CapsuleGeometry(.06, .26, 6, 14), lueur); o.rotation.z = Math.PI / 2 + s * a; return o; };
  const sourire = (l, y) => { const o = arc(l, Math.PI, .045); o.rotation.z = Math.PI; o.position.y = y; return o; };
  const V = {
    normal: groupe(yeux(() => oeil(.13, .19)), sourire(.16, .5)),
    joie: groupe(yeux(() => { const o = arc(.17, Math.PI); o.position.y = -.06; return o; }), sourire(.22, .52)),
    choc: groupe(yeux(() => oeil(.21, .25)), ell(lueur, 0, .42, 0, .1, .13, .05)),
    gene: groupe(yeux((s) => barre(s, -.35)), poser(arc(.15, Math.PI, .045), 0, .36)),
    fache: groupe(yeux((s) => barre(s, .4)), poser(arc(.17, Math.PI, .045), 0, .36)),
  };
  Object.values(V).forEach((v) => { v.position.z = .765; tete.add(v); });
  // Toque de diplômé, comme sur le logo.
  const toque = groupe(maille(new THREE.CylinderGeometry(.6, .66, .34, 40), mat("#12326f", { roughness: .6 }), 0, .1, 0));
  const plat = maille(new RoundedBoxGeometry(1.5, .1, 1.5, 3, .04), mat("#163c86", { roughness: .6 }), 0, .31, 0); plat.rotation.y = Math.PI / 4;
  const gland = groupe(maille(new THREE.CylinderGeometry(.025, .025, .5, 8), mat(C.jaune), 0, -.25, 0), maille(new THREE.CylinderGeometry(.05, .1, .24, 16), mat(C.jaune), 0, -.58, 0)); poser(gland, .78, .36, .28);
  toque.add(plat, maille(new THREE.SphereGeometry(.07, 16, 12), mat(C.jaune), 0, .39, 0), gland); poser(toque, 0, 1.42, 0); toque.rotation.set(.06, 0, -.07); tete.add(toque);
  // pose : { visage, bg/bd = levée des bras gauche/droit (rad), av = bras vers l'avant, tx/ty/tz = tête, saut }
  const pose = (t, { visage = "normal", bg = .25, bd = .25, avg = 0, avd = 0, tx = 0, ty = 0, tz = 0, saut = 0 } = {}) => {
    for (const k in V) V[k].visible = k === visage;
    const cligne = visage === "normal" && (t + .3) % 2.1 < .12; V.normal.children[0].scale.y = cligne ? .15 : 1; V.normal.children[0].position.y = cligne ? .66 : 0;
    const souffle = Math.sin(t * 5); buste.position.y = saut + souffle * .02; buste.scale.y = 1 + souffle * .006; pieds.forEach((p) => { p.position.y = .17 + saut; });
    bras[0].rotation.set(-avg, 0, -bg); bras[1].rotation.set(-avd, 0, bd);
    tete.rotation.set(tx, ty, tz + souffle * .015); gland.rotation.z = Math.sin(t * 7) * .12 - tz;
  };
  pose(0);
  return Object.assign(r, { pose, toque, visages: V });
}

export function loupe() {
  const g = groupe(maille(new THREE.TorusGeometry(.8, .1, 20, 64), vernis(C.jaune)), maille(new THREE.CapsuleGeometry(.12, .95, 8, 20), vernis(C.orange), 0, -1.5, 0));
  const v = new THREE.Mesh(new THREE.CircleGeometry(.78, 48), new THREE.MeshPhysicalMaterial({ color: "#dff1ff", transparent: true, opacity: .2, roughness: .05, clearcoat: 1 })); g.add(v); return g;
}
// Horloge à volets : la dernière tuile tourne quand la minute change.
export function horloge(couleur) {
  const g = groupe(maille(new RoundedBoxGeometry(4.3, 1.95, .9, 6, .28), vernis(couleur), 0, 1.15, 0));
  [-1.4, 1.4].forEach((x) => g.add(maille(new THREE.CylinderGeometry(.16, .2, .24, 24), mat("#dfe6f5"), x, .1, 0)));
  const tuiles = [-1.52, -.6, .6, 1.52].map((x) => { const t = groupe(maille(new RoundedBoxGeometry(.84, 1.45, .2, 5, .09), mat("#ffffff", { roughness: .45 }))); g.add(poser(t, x, 1.15, .5)); return t; });
  [-.22, .22].forEach((y) => g.add(maille(new THREE.SphereGeometry(.09, 20, 14), mat("#ffffff"), 0, 1.15 + y, .47)));
  const chiffre = (c) => poser(texte(c, .74, "#0a2559", { epaisseur: .1 }), 0, -.37, .1);
  const jeux = {};
  const montrer = (h, k = 1) => { h.split("").forEach((c, i) => { const cle = i + c, t = tuiles[i]; jeux[cle] ??= (() => { const o = chiffre(c); t.add(o); return o; })(); for (const j in jeux) if (j[0] === String(i)) jeux[j].visible = j === cle; }); tuiles[3].rotation.x = (1 - out(k)) * -Math.PI; };
  return Object.assign(g, { montrer });
}
export function telephone(dessin) {
  const g = groupe(maille(new RoundedBoxGeometry(3.3, 4.75, .34, 8, .16), vernis("#0c1730"), 0, 0, -.18)), e = plaque(3, 4.4, "#fff3e2", dessin, { r: .2, e: .02 });
  e.position.z = .02; g.add(e); g.userData.peindre = e.userData.peindre; return g;
}
export { PX };
export function confettis(n = 90) {
  const cs = [C.jaune, C.orange, C.bleu, C.blanc, C.violet, C.cyan], m = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, .1, .02), new THREE.MeshStandardMaterial({ roughness: .5 }), n); m.castShadow = true; m.frustumCulled = false;
  for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color(cs[i % 6]));
  const o = new THREE.Object3D();
  m.userData.a = (u, t) => { const k = u - t; m.visible = k > 0; for (let i = 0; i < n; i++) { const vx = (alea(i) - .5) * 7, vy = 6 + alea(i + 50) * 6, f = 1 - Math.exp(-k * 1.6); o.position.set(vx * f, Math.max(.03, 1.5 + vy * f - 1.7 * k * k), -1.2 - alea(i + 99) * 1.4); const sol = o.position.y < .04; o.rotation.set(sol ? Math.PI / 2 : k * (4 + alea(i) * 8), sol ? 0 : k * 5 * alea(i + 7), i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
  return m;
}
export function avion() {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 1.3, -.95, .12, -.9, -.12, 0, -.8, 0, 0, 1.3, .12, 0, -.8, .95, .12, -.9, 0, 0, 1.3, -.12, 0, -.8, 0, -.42, -.8, 0, 0, 1.3, 0, -.42, -.8, .12, 0, -.8], 3)); g.computeVertexNormals();
  return groupe(maille(g, mat("#ffffff", { side: THREE.DoubleSide, flatShading: true })));
}
