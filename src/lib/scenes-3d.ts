// Scènes 3D du site (Three.js). Ce module n'est chargé que dans le navigateur,
// à la demande, par src/components/scene-3d.tsx.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type SceneName = "robot" | "methode" | "fete";

export type Scene3DHandle = {
  resize: (width: number, height: number) => void;
  /** time en secondes ; pointer entre -1 et 1 sur chaque axe. */
  render: (time: number, pointer: { x: number; y: number }) => void;
  /** Appareil lent : moins de pixels, ombres figées et matières simplifiées. */
  lowerQuality: () => void;
  /** Le robot saute de joie. */
  cheer: (time: number) => void;
  dispose: () => void;
};

type Content = {
  object: THREE.Object3D;
  /** Boîte à cadrer : largeur, hauteur et hauteur du centre. */
  frame: { width: number; height: number; centerY: number };
  update: (time: number, pointer: { x: number; y: number }) => void;
  cheer?: (time: number) => void;
};

const COLORS = {
  blue: "#2f7bff",
  orange: "#f7891f",
  yellow: "#ffc61a",
  green: "#2fd36a",
  violet: "#a35cff",
  cyan: "#45dcf2",
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const random = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};

const matte = (color: string, options: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.4, ...options });
const glossy = (color: string, options: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, ...options });
const glow = (color: string, intensity = 1.5) =>
  new THREE.MeshStandardMaterial({ color: "#0a2a33", emissive: color, emissiveIntensity: intensity });

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.castShadow = true;
  object.receiveShadow = true;
  return object;
}
function group(...children: THREE.Object3D[]) {
  const object = new THREE.Group();
  if (children.length) object.add(...children);
  return object;
}
function at<T extends THREE.Object3D>(object: T, x: number, y: number, z = 0) {
  object.position.set(x, y, z);
  return object;
}
const box = (w: number, h: number, d: number, radius: number) => new RoundedBoxGeometry(w, h, d, 5, radius);

/** Texte dessiné sur une image, posé à plat sur un objet. */
function label(text: string, width: number, height: number, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = Math.round((256 * height) / width);
  const context = canvas.getContext("2d")!;
  context.fillStyle = color;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `900 ${canvas.height * 0.82}px Montserrat, "Segoe UI", Arial, sans-serif`;
  context.fillText(text, canvas.width / 2, canvas.height / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.5 }),
  );
}

