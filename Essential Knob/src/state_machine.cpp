#include "state_machine.h"
#include <string.h>

#ifdef ARDUINO
#include <Arduino.h>
#else
static uint32_t millis() { return 0; }
#endif

StateMachine::StateMachine() :
    currentState(STATE_BOOT),
    previousState(STATE_HOME),
    currentMode(MODE_WORK),
    targetMacroOnHold(true),
    hours(12), minutes(0), seconds(0),
    lastSecondTick(0), bootStartTime(0), stateEnterTime(0), animFrame(0),
    currentMacroSlot(0), selectedProfileIndex(0),
    currentVolume(50), currentMuted(false),
    holdFilledLeds(0), lastHoldRenderedLeds(255),
    lastAnimDrawTime(0), displayDirty(true)
{
}

void StateMachine::begin() {
    bootStartTime = millis();
    lastSecondTick = millis();
    stateEnterTime = millis();

    // 1. Initialize Subsystems
    input.begin(PIN_ENCODER_A, PIN_ENCODER_B, PIN_ENCODER_BTN);
    display.begin();
    leds.begin();
    serial.begin(115200);
    hid.begin();

    // Boot animation: Infinity logo + Dual-Comet Teal/Cyan LED ring
    display.drawBootScreen(0);
    leds.updateBootAnimation(0);
    lastAnimDrawTime = millis();
    displayDirty = false;
}

void StateMachine::changeState(EssentialKnobState newState) {
    previousState = currentState;
    currentState = newState;
    stateEnterTime = millis();
    lastHoldRenderedLeds = 255;
    displayDirty = true;
    input.resetPosition();
}

void StateMachine::update() {
    uint32_t now = millis();
    animFrame++;

    // 1. Clock Tick: Advance seconds locally (even without active serial sync)
    if (now - lastSecondTick >= 1000) {
        lastSecondTick = now;
        seconds++;
        if (seconds >= 60) {
            seconds = 0;
            minutes++;
            if (minutes >= 60) {
                minutes = 0;
                hours = (hours + 1) % 24;
            }
        }
        if (currentState == STATE_HOME) {
            displayDirty = true;
        }
    }

    // 2. Poll Hardware Inputs & USB Serial Bridge
    serial.update();
    input.update();

    // 3. Process Inbound Serial Updates
    uint8_t syncH, syncM, syncS;
    if (serial.isTimeUpdated(syncH, syncM, syncS)) {
        hours = syncH;
        minutes = syncM;
        seconds = syncS;
        lastSecondTick = now;
        if (currentState == STATE_HOME) {
            displayDirty = true;
        }
    }

    if (serial.isProfileUpdated()) {
        if (currentState == STATE_MACRO_MENU || currentState == STATE_HOME) {
            displayDirty = true;
        }
    }

    if (serial.isCatalogueUpdated()) {
        uint8_t cnt = serial.getCatalogueCount();
        if (selectedProfileIndex >= cnt) {
            selectedProfileIndex = 0;
        }
        if (currentState == STATE_PROFILE_SELECT) {
            displayDirty = true;
        }
    }

    EssentialKnobOperatingMode syncMode;
    if (serial.isModeUpdated(syncMode)) {
        currentMode = syncMode;
    }

    uint8_t syncBrightness = 200;
    if (serial.isBrightnessUpdated(syncBrightness)) {
        leds.setBrightness(syncBrightness);
    }

    // Dynamic Live Macro Hardware Sync (Real-time updates from companion app)
    uint8_t dynSlot = 0;
    if (serial.isDynamicMacroUpdated(dynSlot)) {
        if (currentState == STATE_MACRO_MENU && currentMacroSlot == dynSlot) {
            displayDirty = true;
        }
    }

    // 4. Dispatch Current State Handler
    switch (currentState) {
        case STATE_BOOT:             handleStateBoot(); break;
        case STATE_HOME:             handleStateHome(); break;
        case STATE_MACRO_MENU:       handleStateMacroMenu(); break;
        case STATE_PROFILE_SELECT:   handleStateProfileSelect(); break;
        case STATE_VOLUME_MODE:      handleStateHome(); break;
        case STATE_HOLD_MODE_SWITCH: handleStateHoldModeSwitch(); break;
        default:                     handleStateHome(); break;
    }
}

