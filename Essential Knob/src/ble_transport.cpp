#include "ble_transport.h"
#include <string.h>
#include <ctype.h>

#if defined(ARDUINO) && defined(ESSENTIAL_KNOB_HAS_BLE) && ESSENTIAL_KNOB_HAS_BLE

#include <Arduino.h>
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>
#include <BLESecurity.h>
#include <BLEHIDDevice.h>
#include <HIDTypes.h>

namespace {

constexpr size_t BLE_RX_RING_SIZE = 8192;
constexpr size_t BLE_TX_CHUNK_SIZE = 20;

constexpr uint8_t REPORT_ID_KEYBOARD = 0x01;
constexpr uint8_t REPORT_ID_MEDIA    = 0x02;

// Media bitmask bits (matches Report ID 2 descriptor below)
constexpr uint8_t MEDIA_BIT_NEXT_TRACK = 0x01;
constexpr uint8_t MEDIA_BIT_PREV_TRACK = 0x02;
constexpr uint8_t MEDIA_BIT_STOP       = 0x04;
constexpr uint8_t MEDIA_BIT_PLAY_PAUSE = 0x08;
constexpr uint8_t MEDIA_BIT_MUTE       = 0x10;
constexpr uint8_t MEDIA_BIT_VOL_UP     = 0x20;
constexpr uint8_t MEDIA_BIT_VOL_DOWN   = 0x40;

// Standard USB HID Keyboard + Consumer Control Report Descriptor
static const uint8_t HID_REPORT_DESCRIPTOR[] = {
    // --- Keyboard (Report ID 1) ---
    USAGE_PAGE(1),      0x01,       // Generic Desktop Controls
    USAGE(1),           0x06,       // Keyboard
    COLLECTION(1),      0x01,       // Application
    REPORT_ID(1),       REPORT_ID_KEYBOARD,
    USAGE_PAGE(1),      0x07,       // Keyboard/Keypad
    USAGE_MINIMUM(1),   0xE0,       // Left Control
    USAGE_MAXIMUM(1),   0xE7,       // Right GUI
    LOGICAL_MINIMUM(1), 0x00,
    LOGICAL_MAXIMUM(1), 0x01,
    REPORT_SIZE(1),     0x01,
    REPORT_COUNT(1),    0x08,
    HIDINPUT(1),        0x02,       // Modifier byte (Data, Var, Abs)
    REPORT_COUNT(1),    0x01,
    REPORT_SIZE(1),     0x08,
    HIDINPUT(1),        0x01,       // Reserved byte (Const)
    REPORT_COUNT(1),    0x05,
    REPORT_SIZE(1),     0x01,
    USAGE_PAGE(1),      0x08,       // LEDs
    USAGE_MINIMUM(1),   0x01,
    USAGE_MAXIMUM(1),   0x05,
    HIDOUTPUT(1),       0x02,       // LED report
    REPORT_COUNT(1),    0x01,
    REPORT_SIZE(1),     0x03,
    HIDOUTPUT(1),       0x01,       // LED padding
    REPORT_COUNT(1),    0x06,
    REPORT_SIZE(1),     0x08,
    LOGICAL_MINIMUM(1), 0x00,
    LOGICAL_MAXIMUM(1), 0x65,
    USAGE_PAGE(1),      0x07,       // Keyboard/Keypad
    USAGE_MINIMUM(1),   0x00,
    USAGE_MAXIMUM(1),   0x65,
    HIDINPUT(1),        0x00,       // 6-key rollover array
    END_COLLECTION(0),

    // --- Consumer Control / Media Keys (Report ID 2) ---
    USAGE_PAGE(1),      0x0C,       // Consumer Devices
    USAGE(1),           0x01,       // Consumer Control
    COLLECTION(1),      0x01,       // Application
    REPORT_ID(1),       REPORT_ID_MEDIA,
    LOGICAL_MINIMUM(1), 0x00,
    LOGICAL_MAXIMUM(1), 0x01,
    REPORT_SIZE(1),     0x01,
    REPORT_COUNT(1),    0x08,
    USAGE(1),           0xB5,       // Scan Next Track
    USAGE(1),           0xB6,       // Scan Previous Track
    USAGE(1),           0xB7,       // Stop
    USAGE(1),           0xCD,       // Play / Pause
    USAGE(1),           0xE2,       // Mute
    USAGE(1),           0xE9,       // Volume Increment
    USAGE(1),           0xEA,       // Volume Decrement
    USAGE(1),           0x00,       // Reserved padding bit
    HIDINPUT(1),        0x02,       // Data, Var, Abs
    END_COLLECTION(0)
};

portMUX_TYPE gBleMux = portMUX_INITIALIZER_UNLOCKED;
uint8_t gRxRing[BLE_RX_RING_SIZE];
volatile size_t gRxHead = 0;
volatile size_t gRxTail = 0;

BLEServer* gBleServer = nullptr;
BLEHIDDevice* gHidDevice = nullptr;
BLECharacteristic* gHidKeyboardInput = nullptr;
BLECharacteristic* gHidMediaInput = nullptr;
BLECharacteristic* gTxChar = nullptr;
BLECharacteristic* gRxChar = nullptr;
BleTransport* gTransportInstance = nullptr;

uint8_t asciiToHidUsage(char c, uint8_t& outExtraMod) {
    outExtraMod = 0;
    if (c >= 'a' && c <= 'z') return (uint8_t)(0x04 + (c - 'a'));
    if (c >= 'A' && c <= 'Z') {
        outExtraMod = 0x02; // Left Shift
        return (uint8_t)(0x04 + (c - 'A'));
    }
    if (c >= '1' && c <= '9') return (uint8_t)(0x1E + (c - '1'));
    if (c == '0') return 0x27;
    switch (c) {
        case ' ':  return 0x2C;
        case '-':  return 0x2D;
        case '=':  return 0x2E;
        case '+':  outExtraMod = 0x02; return 0x2E;
        case '[':  return 0x2F;
        case ']':  return 0x30;
        case '\\': return 0x31;
        case ';':  return 0x33;
        case '\'': return 0x34;
        case '`':  return 0x35;
        case ',':  return 0x36;
        case '.':  return 0x37;
        case '/':  return 0x38;
        default:   return 0;
    }
}

void sendMediaBit(uint8_t bitMask) {
    if (!gHidMediaInput) return;
    uint8_t report[1] = { bitMask };
    gHidMediaInput->setValue(report, sizeof(report));
    gHidMediaInput->notify();
    delay(15);
    report[0] = 0x00;
    gHidMediaInput->setValue(report, sizeof(report));
    gHidMediaInput->notify();
}

class EssentialKnobServerCallbacks : public BLEServerCallbacks {
    void onConnect(BLEServer* pServer) override {
        if (gHidKeyboardInput) {
            BLE2902* desc = static_cast<BLE2902*>(gHidKeyboardInput->getDescriptorByUUID(BLEUUID((uint16_t)0x2902)));
            if (desc) desc->setNotifications(true);
        }
        if (gHidMediaInput) {
            BLE2902* desc = static_cast<BLE2902*>(gHidMediaInput->getDescriptorByUUID(BLEUUID((uint16_t)0x2902)));
            if (desc) desc->setNotifications(true);
        }
        (void)pServer;
        if (gTransportInstance) {
            gTransportInstance->onClientConnect();
        }
    }

