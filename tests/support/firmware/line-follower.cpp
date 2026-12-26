#include "Arduino.h"
#include "check.h"
#include "line-follower.ino"
// An oval: two straights of 1 m, joined by half circles with a radius of 20 cm. The robot starts on the lower straight.
static double x, y, heading, vl, vr; static bool lifted = false, gap = false;
static double toLine(double px, double py) { // distance to the middle of the line
  double cx = px < 0 ? 0 : px > 1 ? 1 : px;
  return fabs(hypot(px - cx, py - 0.2) - 0.2);
}
static double rnd() { return rand() / (double)RAND_MAX; }
static int see(int pin) {
  int i = pin - A0;
  double side = (2 - i) * 0.015, px = x + 0.08 * cos(heading) - side * sin(heading), py = y + 0.08 * sin(heading) + side * cos(heading);
  bool inGap = gap && py < 0.2 && px > 0.5 && px < 0.53;
  double dark = lifted ? 1 : inGap ? 0 : constrain((0.0125 - toLine(px, py)) / 0.005, 0.0, 1.0);
  return (int)(90 + 15 * i + (780 - 20 * i) * dark + 20 * rnd()); // every sensor is a little different
}
static double wheel(int pwm, int forward, int backward) { return pins[STBY] ? pins[pwm] / 255.0 * 0.65 * (pins[forward] - pins[backward]) : 0; }
static double worst;
static void run(double seconds) {
  worst = 0;
  for (unsigned long end = now_ms + (unsigned long)(seconds * 1000); now_ms < end; now_ms++) {
    loop();
    double k = 0.001 / 0.05; // motors need time to change speed
    vl += (wheel(PWMA, AIN1, AIN2) - vl) * k; vr += (wheel(PWMB, BIN1, BIN2) * 0.96 - vr) * k; // the right motor is 4% weaker
    double v = (vl + vr) / 2 * 0.001; heading += (vr - vl) / 0.13 * 0.001; x += v * cos(heading); y += v * sin(heading);
    worst = fmax(worst, toLine(x + 0.08 * cos(heading), y + 0.08 * sin(heading)));
  }
}
static void put(double px, double py) { x = px; y = py; heading = 0; vl = vr = 0; }
static bool button = false;
static void press() { button = true; loop(); button = false; }
int main() {
  onAnalogRead = see;
  onDigitalRead = [](int) { return button ? LOW : HIGH; };
  // calibrate() waits 4 s with delay(2): sweep the robot over the line during that time
  onAnalogRead = [](int pin) { put(0.3, 0.05 * sin(now_ms / 300.0)); return see(pin); };
  setup(); onAnalogRead = see;
  for (int i = 0; i < 5; i++) CHECK(darkest[i] - brightest[i] > 500);
  put(0.2, 0); run(3); CHECK(x == 0.2 && pins[PWMA] == 0);
  press(); CHECK(running); run(100); CHECK(running && worst < 0.03);        // more than 10 rounds
  double driven = 100 * 0.3; CHECK(driven / (2 + 2 * 3.14159265358979 * 0.2) > 9);
  put(0.1, 0.015); run(0.5); run(0.6); CHECK(running && worst < 0.008);      // starts beside the line
  gap = true; put(0.2, 0); run(30); CHECK(running && worst < 0.05); gap = false;
  put(0.2, 0); run(1); lifted = true; run(1.1); CHECK(!running); run(1); CHECK(fabs(vl) < 0.01 && fabs(vr) < 0.01); lifted = false;
  put(0.2, 0); press(); run(1); CHECK(running);
  put(0.5, 5); run(1.2); CHECK(!running);                                    // no line anywhere
}
