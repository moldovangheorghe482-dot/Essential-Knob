#include <Arduino.h>
#include "config.h"
#include "state_machine.h"

// Essential Knob State Machine Instance
StateMachine essentialKnob;

void setup() {
    // 1. Initialize Serial Communication (USB CDC Native on ESP32-S2)
    Serial.begin(115200);
    
    // Brief settle time for USB enumeration
    delay(200);

    // 2. Initialize Essential Knob Subsystems on Adafruit QT Py ESP32-S2
    essentialKnob.begin();
}

void loop() {
    // High-performance non-blocking event loop (approx 60 FPS)
    essentialKnob.update();
    delay(16);
}
