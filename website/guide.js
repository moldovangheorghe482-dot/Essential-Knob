import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ==========================================================================
   1. COLOR-CODED SOLDERING SCHEMATICS (EMBEDDED LEGO TECHNICAL DIAGRAMS)
   ========================================================================== */
function getDisplayPcbSchematicHtml(lang) {
  const title = lang === 'de' ? 'LÖTSCHEMA · DISPLAY_LED_PCB (PLATINE 2)' : 'SOLDERING · DISPLAY_LED_PCB (BOARD 2)';
  const legend = lang === 'de' ? '■ Eckiges Pad = Pin 1' : '■ Square Pad = Pin 1';
  return `
    <div class="solder-card-head">
      <span>${title}</span>
      <span class="solder-legend">${legend}</span>
    </div>
    <svg class="solder-svg" viewBox="0 0 340 132" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="332" height="124" rx="10" fill="#181a1f" stroke="#2c303a" stroke-width="1.2"/>
      <text x="170" y="21" fill="#00ead0" font-size="8.5" font-weight="700" text-anchor="middle">J2 · 0.96" OLED (GND – 3V3 – SCL – SDA)</text>
      <rect x="116" y="28" width="8" height="8" fill="#6b7280"/><text x="120" y="48" fill="#e5e7eb" font-size="7.5" text-anchor="middle">GND</text>
      <circle cx="153" cy="32" r="4" fill="#f59e0b"/><text x="153" y="48" fill="#e5e7eb" font-size="7.5" text-anchor="middle">3V3</text>
      <circle cx="186" cy="32" r="4" fill="#22c55e"/><text x="186" y="48" fill="#e5e7eb" font-size="7.5" text-anchor="middle">SCL</text>
      <circle cx="219" cy="32" r="4" fill="#3b82f6"/><text x="219" y="48" fill="#e5e7eb" font-size="7.5" text-anchor="middle">SDA</text>

      <circle cx="38" cy="40" r="5" fill="#a855f7"/><text x="50" y="43" fill="#e5e7eb" font-size="8" font-weight="600">J3 → DIN</text>
      <circle cx="38" cy="96" r="5" fill="#ef4444"/><text x="50" y="99" fill="#e5e7eb" font-size="8" font-weight="600">J4 → +5V</text>
      <circle cx="302" cy="96" r="5" fill="#6b7280"/><text x="290" y="99" fill="#e5e7eb" font-size="8" font-weight="600" text-anchor="end">GND ← J5</text>

      <rect x="108" y="76" width="124" height="40" rx="6" fill="#1f232b" stroke="#333947"/>
      <text x="170" y="88" fill="#00ead0" font-size="8" font-weight="700" text-anchor="middle">J1 · 6-PIN → MAIN_PCB J5</text>
      <rect x="120" y="95" width="7" height="7" fill="#ef4444"/>
      <circle cx="141" cy="98.5" r="3.5" fill="#4b5563"/>
      <circle cx="158" cy="98.5" r="3.5" fill="#f59e0b"/>
      <circle cx="175" cy="98.5" r="3.5" fill="#3b82f6"/>
      <circle cx="192" cy="98.5" r="3.5" fill="#22c55e"/>
      <circle cx="209" cy="98.5" r="3.5" fill="#a855f7"/>
      <text x="170" y="112" fill="#9ca3af" font-size="6.8" text-anchor="middle">5V   G   3V   DA   CL   LD</text>
    </svg>
    <div class="wire-list">
      <div class="wire-item"><span class="wire-swatch" style="background:#a855f7"></span>J3 (+135°) <code>LED → DIN</code></div>
      <div class="wire-item"><span class="wire-swatch" style="background:#ef4444"></span>J4 (-135°) <code>5V → +5V</code></div>
      <div class="wire-item"><span class="wire-swatch" style="background:#6b7280"></span>J5 (-45°) <code>GND → GND</code></div>
      <div class="wire-item"><span class="wire-swatch" style="background:#00ead0"></span>OLED J2 <code>GND-3V3-SCL-SDA</code></div>
    </div>
  `;
}

