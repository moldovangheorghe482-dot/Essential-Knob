#include "serial_protocol.h"
#include "config.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#ifdef ARDUINO
#include <Arduino.h>
#include <ArduinoJson.h>
#if defined(ESP32)
#include "soc/rtc_cntl_reg.h"
#endif
#endif

static void decodeHexBitmap(const char* hexStr, uint8_t* outBytes, bool& outHasBitmap) {
    if (hexStr && strlen(hexStr) >= 144) {
        for (int b = 0; b < 72; b++) {
            char byteChars[3] = {hexStr[b * 2], hexStr[b * 2 + 1], '\0'};
            outBytes[b] = (uint8_t)strtoul(byteChars, nullptr, 16);
        }
        outHasBitmap = true;
    } else {
        outHasBitmap = false;
    }
}

static void parseHexColor(const char* hexStr, uint8_t& r, uint8_t& g, uint8_t& b) {
    if (hexStr && hexStr[0] == '#' && strlen(hexStr) >= 7) {
        uint32_t val = (uint32_t)strtoul(hexStr + 1, nullptr, 16);
        r = (val >> 16) & 0xFF;
        g = (val >> 8) & 0xFF;
        b = val & 0xFF;
    }
}

static uint16_t rgbTo565(uint8_t r, uint8_t g, uint8_t b) {
    return ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3);
}

// Default fallback profile for Chrome
static void loadDefaultChromeProfile(AppProfileData& profile) {
    profile.profileId = 1;
    strncpy(profile.appName, "Google Chrome", sizeof(profile.appName));
    strncpy(profile.processName, "chrome.exe", sizeof(profile.processName));
    profile.themeColorRgb = {66, 133, 244};
    profile.themeColorRgb565 = rgbTo565(66, 133, 244);
    profile.appIconId = ICON_ID_BRIEFCASE;

    const char* defaultNames[NUM_MACRO_SLOTS] = {
        "New Tab", "Close Tab", "Reopen Tab", "Next Tab", "Prev Tab",
        "Bookmark", "Refresh", "DevTools", "History", "Downloads",
        "Zoom In", "Zoom Out", "Search Page", "Copy URL", "Mute Tab"
    };
    EssentialKnobIconId defaultIcons[NUM_MACRO_SLOTS] = {
        ICON_ID_BRIEFCASE, ICON_ID_VOLUME_X, ICON_ID_CLOCK, ICON_ID_PLAY, ICON_ID_PAUSE,
        ICON_ID_BOOKMARK, ICON_ID_REPEAT, ICON_ID_CODE, ICON_ID_CLOCK, ICON_ID_TERMINAL,
        ICON_ID_ZAP, ICON_ID_ZAP, ICON_ID_SEARCH, ICON_ID_FOLDER, ICON_ID_VOLUME_X
    };

    for (uint8_t i = 0; i < NUM_MACRO_SLOTS; i++) {
        strncpy(profile.slots[i].name, defaultNames[i], sizeof(profile.slots[i].name));
        profile.slots[i].iconId = defaultIcons[i];
        snprintf(profile.slots[i].actionCode, sizeof(profile.slots[i].actionCode), "ACT_%d", i + 1);
    }
}

SerialProtocol::SerialProtocol() :
    pcHours(12), pcMinutes(0), pcSeconds(0),
    timeDirty(false), timeSynced(false), lastHeartbeatTime(0), lastSerialOpen(false),
    profileDirty(false), catalogueDirty(false),
    volumeDirty(false), modeDirty(false), brightnessDirty(false),
    pcVolume(50), pcMuted(false), pcMode(MODE_WORK), ledBrightness(128),
    catalogueCount(1), activeCatalogueIndex(0),
    dynamicMacroDirty(false), dynamicUpdatedSlot(0), rxIndex(0)
{
    memset(dynamicSlots, 0, sizeof(dynamicSlots));
    memset(catalogueNames, 0, sizeof(catalogueNames));
    memset(catalogueBitmaps, 0, sizeof(catalogueBitmaps));
    memset(catalogueHasBitmap, 0, sizeof(catalogueHasBitmap));
    loadDefaultChromeProfile(activeProfile);

    // Default initial activated profile matches Extension's default [Google Chrome]
    strncpy(catalogueNames[0], "Google Chrome", sizeof(catalogueNames[0]) - 1);
    catalogueIcons[0] = ICON_ID_BRIEFCASE;
    catalogueColors[0] = {66, 133, 244};
    for (uint8_t i = 1; i < 60; i++) {
        catalogueIcons[i] = ICON_ID_BRIEFCASE;
        catalogueColors[i] = {0, 234, 208};
    }
}