    void onDisconnect(BLEServer* pServer) override {
        (void)pServer;
        if (gTransportInstance) {
            gTransportInstance->onClientDisconnect();
        }
    }
};

class EssentialKnobRxCallbacks : public BLECharacteristicCallbacks {
    void onWrite(BLECharacteristic* pCharacteristic) override {
        std::string rxValue = pCharacteristic->getValue();
        if (!rxValue.empty() && gTransportInstance) {
            gTransportInstance->onRxBytes(
                reinterpret_cast<const uint8_t*>(rxValue.data()),
                rxValue.size()
            );
        }
    }
};

} // namespace

BleTransport::BleTransport()
    : connected(false),
      justConnected(false),
      restartAdvertisingPending(false),
      disconnectTimeMs(0) {}

BleTransport* BleTransport::instance() {
    return gTransportInstance;
}

void BleTransport::begin(const char* deviceName) {
    gTransportInstance = this;

    BLEDevice::init(deviceName ? deviceName : ESSENTIAL_KNOB_BLE_NAME);
    BLEDevice::setMTU(185);
    BLEDevice::setEncryptionLevel(ESP_BLE_SEC_ENCRYPT);

    // Enable Just-Works BLE bonding so Windows pairs & keeps HID permanently connected
    BLESecurity* security = new BLESecurity();
    security->setAuthenticationMode(ESP_LE_AUTH_BOND);
    security->setCapability(ESP_IO_CAP_NONE);
    security->setInitEncryptionKey(ESP_BLE_ENC_KEY_MASK | ESP_BLE_ID_KEY_MASK);

    gBleServer = BLEDevice::createServer();
    gBleServer->setCallbacks(new EssentialKnobServerCallbacks());

    // 1. BLE HID Service (Keyboard + Consumer Control / Media)
    gHidDevice = new BLEHIDDevice(gBleServer);
    gHidKeyboardInput = gHidDevice->inputReport(REPORT_ID_KEYBOARD);
    gHidMediaInput    = gHidDevice->inputReport(REPORT_ID_MEDIA);
    gHidDevice->outputReport(REPORT_ID_KEYBOARD);

    gHidDevice->manufacturer()->setValue("Essential Knob");
    gHidDevice->pnp(0x02, 0xE502, 0xA111, 0x0210);
    gHidDevice->hidInfo(0x00, 0x01);
    gHidDevice->reportMap(const_cast<uint8_t*>(HID_REPORT_DESCRIPTOR), sizeof(HID_REPORT_DESCRIPTOR));
    gHidDevice->startServices();
    gHidDevice->setBatteryLevel(100);

    // 2. Nordic UART Service (NUS) for JSON sync with Chrome Extension
    BLEService* nusService = gBleServer->createService(ESSENTIAL_KNOB_BLE_SERVICE_UUID);

    gTxChar = nusService->createCharacteristic(
        ESSENTIAL_KNOB_BLE_TX_UUID,
        BLECharacteristic::PROPERTY_NOTIFY
    );
    gTxChar->addDescriptor(new BLE2902());

    gRxChar = nusService->createCharacteristic(
        ESSENTIAL_KNOB_BLE_RX_UUID,
        BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_WRITE_NR
    );
    gRxChar->setCallbacks(new EssentialKnobRxCallbacks());

    nusService->start();

    // 3. Advertise as BLE HID Keyboard + NUS
    BLEAdvertising* advertising = BLEDevice::getAdvertising();
    advertising->setAppearance(HID_KEYBOARD);
    advertising->addServiceUUID(gHidDevice->hidService()->getUUID());
    advertising->addServiceUUID(ESSENTIAL_KNOB_BLE_SERVICE_UUID);
    advertising->setScanResponse(true);
    advertising->setMinPreferred(0x06);
    advertising->setMaxPreferred(0x12);
    BLEDevice::startAdvertising();
}

