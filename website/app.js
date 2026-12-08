import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ==========================================================================
   1. RENDERER, SCENE, CAMERA & STUDIO ENVIRONMENT
   ========================================================================== */
const canvas = document.getElementById('webgl-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
let rafId = null;

const camera = new THREE.PerspectiveCamera(
  32,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 0, 11.0);

const pmremGenerator = new THREE.PMREMGenerator(renderer);
const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTexture;
scene.environmentIntensity = 0.8;

/* ==========================================================================
   2. CLEAN STUDIO LIGHTING
   ========================================================================== */
scene.add(new THREE.AmbientLight(0xffffff, 0.38));

const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
keyLight.position.set(5.5, 8.5, 6.0);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xdffcf7, 1.25);
rimLight.position.set(-6.5, 3.0, -5.0);
scene.add(rimLight);

const fillLight = new THREE.DirectionalLight(0xdbe2ea, 0.8);
fillLight.position.set(-4.0, -5.0, 4.5);
scene.add(fillLight);

/* ==========================================================================
   3. REFINED PBR MATERIALS FOR REAL SOLIDCRAFT CAD BODIES
   ========================================================================== */
const matWatchGlass = new THREE.MeshPhysicalMaterial({
  color: 0x020305,
  metalness: 0.12,
  roughness: 0.03,
  transmission: 0.0,
  transparent: true,
  opacity: 0.88,
  ior: 1.52,
  clearcoat: 1.0,
  clearcoatRoughness: 0.02,
  reflectivity: 1.0,
  depthWrite: false,
});

const matDiffuser = new THREE.MeshStandardMaterial({
  color: 0x00ead0,
  emissive: 0x00ead0,
  emissiveIntensity: 1.6,
  roughness: 0.20,
  metalness: 0.0,
  toneMapped: false,
});

