#include "usb_hid_handler.h"
#include "ble_transport.h"
#include <string.h>
#include <ctype.h>

#ifdef ARDUINO
#include <Arduino.h>
#endif

UsbHidHandler::UsbHidHandler() : initialized(false) {}

void UsbHidHandler::begin() {
#if defined(ARDUINO) && ESSENTIAL_KNOB_HAS_USB_HID
    keyboard.begin();
    consumerControl.begin();
    USB.begin();
    initialized = true;
#endif
}

void UsbHidHandler::sendHotkey(const char* hotkeyStr) {
    if (!hotkeyStr || strlen(hotkeyStr) == 0) return;

#if defined(ARDUINO) && defined(ESSENTIAL_KNOB_HAS_BLE) && ESSENTIAL_KNOB_HAS_BLE
    BleTransport* ble = BleTransport::instance();
    if (ble && ble->isHidReady() && !(bool)Serial) {
        ble->sendHidHotkey(hotkeyStr);
        return;
    }
#endif

#if defined(ARDUINO) && ESSENTIAL_KNOB_HAS_USB_HID
    if (!initialized) return;

    char buf[64];
    strncpy(buf, hotkeyStr, sizeof(buf) - 1);
    buf[sizeof(buf) - 1] = '\0';

    char* token = strtok(buf, "+");
    bool hasCtrl = false, hasShift = false, hasAlt = false, hasGui = false;
    char keyChar = 0;
    uint8_t specialKey = 0;

    while (token != NULL) {
        while (*token == ' ') token++;
        
        char lower[16];
        int i = 0;
        for (; token[i] && i < 15; i++) lower[i] = tolower(token[i]);
        lower[i] = '\0';

        if (strcmp(lower, "ctrl") == 0 || strcmp(lower, "control") == 0) hasCtrl = true;
        else if (strcmp(lower, "shift") == 0) hasShift = true;
        else if (strcmp(lower, "alt") == 0) hasAlt = true;
        else if (strcmp(lower, "win") == 0 || strcmp(lower, "gui") == 0 || strcmp(lower, "cmd") == 0) hasGui = true;
        else if (strcmp(lower, "tab") == 0) specialKey = KEY_TAB;
        else if (strcmp(lower, "enter") == 0 || strcmp(lower, "return") == 0) specialKey = KEY_RETURN;
        else if (strcmp(lower, "esc") == 0 || strcmp(lower, "escape") == 0) specialKey = KEY_ESC;
        else if (strcmp(lower, "space") == 0) specialKey = ' ';
        else if (strcmp(lower, "backspace") == 0) specialKey = KEY_BACKSPACE;
        else if (strcmp(lower, "delete") == 0) specialKey = KEY_DELETE;
        else if (strcmp(lower, "up") == 0) specialKey = KEY_UP_ARROW;
        else if (strcmp(lower, "down") == 0) specialKey = KEY_DOWN_ARROW;
        else if (strcmp(lower, "left") == 0) specialKey = KEY_LEFT_ARROW;
        else if (strcmp(lower, "right") == 0) specialKey = KEY_RIGHT_ARROW;
        else if (strlen(token) == 1) keyChar = token[0];

        token = strtok(NULL, "+");
    }

    if (hasCtrl) keyboard.press(KEY_LEFT_CTRL);
    if (hasShift) keyboard.press(KEY_LEFT_SHIFT);
    if (hasAlt) keyboard.press(KEY_LEFT_ALT);
    if (hasGui) keyboard.press(KEY_LEFT_GUI);

    if (specialKey != 0) {
        keyboard.press(specialKey);
    } else if (keyChar != 0) {
        keyboard.press(keyChar);
    }

    delay(20);
    keyboard.releaseAll();
#endif
}

void UsbHidHandler::sendSingleKey(uint8_t keycode, uint8_t modifiers) {
#if defined(ARDUINO) && ESSENTIAL_KNOB_HAS_USB_HID
    if (!initialized) return;
    if (modifiers & 1) keyboard.press(KEY_LEFT_CTRL);
    if (modifiers & 2) keyboard.press(KEY_LEFT_SHIFT);
    if (modifiers & 4) keyboard.press(KEY_LEFT_ALT);
    if (modifiers & 8) keyboard.press(KEY_LEFT_GUI);

    keyboard.press(keycode);
    delay(15);
    keyboard.releaseAll();
#endif
}