void BleTransport::update() {
    if (restartAdvertisingPending && (millis() - disconnectTimeMs >= 300)) {
        restartAdvertisingPending = false;
        BLEDevice::startAdvertising();
    }
}

bool BleTransport::isEnabled() const {
    return true;
}

bool BleTransport::isConnected() const {
    return connected;
}

bool BleTransport::isHidReady() const {
    return connected && gHidKeyboardInput != nullptr && gHidMediaInput != nullptr;
}

bool BleTransport::consumeJustConnected() {
    if (justConnected) {
        justConnected = false;
        return true;
    }
    return false;
}

void BleTransport::onClientConnect() {
    connected = true;
    justConnected = true;
    restartAdvertisingPending = false;
}

void BleTransport::onClientDisconnect() {
    connected = false;
    justConnected = false;
    disconnectTimeMs = millis();
    restartAdvertisingPending = true;
}

void BleTransport::onRxBytes(const uint8_t* data, size_t len) {
    if (!data || len == 0) return;
    portENTER_CRITICAL(&gBleMux);
    for (size_t i = 0; i < len; ++i) {
        size_t nextHead = (gRxHead + 1) % BLE_RX_RING_SIZE;
        if (nextHead == gRxTail) {
            gRxTail = (gRxTail + 1) % BLE_RX_RING_SIZE;
        }
        gRxRing[gRxHead] = data[i];
        gRxHead = nextHead;
    }
    portEXIT_CRITICAL(&gBleMux);
}

