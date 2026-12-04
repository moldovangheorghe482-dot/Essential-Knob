#include "display_renderer.h"
#include "config.h"
#include "Orbitron_Bold_15pt7b.h"
#include "Orbitron_Bold_7pt7b.h"
#include "Orbitron_Bold_28pt7b.h"
#include <stdio.h>
#include <string.h>
#include <math.h>

#define OLED_WHITE 1

DisplayRenderer::DisplayRenderer() :
#ifdef ARDUINO
#if DISPLAY_IS_OLED
    oled(nullptr),
#elif DISPLAY_TYPE == DISPLAY_DRIVER_GC9A01A_SPI
    tft(nullptr),
#endif
#endif
    isOled(DISPLAY_IS_OLED)
{
}

void DisplayRenderer::begin() {
#ifdef ARDUINO
#if DISPLAY_TYPE == DISPLAY_DRIVER_SH1106_I2C
    Wire.begin(PIN_STEMMA_SDA, PIN_STEMMA_SCL, 400000);
    oled = new Adafruit_SH1106G(OLED_SCREEN_WIDTH, OLED_SCREEN_HEIGHT, &Wire, -1);
    if (oled->begin(OLED_I2C_ADDRESS, true)) {
        oled->clearDisplay();
        oled->setTextColor(OLED_WHITE);
        oled->display();
    }
#elif DISPLAY_TYPE == DISPLAY_DRIVER_SSD1306_I2C
    // Initialize I2C on QT Py side header (100 kHz for maximum OLED stability)
    Wire.begin(PIN_STEMMA_SDA, PIN_STEMMA_SCL, 100000);
    oled = new Adafruit_SSD1306(OLED_SCREEN_WIDTH, OLED_SCREEN_HEIGHT, &Wire, -1);
    bool ok = oled->begin(SSD1306_SWITCHCAPVCC, OLED_I2C_ADDRESS);
    if (!ok) {
        ok = oled->begin(SSD1306_SWITCHCAPVCC, 0x3D);
    }
    if (ok) {
        oled->clearDisplay();
        oled->setTextColor(OLED_WHITE);
        oled->display();
    }
#elif DISPLAY_TYPE == DISPLAY_DRIVER_GC9A01A_SPI
    tft = new Adafruit_GC9A01A(PIN_TFT_CS, PIN_TFT_DC, PIN_TFT_MOSI, PIN_TFT_SCLK, PIN_TFT_RST);
    tft->begin();
    tft->setRotation(0);
    tft->fillScreen(COLOR_BLACK);
#endif
#endif
}

void DisplayRenderer::clear() {
#ifdef ARDUINO
#if DISPLAY_IS_OLED
    if (oled) oled->clearDisplay();
#elif DISPLAY_TYPE == DISPLAY_DRIVER_GC9A01A_SPI
    if (tft) tft->fillScreen(COLOR_BLACK);
#endif
#endif
}

void DisplayRenderer::update() {
#ifdef ARDUINO
#if DISPLAY_IS_OLED
    if (oled) oled->display();
#elif DISPLAY_TYPE == DISPLAY_DRIVER_GC9A01A_SPI
    // TFT updates immediately per draw call
#endif
#endif
}

void DisplayRenderer::drawPixelArtIcon24(int16_t x, int16_t y, const uint8_t* bitmap, uint16_t color, uint8_t scale) {
#ifdef ARDUINO
    if (!bitmap) return;

    for (int8_t row = 0; row < 24; row++) {
        for (int8_t col = 0; col < 24; col++) {
            uint8_t byteIdx = row * 3 + (col / 8);
            uint8_t bitMask = 0x80 >> (col % 8);
            uint8_t b = pgm_read_byte(&bitmap[byteIdx]);

            if (b & bitMask) {
#if DISPLAY_IS_OLED
                if (oled) {
                    if (scale == 1) oled->drawPixel(x + col, y + row, OLED_WHITE);
                    else oled->fillRect(x + col * scale, y + row * scale, scale, scale, OLED_WHITE);
                }
#elif DISPLAY_TYPE == DISPLAY_DRIVER_GC9A01A_SPI
                if (tft) {
                    if (scale == 1) tft->drawPixel(x + col, y + row, color);
                    else tft->fillRect(x + col * scale, y + row * scale, scale, scale, color);
                }
#endif
            }
        }
    }
#endif
}