void SerialProtocol::begin(uint32_t baudRate) {
#ifdef ARDUINO
#if defined(ESP32)
    Serial.setRxBufferSize(8192);
#endif
    Serial.begin(baudRate);
    ble.begin(ESSENTIAL_KNOB_BLE_NAME);
    lastSerialOpen = (bool)Serial;
    sendHeartbeat();
    lastHeartbeatTime = millis();
#endif
}

void SerialProtocol::sendLine(const char* line) {
#ifdef ARDUINO
    if (!line || line[0] == '\0') return;
    Serial.println(line);
    if (ble.isConnected()) {
        ble.sendLine(line);
    }
#endif
}

void SerialProtocol::update() {
#ifdef ARDUINO
    while (Serial.available() > 0) {
        char ch = (char)Serial.read();
        if (ch == '\n' || ch == '\r') {
            if (rxIndex > 0) {
                rxBuffer[rxIndex] = '\0';
                processLine(rxBuffer);
                rxIndex = 0;
            }
        } else {
            if (rxIndex < (sizeof(rxBuffer) - 1)) {
                rxBuffer[rxIndex++] = ch;
            }
        }
    }

    ble.update();
    if (ble.isEnabled()) {
        static char bleLine[4096];
        while (ble.popLine(bleLine, sizeof(bleLine))) {
            processLine(bleLine);
        }
    }

    uint32_t now = millis();
    bool serialOpen = (bool)Serial;
    if ((serialOpen && !lastSerialOpen) || ble.consumeJustConnected()) {
        sendHeartbeat();
        lastHeartbeatTime = now;
    }
    lastSerialOpen = serialOpen;

    if (!timeSynced && (now - lastHeartbeatTime >= 1500)) {
        sendHeartbeat();
        lastHeartbeatTime = now;
    }
#endif
}

void SerialProtocol::processLine(const char* line) {
    if (line[0] == '{') {
        parseJsonMessage(line);
    }
}