void UsbHidHandler::sendVolumeUp() {
#if defined(ARDUINO) && defined(ESSENTIAL_KNOB_HAS_BLE) && ESSENTIAL_KNOB_HAS_BLE
    BleTransport* ble = BleTransport::instance();
    if (ble && ble->isHidReady() && !(bool)Serial) {
        ble->sendHidVolumeUp();
        return;
    }
#endif
#if defined(ARDUINO) && ESSENTIAL_KNOB_HAS_USB_HID
    if (!initialized) return;
    consumerControl.press(CONSUMER_CONTROL_VOLUME_INCREMENT);
    delay(10);
    consumerControl.release();
#endif
}

void UsbHidHandler::sendVolumeDown() {
#if defined(ARDUINO) && defined(ESSENTIAL_KNOB_HAS_BLE) && ESSENTIAL_KNOB_HAS_BLE
    BleTransport* ble = BleTransport::instance();
    if (ble && ble->isHidReady() && !(bool)Serial) {
        ble->sendHidVolumeDown();
        return;
    }
#endif
#if defined(ARDUINO) && ESSENTIAL_KNOB_HAS_USB_HID
    if (!initialized) return;
    consumerControl.press(CONSUMER_CONTROL_VOLUME_DECREMENT);
    delay(10);
    consumerControl.release();
#endif
}

void UsbHidHandler::sendMute() {
#if defined(ARDUINO) && defined(ESSENTIAL_KNOB_HAS_BLE) && ESSENTIAL_KNOB_HAS_BLE
    BleTransport* ble = BleTransport::instance();
    if (ble && ble->isHidReady() && !(bool)Serial) {
        ble->sendHidMute();
        return;
    }
#endif
#if defined(ARDUINO) && ESSENTIAL_KNOB_HAS_USB_HID
    if (!initialized) return;
    consumerControl.press(CONSUMER_CONTROL_MUTE);
    delay(10);
    consumerControl.release();
#endif
}

void UsbHidHandler::sendPlayPause() {
#if defined(ARDUINO) && defined(ESSENTIAL_KNOB_HAS_BLE) && ESSENTIAL_KNOB_HAS_BLE
    BleTransport* ble = BleTransport::instance();
    if (ble && ble->isHidReady() && !(bool)Serial) {
        ble->sendHidPlayPause();
        return;
    }
#endif
#if defined(ARDUINO) && ESSENTIAL_KNOB_HAS_USB_HID
    if (!initialized) return;
    consumerControl.press(CONSUMER_CONTROL_PLAY_PAUSE);
    delay(10);
    consumerControl.release();
#endif
}

void UsbHidHandler::sendNextTrack() {
#if defined(ARDUINO) && defined(ESSENTIAL_KNOB_HAS_BLE) && ESSENTIAL_KNOB_HAS_BLE
    BleTransport* ble = BleTransport::instance();
    if (ble && ble->isHidReady() && !(bool)Serial) {
        ble->sendHidNextTrack();
        return;
    }
#endif
#if defined(ARDUINO) && ESSENTIAL_KNOB_HAS_USB_HID
    if (!initialized) return;
    consumerControl.press(CONSUMER_CONTROL_SCAN_NEXT);
    delay(10);
    consumerControl.release();
#endif
}

void UsbHidHandler::sendPrevTrack() {
#if defined(ARDUINO) && defined(ESSENTIAL_KNOB_HAS_BLE) && ESSENTIAL_KNOB_HAS_BLE
    BleTransport* ble = BleTransport::instance();
    if (ble && ble->isHidReady() && !(bool)Serial) {
        ble->sendHidPrevTrack();
        return;
    }
#endif
#if defined(ARDUINO) && ESSENTIAL_KNOB_HAS_USB_HID
    if (!initialized) return;
    consumerControl.press(CONSUMER_CONTROL_SCAN_PREVIOUS);
    delay(10);
    consumerControl.release();
#endif
}
