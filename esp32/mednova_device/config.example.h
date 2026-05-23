#ifndef MEDNOVA_CONFIG_EXAMPLE_H
#define MEDNOVA_CONFIG_EXAMPLE_H

/*
  Copy this file to config.h for local firmware development.
  Keep real Wi-Fi and Firebase credentials out of source control.
*/

#define MEDNOVA_DEVICE_ID "mednova-device-001"
#define MEDNOVA_PATIENT_ID "patient-001"

#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

#define FIREBASE_HOST "YOUR_FIREBASE_PROJECT_URL"
#define FIREBASE_AUTH "YOUR_FIREBASE_AUTH_TOKEN"

#define HX711_DT_PIN 4
#define HX711_SCK_PIN 5
#define FLOW_SENSOR_PIN 18

#define BUZZER_PIN 19
#define LED_NORMAL_PIN 25
#define LED_WARNING_PIN 26
#define LED_EMERGENCY_PIN 27

#define TELEMETRY_INTERVAL_MS 5000
#define LOW_SALINE_THRESHOLD_PERCENT 20
#define EMPTY_SALINE_THRESHOLD_PERCENT 5

#endif
