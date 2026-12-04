#pragma once

#include <stdint.h>
#include <stdbool.h>
#include "config.h"
#include "icons.h"

#ifdef ARDUINO
#include <Wire.h>
#include <Adafruit_GFX.h>
#if DISPLAY_TYPE == DISPLAY_DRIVER_SSD1306_I2C
#include <Adafruit_SSD1306.h>
#elif DISPLAY_TYPE == DISPLAY_DRIVER_SH1106_I2C
#include <Adafruit_SH110X.h>
#elif DISPLAY_TYPE == DISPLAY_DRIVER_GC9A01A_SPI
#include <SPI.h>
#include <Adafruit_GC9A01A.h>
#endif
#else
struct GFXfont;
#endif

class DisplayRenderer {
public:
    DisplayRenderer();
    void begin();
    
    // Core Rendering API
    void clear();
    void update();

    // Specific Screen Renderers
    void drawBootScreen(uint8_t animFrame);
    void drawHomeScreen(uint8_t hours, uint8_t minutes, uint8_t seconds, bool colonBlink);
    void drawMacroScreen(const char* appName, uint8_t activeSlot, const char* macroLabel, EssentialKnobIconId iconId, const uint8_t* customBitmap = nullptr, uint16_t themeColor = COLOR_WHITE);
    void drawProfileSelectScreen(uint8_t profileIndex, uint8_t totalProfiles, const char* profileName, EssentialKnobIconId iconId, const uint8_t* customBitmap = nullptr);
    void drawVolumeScreen(uint8_t volumePercent, bool isMuted);
    void drawModeSwitchScreen(bool isMacroMode, uint8_t filledLeds);

    // Pixel Art Drawing Utilities
    void drawPixelArtIcon24(int16_t x, int16_t y, const uint8_t* bitmap, uint16_t color = COLOR_WHITE, uint8_t scale = 1);
    
    // Text helpers
    void drawCenteredText(const char* text, int16_t y, uint16_t color = COLOR_WHITE, uint8_t textSize = 1);
    void drawCenteredTextWithFont(const char* text, int16_t yTop, const GFXfont* font, uint16_t color = COLOR_WHITE);
    void drawMarqueeText(const char* text, int16_t y, int16_t boxWidth, uint16_t color, int16_t scrollOffset, uint8_t textSize = 1);

private:
#ifdef ARDUINO
#if DISPLAY_TYPE == DISPLAY_DRIVER_SSD1306_I2C
    Adafruit_SSD1306* oled;
#elif DISPLAY_TYPE == DISPLAY_DRIVER_SH1106_I2C
    Adafruit_SH1106G* oled;
#elif DISPLAY_TYPE == DISPLAY_DRIVER_GC9A01A_SPI
    Adafruit_GC9A01A* tft;
#endif
#endif
    bool isOled;
};
