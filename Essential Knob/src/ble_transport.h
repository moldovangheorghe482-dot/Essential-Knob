#pragma once

#include <stdint.h>
#include <stdbool.h>
#include <stddef.h>
#include "config.h"

// Nordic UART Service (NUS) UUIDs for bidirectional JSON sync over Web Bluetooth / BLE
#define ESSENTIAL_KNOB_BLE_SERVICE_UUID "6e400001-b5a3-f393-e0a9-e50e24dcca9e"
#define ESSENTIAL_KNOB_BLE_RX_UUID      "6e400002-b5a3-f393-e0a9-e50e24dcca9e"
#define ESSENTIAL_KNOB_BLE_TX_UUID      "6e400003-b5a3-f393-e0a9-e50e24dcca9e"

class BleTransport {
public:
    BleTransport();
    static BleTransport* instance();

    void begin(const char* deviceName = ESSENTIAL_KNOB_BLE_NAME);
    void update();

    bool isEnabled() const;
    bool isConnected() const;
    bool isHidReady() const;
    bool consumeJustConnected();

    // Pop next complete newline-delimited message received over BLE RX
    bool popLine(char* outBuf, size_t maxLen);

    // Send a JSON line (appends '\n' if missing) over BLE TX notifications
    bool sendLine(const char* line);

    // BLE HID Keyboard & Consumer Control (keeps Windows permanently connected as HID device)
    bool sendHidHotkey(const char* hotkeyStr);
    bool sendHidVolumeUp();
    bool sendHidVolumeDown();
    bool sendHidMute();
    bool sendHidPlayPause();
    bool sendHidNextTrack();
    bool sendHidPrevTrack();

    // Internal callback hooks used by BLE server/characteristic callbacks
    void onClientConnect();
    void onClientDisconnect();
    void onRxBytes(const uint8_t* data, size_t len);

private:
    volatile bool connected;
    volatile bool justConnected;
    volatile bool restartAdvertisingPending;
    uint32_t disconnectTimeMs;
};