bool BleTransport::popLine(char* outBuf, size_t maxLen) {
    if (!outBuf || maxLen < 2) return false;

    static char lineBuf[4096];
    static size_t lineIdx = 0;

    while (true) {
        uint8_t byteVal = 0;
        bool hasByte = false;

        portENTER_CRITICAL(&gBleMux);
        if (gRxTail != gRxHead) {
            byteVal = gRxRing[gRxTail];
            gRxTail = (gRxTail + 1) % BLE_RX_RING_SIZE;
            hasByte = true;
        }
        portEXIT_CRITICAL(&gBleMux);

        if (!hasByte) {
            return false;
        }

        char ch = static_cast<char>(byteVal);
        if (ch == '\n' || ch == '\r') {
            if (lineIdx > 0) {
                size_t copyLen = (lineIdx < maxLen - 1) ? lineIdx : (maxLen - 1);
                memcpy(outBuf, lineBuf, copyLen);
                outBuf[copyLen] = '\0';
                lineIdx = 0;
                return true;
            }
        } else {
            if (lineIdx < sizeof(lineBuf) - 1) {
                lineBuf[lineIdx++] = ch;
            }
        }
    }
}

bool BleTransport::sendLine(const char* line) {
    if (!connected || !gTxChar || !line) return false;

    size_t len = strlen(line);
    if (len == 0) return false;

    bool needsNewline = (line[len - 1] != '\n');
    size_t offset = 0;

    while (offset < len) {
        size_t chunkLen = len - offset;
        if (chunkLen > BLE_TX_CHUNK_SIZE) {
            chunkLen = BLE_TX_CHUNK_SIZE;
        }

        uint8_t packet[BLE_TX_CHUNK_SIZE + 1];
        memcpy(packet, line + offset, chunkLen);
        offset += chunkLen;

        if (offset == len && needsNewline && chunkLen < sizeof(packet)) {
            packet[chunkLen++] = '\n';
            needsNewline = false;
        }

        gTxChar->setValue(packet, chunkLen);
        gTxChar->notify();
        if (offset < len) {
            delay(6);
        }
    }

    if (needsNewline) {
        uint8_t nl = '\n';
        gTxChar->setValue(&nl, 1);
        gTxChar->notify();
    }

    return true;
}

bool BleTransport::sendHidHotkey(const char* hotkeyStr) {
    if (!isHidReady() || !hotkeyStr || hotkeyStr[0] == '\0') return false;

    char buf[64];
    strncpy(buf, hotkeyStr, sizeof(buf) - 1);
    buf[sizeof(buf) - 1] = '\0';

    uint8_t modifiers = 0;
    uint8_t keycode = 0;

    char* token = strtok(buf, "+");
    while (token != nullptr) {
        while (*token == ' ') token++;
        size_t tlen = strlen(token);
        while (tlen > 0 && token[tlen - 1] == ' ') token[--tlen] = '\0';

        char lower[16];
        size_t i = 0;
        for (; token[i] && i < sizeof(lower) - 1; ++i) {
            lower[i] = static_cast<char>(tolower(static_cast<unsigned char>(token[i])));
        }
        lower[i] = '\0';

        if (strcmp(lower, "ctrl") == 0 || strcmp(lower, "control") == 0) modifiers |= 0x01;
        else if (strcmp(lower, "shift") == 0) modifiers |= 0x02;
        else if (strcmp(lower, "alt") == 0) modifiers |= 0x04;
        else if (strcmp(lower, "win") == 0 || strcmp(lower, "gui") == 0 || strcmp(lower, "cmd") == 0) modifiers |= 0x08;
        else if (strcmp(lower, "enter") == 0 || strcmp(lower, "return") == 0) keycode = 0x28;
        else if (strcmp(lower, "esc") == 0 || strcmp(lower, "escape") == 0) keycode = 0x29;
        else if (strcmp(lower, "backspace") == 0) keycode = 0x2A;
        else if (strcmp(lower, "tab") == 0) keycode = 0x2B;
        else if (strcmp(lower, "space") == 0) keycode = 0x2C;
        else if (strcmp(lower, "plus") == 0) { keycode = 0x2E; modifiers |= 0x02; }
        else if (strcmp(lower, "minus") == 0) keycode = 0x2D;
        else if (strcmp(lower, "delete") == 0 || strcmp(lower, "del") == 0) keycode = 0x4C;
        else if (strcmp(lower, "right") == 0) keycode = 0x4F;
        else if (strcmp(lower, "left") == 0) keycode = 0x50;
        else if (strcmp(lower, "down") == 0) keycode = 0x51;
        else if (strcmp(lower, "up") == 0) keycode = 0x52;
        else if (lower[0] == 'f' && lower[1] >= '1' && lower[1] <= '9') {
            int fNum = atoi(lower + 1);
            if (fNum >= 1 && fNum <= 12) {
                keycode = (uint8_t)(0x3A + (fNum - 1));
            }
        } else if (tlen == 1) {
            uint8_t extraMod = 0;
            // For hotkeys like CTRL+T, treat single uppercase letter as lowercase unless SHIFT was specified
            char ch = token[0];
            if (ch >= 'A' && ch <= 'Z') ch = static_cast<char>(tolower(static_cast<unsigned char>(ch)));
            keycode = asciiToHidUsage(ch, extraMod);
            modifiers |= extraMod;
        }

        token = strtok(nullptr, "+");
    }

    if (modifiers == 0 && keycode == 0) return false;

    uint8_t report[8] = { modifiers, 0x00, keycode, 0, 0, 0, 0, 0 };
    gHidKeyboardInput->setValue(report, sizeof(report));
    gHidKeyboardInput->notify();
    delay(20);

    uint8_t releaseReport[8] = { 0 };
    gHidKeyboardInput->setValue(releaseReport, sizeof(releaseReport));
    gHidKeyboardInput->notify();
    return true;
}