// 1:1 Digital Twin 16-LED Frosted Halo Glow Texture (shines vibrantly through smoked watch crystal)
function createTwinLedHaloTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // 1. Subtle continuous frosted light-guide band (keeps gaps glowing softly without washing out LEDs)
  const ringGrad = ctx.createRadialGradient(cx, cy, 152, cx, cy, 242);
  ringGrad.addColorStop(0.00, 'rgba(255,255,255,0.0)');
  ringGrad.addColorStop(0.18, 'rgba(255,255,255,0.22)');
  ringGrad.addColorStop(0.50, 'rgba(255,255,255,0.34)');
  ringGrad.addColorStop(0.82, 'rgba(255,255,255,0.20)');
  ringGrad.addColorStop(1.00, 'rgba(255,255,255,0.0)');

  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 242, 0, Math.PI * 2);
  ctx.fill();

  // 2. 16 clearly defined, crisp WS2812 LED hotspots around the ring (1:1 Digital Twin look)
  const ledRadius = 197;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const lx = cx + Math.cos(a) * ledRadius;
    const ly = cy + Math.sin(a) * ledRadius;

    // Focused radial bloom per LED
    const ledGrad = ctx.createRadialGradient(lx, ly, 3, lx, ly, 25);
    ledGrad.addColorStop(0.00, 'rgba(255,255,255,1.0)');
    ledGrad.addColorStop(0.32, 'rgba(255,255,255,0.82)');
    ledGrad.addColorStop(0.65, 'rgba(255,255,255,0.24)');
    ledGrad.addColorStop(1.00, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = ledGrad;
    ctx.beginPath();
    ctx.arc(lx, ly, 25, 0, Math.PI * 2);
    ctx.fill();

    // Crisp bright LED emitter core
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.arc(lx, ly, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const matLedHaloOverlay = new THREE.MeshBasicMaterial({
  map: createTwinLedHaloTexture(),
  color: 0x00ead0,
  transparent: true,
  opacity: 0.92,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  side: THREE.DoubleSide,
  toneMapped: false,
});

const matObsidianMatte = new THREE.MeshStandardMaterial({
  color: 0x1e2025,
  roughness: 0.42,
  metalness: 0.16,
});

const matObsidianDeep = new THREE.MeshStandardMaterial({
  color: 0x111317,
  roughness: 0.48,
  metalness: 0.12,
});

const matSteel = new THREE.MeshStandardMaterial({
  color: 0xd8dde4,
  roughness: 0.22,
  metalness: 0.92,
});

/* ==========================================================================
   4. LOAD REAL SOLIDCRAFT CAD ASSEMBLY (./essential_knob.glb)
   EXACT 1:1 RIGID-GROUP EXPLODED ORDER MATCHING 01_Exploded_Assembly.png
   ========================================================================== */
const knobRoot = new THREE.Group();
scene.add(knobRoot);

const cadScaleGroup = new THREE.Group();
const CAD_SCALE = 52.0; // 60 mm -> 3.12 scene units
cadScaleGroup.scale.setScalar(CAD_SCALE);
knobRoot.add(cadScaleGroup);

const animatedParts = [];

function normName(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Maps ONLY the exact top-level rigid subassembly groups to their vertical explode
 * offset (in CAD meters), reproducing 01_Exploded_Assembly.png 1:1 with clean gaps
 * between every single layer (including Central Shaft -> Bearing -> Encoder Ring).
 */
function getRigidGroupExplodeMeters(norm) {
  // 1. Top Optics (Main:1)
  if (norm === 'lens1') return 0.090;
  if (norm === 'diffuser1') return 0.080;
  if (norm === 'face') return 0.068;

  // 2. OLED Module (ONE rigid unit — screen + blue PCB + flex stay together!)
  if (norm.startsWith('weewooday')) return 0.057;

  // 3. Screen Backing & Display_LED_PCB (ONE rigid unit)
  if (norm === 'screenbacking') return 0.047;
  if (norm === 'displayledpcb1') return 0.039;

  // 4. 16-LED NeoPixel Ring (ONE rigid unit)
  if (norm.startsWith('neopixelring16')) return 0.031;

  // 5. Central Shaft -> AXK3047 Bearing -> Central Ring (big outer barrel below both!)
  if (norm === 'centralshaft') return 0.021;
  if (norm === 'bearing11') return 0.002;
  if (norm === 'centralring') return -0.018;

  // 6. PER561 Hollow-Shaft Encoder & Encoder Bottom
  if (norm.startsWith('per561')) return -0.030;
  if (norm === 'encoderbottom') return -0.042;

  // 7. QT Py ESP32 (ONE rigid unit) & Main_PCB (ONE rigid unit)
  if (norm.startsWith('5395qtpy')) return -0.053;
  if (norm === 'mainpcb1') return -0.063;

  // 8. Lower Tactile Base Stack (Bottom Button one layer above Bottom)
  if (norm.startsWith('12mmswitch')) return -0.072;
  if (norm === 'buttonholder') return -0.072;
  if (norm === 'buttoncap') return -0.081;
  if (norm === 'bottombutton') return -0.087;
  if (norm === 'bottom') return -0.101;
  if (norm === 'antislip1') return -0.106;

  return null;
}

function registerRigidExplodeNode(node, explodeDeltaMeters) {
  if (!node || !node.parent) return;
  const p0 = new THREE.Vector3(0, 0, 0).applyMatrix4(cadScaleGroup.matrixWorld);
  const p1 = new THREE.Vector3(0, explodeDeltaMeters, 0).applyMatrix4(cadScaleGroup.matrixWorld);
  node.parent.worldToLocal(p0);
  node.parent.worldToLocal(p1);
  const localDelta = p1.sub(p0);

  animatedParts.push({
    obj: node,
    basePos: node.position.clone(),
    localDelta,
  });
}

function enhanceCadMaterial(mesh, name) {
  const n = normName(name);
  if (n === 'lens') {
    mesh.material = matWatchGlass;
    mesh.renderOrder = 10;
    return;
  }
  if (n === 'diffuser') {
    mesh.material = matDiffuser;
    return;
  }
  if (
    n === 'centralring' ||
    n === 'centralshaft' ||
    n === 'encoderbottom' ||
    n === 'buttonholder' ||
    n === 'buttoncap' ||
    n === 'bottom' ||
    n === 'bottombutton' ||
    n === 'screenbacking'
  ) {
    mesh.material = matObsidianMatte;
    return;
  }
  if (n === 'face' || n.startsWith('silicone')) {
    mesh.material = matObsidianDeep;
    return;
  }
  if (n.startsWith('5909k17')) {
    mesh.material = matSteel;
    return;
  }
}

const preloader = document.getElementById('preloader');
function dismissPreloader() {
  if (preloader && !preloader.classList.contains('is-hidden')) {
    preloader.classList.add('is-hidden');
    document.body.classList.remove('is-loading');
    ScrollTrigger.refresh();
  }
}

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
dracoLoader.preload();

const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);
loader.load(
  './essential_knob.glb',
  (gltf) => {
    const model = gltf.scene;
    model.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);
    cadScaleGroup.add(model);
    knobRoot.updateMatrixWorld(true);

    // Upgrade PBR materials on all meshes
    model.traverse((obj) => {
      if (obj.isMesh) {
        enhanceCadMaterial(obj, obj.name || (obj.parent ? obj.parent.name : ''));
      }
    });

    // Register ONLY the exact top-level rigid subassembly groups (never double-registering children)
    function collectRigidGroups(node) {
      const n = normName(node.name);
      const offset = getRigidGroupExplodeMeters(n);
      if (offset !== null) {
        registerRigidExplodeNode(node, offset);
        return; // Stop recursing: this entire subassembly moves as ONE rigid piece!
      }
      for (const child of node.children) {
        collectRigidGroups(child);
      }
    }
    collectRigidGroups(model);

    // Mount the bright 16-LED Digital Twin halo right on the real Diffuser plane (y = 35.6 mm)
    const ledHaloMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.049, 0.049),
      matLedHaloOverlay
    );
    ledHaloMesh.rotation.x = -Math.PI / 2;
    ledHaloMesh.position.set(0, 0.0358 - center.y, 0);
    ledHaloMesh.renderOrder = 11; // Shines additively through the dark smoked watch crystal
    cadScaleGroup.add(ledHaloMesh);
    animatedParts.push({
      obj: ledHaloMesh,
      basePos: ledHaloMesh.position.clone(),
      localDelta: new THREE.Vector3(0, 0.080, 0), // Locked 1:1 with Diffuser:1
    });

    dracoLoader.dispose();
    requestRender();
    setTimeout(dismissPreloader, 250);
  },
  undefined,
  (err) => {
    console.error('Failed to load essential_knob.glb:', err);
    setTimeout(dismissPreloader, 900);
  }
);