void SerialProtocol::parseJsonMessage(const char* jsonStr) {
#ifdef ARDUINO
    JsonDocument doc;
    DeserializationError error = deserializeJson(doc, jsonStr);
    if (error) return;

    const char* type = doc["type"] | "";

    if (strcmp(type, "sync_time") == 0) {
        pcHours = (uint8_t)((doc["h"] | 12) % 24);
        pcMinutes = (uint8_t)((doc["m"] | 0) % 60);
        pcSeconds = (uint8_t)((doc["s"] | 0) % 60);
        timeDirty = true;
        timeSynced = true;
    } else if (strcmp(type, "set_catalogue_clear") == 0) {
        catalogueCount = 0;
        memset(catalogueHasBitmap, 0, sizeof(catalogueHasBitmap));
        catalogueDirty = true;
    } else if (strcmp(type, "set_catalogue_item") == 0) {
        uint8_t idx = doc["index"] | 0;
        if (idx < 60) {
            const char* name = doc["name"] | "App";
            strncpy(catalogueNames[idx], name, sizeof(catalogueNames[idx]) - 1);
            catalogueNames[idx][sizeof(catalogueNames[idx]) - 1] = '\0';
            uint8_t r = doc["r"] | 0;
            uint8_t g = doc["g"] | 234;
            uint8_t b = doc["b"] | 208;
            if (doc["color"].is<JsonArray>()) {
                r = doc["color"][0] | r;
                g = doc["color"][1] | g;
                b = doc["color"][2] | b;
            }
            catalogueColors[idx] = {r, g, b};
            catalogueIcons[idx] = (EssentialKnobIconId)(doc["icon"] | 0);
            const char* bmpHex = doc["bitmap"] | "";
            decodeHexBitmap(bmpHex, catalogueBitmaps[idx], catalogueHasBitmap[idx]);
            if (idx + 1 > catalogueCount) {
                catalogueCount = idx + 1;
            }
            if (doc["active"] | false) {
                activeCatalogueIndex = idx;
            }
            catalogueDirty = true;
        }
    } else if (strcmp(type, "set_catalogue") == 0) {
        JsonArray arr = doc["profiles"].as<JsonArray>();
        uint8_t idx = 0;
        memset(catalogueHasBitmap, 0, sizeof(catalogueHasBitmap));
        for (JsonObject item : arr) {
            if (idx >= 60) break;
            const char* name = item["name"] | "App";
            strncpy(catalogueNames[idx], name, sizeof(catalogueNames[idx]) - 1);
            catalogueNames[idx][sizeof(catalogueNames[idx]) - 1] = '\0';
            uint8_t r = 0, g = 234, b = 208;
            if (item["color"].is<JsonArray>()) {
                r = item["color"][0] | 0;
                g = item["color"][1] | 234;
                b = item["color"][2] | 208;
            } else if (item["color"].is<const char*>()) {
                parseHexColor(item["color"] | "#00ead0", r, g, b);
            }
            catalogueColors[idx] = {r, g, b};
            const char* bmpHex = item["bitmap"] | "";
            decodeHexBitmap(bmpHex, catalogueBitmaps[idx], catalogueHasBitmap[idx]);
            idx++;
        }
        if (idx > 0) {
            catalogueCount = idx;
            if (activeCatalogueIndex >= catalogueCount) {
                activeCatalogueIndex = 0;
            }
            catalogueDirty = true;
        }
    } else if (strcmp(type, "set_active_profile") == 0) {
        // Clear previous profile's dynamic slot bitmaps/names
        memset(dynamicSlots, 0, sizeof(dynamicSlots));

        activeProfile.profileId = doc["id"] | 1;
        const char* pName = doc["name"] | "App";
        strncpy(activeProfile.appName, pName, sizeof(activeProfile.appName) - 1);
        activeProfile.appName[sizeof(activeProfile.appName) - 1] = '\0';
        strncpy(activeProfile.processName, doc["process"] | "", sizeof(activeProfile.processName) - 1);
        activeProfile.processName[sizeof(activeProfile.processName) - 1] = '\0';
        activeProfile.appIconId = (EssentialKnobIconId)(doc["icon"] | 0);

        uint8_t r = 0, g = 200, b = 255;
        if (doc["color"].is<JsonArray>()) {
            r = doc["color"][0] | 0;
            g = doc["color"][1] | 200;
            b = doc["color"][2] | 255;
        } else if (doc["color"].is<const char*>()) {
            parseHexColor(doc["color"] | "#00c8ff", r, g, b);
        }
        activeProfile.themeColorRgb = {r, g, b};
        activeProfile.themeColorRgb565 = rgbTo565(r, g, b);

        // Sync activeCatalogueIndex by name if found
        for (uint8_t c = 0; c < catalogueCount; c++) {
            if (strcasecmp(catalogueNames[c], activeProfile.appName) == 0) {
                activeCatalogueIndex = c;
                break;
            }
        }

        JsonArray slotsArr = doc["slots"].as<JsonArray>();
        uint8_t sIdx = 0;
        for (JsonObject slotObj : slotsArr) {
            if (sIdx >= NUM_MACRO_SLOTS) break;
            const char* sName = slotObj["label"] | (slotObj["name"] | "Macro");
            const char* sAct = slotObj["action"] | (slotObj["shortcut"] | "");
            strncpy(activeProfile.slots[sIdx].name, sName, sizeof(activeProfile.slots[sIdx].name) - 1);
            activeProfile.slots[sIdx].name[sizeof(activeProfile.slots[sIdx].name) - 1] = '\0';
            activeProfile.slots[sIdx].iconId = (EssentialKnobIconId)(slotObj["icon"] | 0);
            strncpy(activeProfile.slots[sIdx].actionCode, sAct, sizeof(activeProfile.slots[sIdx].actionCode) - 1);
            activeProfile.slots[sIdx].actionCode[sizeof(activeProfile.slots[sIdx].actionCode) - 1] = '\0';
            sIdx++;
        }
        profileDirty = true;
    } else if (strcmp(type, "set_volume") == 0) {
        pcVolume = doc["vol"] | 50;
        pcMuted = doc["muted"] | false;
        volumeDirty = true;
    } else if (strcmp(type, "set_mode") == 0) {
        pcMode = MODE_WORK;
        modeDirty = true;
    } else if (strcmp(type, "set_brightness") == 0 || strcmp(type, "set_halo") == 0) {
        int pct = -1;
        if (doc["brightness"].is<int>()) {
            pct = doc["brightness"].as<int>();
        } else if (doc["halo"].is<JsonObject>() && doc["halo"]["brightness"].is<int>()) {
            pct = doc["halo"]["brightness"].as<int>();
        }
        if (pct >= 0) {
            if (pct > 100) pct = 100;
            ledBrightness = (uint8_t)((pct * 255) / 100);
            brightnessDirty = true;
        }
    } else if (strcmp(type, "live_macro") == 0) {
        uint8_t slot = doc["slot"] | 0;
        if (slot < 16) {
            const char* name = doc["name"] | "";
            strncpy(dynamicSlots[slot].name, name, sizeof(dynamicSlots[slot].name) - 1);
            dynamicSlots[slot].name[sizeof(dynamicSlots[slot].name) - 1] = '\0';

            const char* bmpHex = doc["bitmap"] | "";
            decodeHexBitmap(bmpHex, dynamicSlots[slot].bitmap, dynamicSlots[slot].hasCustomBitmap);

            if (doc["color"].is<JsonArray>()) {
                dynamicSlots[slot].colorR = doc["color"][0] | 0;
                dynamicSlots[slot].colorG = doc["color"][1] | 234;
                dynamicSlots[slot].colorB = doc["color"][2] | 208;
                dynamicSlots[slot].hasCustomColor = true;
            }

            dynamicUpdatedSlot = slot;
            dynamicMacroDirty = true;
        }
    } else if (strcmp(type, "reboot_bootloader") == 0 || strcmp(type, "enter_bootloader") == 0) {
#if defined(ESP32)
        Serial.println("{\"type\":\"bootloader_ack\",\"status\":\"entering_rom_bootloader\"}");
        Serial.flush();
        delay(100);
        #if defined(RTC_CNTL_FORCE_DOWNLOAD_BOOT) && defined(RTC_CNTL_OPTION1_REG)
        REG_WRITE(RTC_CNTL_OPTION1_REG, RTC_CNTL_FORCE_DOWNLOAD_BOOT);
        #endif
        esp_restart();
#endif
    }
#endif
}