/** Le robot étudiant des vidéos : environ 3,9 unités de haut, pieds à y = 0. */
function createRobot() {
  const white = glossy("#f4f7ff");
  const blue = glossy(COLORS.blue);
  const orange = glossy(COLORS.orange);
  const light = glow(COLORS.cyan);
  const sphere = new THREE.SphereGeometry(1, 36, 24);
  const ellipsoid = (material: THREE.Material, position: number[], scale: number[]) => {
    const object = mesh(sphere, material, position[0], position[1], position[2]);
    object.scale.set(scale[0], scale[1], scale[2]);
    return object;
  };

  const feet = [-1, 1].map((side) => ellipsoid(blue, [side * 0.34, 0.17, 0.1], [0.3, 0.19, 0.42]));
  const body = group(ellipsoid(white, [0, 1.02, 0], [0.76, 0.84, 0.64]));
  const badge = label("IA", 0.62, 0.34, COLORS.blue);
  badge.castShadow = false;
  body.add(at(badge, 0, 1.0, 0.665));

  // Écharpe aux couleurs de la Côte d'Ivoire et d'IA CAMP CI.
  [COLORS.green, COLORS.yellow, COLORS.orange].forEach((color, index) => {
    const ring = mesh(
      new THREE.TorusGeometry(0.47 - index * 0.02, 0.085, 14, 40),
      matte(color, { roughness: 0.7 }),
      0,
      1.6 + index * 0.12,
    );
    ring.rotation.x = Math.PI / 2;
    body.add(ring);
  });
  const scarf = mesh(box(0.24, 0.62, 0.1, 0.05), matte(COLORS.orange, { roughness: 0.7 }), 0.42, 1.36, 0.54);
  scarf.rotation.set(-0.12, 0, 0.16);
  body.add(scarf);

  const arms = [-1, 1].map((side) => {
    const arm = group(
      mesh(new THREE.CapsuleGeometry(0.14, 0.55, 6, 18), white, 0, -0.42),
      ellipsoid(blue, [0, -0.86, 0], [0.22, 0.22, 0.22]),
    );
    body.add(at(arm, side * 0.74, 1.42));
    return arm;
  });

  const head = at(group(), 0, 1.9);
  body.add(head);
  head.add(
    mesh(box(2, 1.5, 1.35, 0.55), white, 0, 0.72),
    mesh(box(1.62, 1.06, 0.34, 0.165), glossy("#071633", { roughness: 0.12 }), 0, 0.7, 0.58),
  );
  for (const side of [-1, 1]) {
    const ear = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 28), orange, side * 1.03, 0.72);
    ear.rotation.z = Math.PI / 2;
    head.add(ear);
  }

  const smile = (radius: number, y: number) => {
    const mouth = mesh(new THREE.TorusGeometry(radius, 0.045, 10, 24, Math.PI), light, 0, y);
    mouth.rotation.z = Math.PI;
    return mouth;
  };
  const openEyes = at(group(...[-1, 1].map((side) => ellipsoid(light, [side * 0.38, 0, 0], [0.13, 0.19, 0.05]))), 0, 0.78);
  const calm = group(openEyes, smile(0.16, 0.5));
  const happy = group(
    ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.17, 0.055, 10, 24, Math.PI), light, side * 0.38, 0.72)),
    smile(0.22, 0.52),
  );
  calm.position.z = happy.position.z = 0.765;
  head.add(calm, happy);

  // Toque de diplômé, comme sur le logo.
  const board = mesh(box(1.5, 0.1, 1.5, 0.04), matte("#1d4ba6", { roughness: 0.6 }), 0, 0.31);
  board.rotation.y = Math.PI / 4;
  const yellow = matte(COLORS.yellow);
  const tassel = at(
    group(
      mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), yellow, 0, -0.25),
      mesh(new THREE.CylinderGeometry(0.05, 0.1, 0.24, 14), yellow, 0, -0.58),
    ),
    0.78,
    0.36,
    0.28,
  );
  const cap = at(
    group(
      mesh(new THREE.CylinderGeometry(0.6, 0.66, 0.34, 36), matte("#173f8c", { roughness: 0.6 }), 0, 0.1),
      board,
      mesh(new THREE.SphereGeometry(0.07, 14, 10), yellow, 0, 0.39),
      tassel,
    ),
    0,
    1.42,
  );
  cap.rotation.set(0.06, 0, -0.07);
  head.add(cap);

  const object = group(...feet, body);
  return {
    object,
    pose(time: number, options: { joy: boolean; left: number; right: number; turn: number; nod: number; jump: number }) {
      calm.visible = !options.joy;
      happy.visible = options.joy;
      openEyes.scale.y = (time + 0.3) % 3.4 < 0.13 ? 0.12 : 1;
      const breath = Math.sin(time * 2.4);
      body.position.y = options.jump + breath * 0.025;
      feet.forEach((foot) => (foot.position.y = 0.17 + options.jump));
      arms[0].rotation.z = -options.left;
      arms[1].rotation.z = options.right;
      head.rotation.set(options.nod, options.turn, breath * 0.02);
      tassel.rotation.z = Math.sin(time * 3) * 0.12;
    },
  };
}

/** Socle rond avec un anneau lumineux. */
function podium(radius: number, color: string) {
  const ring = mesh(new THREE.TorusGeometry(radius * 1.0, 0.035, 10, 72), glow(color, 2.2), 0, -0.06);
  ring.rotation.x = Math.PI / 2;
  ring.castShadow = false;
  const base = mesh(new THREE.CylinderGeometry(radius * 1.12, radius * 1.18, 0.16, 64), glossy("#0c1f42"), 0, -0.3);
  return group(mesh(new THREE.CylinderGeometry(radius, radius * 1.04, 0.24, 64), glossy("#16356e"), 0, -0.12), ring, base);
}