function getMainPcbSchematicHtml(lang) {
  const title = lang === 'de' ? 'LÖTSCHEMA · MAIN_PCB (PLATINE 1)' : 'SOLDERING · MAIN_PCB (BOARD 1)';
  const legend = lang === 'de' ? '■ Eckiges Pad = Pin 1' : '■ Square Pad = Pin 1';
  return `
    <div class="solder-card-head">
      <span>${title}</span>
      <span class="solder-legend">${legend}</span>
    </div>
    <svg class="solder-svg" viewBox="0 0 340 164" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="332" height="156" rx="10" fill="#181a1f" stroke="#2c303a" stroke-width="1.2"/>
      <rect x="130" y="16" width="80" height="72" rx="6" fill="#231c38" stroke="#814efa" stroke-width="1.2"/>
      <rect x="155" y="10" width="30" height="10" rx="2" fill="#9ca3af"/>
      <text x="170" y="48" fill="#f3f3f1" font-size="9.5" font-weight="700" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif">QT Py ESP32</text>
      <text x="170" y="61" fill="#9ca3af" font-size="7.5" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif">USB-C ↑</text>

      <text x="86" y="24" fill="#00ead0" font-size="8.5" font-weight="700" text-anchor="end">J2</text>
      <rect x="92" y="29" width="7" height="7" fill="#ef4444"/><line x1="99" y1="32.5" x2="130" y2="32.5" stroke="#ef4444" stroke-width="1.6"/>
      <text x="86" y="36" fill="#e5e7eb" font-size="8" text-anchor="end">5V</text>
      <circle cx="95.5" cy="48" r="3.5" fill="#6b7280"/><line x1="99" y1="48" x2="130" y2="48" stroke="#6b7280" stroke-width="1.6"/>
      <text x="86" y="51" fill="#e5e7eb" font-size="8" text-anchor="end">GND</text>
      <circle cx="95.5" cy="63" r="3.5" fill="#f59e0b"/><line x1="99" y1="63" x2="130" y2="63" stroke="#f59e0b" stroke-width="1.6"/>
      <text x="86" y="66" fill="#e5e7eb" font-size="8" text-anchor="end">3V3</text>

      <text x="242" y="24" fill="#00ead0" font-size="8.5" font-weight="700">J1</text>
      <rect x="234" y="26" width="6.5" height="6.5" fill="#00ead0"/><line x1="210" y1="29.2" x2="234" y2="29.2" stroke="#00ead0" stroke-width="1.4"/>
      <text x="245" y="32" fill="#e5e7eb" font-size="7.5">A0 (BTN)</text>
      <circle cx="237.2" cy="40" r="3" fill="#eab308"/><line x1="210" y1="40" x2="234" y2="40" stroke="#eab308" stroke-width="1.4"/>
      <text x="245" y="43" fill="#e5e7eb" font-size="7.5">A1 (ENC A)</text>
      <circle cx="237.2" cy="51" r="3" fill="#eab308"/><line x1="210" y1="51" x2="234" y2="51" stroke="#eab308" stroke-width="1.4"/>
      <text x="245" y="54" fill="#e5e7eb" font-size="7.5">A2 (ENC B)</text>
      <circle cx="237.2" cy="62" r="3" fill="#a855f7"/><line x1="210" y1="62" x2="234" y2="62" stroke="#a855f7" stroke-width="1.4"/>
      <text x="245" y="65" fill="#e5e7eb" font-size="7.5">A3 (LED)</text>
      <circle cx="237.2" cy="73" r="3" fill="#3b82f6"/><line x1="210" y1="73" x2="234" y2="73" stroke="#3b82f6" stroke-width="1.4"/>
      <text x="245" y="76" fill="#e5e7eb" font-size="7.5">DA (SDA)</text>
      <circle cx="237.2" cy="84" r="3" fill="#22c55e"/><line x1="210" y1="84" x2="234" y2="84" stroke="#22c55e" stroke-width="1.4"/>
      <text x="245" y="87" fill="#e5e7eb" font-size="7.5">CL (SCL)</text>

      <rect x="16" y="102" width="96" height="44" rx="6" fill="#1f232b" stroke="#333947"/>
      <text x="24" y="116" fill="#eab308" font-size="8" font-weight="700">J3 · ENCODER 56-11</text>
      <rect x="24" y="124" width="6.5" height="6.5" fill="#eab308"/><text x="34" y="130" fill="#e5e7eb" font-size="7.5">A</text>
      <circle cx="54" cy="127.2" r="3.2" fill="#6b7280"/><text x="61" y="130" fill="#e5e7eb" font-size="7.5">G</text>
      <circle cx="80" cy="127.2" r="3.2" fill="#eab308"/><text x="87" y="130" fill="#e5e7eb" font-size="7.5">B</text>

      <rect x="122" y="102" width="84" height="44" rx="6" fill="#1f232b" stroke="#333947"/>
      <text x="130" y="116" fill="#00ead0" font-size="8" font-weight="700">J4 · 12mm SW</text>
      <circle cx="136" cy="129" r="3.5" fill="#6b7280"/><text x="144" y="132" fill="#e5e7eb" font-size="7.5">G</text>
      <rect x="166" y="125.5" width="7" height="7" fill="#00ead0"/><text x="177" y="132" fill="#e5e7eb" font-size="7.5">SW</text>

      <rect x="216" y="102" width="108" height="44" rx="6" fill="#1f232b" stroke="#333947"/>
      <text x="224" y="115" fill="#00ead0" font-size="8" font-weight="700">J5 · 6-PIN ← J1</text>
      <rect x="224" y="123" width="6.5" height="6.5" fill="#ef4444"/>
      <circle cx="242" cy="126.2" r="3.2" fill="#4b5563"/>
      <circle cx="257" cy="126.2" r="3.2" fill="#f59e0b"/>
      <circle cx="272" cy="126.2" r="3.2" fill="#3b82f6"/>
      <circle cx="287" cy="126.2" r="3.2" fill="#22c55e"/>
      <circle cx="302" cy="126.2" r="3.2" fill="#a855f7"/>
      <text x="224" y="140" fill="#9ca3af" font-size="6.8">5V  G  3V  DA  CL  LD</text>
    </svg>
    <div class="wire-list">
      <div class="wire-item"><span class="wire-swatch" style="background:#ef4444"></span>1 · 5V <code>J5-1 ■</code></div>
      <div class="wire-item"><span class="wire-swatch" style="background:#374151"></span>2 · GND <code>J5-2</code></div>
      <div class="wire-item"><span class="wire-swatch" style="background:#f59e0b"></span>3 · 3V3 <code>J5-3</code></div>
      <div class="wire-item"><span class="wire-swatch" style="background:#3b82f6"></span>4 · SDA <code>J5-4</code></div>
      <div class="wire-item"><span class="wire-swatch" style="background:#22c55e"></span>5 · SCL <code>J5-5</code></div>
      <div class="wire-item"><span class="wire-swatch" style="background:#a855f7"></span>6 · LED <code>J5-6</code></div>
    </div>
  `;
}

/* ==========================================================================
   2. 10 STRICT TOP-TO-BOTTOM LEGO BUILD STEPS
      (Lens -> OLED -> Solder Display_LED_PCB -> Central Shaft -> AXK3047
       -> Central Ring -> Encoder + 3x M2 -> Solder Main_PCB -> Button + 3x Springs
       -> Bottom + 4x Exact Outer M2 Screws -> Anti-Slip)
   ========================================================================== */
