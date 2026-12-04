#include "led_effects.h"
#include <math.h>
#include <string.h>

#ifdef ARDUINO
#include <Arduino.h>
#endif

// Linear interpolation between two RGB colors
static RgbColor lerpRgb(const RgbColor& c1, const RgbColor& c2, float t) {
    if (t < 0.0f) t = 0.0f;
    if (t > 1.0f) t = 1.0f;
    RgbColor res;
    res.r = (uint8_t)(c1.r + (c2.r - c1.r) * t);
    res.g = (uint8_t)(c1.g + (c2.g - c1.g) * t);
    res.b = (uint8_t)(c1.b + (c2.b - c1.b) * t);
    return res;
}

LedEffects::LedEffects() :
#ifdef ARDUINO
    ringStrip(nullptr),
    onboardPixel(nullptr),
#endif
    globalBrightness(128)
{
    for (int i = 0; i < NUM_LEDS; i++) {
        ledBuffer[i] = {0, 0, 0};
    }
}

void LedEffects::begin() {
#ifdef ARDUINO
#if PIN_NEOPIXEL_PWR >= 0
    // 1. Enable power to onboard NeoPixel on Adafruit QT Py ESP32-S2
    pinMode(PIN_NEOPIXEL_PWR, OUTPUT);
    digitalWrite(PIN_NEOPIXEL_PWR, HIGH);
    delay(10);
#endif

    // 2. Initialize 16-LED Ring
    ringStrip = new Adafruit_NeoPixel(NUM_LEDS, PIN_NEOPIXEL_RING, NEO_GRB + NEO_KHZ800);
    ringStrip->begin();
    ringStrip->setBrightness(globalBrightness);
    ringStrip->show();

#if PIN_ONBOARD_NEOPIXEL >= 0
    // 3. Initialize Onboard Status NeoPixel
    onboardPixel = new Adafruit_NeoPixel(1, PIN_ONBOARD_NEOPIXEL, NEO_GRB + NEO_KHZ800);
    onboardPixel->begin();
    onboardPixel->setBrightness(120);
    setOnboardStatusColor(0, 150, 255); // Boot Cyan
#endif
#endif
}

void LedEffects::clear() {
    for (int i = 0; i < NUM_LEDS; i++) {
        ledBuffer[i] = {0, 0, 0};
    }
#ifdef ARDUINO
    if (ringStrip) ringStrip->clear();
#endif
}

void LedEffects::show() {
#ifdef ARDUINO
    if (!ringStrip) return;
    for (int i = 0; i < NUM_LEDS; i++) {
        uint8_t physIdx = (NUM_LEDS - i) % NUM_LEDS; // Flip ring to clockwise (LED 0 stays at 12 o'clock)
        ringStrip->setPixelColor(physIdx, ringStrip->Color(ledBuffer[i].r, ledBuffer[i].g, ledBuffer[i].b));
    }
    ringStrip->show();
#endif
}

void LedEffects::setPixelColor(uint8_t index, uint8_t r, uint8_t g, uint8_t b) {
    if (index >= NUM_LEDS) return;
    ledBuffer[index] = {r, g, b};
}

void LedEffects::setAllColor(uint8_t r, uint8_t g, uint8_t b) {
    for (int i = 0; i < NUM_LEDS; i++) {
        ledBuffer[i] = {r, g, b};
    }
}

void LedEffects::setBrightness(uint8_t brightness) {
    globalBrightness = brightness;
#ifdef ARDUINO
    if (ringStrip) {
        ringStrip->setBrightness(brightness);
        show();
    }
#endif
}

void LedEffects::setOnboardStatusColor(uint8_t r, uint8_t g, uint8_t b) {
#ifdef ARDUINO
    if (onboardPixel) {
        onboardPixel->setPixelColor(0, onboardPixel->Color(r, g, b));
        onboardPixel->show();
    }
#endif
}

// -------------------------------------------------------------
// STATE 0: BOOT DUAL-COMET TEAL/CYAN AURA
// -------------------------------------------------------------
void LedEffects::updateBootAnimation(uint32_t frame) {
    uint8_t head1 = (frame / 2) % NUM_LEDS;
    uint8_t head2 = (head1 + (NUM_LEDS / 2)) % NUM_LEDS;

    for (int i = 0; i < NUM_LEDS; i++) {
        uint8_t tail1 = (head1 + NUM_LEDS - i) % NUM_LEDS;
        uint8_t tail2 = (head2 + NUM_LEDS - i) % NUM_LEDS;

        uint8_t r = 0, g = 18, b = 28; // Subtle deep-cyan ambient base

        if (tail1 == 0) {
            r = 225; g = 255; b = 250; // Crisp bright white-teal head
        } else if (tail1 == 1) {
            r = 0; g = 234; b = 208;
        } else if (tail1 == 2) {
            r = 0; g = 155; b = 150;
        } else if (tail1 == 3) {
            r = 0; g = 85; b = 100;
        } else if (tail2 == 0) {
            r = 120; g = 215; b = 255; // Opposite ice-blue comet head
        } else if (tail2 == 1) {
            r = 45; g = 140; b = 235;
        } else if (tail2 == 2) {
            r = 15; g = 75; b = 165;
        }

        setPixelColor(i, r, g, b);
    }
    show();
}

