#include "Arduino.h"
#include "check.h"
#include "smart-tank.ino"
static double level = 50, inflow = 0.5, use = 0.2;  // percent, percent a second
static bool echoWire = true, water = true; static int reading = 0;
static bool on() { return pins[PUMP] == PUMP_ON; }
static void run(double seconds) {
  for (unsigned long end = now_ms + (unsigned long)(seconds * 1000), before = now_ms; now_ms < end; before = now_ms) {
    loop(); now_ms += 10;
    double s = (now_ms - before) / 1000.0;
    level += ((on() && water ? inflow : 0) - use) * s;
    level = constrain(level, 0, 100);
  }
}
static double until(bool pump, double limit = 900) { for (int i = 0; i < limit * 10; i++) { if (on() == pump) return level; run(0.1); } return -1; }
static void command(const char *text) { broker.send(text); run(2); }
int main() {
  onPulse = [] { // every 7th single reading is nonsense
    if (!echoWire) return 0ul;
    return ++reading % 7 == 0 ? 200ul : (unsigned long)((EMPTY_CM - level / 100 * (EMPTY_CM - FULL_CM)) * 58);
  };
  setup(); CHECK(!on() && modes[PUMP] == OUTPUT);
  run(5); CHECK(!on());
  double start = until(true); CHECK(start > 28 && start <= 30.5);
  use = 0; double stop = until(false); CHECK(stop >= 89.5 && stop < 92);
  CHECK(broker.last[stateTopic].find("\"mode\":\"auto\",\"fault\":\"none\"") != std::string::npos);
  WiFi.up = false; use = 0.2; start = until(true); CHECK(start > 28 && start <= 30.5); use = 0; stop = until(false); CHECK(stop >= 89.5 && stop < 92); WiFi.up = true;
  use = 0.2; until(true); water = false; unsigned long t = now_ms; until(false); CHECK(now_ms - t > 55000 && now_ms - t < 65000);
  run(600); CHECK(!on() && tank.fault == DRY_RUN && broker.last[stateTopic].find("dry run") != std::string::npos);
  water = true; command("reset"); CHECK(on() && tank.fault == NO_FAULT);
  echoWire = false; run(1.3); CHECK(on()); run(4); CHECK(!on() && tank.fault == SENSOR_FAULT);
  echoWire = true; run(3); CHECK(on() && tank.fault == NO_FAULT);
  command("off"); CHECK(!on()); level = 10; use = 0; run(60); CHECK(!on());
  tank = Tank(); setup(); run(30); CHECK(!on() && !tank.enabled);   // still off after a power cut
  command("autoooooooo"); command("on"); CHECK(!on());
  command("auto"); CHECK(on());
}
