#pragma once

#include <stdint.h>
#include <stdbool.h>
#include "config.h"
#include "icons.h"
#include "led_effects.h"
#include "ble_transport.h"

struct MacroSlotData {
    char name[24];
    EssentialKnobIconId iconId;
    char actionCode[16];
};

struct DynamicSlotData {
    char name[32];
    uint8_t bitmap[72];
    bool hasCustomBitmap;
    uint8_t colorR;
    uint8_t colorG;
    uint8_t colorB;
    bool hasCustomColor;
};

struct AppProfileData {
    uint8_t profileId;
    char appName[32];
    char processName[32];
    uint16_t themeColorRgb565;
    RgbColor themeColorRgb;
    EssentialKnobIconId appIconId;
    MacroSlotData slots[NUM_MACRO_SLOTS]; // 15 macro slots
};

class SerialProtocol {
public:
    SerialProtocol();
    void begin(uint32_t baudRate = 115200);
    void update();

    // Outgoing Events to PC
    void sendMacroTriggered(uint8_t profileId, uint8_t slotId, const char* actionCode);
    void sendVolumeChange(uint8_t volumePercent);
    void sendMuteToggle(bool isMuted);
    void sendModeChange(EssentialKnobOperatingMode mode);
    void sendProfileSelected(uint8_t profileIndex);
    void sendHeartbeat();
    bool isBleConnected() const { return ble.isConnected(); }

    // Accessors for Received Data
    bool isTimeUpdated(uint8_t& outHours, uint8_t& outMinutes, uint8_t& outSeconds);
    bool isProfileUpdated();
    bool isCatalogueUpdated();
    const AppProfileData& getActiveProfile() const { return activeProfile; }
    bool isVolumeUpdated(uint8_t& outVol, bool& outMute);
    bool isDynamicMacroUpdated(uint8_t& outSlot);
    bool hasDynamicSlot(uint8_t slot) const { return (slot < 16) && (dynamicSlots[slot].hasCustomBitmap || dynamicSlots[slot].name[0] != '\0'); }
    const char* getDynamicSlotName(uint8_t slot) const { return (slot < 16) ? dynamicSlots[slot].name : ""; }
    const uint8_t* getDynamicSlotBitmap(uint8_t slot) const { return (slot < 16 && dynamicSlots[slot].hasCustomBitmap) ? dynamicSlots[slot].bitmap : nullptr; }
    RgbColor getDynamicSlotColor(uint8_t slot) const {
        if (slot < 16 && dynamicSlots[slot].hasCustomColor) {
            return {dynamicSlots[slot].colorR, dynamicSlots[slot].colorG, dynamicSlots[slot].colorB};
        }
        return {0, 234, 208};
    }
    bool isModeUpdated(EssentialKnobOperatingMode& outMode);
    bool isBrightnessUpdated(uint8_t& outBrightness);

    // Activated profile catalogue list (synced from PC/Extension)
    uint8_t getCatalogueCount() const { return catalogueCount > 0 ? catalogueCount : 1; }
    const char* getCatalogueName(uint8_t idx) const;
    EssentialKnobIconId getCatalogueIcon(uint8_t idx) const;
    const uint8_t* getCatalogueBitmap(uint8_t idx) const;
    RgbColor getCatalogueColor(uint8_t idx) const;
    uint8_t getActiveCatalogueIndex() const { return activeCatalogueIndex; }
    void selectCatalogueProfileLocal(uint8_t idx);

private:
    void sendLine(const char* line);
    void processLine(const char* line);
    void parseJsonMessage(const char* jsonStr);

    BleTransport ble;
    AppProfileData activeProfile;
    
    // Time from PC
    uint8_t pcHours;
    uint8_t pcMinutes;
    uint8_t pcSeconds;
    bool timeDirty;
    bool timeSynced;
    uint32_t lastHeartbeatTime;
    bool lastSerialOpen;
    bool profileDirty;
    bool catalogueDirty;
    bool volumeDirty;
    bool modeDirty;
    bool brightnessDirty;
    uint8_t pcVolume;
    bool pcMuted;
    EssentialKnobOperatingMode pcMode;
    uint8_t ledBrightness;

    // Activated App Catalogue (synced from Extension/Backend)
    uint8_t catalogueCount;
    uint8_t activeCatalogueIndex;
    char catalogueNames[60][24];
    EssentialKnobIconId catalogueIcons[60];
    RgbColor catalogueColors[60];
    uint8_t catalogueBitmaps[60][72];
    bool catalogueHasBitmap[60];

    DynamicSlotData dynamicSlots[16];
    bool dynamicMacroDirty;
    uint8_t dynamicUpdatedSlot;
    char rxBuffer[4096];
    uint16_t rxIndex;
};
