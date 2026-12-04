#include "input_handler.h"
#include "config.h"

#ifdef ARDUINO
#include <Arduino.h>
#if defined(ESP32)
#include <freertos/FreeRTOS.h>
#include <freertos/task.h>
static portMUX_TYPE encoderMux = portMUX_INITIALIZER_UNLOCKED;
#endif
#else
static uint32_t millis() { return 0; }
#define INPUT_PULLUP 0
#define OUTPUT 1
#define LOW 0
#define HIGH 1
#define IRAM_ATTR
static int digitalRead(uint8_t pin) { return HIGH; }
static void digitalWrite(uint8_t pin, uint8_t val) {}
static void pinMode(uint8_t pin, uint8_t mode) {}
static void delayMicroseconds(uint32_t) {}
#endif

static volatile int16_t g_pollDetentDelta = 0;

// Ben Buxton Half-Step Gray-code State Machine (bidirectional when Common/GND is active)
#define DIR_CW  0x10
#define DIR_CCW 0x20
static const uint8_t HALF_STEP_TABLE[6][4] = {
    { 3,           2, 1, 0 },
    { 3 | DIR_CCW, 0, 1, 0 },
    { 3 | DIR_CW,  2, 0, 0 },
    { 3,           5, 4, 0 },
    { 3,           3, 4, 0 | DIR_CW },
    { 3,           5, 3, 0 | DIR_CCW }
};

#if defined(ARDUINO) && defined(ESP32)
static void encoderPollTask(void* /*param*/) {
    bool hasRealGnd = false;

    // Bidirectional quadrature state (used automatically whenever A or B pulls to GND)
    uint8_t histA = 0xFF;
    uint8_t histB = 0xFF;
    uint8_t stableA = digitalRead(PIN_ENCODER_A) ? 1 : 0;
    uint8_t stableB = digitalRead(PIN_ENCODER_B) ? 1 : 0;
    uint8_t state = ((stableA << 1) | stableB) == 0 ? 3 : 0;

    // Fallback A-to-B continuity click detector (used when Common/GND is floating)
    uint8_t abHist = 0x00;
    bool abStableClosed = false;
    uint32_t lastClickMs = 0;

    for (;;) {
        uint8_t rawA = digitalRead(PIN_ENCODER_A) ? 1 : 0;
        uint8_t rawB = digitalRead(PIN_ENCODER_B) ? 1 : 0;

        if (rawA == 0 || rawB == 0) {
            hasRealGnd = true;
        }

        if (hasRealGnd) {
            histA = (uint8_t)((histA << 1) | rawA);
            histB = (uint8_t)((histB << 1) | rawB);

            if ((histA & 0x07) == 0x00) stableA = 0;
            else if ((histA & 0x07) == 0x07) stableA = 1;

            if ((histB & 0x07) == 0x00) stableB = 0;
            else if ((histB & 0x07) == 0x07) stableB = 1;

            uint8_t ab = (stableA << 1) | stableB;
            uint8_t next = HALF_STEP_TABLE[state][ab];
            state = next & 0x0F;

            if (next & (DIR_CW | DIR_CCW)) {
                portENTER_CRITICAL(&encoderMux);
                if (next & DIR_CW) g_pollDetentDelta++;
                else g_pollDetentDelta--;
                portEXIT_CRITICAL(&encoderMux);
            }
            vTaskDelay(1); // 1 kHz for bidirectional quadrature
        } else {
            // Probe A -> B continuity through encoder wiper (30 us pulse)
            pinMode(PIN_ENCODER_A, OUTPUT);
            digitalWrite(PIN_ENCODER_A, LOW);
            delayMicroseconds(30);
            bool closed = (digitalRead(PIN_ENCODER_B) == LOW);
            pinMode(PIN_ENCODER_A, INPUT_PULLUP);

            abHist = (uint8_t)((abHist << 1) | (closed ? 1 : 0));
            if ((abHist & 0x07) == 0x07 && !abStableClosed) {
                abStableClosed = true;
                uint32_t nowMs = millis();
                if ((nowMs - lastClickMs) >= 25) {
                    lastClickMs = nowMs;
                    portENTER_CRITICAL(&encoderMux);
                    g_pollDetentDelta++;
                    portEXIT_CRITICAL(&encoderMux);
                }
            } else if ((abHist & 0x07) == 0x00 && abStableClosed) {
                abStableClosed = false;
            }
            vTaskDelay(2); // 500 Hz (6 ms debounce window)
        }
    }
}
#endif

InputHandler::InputHandler() :
    pinA(0), pinB(0), pinBtn(0),
    lastEncodedState(0), isrQuarterSteps(0), isrDetentDelta(0),
    encoderPosition(0), rotationDelta(0),
    lastBtnRawState(false), stableBtnState(false), btnPressed(false), ignoreUntilRelease(false),
    lastDebounceTime(0), btnPressStartTime(0), holdStartTime(0),
    clickCounter(0), lastClickReleaseTime(0),
    isHolding(false), holdEventFired(false),
    pendingEvent(BTN_EVENT_NONE)
{
}