// -------------------------------------------------------------
// STATE 0: BOOT HANDLER
// -------------------------------------------------------------
void StateMachine::handleStateBoot() {
    uint32_t now = millis();
    uint32_t elapsed = now - bootStartTime;

    if (now - lastAnimDrawTime >= 35) {
        lastAnimDrawTime = now;
        if (animFrame <= 14) {
            display.drawBootScreen((uint8_t)animFrame);
        }
        leds.updateBootAnimation(animFrame);
    }

    if (elapsed >= 2000) {
        changeState(STATE_HOME);
    }
}

// -------------------------------------------------------------
// STATE 1: HOME (PURE CLOCK SCREEN)
// -------------------------------------------------------------
void StateMachine::handleStateHome() {
    ButtonEvent btn = input.getButtonEvent();
    
    // Hold to toggle Mode
    if (btn == BTN_EVENT_HOLD_START || btn == BTN_EVENT_HOLDING) {
        targetMacroOnHold = true;
        changeState(STATE_HOLD_MODE_SWITCH);
        return;
    }

    // Single Click -> Go to Macro Menu (State 4)
    if (btn == BTN_EVENT_SINGLE_CLICK || btn == BTN_EVENT_DOUBLE_CLICK) {
        currentMacroSlot = 0;
        changeState(STATE_MACRO_MENU);
        return;
    }

    if (displayDirty) {
        displayDirty = false;
        display.drawHomeScreen(hours, minutes, seconds, (seconds % 2 == 0));
        leds.updateHomeAnimation(seconds, serial.getActiveProfile().themeColorRgb);
    }
}

// -------------------------------------------------------------
// STATE 4: MACRO MENU
// -------------------------------------------------------------
void StateMachine::handleStateMacroMenu() {
    int8_t delta = input.getRotationDelta();
    if (delta != 0) {
        // Rotate between 0 and 15 (modulo handles fast turns cleanly)
        int16_t nextSlot = ((int16_t)currentMacroSlot + delta) % 16;
        if (nextSlot < 0) nextSlot += 16;
        currentMacroSlot = (uint8_t)nextSlot;
        displayDirty = true;
    }

    ButtonEvent btn = input.getButtonEvent();

    if (btn == BTN_EVENT_HOLD_START || btn == BTN_EVENT_HOLDING) {
        targetMacroOnHold = false;
        changeState(STATE_HOLD_MODE_SWITCH);
        return;
    }

    if (btn == BTN_EVENT_DOUBLE_CLICK) {
        // Open Profile Carousel on double click in Macro Mode
        uint8_t cnt = serial.getCatalogueCount();
        selectedProfileIndex = serial.getActiveCatalogueIndex();
        if (selectedProfileIndex >= cnt) selectedProfileIndex = 0;
        changeState(STATE_PROFILE_SELECT);
        return;
    }

    if (btn == BTN_EVENT_SINGLE_CLICK) {
        if (currentMacroSlot == 15) {
            // Slot 16: Universal Red Home -> Return to Clock
            changeState(STATE_HOME);
            return;
        } else {
            // Trigger Macro
            const AppProfileData& profile = serial.getActiveProfile();
            const char* action = profile.slots[currentMacroSlot].actionCode;
            
            // 1. Native USB HID hotkey execution with 0 latency (if supported)
            hid.sendHotkey(action);
            
            // 2. Serial event bridge to PC
            serial.sendMacroTriggered(profile.profileId, currentMacroSlot, action);
            
            // Brief visual flash
            leds.setPixelColor(currentMacroSlot, 255, 255, 255);
            leds.show();
            displayDirty = true;
            return;
        }
    }

    if (displayDirty) {
        displayDirty = false;
        const AppProfileData& profile = serial.getActiveProfile();
        const char* label = (currentMacroSlot == 15) ? "HOME" : 
            (serial.hasDynamicSlot(currentMacroSlot) ? serial.getDynamicSlotName(currentMacroSlot) : profile.slots[currentMacroSlot].name);
        const uint8_t* customBmp = (currentMacroSlot == 15) ? nullptr : 
            (serial.hasDynamicSlot(currentMacroSlot) ? serial.getDynamicSlotBitmap(currentMacroSlot) : nullptr);
        EssentialKnobIconId icon = (currentMacroSlot == 15) ? ICON_ID_HOME : profile.slots[currentMacroSlot].iconId;

        display.drawMacroScreen(profile.appName, currentMacroSlot, label, icon, customBmp, profile.themeColorRgb565);
        leds.updateMacroMenuLeds(currentMacroSlot, profile.themeColorRgb);
    }
}