bool BleTransport::sendHidVolumeUp() {
    if (!isHidReady()) return false;
    sendMediaBit(MEDIA_BIT_VOL_UP);
    return true;
}

bool BleTransport::sendHidVolumeDown() {
    if (!isHidReady()) return false;
    sendMediaBit(MEDIA_BIT_VOL_DOWN);
    return true;
}

bool BleTransport::sendHidMute() {
    if (!isHidReady()) return false;
    sendMediaBit(MEDIA_BIT_MUTE);
    return true;
}

bool BleTransport::sendHidPlayPause() {
    if (!isHidReady()) return false;
    sendMediaBit(MEDIA_BIT_PLAY_PAUSE);
    return true;
}

bool BleTransport::sendHidNextTrack() {
    if (!isHidReady()) return false;
    sendMediaBit(MEDIA_BIT_NEXT_TRACK);
    return true;
}

bool BleTransport::sendHidPrevTrack() {
    if (!isHidReady()) return false;
    sendMediaBit(MEDIA_BIT_PREV_TRACK);
    return true;
}

#else

BleTransport::BleTransport()
    : connected(false),
      justConnected(false),
      restartAdvertisingPending(false),
      disconnectTimeMs(0) {}

BleTransport* BleTransport::instance() { return nullptr; }
void BleTransport::begin(const char* /*deviceName*/) {}
void BleTransport::update() {}
bool BleTransport::isEnabled() const { return false; }
bool BleTransport::isConnected() const { return false; }
bool BleTransport::isHidReady() const { return false; }
bool BleTransport::consumeJustConnected() { return false; }
bool BleTransport::popLine(char* /*outBuf*/, size_t /*maxLen*/) { return false; }
bool BleTransport::sendLine(const char* /*line*/) { return false; }
bool BleTransport::sendHidHotkey(const char* /*hotkeyStr*/) { return false; }
bool BleTransport::sendHidVolumeUp() { return false; }
bool BleTransport::sendHidVolumeDown() { return false; }
bool BleTransport::sendHidMute() { return false; }
bool BleTransport::sendHidPlayPause() { return false; }
bool BleTransport::sendHidNextTrack() { return false; }
bool BleTransport::sendHidPrevTrack() { return false; }
void BleTransport::onClientConnect() {}
void BleTransport::onClientDisconnect() {}
void BleTransport::onRxBytes(const uint8_t* /*data*/, size_t /*len*/) {}

#endif
