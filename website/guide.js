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
  const title = lang === 'de' ? 'LÖTSCHEMA · MAIN_PCB + QT PY (KOPFÜBER!)' : 'SOLDERING · MAIN_PCB + QT PY (UPSIDE-DOWN!)';
  const legend = lang === 'de' ? '■ Pin 1 · kurze Drahtbrücken' : '■ Pin 1 · short wire bridges';
  return `
    <div class="solder-card-head">
      <span>${title}</span>
      <span class="solder-legend">${legend}</span>
    </div>
    <svg class="solder-svg" viewBox="0 0 340 164" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="332" height="156" rx="10" fill="#181a1f" stroke="#2c303a" stroke-width="1.2"/>
      <rect x="130" y="16" width="80" height="72" rx="6" fill="#231c38" stroke="#814efa" stroke-width="1.2"/>
      <rect x="155" y="10" width="30" height="10" rx="2" fill="#9ca3af"/>
      <text x="170" y="45" fill="#f3f3f1" font-size="9.5" font-weight="700" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif">QT Py ESP32</text>
      <text x="170" y="58" fill="#00ead0" font-size="7.2" font-weight="600" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif">KOPFÜBER · USB-C ↑</text>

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
   2. 11 STEPS:
      - Steps 1–2: ISOLATED PCB SOLDERING SUB-ASSEMBLIES (ONLY PCB + PARTS!)
      - Steps 3–10: STRICT TOP-TO-BOTTOM MECHANICAL ASSEMBLY
        (5x Inner Screws FIRST -> Button Cap -> 3x Button Cap Screws -> Bottom + 4x Outer Screws)
      - Step 11: DIFFUSER & SMOKED WATCH GLASS AT THE VERY END!
   ========================================================================== */
const STEPS = [
  {
    // STEP 1 (ISOLATED): Display_LED_PCB + 6-Pin Bus Wires ONLY (NO OLED YET!) — soldered cleanly from TOP!
    isolated: true,
    visibleParts: ['displayledpcb1', 'bus_wires_hanging'],
    parts: ['displayledpcb1', 'bus_wires_hanging'],
    dropDir: -1,
    cam: [2.2, 2.3, 2.5],
    camTarget: [0, 0.72, 0.15],
    schematic: 'display',
    solderMode: 'display_j1_top',
    solderFromTop: true,
    de: {
      phase: 'VORBAU · PLATINE 2A',
      title: '6-Pin Buskabel an Display_LED_PCB (ohne Display)',
      desc: 'Starte OHNE OLED-Display: Führe die 6 sehr dünnen Bus-Litzen von unten durch J1 (eckiges Pad links = 5V) und verlöte sie sauber auf der Oberseite der Display_LED_PCB. So kommst du frei an alle 6 Pads.',
      tip: 'Die 6 farbigen Litzen hängen nach unten frei – das andere Ende wird erst in Schritt 9 im Gehäuse an Main_PCB J5 gelötet.',
      items: [
        { qty: '1×', name: 'Display_LED_PCB (25,2×20,2 mm · 1,0 mm)' },
        { qty: '1×', name: '6-adriges dünnes Buskabel (65–75 mm)', extra: true },
      ],
    },
    en: {
      phase: 'SUB-ASSEMBLY · BOARD 2A',
      title: 'Solder 6-Wire Bus to Display_LED_PCB (No OLED)',
      desc: 'Start WITHOUT the OLED display: feed the 6 ultra-thin bus wires from below through J1 (square left pad = 5V) and solder them cleanly on the top side of Display_LED_PCB with full access.',
      tip: 'Leave the 6 color-coded wires hanging free—the other end gets soldered inside the housing to Main_PCB J5 in Step 9.',
      items: [
        { qty: '1×', name: 'Display_LED_PCB (25.2×20.2 mm · 1.0 mm)' },
        { qty: '1×', name: '6-Conductor Thin Bus Cable (65–75 mm)', extra: true },
      ],
    },
  },
  {
    // STEP 2 (ISOLATED): OLED with 4-Pin Header + NeoPixel Ring & 3 LED Wires — soldered on UNDERSIDE!
    isolated: true,
    visibleParts: ['displayledpcb1', 'weewooday', 'oled_header_pins', 'neopixelring16', 'neopixel_wires', 'bus_wires_hanging'],
    parts: ['weewooday', 'oled_header_pins', 'neopixelring16', 'neopixel_wires'],
    dropDir: 1,
    cam: [2.4, -2.5, 2.7],
    camTarget: [0, 0.68, -0.05],
    schematic: 'display',
    solderMode: 'display_bottom',
    solderFromTop: false,
    de: {
      phase: 'VORBAU · PLATINE 2B (UNTERSEITE)',
      title: 'OLED (Header-Pins) & NeoPixel von UNTEN löten',
      desc: 'Stecke jetzt das 0,96" OLED mit seiner 4-Pin-Stiftleiste (GND–3V3–SCL–SDA) von oben durch J2 und drehe die Platine um: Verlöte die 4 OLED-Header-Pins und die 3 NeoPixel-Litzen (J3 DIN, J4 +5V, J5 GND) sauber auf der UNTERSEITE der Display_LED_PCB!',
      tip: 'Überstehende Stiftleisten-Enden nach dem Löten bündig abknipsen. Unbedingt an DIN (nicht DOUT!) des NeoPixel-Rings löten!',
      items: [
        { qty: '1×', name: 'Weewooday 0,96" OLED + 1×4 Stiftleiste' },
        { qty: '1×', name: '16-LED NeoPixel Ring (WS2812B)' },
        { qty: '3×', name: 'NeoPixel-Litzen (25 mm · J3/J4/J5)', extra: true },
      ],
    },
    en: {
      phase: 'SUB-ASSEMBLY · BOARD 2B (UNDERSIDE)',
      title: 'Solder OLED Header Pins & NeoPixel from BOTTOM',
      desc: 'Insert the 0.96" OLED with its 4-pin header (GND–3V3–SCL–SDA) from above through J2 and flip the board over: solder all 4 OLED header pins and the 3 NeoPixel wires (J3 DIN, J4 +5V, J5 GND) cleanly on the UNDERSIDE of Display_LED_PCB!',
      tip: 'Trim excess header pin tips flush after soldering. Always solder LED_IN to DIN (never DOUT!).',
      items: [
        { qty: '1×', name: 'Weewooday 0.96" OLED + 1×4 Header Pins' },
        { qty: '1×', name: '16-LED NeoPixel Ring (WS2812B)' },
        { qty: '3×', name: 'NeoPixel Leads (25 mm · J3/J4/J5)', extra: true },
      ],
    },
  },
  {
    // ISOLATED SUB-ASSEMBLY 2: TOP VIEW of Main_PCB + QT Py + 9 Top-Side Copper Bridges + 12mm Switch!
    isolated: true,
    visibleParts: ['mainpcb1', '5395qtpy', '12mmswitch', 'qtpy_bridges'],
    parts: ['mainpcb1', '5395qtpy', '12mmswitch', 'qtpy_bridges'],
    dropDir: 1,
    cam: [1.8, 2.5, 2.2],
    camTarget: [0, -0.52, -0.65],
    schematic: 'main',
    solderMode: 'main_top',
    solderFromTop: true,
    de: {
      phase: 'VORBAU · PLATINE 1 (OBENSEITE)',
      title: 'Main_PCB & QT Py von OBEN verlöten',
      desc: 'WICHTIG: QT Py & Main_PCB werden auf der OBENSEITE verlötet! Verbinde alle 3 linken Pads (J2: 5V, G, 3V) und alle 6 rechten Pads (J1: A0–CL) von oben über kurze Drahtbrücken direkt mit dem QT Py. Biege die beiden vorderen Füße des 12-mm-Tasters flach auf die Pads J4 (G & SW) und verlöte sie. (J5 & J3 folgen erst im Gehäuse in Schritt 8!)',
      tip: 'Der 3D-Lötkolben lötet exakt von oben auf die 9 QT-Py-Brücken (J1/J2) und die umgebogenen Taster-Füße an J4. Danach TP1/TP2/TP3 prüfen!',
      items: [
        { qty: '1×', name: 'Main_PCB (48,6×48,7 mm · 1,0 mm)' },
        { qty: '1×', name: 'Adafruit QT Py ESP32-S3 (Pads oben!)' },
        { qty: '9×', name: 'Kurze Drahtbrücken Ø 0,6 mm (J1 & J2)', extra: true },
        { qty: '1×', name: '12×12 mm Kurzhub-Taster (J4)' },
      ],
    },
    en: {
      phase: 'SUB-ASSEMBLY · BOARD 1 (TOP SIDE)',
      title: 'Solder Main_PCB & QT Py from TOP',
      desc: 'CRITICAL: Solder QT Py & Main_PCB on the TOP side! Bridge all 3 left pads (J2: 5V, G, 3V) and all 6 right pads (J1: A0–CL) directly to the QT Py pins from above. Bend the two front legs of the 12 mm switch flat onto pads J4 (G & SW) and solder them. (J5 bus & J3 encoder are soldered inside the housing in Step 8!)',
      tip: 'The 3D soldering iron works from above on the 9 QT Py bridges (J1/J2) and the bent switch legs at J4. Check TP1/TP2/TP3 for shorts!',
      items: [
        { qty: '1×', name: 'Main_PCB (48.6×48.7 mm · 1.0 mm)' },
        { qty: '1×', name: 'Adafruit QT Py ESP32-S3 (top pads!)' },
        { qty: '9×', name: 'Short Wire Bridges Ø 0.6 mm (J1 & J2)', extra: true },
        { qty: '1×', name: '12×12 mm Tactile Switch (J4)' },
      ],
    },
  },
  {
    // MECHANICAL ASSEMBLY START (STRICT TOP-TO-BOTTOM, NO DIFFUSER/LENS YET!)
    parts: ['face', 'weewooday', 'oled_header_pins', 'screenbacking', 'displayledpcb1', 'neopixelring16', 'neopixel_wires'],
    dropDir: -1,
    cam: [4.0, 2.5, 4.2],
    camTarget: [0, 0.55, 0],
    de: {
      phase: 'MONTAGE · OBEN',
      title: 'Display-Paket in Face & Screen Backing',
      desc: 'Jetzt startet die Endmontage strikt von oben nach unten (Diffusor und Uhrenglas kommen ganz zum Schluss!): Lege dein fertig verlötetes OLED + Display_LED_PCB + NeoPixel-Paket sauber in Face und Screen Backing ein.',
      tip: 'Achte darauf, dass die 4-Pin-Leiste des OLED plan liegt und das 6-adrige Buskabel frei nach unten hängt.',
      items: [
        { qty: '1×', name: 'Face Bezel & Screen Backing (3D-Druck)' },
        { qty: '1×', name: 'Vormontierte Display_LED_PCB + OLED + Ring' },
      ],
    },
    en: {
      phase: 'BUILD · TOP',
      title: 'Seat Display Core into Face & Backing',
      desc: 'Now mechanical assembly starts strictly top-to-bottom (Diffuser and watch glass go on at the very end!): seat your soldered OLED + Display_LED_PCB + NeoPixel unit into Face and Screen Backing.',
      tip: 'Ensure the OLED sits flush and the 6-wire bus hangs freely downward.',
      items: [
        { qty: '1×', name: 'Face Bezel & Screen Backing (3D Print)' },
        { qty: '1×', name: 'Pre-soldered Display_LED_PCB + OLED + Ring' },
      ],
    },
  },
  {
    parts: ['centralshaft'],
    dropDir: -1,
    cam: [4.2, -1.6, 4.4],
    camTarget: [0, 0.2, 0],
    de: {
      phase: 'MONTAGE · ACHSE',
      title: 'Central Shaft einsetzen',
      desc: 'Führe den Central Shaft direkt von unten unter das Screen Backing. Die 3 NeoPixel-Litzen liegen sauber in den 3 seitlichen Kanälen, das 6-adrige Buskabel läuft durch die hohle Mitte.',
      tip: 'Der Central Shaft bildet die feststehende Innenachse für das Axial-Nadellager.',
      items: [
        { qty: '1×', name: 'Central Shaft (3D-Druck)' },
      ],
    },
    en: {
      phase: 'BUILD · SHAFT',
      title: 'Mount Central Shaft',
      desc: 'Seat Central Shaft directly beneath Screen Backing, tucking the 3 NeoPixel leads into the 3 outer channels and feeding the 6-wire bus down through the hollow core.',
      tip: 'Central Shaft serves as the stationary inner axle for the needle bearing.',
      items: [
        { qty: '1×', name: 'Central Shaft (3D Print)' },
      ],
    },
  },
  {
    parts: ['bearing11'],
    dropDir: -1,
    cam: [4.2, -1.5, 4.4],
    camTarget: [0, 0.15, 0],
    de: {
      phase: 'MONTAGE · LAGER',
      title: 'Axial-Nadellager (AXK3047) aufschieben',
      desc: 'Schiebe das Axial-Nadellager AXK3047 (McMaster 5909K17, Ø 30×47 mm) über den Central Shaft plan auf seine Schulter – exakt zwischen Shaft und Außenring!',
      tip: 'Ein Hauch Silikon- oder PTFE-Fett macht die 24 Stahlrollen dauerhaft geräuschlos.',
      items: [
        { qty: '1×', name: 'AXK3047 Axial-Nadellager (5909K17)' },
      ],
    },
    en: {
      phase: 'BUILD · BEARING',
      title: 'Slide AXK3047 Bearing onto Shaft',
      desc: 'Slide the AXK3047 axial needle thrust bearing (McMaster 5909K17, Ø 30×47 mm) onto Central Shaft flat against its shoulder—right between the shaft and outer ring!',
      tip: 'A light touch of silicone or PTFE grease keeps all 24 steel rollers whisper-quiet.',
      items: [
        { qty: '1×', name: 'AXK3047 Thrust Bearing (5909K17)' },
      ],
    },
  },
  {
    parts: ['centralring'],
    dropDir: -1,
    cam: [4.6, -1.3, 4.6],
    camTarget: [0, 0.05, 0],
    de: {
      phase: 'MONTAGE · AUSSENRING',
      title: 'Central Ring über das Lager setzen',
      desc: 'Setze den mattschwarzen Central Ring sauber über das AXK3047-Nadellager und das obere Display-Paket. Er dreht sich jetzt spielfrei auf dem Nadelkranz.',
      tip: 'Kurz von Hand drehen – der Ring muss weich und ohne jedes Kratzen laufen.',
      items: [
        { qty: '1×', name: 'Central Ring (3D-Druck)' },
      ],
    },
    en: {
      phase: 'BUILD · DIAL',
      title: 'Seat Central Ring over Bearing',
      desc: 'Bring the matte-black Central Ring over the AXK3047 thrust bearing and upper display core so it rides smoothly on the needle rollers.',
      tip: 'Give it a quick spin by hand to verify silky-smooth, rub-free motion.',
      items: [
        { qty: '1×', name: 'Central Ring (3D Print)' },
      ],
    },
  },
  {
    // FIRST: THE 5 INNER M2 SCREWS IN ENCODER BOTTOM (r ≈ 12.8 mm)!
    parts: ['per561', 'encoderbottom', 'screws_5_inner'],
    dropDir: -1,
    isScrewStep: true,
    cam: [3.6, -3.5, 3.8],
    camTarget: [0, -0.25, 0],
    de: {
      phase: 'MONTAGE · 5× M2 INNEN',
      title: 'Encoder, Encoder Bottom & 5× M2-Schrauben',
      desc: 'Setze den PER561 Hohlwellen-Encoder und das Encoder Bottom an (3 Flachpins durch den -151°-Schlitz). Schraube jetzt ZUERST die 5 inneren M2-Schrauben rund um die Mitte ein (die 3 äußeren Button-Cap-Löcher bleiben noch frei!).',
      tip: 'Erst wenn diese 5 inneren Schrauben sitzen, ist der stehende Kern (Central Shaft ↔ Encoder Bottom) fest verbunden.',
      items: [
        { qty: '1×', name: 'PER561-P115 Encoder & Encoder Bottom' },
        { qty: '5×', name: 'M2-Schrauben (innerer 5er-Kreis)', extra: true },
      ],
    },
    en: {
      phase: 'BUILD · 5× INNER M2',
      title: 'Encoder, Encoder Bottom & 5× M2 Screws',
      desc: 'Seat the PER561 hollow-shaft encoder and Encoder Bottom (3 flat pins through the -151° slot). Drive the 5 inner M2 screws around the center ring FIRST (leave the 3 Button Cap screw pockets open for now!).',
      tip: 'These 5 inner screws lock the stationary core (Central Shaft ↔ Encoder Bottom) before electronics go in.',
      items: [
        { qty: '1×', name: 'PER561-P115 Encoder & Encoder Bottom' },
        { qty: '5×', name: 'M2 Screws (Inner 5-Hole Ring)', extra: true },
      ],
    },
  },
  {
    // STEP 8: IN-HOUSING SOLDERING OF THE OTHER END OF THE 6-PIN BUS (J5) + ENCODER PINS (J3)!
    parts: ['buttonholder', '12mmswitch', 'mainpcb1', '5395qtpy', 'qtpy_bridges', 'bus_wires_routed'],
    dropDir: -1,
    cam: [3.2, -3.5, 3.6],
    camTarget: [0, -0.45, 0.2],
    solderMode: 'main_in_case',
    solderFromTop: false,
    de: {
      phase: 'MONTAGE · IM GEHÄUSE LÖTEN',
      title: 'Main_PCB einsetzen & Buskabel (J5) + Encoder (J3) löten',
      desc: 'Lege Button Holder und deine vormontierte Main_PCB ein. Jetzt werden IM GEHÄUSE die beiden offenen Enden verlötet: das von oben durchgeführte 6-adrige Buskabel an J5 (5V–LD) und die 3 Encoder-Flachpins durch den -151°-Schlitz an J3 (A/G/B)!',
      tip: 'Der 3D-Lötkolben zeigt dir die finalen Lötstellen direkt im Gehäuse (J5 6-Pin Bus & J3 Encoder). Danach 1:1-Durchgangstest TP1–TP6!',
      items: [
        { qty: '1×', name: 'Button Holder (3D-Druck)' },
        { qty: '1×', name: 'Vormontierte Main_PCB + QT Py + Taster' },
        { qty: '1×', name: '6-Pin Buskabel (anderes Ende an J5)', extra: true },
      ],
    },
    en: {
      phase: 'BUILD · SOLDER IN HOUSING',
      title: 'Install Main_PCB & Solder Bus (J5) + Encoder (J3)',
      desc: 'Seat Button Holder and your pre-soldered Main_PCB. Now solder the two in-housing connections: the free end of the 6-wire bus coming down from the display into J5 (5V–LD), and the 3 encoder flat pins through the -151° slot into J3 (A/G/B)!',
      tip: 'The 3D soldering iron highlights the final in-housing joints (J5 6-wire bus & J3 encoder). Run the TP1–TP6 continuity test next!',
      items: [
        { qty: '1×', name: 'Button Holder (3D Print)' },
        { qty: '1×', name: 'Pre-soldered Main_PCB + QT Py + Switch' },
        { qty: '1×', name: '6-Wire Bus (free end into J5)', extra: true },
      ],
    },
  },
  {
    // STEP 9: BUTTON CAP + 3× M2 SCREWS (COMPLETELY UNOBSTRUCTED — NO BOTTOM BUTTON YET!)
    parts: ['buttoncap', 'screws_3_cap'],
    dropDir: -1,
    isScrewStep: true,
    cam: [3.3, -3.9, 3.5],
    camTarget: [0, -0.52, 0],
    de: {
      phase: 'MONTAGE · BUTTON CAP & 3× M2',
      title: 'Button Cap aufsetzen & mit 3× M2 verschrauben',
      desc: 'Setze die Button Cap auf den Taster-Bereich und schraube jetzt sichtbar die 3 M2-Zylinderschrauben in die drei 120°-Ringe ein, damit die Button Cap fest und sauber sitzt.',
      tip: 'Die 3 Schrauben fixieren die Button Cap – danach kommen im nächsten Schritt die 3 Druckfedern und der Bottom Button darauf.',
      items: [
        { qty: '1×', name: 'Button Cap (3D-Druck)' },
        { qty: '3×', name: 'M2-Schrauben (Button-Cap-Kreis 120°)', extra: true },
      ],
    },
    en: {
      phase: 'BUILD · BUTTON CAP & 3× M2',
      title: 'Mount & Screw Button Cap (3× M2)',
      desc: 'Seat Button Cap over the switch bay and visibly drive the 3 M2 socket-head screws into the three 120° circular rings to lock Button Cap cleanly in place.',
      tip: 'These 3 screws secure Button Cap before the 3 return springs and Bottom Button go on in the next step.',
      items: [
        { qty: '1×', name: 'Button Cap (3D Print)' },
        { qty: '3×', name: 'M2 Screws (120° Button Cap Ring)', extra: true },
      ],
    },
  },
  {
    // STEP 10: 3× HELICAL COMPRESSION SPRINGS & BOTTOM BUTTON
    parts: ['springs3', 'bottombutton'],
    dropDir: -1,
    cam: [3.4, -3.8, 3.6],
    camTarget: [0, -0.55, 0],
    de: {
      phase: 'MONTAGE · KLICK-MECHANIK',
      title: '3× Druckfedern & Bottom Button',
      desc: 'Stecke jetzt die 3 Druckfedern exakt in die 3 Federaufnahmen der verschraubten Button Cap und lege den Bottom Button (mit seitlicher Führungsnase) sauber darüber.',
      tip: 'Die 3 Federn (Ø 4–5 mm × 5–10 mm) sorgen für einen satten, gleichmäßigen Druckpunkt über die gesamte Unterseite.',
      items: [
        { qty: '3×', name: 'Druckfedern Ø 4–5 × 5–10 mm', extra: true },
        { qty: '1×', name: 'Bottom Button (3D-Druck)' },
      ],
    },
    en: {
      phase: 'BUILD · CLICK MECHANISM',
      title: '3× Compression Springs & Bottom Button',
      desc: 'Insert the 3 compression springs into the 3 pockets of the secured Button Cap and seat Bottom Button cleanly over them.',
      tip: 'The 3 springs (Ø 4–5 mm × 5–10 mm) deliver a crisp, balanced tactile click across the entire base.',
      items: [
        { qty: '3×', name: 'Compression Springs Ø 4–5 × 5–10 mm', extra: true },
        { qty: '1×', name: 'Bottom Button (3D Print)' },
      ],
    },
  },
  {
    // BOTTOM + 4 EXACT OUTER M2 SCREWS + ANTI-SLIP
    parts: ['bottom', 'screws_4_outer', 'antislip1'],
    dropDir: -1,
    isScrewStep: true,
    cam: [3.5, -3.9, 3.8],
    camTarget: [0, -0.55, 0],
    de: {
      phase: 'MONTAGE · 4× M2 AUSSEN',
      title: 'Bottom, 4× M2-Schrauben & Anti-Slip',
      desc: 'Schließe das Gehäuse von unten mit dem Bottom-Ring (USB-C-Aussparung ausrichten), schraube alle 4 äußeren M2-Zylinderschrauben in die 4 versenkten Randbohrungen ein und klebe die Anti-Slip-Matte unter den Bottom Button.',
      tip: 'Klick & Drehung jetzt einmal testen – alles muss frei laufen und satt klicken!',
      items: [
        { qty: '1×', name: 'Bottom Gehäusering (3D-Druck)' },
        { qty: '4×', name: 'M2×10 mm Zylinderschrauben (Außenrand)', extra: true },
        { qty: '1×', name: 'Anti-Slip Silikonmatte (~41×42 mm)', extra: true },
      ],
    },
    en: {
      phase: 'BUILD · 4× OUTER M2',
      title: 'Bottom, 4× M2 Screws & Anti-Slip',
      desc: 'Close the enclosure with the Bottom ring (aligning the USB-C slot), drive all 4 outer M2 socket-head screws into the 4 countersunk rim holes, and adhere the Anti-Slip silicone pad onto Bottom Button.',
      tip: 'Test click and spin now—everything should rotate freely and click crisply!',
      items: [
        { qty: '1×', name: 'Bottom Housing Ring (3D Print)' },
        { qty: '4×', name: 'M2×10 mm Socket Screws (Outer Rim)', extra: true },
        { qty: '1×', name: 'Anti-Slip Silicone Pad (~41×42 mm)', extra: true },
      ],
    },
  },
  {
    // FINAL STEP: DIFFUSER & SMOKED WATCH GLASS AT THE VERY END!
    parts: ['diffuser1', 'lens1'],
    dropDir: 1,
    cam: [3.8, 3.6, 4.2],
    camTarget: [0, 0.05, 0],
    de: {
      phase: 'FINALE · OPTIK',
      title: 'Silikon-Diffusor & getöntes Uhrenglas',
      desc: 'Ganz zum Schluss drehst du den Essential Knob wieder um: Lege den gegossenen Silikon-TiO₂-Diffusorring gleichmäßig über die 16 LEDs und setze das innen getönte Ø 50 mm Uhrenglas staubfrei auf. Fertig!',
      tip: 'Die 15–20 % KFZ-Tönungsfolie liegt geschützt auf der Glas-Innenseite. Jetzt per USB-C oder BLE mit Essential Options+ verbinden!',
      items: [
        { qty: '1×', name: 'Silikon-Diffusor (2K-Silikon + TiO₂)' },
        { qty: '1×', name: 'Ø 50 mm gewölbtes Uhrenglas + Tönungsfolie' },
      ],
    },
    en: {
      phase: 'COMPLETE · OPTICS',
      title: 'Silicone Diffuser & Smoked Watch Crystal',
      desc: 'At the very end, flip the Essential Knob upright: drop the cast TiO₂ silicone diffuser ring evenly over the 16 LEDs and crown the build with the tinted Ø 50 mm domed watch crystal. Complete!',
      tip: 'Keep the 15–20% tint film on the concave underside. Connect via USB-C or BLE to Essential Options+!',
      items: [
        { qty: '1×', name: 'Cast Silicone Diffuser (TiO₂)' },
        { qty: '1×', name: 'Ø 50 mm Domed Watch Glass + Tint Film' },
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
camera.position.set(2.4, -2.6, 2.7);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 1.8;
controls.maxDistance = 10.0;
controls.target.set(0, 0.72, 0);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.86;

scene.add(new THREE.AmbientLight(0xffffff, 0.52));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(5, 9, 6);
scene.add(keyLight);

const bottomLight = new THREE.DirectionalLight(0xffffff, 1.55);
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
const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.46, 16), arrowMat);
arrowShaft.position.y = 0.31;
const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.22, 20), arrowMat);
arrowHead.rotation.x = Math.PI;
arrowHead.position.y = 0.0;
arrowGroup.add(arrowShaft, arrowHead);
scene.add(arrowGroup);

/* ==========================================================================
   4. MATERIALS & PROCEDURAL HARDWARE (M2 SCREWS, SPRINGS, BRIDGES, SOLDERING IRON)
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

const matCopperWire = new THREE.MeshStandardMaterial({
  color: 0xe8a45a,
  roughness: 0.24,
  metalness: 0.92,
});

function createM2ScrewMesh(shaftLen = 0.008) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(0.00180, 0.00180, 0.0017, 24),
    matSteel
  );
  head.position.y = 0.00085;
  g.add(head);

  const hex = new THREE.Mesh(
    new THREE.CylinderGeometry(0.00092, 0.00092, 0.0004, 6),
    matScrewDark
  );
  hex.position.y = 0.00005;
  g.add(hex);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.00090, 0.00090, shaftLen, 16),
    matSteel
  );
  shaft.position.y = 0.0017 + shaftLen * 0.5;
  g.add(shaft);

  const ringGeo = new THREE.TorusGeometry(0.00096, 0.00012, 8, 18);
  ringGeo.rotateX(Math.PI / 2);
  const ringCount = Math.floor(shaftLen / 0.0010);
  for (let i = 0; i < ringCount; i++) {
    const ring = new THREE.Mesh(ringGeo, matScrewDark);
    ring.position.y = 0.0023 + i * 0.00095;
    g.add(ring);
  }
  return g;
}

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
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.00030, 8, false), matSteel);
}

/**
 * Builds the 9 visible 3D copper wire bridges on the TOP SIDE (Y = 10.55 mm!) of Main_PCB
 * connecting J2 (3 left pads) and J1 (6 right pads) directly to the purple chip side of QT Py!
 */
function createQtPyWireBridges(center) {
  const g = new THREE.Group();
  const y = 0.01055 - center.y; // TOP side of Main_PCB (1.0 mm board @ 9.31..10.31 mm)
  const bridgeGeo = new THREE.CylinderGeometry(0.00032, 0.00032, 0.0036, 10);
  bridgeGeo.rotateZ(Math.PI / 2);

  // J2 Left (3 pads: 5V, G, 3V -> inward +X to QT Py)
  const j2Zs = [-0.02537, -0.02283, -0.02029];
  for (const z of j2Zs) {
    const wire = new THREE.Mesh(bridgeGeo, matCopperWire);
    wire.position.set(-0.0076 - center.x, y, z - center.z);
    g.add(wire);
  }

  // J1 Right (6 pads: A0..CL -> inward -X to QT Py)
  const j1Zs = [-0.02537, -0.02283, -0.02029, -0.01775, -0.01521, -0.01267];
  for (const z of j1Zs) {
    const wire = new THREE.Mesh(bridgeGeo, matCopperWire);
    wire.position.set(0.0075 - center.x, y, z - center.z);
    g.add(wire);
  }

  // 2× Front 12mm tactile switch legs bent 90° flat onto J4 pads (G @ -2.5, 8.05 & SW @ +2.5, 8.05)
  const legXs = [-0.0025, 0.0025];
  for (const lx of legXs) {
    // Flat horizontal metallic leg resting right onto the J4 pad
    const flatLeg = new THREE.Mesh(
      new THREE.BoxGeometry(0.0010, 0.00035, 0.0034),
      matSteel
    );
    flatLeg.position.set(lx - center.x, 0.01048 - center.y, 0.0067 - center.z);
    g.add(flatLeg);

    // Small vertical shoulder rising cleanly from the switch body edge
    const shoulder = new THREE.Mesh(
      new THREE.BoxGeometry(0.0010, 0.0009, 0.00045),
      matSteel
    );
    shoulder.position.set(lx - center.x, 0.0101 - center.y, 0.0051 - center.z);
    g.add(shoulder);
  }

  return g;
}

/**
 * 4× golden 2.54 mm OLED Header Pins protruding cleanly through J2 onto the underside of Display_LED_PCB!
 */
function createOledHeaderPins(center) {
  const g = new THREE.Group();
  const pinGeo = new THREE.BoxGeometry(0.00064, 0.0042, 0.00064);
  const xs = [-3.81, -1.27, 1.27, 3.81];
  for (const x of xs) {
    const pin = new THREE.Mesh(pinGeo, matCopperWire);
    pin.position.set(x / 1000 - center.x, 0.0344 - center.y, -0.01216 - center.z);
    g.add(pin);
  }
  return g;
}

const BUS_WIRE_COLORS = [0xef4444, 0x374151, 0xf59e0b, 0x3b82f6, 0x22c55e, 0xa855f7];

/**
 * 3 real 3D color-coded NeoPixel wires (Purple DIN, Red +5V, Black GND) linking Display_LED_PCB J3/J4/J5 to NeoPixelRing16.
 */
function createNeoPixelWires(center) {
  const g = new THREE.Group();
  const routes = [
    { color: 0xa855f7, pts: [[-10.8, 33.8, -3.7], [-14.0, 33.4, -7.5], [-16.8, 32.8, -10.5]] }, // J3 DIN
    { color: 0xef4444, pts: [[-10.8, 33.8,  4.5], [-14.2, 33.4,  8.0], [-16.8, 32.8,  10.5]] }, // J4 +5V
    { color: 0x374151, pts: [[ 10.6, 33.8,  4.5], [ 14.2, 33.4,  8.0], [ 16.8, 32.8,  10.5]] }, // J5 GND
  ];
  for (const r of routes) {
    const curve = new THREE.CatmullRomCurve3(
      r.pts.map(([x, y, z]) => new THREE.Vector3(x / 1000 - center.x, y / 1000 - center.y, z / 1000 - center.z))
    );
    const mat = new THREE.MeshStandardMaterial({ color: r.color, roughness: 0.45, metalness: 0.05 });
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.00042, 8, false), mat));
  }
  return g;
}

/**
 * 6 ultra-thin 3D color-coded bus wires hanging from Display_LED_PCB J1 (Step 1 isolated preview — free end ready for housing).
 */
function createBusWiresHanging(center) {
  const g = new THREE.Group();
  const j1Xs = [-6.35, -3.81, -1.27, 1.27, 3.81, 6.35];
  j1Xs.forEach((x, idx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x / 1000 - center.x, 0.0338 - center.y, 0.0045 - center.z),
      new THREE.Vector3(x / 1000 - center.x, 0.0255 - center.y, 0.0062 - center.z),
      new THREE.Vector3((x * 0.7) / 1000 - center.x, 0.0170 - center.y, 0.0075 - center.z),
    ]);
    const mat = new THREE.MeshStandardMaterial({ color: BUS_WIRE_COLORS[idx], roughness: 0.45, metalness: 0.05 });
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.00018, 8, false), mat));
  });
  return g;
}

/**
 * 6 ultra-thin (Ø 0.36 mm) color-coded bus wires routed vertically down through the central Button hole
 * and curving neatly across the underside of Main_PCB straight onto the 6 J5 pads!
 */
function createBusWiresRouted(center) {
  const g = new THREE.Group();
  const j1Xs = [-6.35, -3.81, -1.27, 1.27, 3.81, 6.35];
  const j5Zs = [0.6, 3.14, 5.68, 8.22, 10.76, 13.3];
  for (let i = 0; i < 6; i++) {
    const spreadZ = 1.2 + i * 0.75; // Tightly bundled through the central Button hole beside the 12 mm switch
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(j1Xs[i] / 1000 - center.x, 0.0338 - center.y, 0.0045 - center.z),
      new THREE.Vector3(0.0058 - center.x, 0.0215 - center.y, spreadZ / 1000 - center.z),
      // Emerges cleanly out of the central Button hole right beside the 12 mm switch
      new THREE.Vector3(0.0068 - center.x, 0.0098 - center.y, (spreadZ + 1.2) / 1000 - center.z),
      // Runs flat along the underside of Main_PCB toward J5
      new THREE.Vector3(0.0118 - center.x, 0.0087 - center.y, j5Zs[i] / 1000 - center.z),
      // Lands dead-center into the J5 pad on the underside
      new THREE.Vector3(0.0162 - center.x, 0.0091 - center.y, j5Zs[i] / 1000 - center.z),
    ]);
    const mat = new THREE.MeshStandardMaterial({ color: BUS_WIRE_COLORS[i], roughness: 0.45, metalness: 0.05 });
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.00018, 8, false), mat));
  }
  return g;
}

/**
 * Animated 3D Soldering Iron (Lötkolben) — supports BOTH top-down (solderFromTop=true)
 * and underside (solderFromTop=false) approaches! Tip sits cleanly at local (0,0,0).
 */
function createSolderingIron() {
  const iron = new THREE.Group();
  const pivot = new THREE.Group();
  iron.add(pivot);

  const body = new THREE.Group();
  body.rotation.set(0.55, 0, -0.42);
  pivot.add(body);

  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xd8dde4,
    emissive: 0xff6b1a,
    emissiveIntensity: 0.78,
    roughness: 0.24,
    metalness: 0.9,
  });
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.22, 20), tipMat);
  tip.position.y = -0.11;
  body.add(tip);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.068, 0.68, 24), matSteel);
  barrel.position.y = -0.54;
  body.add(barrel);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.102, 0.092, 0.20, 24),
    new THREE.MeshStandardMaterial({ color: 0x00c9b1, roughness: 0.45, metalness: 0.08 })
  );
  collar.position.y = -0.96;
  body.add(collar);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.100, 1.25, 24), matObsidianDeep);
  handle.position.y = -1.68;
  body.add(handle);

  const sparkMat = new THREE.MeshBasicMaterial({
    color: 0xffb347,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), sparkMat);
  iron.add(spark);

  iron.visible = false;
  return { group: iron, pivot, sparkMat };
}

const solderingIron = createSolderingIron();
scene.add(solderingIron.group);

const solderJointsGroup = new THREE.Group();
const solderJointGeo = new THREE.SphereGeometry(0.00072, 12, 12);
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
   5. LOAD DRACO GLB & REGISTER NAMED RIGID PART REGISTRY
   ========================================================================== */
const knobRoot = new THREE.Group();
scene.add(knobRoot);

const cadScaleGroup = new THREE.Group();
const CAD_SCALE = 52.0;
cadScaleGroup.scale.setScalar(CAD_SCALE);
knobRoot.add(cadScaleGroup);
cadScaleGroup.add(solderJointsGroup);

// Registry of ALL controllable rigid parts by canonical key
// key -> Array of { obj, basePos, localDropUp, localDropDown, spinTurns }
const partRegistry = new Map();
function addToRegistry(key, entry) {
  if (!partRegistry.has(key)) partRegistry.set(key, []);
  partRegistry.get(key).push(entry);
}

const CANONICAL_KEYS = [
  'lens1', 'diffuser1', 'face', 'weewooday', 'screenbacking',
  'displayledpcb1', 'neopixelring16', 'centralshaft', 'bearing11',
  'centralring', 'per561', 'encoderbottom', 'buttonholder',
  '12mmswitch', 'mainpcb1', '5395qtpy', 'buttoncap',
  'bottombutton', 'bottom', 'antislip1',
];

function matchCanonicalKey(norm) {
  for (const k of CANONICAL_KEYS) {
    if (norm === k || norm.startsWith(k)) return k;
  }
  return null;
}

let cadCenter = new THREE.Vector3();
const solderSequences = { display_j1_top: [], display_bottom: [], main_top: [], main_in_case: [] };
let activeSolderBeads = [];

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

        // Hide the 2 unbent upright front legs of the 12mm tactile switch (replaced by bent flat legs onto J4 pads!)
        if (normName(obj.name).startsWith('12mmswitch')) {
          const mb = new THREE.Box3().setFromObject(obj);
          const sz = mb.getSize(new THREE.Vector3()).divideScalar(CAD_SCALE);
          const mc = mb.getCenter(new THREE.Vector3()).divideScalar(CAD_SCALE).add(cadCenter);
          // Front upright leg is tiny (< 4 mm wide), sits near Z_glTF > 4.2 mm (facing J4), and rises above Y = 10.6 mm
          if (sz.x < 0.004 && sz.z < 0.004 && mc.z > 0.0042 && (mb.max.y / CAD_SCALE + cadCenter.y) > 0.0106) {
            obj.visible = false;
            obj.userData.permanentlyHidden = true;
          }
        }
      }
    });

    // 1. Register every real CAD rigid subassembly
    function collectRigidParts(node) {
      const key = matchCanonicalKey(normName(node.name));
      if (key && node.parent) {
        const p0 = new THREE.Vector3(0, 0, 0).applyMatrix4(cadScaleGroup.matrixWorld);
        const pUp = new THREE.Vector3(0, 0.036, 0).applyMatrix4(cadScaleGroup.matrixWorld);
        node.parent.worldToLocal(p0);
        node.parent.worldToLocal(pUp);
        const localDropUp = pUp.sub(p0);
        const localDropDown = localDropUp.clone().negate();

        addToRegistry(key, {
          obj: node,
          basePos: node.position.clone(),
          localDropUp,
          localDropDown,
          spinTurns: 0,
        });
        return;
      }
      for (const child of node.children) {
        collectRigidParts(child);
      }
    }
    collectRigidParts(model);

    // 2. Register 9× TOP-SIDE QT Py Copper Wire Bridges + 3D Color-Coded NeoPixel & 6-Pin Bus Wires!
    const qtpyBridges = createQtPyWireBridges(cadCenter);
    cadScaleGroup.add(qtpyBridges);
    addToRegistry('qtpy_bridges', {
      obj: qtpyBridges,
      basePos: qtpyBridges.position.clone(),
      localDropUp: new THREE.Vector3(0, 0.025, 0),
      localDropDown: new THREE.Vector3(0, -0.025, 0),
      spinTurns: 0,
    });

    const oledPins = createOledHeaderPins(cadCenter);
    cadScaleGroup.add(oledPins);
    addToRegistry('oled_header_pins', {
      obj: oledPins,
      basePos: oledPins.position.clone(),
      localDropUp: new THREE.Vector3(0, 0.025, 0),
      localDropDown: new THREE.Vector3(0, -0.025, 0),
      spinTurns: 0,
    });

    const neoWires = createNeoPixelWires(cadCenter);
    cadScaleGroup.add(neoWires);
    addToRegistry('neopixel_wires', {
      obj: neoWires,
      basePos: neoWires.position.clone(),
      localDropUp: new THREE.Vector3(0, 0.025, 0),
      localDropDown: new THREE.Vector3(0, -0.025, 0),
      spinTurns: 0,
    });

    const busHanging = createBusWiresHanging(cadCenter);
    cadScaleGroup.add(busHanging);
    addToRegistry('bus_wires_hanging', {
      obj: busHanging,
      basePos: busHanging.position.clone(),
      localDropUp: new THREE.Vector3(0, 0.025, 0),
      localDropDown: new THREE.Vector3(0, -0.025, 0),
      spinTurns: 0,
    });

    const busRouted = createBusWiresRouted(cadCenter);
    cadScaleGroup.add(busRouted);
    addToRegistry('bus_wires_routed', {
      obj: busRouted,
      basePos: busRouted.position.clone(),
      localDropUp: new THREE.Vector3(0, 0.025, 0),
      localDropDown: new THREE.Vector3(0, -0.025, 0),
      spinTurns: 0,
    });

    // 3. Register 5× EXACT Inner M2 Screws (Encoder Bottom.stl @ Z=14.0mm, r ≈ 12.8mm) — Step 7 FIRST!
    const screws5Inner = [
      [ 0.01067,  0.00650],
      [-0.01152,  0.00651],
      [-0.01151, -0.00630],
      [ 0.01064, -0.00630],
      [-0.00044,  0.01290],
    ];
    for (const [sx, sz] of screws5Inner) {
      const s = createM2ScrewMesh(0.0075);
      s.position.set(sx - cadCenter.x, 0.0108 - cadCenter.y, sz - cadCenter.z);
      cadScaleGroup.add(s);
      addToRegistry('screws_5_inner', {
        obj: s,
        basePos: s.position.clone(),
        localDropUp: new THREE.Vector3(0, 0.024, 0),
        localDropDown: new THREE.Vector3(0, -0.024, 0),
        spinTurns: 3.5,
      });
    }

    // 4. Register 3× EXACT Button Cap M2 Screws (Encoder Bottom.stl @ Z=14.0mm, r ≈ 17.6mm) — Step 9 AFTER Button Cap!
    const screws3Cap = [
      [-0.00045,  0.01765],
      [-0.01566, -0.00869],
      [ 0.01475, -0.00869],
    ];
    for (const [sx, sz] of screws3Cap) {
      const s = createM2ScrewMesh(0.0075);
      s.position.set(sx - cadCenter.x, 0.0075 - cadCenter.y, sz - cadCenter.z);
      cadScaleGroup.add(s);
      addToRegistry('screws_3_cap', {
        obj: s,
        basePos: s.position.clone(),
        localDropUp: new THREE.Vector3(0, 0.024, 0),
        localDropDown: new THREE.Vector3(0, -0.024, 0),
        spinTurns: 3.5,
      });
    }

    // 5. Register 3× Helical Compression Springs at 120° pocket centers — Step 9!
    const springGroup = new THREE.Group();
    for (const [px, pz] of screws3Cap) {
      const sp = createHelicalSpringMesh();
      sp.position.set(px - cadCenter.x, 0.0032 - cadCenter.y, pz - cadCenter.z);
      springGroup.add(sp);
    }
    cadScaleGroup.add(springGroup);
    addToRegistry('springs3', {
      obj: springGroup,
      basePos: springGroup.position.clone(),
      localDropUp: new THREE.Vector3(0, 0.028, 0),
      localDropDown: new THREE.Vector3(0, -0.028, 0),
      spinTurns: 0,
    });

    // 6. Register 4× EXACT Outer M2 Screws (Bottom.stl counterbores Ø 4.2mm @ Z=5.2mm) — Step 10!
    const screws4Outer = [
      [ 0.01653, -0.02086],
      [ 0.02119,  0.01705],
      [-0.01678,  0.02166],
      [-0.02137, -0.01620],
    ];
    for (const [sx, sz] of screws4Outer) {
      const s = createM2ScrewMesh(0.009);
      s.position.set(sx - cadCenter.x, 0.0044 - cadCenter.y, sz - cadCenter.z);
      cadScaleGroup.add(s);
      addToRegistry('screws_4_outer', {
        obj: s,
        basePos: s.position.clone(),
        localDropUp: new THREE.Vector3(0, 0.026, 0),
        localDropDown: new THREE.Vector3(0, -0.026, 0),
        spinTurns: 4.0,
      });
    }

    // 7. EXACT REAL KiCad SOLDER PAD COORDINATES (extracted to 0.01 mm from .kicad_pcb!)
    //    Step 1: J1 6-Pin Bus soldered on TOP face (Y = 34.88 mm, NO OLED mounted yet!)
    const dispTopY = 0.03488 - cadCenter.y;
    const dispJ1PadsMm = [
      [-6.35, 4.5], [-3.81, 4.5], [-1.27, 4.5], [1.27, 4.5], [3.81, 4.5], [6.35, 4.5],
    ];
    solderSequences.display_j1_top = dispJ1PadsMm.map(
      ([x, z]) => new THREE.Vector3(x / 1000 - cadCenter.x, dispTopY, z / 1000 - cadCenter.z)
    );

    //    Step 2: J2 OLED 4 Header Pins + J3/J4/J5 NeoPixel leads soldered on UNDERSIDE (Y = 33.75 mm, facing downward!)
    const dispBottomY = 0.03375 - cadCenter.y;
    const dispBottomPadsMm = [
      // J2 OLED 4 header pins
      [-3.81, -12.16], [-1.27, -12.16], [1.27, -12.16], [3.81, -12.16],
      // J3 DIN, J4 +5V, J5 GND (3 NeoPixel pads)
      [-10.8, -3.7], [-10.8, 4.5], [10.6, 4.5],
    ];
    solderSequences.display_bottom = dispBottomPadsMm.map(
      ([x, z]) => new THREE.Vector3(x / 1000 - cadCenter.x, dispBottomY, z / 1000 - cadCenter.z)
    );

    // Step 2 (Isolated Main_PCB TOP SIDE @ Y=10.55 mm): ONLY J2 (3) + J1 (6) QT Py bridges + J4 (2) switch!
    const mainTopY = 0.01055 - cadCenter.y;
    const mainTopPadsMm = [
      // J2 QT Py Left (3 bridges: 5V, G, 3V)
      [-9.25, -25.37], [-9.25, -22.83], [-9.25, -20.29],
      // J1 QT Py Right (6 bridges: A0..CL)
      [9.15, -25.37], [9.15, -22.83], [9.15, -20.29], [9.15, -17.75], [9.15, -15.21], [9.15, -12.67],
      // J4 12mm Switch (2 pads: SW, G)
      [2.5, 8.05], [-2.5, 8.05],
    ];
    solderSequences.main_top = mainTopPadsMm.map(
      ([x, z]) => new THREE.Vector3(x / 1000 - cadCenter.x, mainTopY, z / 1000 - cadCenter.z)
    );

    // Step 8 (In-Housing Main_PCB UNDERSIDE @ Y=9.2 mm): ONLY J5 (6 bus wires) + J3 (3 encoder flat pins)!
    const mainBottomY = 0.0092 - cadCenter.y;
    const mainInCasePadsMm = [
      // J5 6-Pin Bus (6 pins: 5V..LD)
      [16.2, 0.6], [16.2, 3.14], [16.2, 5.68], [16.2, 8.22], [16.2, 10.76], [16.2, 13.3],
      // J3 Encoder 56-11 (3 flat pins: A, G, B)
      [-23.38, 10.1], [-22.17, 12.29], [-20.96, 14.47],
    ];
    solderSequences.main_in_case = mainInCasePadsMm.map(
      ([x, z]) => new THREE.Vector3(x / 1000 - cadCenter.x, mainBottomY, z / 1000 - cadCenter.z)
    );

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
   6. STEP ENGINE (ISOLATED SUB-ASSEMBLIES + CUMULATIVE TOP-DOWN BUILD)
   ========================================================================== */
let currentStep = 0;
let currentLang = 'de';
let dropAnimT = 1.0;
let solderAnimT = 0.0;
let camLerpT = 1.0;
const camStartPos = new THREE.Vector3();
const camTargetPos = new THREE.Vector3(2.4, -2.6, 2.7);
const targetStartVec = new THREE.Vector3();
const targetEndVec = new THREE.Vector3(0, 0.72, 0);

let activeStepEntries = [];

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

  const stepDef = STEPS[currentStep];

  // Determine which canonical part keys should be visible in this step
  const visibleKeySet = new Set();
  if (stepDef.isolated) {
    // Isolated PCB soldering step: show ONLY the PCB + its soldered components!
    for (const k of stepDef.visibleParts) visibleKeySet.add(k);
  } else {
    // Cumulative mechanical assembly (starting from Step index 3 onward, after the 3 isolated PCB steps)
    for (let i = 3; i <= currentStep; i++) {
      for (const k of STEPS[i].parts) visibleKeySet.add(k);
    }
  }

  const animateKeySet = new Set(stepDef.parts);
  activeStepEntries = [];

  for (const [key, entries] of partRegistry.entries()) {
    const isVis = visibleKeySet.has(key);
    const shouldAnimate = !stepDef.isolated && animateKeySet.has(key);
    for (const entry of entries) {
      entry.obj.visible = isVis;
      entry.obj.position.copy(entry.basePos);
      if (entry.spinTurns) entry.obj.rotation.y = 0;
      if (isVis && shouldAnimate) {
        activeStepEntries.push(entry);
      }
    }
  }

  dropAnimT = stepDef.isolated ? 1.0 : 0.0;
  setupSolderBeadsForStep(stepDef.solderMode || null);

  if (moveCamera) {
    const [cx, cy, cz] = stepDef.cam;
    const [tx, ty, tz] = stepDef.camTarget || [0, 0, 0];
    camStartPos.copy(camera.position);
    camTargetPos.set(cx, cy, cz);
    targetStartVec.copy(controls.target);
    targetEndVec.set(tx, ty, tz);
    camLerpT = 0.0;
  }
}

document.getElementById('btn-prev').addEventListener('click', () => applyStep(currentStep - 1, true));
document.getElementById('btn-next').addEventListener('click', () => applyStep(currentStep + 1, true));
document.getElementById('btn-replay').addEventListener('click', () => {
  if (STEPS[currentStep].solderMode) {
    setupSolderBeadsForStep(STEPS[currentStep].solderMode);
  } else {
    dropAnimT = 0.0;
  }
});
document.getElementById('btn-reset-cam').addEventListener('click', () => {
  const stepDef = STEPS[currentStep];
  const [cx, cy, cz] = stepDef.cam;
  const [tx, ty, tz] = stepDef.camTarget || [0, 0, 0];
  camStartPos.copy(camera.position);
  camTargetPos.set(cx, cy, cz);
  targetStartVec.copy(controls.target);
  targetEndVec.set(tx, ty, tz);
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
   7. RENDER LOOP (DROP-IN, EXACT 5+3+4 M2 SCREW ROTATION & 3D SOLDERING IRON)
   ========================================================================== */
const clock = new THREE.Clock();
const tmpWorldPt = new THREE.Vector3();

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  const stepDef = STEPS[currentStep];

  if (modelReady && dropAnimT < 1.0) {
    const speed = stepDef.isScrewStep ? 0.62 : 1.05;
    dropAnimT = Math.min(1.0, dropAnimT + dt * speed);
    const eased = easeOutCubic(dropAnimT);
    const remaining = 1 - eased;
    const dir = stepDef.dropDir || -1;

    for (const entry of activeStepEntries) {
      const vec = dir === 1 ? entry.localDropUp : entry.localDropDown;
      entry.obj.position.copy(entry.basePos).addScaledVector(vec, remaining);
      if (entry.spinTurns) {
        entry.obj.rotation.y = eased * entry.spinTurns * Math.PI * 2;
      }
    }

    arrowGroup.rotation.x = dir === 1 ? 0 : Math.PI;
    arrowGroup.position.set(0, dir * (1.45 + remaining * 0.72), 0);
    arrowMat.opacity = Math.sin(dropAnimT * Math.PI) * 0.85;
  } else {
    arrowMat.opacity = 0.0;
  }

  // Animated 3D Soldering Iron — supports BOTH top-side (Step 2) & underside (Steps 1 & 8) soldering!
  const solderMode = stepDef.solderMode;
  const readyForIron = stepDef.isolated || dropAnimT >= 0.85;
  if (modelReady && readyForIron && solderMode && solderSequences[solderMode] && solderSequences[solderMode].length > 0) {
    const pts = solderSequences[solderMode];
    const totalPads = pts.length;
    const fromTop = !!stepDef.solderFromTop;
    solderingIron.pivot.rotation.x = fromTop ? Math.PI : 0;

    solderAnimT += dt * 1.45;
    const cyclePos = solderAnimT % (totalPads + 1.2);
    const padIdx = Math.min(totalPads - 1, Math.floor(cyclePos));
    const localPhase = cyclePos - Math.floor(cyclePos);

    tmpWorldPt.copy(pts[padIdx]).multiplyScalar(CAD_SCALE);

    const liftSign = fromTop ? 1 : -1;
    const liftY = localPhase < 0.25
      ? (1 - localPhase / 0.25) * 0.22 * liftSign
      : localPhase > 0.75
        ? ((localPhase - 0.75) / 0.25) * 0.22 * liftSign
        : 0.0;

    solderingIron.group.visible = true;
    solderingIron.group.position.set(tmpWorldPt.x, tmpWorldPt.y + liftY, tmpWorldPt.z);

    const isTouching = localPhase >= 0.25 && localPhase <= 0.75 && cyclePos < totalPads;
    solderingIron.sparkMat.opacity = isTouching
      ? Math.sin(((localPhase - 0.25) / 0.5) * Math.PI) * 0.95
      : 0.0;

    for (let i = 0; i < activeSolderBeads.length; i++) {
      if (cyclePos >= totalPads + 0.8) {
        activeSolderBeads[i].visible = false;
      } else if (i < padIdx || (i === padIdx && localPhase > 0.5)) {
        activeSolderBeads[i].visible = true;
      }
    }
  } else {
    solderingIron.group.visible = false;
    solderingIron.sparkMat.opacity = 0.0;
  }

  if (camLerpT < 1.0) {
    camLerpT = Math.min(1.0, camLerpT + dt * 1.7);
    const e = easeOutCubic(camLerpT);
    camera.position.lerpVectors(camStartPos, camTargetPos, e);
    controls.target.lerpVectors(targetStartVec, targetEndVec, e);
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