const STEPS = [
  {
    parts: ['lens1', 'diffuser1'],
    dropDir: -1,
    cam: [4.0, 2.8, 4.2],
    de: {
      phase: '01 · OPTIK (OBEN)',
      title: 'Getöntes Uhrenglas & Diffusor',
      desc: 'Wir bauen konsequent von oben nach unten: Beginne mit dem innen getönten Ø 50 mm Uhrenglas (15–20 % KFZ-Tönungsfolie nach innen) und lege den gegossenen Silikon-TiO₂-Diffusorring exakt darunter.',
      tip: 'Reinige die Glas-Innenseite vor dem Folieren fusselfrei mit Isopropanol – die Folie liegt später geschützt innen.',
      items: [
        { qty: '1×', name: 'Ø 50 mm gewölbtes Uhrenglas + Tönungsfolie' },
        { qty: '1×', name: 'Silikon-Diffusor (2K-Silikon + TiO₂)' },
      ],
    },
    en: {
      phase: '01 · OPTICS (TOP)',
      title: 'Smoked Watch Crystal & Diffuser',
      desc: 'We build strictly top-to-bottom: start with the Ø 50 mm domed watch crystal (15–20% tint film on the concave underside) and seat the cast silicone TiO₂ diffuser ring beneath it.',
      tip: 'Clean the inside glass surface with isopropyl alcohol before applying the tint film.',
      items: [
        { qty: '1×', name: 'Ø 50 mm Domed Watch Glass + Tint Film' },
        { qty: '1×', name: 'Cast Silicone Diffuser (TiO₂)' },
      ],
    },
  },
  {
    parts: ['face', 'weewooday', 'screenbacking'],
    dropDir: -1,
    cam: [3.9, 2.6, 4.1],
    de: {
      phase: '02 · DISPLAY',
      title: 'Face-Blende, 0,96" OLED & Backing',
      desc: 'Richte die Face-Blende mittig unter dem Glas aus, lege das Weewooday 0,96" OLED (27×27 mm) bündig ein und schließe die Display-Kammer mit dem Screen Backing.',
      tip: 'Pin-Reihenfolge des OLED zwingend prüfen: GND – VCC – SCL – SDA (vertauschte Pole zerstören das Modul!).',
      items: [
        { qty: '1×', name: 'Face Bezel & Screen Backing (3D-Druck)' },
        { qty: '1×', name: 'Weewooday 0,96" I²C OLED (27×27 mm)' },
      ],
    },
    en: {
      phase: '02 · DISPLAY',
      title: 'Face Bezel, 0.96" OLED & Backing',
      desc: 'Align the Face bezel beneath the crystal, seat the Weewooday 0.96" OLED (27×27 mm) flush inside, and back it with Screen Backing.',
      tip: 'Verify OLED pinout strictly: GND – VCC – SCL – SDA (reversed power will damage the display).',
      items: [
        { qty: '1×', name: 'Face Bezel & Screen Backing (3D Print)' },
        { qty: '1×', name: 'Weewooday 0.96" I²C OLED (27×27 mm)' },
      ],
    },
  },
  {
    parts: ['displayledpcb1', 'neopixelring16'],
    dropDir: -1,
    cam: [3.2, -2.9, 3.6],
    schematic: 'display',
    solderMode: 'display',
    de: {
      phase: '03 · LÖTEN (OBEN)',
      title: 'Display_LED_PCB & NeoPixel verlöten',
      desc: 'Lege die 1,0 mm Display_LED_PCB unter das OLED (Aussparungen über 662k & C2/C8) und verlöte J2 (OLED), J1 (6-Pin Buskabel) sowie die 3 NeoPixel-Litzen an J3 (DIN), J4 (+5V) und J5 (GND).',
      tip: 'Der 3D-Lötkolben zeigt dir die Lötfolge direkt an den Pads – achte immer auf das eckige Pad = Pin 1!',
      items: [
        { qty: '1×', name: 'Display_LED_PCB (25,2×20,2 mm · 1,0 mm)' },
        { qty: '1×', name: '16-LED NeoPixel Ring (WS2812B)' },
        { qty: '3×', name: 'NeoPixel-Litzen (25 mm) + 6-Pin Bus', extra: true },
      ],
    },
    en: {
      phase: '03 · SOLDER (TOP)',
      title: 'Solder Display_LED_PCB & NeoPixel',
      desc: 'Seat the 1.0 mm Display_LED_PCB beneath the OLED (cutouts over 662k & C2/C8) and solder J2 (OLED), J1 (6-wire bus), and the 3 NeoPixel leads to J3 (DIN), J4 (+5V), and J5 (GND).',
      tip: 'Watch the 3D soldering iron step through each pad—always align square Pad = Pin 1!',
      items: [
        { qty: '1×', name: 'Display_LED_PCB (25.2×20.2 mm · 1.0 mm)' },
        { qty: '1×', name: '16-LED NeoPixel Ring (WS2812B)' },
        { qty: '3×', name: 'NeoPixel Wires (25 mm) + 6-Wire Bus', extra: true },
      ],
    },
  },
  {
    parts: ['centralshaft'],
    dropDir: -1,
    cam: [4.2, -1.8, 4.4],
    de: {
      phase: '04 · ACHSE',
      title: 'Central Shaft einsetzen',
      desc: 'Setze den Central Shaft direkt unter das Display-Paket. Die 3 kurzen NeoPixel-Litzen liegen sauber in den 3 seitlichen Kanälen des Schafts, das 6-adrige Buskabel läuft durch die Mitte nach unten.',
      tip: 'Der Central Shaft bleibt später feststehend, während sich außen herum der Central Ring auf dem Nadellager dreht.',
      items: [
        { qty: '1×', name: 'Central Shaft (3D-Druck)' },
      ],
    },
    en: {
      phase: '04 · SHAFT',
      title: 'Mount Central Shaft',
      desc: 'Seat Central Shaft directly beneath the display stack. Route the 3 NeoPixel wires in the 3 outer channels and pass the 6-wire bus down through the hollow core.',
      tip: 'Central Shaft stays stationary while the outer Central Ring spins freely around it on the bearing.',
      items: [
        { qty: '1×', name: 'Central Shaft (3D Print)' },
      ],
    },
  },
  {
    parts: ['bearing11'],
    dropDir: -1,
    cam: [4.2, -1.6, 4.4],
    de: {
      phase: '05 · LAGERUNG',
      title: 'Axial-Nadellager (AXK3047) aufschieben',
      desc: 'Schiebe jetzt das Axial-Nadellager AXK3047 (McMaster 5909K17, Ø 30×47 mm) über den Central Shaft plan auf seine Schulter. Erst nach dem Schaft kommt das Lager – und danach der Außenring!',
      tip: 'Ein Hauch Silikon- oder PTFE-Fett macht die 24 gehärteten Stahlrollen flüsterleise.',
      items: [
        { qty: '1×', name: 'AXK3047 Axial-Nadellager (5909K17)' },
      ],
    },
    en: {
      phase: '05 · BEARING',
      title: 'Slide AXK3047 Bearing onto Shaft',
      desc: 'Slide the AXK3047 axial needle thrust bearing (McMaster 5909K17, Ø 30×47 mm) onto Central Shaft flat against its shoulder—always shaft first, then bearing, then outer ring!',
      tip: 'A light touch of silicone or PTFE grease keeps all 24 steel rollers whisper-quiet.',
      items: [
        { qty: '1×', name: 'AXK3047 Thrust Bearing (5909K17)' },
      ],
    },
  },
  {
    parts: ['centralring'],
    dropDir: -1,
    cam: [4.6, -1.4, 4.6],
    de: {
      phase: '06 · AUSSENRING',
      title: 'Central Ring über das Lager setzen',
      desc: 'Führe den mattschwarzen Central Ring sauber über das AXK3047-Nadellager und die obere Optik-Einheit. Er läuft jetzt spielfrei auf dem Nadelkranz.',
      tip: 'Prüfe kurz per Hand, dass der Central Ring leichtgängig und absolut ohne Schleifen rotiert.',
      items: [
        { qty: '1×', name: 'Central Ring (3D-Druck)' },
      ],
    },
    en: {
      phase: '06 · OUTER DIAL',
      title: 'Seat Central Ring over Bearing',
      desc: 'Bring the matte-black Central Ring over the AXK3047 thrust bearing and top optics so it rides smoothly on the steel needle rollers.',
      tip: 'Give it a gentle spin to verify silky-smooth, zero-play rotation.',
      items: [
        { qty: '1×', name: 'Central Ring (3D Print)' },
      ],
    },
  },
  {
    parts: ['per561', 'encoderbottom', 'screws_inner'],
    dropDir: -1,
    isScrewStep: true,
    cam: [4.2, -3.1, 4.2],
    de: {
      phase: '07 · ENCODER & 3× M2',
      title: 'Hohlwellen-Encoder, Encoder Bottom & 3× M2',
      desc: 'Setze den PER561 Hohlwellen-Encoder und das Encoder Bottom an (3 Flachpins durch den -151°-Schlitz) und verschraube den Kern mit den 3 inneren M2-Schrauben in den exakten 120°-Bohrungen.',
      tip: 'Die 3 inneren M2-Schrauben fixieren den stehenden Kern (Central Shaft ↔ Encoder Bottom) spielfrei.',
      items: [
        { qty: '1×', name: 'PER561-P115 Hohlwellen-Encoder' },
        { qty: '1×', name: 'Encoder Bottom (3D-Druck)' },
        { qty: '3×', name: 'M2×8 mm Zylinderschrauben (innen 120°)', extra: true },
      ],
    },
    en: {
      phase: '07 · ENCODER & 3× M2',
      title: 'Hollow Encoder, Encoder Bottom & 3× M2',
      desc: 'Seat the PER561 hollow-shaft encoder and Encoder Bottom (3 flat pins through the -151° slot), then lock the core with the 3 inner M2 screws at the exact 120° holes.',
      tip: 'These 3 inner M2 screws clamp the stationary core (Central Shaft ↔ Encoder Bottom) rigidly.',
      items: [
        { qty: '1×', name: 'PER561-P115 Hollow-Shaft Encoder' },
        { qty: '1×', name: 'Encoder Bottom (3D Print)' },
        { qty: '3×', name: 'M2×8 mm Socket Screws (Inner 120°)', extra: true },
      ],
    },
  },
  {
    parts: ['buttonholder', '12mmswitch', 'mainpcb1', '5395qtpy'],
    dropDir: -1,
    cam: [3.2, -3.6, 3.6],
    schematic: 'main',
    solderMode: 'main',
    de: {
      phase: '08 · LÖTEN (UNTEN)',
      title: 'Main_PCB, QT Py & 12-mm-Taster verlöten',
      desc: 'Setze Button Holder, 12-mm-Taster, QT Py ESP32 (kopfüber, USB-C nach oben) und die 1,0 mm Main_PCB ein. Verlöte J5 (6-Pin Bus), J4 (Taster), J3 (Encoder A/G/B) und kurze Drahtbrücken an J1/J2.',
      tip: 'Multimeter-Check vor dem Einschalten: kein Durchgang zwischen TP1 (5V), TP2 (GND) und TP3 (3V3)!',
      items: [
        { qty: '1×', name: 'Main_PCB (48,6×48,7 mm · 1,0 mm)' },
        { qty: '1×', name: 'Adafruit QT Py ESP32-S3 + 12 mm Taster' },
        { qty: '1×', name: 'Button Holder (3D-Druck)' },
      ],
    },
    en: {
      phase: '08 · SOLDER (BOTTOM)',
      title: 'Solder Main_PCB, QT Py & 12 mm Switch',
      desc: 'Seat Button Holder, 12 mm switch, QT Py ESP32 (upside-down, USB-C up), and the 1.0 mm Main_PCB. Solder J5 (6-wire bus), J4 (switch), J3 (encoder A/G/B), and wire bridges at J1/J2.',
      tip: 'Multimeter check before power-on: confirm no continuity between TP1 (5V), TP2 (GND), and TP3 (3V3).',
      items: [
        { qty: '1×', name: 'Main_PCB (48.6×48.7 mm · 1.0 mm)' },
        { qty: '1×', name: 'Adafruit QT Py ESP32-S3 + 12 mm Switch' },
        { qty: '1×', name: 'Button Holder (3D Print)' },
      ],
    },
  },
  {
    parts: ['buttoncap', 'springs3', 'bottombutton'],
    dropDir: -1,
    cam: [3.5, -3.7, 3.7],
    de: {
      phase: '09 · KLICK-MECHANIK',
      title: 'Button Cap, 3× Federn & Bottom Button',
      desc: 'Setze Button Cap auf den Taster, stecke die 3 Druckfedern exakt in die 3 modellierten Federaufnahmen und lege den Bottom Button (mit seitlicher Führungsnase) sauber darüber.',
      tip: 'Die 3 Federn (Ø 4–5 mm × 5–10 mm) sorgen für einen satten, gleichmäßigen Druckpunkt über die gesamte Unterseite.',
      items: [
        { qty: '1×', name: 'Button Cap & Bottom Button (3D-Druck)' },
        { qty: '3×', name: 'Druckfedern Ø 4–5 mm × 5–10 mm', extra: true },
      ],
    },
    en: {
      phase: '09 · CLICK MECHANISM',
      title: 'Button Cap, 3× Springs & Bottom Button',
      desc: 'Place Button Cap over the switch, insert the 3 compression springs into the 3 exact 120° pockets, and seat Bottom Button cleanly over them.',
      tip: 'The 3 springs (Ø 4–5 mm × 5–10 mm) deliver a crisp, balanced tactile click across the entire base.',
      items: [
        { qty: '1×', name: 'Button Cap & Bottom Button (3D Print)' },
        { qty: '3×', name: 'Compression Springs Ø 4–5 × 5–10 mm', extra: true },
      ],
    },
  },
  {
    parts: ['bottom', 'screws_outer', 'antislip1'],
    dropDir: -1,
    isScrewStep: true,
    cam: [3.5, -3.9, 3.8],
    de: {
      phase: '10 · ABSCHLUSS & 4× M2',
      title: 'Bottom, 4× M2-Schrauben & Anti-Slip',
      desc: 'Schließe das Gehäuse mit dem Bottom-Ring (USB-C-Aussparung am QT Py), schraube die 4 äußeren M2-Zylinderschrauben in die 4 versenkten Randbohrungen ein und klebe zum Schluss die Anti-Slip-Matte auf!',
      tip: 'Alle 4 M2-Schrauben handfest anziehen und einmal klicken & drehen – dein Essential Knob ist startklar!',
      items: [
        { qty: '1×', name: 'Bottom Gehäusering (3D-Druck)' },
        { qty: '4×', name: 'M2×10 mm Zylinderschrauben (Außenrand)', extra: true },
        { qty: '1×', name: 'Anti-Slip Silikonmatte (~41×42 mm)', extra: true },
      ],
    },
    en: {
      phase: '10 · FINAL & 4× M2',
      title: 'Bottom, 4× M2 Screws & Anti-Slip',
      desc: 'Close the enclosure with the Bottom ring (aligning the USB-C cutout), drive all 4 outer M2 socket-head screws into the 4 countersunk rim holes, and adhere the Anti-Slip silicone pad!',
      tip: 'Tighten all 4 M2 screws snug by hand, test click & spin—your Essential Knob is ready!',
      items: [
        { qty: '1×', name: 'Bottom Housing Ring (3D Print)' },
        { qty: '4×', name: 'M2×10 mm Socket Screws (Outer Rim)', extra: true },
        { qty: '1×', name: 'Anti-Slip Silicone Pad (~41×42 mm)', extra: true },
      ],
    },
  },
];

