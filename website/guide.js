import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ==========================================================================
   1. 12 AUTHENTIC LEGO-STYLE ASSEMBLY STEPS (BILINGUAL DE / EN)
   ========================================================================== */
const STEPS = [
  {
    parts: ['antislip1', 'bottombutton'],
    cam: [4.2, 2.2, 4.6],
    de: {
      phase: 'BASIS',
      title: 'Anti-Slip & Bottom Button',
      desc: 'Klebe die runde Anti-Slip-Silikonmatte zentriert auf die Unterseite des Bottom Button. Sie sorgt später für sicheren Stand auf dem Schreibtisch.',
      tip: 'Verwende dünnflüssigen B-7000-Kleber oder Sekundenkleber und drücke die Matte 30 Sekunden plan an.',
      items: [
        { qty: '1×', name: 'Anti-Slip Silikonpad (~41×42 mm)', extra: true },
        { qty: '1×', name: 'Bottom Button (3D-Druck)' },
      ],
    },
    en: {
      phase: 'BASE',
      title: 'Anti-Slip & Bottom Button',
      desc: 'Adhere the round anti-slip silicone pad centered onto the underside of the Bottom Button so the knob stays planted during one-handed rotation.',
      tip: 'Use a thin layer of B-7000 or cyanoacrylate adhesive and press flat for 30 seconds.',
      items: [
        { qty: '1×', name: 'Anti-Slip Silicone Pad', extra: true },
        { qty: '1×', name: 'Bottom Button (3D Print)' },
      ],
    },
  },
  {
    parts: ['bottom'],
    cam: [4.4, 2.5, 4.4],
    de: {
      phase: 'BASIS',
      title: 'Unteres Gehäuse (Bottom)',
      desc: 'Setze den unteren Gehäusering (Bottom) über den Bottom Button. Achte darauf, dass die kleine Nase frei im Führungsbereich liegt.',
      tip: 'Die USB-C-Aussparung im Bottom-Ring zeigt nach hinten zum Kabelausgang.',
      items: [
        { qty: '1×', name: 'Bottom (3D-Druck)' },
      ],
    },
    en: {
      phase: 'BASE',
      title: 'Lower Housing (Bottom)',
      desc: 'Seat the Bottom housing ring over the Bottom Button, ensuring the alignment tab moves freely inside its guide recess.',
      tip: 'Orient the USB-C cutout in the Bottom ring toward the rear cable exit.',
      items: [
        { qty: '1×', name: 'Bottom Housing (3D Print)' },
      ],
    },
  },
  {
    parts: ['buttoncap', 'buttonholder', '12mmswitch'],
    cam: [4.3, 3.0, 4.3],
    de: {
      phase: 'TASTER',
      title: 'Tactile Click & 3 Federn',
      desc: 'Lege 3 kleine Druckfedern in die Führungen, setze Button Cap und Button Holder auf und stecke den 12-mm-Taster mittig ein.',
      tip: 'Die 3 Federn (Ø 4–5 mm × 5–10 mm) entkoppeln das Klickgefühl und sorgen für einen satten, gleichmäßigen Rückhub.',
      items: [
        { qty: '1×', name: 'Button Cap & Button Holder' },
        { qty: '1×', name: '12 mm Taster (Tactile Switch)' },
        { qty: '3×', name: 'Druckfedern Ø 4–5 mm', extra: true },
      ],
    },
    en: {
      phase: 'TACTILE',
      title: 'Tactile Click & 3 Springs',
      desc: 'Drop three return springs into the modeled pockets, place Button Cap and Button Holder, and seat the 12 mm tactile switch in the center.',
      tip: 'The 3 compression springs (Ø 4–5 mm × 5–10 mm) give every press a crisp, evenly balanced return.',
      items: [
        { qty: '1×', name: 'Button Cap & Button Holder' },
        { qty: '1×', name: '12 mm Tactile Switch' },
        { qty: '3×', name: 'Compression Springs Ø 4–5 mm', extra: true },
      ],
    },
  },
  {
    parts: ['mainpcb1', '5395qtpy'],
    cam: [4.2, 3.4, 4.2],
    de: {
      phase: 'ELEKTRONIK',
      title: 'Main_PCB & QT Py ESP32',
      desc: 'Lege die 1,0 mm starke Main_PCB (PCBWay Matte Black FR-4) ein, verbinde den QT Py ESP32 sowie den 12-mm-Taster (J4) und führe das 6-adrige Buskabel an J5.',
      tip: 'Wichtig: Pin 1 an J5 (eckiges Pad oben) ist +5V. Beide Platinen müssen exakt 1,0 mm dick sein.',
      items: [
        { qty: '1×', name: 'Main_PCB (48,6×48,7 mm · 1,0 mm)' },
        { qty: '1×', name: 'Adafruit QT Py ESP32' },
        { qty: '1×', name: '6-adriges Kabel (~70 mm)', extra: true },
      ],
    },
    en: {
      phase: 'ELECTRONICS',
      title: 'Main_PCB & QT Py ESP32',
      desc: 'Drop the 1.0 mm Main_PCB (PCBWay Matte Black FR-4) in place, solder the QT Py ESP32 and 12 mm switch (J4), and attach the 6-wire bus cable to J5.',
      tip: 'Pin 1 on J5 (square pad at top) is +5V. Both custom PCBs are engineered for 1.0 mm thickness.',
      items: [
        { qty: '1×', name: 'Main_PCB (48.6×48.7 mm · 1.0 mm)' },
        { qty: '1×', name: 'Adafruit QT Py ESP32' },
        { qty: '1×', name: '6-Conductor Cable (~70 mm)', extra: true },
      ],
    },
  },
  {
    parts: ['encoderbottom'],
    cam: [4.4, 3.2, 4.4],
    de: {
      phase: 'MECHANIK',
      title: 'Encoder Bottom',
      desc: 'Schließe das untere Elektronikfach mit dem Encoder Bottom. Das 6-adrige Kabel wird dabei sauber durch den seitlichen Kabelschacht nach oben geführt.',
      tip: 'Prüfe kurz, dass keine Litze zwischen Main_PCB und Encoder Bottom eingeklemmt wird.',
      items: [
        { qty: '1×', name: 'Encoder Bottom (3D-Druck)' },
      ],
    },
    en: {
      phase: 'MECHANICS',
      title: 'Encoder Bottom',
      desc: 'Close the lower electronics bay with Encoder Bottom, routing the single 6-wire bus cleanly upward through the side cable channel.',
      tip: 'Double-check that no wire is pinched between Main_PCB and Encoder Bottom.',
      items: [
        { qty: '1×', name: 'Encoder Bottom (3D Print)' },
      ],
    },
  },
  {
    parts: ['per561'],
    cam: [4.4, 3.3, 4.4],
    de: {
      phase: 'MECHANIK',
      title: 'Hohlwellen-Encoder (56-11)',
      desc: 'Setze den PER561 Hohlwellen-Drehgeber präzise in die Aufnahme des Encoder Bottom und verlöte die 3 Encoder-Pins (A / GND / B) nach unten zur Main_PCB.',
      tip: 'Durch die Hohlwelle laufen später alle Leitungen zum stillstehenden OLED-Display.',
      items: [
        { qty: '1×', name: 'PER561-P115 Hohlwellen-Encoder' },
      ],
    },
    en: {
      phase: 'MECHANICS',
      title: 'Hollow-Shaft Encoder (56-11)',
      desc: 'Seat the PER561 hollow-shaft rotary encoder into Encoder Bottom and connect its 3 pins (A / GND / B) down to Main_PCB.',
      tip: 'The hollow bore lets the display and LED cable pass cleanly without twisting.',
      items: [
        { qty: '1×', name: 'PER561-P115 Hollow-Shaft Encoder' },
      ],
    },
  },
  {
    parts: ['centralring'],
    cam: [4.6, 3.0, 4.6],
    de: {
      phase: 'GEHÄUSE',
      title: 'Äußerer Drehring (Central Ring)',
      desc: 'Schiebe den äußeren mattschwarzen Drehring (Central Ring) von oben über den Encoder-Kragen. Er bildet später die griffige Außenfläche des Essential Knob.',
      tip: 'Drehe den Ring einmal locker von Hand – er muss weich und ohne Schleifen laufen.',
      items: [
        { qty: '1×', name: 'Central Ring (3D-Druck)' },
      ],
    },
    en: {
      phase: 'ENCLOSURE',
      title: 'Outer Rotary Barrel (Central Ring)',
      desc: 'Lower the matte-black Central Ring over the encoder collar. This forms the smooth, weighted outer dial surface.',
      tip: 'Give it a gentle spin by hand to verify smooth, rub-free rotation.',
      items: [
        { qty: '1×', name: 'Central Ring (3D Print)' },
      ],
    },
  },
  {
    parts: ['bearing11'],
    cam: [4.4, 3.6, 4.4],
    de: {
      phase: 'MECHANIK',
      title: 'Axial-Nadellager (AXK3047)',
      desc: 'Lege das Axial-Nadellager AXK3047 (McMaster 5909K17) plan in die Lagerschale ein. Es nimmt die axiale Last des Drehrings spielfrei auf.',
      tip: 'Ein Hauch Silikon- oder PTFE-Fett macht den Lauf des Nadellagers flüsterleise.',
      items: [
        { qty: '1×', name: 'AXK3047 Nadellager (Ø 30×47 mm)' },
      ],
    },
    en: {
      phase: 'MECHANICS',
      title: 'Axial Needle Bearing (AXK3047)',
      desc: 'Drop the AXK3047 axial needle thrust bearing (McMaster 5909K17) flat into the raceway to carry the rotary shell with zero play.',
      tip: 'A light touch of silicone or PTFE grease makes the 24 steel rollers whisper-quiet.',
      items: [
        { qty: '1×', name: 'AXK3047 Thrust Bearing (Ø 30×47 mm)' },
      ],
    },
  },
  {
    parts: ['centralshaft'],
    cam: [4.4, 3.5, 4.4],
    de: {
      phase: 'GEHÄUSE',
      title: 'Zentralachse (Central Shaft)',
      desc: 'Führe den Central Shaft mittig durch das Nadellager und den Encoder. Er hält die obere Display-Einheit fest, während der Außenring frei rotiert.',
      tip: 'Die 3 kleinen Kanäle im Central Shaft dienen als Führung für die NeoPixel-Litzen (LED_IN, 5V, GND).',
      items: [
        { qty: '1×', name: 'Central Shaft (3D-Druck)' },
      ],
    },
    en: {
      phase: 'ENCLOSURE',
      title: 'Central Shaft',
      desc: 'Insert the stepped Central Shaft through the thrust bearing and hollow encoder to anchor the stationary display core.',
      tip: 'Use the 3 molded channels in the Central Shaft to route the NeoPixel wires (LED_IN, 5V, GND).',
      items: [
        { qty: '1×', name: 'Central Shaft (3D Print)' },
      ],
    },
  },
  {
    parts: ['neopixelring16', 'displayledpcb1'],
    cam: [4.2, 3.8, 4.2],
    de: {
      phase: 'LICHT & PCB',
      title: 'NeoPixel-Ring & Display_LED_PCB',
      desc: 'Setze den 16-LED-NeoPixel-Ring ein und verbinde seine 3 Leitungen an Display_LED_PCB (J3/J4/J5). Stecke das 6-adrige Buskabel von unten an J1.',
      tip: 'Die beiden rechteckigen Aussparungen in Display_LED_PCB schaffen Platz für die SMD-Bauteile unter dem OLED.',
      items: [
        { qty: '1×', name: '16-LED NeoPixel Ring (WS2812)' },
        { qty: '1×', name: 'Display_LED_PCB (25,2×20,2 mm)' },
      ],
    },
    en: {
      phase: 'LIGHT & PCB',
      title: 'NeoPixel Ring & Display_LED_PCB',
      desc: 'Seat the 16-LED WS2812 ring, wire its 3 leads into Display_LED_PCB (J3/J4/J5), and terminate the 6-wire bus cable at J1.',
      tip: 'The two milled cutouts on Display_LED_PCB clear the SMD regulator and capacitors underneath the OLED.',
      items: [
        { qty: '1×', name: '16-LED NeoPixel Ring (WS2812)' },
        { qty: '1×', name: 'Display_LED_PCB (25.2×20.2 mm)' },
      ],
    },
  },
  {
    parts: ['screenbacking', 'weewooday', 'face'],
    cam: [4.0, 3.9, 4.0],
    de: {
      phase: 'DISPLAY',
      title: '0,96" OLED & Face-Blende',
      desc: 'Lege das Screen Backing ein, stecke das 0,96" SSD1306 OLED (GND–3V3–SCL–SDA) in J2 und rahme das Display sauber mit der Face-Blende ein.',
      tip: 'Vor dem endgültigen Einsetzen kurz per USB-C testen, ob OLED-Uhr und alle 16 LEDs sauber leuchten.',
      items: [
        { qty: '1×', name: 'Screen Backing (3D-Druck)' },
        { qty: '1×', name: '0,96" I²C OLED Display' },
        { qty: '1×', name: 'Face Bezel (3D-Druck)' },
      ],
    },
    en: {
      phase: 'DISPLAY',
      title: '0.96" OLED & Face Bezel',
      desc: 'Place Screen Backing, solder the 0.96" SSD1306 OLED (GND–3V3–SCL–SDA) into J2, and frame it flush with the Face bezel.',
      tip: 'Power up over USB-C before final closure to verify the OLED and all 16 NeoPixels.',
      items: [
        { qty: '1×', name: 'Screen Backing (3D Print)' },
        { qty: '1×', name: '0.96" I²C OLED Display' },
        { qty: '1×', name: 'Face Bezel (3D Print)' },
      ],
    },
  },
  {
    parts: ['diffuser1', 'lens1'],
    cam: [3.8, 3.8, 4.2],
    de: {
      phase: 'FINALE',
      title: 'Diffusor & getöntes Uhrenglas',
      desc: 'Lege den satinierten Diffusorring über den NeoPixel-Ring und setze zum Abschluss das gewölbte Ø 50 mm Uhrenglas (innen mit 15–20 % Tönungsfolie) auf. Fertig!',
      tip: 'Verbinde den Essential Knob per USB-C oder Bluetooth LE mit Essential Options+ – alle 158 Profile sind sofort startklar.',
      items: [
        { qty: '1×', name: 'Diffusorring (Satin / Diffuser)' },
        { qty: '1×', name: 'Ø 50 mm gewölbtes Uhrenglas + Tönungsfolie' },
      ],
    },
    en: {
      phase: 'COMPLETE',
      title: 'Diffuser & Smoked Watch Crystal',
      desc: 'Drop the frosted diffuser ring over the NeoPixels and crown the build with the domed Ø 50 mm watch crystal backed with 15–20% tint film. Build complete!',
      tip: 'Connect via USB-C or Bluetooth LE to Essential Options+ to unlock all 158 smart app profiles.',
      items: [
        { qty: '1×', name: 'Frosted Diffuser Ring' },
        { qty: '1×', name: 'Ø 50 mm Domed Watch Glass + Tint Film' },
      ],
    },
  },
];

