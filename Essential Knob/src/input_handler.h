#pragma once

#include <stdint.h>
#include <stdbool.h>

enum ButtonEvent {
    BTN_EVENT_NONE = 0,
    BTN_EVENT_SINGLE_CLICK,
    BTN_EVENT_DOUBLE_CLICK,
    BTN_EVENT_HOLD_START,
    BTN_EVENT_HOLDING,
    BTN_EVENT_HOLD_RELEASE
};

class InputHandler {
public:
    InputHandler();
    void begin(uint8_t pinA, uint8_t pinB, uint8_t pinBtn);
    void update();

    // Encoder methods
    int8_t getRotationDelta(); // Returns +1/-1 per physical detent (or accumulated detents), 0 for none
    int32_t getRawPosition() const { return encoderPosition; }
    void resetPosition();

    // Button methods
    ButtonEvent getButtonEvent();
    bool isButtonPressed() const { return btnPressed; }
    bool isButtonHolding() const { return isHolding; }
    uint32_t getHoldDurationMs() const;
    void consumeHoldAndWaitForRelease();

    // Called from GPIO ISR
    void handleEncoderEdge(bool isPinA);

private:
    uint8_t pinA;
    uint8_t pinB;
    uint8_t pinBtn;

    // Encoder internal state (ISR-driven)
    volatile uint8_t lastEncodedState;
    volatile int16_t isrQuarterSteps;
    volatile int16_t isrDetentDelta;
    int32_t encoderPosition;
    int8_t rotationDelta;

    // Button internal state
    bool lastBtnRawState;
    bool stableBtnState;
    bool btnPressed;
    bool ignoreUntilRelease;
    uint32_t lastDebounceTime;
    uint32_t btnPressStartTime;
    uint32_t holdStartTime;
    uint8_t clickCounter;
    uint32_t lastClickReleaseTime;
    bool isHolding;
    bool holdEventFired;
    ButtonEvent pendingEvent;
};