/* ==========================================================================
   3. THREE.JS SCENE, ORBIT CONTROLS & STUDIO LIGHTING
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
renderer.toneMappingExposure = 1.16;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  34,
  stagePanel.clientWidth / stagePanel.clientHeight,
  0.1,
  100
);
camera.position.set(4.0, 2.8, 4.2);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 2.4;
controls.maxDistance = 10.0;
controls.target.set(0, -0.05, 0);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.86;

scene.add(new THREE.AmbientLight(0xffffff, 0.50));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(5, 9, 6);
scene.add(keyLight);

const bottomLight = new THREE.DirectionalLight(0xffffff, 1.5);
bottomLight.position.set(-4, -8, 5);
scene.add(bottomLight);

const rimLight = new THREE.DirectionalLight(0xdffcf7, 1.1);
rimLight.position.set(-6, 4, -5);
scene.add(rimLight);

// LEGO-style teal insertion guide arrow
const arrowGroup = new THREE.Group();
const arrowMat = new THREE.MeshBasicMaterial({
  color: 0x00b8a3,
  transparent: true,
  opacity: 0.0,
});
const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.48, 16), arrowMat);
arrowShaft.position.y = 0.32;
const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.22, 20), arrowMat);
arrowHead.rotation.x = Math.PI;
arrowHead.position.y = 0.0;
arrowGroup.add(arrowShaft, arrowHead);
scene.add(arrowGroup);

/* ==========================================================================
   4. MATERIALS & PROCEDURAL HARDWARE (M2 SCREWS, SPRINGS & 3D SOLDERING IRON)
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
  emissiveIntensity: 1.35,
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
  color: 0xe2e6ec,
  roughness: 0.18,
  metalness: 0.94,
});

const matScrewDark = new THREE.MeshStandardMaterial({
  color: 0x2a2e36,
  roughness: 0.34,
  metalness: 0.86,
});

/**
 * Realistic M2 socket-head cap screw (in CAD meters).
 * Head at y = 0 facing -Y, threaded shaft extending upward (+Y).
 */