/* ==========================================================================
   2. THREE.JS SCENE, ORBIT CONTROLS & LIGHTING
   ========================================================================== */
const canvas = document.getElementById('guide-canvas');
const stagePanel = canvas.parentElement;

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(stagePanel.clientWidth, stagePanel.clientHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  34,
  stagePanel.clientWidth / stagePanel.clientHeight,
  0.1,
  100
);
camera.position.set(4.2, 2.2, 4.6);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 2.6;
controls.maxDistance = 10.0;
controls.target.set(0, -0.15, 0);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.85;

scene.add(new THREE.AmbientLight(0xffffff, 0.45));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(5, 9, 6);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xdffcf7, 1.1);
rimLight.position.set(-6, 4, -5);
scene.add(rimLight);

const fillLight = new THREE.DirectionalLight(0xdbe2ea, 0.75);
fillLight.position.set(-4, -4, 4);
scene.add(fillLight);

// Subtle architectural ground shadow disc
const groundRing = new THREE.Mesh(
  new THREE.RingGeometry(1.75, 1.78, 72),
  new THREE.MeshBasicMaterial({ color: 0x111113, transparent: true, opacity: 0.08, side: THREE.DoubleSide })
);
groundRing.rotation.x = -Math.PI / 2;
groundRing.position.y = -1.15;
scene.add(groundRing);

