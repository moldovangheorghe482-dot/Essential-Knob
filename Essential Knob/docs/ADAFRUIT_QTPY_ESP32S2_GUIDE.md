# Essential Knob — Adafruit QT Py ESP32-S2 Hardware & Firmware Guide

## 1. Übersicht (Overview)
Die Essential Knob Firmware wurde speziell auf das kompakte **Adafruit QT Py ESP32-S2** Entwicklerboard umgeschrieben und optimiert. Der ESP32-S2 Prozessor bietet **240 MHz Tensilica Single-Core Power**, nativen **USB-C Hardware-HID (Tastatur & Media Controls)** und **USB-CDC (Serial Bridge)** sowie einen integrierten **STEMMA QT / Qwiic I2C-Port**.

---

## 2. Pinout & Verdrahtungsplan (Wiring Diagram)

| Komponente | QT Py ESP32-S2 Pin | ESP32-S2 GPIO | Beschreibung / Funktion |
| :--- | :--- | :--- | :--- |
| **0.96" OLED (SDA)** | **STEMMA QT SDA** | **GPIO 41** (oder Pin 6) | I2C Data (Direkt steckbar über STEMMA QT 4-Pin Kabel) |
| **0.96" OLED (SCL)** | **STEMMA QT SCL** | **GPIO 40** (oder Pin 7) | I2C Clock (SSD1306 128x64 Monochrome Display) |
| **Rotary Encoder (CLK / Pin A)** | **A0** | **GPIO 18** | Quadratur-Encoder Phase A |
| **Rotary Encoder (DT / Pin B)** | **A1** | **GPIO 17** | Quadratur-Encoder Phase B |
| **Rotary Encoder (SW / Button)**| **TX** | **GPIO 5** | Encoder-Taster (Active LOW, interner `INPUT_PULLUP`) |
| **16-NeoPixel Halo Ring** | **RX / A6** | **GPIO 12** | WS2812B / SK6812 LED-Ring Data In |
| **On-board Status NeoPixel** | *Intern* | **GPIO 39** | Board-Status RGB LED |
| **On-board NeoPixel Power** | *Intern* | **GPIO 38** | Power Latch (wird per Firmware auf HIGH geschaltet) |
| **On-board Boot Button** | *Intern* | **GPIO 0** | User- / Bootloader-Taster |
| **Stromversorgung** | **3.3V & GND / 5V** | — | VCC & Masse für Display & LEDs |

---

## 3. Hardware-Features auf dem ESP32-S2

1. **Zero-Latency Native USB HID**:
   - Tastatur-Makros (z. B. `Ctrl+Shift+T`, `Ctrl+C`, `Win+D`, etc.) werden direkt per Hardware-USB an den PC gesendet.
   - Hardware-Lautstärkeregelung (Volume Up, Volume Down, Mute, Play/Pause, Next/Prev Track) via USB Consumer Control.
2. **STEMMA QT Plug-and-Play**:
   - Das 0.96" SSD1306 128x64 OLED-Display kann über den JST-SH 4-Pin STEMMA QT Port ohne Löten angeschlossen werden.
3. **Bi-direktionale USB CDC Serial Bridge (115200 Baud)**:
   - Synchronisiert Uhrzeit, aktive Profile, Lautstärke und Musik-Visualizer-Daten mit der Essential Knob Desktop App.

---

## 4. Flashen & Kompilieren (Compilation)

### Option A: Mit PlatformIO (Empfohlen)
```bash
# Firmware kompilieren und auf Adafruit QT Py ESP32-S2 flashen:
pio run -t upload

# Seriellen Monitor öffnen:
pio device monitor -b 115200
```

### Option B: Mit Arduino IDE
1. Boardverwalter: `ESP32 by Espressif Systems` installieren (Version 2.0.14 oder 3.0+).
2. Board auswählen: **Adafruit QT Py ESP32-S2**.
3. Einstellungen:
   - **USB Mode**: `Hardware CDC and JTAG` (oder `USB-OTG (TinyUSB)`)
   - **USB CDC On Boot**: `Enabled`
4. Benötigte Bibliotheken (über den Bibliotheksverwalter):
   - `ArduinoJson` (v7)
   - `Adafruit NeoPixel`
   - `Adafruit GFX Library`
   - `Adafruit SSD1306`
   - `Adafruit BusIO`
5. Auf **Upload** klicken.