function lightBulb() {
  const bulb = mesh(
    new THREE.SphereGeometry(0.34, 28, 20),
    new THREE.MeshPhysicalMaterial({ color: COLORS.yellow, emissive: COLORS.yellow, emissiveIntensity: 0.55, roughness: 0.2, clearcoat: 1 }),
    0,
    0.16,
  );
  const metal = matte("#cfd9ea", { metalness: 0.7, roughness: 0.3 });
  return group(
    bulb,
    mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.2, 24), metal, 0, -0.22),
    mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.1, 24), metal, 0, -0.36),
  );
}

function chip(size: number, color: string) {
  const object = group(
    mesh(box(size, size, size * 0.2, size * 0.06), glossy("#10264f")),
    mesh(box(size * 0.62, size * 0.62, size * 0.1, size * 0.05), glossy(color), 0, 0, size * 0.1),
  );
  const pin = new THREE.BoxGeometry(size * 0.08, size * 0.2, size * 0.06);
  const metal = matte("#dfe8f7", { metalness: 0.7, roughness: 0.3 });
  for (let side = 0; side < 4; side++) {
    for (const offset of [-0.28, 0, 0.28]) {
      const arm = mesh(pin, metal, offset * size, size * 0.56, 0);
      const holder = group(arm);
      holder.rotation.z = (side * Math.PI) / 2;
      object.add(holder);
    }
  }
  const text = label("IA", size * 0.46, size * 0.25, "#ffffff");
  object.add(at(text, 0, 0, size * 0.156));
  return object;
}

function speechBubble() {
  const object = group(mesh(box(0.95, 0.62, 0.22, 0.1), glossy(COLORS.violet)));
  const tail = mesh(new THREE.ConeGeometry(0.13, 0.26, 4), glossy(COLORS.violet), -0.22, -0.38);
  tail.rotation.set(Math.PI, 0, 0.35);
  object.add(tail);
  [-0.23, 0, 0.23].forEach((x) =>
    object.add(mesh(new THREE.SphereGeometry(0.065, 16, 12), matte("#ffffff"), x, 0, 0.12)),
  );
  return object;
}

function magnifier() {
  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(0.5, 40),
    new THREE.MeshPhysicalMaterial({ color: "#9deeff", transparent: true, opacity: 0.35, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide }),
  );
  const object = group(
    mesh(new THREE.TorusGeometry(0.52, 0.085, 16, 48), glossy(COLORS.cyan)),
    mesh(new THREE.CapsuleGeometry(0.095, 0.6, 6, 18), glossy(COLORS.blue), 0, -0.98),
    lens,
  );
  object.rotation.z = 0.6;
  return group(at(object, -0.22, 0.32));
}

