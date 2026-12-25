
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const host = document.querySelector("#scene");
const loading = document.querySelector("#loading");
const letter = document.querySelector("#letter");
const replayButton = document.querySelector("#replay");
const starTitle = document.querySelector(".star-glow");

let scene, camera, renderer, clock;
let treeLevels = [];
let decorations = [];
let gifts = [];
let snow = [];
let star;
let animationStarted = false;
let startTime = 0;

const TREE_HEIGHT = 7.1;
const LEVELS = 17;

init();
animate();

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x03120c);
  scene.fog = new THREE.FogExp2(0x03120c, 0.035);

  camera = new THREE.PerspectiveCamera(
    38,
    host.clientWidth / host.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 4.2, 14.5);
  camera.lookAt(0, 3.1, 0);

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(host.clientWidth, host.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  host.appendChild(renderer.domElement);

  clock = new THREE.Clock();

  addLights();
  createGround();
  createTrunk();
  createTree();
  createGarland();
  createOrnaments();
  createStar();
  createGifts();
  createSnow();

  window.addEventListener("resize", resize);

  replayButton.addEventListener("click", replay);

  loading.style.display = "none";
  replay();
}

function addLights() {
  scene.add(new THREE.AmbientLight(0x8ca995, 1.6));

  const moon = new THREE.DirectionalLight(0xd7e8ff, 2.2);
  moon.position.set(-5, 10, 7);
  scene.add(moon);

  const warm = new THREE.PointLight(0xffb943, 55, 16);
  warm.position.set(0, 4.5, 3);
  scene.add(warm);

  const front = new THREE.PointLight(0xffdf9b, 22, 12);
  front.position.set(0, 2.5, 7);
  scene.add(front);
}

function createGround() {
  const geometry = new THREE.CircleGeometry(5.8, 80);
  const material = new THREE.MeshStandardMaterial({
    color: 0xd7d6c9,
    roughness: 0.95
  });

  const ground = new THREE.Mesh(geometry, material);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  ground.receiveShadow = true;
  scene.add(ground);
}

function createTrunk() {
  const material = new THREE.MeshStandardMaterial({
    color: 0x51301a,
    roughness: 1
  });

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.22, 2.2, 12),
    material
  );

  trunk.position.y = 0.9;
  trunk.castShadow = true;
  scene.add(trunk);
}

function createTree() {
  const needleMaterial = new THREE.MeshStandardMaterial({
    color: 0x123d25,
    roughness: 0.85,
    side: THREE.DoubleSide
  });

  const needleGeometry = new THREE.ConeGeometry(0.045, 0.36, 4);

  const branchMaterial = new THREE.MeshStandardMaterial({
    color: 0x4b321d,
    roughness: 1
  });

  for (let level = 0; level < LEVELS; level++) {
    const y = 0.75 + level * 0.365;
    const progress = level / (LEVELS - 1);
    const radius = 2.55 * (1 - progress) + 0.08;
    const branchCount = Math.round(13 + (1 - progress) * 5);

    const group = new THREE.Group();
    group.position.y = y;
    group.scale.set(0.001, 0.001, 0.001);
    scene.add(group);

    // Ramas principales y agujas de cada nivel.
    for (let b = 0; b < branchCount; b++) {
      const angle = (b / branchCount) * Math.PI * 2 + level * 0.47;
      const length = radius * (0.78 + Math.random() * 0.28);
      const downward = 0.18 + Math.random() * 0.18;

      const end = new THREE.Vector3(
        Math.cos(angle) * length,
        -downward,
        Math.sin(angle) * length
      );

      const start = new THREE.Vector3(0, 0, 0);
      const direction = new THREE.Vector3().subVectors(end, start);
      const branch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.055, direction.length(), 5),
        branchMaterial
      );

      branch.position.copy(end).multiplyScalar(0.5);
      branch.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.clone().normalize()
      );
      branch.castShadow = true;
      group.add(branch);

      // Pequeñas agujas colocadas a lo largo de las ramas.
      const needleCount = Math.max(8, Math.floor(length * 15));

      for (let n = 0; n < needleCount; n++) {
        const t = 0.15 + Math.random() * 0.85;
        const spread = (Math.random() - 0.5) * 0.3;

        const needle = new THREE.Mesh(needleGeometry, needleMaterial);
        needle.position.set(
          end.x * t + Math.cos(angle + Math.PI / 2) * spread,
          end.y * t + (Math.random() - 0.5) * 0.22,
          end.z * t + Math.sin(angle + Math.PI / 2) * spread
        );

        needle.rotation.set(
          Math.random() * 1.2,
          Math.random() * Math.PI,
          Math.random() * 0.8
        );

        needle.scale.set(
          0.7 + Math.random() * 0.6,
          0.65 + Math.random() * 0.7,
          0.7 + Math.random() * 0.6
        );

        group.add(needle);
      }
    }

    treeLevels.push(group);
  }
}