void DisplayRenderer::drawCenteredText(const char* text, int16_t y, uint16_t color, uint8_t textSize) {
#ifdef ARDUINO
    if (!text) return;
#if DISPLAY_IS_OLED
    if (!oled) return;
    oled->setTextSize(textSize);
    oled->setTextColor(OLED_WHITE);
    int16_t x1, y1;
    uint16_t w, h;
    oled->getTextBounds(text, 0, y, &x1, &y1, &w, &h);
    int16_t x = (OLED_SCREEN_WIDTH - w) / 2;
    if (x < 0) x = 0;
    oled->setCursor(x, y);
    oled->print(text);
#elif DISPLAY_TYPE == DISPLAY_DRIVER_GC9A01A_SPI
    if (!tft) return;
    tft->setTextSize(textSize);
    tft->setTextColor(color, COLOR_BLACK);
    int16_t x1, y1;
    uint16_t w, h;
    tft->getTextBounds(text, 0, y, &x1, &y1, &w, &h);
    int16_t x = (TFT_SCREEN_WIDTH - w) / 2;
    tft->setCursor(x, y);
    tft->print(text);
#endif
#endif
}

void DisplayRenderer::drawCenteredTextWithFont(const char* text, int16_t yTop, const GFXfont* font, uint16_t color) {
#ifdef ARDUINO
    if (!text) return;
#if DISPLAY_IS_OLED
    if (!oled) return;
    oled->setFont(font);
    oled->setTextSize(1);
    oled->setTextColor(OLED_WHITE);
    int16_t x1, y1;
    uint16_t w, h;
    oled->getTextBounds(text, 0, 0, &x1, &y1, &w, &h);
    int16_t x = ((int16_t)w < (OLED_SCREEN_WIDTH - 4)) ? (OLED_SCREEN_WIDTH - (int16_t)w) / 2 - x1 : 2 - x1;
    int16_t y = yTop - y1;
    oled->setCursor(x, y);
    oled->print(text);
    oled->setFont(NULL); // Reset to default font
#elif DISPLAY_TYPE == DISPLAY_DRIVER_GC9A01A_SPI
    if (!tft) return;
    tft->setFont(font);
    tft->setTextSize(1);
    tft->setTextColor(color);
    int16_t x1, y1;
    uint16_t w, h;
    tft->getTextBounds(text, 0, 0, &x1, &y1, &w, &h);
    int16_t x = (TFT_SCREEN_WIDTH - (int16_t)w) / 2 - x1;
    int16_t y = yTop - y1;
    tft->setCursor(x, y);
    tft->print(text);
    tft->setFont(NULL); // Reset to default font
#endif
#endif
}

void DisplayRenderer::drawMarqueeText(const char* text, int16_t y, int16_t boxWidth, uint16_t color, int16_t scrollOffset, uint8_t textSize) {
#ifdef ARDUINO
    if (!text) return;
    int16_t screenW = isOled ? OLED_SCREEN_WIDTH : TFT_SCREEN_WIDTH;
#if DISPLAY_IS_OLED
    if (!oled) return;
    oled->setTextSize(textSize);
    oled->setTextColor(OLED_WHITE);
    int16_t x1, y1;
    uint16_t w, h;
    oled->getTextBounds(text, 0, y, &x1, &y1, &w, &h);
    if (w <= boxWidth) {
        drawCenteredText(text, y, color, textSize);
    } else {
        int16_t startX = (screenW - boxWidth) / 2;
        int16_t renderX = startX - (scrollOffset % (w + 24));
        oled->setCursor(renderX, y);
        oled->print(text);
    }
#elif DISPLAY_TYPE == DISPLAY_DRIVER_GC9A01A_SPI
    drawCenteredText(text, y, color, textSize);
#endif
#endif
}