function rocket() {
  const profile = [
    [0, 0.95], [0.12, 0.82], [0.24, 0.6], [0.31, 0.32], [0.33, 0.02], [0.29, -0.32], [0.2, -0.5], [0, -0.5],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const object = group(mesh(new THREE.LatheGeometry(profile, 36), glossy("#f4f7ff", { side: THREE.DoubleSide })));
  const nose = [[0, 0.99], [0.14, 0.83], [0.262, 0.58], [0.25, 0.56], [0, 0.56]].map(([x, y]) => new THREE.Vector2(x, y));
  object.add(mesh(new THREE.LatheGeometry(nose, 36), glossy(COLORS.green, { side: THREE.DoubleSide })));
  const porthole = mesh(new THREE.TorusGeometry(0.12, 0.035, 12, 28), glossy(COLORS.orange), 0, 0.24, 0.31);
  object.add(porthole, mesh(new THREE.SphereGeometry(0.11, 20, 14), glow(COLORS.cyan, 0.9), 0, 0.24, 0.26));
  for (let index = 0; index < 3; index++) {
    const fin = mesh(box(0.09, 0.42, 0.34, 0.04), glossy(COLORS.orange), 0, -0.42, 0.34);
    fin.rotation.x = -0.25;
    const holder = group(fin);
    holder.rotation.y = Math.PI + ((index - 1) * Math.PI * 2) / 3;
    object.add(holder);
  }
  const flame = mesh(new THREE.ConeGeometry(0.17, 0.55, 20), glow(COLORS.yellow, 2.4), 0, -0.78);
  flame.rotation.x = Math.PI;
  flame.castShadow = false;
  object.add(flame);
  return { object, flame };
}

function createConfetti(count: number) {
  const colors = [COLORS.yellow, COLORS.orange, COLORS.blue, "#ffffff", COLORS.violet, COLORS.green];
  const confetti = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.15, 0.09, 0.02),
    new THREE.MeshStandardMaterial({ roughness: 0.5 }),
    count,
  );
  confetti.frustumCulled = false;
  for (let index = 0; index < count; index++) confetti.setColorAt(index, new THREE.Color(colors[index % colors.length]));
  const dummy = new THREE.Object3D();
  return {
    object: confetti,
    /** elapsed : secondes depuis le lancer. */
    update(elapsed: number) {
      confetti.visible = elapsed > 0 && elapsed < 2.6;
      if (!confetti.visible) return;
      const spread = 1 - Math.exp(-elapsed * 1.8);
      const size = 1 - clamp((elapsed - 1.9) / 0.7);
      for (let index = 0; index < count; index++) {
        dummy.position.set(
          (random(index) - 0.5) * 6 * spread,
          2 + (2 + random(index + 50) * 3) * spread - 1.1 * elapsed * elapsed,
          (random(index + 99) - 0.6) * 2.4 * spread,
        );
        dummy.rotation.set(elapsed * (3 + random(index) * 7), elapsed * 4 * random(index + 7), index);
        dummy.scale.setScalar(Math.max(0.001, size));
        dummy.updateMatrix();
        confetti.setMatrixAt(index, dummy.matrix);
      }
      confetti.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Accueil : le robot sur son socle, entouré d'objets qui flottent. */
function robotContent(celebrates: boolean): Content {
  const robot = createRobot();
  const confetti = createConfetti(70);
  const root = group(podium(1.55, celebrates ? COLORS.orange : COLORS.cyan), robot.object, confetti.object);
  const satellites = [lightBulb(), chip(0.72, COLORS.orange), speechBubble()];
  if (!celebrates) root.add(...satellites);

  // Placés autour du robot, sans jamais passer devant son visage.
  const spots = [[-2.1, 3], [-2.2, 1.15], [2.15, 2.75]];

  let cheeredAt = -10;
  const look = { x: 0, y: 0 };
  return {
    object: root,
    frame: celebrates ? { width: 4.4, height: 5.2, centerY: 1.95 } : { width: 5.4, height: 4.9, centerY: 1.75 },
    cheer: (time) => {
      if (time - cheeredAt > 2) cheeredAt = time;
    },
    update(time, pointer) {
      look.x += (pointer.x - look.x) * 0.08;
      look.y += (pointer.y - look.y) * 0.08;
      // La scène « fête » se relance toute seule toutes les 6 secondes.
      const since = celebrates && time - cheeredAt > 2.6 ? (time % 6) - 0.4 : time - cheeredAt;
      const cheering = since > 0 && since < 1.8;
      const jump = cheering ? Math.abs(Math.sin((since / 1.8) * Math.PI * 3)) * 0.42 * (1 - since / 2.4) : 0;
      const wave = clamp(Math.sin(time * 0.9) * 4 - 2.4);
      const raised = clamp(Math.min(since, 1.8 - since) * 5) * 2.4;
      robot.pose(time, {
        joy: cheering || celebrates || wave > 0.5,
        left: Math.max(0.28, raised),
        right: Math.max(0.28 + wave * (2.1 + Math.sin(time * 9) * 0.22), raised),
        turn: look.x * 0.55 + Math.sin(time * 0.6) * 0.1,
        nod: look.y * 0.25,
        jump,
      });
      robot.object.rotation.y = look.x * 0.18;
      confetti.update(since);
      satellites.forEach((satellite, index) => {
        const [x, y] = spots[index];
        satellite.position.set(
          x + Math.cos(time * 0.8 + index * 2) * 0.12 + look.x * 0.12,
          y + Math.sin(time * 1.3 + index * 2) * 0.16,
          Math.sin(time * 0.8 + index * 2) * 0.35,
        );
        satellite.rotation.set(0.1, Math.sin(time + index) * 0.45, Math.sin(time * 0.8 + index) * 0.12);
      });
    },
  };
}

/** Méthode : besoin réel → outils IA → solution testée, reliés par une bille lumineuse. */
function methodContent(): Content {
  const ship = rocket();
  const items = [magnifier(), chip(1.05, COLORS.orange), ship.object];
  const colors = [COLORS.cyan, COLORS.orange, COLORS.green];
  const root = group();
  const positions = [-2.6, 0, 2.6];
  positions.forEach((x, index) => {
    root.add(at(podium(0.82, colors[index]), x, 0), at(items[index], x, 1.35));
  });
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.6, 0.1, 0.95),
    new THREE.Vector3(-1.3, 0.55, 1.15),
    new THREE.Vector3(0, 0.1, 0.95),
    new THREE.Vector3(1.3, 0.55, 1.15),
    new THREE.Vector3(2.6, 0.1, 0.95),
  ]);
  const wire = mesh(
    new THREE.TubeGeometry(path, 80, 0.022, 8),
    new THREE.MeshBasicMaterial({ color: "#5b9dff", transparent: true, opacity: 0.6 }),
  );
  wire.castShadow = false;
  const ball = mesh(new THREE.SphereGeometry(0.12, 20, 16), glow(COLORS.yellow, 2.6));
  ball.castShadow = false;
  root.add(wire, ball);

  return {
    object: root,
    frame: { width: 7.6, height: 3.6, centerY: 1.05 },
    update(time, pointer) {
      root.rotation.y = pointer.x * 0.14;
      const progress = (time % 5) / 5;
      path.getPointAt(progress, ball.position);
      items.forEach((item, index) => {
        // Chaque objet réagit quand la bille passe devant lui.
        const distance = Math.abs(progress - index / 2);
        const pulse = Math.pow(1 - clamp(distance / 0.14), 2);
        item.position.y = 1.35 + Math.sin(time * 1.5 + index * 1.4) * 0.07 + pulse * 0.24;
        item.scale.setScalar(1 + pulse * 0.12);
        item.rotation.y = Math.sin(time * 0.7 + index) * 0.4;
      });
      ship.object.rotation.z = -0.22;
      ship.flame.scale.set(1, 0.8 + Math.sin(time * 22) * 0.16, 1);
    },
  };
}

