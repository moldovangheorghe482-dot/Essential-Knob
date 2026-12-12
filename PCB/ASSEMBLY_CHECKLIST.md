# Essential Knob – Ordering, Assembly & Soldering Checklist (Beginner-Friendly)

This guide takes you step by step from the **PCBWay order** through **hand soldering** and the **multimeter test** to the **final assembly** in the unmodified `Essential Knob` enclosure.

> **Key principle:** Both boards are **100 % passive bare PCBs** with no pre-assembled parts (no SMD soldering required). All components are reused as they are.

---

## 1. PCBWay Order Parameters (identical for both ZIP files)

Upload each ZIP file directly to PCBWay:
- **Board 1 (main board):** `PCB/Main_PCB/production/Main_PCB_PCBWay_Gerbers.zip` (`48.6 × 48.7 mm`)
- **Board 2 (display + LED):** `PCB/Display_LED_PCB/production/Display_LED_PCB_PCBWay_Gerbers.zip` (`25.2 × 20.2 mm`)

| PCBWay parameter | Setting | Note |
|---|---|---|
| **Base Material** | `FR-4` (TG150-160) | Standard |
| **Layers** | `2 Layers` | 2-layer |
| **PCB Thickness** | **`1.0 mm`** *(IMPORTANT!)* | Do not choose `1.6 mm` – `1.0 mm` matches the gap in the enclosure exactly |
| **Solder Mask** | **`Black`** / **`Matte Black`** | Matte black to match the white silkscreen |
| **Silkscreen** | **`White`** | Single color white (including the boot-up Infinity \| Antigravity logo) |
| **Surface Finish** | `HASL lead free` (recommended) | Easy to hand solder; ENIG optional |
| **Finished Copper** | `1 oz Cu` | Standard |
| **Assembly Service** | **OFF (do not enable)** | Bare boards, no pre-assembly |

---

## 2. Required Parts & Tools

### Electronics
1. **Adafruit QT Py ESP32-S3** (no PSRAM variant) *(see `Essential Knob wiring.pdf`)*
2. **Hollow-shaft rotary encoder (`56-11`)**
3. **12 mm tactile switch (`12mm switch`)**
4. **0.96" SSD1306 I²C OLED display, 128×64** (`GND – VCC – SCL – SDA`)
5. **16-LED NeoPixel ring (`WS2812`)**

### Mechanics, optics & small parts
- **1× axial needle bearing `AXK3047` (McMaster `5909K17`, Ø 30 × 47 mm, ~1.7–2.0 mm height)**
- **3× small compression springs (~Ø 4–5 mm × 5–10 mm)** for the 3 modeled spring seats between `Bottom Button` and `Button Cap` (for a firmer button click)
- **1× domed watch glass (Ø 50 mm)** + **window tint film (~15–20 % light transmission)** on the inside
- **1× anti-slip silicone mat (~41 × 42 × 1 mm)** for the underside of `Bottom Button` + **B-7000 glue / super glue**
- **1× 6-core ribbon cable or flexible silicone wire (AWG 26–28)**, about **65–75 mm** long *(the only connection cable between `Main_PCB` `J5` and `Display_LED_PCB` `J1`)*
  - *Optional:* 1× `1×6` pin header / socket strip, `2.54 mm`, if you want a pluggable connection (direct soldering is recommended because it is very compact).
