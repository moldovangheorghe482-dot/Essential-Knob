#pragma once

#include <stdint.h>

// ==========================================
// Essential Knob Hardware Configuration & Pinout
// Supports Adafruit QT Py ESP32-S2, ESP32-S3 (USB + BLE), and standard ESP32 (esp32dev)
// ==========================================

#if defined(ESSENTIAL_KNOB_HARDWARE_ESP32S3)
#define ESSENTIAL_KNOB_VERSION      "1.2.0-ESP32S3-BLE"
#if defined(ARDUINO_USB_MODE) && (ARDUINO_USB_MODE == 0)
#define ESSENTIAL_KNOB_HAS_USB_HID  1
#else
#define ESSENTIAL_KNOB_HAS_USB_HID  0
#endif
#ifndef ESSENTIAL_KNOB_HAS_BLE
#define ESSENTIAL_KNOB_HAS_BLE      1
#endif
#elif defined(ESSENTIAL_KNOB_HARDWARE_ESP32)
#define ESSENTIAL_KNOB_VERSION      "1.1.0-ESP32"
#define ESSENTIAL_KNOB_HAS_USB_HID  0
#ifndef ESSENTIAL_KNOB_HAS_BLE
#define ESSENTIAL_KNOB_HAS_BLE      0
#endif
#else
#define ESSENTIAL_KNOB_VERSION      "1.1.0-QTPY-ESP32S2"
#define ESSENTIAL_KNOB_HAS_USB_HID  1
#ifndef ESSENTIAL_KNOB_HAS_BLE
#define ESSENTIAL_KNOB_HAS_BLE      0
#endif
#endif

#ifndef ESSENTIAL_KNOB_BLE_NAME
#define ESSENTIAL_KNOB_BLE_NAME     "Essential Knob"
#endif

// --- Display Selection ---
// 1 = 0.96" 128x64 Monochrome OLED (SSD1306 via STEMMA QT / I2C) [Default Essential Knob Display]
// 2 = 1.28" 240x240 Round Color TFT (GC9A01A via SPI)
// 3 = 1.3"  128x64 Monochrome OLED (SH1106 via I2C)
#define DISPLAY_DRIVER_SSD1306_I2C  1
#define DISPLAY_DRIVER_GC9A01A_SPI  2
#define DISPLAY_DRIVER_SH1106_I2C   3

#ifndef DISPLAY_TYPE
#if defined(ESSENTIAL_KNOB_HARDWARE_ESP32)
#define DISPLAY_TYPE DISPLAY_DRIVER_SH1106_I2C
#else
#define DISPLAY_TYPE DISPLAY_DRIVER_SSD1306_I2C
#endif
#endif

#define DISPLAY_IS_OLED (DISPLAY_TYPE == DISPLAY_DRIVER_SSD1306_I2C || DISPLAY_TYPE == DISPLAY_DRIVER_SH1106_I2C)

#if defined(ESSENTIAL_KNOB_HARDWARE_ESP32S3)
// --- Adafruit QT Py ESP32-S3 Pinout (1:1 per "Essential Knob wiring.pdf") ---
// Side header I2C (OLED Display: Blue=SDA, Yellow=SCL)
#ifndef PIN_STEMMA_SDA
#define PIN_STEMMA_SDA      7   // QT Py ESP32-S3 Header SDA (GPIO 7)
#endif
#ifndef PIN_STEMMA_SCL
#define PIN_STEMMA_SCL      6   // QT Py ESP32-S3 Header SCL (GPIO 6)
#endif

// Optional SPI Pins (QT Py ESP32-S3 Header)
#ifndef PIN_TFT_CS
#define PIN_TFT_CS          5   // TX (GPIO 5)
#endif
#ifndef PIN_TFT_DC
#define PIN_TFT_DC          16  // RX (GPIO 16)
#endif
#ifndef PIN_TFT_RST
#define PIN_TFT_RST         -1  // Auto-reset via 3.3V/RC
#endif
#ifndef PIN_TFT_MOSI
#define PIN_TFT_MOSI        35  // MO (GPIO 35)
#endif
#ifndef PIN_TFT_SCLK
#define PIN_TFT_SCLK        36  // SCK (GPIO 36)
#endif