// LEGO-style teal drop-in guide arrow (fades cleanly as part seats!)
const arrowGroup = new THREE.Group();
const arrowMat = new THREE.MeshBasicMaterial({
  color: 0x00b8a3,
  transparent: true,
  opacity: 0.0,
});
const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 16), arrowMat);
arrowShaft.position.y = 0.35;
const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 20), arrowMat);
arrowHead.rotation.x = Math.PI;
arrowHead.position.y = 0.0;
arrowGroup.add(arrowShaft, arrowHead);
scene.add(arrowGroup);

/* ==========================================================================
   3. REFINED CAD MATERIALS (MATCHING MAIN SHOWCASE)
   ========================================================================== */
const matWatchGlass = new THREE.MeshPhysicalMaterial({
  color: 0x020305,
  metalness: 0.12,
  roughness: 0.03,
  transmission: 0.0,
  transparent: true,
  opacity: 0.86,
  ior: 1.52,
  clearcoat: 1.0,
  clearcoatRoughness: 0.02,
  reflectivity: 1.0,
  depthWrite: false,
});

const matDiffuser = new THREE.MeshStandardMaterial({
  color: 0x00ead0,
  emissive: 0x00ead0,
  emissiveIntensity: 1.25,
  roughness: 0.22,
  metalness: 0.0,
  toneMapped: false,
});