- **Short rigid wire jumpers / component leg offcuts (~15–20 mm)** to connect `J1`/`J2` directly to the adjacent QT Py pads.
- **3× short flexible wires (AWG 26–28, about 20–30 mm)** from the NeoPixel ring into the 3 `Central Shaft` channels (`LED_IN`, `5V`, `GND`).
- **4-pin `2.54 mm` pin header** (usually already included with the 0.96" OLED).

### Tools
- Soldering iron (~320–350 °C), leaded or lead-free solder (`0.5–0.8 mm`), flux pen (optional), side cutters, tweezers, **multimeter** (continuity + `20 V` DC).

---

## 3. Bare-Board Pre-Check (before the first solder joint!)

- [ ] **Visual inspection:** All holes are clear, no obvious scratches across traces; on `Display_LED_PCB` both internal SMD cut-outs (`C2/C8` and `662k`) are cleanly milled.
- [ ] **Check thickness:** Both boards measure about `1.0 mm`.
- [ ] **Short-circuit test (multimeter in continuity/beep mode):**
  - On `Main_PCB`: `TP1 (5V)` ↔ `TP2 (GND)` – **no** continuity; `TP3 (3V3)` ↔ `TP2 (GND)` – **no** continuity; `TP1 (5V)` ↔ `TP3 (3V3)` – **no** continuity.
  - On `Display_LED_PCB`: `TP1 (5V)` ↔ `TP2 (GND)` ↔ `TP3 (3V3)` – **no** continuity.

---

## 4. Soldering Order & Pin Mapping

> **Beginner tip:** Work on **Board 2 (`Display_LED_PCB`)** first and **Board 1 (`Main_PCB`)** second. Always watch for the **square pad = pin 1**!

### A) Board 2: `Display_LED_PCB` (below the OLED in the `Screen Backing`)

#### Step A1: Solder the 0.96" OLED (`J2`)
1. Place the `Display_LED_PCB` **front side up (`F.SilkS`, logo visible)** directly beneath the OLED so that the **two rectangular cut-outs** sit over the `662k` regulator and `C2/C8`.
2. Push the OLED's 4-pin header through `J2` from above. Check the order **left → right**:

| `J2` pin | Pad shape | Signal | OLED pin |
|---|---|---|---|
| **Pin 1 (left)** | **square** | **`GND`** | `GND` |
| **Pin 2** | round | **`3V3`** | `VCC` (`3.3V`) |
| **Pin 3** | round | **`SCL`** | `SCL` |
| **Pin 4 (right)** | round | **`SDA`** | `SDA` |

3. Solder **only pin 1** first and check the alignment in the `Screen Backing` (board lies flat on the `Central Shaft` shoulder at `Z = 33.75 mm`, no SMD part touches). Then solder pins 2–4 cleanly and cut the protruding pins flush.

#### Step A2: Solder the ONE connection cable to `J1`
Pass the 6 wires through `J1` (horizontal at the bottom, **square pad on the left = `5V`**) and solder them. On the underside (`B.SilkS`) the labels are printed **mirrored and readable** above the pads:

| `J1` pin (left → right) | Pad shape | Signal | Suggested wire color (example) |
|---|---|---|---|
| **1** | **square** | **`5V`** | Red |
| **2** | round | **`GND`** | Black |
| **3** | round | **`3V3`** | Orange / Yellow |
| **4** | round | **`SDA`** | Blue |
| **5** | round | **`SCL`** | Green |
| **6** | round | **`LED`** | White / Purple |

#### Step A3: Solder the 3 NeoPixel ring wires (`J3`, `J4`, `J5`)
Each pad has a large **`Ø 1.0 mm` hole** right at its `Central Shaft` cable channel:
- **`J3` (top left, `+135° NW`):** → **`LED_IN`** (to `DI`/`DIN` of the NeoPixel ring)
- **`J4` (bottom left, `-135° SW`):** → **`5V`** (to `+5V`/`VDD` of the NeoPixel ring)
- **`J5` (bottom right, `-45° SE`):** → **`GND`** (to `GND` of the NeoPixel ring)

---

### B) Board 1: `Main_PCB` (between `Button Cap` and `Encoder Bottom`)

#### Step B1: Solder the 6-core connection cable to `J5`
Route the other end of the cable, coming from the right cable channel, into **`J5` (`CABLE 1x6`)** (**pin 1 at the top = square pad = `5V`**!):

| `J5` pin (top → bottom) | Pad shape | Signal | Must match `Display_LED_PCB J1` 1:1 |
|---|---|---|---|
| **1 (top)** | **square** | **`5V`** | `J1 pin 1` (`5V`) |
| **2** | round | **`GND`** | `J1 pin 2` (`GND`) |
| **3** | round | **`3V3`** | `J1 pin 3` (`3V3`) |
| **4** | round | **`SDA`** | `J1 pin 4` (`SDA`) |
| **5** | round | **`SCL`** | `J1 pin 5` (`SCL`) |
| **6 (bottom)** | round | **`LED`** | `J1 pin 6` (`LED`) |

#### Step B2: Solder the 12 mm switch (`J4`)
- Insert/solder the two `-Y` pins of the `12mm switch` into the adjacent large THT pads **`J4`**:
  - Left (`97.50 mm`): **`G`** (`GND`)
  - Right (`102.50 mm`, square pad): **`SW`** (`BTN` / `A0`)

#### Step B3: Solder the hollow-shaft encoder (`J3`) through the enclosure slot
1. Push the **3 flat pins of the encoder (`56-11`)** through the slot in the `Encoder Bottom` (`-151°`) directly into the 3 large **`Ø 1.2 mm` holes** on the tongue of `J3`:
   - Outer (`pin 1`, **square pad**): **`A`** (`ENC_A`)
   - Middle (`pin 2`): **`G`** (`GND`)
   - Inner (`pin 3`): **`B`** (`ENC_B`)
2. Solder all 3 pins all the way around so enough solder safely surrounds the flat pins.

#### Step B4: Connect the QT Py ESP32-S3 (`J1` & `J2`)
The QT Py stays **upside down (USB-C facing up/+Y)** exactly as seated in its U-shaped CAD cut-out. The THT pads `J2` and `J1` sit directly to the left and right of the QT Py pins — connect each pad pair with a short straight piece of tinned wire or a component leg:

- **Left row `J2` (top → bottom):**
  1. `5V` *(square)* ↔ QT Py **`5V`**
  2. `G` ↔ QT Py **`GND`**
  3. `3V` ↔ QT Py **`3V`** (`3V3`)
- **Right row `J1` (top → bottom):**
  1. `A0` *(square)* ↔ QT Py **`A0`** (`BTN`)
  2. `A1` ↔ QT Py **`A1`** (`ENC_A`)
  3. `A2` ↔ QT Py **`A2`** (`ENC_B`)
  4. `A3` ↔ QT Py **`A3`** (`LED`)
  5. `DA` ↔ QT Py **`SDA`**
  6. `CL` ↔ QT Py **`SCL`**

---

## 5. Multimeter & Test-Pad Checklist (before the first power-on!)

All test pads on both boards are accessible from **both sides (`Ø 1.5 mm`)**:

### Continuity test (without the USB cable!)
1. **No short circuit** between `TP1 (5V)` ↔ `TP2 (GND)` ↔ `TP3 (3V3)`.
2. **1:1 cable continuity** between `Main_PCB` and `Display_LED_PCB`:
   - `TP1 ↔ TP1` (`5V`) · `TP2 ↔ TP2` (`GND`) · `TP3 ↔ TP3` (`3V3`)
   - `TP4 ↔ TP4` (`SDA`) · `TP5 ↔ TP5` (`SCL`) · `TP6 ↔ TP6` (`LED`)
3. **Check the inputs on `Main_PCB`:**
   - `TP7 (BTN)` ↔ `TP2 (GND)`: open (`> 1 MΩ`), **beeps when the button is pressed**.
   - `TP8 (ENC_A)` ↔ `TP2 (GND)` and `TP9 (ENC_B)` ↔ `TP2 (GND)`: alternately connect to `GND` while rotating.

### Voltage test (connect USB-C)
- `TP1 (5V)` vs. `TP2 (GND)`: **`4.7 – 5.2 V`**
- `TP3 (3V3)` vs. `TP2 (GND)`: **`3.25 – 3.35 V`**
- `TP4 (SDA)` & `TP5 (SCL)` vs. `GND`: **`~3.3 V`** (I²C pull-ups active on the OLED)

---

## 6. Final Assembly & Reusable Creator Emblem

> **Inspiration & video reference:** This project was inspired by the **Focus Dial**. Most mechanical assembly steps are shown in detail in the corresponding **YouTube video about the Focus Dial** — **only the wiring is different** (simplified here by `Main_PCB` & `Display_LED_PCB`).

1. Insert the 12×12 mm switch into the `Button Holder`, place the encoder (`56-11`) in the `Encoder Bottom`, align the QT Py ESP32-S3 upside down (USB-C at the enclosure slot), and lay the `Main_PCB` flat over the two Ø 4.8 mm standoffs (`MH1`, `MH2`).
2. Place the **axial needle bearing `AXK3047` (30×47 mm)** on the bearing seat, insert the `Central Shaft`, and fit the rotating `Central Ring` (check that it turns smoothly).
3. Route the `1×6` cable vertically up through the free channel next to the `Button Holder`; insert the 16-LED NeoPixel ring and route its 3 wires up through the 3 `Central Shaft` channels to `Display_LED_PCB` (`J3`, `J4`, `J5`).
4. Place the `Display_LED_PCB` with the soldered OLED into the `Screen Backing` on the `Central Shaft`, align the `Face` (bezel), and position the silicone TiO₂ diffuser over the LED ring.
5. Lay the **50 mm watch glass**, tinted with window film (film side facing inward!), on top dust-free; at the bottom insert the **3 compression springs** into the 3 modeled spring seats between `Button Cap` and `Bottom Button` (for a firmer click), close and screw on the `Bottom`, and glue the **anti-slip silicone mat** under the `Bottom Button`.

### Reusable brand / silkscreen asset
- Vector SVG (`9.186 × 2.400 mm`): [infinity_bar_antigravity.svg](assets/infinity_bar_antigravity.svg)
- KiCad footprint: [Silkscreen_Infinity_Bar_Antigravity.kicad_mod](Essential_Knob_Shared.pretty/Silkscreen_Infinity_Bar_Antigravity.kicad_mod)