function createM2ScrewMesh(shaftLen = 0.008) {
  const g = new THREE.Group();

  // Socket cap head (Ø 3.7 mm, height 1.8 mm — fits cleanly into Ø 4.2 mm counterbore!)
  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(0.00185, 0.00185, 0.0018, 24),
    matSteel
  );
  head.position.y = 0.0009;
  g.add(head);

  // Dark recessed hex Allen socket on bottom face of head
  const hex = new THREE.Mesh(
    new THREE.CylinderGeometry(0.00095, 0.00095, 0.0004, 6),
    matScrewDark
  );
  hex.position.y = 0.00005;
  g.add(hex);

  // Threaded M2 shaft (Ø 1.9 mm)
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.00092, 0.00092, shaftLen, 16),
    matSteel
  );
  shaft.position.y = 0.0018 + shaftLen * 0.5;
  g.add(shaft);

  // Thread rings so clockwise rotation is visually unmistakable
  const ringGeo = new THREE.TorusGeometry(0.00098, 0.00013, 8, 18);
  ringGeo.rotateX(Math.PI / 2);
  const ringCount = Math.floor(shaftLen / 0.0010);
  for (let i = 0; i < ringCount; i++) {
    const ring = new THREE.Mesh(ringGeo, matScrewDark);
    ring.position.y = 0.0024 + i * 0.00095;
    g.add(ring);
  }

  return g;
}