void InputHandler::begin(uint8_t a, uint8_t b, uint8_t btn) {
    pinA = a;
    pinB = b;
    pinBtn = btn;

    pinMode(pinA, INPUT_PULLUP);
    pinMode(pinB, INPUT_PULLUP);
    pinMode(pinBtn, INPUT_PULLUP);

    g_pollDetentDelta = 0;
    isrQuarterSteps = 0;
    isrDetentDelta = 0;

#if defined(ARDUINO) && defined(ESP32)
    static bool taskStarted = false;
    if (!taskStarted) {
        taskStarted = true;
        xTaskCreatePinnedToCore(encoderPollTask, "enc_poll", 2048, this, 2, nullptr, 1);
    }
#endif
}

void IRAM_ATTR InputHandler::handleEncoderEdge(bool /*isPinA*/) {
}

void InputHandler::resetPosition() {
#if defined(ARDUINO) && defined(ESP32)
    portENTER_CRITICAL(&encoderMux);
    g_pollDetentDelta = 0;
    portEXIT_CRITICAL(&encoderMux);
#else
    g_pollDetentDelta = 0;
#endif
    encoderPosition = 0;
    rotationDelta = 0;
}

void InputHandler::consumeHoldAndWaitForRelease() {
    ignoreUntilRelease = true;
    isHolding = false;
    holdEventFired = false;
    clickCounter = 0;
    pendingEvent = BTN_EVENT_NONE;
}

void InputHandler::update() {
    uint32_t now = millis();

    // --- 1. Transfer debounced encoder detents ---
    int16_t detents = 0;
#if defined(ARDUINO) && defined(ESP32)
    portENTER_CRITICAL(&encoderMux);
    detents = g_pollDetentDelta;
    g_pollDetentDelta = 0;
    portEXIT_CRITICAL(&encoderMux);
#endif

    if (detents != 0) {
        encoderPosition += detents;
        int16_t accum = (int16_t)rotationDelta + detents;
        if (accum > 127) accum = 127;
        if (accum < -127) accum = -127;
        rotationDelta = (int8_t)accum;
    }

    // --- 2. Push Button Debounce, Multi-Click & Hold Processing ---
    bool rawState = (digitalRead(pinBtn) == LOW); // Active LOW -> true when pressed

    if (rawState != lastBtnRawState) {
        lastDebounceTime = now;
        lastBtnRawState = rawState;
    }

    if ((now - lastDebounceTime) >= BTN_DEBOUNCE_MS && rawState != stableBtnState) {
        stableBtnState = rawState;

        if (stableBtnState) {
            btnPressed = true;
            if (!ignoreUntilRelease) {
                btnPressStartTime = now;
                holdEventFired = false;
            }
        } else {
            btnPressed = false;
            if (ignoreUntilRelease) {
                ignoreUntilRelease = false;
                isHolding = false;
                holdEventFired = false;
                clickCounter = 0;
            } else if (isHolding) {
                isHolding = false;
                pendingEvent = BTN_EVENT_HOLD_RELEASE;
                clickCounter = 0;
            } else {
                clickCounter++;
                lastClickReleaseTime = now;
            }
        }
    }

    if (ignoreUntilRelease) {
        return;
    }

    if (btnPressed && !holdEventFired) {
        if ((now - btnPressStartTime) >= BTN_HOLD_TIME_MS) {
            isHolding = true;
            holdEventFired = true;
            holdStartTime = now;
            pendingEvent = BTN_EVENT_HOLD_START;
            clickCounter = 0;
        }
    } else if (btnPressed && isHolding) {
        if (pendingEvent == BTN_EVENT_NONE) {
            pendingEvent = BTN_EVENT_HOLDING;
        }
    }

    if (clickCounter > 0 && !btnPressed) {
        if ((now - lastClickReleaseTime) >= BTN_CLICK_WINDOW_MS) {
            if (clickCounter == 1) {
                pendingEvent = BTN_EVENT_SINGLE_CLICK;
            } else if (clickCounter >= 2) {
                pendingEvent = BTN_EVENT_DOUBLE_CLICK;
            }
            clickCounter = 0;
        }
    }
}

int8_t InputHandler::getRotationDelta() {
    int8_t delta = rotationDelta;
    rotationDelta = 0;
    return delta;
}

ButtonEvent InputHandler::getButtonEvent() {
    ButtonEvent evt = pendingEvent;
    pendingEvent = BTN_EVENT_NONE;
    return evt;
}

uint32_t InputHandler::getHoldDurationMs() const {
    if (!btnPressed || !isHolding) return 0;
    return millis() - holdStartTime;
}