const matObsidianMatte = new THREE.MeshStandardMaterial({
  color: 0x202228,
  roughness: 0.42,
  metalness: 0.16,
});

const matObsidianDeep = new THREE.MeshStandardMaterial({
  color: 0x121418,
  roughness: 0.48,
  metalness: 0.12,
});

const matSteel = new THREE.MeshStandardMaterial({
  color: 0xd8dde4,
  roughness: 0.22,
  metalness: 0.92,
});

function normName(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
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

/* ==========================================================================
   4. LOAD DRACO-COMPRESSED essential_knob.glb & MAP TO STEPS
   ========================================================================== */
const knobRoot = new THREE.Group();
scene.add(knobRoot);

const cadScaleGroup = new THREE.Group();
const CAD_SCALE = 52.0;
cadScaleGroup.scale.setScalar(CAD_SCALE);
knobRoot.add(cadScaleGroup);

// Maps stepIndex (0..11) -> Array of { obj, basePos, dropVec }
const stepPartGroups = Array.from({ length: STEPS.length }, () => []);

function findStepIndexForNode(norm) {
  for (let i = 0; i < STEPS.length; i++) {
    for (const key of STEPS[i].parts) {
      if (norm === key || norm.startsWith(key)) return i;
    }
  }
  return -1;
}

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
dracoLoader.preload();

const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);