// -------------------------------------------------------------
// STATE 1: DIGITAL CLOCK - SINGLE RUNNING SECOND TICK
// -------------------------------------------------------------
void LedEffects::updateHomeAnimation(uint8_t seconds, const RgbColor& userColor) {
    uint8_t exactSecondLed = (seconds * NUM_LEDS) / 60;
    
    // Soft ambient level for other 15 LEDs (subtle optical ring glow)
    uint8_t dimR = (userColor.r > 0) ? (userColor.r * 22 / 100) : 10;
    uint8_t dimG = (userColor.g > 0) ? (userColor.g * 22 / 100) : 20;
    uint8_t dimB = (userColor.b > 0) ? (userColor.b * 22 / 100) : 45;

    for (int i = 0; i < NUM_LEDS; i++) {
        if (i == exactSecondLed) {
            setPixelColor(i, 255, 255, 255); // Brilliant white spotlight for current second
        } else {
            setPixelColor(i, dimR, dimG, dimB);
        }
    }
    show();
}

// -------------------------------------------------------------
// STATE 4: MACRO SLOTS
// -------------------------------------------------------------
void LedEffects::updateMacroMenuLeds(uint8_t activeSlot, RgbColor appColor) {
    uint8_t dimR = appColor.r * 35 / 100;
    uint8_t dimG = appColor.g * 35 / 100;
    uint8_t dimB = appColor.b * 35 / 100;

    for (int i = 0; i < NUM_LEDS; i++) {
        if (i == 15) {
            // Home Slot 16 (Red)
            if (activeSlot == 15) setPixelColor(i, 255, 30, 30);
            else setPixelColor(i, 120, 15, 15);
        } else if (i == activeSlot) {
            // Active Selected Macro (Bright Intense White)
            setPixelColor(i, 255, 255, 255);
        } else {
            // Inactive slots glow in app's signature profile color
            setPixelColor(i, dimR, dimG, dimB);
        }
    }
    show();
}

// -------------------------------------------------------------
// STATE 4b: PROFILE SELECT CAROUSEL
// -------------------------------------------------------------
void LedEffects::updateProfileSelectLeds(uint8_t profileIndex, uint8_t totalProfiles, RgbColor profileColor) {
    uint8_t activeCursor = profileIndex % NUM_LEDS;
    uint8_t dimR = profileColor.r * 35 / 100;
    uint8_t dimG = profileColor.g * 35 / 100;
    uint8_t dimB = profileColor.b * 35 / 100;

    for (int i = 0; i < NUM_LEDS; i++) {
        if (i == activeCursor) {
            setPixelColor(i, 255, 255, 255);
        } else {
            setPixelColor(i, dimR, dimG, dimB);
        }
    }
    show();
}

// -------------------------------------------------------------
// STATE 8: VOLUME METER GAUGE
// -------------------------------------------------------------
void LedEffects::updateVolumeLeds(uint8_t volumePercent, bool isMuted) {
    if (isMuted) {
        for (int i = 0; i < NUM_LEDS; i++) {
            setPixelColor(i, 240, 30, 30);
        }
        show();
        return;
    }

    uint8_t litCount = (volumePercent * NUM_LEDS) / 100;
    for (int i = 0; i < NUM_LEDS; i++) {
        if (i < litCount) {
            if (i >= 13) setPixelColor(i, 240, 30, 30);      // Red
            else if (i >= 9) setPixelColor(i, 240, 180, 20); // Yellow
            else setPixelColor(i, 10, 180, 220);             // Cyan
        } else {
            setPixelColor(i, 0, 0, 0);
        }
    }
    show();
}

// -------------------------------------------------------------
// STATE HOLD: MODE SWITCH PROGRESS
// -------------------------------------------------------------
void LedEffects::updateHoldModeSwitchLeds(uint8_t filledLeds, bool isMacroMode) {
    for (int i = 0; i < NUM_LEDS; i++) {
        if (i < filledLeds) {
            setPixelColor(i, 0, 234, 208); // Logitech Teal #00ead0
        } else {
            setPixelColor(i, 0, 0, 0);
        }
    }
    show();
}
