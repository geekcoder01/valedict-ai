// A laurel wreath made of sound bars: an honour (valedictorian) that is also a voice.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const host = document.getElementById("hero3d");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
} catch (e) {
  host.classList.add("no3d");
}

if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(3, 4, 5);
  scene.add(key);

  const gold = new THREE.MeshStandardMaterial({ color: 0xc8a042, metalness: 0.9, roughness: 0.27 });
  const navy = new THREE.MeshStandardMaterial({ color: 0x13203a, metalness: 0.3, roughness: 0.45 });

  const wreath = new THREE.Group();
  wreath.rotation.x = -0.18;
  scene.add(wreath);

  // Bars run round a circle with a gap at the top, like a laurel wreath.
  const N = 60, R = 1.75, GAP = 0.7;
  const bar = new THREE.CapsuleGeometry(0.05, 1, 6, 14);
  const bars = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const a = Math.PI / 2 + GAP / 2 + t * (Math.PI * 2 - GAP);
    const u = Math.abs(t - 0.5) * 2;           // 0 at the bottom, 1 at the tips
    const m = new THREE.Mesh(bar, gold);
    m.rotation.z = a - Math.PI / 2;            // point outwards
    wreath.add(m);
    bars.push({ m, a, u, base: 0.18 + 0.62 * Math.sin(Math.PI * (1 - u) * 0.5 + 0.35) * (1 - 0.75 * u * u) });
  }

  // A small navy bead where the wreath is tied.
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 16), navy);
  knot.position.set(0, -R + 0.02, 0.05);
  wreath.add(knot);

  function place(time) {
    for (const b of bars) {
      // A "speech" wave rising from the knot to the tips, the same on both sides.
      const wave = 0.5 + 0.5 * Math.sin(b.u * 9 - time * 3.2) * Math.sin(time * 1.1 + b.u * 3);
      const len = b.base * (0.55 + 0.6 * wave);
      const r = R + len / 2;
      b.m.scale.set(1, len, 1);
      b.m.position.set(Math.cos(b.a) * r, Math.sin(b.a) * r, 0);
    }
  }

  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(() => { size(); if (reduce) render(1.4); }).observe(host);
  size();

  let tx = 0, ty = 0;
  window.addEventListener("pointermove", e => {
    tx = (e.clientX / window.innerWidth - 0.5) * 0.6;
    ty = (e.clientY / window.innerHeight - 0.5) * 0.4;
  }, { passive: true });

  function render(time) {
    place(time);
    renderer.render(scene, camera);
  }

  if (reduce) {
    render(1.4);
  } else {
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);
    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      if (!visible) return;
      const t = clock.getElapsedTime();
      wreath.rotation.y += ((Math.sin(t * 0.35) * 0.35 + tx) - wreath.rotation.y) * 0.05;
      wreath.rotation.x += ((-0.18 + ty) - wreath.rotation.x) * 0.05;
      render(t);
    });
  }
  host.classList.add("ready");
}
