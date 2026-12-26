import type { MakerProject } from './types'

export const IOT_PROJECTS: Record<string, MakerProject> = {
  'room-monitor': {
    title: 'Room monitor over MQTT',
    roadmap: 'iot-engineer', level: 'Beginner', hours: 8,
    summary: 'Send temperature and humidity to a live dashboard, and show when the device goes offline.',
    must: [
      'Send temperature and humidity every 10 seconds.',
      'Show the values on a phone or web dashboard.',
      'The dashboard shows “offline” by itself when the device loses power.',
      'After Wi-Fi or broker trouble, the device connects again without a reset.',
      'A broken sensor gives an error, never a false value.',
    ],
    parts: [
      ['ESP32 development board', 'Or no board at all: the Wokwi simulator has one.'],
      ['DHT22 sensor, also sold as AM2302', 'It may be read at most once every 2 seconds.'],
      ['10 kΩ resistor', 'Pull-up on the data line. Most 3-pin modules already have one.'],
    ],
    tools: ['wokwi', 'mqttEssentials', 'esp32Wifi'],
    tables: [
      {
        name: 'Wiring', columns: ['DHT22', 'ESP32', 'Why'],
        rows: [
          ['VCC', '3V3', 'The data line then stays at 3.3 V, which the ESP32 needs'],
          ['DATA', 'GPIO 15', 'With the 10 kΩ resistor to 3V3'],
          ['GND', 'GND', 'Common ground'],
        ],
      },
      {
        name: 'Topics', columns: ['Topic', 'Message', 'Retained'],
        rows: [
          ['deltav/<node>/data', '{"t":27.4,"h":61.0}', 'No'],
          ['deltav/<node>/status', 'online, offline or sensor error', 'Yes, so a new dashboard sees it at once'],
        ],
      },
    ],
    steps: [
      'Read the sensor and print the values. No Wi-Fi yet.',
      'Connect to Wi-Fi. In Wokwi the network is Wokwi-GUEST with an empty password.',
      'Choose your own NODE name. The test broker is public: anyone can read what you send, so send nothing private.',
      'Publish the values. Watch them with any MQTT client before you make a dashboard.',
      'Add the last will. The broker sends it for you when the device disappears.',
      'Build the dashboard in Node-RED or in an MQTT app on your phone.',
      'Run the test sheet below.',
    ],
    tests: [
      ['Let it run for 5 minutes', '30 messages, plus or minus 1, about 10 seconds apart.'],
      ['Breathe on the sensor', 'Humidity goes up on the dashboard.'],
      ['Pull out the power', 'The status changes to “offline” in less than a minute.'],
      ['Switch the Wi-Fi off for 2 minutes, then on', 'The device comes back without a reset.'],
      ['Pull out the sensor’s data wire', 'The status shows “sensor error”. No values are sent.'],
      ['Open the dashboard on a second device', 'It shows the right status at once.'],
    ],
    code: [
      {
        name: 'room-monitor.ino', about: 'Libraries: “DHT sensor library” by Adafruit and “PubSubClient” by Nick O’Leary',
        source: String.raw`#include <DHT.h>
#include <PubSubClient.h>
#include <WiFi.h>

const char *WIFI_NAME = "Wokwi-GUEST";
const char *WIFI_PASSWORD = "";
const char *BROKER = "broker.hivemq.com";   // public test broker: send nothing private
const char *NODE = "room-change-me-4821";   // must be different for every device

const unsigned long SEND_EVERY = 10000;     // ms
const unsigned long RETRY_EVERY = 5000;

DHT dht(15, DHT22);
WiFiClient net;
PubSubClient mqtt(net);
char dataTopic[64], statusTopic[64];
unsigned long lastSend = 0, lastTry = 0;
bool sensorBad = false;

void connectBroker() {
  if (millis() - lastTry < RETRY_EVERY) return;
  lastTry = millis();
  // The last four values are the will: the broker sends it if we disappear.
  if (mqtt.connect(NODE, statusTopic, 1, true, "offline")) {
    mqtt.publish(statusTopic, sensorBad ? "sensor error" : "online", true);
  }
}

void sendReading() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  bool bad = isnan(t) || isnan(h);
  if (bad != sensorBad) {
    sensorBad = bad;
    mqtt.publish(statusTopic, bad ? "sensor error" : "online", true);
  }
  if (bad) return;
  char message[48];
  snprintf(message, sizeof message, "{\"t\":%.1f,\"h\":%.1f}", t, h);
  bool sent = mqtt.publish(dataTopic, message);
  Serial.printf("%s %s\n", sent ? "sent" : "not sent", message);
}

void setup() {
  Serial.begin(115200);
  dht.begin();
  snprintf(dataTopic, sizeof dataTopic, "deltav/%s/data", NODE);
  snprintf(statusTopic, sizeof statusTopic, "deltav/%s/status", NODE);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);     // it connects again by itself later
  mqtt.setServer(BROKER, 1883);
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    if (!mqtt.connected()) connectBroker();
    mqtt.loop();
  }
  if (millis() - lastSend >= SEND_EVERY) {
    lastSend = millis();
    sendReading();
  }
}`,
      },
    ],
    checked: 'We ran this sketch on a computer with a stand-in for the sensor, Wi-Fi and broker, including lost connections and a broken sensor. It compiles for the ESP32 with the real libraries. We have not run it on a board.',
    mistakes: [
      'Two devices with the same MQTT client name. The broker throws one out each time the other connects, so both keep reconnecting.',
      'while (WiFi.status() != WL_CONNECTED) {} in the loop. The device then hangs whenever the Wi-Fi is down.',
      'Sending 0 when the sensor fails. Zero looks like a real temperature.',
    ],
    extra: 'Keep the last 100 readings in memory while the network is down, and send them with their time when it is back.',
    resume: 'Built an ESP32 room monitor with MQTT: live dashboard, automatic reconnection and last-will offline status. Tested power, network and sensor failures with a 6-point test sheet.',
    qa: [
      ['What is a last will in MQTT?', 'A message that the device gives to the broker when it connects. The broker sends it only if the device disappears without saying goodbye.'],
      ['Why is “offline” not shown at once?', 'The broker waits for one and a half times the keep-alive time without hearing anything. With PubSubClient’s 15 seconds that is about 22 seconds.'],
      ['Why MQTT and not HTTP here?', 'One open connection carries many small messages in both directions, and one message can reach many receivers. With HTTP the device would have to ask again and again.'],
    ],
    topics: ['sensors', 'wi-fi', 'mqtt', 'iot-dashboards'],
  },

  'smart-tank': {
    title: 'Water tank controller that works offline',
    roadmap: 'iot-engineer', level: 'Intermediate', hours: 18,
    summary: 'Fill a tank by itself, protect the pump, and stay safe when the internet is gone.',
    must: [
      'Start the pump at 30% and stop it at 90%.',
      'The tank must work the same with no internet. The network only shows and allows, it never decides alone.',
      'If the pump runs for 60 seconds and the level does not rise, the pump is running dry: stop it and stay stopped until someone sends reset.',
      'If the level sensor fails, stop the pump.',
      'From the phone: switch the controller off, back to automatic, and reset a fault.',
    ],
    parts: [
      ['ESP32 development board', ''],
      ['Ultrasonic sensor', 'JSN-SR04T is waterproof. HC-SR04 is fine for a table model.'],
      ['Relay module with a 3.3 V input', 'Check if it switches on with HIGH or LOW.'],
      ['Small 5 V DC water pump, its own 5 V supply, two containers', 'Do not run the pump from the ESP32 board.'],
      ['1 kΩ and 2 kΩ resistors', 'To bring the 5 V echo signal down to 3.3 V.'],
    ],
    tools: ['wokwi', 'mqttEssentials', 'esp32Dashboard'],
    warning: 'Build it with a small 5 V pump. A house pump runs on 230 V and stands next to water. That needs a proper starter, an earth-leakage breaker (RCCB) and a trained electrician.',
    tables: [
      {
        name: 'Wiring', columns: ['From', 'To', 'Why'],
        rows: [
          ['Sensor TRIG', 'GPIO 5', 'Start of a measurement'],
          ['Sensor ECHO', '1 kΩ, then GPIO 18. 2 kΩ from GPIO 18 to GND', '5 V × 2 ÷ (1 + 2) = 3.3 V'],
          ['Relay IN', 'GPIO 23', 'Pump on or off'],
          ['Relay contact COM and NO', 'In the plus wire of the pump', 'No power to the relay means no pump'],
          ['All grounds', 'Joined', 'ESP32, sensor, relay and pump supply'],
        ],
      },
      {
        name: 'The numbers', columns: ['Value', 'How', 'Result'],
        rows: [
          ['Distance', 'Echo time in µs ÷ 58', 'cm, there and back at 343 m/s'],
          ['Empty and full', 'Measure your own container', 'EMPTY_CM and FULL_CM'],
          ['Closest distance', 'Look in the datasheet', 'About 2 cm for HC-SR04, about 20 cm for JSN-SR04T'],
        ],
      },
    ],
    steps: [
      'Measure the distance to the water. Take the middle one of 5 readings, because single ones can be wild.',
      'Measure EMPTY_CM and FULL_CM on your container, and print the level in percent.',
      'Write tank_step() alone: level in, pump out. Test it by typing in levels.',
      'Connect the relay without the pump and listen for the click. Then connect the pump.',
      'Add MQTT for the status and the three commands. Pull the network cable of your router and check that filling still works.',
      'Run the test sheet below.',
    ],
    tests: [
      ['Let the level fall from 50% to 30%', 'The pump starts at 30%, not before.'],
      ['Let it fill', 'The pump runs through 50% and stops at 90%.'],
      ['Switch the Wi-Fi off and repeat', 'It works exactly the same.'],
      ['Run the pump with its inlet in the air', 'It stops after 60 seconds with the fault “dry run” and does not start again.'],
      ['Send reset', 'The fault clears, and the pump starts if the level is low.'],
      ['Pull out the ECHO wire while the pump runs', 'The pump stops within a few seconds with the fault “sensor”. It works again when the wire is back.'],
      ['Send off, then switch the power off and on', 'It is still off.'],
    ],
    code: [
      {
        name: 'tank.h', about: 'The decisions, with no hardware in them',
        source: String.raw`#pragma once
#include <stdint.h>

const float START_AT = 30, STOP_AT = 90;    // percent
const uint32_t DRY_CHECK_MS = 60000;
const float MIN_RISE = 2;                   // percent in that time

enum Fault { NO_FAULT, SENSOR_FAULT, DRY_RUN };

struct Tank {
  bool enabled = true;
  bool pump = false;
  Fault fault = NO_FAULT;
  int badReadings = 0;
  uint32_t checkSince = 0;
  float checkLevel = 0;
};

// Call once a second. level is in percent, or below zero when the sensor gave nothing useful.
void tank_step(Tank &t, float level, uint32_t now) {
  if (level < 0) {
    if (++t.badReadings >= 3 && t.fault == NO_FAULT) t.fault = SENSOR_FAULT;
  } else {
    t.badReadings = 0;
    if (t.fault == SENSOR_FAULT) t.fault = NO_FAULT;
  }
  if (!t.enabled || t.fault != NO_FAULT) {
    t.pump = false;
    return;
  }
  if (level < 0) return;                    // one bad reading: keep things as they are

  if (!t.pump && level <= START_AT) {
    t.pump = true;
    t.checkSince = now;
    t.checkLevel = level;
  } else if (t.pump && level >= STOP_AT) {
    t.pump = false;
  } else if (t.pump && now - t.checkSince >= DRY_CHECK_MS) {
    if (level < t.checkLevel + MIN_RISE) {
      t.fault = DRY_RUN;                    // stays until reset_fault()
      t.pump = false;
    }
    t.checkSince = now;
    t.checkLevel = level;
  }
}

void reset_fault(Tank &t) {
  if (t.fault == DRY_RUN) t.fault = NO_FAULT;
}`,
      },
      {
        name: 'smart-tank.ino', about: 'Sensor, relay and network around it',
        source: String.raw`#include <Preferences.h>
#include <PubSubClient.h>
#include <WiFi.h>
#include "tank.h"

const char *WIFI_NAME = "your-wifi", *WIFI_PASSWORD = "your-password";
const char *BROKER = "broker.hivemq.com";   // for tests only: anyone can send commands to a public broker
const char *NODE = "tank-change-me-7315";
const int TRIG = 5, ECHO = 18, PUMP = 23;
const int PUMP_ON = HIGH;                   // LOW for relay modules that switch on with LOW
const float EMPTY_CM = 40, FULL_CM = 5;     // measure your own container

Tank tank;
Preferences saved;
WiFiClient net;
PubSubClient mqtt(net);
char stateTopic[64], commandTopic[64];
unsigned long lastStep = 0, lastTry = 0;

// The middle one of five readings, in percent. Below zero: no useful echo.
float readLevel() {
  float cm[5];
  for (int i = 0; i < 5; i++) {
    digitalWrite(TRIG, HIGH);
    delayMicroseconds(10);
    digitalWrite(TRIG, LOW);
    cm[i] = pulseIn(ECHO, HIGH, 25000) / 58.0;  // 0 when no echo comes back
    for (int j = i; j > 0 && cm[j] < cm[j - 1]; j--) {
      float swap = cm[j];
      cm[j] = cm[j - 1];
      cm[j - 1] = swap;
    }
    delay(30);                              // let the old echo fade
  }
  if (cm[2] < 1 || cm[2] > EMPTY_CM + 10) return -1;
  return constrain((EMPTY_CM - cm[2]) / (EMPTY_CM - FULL_CM) * 100, 0, 100);
}

void onCommand(char *, uint8_t *data, unsigned int length) {
  char text[8] = "";
  if (length >= sizeof text) return;        // not one of our commands
  memcpy(text, data, length);
  text[length] = '\0';
  if (strcmp(text, "reset") == 0) reset_fault(tank);
  else if (strcmp(text, "auto") == 0 || strcmp(text, "off") == 0) {
    tank.enabled = strcmp(text, "auto") == 0;
    saved.putBool("enabled", tank.enabled);
  }
}

void setup() {
  digitalWrite(PUMP, !PUMP_ON);             // pump off before the pin becomes an output
  pinMode(PUMP, OUTPUT);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  saved.begin("tank");
  tank.enabled = saved.getBool("enabled", true);
  snprintf(stateTopic, sizeof stateTopic, "deltav/%s/state", NODE);
  snprintf(commandTopic, sizeof commandTopic, "deltav/%s/command", NODE);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  net.setConnectionTimeout(2000);           // a dead broker may not stop the tank for long
  mqtt.setServer(BROKER, 1883);
  mqtt.setSocketTimeout(2);
  mqtt.setCallback(onCommand);
}

void loop() {
  if (millis() - lastStep >= 1000) {        // the tank comes first
    lastStep = millis();
    float level = readLevel();
    tank_step(tank, level, millis());
    digitalWrite(PUMP, tank.pump ? PUMP_ON : !PUMP_ON);

    const char *fault = tank.fault == DRY_RUN ? "dry run" : tank.fault == SENSOR_FAULT ? "sensor" : "none";
    char message[96];
    snprintf(message, sizeof message, "{\"level\":%.0f,\"pump\":%s,\"mode\":\"%s\",\"fault\":\"%s\"}",
             level, tank.pump ? "true" : "false", tank.enabled ? "auto" : "off", fault);
    mqtt.publish(stateTopic, message);      // does nothing when there is no connection
  }
  if (WiFi.status() == WL_CONNECTED) {
    if (!mqtt.connected() && millis() - lastTry >= 10000) {
      lastTry = millis();
      if (mqtt.connect(NODE)) mqtt.subscribe(commandTopic);
    }
    mqtt.loop();
  }
}`,
      },
    ],
    checked: 'We ran both files on a computer with a simulated tank, pump, sensor and broker, through every line of the test sheet. They compile for the ESP32 with the real libraries. We have not built it with real water.',
    mistakes: [
      'Putting the control in the cloud. When the internet goes, the tank overflows.',
      'One switching level instead of two. At 50% the pump would start and stop with every ripple.',
      'A relay that clicks on during start-up. Set the pin to “off” before you make it an output.',
    ],
    extra: 'Add a float switch at the very top, wired in series with the pump. Then a software mistake can never overflow the tank.',
    resume: 'Built an ESP32 tank controller with local control, dry-run protection and MQTT commands. Proved that it keeps working without internet using a 7-point test sheet.',
    qa: [
      ['What is hysteresis and where did you use it?', 'Different levels for on and off: start at 30%, stop at 90%. Without the gap the pump would switch on and off quickly around one level.'],
      ['What runs on the device and what in the cloud?', 'Everything needed for safe filling runs on the device. The cloud shows values and sends allowed commands. So a lost connection is an inconvenience, not a danger.'],
      ['How do you detect a dry pump without a flow sensor?', 'If the pump runs for 60 seconds and the level has not risen by 2%, no water is coming. The fault stays until a person resets it.'],
    ],
    topics: ['sensors', 'wi-fi', 'mqtt', 'iot-dashboards'],
  },

  'secure-node': {
    title: 'Secure battery node with safe updates',
    roadmap: 'iot-engineer', level: 'Advanced', hours: 30,
    summary: 'Encrypt the data, sleep between readings, and update over the air without ever ending up with a dead device.',
    must: [
      'All data travels over TLS, and the device checks the server’s certificate.',
      'No password or key is in the source code or on GitHub.',
      'Wake up every 5 minutes, send one reading, and sleep again.',
      'Install new firmware over HTTPS when a newer version is announced.',
      'If the new firmware cannot reach the broker, the old one comes back by itself.',
    ],
    parts: [
      ['ESP32 development board', ''],
      ['An MQTT broker with TLS and a password for each device', 'Your own Mosquitto, or a free plan of a hosted broker.'],
      ['A web address with HTTPS for the firmware file', 'Any static web host.'],
      ['Multimeter that measures µA', 'For the sleep current. Development boards draw more than the chip, because of their regulator and lamp.'],
    ],
    tools: ['mqttEssentials', 'espOta', 'espSecurity', 'espSleep'],
    tables: [
      {
        name: 'Battery life', columns: ['Value', 'How', 'Result'],
        rows: [
          ['Awake', '6 s at 120 mA, every 300 s', '2.4 mA on average'],
          ['Asleep', '294 s at 0.05 mA', '0.049 mA on average'],
          ['Life of a 2000 mAh cell', '2000 × 0.8 ÷ 2.449', '653 hours, or about 27 days'],
          ['Same, but awake only 2 s', '0.8 mA + 0.05 mA', '78 days'],
        ],
        note: 'The currents are examples. Measure your own and calculate again. The time awake decides almost everything.',
      },
      {
        name: 'What could go wrong', columns: ['Attack or fault', 'Protection'],
        rows: [
          ['Someone listens on the Wi-Fi', 'TLS'],
          ['Someone pretends to be the broker', 'The root certificate in the firmware'],
          ['One device is stolen', 'Each device has its own user, which you can block'],
          ['A bad update', 'The old firmware stays in the second slot until the new one has proved itself'],
          ['Someone reads the flash chip', 'Not covered here. It needs flash encryption and secure boot'],
        ],
      },
    ],
    steps: [
      'Write a small separate sketch that asks for the Wi-Fi and broker passwords on the serial port and stores them with Preferences. Run it once per device.',
      'Connect to the broker with TLS. Then use a wrong certificate on purpose: the connection must fail.',
      'Send one reading, then sleep. Measure the time awake and the current.',
      'Upload a firmware file to your web host and announce its version as a retained message.',
      'Install it over the air. Choose a partition scheme with two app slots (OTA).',
      'Build a bad version with a wrong broker address. Install it and watch the old one come back.',
      'Run the test sheet below.',
    ],
    tests: [
      ['Search your whole Git history for your Wi-Fi password', 'Nothing is found.'],
      ['Change one letter in the root certificate', 'The device refuses to connect.'],
      ['Measure for one hour', '12 readings, plus or minus 1. The current drops between them.'],
      ['Announce version 1.1.0', 'The device installs it once and then reports 1.1.0.'],
      ['Announce 1.0.0 while 1.1.0 is running', 'Nothing happens. It never goes back to an older version by announcement.'],
      ['Install a version with a wrong broker address', 'It fails, restarts, and the old version reports again.'],
      ['Cut the power in the middle of an update', 'The old version starts normally.'],
    ],
    code: [
      {
        name: 'version.h', about: 'Compares versions such as 1.4.0 and 1.10.2',
        source: String.raw`#pragma once
#include <stdio.h>

// True when a is newer than b. Anything that is not exactly three numbers is never newer.
bool is_newer(const char *a, const char *b) {
  unsigned int x[3], y[3];
  char extra;
  if (sscanf(a, "%u.%u.%u%c", &x[0], &x[1], &x[2], &extra) != 3) return false;
  if (sscanf(b, "%u.%u.%u%c", &y[0], &y[1], &y[2], &extra) != 3) return false;
  for (int i = 0; i < 3; i++) {
    if (x[i] != y[i]) return x[i] > y[i];
  }
  return false;
}`,
      },
      {
        name: 'secure-node.ino', about: 'Wake, send, look for an update, sleep',
        source: String.raw`#include <HTTPUpdate.h>
#include <Preferences.h>
#include <PubSubClient.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <esp_ota_ops.h>
#include "certificate.h"                    // ROOT_CA: the broker's root certificate, it is not secret
#include "version.h"

const char *VERSION = "1.0.0";
const char *BROKER = "broker.example.com";
const char *FIRMWARE_URL = "https://firmware.example.com/node.bin";  // its certificate must come from the same root
const uint64_t SLEEP_US = 5ULL * 60 * 1000000;
const unsigned long GIVE_UP_MS = 30000;

WiFiClientSecure net;
PubSubClient mqtt(net);
char announced[16] = "";

// A new firmware stays "on trial" until we say that it works.
extern "C" bool verifyRollbackLater() { return true; }

void sleepNow() {
  esp_sleep_enable_timer_wakeup(SLEEP_US);
  esp_deep_sleep_start();                   // wakes up with a full restart. On trial, that brings the old firmware back
}

void onMessage(char *, uint8_t *data, unsigned int length) {
  if (length >= sizeof announced) return;
  memcpy(announced, data, length);
  announced[length] = '\0';
}

void setup() {
  Serial.begin(115200);
  Preferences saved;
  saved.begin("node", true);                // read only, filled once by a separate sketch
  String wifi = saved.getString("wifi"), wifiPassword = saved.getString("wifiPass");
  String user = saved.getString("user"), password = saved.getString("pass");
  saved.end();

  WiFi.mode(WIFI_STA);
  WiFi.begin(wifi.c_str(), wifiPassword.c_str());
  while (WiFi.status() != WL_CONNECTED) {
    if (millis() > GIVE_UP_MS) sleepNow();
    delay(50);
  }

  net.setCACert(ROOT_CA);
  mqtt.setServer(BROKER, 8883);
  mqtt.setCallback(onMessage);
  if (!mqtt.connect(user.c_str(), user.c_str(), password.c_str())) sleepNow();

  char topic[64], message[64];
  snprintf(topic, sizeof topic, "nodes/%s/data", user.c_str());
  snprintf(message, sizeof message, "{\"mv\":%lu,\"version\":\"%s\"}", (unsigned long)analogReadMilliVolts(34), VERSION);
  if (!mqtt.publish(topic, message)) sleepNow();

  esp_ota_mark_app_valid_cancel_rollback(); // Wi-Fi, TLS, login and sending all work: keep this firmware

  mqtt.subscribe("nodes/latest-version");   // a retained message, so it comes at once
  for (unsigned long start = millis(); millis() - start < 2000 && !announced[0];) {
    mqtt.loop();
    delay(10);
  }
  mqtt.disconnect();

  if (is_newer(announced, VERSION)) {
    WiFiClientSecure download;
    download.setCACert(ROOT_CA);
    httpUpdate.update(download, FIRMWARE_URL);  // restarts by itself when it worked
    Serial.println(httpUpdate.getLastErrorString());
  }
  sleepNow();
}

void loop() {}`,
      },
    ],
    checked: 'We ran the version check and the whole wake-up on a computer with stand-ins for Wi-Fi, broker and update, including a bad update. We checked the update and rollback functions in Espressif’s source code. It compiles for the ESP32 with the real libraries. We have not run it on a board.',
    mistakes: [
      'setInsecure() left in from the first test. The data is then encrypted, but maybe to a stranger.',
      'Announcing a version number that the new file does not have inside. Every device then installs it again and again.',
      'Marking the new firmware as good at the start of setup(). It must first prove that it can still receive an update.',
    ],
    extra: 'Sign your firmware and turn on secure boot on a spare board. Read Espressif’s guide first: some steps cannot be undone.',
    resume: 'Built a battery ESP32 node with TLS, per-device login, deep sleep and over-the-air updates with automatic rollback. Verified security and failed updates with a 7-point test sheet.',
    qa: [
      ['How does the device survive a bad update?', 'The new firmware goes into a second slot and starts on trial. Only when it has reached the broker does it mark itself as good. If it restarts before that, the bootloader starts the old one again.'],
      ['Why is encryption alone not enough?', 'Without checking the certificate you may be talking to an attacker over a perfectly encrypted line. The root certificate proves who the server is.'],
      ['What decides the battery life?', 'The average current: time awake × current awake, plus the sleep current. For this node the short time awake uses about 50 times more than the sleep.'],
    ],
    topics: ['mqtt', 'iot-security', 'ota-updates', 'low-power-design'],
  },
}