// Rotary Encoder & Push Button (per Essential Knob wiring.pdf)
#ifndef PIN_ENCODER_BTN
#define PIN_ENCODER_BTN     18  // A0 (Green wire -> Push Button, Active LOW)
#endif
#ifndef PIN_ENCODER_A
#define PIN_ENCODER_A       17  // A1 (Orange wire -> Encoder A)
#endif
#ifndef PIN_ENCODER_B
#define PIN_ENCODER_B       9   // A2 (Brown wire -> Encoder B)
#endif

#define PIN_BOOT_BTN        0   // On-board Boot Button (GPIO 0, active LOW)

// 16-LED Halo NeoPixel Ring (per Essential Knob wiring.pdf: Purple -> A3, V+ -> 5V)
#ifndef PIN_NEOPIXEL_RING
#define PIN_NEOPIXEL_RING   8   // A3 (Purple wire -> NeoPixel Ring IN)
#endif

// On-board Status NeoPixel (Adafruit QT Py ESP32-S3)
#ifndef PIN_ONBOARD_NEOPIXEL
#define PIN_ONBOARD_NEOPIXEL 39 // On-board NeoPixel Data Pin
#endif
#define PIN_NEOPIXEL_PWR    38  // On-board NeoPixel Power Latch (HIGH to enable)

#elif defined(ESSENTIAL_KNOB_HARDWARE_ESP32)
// --- Standard ESP32 (ESP32-WROOM / DevKit) Pinout ---
#ifndef PIN_STEMMA_SDA
#define PIN_STEMMA_SDA      21  // Standard ESP32 Hardware I2C SDA
#endif
#ifndef PIN_STEMMA_SCL
#define PIN_STEMMA_SCL      22  // Standard ESP32 Hardware I2C SCL
#endif

#ifndef PIN_TFT_CS
#define PIN_TFT_CS          5   // VSPI CS
#endif
#ifndef PIN_TFT_DC
#define PIN_TFT_DC          16  // Data/Command
#endif
#ifndef PIN_TFT_RST
#define PIN_TFT_RST         -1  // Auto-reset via 3.3V/RC
#endif
#ifndef PIN_TFT_MOSI
#define PIN_TFT_MOSI        23  // VSPI MOSI
#endif
#ifndef PIN_TFT_SCLK
#define PIN_TFT_SCLK        18  // VSPI SCK
#endif

#ifndef PIN_ENCODER_A
#define PIN_ENCODER_A       32  // Safe GPIO with internal pull-up
#endif
#ifndef PIN_ENCODER_B
#define PIN_ENCODER_B       33  // Safe GPIO with internal pull-up
#endif
#ifndef PIN_ENCODER_BTN
#define PIN_ENCODER_BTN     25  // Safe GPIO with internal pull-up (Active LOW)
#endif

#define PIN_BOOT_BTN        0   // On-board Boot Button (GPIO 0, active LOW)

#ifndef PIN_NEOPIXEL_RING
#define PIN_NEOPIXEL_RING   27  // Safe GPIO for 16-LED NeoPixel Ring
#endif

#define PIN_ONBOARD_NEOPIXEL -1 // No onboard NeoPixel on standard ESP32 DevKit
#define PIN_NEOPIXEL_PWR     -1

#else
// --- Adafruit QT Py ESP32-S2 Pinout ---
// --- I2C STEMMA QT / Qwiic Bus Pins (OLED Display) ---
// On Adafruit QT Py ESP32-S2, STEMMA QT connector uses GPIO 41 (SDA) and GPIO 40 (SCL)
#ifndef PIN_STEMMA_SDA
#define PIN_STEMMA_SDA      41  // STEMMA QT Port SDA (or Pin 6 on header)
#endif
#ifndef PIN_STEMMA_SCL
#define PIN_STEMMA_SCL      40  // STEMMA QT Port SCL (or Pin 7 on header)
#endif

