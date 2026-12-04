#pragma once

#include <stdint.h>
#include <stdbool.h>
#include "config.h"
#include "input_handler.h"
#include "display_renderer.h"
#include "led_effects.h"
#include "serial_protocol.h"
#include "usb_hid_handler.h"

class StateMachine {
public:
    StateMachine();
    void begin();
    void update();

    EssentialKnobState getCurrentState() const { return currentState; }
    EssentialKnobOperatingMode getOperatingMode() const { return currentMode; }

private:
    void changeState(EssentialKnobState newState);

    // State Handlers
    void handleStateBoot();
    void handleStateHome();
    void handleStateMacroMenu();
    void handleStateProfileSelect();
    void handleStateVolumeMode();
    void handleStateHoldModeSwitch();

    // Member Instances
    InputHandler input;
    DisplayRenderer display;
    LedEffects leds;
    SerialProtocol serial;
    UsbHidHandler hid;

    // States & Modes
    EssentialKnobState currentState;
    EssentialKnobState previousState;
    EssentialKnobOperatingMode currentMode;
    bool targetMacroOnHold;

    // Time Tracking
    uint8_t hours;
    uint8_t minutes;
    uint8_t seconds;
    uint32_t lastSecondTick;
    uint32_t bootStartTime;
    uint32_t stateEnterTime;
    uint32_t animFrame;

    // Macro State
    uint8_t currentMacroSlot; // 0 to 15 (15 is Universal Red Home)
    uint8_t selectedProfileIndex; // 0 to 59

    // Volume State
    uint8_t currentVolume;
    bool currentMuted;

    // Hold-to-Switch Mode State
    uint8_t holdFilledLeds;
    uint8_t lastHoldRenderedLeds;
    uint32_t lastAnimDrawTime;
    bool displayDirty;
};
