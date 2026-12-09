import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ==========================================================================
   1. COLOR-CODED SOLDERING SCHEMATICS (EMBEDDED LEGO TECHNICAL DIAGRAMS)
   ========================================================================== */
function getMainPcbSchematicHtml(lang) {
  const title = lang === 'de' ? 'LÖTSCHEMA · MAIN_PCB (PLATINE 1)' : 'SOLDERING · MAIN_PCB (BOARD 1)';
  const legend = lang === 'de' ? '■ Eckiges Pad = Pin 1' : '■ Square Pad = Pin 1';
  return `
    <div class="solder-card-head">
      <span>${title}</span>
      <span class="solder-legend">${legend}</span>
    </div>
    <svg class="solder-svg" viewBox="0 0 340 164" xmlns="http://www.w3.org/2000/svg">
      <!-- Board Outline -->
      <rect x="4" y="4" width="332" height="156" rx="10" fill="#181a1f" stroke="#2c303a" stroke-width="1.2"/>
      <!-- QT Py Module (Upside Down, USB-C Top) -->
      <rect x="130" y="16" width="80" height="72" rx="6" fill="#231c38" stroke="#814efa" stroke-width="1.2"/>
      <rect x="155" y="10" width="30" height="10" rx="2" fill="#9ca3af"/>
      <text x="170" y="48" fill="#f3f3f1" font-size="9.5" font-weight="700" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif">QT Py ESP32</text>
      <text x="170" y="61" fill="#9ca3af" font-size="7.5" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif">USB-C ↑</text>

      <!-- J2 Left Bridges (5V, G, 3V) -->
      <text x="86" y="24" fill="#00ead0" font-size="8.5" font-weight="700" text-anchor="end">J2</text>
      <rect x="92" y="29" width="7" height="7" fill="#ef4444"/><line x1="99" y1="32.5" x2="130" y2="32.5" stroke="#ef4444" stroke-width="1.6"/>
      <text x="86" y="36" fill="#e5e7eb" font-size="8" text-anchor="end">5V</text>
      <circle cx="95.5" cy="48" r="3.5" fill="#6b7280"/><line x1="99" y1="48" x2="130" y2="48" stroke="#6b7280" stroke-width="1.6"/>
      <text x="86" y="51" fill="#e5e7eb" font-size="8" text-anchor="end">GND</text>
      <circle cx="95.5" cy="63" r="3.5" fill="#f59e0b"/><line x1="99" y1="63" x2="130" y2="63" stroke="#f59e0b" stroke-width="1.6"/>
      <text x="86" y="66" fill="#e5e7eb" font-size="8" text-anchor="end">3V3</text>

      <!-- J1 Right Bridges (A0..CL) -->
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

      <!-- J3 Encoder Bottom Left -->
      <rect x="16" y="102" width="96" height="44" rx="6" fill="#1f232b" stroke="#333947"/>
      <text x="24" y="116" fill="#eab308" font-size="8" font-weight="700">J3 · ENCODER 56-11</text>
      <rect x="24" y="124" width="6.5" height="6.5" fill="#eab308"/><text x="34" y="130" fill="#e5e7eb" font-size="7.5">A</text>
      <circle cx="54" cy="127.2" r="3.2" fill="#6b7280"/><text x="61" y="130" fill="#e5e7eb" font-size="7.5">G</text>
      <circle cx="80" cy="127.2" r="3.2" fill="#eab308"/><text x="87" y="130" fill="#e5e7eb" font-size="7.5">B</text>

      <!-- J4 12mm Switch Bottom Center -->
      <rect x="122" y="102" width="84" height="44" rx="6" fill="#1f232b" stroke="#333947"/>
      <text x="130" y="116" fill="#00ead0" font-size="8" font-weight="700">J4 · 12mm SW</text>
      <circle cx="136" cy="129" r="3.5" fill="#6b7280"/><text x="144" y="132" fill="#e5e7eb" font-size="7.5">G</text>
      <rect x="166" y="125.5" width="7" height="7" fill="#00ead0"/><text x="177" y="132" fill="#e5e7eb" font-size="7.5">SW</text>

      <!-- J5 6-Pin Bus Bottom Right -->
      <rect x="216" y="102" width="108" height="44" rx="6" fill="#1f232b" stroke="#333947"/>
      <text x="224" y="115" fill="#00ead0" font-size="8" font-weight="700">J5 · 6-PIN → J1</text>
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
      <!-- J2 OLED Header (Top) -->
      <text x="170" y="21" fill="#00ead0" font-size="8.5" font-weight="700" text-anchor="middle">J2 · 0.96" OLED (GND – 3V3 – SCL – SDA)</text>
      <rect x="116" y="28" width="8" height="8" fill="#6b7280"/><text x="120" y="48" fill="#e5e7eb" font-size="7.5" text-anchor="middle">GND</text>
      <circle cx="153" cy="32" r="4" fill="#f59e0b"/><text x="153" y="48" fill="#e5e7eb" font-size="7.5" text-anchor="middle">3V3</text>
      <circle cx="186" cy="32" r="4" fill="#22c55e"/><text x="186" y="48" fill="#e5e7eb" font-size="7.5" text-anchor="middle">SCL</text>
      <circle cx="219" cy="32" r="4" fill="#3b82f6"/><text x="219" y="48" fill="#e5e7eb" font-size="7.5" text-anchor="middle">SDA</text>

      <!-- NeoPixel Ring Pads J3 / J4 / J5 -->
      <circle cx="38" cy="40" r="5" fill="#a855f7"/><text x="50" y="43" fill="#e5e7eb" font-size="8" font-weight="600">J3 → DIN</text>
      <circle cx="38" cy="96" r="5" fill="#ef4444"/><text x="50" y="99" fill="#e5e7eb" font-size="8" font-weight="600">J4 → +5V</text>
      <circle cx="302" cy="96" r="5" fill="#6b7280"/><text x="290" y="99" fill="#e5e7eb" font-size="8" font-weight="600" text-anchor="end">GND ← J5</text>

      <!-- J1 6-Pin Bus Bottom Center -->
      <rect x="108" y="76" width="124" height="40" rx="6" fill="#1f232b" stroke="#333947"/>
      <text x="170" y="88" fill="#00ead0" font-size="8" font-weight="700" text-anchor="middle">J1 · 6-PIN ← MAIN_PCB J5</text>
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

/* ==========================================================================
   2. 10 AUTHENTIC LEGO-STYLE STEPS (EXACT PHYSICAL BUILD ORDER + SCREWS)
   ========================================================================== */
const STEPS = [
  {
    parts: ['encoderbottom', 'buttonholder', '12mmswitch', 'per561'],
    dropDir: 1,
    cam: [4.5, 3.2, 4.5],
    de: {
      phase: 'KERN & ENCODER',
      title: 'Encoder Bottom, Taster & 56-11',
      desc: 'Setze den 12×12-mm-Kurzhubtaster in den Button Holder ein und lege den Bourns PER561 Hohlwellen-Encoder in das Encoder Bottom. Die 3 flachen Encoder-Pins ragen durch den -151°-Schlitz nach unten.',
      tip: 'Achte darauf, dass der 3-Pin-Schlitz und der seitliche Kabelschacht komplett frei von Druckresten sind.',
      items: [
        { qty: '1×', name: 'Encoder Bottom & Button Holder' },
        { qty: '1×', name: '12×12 mm Kurzhub-Taster' },
        { qty: '1×', name: 'PER561-P115 Hohlwellen-Encoder' },
      ],
    },
    en: {
      phase: 'CORE & ENCODER',
      title: 'Encoder Bottom, Switch & 56-11',
      desc: 'Seat the 12×12 mm tactile switch into Button Holder and drop the Bourns PER561 hollow-shaft encoder into Encoder Bottom with its 3 flat pins pointing down through the -151° slot.',
      tip: 'Make sure the 3-pin slot and side cable channel are clean of any print stringing.',
      items: [
        { qty: '1×', name: 'Encoder Bottom & Button Holder' },
        { qty: '1×', name: '12×12 mm Tactile Switch' },
        { qty: '1×', name: 'PER561-P115 Hollow-Shaft Encoder' },
      ],
    },
  },
  {
    parts: ['mainpcb1', '5395qtpy'],
    dropDir: -1,
    cam: [3.8, -3.5, 4.0],
    schematic: 'main',
    de: {
      phase: 'LÖTEN · PLATINE 1',
      title: 'Main_PCB & QT Py verlöten',
      desc: 'Lege das QT Py ESP32 kopfüber (USB-C nach oben) ein und setze Main_PCB (1,0 mm) plan über beide Standoffs (MH1/MH2). Verlöte J4 (Taster), J3 (Encoder A/G/B), das 6-adrige Buskabel an J5 und kurze Drahtbrücken an J1/J2.',
      tip: 'Vor dem Einschalten mit dem Multimeter prüfen: kein Durchgang zwischen TP1 (5V), TP2 (GND) und TP3 (3V3)!',
      items: [
        { qty: '1×', name: 'Main_PCB (48,6×48,7 mm · 1,0 mm)' },
        { qty: '1×', name: 'Adafruit QT Py ESP32-S3' },
        { qty: '1×', name: '6-Pin Kabel (65–75 mm) + Drahtbrücken', extra: true },
      ],
    },
    en: {
      phase: 'SOLDER · BOARD 1',
      title: 'Solder Main_PCB & QT Py',
      desc: 'Place the QT Py ESP32 upside-down (USB-C facing up) and seat the 1.0 mm Main_PCB over both standoffs (MH1/MH2). Solder J4 (switch), J3 (encoder A/G/B), the 6-wire bus at J5, and short wire bridges at J1/J2.',
      tip: 'Multimeter check before power-on: verify no continuity between TP1 (5V), TP2 (GND), and TP3 (3V3).',
      items: [
        { qty: '1×', name: 'Main_PCB (48.6×48.7 mm · 1.0 mm)' },
        { qty: '1×', name: 'Adafruit QT Py ESP32-S3' },
        { qty: '1×', name: '6-Wire Bus (65–75 mm) + Wire Bridges', extra: true },
      ],
    },
  },
  {
    parts: ['bearing11'],
    dropDir: 1,
    cam: [4.3, 3.6, 4.3],
    de: {
      phase: 'MECHANIK',
      title: 'Axial-Nadellager (AXK3047)',
      desc: 'Lege das Axial-Nadellager AXK3047 (McMaster 5909K17, Ø 30×47 mm) plan auf die obere Lagerfläche. Es trägt den gesamten Drehring spielfrei auf 24 gehärteten Stahlrollen.',
      tip: 'Ein winziger Tropfen Silikon- oder PTFE-Fett macht das Lager absolut flüsterleise.',
      items: [
        { qty: '1×', name: 'AXK3047 Axial-Nadellager (5909K17)' },
      ],
    },
    en: {
      phase: 'MECHANICS',
      title: 'Axial Needle Bearing (AXK3047)',
      desc: 'Drop the AXK3047 axial needle thrust bearing (McMaster 5909K17, Ø 30×47 mm) flat onto the raceway so 24 hardened steel rollers carry the dial with zero play.',
      tip: 'A tiny touch of silicone or PTFE grease makes rotation whisper-quiet.',
      items: [
        { qty: '1×', name: 'AXK3047 Thrust Bearing (5909K17)' },
      ],
    },
  },
  {
    parts: ['centralshaft', 'centralring'],
    dropDir: 1,
    cam: [4.5, 3.3, 4.5],
    de: {
      phase: 'GEHÄUSE',
      title: 'Central Shaft & Central Ring',
      desc: 'Führe den Central Shaft mittig durch das Nadellager und setze den mattschwarzen Central Ring auf. Das 6-adrige Buskabel läuft innen vertikal nach oben.',
      tip: 'Drehe den Außenring jetzt einmal locker – er muss spielfrei laufen und der Encoder sauber rasten.',
      items: [
        { qty: '1×', name: 'Central Shaft (3D-Druck)' },
        { qty: '1×', name: 'Central Ring (3D-Druck)' },
      ],
    },
    en: {
      phase: 'ENCLOSURE',
      title: 'Central Shaft & Central Ring',
      desc: 'Insert Central Shaft through the bearing and lower the matte-black Central Ring over the encoder collar, routing the 6-wire bus vertically up the inside.',
      tip: 'Give the outer barrel a quick spin now—it should feel silky smooth with crisp encoder detents.',
      items: [
        { qty: '1×', name: 'Central Shaft (3D Print)' },
        { qty: '1×', name: 'Central Ring (3D Print)' },
      ],
    },
  },
  {
    parts: ['neopixelring16', 'displayledpcb1'],
    dropDir: 1,
    cam: [4.1, 4.0, 4.1],
    schematic: 'display',
    de: {
      phase: 'LÖTEN · PLATINE 2',
      title: 'NeoPixel-Ring & Display_LED_PCB',
      desc: 'Lege den 16-LED-NeoPixel-Ring ein und führe seine 3 Litzen (25 mm) durch die 3 Kanäle im Central Shaft an Display_LED_PCB (J3 = DIN, J4 = +5V, J5 = GND). Verlöte das 6-adrige Buskabel 1:1 an J1.',
      tip: 'Unbedingt an DIN (nicht DOUT!) des NeoPixel-Rings löten! Auf J1 ist Pin 1 links (eckiges Pad) = 5V.',
      items: [
        { qty: '1×', name: '16-LED NeoPixel Ring (WS2812B)' },
        { qty: '1×', name: 'Display_LED_PCB (25,2×20,2 mm · 1,0 mm)' },
        { qty: '3×', name: 'Silikonlitzen (~25 mm · AWG 26–28)', extra: true },
      ],
    },
    en: {
      phase: 'SOLDER · BOARD 2',
      title: 'NeoPixel Ring & Display_LED_PCB',
      desc: 'Seat the 16-LED NeoPixel ring and route its 3 short leads through the Central Shaft channels to Display_LED_PCB (J3 = DIN, J4 = +5V, J5 = GND). Terminate the 6-wire bus 1:1 at J1.',
      tip: 'Always solder LED_IN to DIN (never DOUT!). On J1, square Pin 1 on the left is +5V.',
      items: [
        { qty: '1×', name: '16-LED NeoPixel Ring (WS2812B)' },
        { qty: '1×', name: 'Display_LED_PCB (25.2×20.2 mm · 1.0 mm)' },
        { qty: '3×', name: 'Silicone Wires (~25 mm · AWG 26–28)', extra: true },
      ],
    },
  },
  {
    parts: ['screenbacking', 'weewooday', 'face'],
    dropDir: 1,
    cam: [3.9, 4.1, 3.9],
    de: {
      phase: 'DISPLAY',
      title: '0,96" OLED, Backing & Face',
      desc: 'Verlöte das Weewooday 0,96" OLED (zwingend GND–VCC–SCL–SDA!) an J2, sodass die beiden Aussparungen über 662k & C2/C8 sitzen. Lege alles plan ins Screen Backing und setze die Face-Blende auf.',
      tip: 'Jetzt per USB-C testen: OLED-Uhr und alle 16 NeoPixels prüfen, bevor Diffusor und Glas aufgelegt werden.',
      items: [
        { qty: '1×', name: 'Screen Backing & Face (3D-Druck)' },
        { qty: '1×', name: 'Weewooday 0,96" I²C OLED (27×27 mm)' },
      ],
    },
    en: {
      phase: 'DISPLAY',
      title: '0.96" OLED, Backing & Face',
      desc: 'Solder the Weewooday 0.96" OLED (strictly GND–VCC–SCL–SDA!) to J2 with the milled PCB cutouts clearing 662k & C2/C8. Seat into Screen Backing and align the Face bezel.',
      tip: 'Test via USB-C now to confirm the OLED clock and all 16 LEDs light up cleanly before sealing the top.',
      items: [
        { qty: '1×', name: 'Screen Backing & Face (3D Print)' },
        { qty: '1×', name: 'Weewooday 0.96" I²C OLED (27×27 mm)' },
      ],
    },
  },
  {
    parts: ['diffuser1', 'lens1'],
    dropDir: 1,
    cam: [4.0, 3.8, 4.2],
    de: {
      phase: 'OPTIK',
      title: 'Silikon-Diffusor & 50-mm-Uhrenglas',
      desc: 'Lege den gegossenen Silikon-TiO₂-Diffusorring gleichmäßig über den NeoPixel-Ring und setze das innen mit 15–20 % KFZ-Tönungsfolie abgedunkelte Ø 50 mm Uhrenglas staubfrei auf.',
      tip: 'Die Tönungsfolie liegt geschützt auf der Innenseite des Glases; bei Bedarf mit einem Hauch B-7000 am Rand fixieren.',
      items: [
        { qty: '1×', name: 'Silikon-Diffusor (2K-Silikon + TiO₂)' },
        { qty: '1×', name: 'Ø 50 mm gewölbtes Uhrenglas + Folie' },
      ],
    },
    en: {
      phase: 'OPTICS',
      title: 'Silicone Diffuser & 50 mm Crystal',
      desc: 'Seat the cast TiO₂ silicone diffuser ring evenly over the NeoPixel ring and drop the Ø 50 mm domed watch crystal (15–20% tint film on the inside) cleanly on top.',
      tip: 'The tint film stays protected on the concave inside surface; optionally tack the rim with a dot of B-7000.',
      items: [
        { qty: '1×', name: 'Cast Silicone Diffuser (TiO₂)' },
        { qty: '1×', name: 'Ø 50 mm Domed Watch Glass + Tint Film' },
      ],
    },
  },
  {
    parts: ['buttoncap', 'springs3', 'bottombutton'],
    dropDir: -1,
    cam: [3.6, -3.5, 3.8],
    de: {
      phase: 'UNTERSEITE · KLICK',
      title: 'Button Cap, 3× Federn & Bottom Button',
      desc: 'Drehe den Knob um: Setze die Button Cap ein, stecke die 3 kleinen Druckfedern in die 3 modellierten Federaufnahmen und lege den Bottom Button (mit seitlicher Führungsnase) sauber darüber.',
      tip: 'Die 3 Federn (Ø 4–5 mm × 5–10 mm) sitzen exakt zwischen Button Cap und Bottom Button für einen satten, gleichmäßigen Klick.',
      items: [
        { qty: '1×', name: 'Button Cap (3D-Druck)' },
        { qty: '3×', name: 'Druckfedern Ø 4–5 mm × 5–10 mm', extra: true },
        { qty: '1×', name: 'Bottom Button (3D-Druck)' },
      ],
    },
    en: {
      phase: 'UNDERSIDE · CLICK',
      title: 'Button Cap, 3× Springs & Bottom Button',
      desc: 'Flip the knob upside-down: seat Button Cap, insert the 3 compression springs into the 3 modeled pockets, and place Bottom Button (with its alignment tab) cleanly on top.',
      tip: 'The 3 springs (Ø 4–5 mm × 5–10 mm) nest between Button Cap and Bottom Button for a crisp, balanced click.',
      items: [
        { qty: '1×', name: 'Button Cap (3D Print)' },
        { qty: '3×', name: 'Compression Springs Ø 4–5 × 5–10 mm', extra: true },
        { qty: '1×', name: 'Bottom Button (3D Print)' },
      ],
    },
  },
  {
    parts: ['bottom', 'screws_m2'],
    dropDir: -1,
    isScrewStep: true,
    cam: [3.4, -3.8, 3.6],
    de: {
      phase: 'VERSCHRAUBUNG',
      title: 'Bottom & 2× M2-Schrauben',
      desc: 'Setze den unteren Gehäusering (Bottom) mit der USB-C-Aussparung am QT Py an und schraube die beiden M2-Zylinderschrauben von unten in die Gehäusesäulen (MH1 & MH2) ein.',
      tip: 'Handfest anziehen, sodass der Bottom Button frei federt und der 12-mm-Taster sauber klickt.',
      items: [
        { qty: '1×', name: 'Bottom Gehäusering (3D-Druck)' },
        { qty: '2×', name: 'M2×10 mm Zylinderschrauben (MH1/MH2)', extra: true },
      ],
    },
    en: {
      phase: 'FASTENING',
      title: 'Bottom & 2× M2 Screws',
      desc: 'Align the Bottom housing ring with the QT Py USB-C slot and drive both M2 socket-head screws from underneath into the two chassis standoffs (MH1 & MH2).',
      tip: 'Tighten snug by hand—verify that Bottom Button travels freely and clicks the 12 mm switch crisply.',
      items: [
        { qty: '1×', name: 'Bottom Housing Ring (3D Print)' },
        { qty: '2×', name: 'M2×10 mm Socket Screws (MH1/MH2)', extra: true },
      ],
    },
  },
  {
    parts: ['antislip1'],
    dropDir: -1,
    cam: [3.8, 3.4, 4.2],
    de: {
      phase: 'FERTIGSTELLUNG',
      title: 'Anti-Slip-Matte & Fertig!',
      desc: 'Klebe zum Schluss die rutschfeste Silikonmatte (~41×42 mm) mittig auf die Unterseite des Bottom Button. Klick & Drehung testen – dein Essential Knob ist einsatzbereit!',
      tip: 'Verbinde den Knob per USB-C oder Bluetooth LE mit Essential Options+, um die Firmware zu flashen und alle 158 Profile zu nutzen.',
      items: [
        { qty: '1×', name: 'Anti-Slip Silikonmatte (~41×42×1 mm)', extra: true },
      ],
    },
    en: {
      phase: 'COMPLETE',
      title: 'Anti-Slip Pad & Complete!',
      desc: 'Adhere the anti-slip silicone pad (~41×42 mm) centered onto the underside of Bottom Button. Test click and spin—your Essential Knob is ready!',
      tip: 'Connect via USB-C or Bluetooth LE to Essential Options+ to flash firmware and unlock all 158 profiles.',
      items: [
        { qty: '1×', name: 'Anti-Slip Silicone Pad (~41×42×1 mm)', extra: true },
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
camera.position.set(4.5, 3.2, 4.5);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 2.6;
controls.maxDistance = 10.0;
controls.target.set(0, -0.1, 0);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.86;

scene.add(new THREE.AmbientLight(0xffffff, 0.48));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(5, 9, 6);
scene.add(keyLight);

const bottomLight = new THREE.DirectionalLight(0xffffff, 1.35);
bottomLight.position.set(-4, -8, 5);
scene.add(bottomLight);

const rimLight = new THREE.DirectionalLight(0xdffcf7, 1.1);
rimLight.position.set(-6, 4, -5);
scene.add(rimLight);

// LEGO-style teal insertion guide arrow (points down for top steps, UP for underside steps!)
const arrowGroup = new THREE.Group();
const arrowMat = new THREE.MeshBasicMaterial({
  color: 0x00b8a3,
  transparent: true,
  opacity: 0.0,
});
const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.52, 16), arrowMat);
arrowShaft.position.y = 0.34;
const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 20), arrowMat);
arrowHead.rotation.x = Math.PI;
arrowHead.position.y = 0.0;
arrowGroup.add(arrowShaft, arrowHead);
scene.add(arrowGroup);

/* ==========================================================================
   4. MATERIALS & PROCEDURAL HARDWARE (M2 SCREWS + 3× HELICAL SPRINGS)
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
  color: 0xd8dde4,
  roughness: 0.20,
  metalness: 0.94,
});

const matScrewDark = new THREE.MeshStandardMaterial({
  color: 0x2c3038,
  roughness: 0.32,
  metalness: 0.88,
});

/**
 * Builds a realistic M2×10 mm steel socket-head cap screw (in CAD meters!)
 * Head points downward (-Y) and threaded shaft extends upward (+Y) into MH1/MH2.
 */
function createM2ScrewMesh() {
  const g = new THREE.Group();

  // Socket cap head (Ø 3.8 mm, height 2.0 mm)
  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0019, 0.0019, 0.0020, 24),
    matSteel
  );
  head.position.y = 0.0010;
  g.add(head);

  // Dark recessed hex Allen socket on bottom of head
  const hex = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0010, 0.0010, 0.0005, 6),
    matScrewDark
  );
  hex.position.y = 0.0001;
  g.add(hex);

  // Threaded M2 shaft (Ø 2.0 mm, length 10.0 mm)
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0010, 0.0010, 0.010, 18),
    matSteel
  );
  shaft.position.y = 0.0070;
  g.add(shaft);

  // Subtle thread rings along the shaft so spinning is visually obvious!
  const threadRingGeo = new THREE.TorusGeometry(0.00105, 0.00014, 8, 20);
  threadRingGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 8; i++) {
    const ring = new THREE.Mesh(threadRingGeo, matScrewDark);
    ring.position.y = 0.0032 + i * 0.00105;
    g.add(ring);
  }

  return g;
}

/**
 * Builds a realistic helical steel compression spring (Ø 4.6 mm × 5.5 mm, in CAD meters).
 */
function createHelicalSpringMesh() {
  const pts = [];
  const turns = 5.5;
  const radius = 0.0022;
  const height = 0.0052;
  const samples = 72;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const angle = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(angle) * radius, t * height, Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 64, 0.00032, 8, false);
  return new THREE.Mesh(geo, matSteel);
}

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
   5. LOAD DRACO-COMPRESSED essential_knob.glb & MOUNT SCREWS + SPRINGS
   ========================================================================== */
const knobRoot = new THREE.Group();
scene.add(knobRoot);

const cadScaleGroup = new THREE.Group();
const CAD_SCALE = 52.0;
cadScaleGroup.scale.setScalar(CAD_SCALE);
knobRoot.add(cadScaleGroup);

// Maps stepIndex (0..9) -> Array of { obj, basePos, dropVec, spinTurns }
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

    // 1. Bind all real CAD subassemblies to their exact build step
    function collectSteps(node) {
      const n = normName(node.name);
      const stepIdx = findStepIndexForNode(n);
      if (stepIdx !== -1 && node.parent) {
        const dir = STEPS[stepIdx].dropDir || 1;
        const p0 = new THREE.Vector3(0, 0, 0).applyMatrix4(cadScaleGroup.matrixWorld);
        const p1 = new THREE.Vector3(0, 0.042 * dir, 0).applyMatrix4(cadScaleGroup.matrixWorld);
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

    // 2. Add 3× animated 3D helical compression springs (Step 8: index 7) between Button Cap & Bottom Button
    const springGroup = new THREE.Group();
    const springRadius = 0.0155; // 15.5 mm pocket circle
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const spring = createHelicalSpringMesh();
      spring.position.set(
        Math.cos(a) * springRadius,
        0.0032 - center.y,
        Math.sin(a) * springRadius
      );
      springGroup.add(spring);
    }
    cadScaleGroup.add(springGroup);
    stepPartGroups[7].push({
      obj: springGroup,
      basePos: springGroup.position.clone(),
      dropVec: new THREE.Vector3(0, -0.036, 0),
      spinTurns: 0,
    });

    // 3. Add 2× animated 3D M2×10 mm socket-head screws at exact MH1/MH2 CAD coordinates (Step 9: index 8)
    const screwCoords = [
      [-0.01124, 0.00647], // MH1
      [0.01093, 0.00647],  // MH2
    ];
    for (const [sx, sz] of screwCoords) {
      const screw = createM2ScrewMesh();
      screw.position.set(sx - center.x, 0.0038 - center.y, sz - center.z);
      cadScaleGroup.add(screw);
      stepPartGroups[8].push({
        obj: screw,
        basePos: screw.position.clone(),
        dropVec: new THREE.Vector3(0, -0.028, 0), // Drives upward from below into MH1 & MH2!
        spinTurns: 3.5, // Spins 3.5 full clockwise turns as it screws in!
      });
    }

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
   6. STEP ENGINE, DROP/SCREW ANIMATION & BILINGUAL UI
   ========================================================================== */
let currentStep = 0;
let currentLang = 'de';
let dropAnimT = 1.0;
let camLerpT = 1.0;
const camStartPos = new THREE.Vector3();
const camTargetPos = new THREE.Vector3(4.5, 3.2, 4.5);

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

  // Render interactive Soldering Schematic Card on PCB soldering steps (Steps 2 & 5)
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
});
document.getElementById('btn-reset-cam').addEventListener('click', () => {
  const [cx, cy, cz] = STEPS[currentStep].cam;
  camStartPos.copy(camera.position);
  camTargetPos.set(cx, cy, cz);
  controls.target.set(0, -0.1, 0);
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
   7. RENDER LOOP (DROP-IN & M2 SCREW ROTATION ANIMATION)
   ========================================================================== */
const clock = new THREE.Clock();

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (modelReady && dropAnimT < 1.0) {
    const speed = STEPS[currentStep].isScrewStep ? 0.65 : 1.05;
    dropAnimT = Math.min(1.0, dropAnimT + dt * speed);
    const eased = easeOutCubic(dropAnimT);
    const remaining = 1 - eased;

    for (const part of stepPartGroups[currentStep]) {
      part.obj.position.copy(part.basePos).addScaledVector(part.dropVec, remaining);
      if (part.spinTurns) {
        // Real clockwise screwing motion as the M2 screws drive upward into MH1 & MH2!
        part.obj.rotation.y = eased * part.spinTurns * Math.PI * 2;
      }
    }

    // Orient LEGO insertion arrow downward (top steps) or upward (underside steps!)
    const dir = STEPS[currentStep].dropDir || 1;
    arrowGroup.rotation.x = dir === 1 ? 0 : Math.PI;
    arrowGroup.position.set(0, dir * (1.55 + remaining * 0.85), 0);
    arrowMat.opacity = Math.sin(dropAnimT * Math.PI) * 0.85;
  } else {
    arrowMat.opacity = 0.0;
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