// --- Optional SPI Pins (For GC9A01A Round TFT) ---
#ifndef PIN_TFT_CS
#define PIN_TFT_CS          8   // A3
#endif
#ifndef PIN_TFT_DC
#define PIN_TFT_DC          9   // A2
#endif
#ifndef PIN_TFT_RST
#define PIN_TFT_RST         -1  // Auto-reset via 3.3V/RC
#endif
#ifndef PIN_TFT_MOSI
#define PIN_TFT_MOSI        35  // MO
#endif
#ifndef PIN_TFT_SCLK
#define PIN_TFT_SCLK        36  // SCK
#endif

// --- Rotary Encoder & Push Button (Adafruit QT Py ESP32-S2) ---
#ifndef PIN_ENCODER_A
#define PIN_ENCODER_A       18  // Pin A0
#endif
#ifndef PIN_ENCODER_B
#define PIN_ENCODER_B       17  // Pin A1
#endif
#ifndef PIN_ENCODER_BTN
#define PIN_ENCODER_BTN     5   // Pin TX (Active LOW with internal INPUT_PULLUP)
#endif

// --- On-Board Boot/User Button ---
#define PIN_BOOT_BTN        0   // On-board Boot Button (GPIO 0, active LOW)

// --- 16-LED Halo NeoPixel Ring ---
#ifndef PIN_NEOPIXEL_RING
#define PIN_NEOPIXEL_RING   12  // Pin RX / A6
#endif

// --- On-Board Status NeoPixel (Adafruit QT Py ESP32-S2) ---
#define PIN_ONBOARD_NEOPIXEL 39 // On-board NeoPixel Data Pin
#define PIN_NEOPIXEL_PWR     38 // On-board NeoPixel Power Latch (Must be HIGH to enable)
#endif

#define OLED_I2C_ADDRESS    0x3C
#define OLED_SCREEN_WIDTH   128
#define OLED_SCREEN_HEIGHT  64

#define TFT_SCREEN_WIDTH    240
#define TFT_SCREEN_HEIGHT   240

#define NUM_LEDS            16
#define LED_SLOT_HOME       15  // 0-indexed: 16th LED is universal Home slot (index 15)
#define NUM_MACRO_SLOTS     15  // Slots 0 to 14

// --- Input Timing Windows (ms) ---
#define BTN_DEBOUNCE_MS          25   // Debounce filter
#define BTN_CLICK_WINDOW_MS      280  // Max time between clicks for double click
#define BTN_HOLD_TIME_MS         450  // Time to start hold-to-switch charge animation
#define BTN_HOLD_CHARGE_MS       650  // Duration for 16 LEDs to charge and complete switch
#define ENCODER_STEPS_PER_DETENT 4    // Standard EC11 quadrature edges per detent click

// --- System State IDs ---
enum EssentialKnobState {
    STATE_BOOT = 0,             // State 0: Boot up coffee cup & initial sync
    STATE_HOME,                 // State 1: Pure Digital Clock (seconds ring tick)
    STATE_MACRO_MENU,           // State 4: Macro slots (1-15 app macros + 16 Home tile)
    STATE_PROFILE_SELECT,       // State 4b: Manual 60-app profile carousel picker
    STATE_VOLUME_MODE,          // State 8: Audio volume & mute gauge
    STATE_HOLD_MODE_SWITCH      // Hold charge to toggle Home (Clock) <-> Macro Mode
};

enum EssentialKnobOperatingMode {
    MODE_WORK = 0               // Full functionality enabled (Macros, Clock, Volume)
};

// Colors in RGB565 format (for TFT) and Monochrome flags (for OLED)
#define COLOR_BLACK         0x0000
#define COLOR_WHITE         0xFFFF
#define COLOR_DARK_GRAY     0x2104
#define COLOR_LIGHT_GRAY    0xBDF7
#define COLOR_RED           0xF800
#define COLOR_GREEN         0x07E0
#define COLOR_BLUE          0x001F
#define COLOR_CYAN          0x07FF
#define COLOR_MAGENTA       0xF81F
#define COLOR_YELLOW        0xFFE0
#define COLOR_ORANGE        0xFD20
#define COLOR_PURPLE        0x780F
#define COLOR_ACCENT_BLUE   0x247F