export function createScene(name: SceneName, canvas: HTMLCanvasElement): Scene3DHandle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const generator = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = generator.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;

  const key = new THREE.DirectionalLight("#fff6e8", 2.2);
  key.position.set(-4, 9, 8);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -3, near: 1, far: 24 });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight("#7fb0ff", 2.2);
  rim.position.set(6, 5, -4);
  scene.add(key, rim);

  const content = name === "methode" ? methodContent() : robotContent(name === "fete");
  scene.add(content.object);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
  let maxPixelRatio = 2;
  const tangent = Math.tan((camera.fov * Math.PI) / 360);

  return {
    resize(width, height) {
      const { frame } = content;
      camera.aspect = width / height;
      const distance = Math.max(frame.height / 2 / tangent, frame.width / 2 / (tangent * camera.aspect)) + 1.2;
      camera.position.set(0, frame.centerY + distance * 0.11, distance);
      camera.lookAt(0, frame.centerY, 0);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio));
      renderer.setSize(width, height, false);
    },
    render(time, pointer) {
      content.update(time, pointer);
      renderer.render(scene, camera);
    },
    lowerQuality() {
      maxPixelRatio = 0.75;
      renderer.shadowMap.autoUpdate = false;
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        for (const material of [object.material].flat()) {
          if (material instanceof THREE.MeshPhysicalMaterial) material.clearcoat = 0;
        }
      });
    },
    cheer: (time) => content.cheer?.(time),
    dispose() {
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        for (const material of [object.material].flat() as THREE.MeshStandardMaterial[]) {
          material.map?.dispose();
          material.dispose();
        }
        if (object instanceof THREE.InstancedMesh) object.dispose();
      });
      room.dispose();
      environment.dispose();
      generator.dispose();
      renderer.dispose();
    },
  };
}