// -------------------------------------------------------------
// STATE 0: BOOT SCREEN
// STATE 0: BOOT SCREEN (INFINITY LOGO ONLY)
// -------------------------------------------------------------
static const uint8_t ICON_BOOT_INFINITY_24x24[72] PROGMEM = {
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x0F, 0x00, 0xF0, 0x0F, 0x00, 0xF0,
    0x30, 0xC3, 0x0C, 0x30, 0xC3, 0x0C, 0xC0, 0x30, 0x03, 0xC0, 0x30, 0x03,
    0xC0, 0x0C, 0x03, 0xC0, 0x0C, 0x03, 0x30, 0xC3, 0x0C, 0x30, 0xC3, 0x0C,
    0x0F, 0x00, 0xF0, 0x0F, 0x00, 0xF0, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00
};

void DisplayRenderer::drawBootScreen(uint8_t animFrame) {
    clear();
#if DISPLAY_IS_OLED
    // Centered 48x48 Infinity logo only (2x scale of 24x24 bitmap)
    drawPixelArtIcon24(40, 8, ICON_BOOT_INFINITY_24x24, COLOR_WHITE, 2);
    // Smooth left-to-right reveal wipe on first 12 frames (~420ms)
    if (animFrame < 12 && oled) {
        int16_t revealX = 40 + (int16_t)animFrame * 4;
        if (revealX < 88) {
            oled->fillRect(revealX, 8, 88 - revealX, 48, COLOR_BLACK);
        }
    }
#else
    // Centered 96x96 Infinity logo on 240x240 TFT
    drawPixelArtIcon24(72, 72, ICON_BOOT_INFINITY_24x24, COLOR_WHITE, 4);
#endif
    update();
}

// -------------------------------------------------------------
// STATE 1: DIGITAL CLOCK SCREEN
// -------------------------------------------------------------
void DisplayRenderer::drawHomeScreen(uint8_t hours, uint8_t minutes, uint8_t seconds, bool colonBlink) {
    clear();
    char timeStr[10];
    char secStr[10];
    snprintf(timeStr, sizeof(timeStr), "%02d:%02d", hours, minutes);
    snprintf(secStr, sizeof(secStr), ". %02d .", seconds);

#if DISPLAY_IS_OLED
    // Small top indicator dot
    if (oled) oled->fillCircle(64, 6, 2, OLED_WHITE);
    // Orbitron Bold 15pt for 08:44
    drawCenteredTextWithFont(timeStr, 18, &Orbitron_Bold_15pt7b, COLOR_WHITE);
    // Orbitron Bold 7pt for . 29 .
    drawCenteredTextWithFont(secStr, 48, &Orbitron_Bold_7pt7b, COLOR_WHITE);
#else
    // 240x240 TFT
    if (tft) tft->fillCircle(120, 35, 3, COLOR_WHITE);
    drawCenteredTextWithFont(timeStr, 75, &Orbitron_Bold_28pt7b, COLOR_WHITE);
    drawCenteredTextWithFont(secStr, 155, &Orbitron_Bold_15pt7b, COLOR_WHITE);
#endif
    update();
}

// -------------------------------------------------------------
// STATE 4: MACRO MENU SCREEN
// -------------------------------------------------------------
void DisplayRenderer::drawMacroScreen(const char* appName, uint8_t activeSlot, const char* macroLabel, EssentialKnobIconId iconId, const uint8_t* customBitmap, uint16_t themeColor) {
    clear();
    const uint8_t* icon = customBitmap ? customBitmap : getIconBitmap(iconId);

#if DISPLAY_IS_OLED
    // Exact 1:1 typography parity with Digital Twin: Orbitron Bold
    drawCenteredTextWithFont(appName ? appName : "APP", 2, &Orbitron_Bold_7pt7b, COLOR_WHITE);
    drawPixelArtIcon24(52, 19, icon, COLOR_WHITE, 1);
    drawCenteredTextWithFont(macroLabel ? macroLabel : "MACRO", 48, &Orbitron_Bold_7pt7b, COLOR_WHITE);
#else
    drawCenteredTextWithFont(appName ? appName : "APP", 40, &Orbitron_Bold_7pt7b, COLOR_LIGHT_GRAY);
    drawPixelArtIcon24(96, 75, icon, themeColor, 2);
    drawCenteredTextWithFont(macroLabel ? macroLabel : "MACRO", 145, &Orbitron_Bold_15pt7b, COLOR_WHITE);
#endif
    update();
}