function createGarland() {
  const points = [];
  const turns = 7;
  const segments = 500;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const y = 0.9 + t * 5.95;
    const radius = 2.45 * (1 - t) + 0.08;
    const angle = t * turns * Math.PI * 2;

    points.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      y,
      Math.sin(angle) * radius
    ));
  }

  const curve = new THREE.CatmullRomCurve3(points);
  const geometry = new THREE.TubeGeometry(curve, 500, 0.025, 6, false);

  const material = new THREE.MeshStandardMaterial({
    color: 0xf3bf50,
    emissive: 0x9b5d12,
    emissiveIntensity: 1.5,
    metalness: 0.65,
    roughness: 0.3
  });

  const garland = new THREE.Mesh(geometry, material);
  garland.visible = false;
  garland.name = "garland";
  scene.add(garland);
  decorations.push(garland);

  // Bombillitas de la guirnalda.
  const bulbGeometry = new THREE.SphereGeometry(0.045, 8, 8);
  const bulbMaterial = new THREE.MeshBasicMaterial({
    color: 0xffd36b
  });

  for (let i = 0; i < 150; i++) {
    const t = i / 150;
    const point = curve.getPoint(t);
    const bulb = new THREE.Mesh(bulbGeometry, bulbMaterial);
    bulb.position.copy(point);
    bulb.visible = false;
    bulb.userData.phase = Math.random() * Math.PI * 2;
    scene.add(bulb);
    decorations.push(bulb);
  }
}

function createOrnaments() {
  const colors = [0xc51d25, 0xe6b65b, 0xf3e4c1, 0x9d171b];

  for (let i = 0; i < 34; i++) {
    const t = 0.15 + Math.random() * 0.78;
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.25 * (1 - t) + 0.12;

    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.105 + Math.random() * 0.055, 18, 18),
      new THREE.MeshStandardMaterial({
        color: colors[i % colors.length],
        metalness: 0.65,
        roughness: 0.2,
        emissive: colors[i % colors.length],
        emissiveIntensity: 0.08
      })
    );

    ball.position.set(
      Math.cos(angle) * radius,
      1.1 + t * 5.65,
      Math.sin(angle) * radius
    );

    ball.castShadow = true;
    ball.visible = false;
    scene.add(ball);
    decorations.push(ball);
  }
}

function createStar() {
  const shape = new THREE.Shape();
  const outer = 0.52;
  const inner = 0.23;

  for (let i = 0; i < 10; i++) {
    const angle = Math.PI / 2 + i * Math.PI / 5;
    const radius = i % 2 === 0 ? outer : inner;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.035,
    bevelThickness: 0.035
  });

  const material = new THREE.MeshStandardMaterial({
    color: 0xffd56b,
    emissive: 0xffa900,
    emissiveIntensity: 2.4,
    metalness: 0.7,
    roughness: 0.2
  });

  star = new THREE.Mesh(geometry, material);
  star.position.set(0, TREE_HEIGHT + 0.1, 0);
  star.scale.setScalar(0.001);
  star.rotation.y = Math.PI;
  star.castShadow = true;
  scene.add(star);

  const glow = new THREE.PointLight(0xffc34c, 30, 5);
  glow.position.set(0, TREE_HEIGHT + 0.2, 0.3);
  star.add(glow);
}

