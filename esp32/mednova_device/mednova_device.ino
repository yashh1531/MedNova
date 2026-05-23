/*
  MedNova ESP32 firmware entry point.

  This scaffold defines the firmware boundaries only. Sensor drivers,
  Firebase writes, OLED rendering, and alert control will be implemented
  inside their dedicated modules as the prototype matures.
*/

#include "config.example.h"

void setup() {
  Serial.begin(115200);

  // Initialize sensors, display, alert outputs, and cloud connection here.
}

void loop() {
  // Read sensor values, classify patient/device state, update local outputs,
  // and publish telemetry to Firebase on a controlled interval.
}
