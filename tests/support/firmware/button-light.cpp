#include "light.c"
#include "check.h"
static uint32_t now;
static bool led;
static void run(bool button, uint32_t ms) { for (uint32_t i = 0; i < ms; i++) led = light_update(button, now++); }
// Contacts that touch and part for 8 ms before they settle.
static void move(bool down) { for (int i = 0; i < 8; i++) run(i % 3 ? down : !down, 1); }
static void press(uint32_t ms) { move(true); run(true, ms); move(false); run(false, 60); }
int main() {
  now = 0xFFFFFFFFu - 5000;             // so the millisecond counter rolls over during the test
  run(false, 100); CHECK(!led);
  press(80); CHECK(led); run(false, 3000); CHECK(led);
  press(80); CHECK(!led);
  for (int i = 1; i <= 20; i++) { press(60); CHECK(led == (i % 2 == 1)); }
  CHECK(now < 100000);                  // it has rolled over
  move(true); run(true, 900); CHECK(!led); run(true, 130); CHECK(led);
  int changes = 0; bool before = led;
  for (int i = 0; i < 2000; i++) { run(true, 1); if (led != before) { changes++; before = led; } }
  CHECK(changes >= 7 && changes <= 8);  // 2 blinks a second
  move(false); changes = 0;
  for (int i = 0; i < 2000; i++) { run(false, 1); if (led != before) { changes++; before = led; } }
  CHECK(changes >= 7 && changes <= 8);
  press(80); CHECK(!led); run(false, 1000); CHECK(!led);
}