/**
 * Realistic helical steel compression spring (Ø 4.2 mm × 5.2 mm, in CAD meters).
 */
function createHelicalSpringMesh() {
  const pts = [];
  const turns = 5.5;
  const radius = 0.0020;
  const height = 0.0050;
  const samples = 72;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const angle = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(angle) * radius, t * height, Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 64, 0.00030, 8, false);
  return new THREE.Mesh(geo, matSteel);
}

/**
 * Animated 3D Soldering Iron (Lötkolben) — tip sits at local origin (0,0,0),
 * body extends diagonally downward/outward so it approaches pads naturally from underneath!
 */
function createSolderingIron() {
  const iron = new THREE.Group();
  const body = new THREE.Group();
  // Tilt iron at ergonomic 38° soldering angle approaching from below-right
  body.rotation.set(0.55, 0, -0.42);
  iron.add(body);

  // Glowing hot copper/tin cone tip right at (0,0,0)
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xd8dde4,
    emissive: 0xff6b1a,
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.9,
  });
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 20), tipMat);
  tip.position.y = -0.12;
  body.add(tip);

  // Stainless steel heater barrel
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.078, 0.72, 24),
    matSteel
  );
  barrel.position.y = -0.58;
  body.add(barrel);

  // Teal silicone grip collar (Essential Knob signature accent!)
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.105, 0.22, 24),
    new THREE.MeshStandardMaterial({ color: 0x00c9b1, roughness: 0.45, metalness: 0.08 })
  );
  collar.position.y = -1.04;
  body.add(collar);

  // Matte-black ergonomic handle
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.112, 1.35, 24),
    matObsidianDeep
  );
  handle.position.y = -1.82;
  body.add(handle);

  // Warm molten solder glow flash at the tip
  const sparkMat = new THREE.MeshBasicMaterial({
    color: 0xffb347,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), sparkMat);
  iron.add(spark);

  iron.visible = false;
  return { group: iron, sparkMat, tipMat };
}

const solderingIron = createSolderingIron();
scene.add(solderingIron.group);

