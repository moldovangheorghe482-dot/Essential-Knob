#pragma once

#include <stdint.h>
#include <stdbool.h>
#include "config.h"

#ifdef ARDUINO
#include <Adafruit_NeoPixel.h>
#endif

struct RgbColor {
    uint8_t r;
    uint8_t g;
    uint8_t b;
};

class LedEffects {
public:
    LedEffects();
    void begin();
    void clear();
    void show();

    void setPixelColor(uint8_t index, uint8_t r, uint8_t g, uint8_t b);
    void setAllColor(uint8_t r, uint8_t g, uint8_t b);
    void setBrightness(uint8_t brightness);
    void setOnboardStatusColor(uint8_t r, uint8_t g, uint8_t b);

    // State Specific LED Effects
    void updateBootAnimation(uint32_t frame);
    void updateHomeAnimation(uint8_t seconds, const RgbColor& userColor);
    void updateMacroMenuLeds(uint8_t activeSlot, RgbColor appColor);
    void updateProfileSelectLeds(uint8_t profileIndex, uint8_t totalProfiles, RgbColor profileColor);
    void updateVolumeLeds(uint8_t volumePercent, bool isMuted);
    void updateHoldModeSwitchLeds(uint8_t filledLeds, bool isMacroMode);

private:
#ifdef ARDUINO
    Adafruit_NeoPixel* ringStrip;
    Adafruit_NeoPixel* onboardPixel;
#endif
    uint8_t globalBrightness;
    RgbColor ledBuffer[NUM_LEDS];
};