function createGifts() {
  const giftColors = [0x9c1018, 0xc49a48, 0x7b1118, 0xe4d5b8];

  for (let i = 0; i < 9; i++) {
    const width = 0.48 + Math.random() * 0.32;
    const height = 0.35 + Math.random() * 0.3;
    const depth = 0.42 + Math.random() * 0.2;

    const gift = new THREE.Group();

    const box = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshStandardMaterial({
        color: giftColors[i % giftColors.length],
        metalness: 0.25,
        roughness: 0.45
      })
    );
    box.castShadow = true;
    box.position.y = height / 2;
    gift.add(box);

    const ribbonMaterial = new THREE.MeshStandardMaterial({
      color: 0xf2d18a,
      metalness: 0.6,
      roughness: 0.25
    });

    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.13, height + 0.015, depth + 0.015),
      ribbonMaterial
    );
    ribbon.position.y = height / 2;
    gift.add(ribbon);

    const topRibbon = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.02, 0.045, depth + 0.02),
      ribbonMaterial
    );
    topRibbon.position.y = height;
    gift.add(topRibbon);

    const angle = (i / 9) * Math.PI * 2;
    const distance = 2.5 + Math.random() * 0.4;

    gift.position.set(
      Math.cos(angle) * distance,
      0,
      Math.sin(angle) * distance
    );
    gift.rotation.y = Math.random() * Math.PI;
    gift.scale.setScalar(0.001);

    scene.add(gift);
    gifts.push(gift);
  }
}

function createSnow() {
  const count = 650;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 15;
    positions[i * 3 + 1] = Math.random() * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
  }

  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
  );

  const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.055,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);
  snow.push(particles);
}

function replay() {
  startTime = clock.getElapsedTime();
  animationStarted = true;

  // Avisar que comenzó la construcción del árbol.
  window.spcTreeAnimationStarted = true;
  window.dispatchEvent(new Event("spc-tree-start"));

  treeLevels.forEach(level => {
    level.scale.setScalar(0.001);
  });

  decorations.forEach(item => {
    item.visible = false;
  });

  gifts.forEach(gift => {
    gift.scale.setScalar(0.001);
  });

  star.scale.setScalar(0.001);
  letter.classList.remove("visible");
  starTitle.classList.remove("visible");
}function animate() {
  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  if (animationStarted) {
    const progress = elapsed - startTime;

    // Construcción del árbol desde la base hasta la punta.
    treeLevels.forEach((level, index) => {
      const delay = index * 0.22;
      const local = THREE.MathUtils.clamp((progress - delay) / 0.42, 0, 1);
      const eased = 1 - Math.pow(1 - local, 3);
      level.scale.setScalar(Math.max(0.001, eased));
    });

    const treeDone = progress > LEVELS * 0.22 + 0.5;

    if (treeDone) {
      decorations.forEach(item => {
        item.visible = true;
      });
    }

    // La estrella aparece después de terminar el árbol.
    const starProgress = THREE.MathUtils.clamp(
      (progress - 4.7) / 1.1,
      0,
      1
    );

    const starScale = 1 - Math.pow(1 - starProgress, 3);
    star.scale.setScalar(starScale);

    if (starProgress > 0.8) {
      starTitle.classList.add("visible");
    }

    // Los regalos aparecen al final.
    const giftProgress = THREE.MathUtils.clamp(
      (progress - 5.8) / 1.4,
      0,
      1
    );

    gifts.forEach((gift, index) => {
      const local = THREE.MathUtils.clamp(
        (giftProgress - index * 0.045) / 0.6,
        0,
        1
      );
      const scale = 1 - Math.pow(1 - local, 3);
      gift.scale.setScalar(scale);
    });

    if (progress > 7.5) {
      letter.classList.add("visible");
      animationStarted = false;
    }
  }

  // Movimiento suave de las luces y la nieve.
  decorations.forEach(item => {
    if (item.geometry?.type === "SphereGeometry") {
      const phase = item.userData.phase || 0;
      item.material.opacity = 0.75 + Math.sin(elapsed * 3 + phase) * 0.25;
    }
  });

  snow.forEach(particles => {
    const positions = particles.geometry.attributes.position.array;

    for (let i = 0; i < positions.length; i += 3) {
      positions[i + 1] -= 0.012;

      if (positions[i + 1] < 0) {
        positions[i + 1] = 10;
      }
    }

    particles.geometry.attributes.position.needsUpdate = true;
  });

  if (star) {
    star.rotation.y = Math.sin(elapsed * 0.7) * 0.12;
  }

  renderer.render(scene, camera);
}

function resize() {
  if (!renderer || !camera) return;

  const width = host.clientWidth;
  const height = host.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}