let modelReady = false;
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

    model.traverse((obj) => {
      if (obj.isMesh) {
        enhanceCadMaterial(obj, obj.name || (obj.parent ? obj.parent.name : ''));
      }
    });

    // Collect each top-level rigid CAD subassembly and bind it to its build step
    function collectSteps(node) {
      const n = normName(node.name);
      const stepIdx = findStepIndexForNode(n);
      if (stepIdx !== -1 && node.parent) {
        // Compute local upward drop-in vector (0.042 m in CAD space)
        const p0 = new THREE.Vector3(0, 0, 0).applyMatrix4(cadScaleGroup.matrixWorld);
        const p1 = new THREE.Vector3(0, 0.044, 0).applyMatrix4(cadScaleGroup.matrixWorld);
        node.parent.worldToLocal(p0);
        node.parent.worldToLocal(p1);
        const dropVec = p1.sub(p0);

        stepPartGroups[stepIdx].push({
          obj: node,
          basePos: node.position.clone(),
          dropVec,
        });
        return; // Treat entire subassembly as ONE rigid piece
      }
      for (const child of node.children) {
        collectSteps(child);
      }
    }
    collectSteps(model);

    dracoLoader.dispose();
    modelReady = true;

    const loaderEl = document.getElementById('stage-loader');
    if (loaderEl) loaderEl.classList.add('is-hidden');

    applyStep(0, true);
  },
  undefined,
  (err) => {
    console.error('Failed to load essential_knob.glb:', err);
  }
);

