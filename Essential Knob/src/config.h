#pragma once

#include <stdint.h>

// ==========================================
// Essential Knob Hardware Configuration & Pinout
// Target hardware: Adafruit QT Py ESP32-S3 + 0.96" 128x64 SSD1306 OLED (I2C)
// ==========================================

#if defined(ESSENTIAL_KNOB_HARDWARE_ESP32)
#define ESSENTIAL_KNOB_VERSION      "1.2.0-ESP32"
#define ESSENTIAL_KNOB_HAS_USB_HID  0
#else
#define ESSENTIAL_KNOB_VERSION      "1.2.0-QTPY-ESP32S3"
#if defined(ARDUINO_USB_MODE) && (ARDUINO_USB_MODE == 0)
#define ESSENTIAL_KNOB_HAS_USB_HID  1
#else
#define ESSENTIAL_KNOB_HAS_USB_HID  0
#endif
#endif
#ifndef ESSENTIAL_KNOB_HAS_BLE
#define ESSENTIAL_KNOB_HAS_BLE      1
#endif

#ifndef ESSENTIAL_KNOB_BLE_NAME
#define ESSENTIAL_KNOB_BLE_NAME     "Essential Knob"
#endif

#if defined(ESSENTIAL_KNOB_HARDWARE_ESP32)
// --- Standard ESP32 (ESP32-WROOM / DevKit Starter Kit) Pinout ---
#ifndef PIN_STEMMA_SDA
#define PIN_STEMMA_SDA      21  // Standard ESP32 Hardware I2C SDA
#endif
#ifndef PIN_STEMMA_SCL
#define PIN_STEMMA_SCL      22  // Standard ESP32 Hardware I2C SCL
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

#ifndef PIN_ONBOARD_NEOPIXEL
#define PIN_ONBOARD_NEOPIXEL -1 // No onboard NeoPixel on standard ESP32 DevKit
#endif
#ifndef PIN_NEOPIXEL_PWR
#define PIN_NEOPIXEL_PWR    -1
#endif
#else
// --- Adafruit QT Py ESP32-S3 Pinout (1:1 per "Essential Knob wiring.pdf") ---
// Side header I2C (OLED Display: Blue=SDA, Yellow=SCL)
#ifndef PIN_STEMMA_SDA
#define PIN_STEMMA_SDA      7   // QT Py ESP32-S3 Header SDA (GPIO 7)
#endif
#ifndef PIN_STEMMA_SCL
#define PIN_STEMMA_SCL      6   // QT Py ESP32-S3 Header SCL (GPIO 6)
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
#ifndef PIN_NEOPIXEL_PWR
#define PIN_NEOPIXEL_PWR    38  // On-board NeoPixel Power Latch (HIGH to enable)
#endif
#endif

#define OLED_I2C_ADDRESS    0x3C
#define OLED_SCREEN_WIDTH   128
#define OLED_SCREEN_HEIGHT  64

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

// Color constants (the monochrome OLED treats any non-black color as "on")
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