void SerialProtocol::selectCatalogueProfileLocal(uint8_t idx) {
    if (idx >= getCatalogueCount()) return;
    activeCatalogueIndex = idx;
    memset(dynamicSlots, 0, sizeof(dynamicSlots));
    strncpy(activeProfile.appName, catalogueNames[idx], sizeof(activeProfile.appName) - 1);
    activeProfile.appName[sizeof(activeProfile.appName) - 1] = '\0';
    activeProfile.themeColorRgb = catalogueColors[idx];
    activeProfile.themeColorRgb565 = rgbTo565(catalogueColors[idx].r, catalogueColors[idx].g, catalogueColors[idx].b);
    profileDirty = true;
}

void SerialProtocol::sendMacroTriggered(uint8_t profileId, uint8_t slotId, const char* actionCode) {
#ifdef ARDUINO
    char buf[192];
    bool hidHandled = ((ESSENTIAL_KNOB_HAS_USB_HID != 0) && (bool)Serial) || ble.isHidReady();
    snprintf(buf, sizeof(buf),
        "{\"type\":\"macro_trigger\",\"profile\":%d,\"slot\":%d,\"action\":\"%s\",\"usb_hid\":%s,\"ble_hid\":%s,\"transport\":\"%s\"}",
        profileId, slotId, actionCode ? actionCode : "",
        hidHandled ? "true" : "false",
        ble.isHidReady() ? "true" : "false",
        ble.isConnected() ? "ble" : "usb");
    sendLine(buf);
#endif
}

void SerialProtocol::sendVolumeChange(uint8_t volumePercent) {
#ifdef ARDUINO
    char buf[64];
    snprintf(buf, sizeof(buf), "{\"type\":\"volume_change\",\"vol\":%d}", volumePercent);
    sendLine(buf);
#endif
}

