# Essential Knob – Aufbau-, Bestell- & Löt-Checkliste (Anfängerfreundlich)

Diese Anleitung begleitet dich Schritt für Schritt von der **PCBWay-Bestellung** über das **Handlöten** bis zum **Multimeter-Test** und **Einbau** in dein unverändertes `Essential Knob`-Gehäuse.

> **Wichtiger Grundsatz:** Beide Platinen sind **100 % passive Leerplatinen (Bare PCBs)** ohne Vorbestückung (kein SMD-Löten nötig). Du übernimmst alle vorhandenen Komponenten unverändert.

---

## 1. PCBWay Bestell-Parameter (für beide ZIP-Dateien identisch)

Lade jeweils eine ZIP-Datei direkt bei PCBWay hoch:
- **Platine 1 (Hauptplatine):** `PCB/Main_PCB/production/Main_PCB_PCBWay_Gerbers.zip` (`48,6 × 48,7 mm`)
- **Platine 2 (Display + LED):** `PCB/Display_LED_PCB/production/Display_LED_PCB_PCBWay_Gerbers.zip` (`25,2 × 20,2 mm`)

| Parameter bei PCBWay | Einstellung | Hinweis |
|---|---|---|
| **Base Material** | `FR-4` (TG150-160) | Standard |
| **Layers** | `2 Layers` | 2-Layer |
| **PCB Thickness** | **`1.0 mm`** *(WICHTIG!)* | Nicht `1.6 mm` wählen – `1,0 mm` ist exakt auf den Gehäusespalt abgestimmt |
| **Solder Mask** | **`Black`** / **`Matte Black`** | Matt-Schwarz passend zum weißen Silkscreen |
| **Silkscreen** | **`White`** | Einfarbig weiß (inkl. Bootup-Infinity \| Antigravity-Logo) |
| **Surface Finish** | `HASL lead free` (empfohlen) | Lötfreundlich für Handlötung; ENIG optional |
| **Finished Copper** | `1 oz Cu` | Standard |
| **Assembly Service** | **AUS (nicht aktivieren)** | Reine Leerplatinen ohne Vorbestückung |

---

## 2. Benötigtes Material & Werkzeug

### Vorhandene Elektronik (aus deinem bisherigen Aufbau übernommen)
1. **Adafruit QT Py ESP32-S3** *(laut `Essential Knob wiring.pdf`)*
2. **Hohlwellen-Drehgeber (`56-11`)**
3. **12 mm Taster (`12mm switch`)**
4. **0,96" SSD1306 I2C OLED Display** (`GND – VCC – SCL – SDA`)
5. **16-LED NeoPixel Ring (`WS2812`)**

### Mechanik, Optik & Kleinteile
- **1× Axial-Nadellager `AXK3047` (McMaster `5909K17`, Ø 30 × 47 mm, ~1,7–2,0 mm Bauhöhe)**
- **3× kleine Druckfedern (~Ø 4–5 mm × 5–10 mm)** für die 3 modellierten Federaufnahmen zwischen `Bottom Button` & `Button Cap` (für sattere Button-Klicks)
- **1× gewölbtes Uhrenglas (Ø 50 mm)** + **Auto-Abdunklungsfolie (KFZ-Tönungsfolie, ~15–20 % Lichtdurchlässigkeit)** auf der Innenseite
- **1× Anti-Slip-Silikonmatte (~41 × 42 × 1 mm)** für die Unterseite von `Bottom Button` + **B-7000 / Sekundenkleber**
- **1× 6-adriges Flachbandkabel oder flexible Silikonlitze (AWG 26–28)**, ca. **65–75 mm** lang *(einziges Verbindungskabel zwischen `Main_PCB` `J5` und `Display_LED_PCB` `J1`)*
  - *Optional:* 1× `1×6` Pinheader/Buchsenleiste `2,54 mm` falls steckbar gewünscht (standardmäßig direktes Einlöten empfohlen, da sehr kompakt).