// -------------------------------------------------------------
// STATE 4b: PROFILE SELECT CAROUSEL
// -------------------------------------------------------------
void DisplayRenderer::drawProfileSelectScreen(uint8_t profileIndex, uint8_t totalProfiles, const char* profileName, EssentialKnobIconId iconId, const uint8_t* customBitmap) {
    clear();
    char headerStr[20];
    snprintf(headerStr, sizeof(headerStr), "PROFILE %02d/%02d", profileIndex + 1, totalProfiles);
    const uint8_t* icon = customBitmap ? customBitmap : getIconBitmap(iconId);

#if DISPLAY_IS_OLED
    drawCenteredTextWithFont(headerStr, 2, &Orbitron_Bold_7pt7b, COLOR_WHITE);
    drawPixelArtIcon24(52, 19, icon, COLOR_WHITE, 1);
    drawCenteredTextWithFont(profileName ? profileName : "PROFILE", 48, &Orbitron_Bold_7pt7b, COLOR_WHITE);
#else
    drawCenteredTextWithFont(headerStr, 40, &Orbitron_Bold_7pt7b, COLOR_LIGHT_GRAY);
    drawPixelArtIcon24(96, 75, icon, COLOR_WHITE, 2);
    drawCenteredTextWithFont(profileName ? profileName : "PROFILE", 145, &Orbitron_Bold_15pt7b, COLOR_WHITE);
#endif
    update();
}

// -------------------------------------------------------------
// STATE 8: VOLUME SCREEN
// -------------------------------------------------------------
void DisplayRenderer::drawVolumeScreen(uint8_t volumePercent, bool isMuted) {
    clear();
    char volStr[10];
    snprintf(volStr, sizeof(volStr), "%d%%", volumePercent);
    const uint8_t* icon = getIconBitmap(isMuted ? ICON_ID_VOLUME_X : ICON_ID_VOLUME_2);

#if DISPLAY_IS_OLED
    drawPixelArtIcon24(52, 2, icon, COLOR_WHITE, 1);
    if (isMuted) {
        drawCenteredTextWithFont("MUTED", 28, &Orbitron_Bold_15pt7b, COLOR_WHITE);
    } else {
        drawCenteredTextWithFont(volStr, 28, &Orbitron_Bold_15pt7b, COLOR_WHITE);
    }
    drawCenteredTextWithFont(isMuted ? ". MUTED ." : ". VOLUME .", 51, &Orbitron_Bold_7pt7b, COLOR_WHITE);
#else
    drawPixelArtIcon24(96, 35, icon, isMuted ? COLOR_RED : COLOR_CYAN, 2);
    if (isMuted) {
        drawCenteredTextWithFont("MUTED", 95, &Orbitron_Bold_28pt7b, COLOR_WHITE);
    } else {
        drawCenteredTextWithFont(volStr, 95, &Orbitron_Bold_28pt7b, COLOR_WHITE);
    }
    drawCenteredTextWithFont(isMuted ? ". MUTED ." : ". VOLUME .", 165, &Orbitron_Bold_7pt7b, COLOR_CYAN);
#endif
    update();
}

// -------------------------------------------------------------
// STATE HOLD: MODE SWITCH CHARGING
// -------------------------------------------------------------
void DisplayRenderer::drawModeSwitchScreen(bool isMacroMode, uint8_t filledLeds) {
    clear();
    const uint8_t* icon = getIconBitmap(isMacroMode ? ICON_ID_BRIEFCASE : ICON_ID_CLOCK);

#if DISPLAY_IS_OLED
    drawPixelArtIcon24(52, 4, icon, COLOR_WHITE, 1);
    drawCenteredText(isMacroMode ? "MACRO MODE" : "CLOCK MODE", 34, COLOR_WHITE, 1);
    drawCenteredText(isMacroMode ? "16 MACROS READY" : "STANDBY TIME", 50, COLOR_WHITE, 1);
#else
    drawPixelArtIcon24(96, 45, icon, COLOR_ACCENT_BLUE, 2);
    drawCenteredText(isMacroMode ? "MACRO MODE" : "CLOCK MODE", 125, COLOR_WHITE, 2);
    drawCenteredText(isMacroMode ? "16 MACROS READY" : "STANDBY TIME", 165, COLOR_LIGHT_GRAY, 1);
#endif
    update();
}
