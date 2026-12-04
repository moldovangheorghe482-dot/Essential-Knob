#pragma once

#include <stdint.h>
#include <stdbool.h>
#include "config.h"

#if defined(ARDUINO) && ESSENTIAL_KNOB_HAS_USB_HID
#include "USB.h"
#include "USBHIDKeyboard.h"
#include "USBHIDConsumerControl.h"
#endif

class UsbHidHandler {
public:
    UsbHidHandler();
    void begin();
    
    // Keystroke and Macro simulation
    void sendHotkey(const char* hotkeyStr);
    void sendSingleKey(uint8_t keycode, uint8_t modifiers = 0);
    
    // Media consumer controls
    void sendVolumeUp();
    void sendVolumeDown();
    void sendMute();
    void sendPlayPause();
    void sendNextTrack();
    void sendPrevTrack();

private:
#if defined(ARDUINO) && ESSENTIAL_KNOB_HAS_USB_HID
    USBHIDKeyboard keyboard;
    USBHIDConsumerControl consumerControl;
#endif
    bool initialized;
};