- **Kurze starre Drahtbrücken / Bauteilbeinchen-Reste (~15–20 mm)** zum direkten Verbinden von `J1`/`J2` auf die direkt daneben liegenden QT-Py-Pads.
- **3× kurze flexible Litzen (AWG 26–28, ca. 20–30 mm)** vom NeoPixel-Ring in die 3 `Central Shaft`-Kanäle (`LED_IN`, `5V`, `GND`).
- **4-Pin Stiftleiste `2,54 mm`** (beim 0,96" OLED meist schon vorhanden oder beiliegend).

### Werkzeug
- Lötkolben (~320–350 °C), bleihaltiges oder bleifreies Elektronik-Lötzinn (`0,5–0,8 mm`), Flussmittelstift (optional), Seitenschneider, Pinzette, **Multimeter** (Durchgangsprüfer + Gleichspannung `20 V`).

---

## 3. Vorab-Check der leeren Platinen (vor dem ersten Löten!)

- [ ] **Sichtprüfung:** Alle Bohrungen frei, keine offensichtlichen Kratzer über Leiterbahnen; auf `Display_LED_PCB` sind beide internen SMD-Aussparungen (`C2/C8` und `662k`) sauber ausgefräst.
- [ ] **Dicke prüfen:** Beide Platinen messen ca. `1,0 mm` Dicke.
- [ ] **Kurzschluss-Test (Multimeter auf Durchgang/Piepser):**
  - Auf `Main_PCB`: Zwischen `TP1 (5V)` ↔ `TP2 (GND)` **kein** Durchgang; zwischen `TP3 (3V3)` ↔ `TP2 (GND)` **kein** Durchgang; zwischen `TP1 (5V)` ↔ `TP3 (3V3)` **kein** Durchgang.
  - Auf `Display_LED_PCB`: Zwischen `TP1 (5V)` ↔ `TP2 (GND)` ↔ `TP3 (3V3)` **kein** Durchgang.

---

## 4. Löt-Reihenfolge & Pin-Zuordnung

> **Tipp für Anfänger:** Arbeite zuerst **Platine 2 (`Display_LED_PCB`)** und danach **Platine 1 (`Main_PCB`)** ab. Achte immer auf das **eckige Pad = Pin 1**!

### A) Platine 2: `Display_LED_PCB` (Option B unterhalb des OLED im `Screen Backing`)

#### Schritt A1: 0,96" OLED (`J2`) anlöten
1. Lege die `Display_LED_PCB` mit der **Vorderseite (`F.SilkS`, Logo sichtbar)** nach oben direkt unter das OLED, sodass die **beiden rechteckigen Aussparungen** über dem `662k`-Regler und `C2/C8` sitzen.
2. Führe die 4-Pin-Stiftleiste des OLED von oben durch `J2`. Prüfe die Reihenfolge **links → rechts**:

| `J2` Pin | Pad-Form | Signal | OLED-Pin |
|---|---|---|---|
| **Pin 1 (links)** | **eckig** | **`GND`** | `GND` |
| **Pin 2** | rund | **`3V3`** | `VCC` (`3.3V`) |
| **Pin 3** | rund | **`SCL`** | `SCL` |
| **Pin 4 (rechts)** | rund | **`SDA`** | `SDA` |

3. Zuerst **nur Pin 1** anlöten, Ausrichtung im `Screen Backing` prüfen (Platine liegt plan auf `Central Shaft`-Schulter `Z = 33,75 mm`, kein SMD stößt an), dann Pins 2–4 sauber verlöten und überstehende Stifte bündig abschneiden.

#### Schritt A2: Das EINE Verbindungskabel an `J1` anlöten
Führe die 6 Adern durch `J1` (unten waagerecht, **eckiges Pad links = `5V`**) und verlöte sie sauber. Auf der Unterseite (`B.SilkS`) stehen die Labels **gespiegelt exakt lesbar** über den Pads:

| `J1` Pin (links → rechts) | Pad-Form | Signal | Empfohlene Kabelfarbe (Beispiel) |
|---|---|---|---|
| **1** | **eckig** | **`5V`** | Rot |
| **2** | rund | **`GND`** | Schwarz |
| **3** | rund | **`3V3`** | Orange / Gelb |
| **4** | rund | **`SDA`** | Blau |
| **5** | rund | **`SCL`** | Grün |
| **6** | rund | **`LED`** | Weiß / Violett |

#### Schritt A3: 3 NeoPixel-Ring-Leitungen (`J3`, `J4`, `J5`) anlöten
Jedes Pad hat ein großes **`Ø 1,0 mm` Loch** direkt an dem jeweiligen `Central Shaft`-Kabelkanal:
- **`J3` (oben links, `+135° NW`):** → **`LED_IN`** (an `DI`/`DIN` des NeoPixel-Rings)
- **`J4` (unten links, `-135° SW`):** → **`5V`** (an `+5V`/`VDD` des NeoPixel-Rings)
- **`J5` (unten rechts, `-45° SE`):** → **`GND`** (an `GND` des NeoPixel-Rings)

---

### B) Platine 1: `Main_PCB` (zwischen `Button Cap` und `Encoder Bottom`)

#### Schritt B1: Das 6-adrige Verbindungskabel auf `J5` anlöten
Führe das andere Ende des Verbindungskabels aus dem rechten Kabelschacht kommend in **`J5` (`CABLE 1x6`)** ein (**Pin 1 oben = eckiges Pad = `5V`**!):

| `J5` Pin (oben → unten) | Pad-Form | Signal | Muss 1:1 zu `Display_LED_PCB J1` passen |
|---|---|---|---|
| **1 (oben)** | **eckig** | **`5V`** | `J1 Pin 1` (`5V`) |
| **2** | rund | **`GND`** | `J1 Pin 2` (`GND`) |
| **3** | rund | **`3V3`** | `J1 Pin 3` (`3V3`) |
| **4** | rund | **`SDA`** | `J1 Pin 4` (`SDA`) |
| **5** | rund | **`SCL`** | `J1 Pin 5` (`SCL`) |
| **6 (unten)** | rund | **`LED`** | `J1 Pin 6` (`LED`) |

#### Schritt B2: 12 mm Taster (`J4`) einlöten
- Stecke/löte die beiden `-Y`-Pins des `12mm switch` über die benachbarten großen THT-Pads **`J4`**:
  - Links (`97,50 mm`): **`G`** (`GND`)
  - Rechts (`102,50 mm`, eckiges Pad): **`SW`** (`BTN` / `A0`)

#### Schritt B3: Hohlwellen-Encoder (`J3`) durch den Gehäuseschlitz einlöten
1. Stecke die **3 flachen Pins des Encoders (`56-11`)** durch den Schlitz im `Encoder Bottom` (`-151°`) direkt in die 3 großen **`Ø 1,2 mm` Bohrungen** auf der Zunge von `J3`:
   - Außen (`Pin 1`, **eckiges Pad**): **`A`** (`ENC_A`)
   - Mitte (`Pin 2`): **`G`** (`GND`)
   - Innen (`Pin 3`): **`B`** (`ENC_B`)
2. Verlöte alle 3 Pins sauber rundum, sodass genug Lötzinn die Flachpins sicher umschließt.

#### Schritt B4: QT Py ESP32-S3 (`J1` & `J2`) verbinden
Das QT Py bleibt **kopfüber (USB-C nach oben/+Y)** exakt in seiner CAD-Aufnahme in der U-Aussparung. Direkt links und rechts neben den QT-Py-Stiften liegen die THT-Pads `J2` und `J1` — verbinde jedes Padpaar über ein kurzes gerades Stück verzinnten Draht / Bauteilbeinchen:

- **Linke Reihe `J2` (oben → unten):**
  1. `5V` *(eckig)* ↔ QT Py **`5V`**
  2. `G` ↔ QT Py **`GND`**
  3. `3V` ↔ QT Py **`3V`** (`3V3`)
- **Rechte Reihe `J1` (oben → unten):**
  1. `A0` *(eckig)* ↔ QT Py **`A0`** (`BTN`)
  2. `A1` ↔ QT Py **`A1`** (`ENC_A`)
  3. `A2` ↔ QT Py **`A2`** (`ENC_B`)
  4. `A3` ↔ QT Py **`A3`** (`LED`)
  5. `DA` ↔ QT Py **`SDA`**
  6. `CL` ↔ QT Py **`SCL`**

---

## 5. Multimeter- & Testpad-Prüftabelle (vor dem ersten Einschalten!)

Alle Testpads auf beiden Platinen sind **beidseitig (`Ø 1,5 mm`)** zugänglich:

### Durchgangstest (ohne USB-Kabel!)
1. **Kein Kurzschluss** zwischen `TP1 (5V)` ↔ `TP2 (GND)` ↔ `TP3 (3V3)`.
2. **1:1-Kabeldurchgang** zwischen `Main_PCB` und `Display_LED_PCB`:
   - `TP1 ↔ TP1` (`5V`) · `TP2 ↔ TP2` (`GND`) · `TP3 ↔ TP3` (`3V3`)
   - `TP4 ↔ TP4` (`SDA`) · `TP5 ↔ TP5` (`SCL`) · `TP6 ↔ TP6` (`LED`)
3. **Eingänge auf `Main_PCB` prüfen:**
   - `TP7 (BTN)` ↔ `TP2 (GND)`: offen (`> 1 MΩ`), **piepst beim Drücken des Tasters**.
   - `TP8 (ENC_A)` ↔ `TP2 (GND)` und `TP9 (ENC_B)` ↔ `TP2 (GND)`: schalten beim Drehen abwechselnd gegen `GND`.

### Spannungstest (USB-C anschließen)
- `TP1 (5V)` gegen `TP2 (GND)`: **`4,7 – 5,2 V`**
- `TP3 (3V3)` gegen `TP2 (GND)`: **`3,25 – 3,35 V`**
- `TP4 (SDA)` & `TP5 (SCL)` gegen `GND`: **`~3,3 V`** (I2C Pull-ups aktiv auf OLED)

---

## 6. Endmontage & wiederverwendbares Creator-Emblem

> **Inspiration & Video-Referenz:** Dieses Projekt wurde vom **Focus Dial** inspiriert. Die meisten mechanischen Montageschritte sind im entsprechenden **YouTube-Video zum Focus Dial** genauestens abgebildet — **nur die Verkabelung ist anders** (hier vereinfacht durch `Main_PCB` & `Display_LED_PCB`).

1. 12×12-mm-Taster in `Button Holder` einsetzen, Encoder (`56-11`) in `Encoder Bottom` einlegen, QT Py ESP32-S3 kopfüber (USB-C am Gehäuseschlitz) ausrichten und `Main_PCB` plan über die beiden Ø 4,8-mm-Standoffs (`MH1`, `MH2`) auflegen.
2. **Axial-Nadellager `AXK3047` (30×47 mm)** auf den Lagersitz legen, `Central Shaft` einsetzen und den drehbaren `Central Ring` aufsetzen (Leichtgängigkeit prüfen).
3. Das `1×6`-Kabel vertikal durch den freien Schacht neben dem `Button Holder` nach oben führen; 16-LED NeoPixel-Ring einlegen und seine 3 Litzen durch die 3 `Central Shaft`-Kanäle nach oben zu `Display_LED_PCB` (`J3`, `J4`, `J5`) führen.
4. `Display_LED_PCB` mit angelötetem OLED in `Screen Backing` auf `Central Shaft` einlegen, `Face` (Blende) ausrichten und den Silikon-TiO₂-Diffusor über dem LED-Ring positionieren.
5. Das mit Auto-Abdunklungsfolie getönte **50-mm-Uhrenglas** (Folienseite nach innen!) staubfrei auflegen; unten die **3 Druckfedern** in die 3 modellierten Federaufnahmen zwischen `Button Cap` und `Bottom Button` einsetzen (für sattere Klicks), `Bottom` schließen/verschrauben und die **Anti-Slip-Silikonmatte** unter `Bottom Button` kleben.

### Wiederverwendbares Marken-/Silkscreen-Asset
- Vektor-SVG (`9,186 × 2,400 mm`): [infinity_bar_antigravity.svg](file:///c:/Users/darko/Documents/Essential%20Knob/PCB/assets/infinity_bar_antigravity.svg)
- KiCAD-Footprint: [Silkscreen_Infinity_Bar_Antigravity.kicad_mod](file:///c:/Users/darko/Documents/Essential%20Knob/PCB/Essential_Knob_Shared.pretty/Silkscreen_Infinity_Bar_Antigravity.kicad_mod)