/* ==========================================================================
   5. SUBTLE ESSENTIAL OPTIONS+ HALO COLOR SWATCHES
   ========================================================================== */
const targetHaloColor = new THREE.Color('#00ead0');
const liveHaloColor = new THREE.Color('#00ead0');
const swatchLabel = document.getElementById('swatch-label');

document.querySelectorAll('.swatch').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach((s) => s.classList.remove('is-active'));
    btn.classList.add('is-active');
    targetHaloColor.set(btn.dataset.color);
    if (swatchLabel) swatchLabel.textContent = btn.dataset.name;
    requestRender();
  });
});

/* ==========================================================================
   6. CALM, PRECISION SCROLL CHOREOGRAPHY (GSAP + SCROLLTRIGGER)
   ========================================================================== */
const state = {
  posX: 1.95,
  posY: -1.18,
  posZ: 1.25,
  rotX: 0.70,
  rotY: -0.45,
  rotZ: 0.06,
  scale: 1.28,
  explode: 0.0,
  manualExplode: 0.0,
};

function getViewportFactor() {
  if (window.innerWidth < 760) return 0.65;
  if (window.innerWidth < 1100) return 0.85;
  return 1.0;
}

gsap.registerPlugin(ScrollTrigger);

const masterTl = gsap.timeline({
  onUpdate: () => requestRender(),
  scrollTrigger: {
    trigger: '#scroll-container',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1.2,
  },
});

// 01 Hero -> 02 Optics (Dark-to-Light + Aggressive Top-Left Crop)
masterTl.to(state, {
  posX: -2.25,
  posY: 0.35,
  posZ: 2.15,
  rotX: 1.05,
  rotY: 0.90,
  rotZ: -0.20,
  scale: 1.54,
  explode: 0.0,
  duration: 1.0,
  ease: 'power2.inOut',
});

// 02 Optics -> 03 Mechanics (Calm Edge-On Profile on Right)
masterTl.to(state, {
  posX: 1.85,
  posY: -0.06,
  posZ: 1.85,
  rotX: 0.20,
  rotY: 2.25,
  rotZ: 0.04,
  scale: 1.36,
  explode: 0.0,
  duration: 1.0,
  ease: 'power2.inOut',
});

// 03 Mechanics -> 04 Architecture (Exact 1:1 19-Layer Exploded Stack — fits cleanly inside viewport)
masterTl.to(state, {
  posX: -1.90,
  posY: 0.14,
  posZ: -3.20,
  rotX: 0.26,
  rotY: 3.70,
  rotZ: 0.0,
  scale: 0.48,
  explode: 1.0,
  duration: 1.25,
  ease: 'power2.inOut',
});