void SerialProtocol::sendMuteToggle(bool isMuted) {
#ifdef ARDUINO
    char buf[64];
    snprintf(buf, sizeof(buf), "{\"type\":\"mute_toggle\",\"muted\":%s}", isMuted ? "true" : "false");
    sendLine(buf);
#endif
}

void SerialProtocol::sendModeChange(EssentialKnobOperatingMode mode) {
#ifdef ARDUINO
    (void)mode;
    sendLine("{\"type\":\"mode_change\",\"mode\":\"work\"}");
#endif
}

void SerialProtocol::sendProfileSelected(uint8_t profileIndex) {
#ifdef ARDUINO
    char buf[128];
    snprintf(buf, sizeof(buf), "{\"type\":\"profile_selected\",\"index\":%d,\"name\":\"%s\"}",
        profileIndex, getCatalogueName(profileIndex));
    sendLine(buf);
#endif
}

void SerialProtocol::sendHeartbeat() {
#ifdef ARDUINO
    char buf[224];
    snprintf(buf, sizeof(buf),
        "{\"type\":\"heartbeat\",\"version\":\"%s\",\"usb_hid\":%s,\"ble\":%s,\"ble_connected\":%s,\"uptime_ms\":%lu,\"time_synced\":%s,\"status\":\"ready\"}",
        ESSENTIAL_KNOB_VERSION,
        ESSENTIAL_KNOB_HAS_USB_HID ? "true" : "false",
        ble.isEnabled() ? "true" : "false",
        ble.isConnected() ? "true" : "false",
        (unsigned long)millis(),
        timeSynced ? "true" : "false");
    sendLine(buf);
#endif
}

bool SerialProtocol::isTimeUpdated(uint8_t& outHours, uint8_t& outMinutes, uint8_t& outSeconds) {
    if (timeDirty) {
        outHours = pcHours;
        outMinutes = pcMinutes;
        outSeconds = pcSeconds;
        timeDirty = false;
        return true;
    }
    return false;
}

bool SerialProtocol::isProfileUpdated() {
    if (profileDirty) {
        profileDirty = false;
        return true;
    }
    return false;
}

bool SerialProtocol::isCatalogueUpdated() {
    if (catalogueDirty) {
        catalogueDirty = false;
        return true;
    }
    return false;
}

bool SerialProtocol::isVolumeUpdated(uint8_t& outVol, bool& outMute) {
    if (volumeDirty) {
        outVol = pcVolume;
        outMute = pcMuted;
        volumeDirty = false;
        return true;
    }
    return false;
}

bool SerialProtocol::isDynamicMacroUpdated(uint8_t& outSlot) {
    if (dynamicMacroDirty) {
        outSlot = dynamicUpdatedSlot;
        dynamicMacroDirty = false;
        return true;
    }
    return false;
}

bool SerialProtocol::isModeUpdated(EssentialKnobOperatingMode& outMode) {
    if (modeDirty) {
        outMode = pcMode;
        modeDirty = false;
        return true;
    }
    return false;
}

bool SerialProtocol::isBrightnessUpdated(uint8_t& outBrightness) {
    if (brightnessDirty) {
        outBrightness = ledBrightness;
        brightnessDirty = false;
        return true;
    }
    return false;
}

const char* SerialProtocol::getCatalogueName(uint8_t idx) const {
    if (idx >= getCatalogueCount()) return "App";
    return catalogueNames[idx][0] ? catalogueNames[idx] : "App";
}

EssentialKnobIconId SerialProtocol::getCatalogueIcon(uint8_t idx) const {
    if (idx >= getCatalogueCount()) return ICON_ID_BRIEFCASE;
    return catalogueIcons[idx];
}

const uint8_t* SerialProtocol::getCatalogueBitmap(uint8_t idx) const {
    if (idx >= getCatalogueCount()) return nullptr;
    return catalogueHasBitmap[idx] ? catalogueBitmaps[idx] : nullptr;
}

RgbColor SerialProtocol::getCatalogueColor(uint8_t idx) const {
    if (idx >= getCatalogueCount()) return {0, 234, 208};
    return catalogueColors[idx];
}