// -------------------------------------------------------------
// STATE 4b: PROFILE SELECT CAROUSEL
// -------------------------------------------------------------
void StateMachine::handleStateProfileSelect() {
    int8_t delta = input.getRotationDelta();
    uint8_t count = serial.getCatalogueCount();
    if (count == 0) count = 1;

    if (delta != 0) {
        int16_t nextIdx = ((int16_t)selectedProfileIndex + delta) % count;
        if (nextIdx < 0) nextIdx += count;
        selectedProfileIndex = (uint8_t)nextIdx;
        displayDirty = true;
    }

    ButtonEvent btn = input.getButtonEvent();

    if (btn == BTN_EVENT_HOLD_START || btn == BTN_EVENT_HOLDING) {
        targetMacroOnHold = false;
        changeState(STATE_HOLD_MODE_SWITCH);
        return;
    }

    if (btn == BTN_EVENT_SINGLE_CLICK) {
        serial.selectCatalogueProfileLocal(selectedProfileIndex);
        serial.sendProfileSelected(selectedProfileIndex);
        currentMacroSlot = 0;
        changeState(STATE_MACRO_MENU);
        return;
    }

    if (btn == BTN_EVENT_DOUBLE_CLICK) {
        changeState(STATE_MACRO_MENU);
        return;
    }

    if (displayDirty) {
        displayDirty = false;
        const char* pName = serial.getCatalogueName(selectedProfileIndex);
        EssentialKnobIconId pIcon = serial.getCatalogueIcon(selectedProfileIndex);
        const uint8_t* pBmp = serial.getCatalogueBitmap(selectedProfileIndex);
        RgbColor pColor = serial.getCatalogueColor(selectedProfileIndex);

        display.drawProfileSelectScreen(selectedProfileIndex, count, pName, pIcon, pBmp);
        leds.updateProfileSelectLeds(selectedProfileIndex, count, pColor);
    }
}

// -------------------------------------------------------------
// STATE 8: VOLUME MODE
// -------------------------------------------------------------
void StateMachine::handleStateVolumeMode() {
    changeState(STATE_HOME);
}

// -------------------------------------------------------------
// STATE HOLD: CHARGE PROGRESS TO TOGGLE CLOCK <-> MACRO
// -------------------------------------------------------------
void StateMachine::handleStateHoldModeSwitch() {
    if (!input.isButtonHolding() && !input.isButtonPressed()) {
        // Released early before charge completed -> return to previous state
        changeState(previousState);
        return;
    }

    uint32_t holdTime = input.getHoldDurationMs();
    holdFilledLeds = (uint8_t)((holdTime * NUM_LEDS) / BTN_HOLD_CHARGE_MS);
    if (holdFilledLeds > NUM_LEDS) holdFilledLeds = NUM_LEDS;

    // Complete switch immediately once charge reaches all 16 LEDs (matching Extension behavior)
    if (holdFilledLeds >= NUM_LEDS) {
        leds.updateHoldModeSwitchLeds(NUM_LEDS, targetMacroOnHold);
        input.consumeHoldAndWaitForRelease();
        if (targetMacroOnHold) {
            currentMacroSlot = 0;
            changeState(STATE_MACRO_MENU);
        } else {
            changeState(STATE_HOME);
        }
        return;
    }

    uint32_t now = millis();
    if (displayDirty || (holdFilledLeds != lastHoldRenderedLeds && (now - lastAnimDrawTime >= 30))) {
        displayDirty = false;
        lastHoldRenderedLeds = holdFilledLeds;
        lastAnimDrawTime = now;
        display.drawModeSwitchScreen(targetMacroOnHold, holdFilledLeds);
        leds.updateHoldModeSwitchLeds(holdFilledLeds, targetMacroOnHold);
    }
}