/* ==========================================================================
   5. STEP ENGINE, LEGO DROP ANIMATION & BILINGUAL UI
   ========================================================================== */
let currentStep = 0;
let currentLang = 'de';
let dropAnimT = 1.0; // 0 = high above, 1 = seated
let camLerpT = 1.0;
const camStartPos = new THREE.Vector3();
const camTargetPos = new THREE.Vector3(4.2, 2.2, 4.6);

const UI_STRINGS = {
  de: {
    partsHead: 'TEILE FÜR DIESEN SCHRITT',
    stepPrefix: 'SCHRITT',
    tipBadge: 'BAUHINWEIS',
    prev: '← Zurück',
    next: 'Weiter →',
    done: 'Fertig ✓',
    replay: '↻ Animation',
    reset: 'Ansicht zurücksetzen',
    orbit: 'Ziehen zum Drehen · Scrollen zum Zoomen',
  },
  en: {
    partsHead: 'PARTS FOR THIS STEP',
    stepPrefix: 'STEP',
    tipBadge: 'BUILD NOTE',
    prev: '← Back',
    next: 'Next →',
    done: 'Complete ✓',
    replay: '↻ Replay Drop',
    reset: 'Reset View',
    orbit: 'Drag to rotate · Scroll to zoom',
  },
};

function buildStepDots() {
  const wrap = document.getElementById('step-dots');
  if (!wrap) return;
  wrap.innerHTML = '';
  STEPS.forEach((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'step-dot';
    b.textContent = String(i + 1);
    b.addEventListener('click', () => applyStep(i, true));
    wrap.appendChild(b);
  });
}
buildStepDots();

function updateStepUI() {
  const s = STEPS[currentStep];
  const loc = s[currentLang];
  const ui = UI_STRINGS[currentLang];

  document.getElementById('parts-box-label').textContent = ui.partsHead;
  document.getElementById('step-tag').textContent = `${ui.stepPrefix} ${String(currentStep + 1).padStart(2, '0')} / ${STEPS.length}`;
  document.getElementById('step-phase').textContent = loc.phase;
  document.getElementById('step-number-big').textContent = String(currentStep + 1);
  document.getElementById('step-title').textContent = loc.title;
  document.getElementById('step-desc').textContent = loc.desc;
  document.getElementById('tip-badge').textContent = ui.tipBadge;
  document.getElementById('step-tip').textContent = loc.tip;

  document.getElementById('btn-replay').textContent = ui.replay;
  document.getElementById('btn-reset-cam').textContent = ui.reset;
  document.getElementById('orbit-hint').textContent = ui.orbit;

  // Render LEGO Parts List
  const list = document.getElementById('parts-list');
  list.innerHTML = loc.items
    .map(
      (item) => `
      <li>
        <span class="part-qty ${item.extra ? 'is-extra' : ''}">${item.qty}</span>
        <span>${item.name}</span>
      </li>`
    )
    .join('');

  // Update Prev/Next Buttons
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  btnPrev.textContent = ui.prev;
  btnPrev.disabled = currentStep === 0;

  btnNext.textContent = currentStep === STEPS.length - 1 ? ui.done : ui.next;
  btnNext.disabled = currentStep === STEPS.length - 1;

  // Update Step Dots
  document.querySelectorAll('.step-dot').forEach((dot, i) => {
    dot.classList.toggle('is-current', i === currentStep);
    dot.classList.toggle('is-done', i < currentStep);
  });
}

