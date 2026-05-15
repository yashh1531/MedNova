# Hardware Wiring

This file records the planned ESP32 hardware connections. Pin assignments are placeholders and should be verified against the selected ESP32 board and sensor modules.

## Components

- ESP32 microcontroller
- Load Cell
- HX711 amplifier
- Flow sensor
- OLED display
- Buzzer
- Status LEDs

## Suggested Pin Map

| Component | Signal | ESP32 Pin | Notes |
| --- | --- | --- | --- |
| HX711 | DT | GPIO 4 | Load cell data line |
| HX711 | SCK | GPIO 5 | Load cell clock line |
| Flow Sensor | Pulse | GPIO 18 | Interrupt-capable pin preferred |
| OLED | SDA | GPIO 21 | I2C data |
| OLED | SCL | GPIO 22 | I2C clock |
| Buzzer | Signal | GPIO 19 | Use transistor driver if needed |
| Green LED | Signal | GPIO 25 | Normal state |
| Yellow LED | Signal | GPIO 26 | Warning state |
| Red LED | Signal | GPIO 27 | Emergency state |

## Power Notes

- Confirm sensor voltage compatibility before wiring.
- Use a stable power supply for the ESP32 and sensors.
- Avoid powering high-current buzzers directly from GPIO pins.
- Calibrate the load cell after final mechanical mounting.
