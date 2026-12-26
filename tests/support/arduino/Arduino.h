// A tiny stand-in for the Arduino and ESP32 functions that our project sketches use, so that
// tests/unit/firmware.test.ts can run them on a computer. Time moves only when a test moves it.
#pragma once
#include <assert.h>
#include <math.h>
#include <stdarg.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <algorithm>
#include <functional>
#include <map>
#include <string>

inline unsigned long now_ms = 0;
inline unsigned long millis() { return now_ms; }
inline void delay(unsigned long ms) { now_ms += ms; }
inline void delayMicroseconds(unsigned int) {}
enum { LOW, HIGH, INPUT, OUTPUT, INPUT_PULLUP };
enum { A0 = 14, A1, A2, A3, A4, A5 };
inline std::map<int, int> pins, modes;
inline void pinMode(int pin, int mode) { modes[pin] = mode; }
inline void digitalWrite(int pin, int value) { pins[pin] = value; }
inline void analogWrite(int pin, int value) { assert(value >= 0 && value <= 255); pins[pin] = value; }
inline std::function<int(int)> onDigitalRead = [](int) { return 1; }, onAnalogRead = [](int) { return 0; };
inline int digitalRead(int pin) { return onDigitalRead(pin); }
inline int analogRead(int pin) { return onAnalogRead(pin); }
inline uint32_t analogReadMilliVolts(int) { return 1850; }
inline std::function<unsigned long()> onPulse = [] { return 0ul; };
inline unsigned long pulseIn(int, int, unsigned long) { return onPulse(); }
using std::max;
using std::min;
#define constrain(x, low, high) ((x) < (low) ? (low) : (x) > (high) ? (high) : (x))

struct String : std::string {
  using std::string::string;
  String(const std::string &s) : std::string(s) {}
};
struct SerialPort {
  void begin(long) {}
  void printf(const char *, ...) {}
  void println(const String &) {}
  void println(const char * = "") {}
};
inline SerialPort Serial;

enum { WL_CONNECTED = 3, WL_DISCONNECTED = 6, WIFI_STA = 1 };
struct {
  bool up = true;
  int status() { return up ? WL_CONNECTED : WL_DISCONNECTED; }
  void mode(int) {}
  void begin(const char *, const char *) {}
} inline WiFi;
struct WiFiClient { void setConnectionTimeout(int) {} };
inline std::string trusted;
struct WiFiClientSecure : WiFiClient { void setCACert(const char *ca) { trusted = ca; } };

/// What the broker sees.
struct Broker {
  bool up = true, connected = false;
  std::string client, willTopic, will;
  std::map<std::string, std::string> last, retained;
  std::map<std::string, int> count;
  std::function<void(char *, uint8_t *, unsigned int)> receive;
  void send(const std::string &text) { receive(nullptr, (uint8_t *)text.data(), text.size()); }
} inline broker;
struct PubSubClient {
  std::string waiting;
  PubSubClient(WiFiClient &) {}
  void setServer(const char *, int) {}
  void setSocketTimeout(int) {}
  void setCallback(std::function<void(char *, uint8_t *, unsigned int)> f) { broker.receive = f; }
  bool connected() { return broker.connected = broker.connected && broker.up && WiFi.up; }
  bool connect(const char *id) { broker.client = id; return broker.connected = broker.up && WiFi.up; }
  bool connect(const char *id, const char *, const char *) { return connect(id); }
  bool connect(const char *id, const char *topic, int, bool, const char *text) { broker.willTopic = topic; broker.will = text; return connect(id); }
  bool publish(const char *topic, const char *text, bool keep = false) {
    if (!connected()) return false;
    broker.last[topic] = text; broker.count[topic]++;
    if (keep) broker.retained[topic] = text;
    return true;
  }
  void subscribe(const char *topic) { waiting = broker.retained.count(topic) ? broker.retained[topic] : ""; }
  void loop() { if (!waiting.empty()) { std::string text = waiting; waiting = ""; broker.send(text); } }
  void disconnect() { broker.connected = false; }
};

enum { DHT22 = 22 };
inline float dht_t = 27.4f, dht_h = 61;
struct DHT { DHT(int, int) {} void begin() {} float readTemperature() { return dht_t; } float readHumidity() { return dht_h; } };

inline std::map<std::string, std::string> flash;
struct Preferences {
  void begin(const char *, bool = false) {}
  void end() {}
  bool getBool(const char *key, bool other) { return flash.count(key) ? flash[key] == "1" : other; }
  void putBool(const char *key, bool value) { flash[key] = value ? "1" : "0"; }
  String getString(const char *key) { return flash[key]; }
};

struct Slept {};
inline uint64_t sleep_us = 0;
inline void esp_sleep_enable_timer_wakeup(uint64_t us) { sleep_us = us; }
[[noreturn]] inline void esp_deep_sleep_start() { throw Slept(); }
inline bool marked_good = false;
inline void esp_ota_mark_app_valid_cancel_rollback() { marked_good = true; }
struct {
  int updates = 0;
  std::string url;
  void update(WiFiClientSecure &, const char *from) { updates++; url = from; }
  String getLastErrorString() { return ""; }
} inline httpUpdate;