function applyStep(idx, moveCamera = false) {
  currentStep = Math.max(0, Math.min(STEPS.length - 1, idx));
  updateStepUI();

  if (!modelReady) return;

  // Show only parts up to currentStep; reset previous steps to seated basePos
  for (let i = 0; i < STEPS.length; i++) {
    const visible = i <= currentStep;
    for (const part of stepPartGroups[i]) {
      part.obj.visible = visible;
      if (i < currentStep) {
        part.obj.position.copy(part.basePos);
      }
    }
  }

  // Trigger smooth LEGO drop-in animation for current step's new parts
  dropAnimT = 0.0;

  if (moveCamera) {
    const [cx, cy, cz] = STEPS[currentStep].cam;
    camStartPos.copy(camera.position);
    camTargetPos.set(cx, cy, cz);
    camLerpT = 0.0;
  }
}

// Button & Keyboard Controls
document.getElementById('btn-prev').addEventListener('click', () => applyStep(currentStep - 1, true));
document.getElementById('btn-next').addEventListener('click', () => applyStep(currentStep + 1, true));
document.getElementById('btn-replay').addEventListener('click', () => {
  dropAnimT = 0.0;
});
document.getElementById('btn-reset-cam').addEventListener('click', () => {
  const [cx, cy, cz] = STEPS[currentStep].cam;
  camStartPos.copy(camera.position);
  camTargetPos.set(cx, cy, cz);
  controls.target.set(0, -0.15, 0);
  camLerpT = 0.0;
});

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentLang = btn.dataset.lang;
    document.querySelectorAll('.lang-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    updateStepUI();
  });
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' && currentStep < STEPS.length - 1) {
    applyStep(currentStep + 1, true);
  } else if (e.key === 'ArrowLeft' && currentStep > 0) {
    applyStep(currentStep - 1, true);
  }
});

// Cancel automatic camera glide if user grabs the 3D view manually
controls.addEventListener('start', () => {
  camLerpT = 1.0;
});

/* ==========================================================================
   6. RENDER LOOP
   ========================================================================== */
const clock = new THREE.Clock();

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  // Smooth LEGO drop-in for current step parts
  if (modelReady && dropAnimT < 1.0) {
    dropAnimT = Math.min(1.0, dropAnimT + dt * 1.15);
    const remaining = 1 - easeOutCubic(dropAnimT);

    for (const part of stepPartGroups[currentStep]) {
      part.obj.position.copy(part.basePos).addScaledVector(part.dropVec, remaining);
    }

    // Subtle LEGO insertion arrow hovering above the dropping part, fading out as it clicks in
    const arrowY = 1.55 + remaining * 0.9;
    arrowGroup.position.set(0, arrowY, 0);
    arrowMat.opacity = Math.sin(dropAnimT * Math.PI) * 0.85;
  } else {
    arrowMat.opacity = 0.0;
  }

  // Smooth camera transition between steps
  if (camLerpT < 1.0) {
    camLerpT = Math.min(1.0, camLerpT + dt * 1.8);
    camera.position.lerpVectors(camStartPos, camTargetPos, easeOutCubic(camLerpT));
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  const w = stagePanel.clientWidth;
  const h = stagePanel.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});