// Reusable shiny silver solder-joint domes that appear as the iron finishes each pad
const solderJointsGroup = new THREE.Group();
const solderJointGeo = new THREE.SphereGeometry(0.00085, 14, 14);
const solderJointMat = new THREE.MeshStandardMaterial({
  color: 0xe8edf3,
  roughness: 0.14,
  metalness: 0.96,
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
   5. LOAD DRACO GLB & PLACE EXACT CAD SCREWS, SPRINGS & SOLDER PAD TARGETS
   ========================================================================== */
const knobRoot = new THREE.Group();
scene.add(knobRoot);

const cadScaleGroup = new THREE.Group();
const CAD_SCALE = 52.0;
cadScaleGroup.scale.setScalar(CAD_SCALE);
knobRoot.add(cadScaleGroup);
cadScaleGroup.add(solderJointsGroup);

const stepPartGroups = Array.from({ length: STEPS.length }, () => []);
let cadCenter = new THREE.Vector3();

// Exact solder pad sequences (in CAD meters, relative to cadCenter) for the 3D Soldering Iron
const solderSequences = {
  display: [], // Step 3 (Display_LED_PCB @ y = 33.8 mm)
  main: [],    // Step 8 (Main_PCB @ y = 9.3 mm)
};
let activeSolderBeads = [];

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
    cadCenter = box.getCenter(new THREE.Vector3());
    model.position.sub(cadCenter);
    cadScaleGroup.add(model);
    knobRoot.updateMatrixWorld(true);

    model.traverse((obj) => {
      if (obj.isMesh) {
        enhanceCadMaterial(obj, obj.name || (obj.parent ? obj.parent.name : ''));
      }
    });

    // 1. Bind all real CAD subassemblies to their strict top-to-bottom build step
    function collectSteps(node) {
      const n = normName(node.name);
      const stepIdx = findStepIndexForNode(n);
      if (stepIdx !== -1 && node.parent) {
        const dir = STEPS[stepIdx].dropDir || -1;
        const p0 = new THREE.Vector3(0, 0, 0).applyMatrix4(cadScaleGroup.matrixWorld);
        const p1 = new THREE.Vector3(0, 0.038 * dir, 0).applyMatrix4(cadScaleGroup.matrixWorld);
        node.parent.worldToLocal(p0);
        node.parent.worldToLocal(p1);
        const dropVec = p1.sub(p0);

        stepPartGroups[stepIdx].push({
          obj: node,
          basePos: node.position.clone(),
          dropVec,
          spinTurns: 0,
        });
        return;
      }
      for (const child of node.children) {
        collectSteps(child);
      }
    }
    collectSteps(model);

    // 2. Step 7 (index 6): 3× EXACT Inner M2 Screws extracted from Encoder Bottom.stl @ Z=11.5mm
    //    CAD (X, Y_cad) -> glTF (X, -Y_cad)
    const innerScrewsCad = [
      [-0.00017,  0.01732],
      [-0.01536, -0.00900],
      [ 0.01504, -0.00901],
    ];
    for (const [sx, sz] of innerScrewsCad) {
      const screw = createM2ScrewMesh(0.008);
      screw.position.set(sx - cadCenter.x, 0.0102 - cadCenter.y, sz - cadCenter.z);
      cadScaleGroup.add(screw);
      stepPartGroups[6].push({
        obj: screw,
        basePos: screw.position.clone(),
        dropVec: new THREE.Vector3(0, -0.024, 0),
        spinTurns: 3.5,
      });
    }

    // 3. Step 9 (index 8): 3× EXACT Helical Compression Springs at 120° pocket centers
    const springPocketsCad = [
      [-0.00013,  0.01269],
      [-0.01112, -0.00638],
      [ 0.01090, -0.00649],
    ];
    const springGroup = new THREE.Group();
    for (const [px, pz] of springPocketsCad) {
      const spring = createHelicalSpringMesh();
      spring.position.set(px - cadCenter.x, 0.0034 - cadCenter.y, pz - cadCenter.z);
      springGroup.add(spring);
    }
    cadScaleGroup.add(springGroup);
    stepPartGroups[8].push({
      obj: springGroup,
      basePos: springGroup.position.clone(),
      dropVec: new THREE.Vector3(0, -0.030, 0),
      spinTurns: 0,
    });

    // 4. Step 10 (index 9): 4× EXACT Outer M2 Screws extracted from Bottom.stl counterbores (Ø 4.2 mm @ Z=5.2 mm)!
    //    CAD (X, Y_cad) -> glTF (X, -Y_cad)
    const outerScrewsCad = [
      [ 0.01653, -0.02086],
      [ 0.02119,  0.01705],
      [-0.01678,  0.02166],
      [-0.02137, -0.01620],
    ];
    for (const [sx, sz] of outerScrewsCad) {
      const screw = createM2ScrewMesh(0.009);
      screw.position.set(sx - cadCenter.x, 0.0044 - cadCenter.y, sz - cadCenter.z);
      cadScaleGroup.add(screw);
      stepPartGroups[9].push({
        obj: screw,
        basePos: screw.position.clone(),
        dropVec: new THREE.Vector3(0, -0.026, 0),
        spinTurns: 4.0,
      });
    }

    // 5. Build 3D Soldering Iron pad targets (in CAD meters) for Display_LED_PCB & Main_PCB
    const dispY = 0.0337 - cadCenter.y;
    solderSequences.display = [
      new THREE.Vector3(-0.0038 - cadCenter.x, dispY, -0.0055 - cadCenter.z), // J2 OLED Pin 1..4
      new THREE.Vector3(-0.0013 - cadCenter.x, dispY, -0.0055 - cadCenter.z),
      new THREE.Vector3( 0.0013 - cadCenter.x, dispY, -0.0055 - cadCenter.z),
      new THREE.Vector3( 0.0038 - cadCenter.x, dispY, -0.0055 - cadCenter.z),
      new THREE.Vector3(-0.0063 - cadCenter.x, dispY,  0.0052 - cadCenter.z), // J1 6-Pin Bus
      new THREE.Vector3(-0.0038 - cadCenter.x, dispY,  0.0052 - cadCenter.z),
      new THREE.Vector3(-0.0013 - cadCenter.x, dispY,  0.0052 - cadCenter.z),
      new THREE.Vector3( 0.0013 - cadCenter.x, dispY,  0.0052 - cadCenter.z),
      new THREE.Vector3( 0.0038 - cadCenter.x, dispY,  0.0052 - cadCenter.z),
      new THREE.Vector3( 0.0063 - cadCenter.x, dispY,  0.0052 - cadCenter.z),
      new THREE.Vector3(-0.0095 - cadCenter.x, dispY, -0.0045 - cadCenter.z), // J3 NeoPixel DIN
      new THREE.Vector3(-0.0095 - cadCenter.x, dispY,  0.0055 - cadCenter.z), // J4 +5V
      new THREE.Vector3( 0.0095 - cadCenter.x, dispY,  0.0055 - cadCenter.z), // J5 GND
    ];

    const mainY = 0.0092 - cadCenter.y;
    solderSequences.main = [
      new THREE.Vector3( 0.0140 - cadCenter.x, mainY, -0.0060 - cadCenter.z), // J5 6-Pin Bus
      new THREE.Vector3( 0.0140 - cadCenter.x, mainY, -0.0035 - cadCenter.z),
      new THREE.Vector3( 0.0140 - cadCenter.x, mainY, -0.0010 - cadCenter.z),
      new THREE.Vector3( 0.0140 - cadCenter.x, mainY,  0.0015 - cadCenter.z),
      new THREE.Vector3( 0.0140 - cadCenter.x, mainY,  0.0040 - cadCenter.z),
      new THREE.Vector3( 0.0140 - cadCenter.x, mainY,  0.0065 - cadCenter.z),
      new THREE.Vector3(-0.0025 - cadCenter.x, mainY,  0.0020 - cadCenter.z), // J4 12mm Switch
      new THREE.Vector3( 0.0025 - cadCenter.x, mainY,  0.0020 - cadCenter.z),
      new THREE.Vector3(-0.0165 - cadCenter.x, mainY,  0.0085 - cadCenter.z), // J3 Encoder A/G/B
      new THREE.Vector3(-0.0145 - cadCenter.x, mainY,  0.0102 - cadCenter.z),
      new THREE.Vector3(-0.0125 - cadCenter.x, mainY,  0.0118 - cadCenter.z),
      new THREE.Vector3(-0.0090 - cadCenter.x, mainY, -0.0120 - cadCenter.z), // J2 QT Py Power
      new THREE.Vector3( 0.0090 - cadCenter.x, mainY, -0.0120 - cadCenter.z), // J1 QT Py Signals
    ];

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
   6. STEP ENGINE, 3D SOLDERING IRON ANIMATION & BILINGUAL UI
   ========================================================================== */
let currentStep = 0;
let currentLang = 'de';
let dropAnimT = 1.0;
let solderAnimT = 0.0;
let camLerpT = 1.0;
const camStartPos = new THREE.Vector3();
const camTargetPos = new THREE.Vector3(4.0, 2.8, 4.2);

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
    replay: '↻ Replay',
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

function setupSolderBeadsForStep(mode) {
  // Clear previous solder beads
  while (solderJointsGroup.children.length > 0) {
    solderJointsGroup.remove(solderJointsGroup.children[0]);
  }
  activeSolderBeads = [];
  if (!mode || !solderSequences[mode]) {
    solderingIron.group.visible = false;
    return;
  }
  for (const pt of solderSequences[mode]) {
    const bead = new THREE.Mesh(solderJointGeo, solderJointMat);
    bead.position.copy(pt);
    bead.visible = false;
    solderJointsGroup.add(bead);
    activeSolderBeads.push(bead);
  }
  solderAnimT = 0.0;
  solderingIron.group.visible = true;
}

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

  const solderCard = document.getElementById('solder-card');
  if (s.schematic === 'main') {
    solderCard.innerHTML = getMainPcbSchematicHtml(currentLang);
    solderCard.hidden = false;
  } else if (s.schematic === 'display') {
    solderCard.innerHTML = getDisplayPcbSchematicHtml(currentLang);
    solderCard.hidden = false;
  } else {
    solderCard.hidden = true;
    solderCard.innerHTML = '';
  }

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

  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  btnPrev.textContent = ui.prev;
  btnPrev.disabled = currentStep === 0;

  btnNext.textContent = currentStep === STEPS.length - 1 ? ui.done : ui.next;
  btnNext.disabled = currentStep === STEPS.length - 1;

  document.querySelectorAll('.step-dot').forEach((dot, i) => {
    dot.classList.toggle('is-current', i === currentStep);
    dot.classList.toggle('is-done', i < currentStep);
  });
}

function applyStep(idx, moveCamera = false) {
  currentStep = Math.max(0, Math.min(STEPS.length - 1, idx));
  updateStepUI();

  if (!modelReady) return;

  for (let i = 0; i < STEPS.length; i++) {
    const visible = i <= currentStep;
    for (const part of stepPartGroups[i]) {
      part.obj.visible = visible;
      if (i < currentStep) {
        part.obj.position.copy(part.basePos);
        if (part.spinTurns) part.obj.rotation.y = 0;
      }
    }
  }

  dropAnimT = 0.0;
  setupSolderBeadsForStep(STEPS[currentStep].solderMode || null);

  if (moveCamera) {
    const [cx, cy, cz] = STEPS[currentStep].cam;
    camStartPos.copy(camera.position);
    camTargetPos.set(cx, cy, cz);
    camLerpT = 0.0;
  }
}

document.getElementById('btn-prev').addEventListener('click', () => applyStep(currentStep - 1, true));
document.getElementById('btn-next').addEventListener('click', () => applyStep(currentStep + 1, true));
document.getElementById('btn-replay').addEventListener('click', () => {
  dropAnimT = 0.0;
  if (STEPS[currentStep].solderMode) {
    setupSolderBeadsForStep(STEPS[currentStep].solderMode);
  }
});
document.getElementById('btn-reset-cam').addEventListener('click', () => {
  const [cx, cy, cz] = STEPS[currentStep].cam;
  camStartPos.copy(camera.position);
  camTargetPos.set(cx, cy, cz);
  controls.target.set(0, -0.05, 0);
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

controls.addEventListener('start', () => {
  camLerpT = 1.0;
});

/* ==========================================================================
   7. RENDER LOOP (DROP-IN, EXACT M2 SCREW ROTATION & 3D SOLDERING IRON)
   ========================================================================== */
const clock = new THREE.Clock();
const tmpWorldPt = new THREE.Vector3();

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (modelReady && dropAnimT < 1.0) {
    const speed = STEPS[currentStep].isScrewStep ? 0.62 : 1.05;
    dropAnimT = Math.min(1.0, dropAnimT + dt * speed);
    const eased = easeOutCubic(dropAnimT);
    const remaining = 1 - eased;

    for (const part of stepPartGroups[currentStep]) {
      part.obj.position.copy(part.basePos).addScaledVector(part.dropVec, remaining);
      if (part.spinTurns) {
        part.obj.rotation.y = eased * part.spinTurns * Math.PI * 2;
      }
    }

    const dir = STEPS[currentStep].dropDir || -1;
    arrowGroup.rotation.x = dir === 1 ? 0 : Math.PI;
    arrowGroup.position.set(0, dir * (1.45 + remaining * 0.75), 0);
    arrowMat.opacity = Math.sin(dropAnimT * Math.PI) * 0.85;
  } else {
    arrowMat.opacity = 0.0;
  }

  // Animated 3D Soldering Iron moves pad-by-pad once the PCB has seated!
  const solderMode = STEPS[currentStep].solderMode;
  if (modelReady && solderMode && dropAnimT >= 0.85) {
    const pts = solderSequences[solderMode];
    const totalPads = pts.length;
    solderAnimT += dt * 1.45; // ~0.7s per solder joint, loops cleanly
    const cyclePos = solderAnimT % (totalPads + 1.2);
    const padIdx = Math.min(totalPads - 1, Math.floor(cyclePos));
    const localPhase = cyclePos - Math.floor(cyclePos); // 0..1 within current pad

    // Compute world position of current pad
    tmpWorldPt.copy(pts[padIdx]).multiplyScalar(CAD_SCALE);

    // Approach -> touch & solder -> lift slightly
    const liftY = localPhase < 0.25
      ? (1 - localPhase / 0.25) * -0.28
      : localPhase > 0.75
        ? ((localPhase - 0.75) / 0.25) * -0.28
        : 0.0;

    solderingIron.group.visible = true;
    solderingIron.group.position.set(tmpWorldPt.x, tmpWorldPt.y + liftY, tmpWorldPt.z);

    // Glowing molten solder spark while iron tip touches pad (0.25..0.75)
    const isTouching = localPhase >= 0.25 && localPhase <= 0.75 && cyclePos < totalPads;
    solderingIron.sparkMat.opacity = isTouching
      ? Math.sin(((localPhase - 0.25) / 0.5) * Math.PI) * 0.95
      : 0.0;

    // Reveal shiny silver solder dome on pads already soldered
    for (let i = 0; i < activeSolderBeads.length; i++) {
      if (cyclePos >= totalPads + 0.8) {
        activeSolderBeads[i].visible = false; // reset for next loop
      } else if (i < padIdx || (i === padIdx && localPhase > 0.5)) {
        activeSolderBeads[i].visible = true;
      }
    }
  } else {
    solderingIron.group.visible = false;
    solderingIron.sparkMat.opacity = 0.0;
  }

  if (camLerpT < 1.0) {
    camLerpT = Math.min(1.0, camLerpT + dt * 1.6);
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