// 04 Architecture -> 05 Quiet Finale (Perspective-compensated 90° Top-Down Digital Twin view)
masterTl.to(state, {
  posX: -1.95,
  posY: -0.52,
  posZ: -0.65,
  rotX: 1.526,
  rotY: Math.PI * 2,
  rotZ: -0.166,
  scale: 0.98,
  explode: 0.0,
  duration: 1.05,
  ease: 'power2.inOut',
});

// Clean Dark -> Light Transition (just like the reel!)
ScrollTrigger.create({
  trigger: '#section-craft',
  start: 'top 62%',
  onEnter: () => document.body.classList.add('theme-light'),
  onLeaveBack: () => document.body.classList.remove('theme-light'),
});

// Left Rail Sync
const railItems = document.querySelectorAll('.rail-item');
const sections = document.querySelectorAll('.story-section');
sections.forEach((sec, idx) => {
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 52%',
    end: 'bottom 52%',
    onEnter: () => setActiveRail(idx),
    onEnterBack: () => setActiveRail(idx),
  });
});

function setActiveRail(index) {
  railItems.forEach((item, i) => item.classList.toggle('is-active', i === index));
}

document.querySelectorAll('[data-scroll-to], .rail-item').forEach((el) => {
  el.addEventListener('click', (e) => {
    const sel = el.getAttribute('data-scroll-to') || el.getAttribute('data-target');
    const target = sel ? document.querySelector(sel) : null;
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Finale Explode Toggle
const btnExplode = document.getElementById('btn-toggle-explode');
let isManuallyExploded = false;
if (btnExplode) {
  btnExplode.addEventListener('click', () => {
    isManuallyExploded = !isManuallyExploded;
    btnExplode.textContent = isManuallyExploded ? 'Reassemble' : 'Explode View';
    gsap.to(state, {
      manualExplode: isManuallyExploded ? 1.0 : 0.0,
      duration: 1.15,
      ease: 'power3.inOut',
      onUpdate: () => requestRender(),
    });
  });
}

/* ==========================================================================
   7. ON-DEMAND RENDER LOOP (0% IDLE GPU — RENDERS AT FULL FPS WHEN MOVING)
   ========================================================================== */
function requestRender() {
  if (rafId === null) {
    rafId = requestAnimationFrame(renderFrame);
  }
}

function renderFrame() {
  rafId = null;
  const vf = getViewportFactor();

  // Smooth halo color transition (keeps animating only until converged)
  const colorDiff =
    Math.abs(liveHaloColor.r - targetHaloColor.r) +
    Math.abs(liveHaloColor.g - targetHaloColor.g) +
    Math.abs(liveHaloColor.b - targetHaloColor.b);

  if (colorDiff > 0.002) {
    liveHaloColor.lerp(targetHaloColor, 0.12);
    matDiffuser.color.copy(liveHaloColor);
    matDiffuser.emissive.copy(liveHaloColor);
    matLedHaloOverlay.color.copy(liveHaloColor);
    requestRender();
  } else {
    liveHaloColor.copy(targetHaloColor);
    matDiffuser.color.copy(liveHaloColor);
    matDiffuser.emissive.copy(liveHaloColor);
    matLedHaloOverlay.color.copy(liveHaloColor);
  }

  const totalExplode = Math.min(1.0, Math.max(state.explode, state.manualExplode));

  // Auto-compensate framing & tilt when manually exploded in Stage 5 so top Lens & bottom Anti-Slip never clip
  const manualScaleComp = 1 - state.manualExplode * 0.48;
  const manualZComp = -2.45 * state.manualExplode;
  const manualYComp = 0.30 * state.manualExplode;
  const manualRotXComp = -1.246 * state.manualExplode;
  const manualRotZComp = 0.166 * state.manualExplode;
  const scrollExplodeYComp = 0.26 * state.explode;

  knobRoot.position.set(
    state.posX * vf,
    state.posY + scrollExplodeYComp + manualYComp,
    state.posZ + manualZComp
  );

  knobRoot.rotation.set(
    state.rotX + manualRotXComp,
    state.rotY,
    state.rotZ + manualRotZComp
  );

  const s = state.scale * vf * manualScaleComp;
  knobRoot.scale.set(s, s, s);

  // Separate all 19 rigid CAD subassemblies smoothly along vertical axis
  for (let i = 0; i < animatedParts.length; i++) {
    const part = animatedParts[i];
    part.obj.position.copy(part.basePos).addScaledVector(part.localDelta, totalExplode);
  }

  renderer.render(scene, camera);
}

requestRender();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  ScrollTrigger.refresh();
  requestRender();
});
