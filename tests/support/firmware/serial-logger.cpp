#include "console.c"
#include "check.h"
#include <initializer_list>
static char out[80];
static const char *type(const char *text) { for (; *text; text++) console_rx((uint8_t)*text); console_task(335, out, sizeof out); return out; }
int main() {
  CHECK(!strcmp(type("read\r\n"), "26.9 C\r\n"));
  CHECK(!*type(""));
  CHECK(!strcmp(type("rate 500\n"), "ok\r\n") && log_period == 500);
  for (const char *bad : {"rate 50\n", "rate abc\n", "rate 5x\n", "rate 60001\n", "rate -100\n", "rate 99999999999999999999\n"}) CHECK(!strncmp(type(bad), "error: rate", 11) && log_period == 500);
  for (const char *bad : {"rate\n", "reads\n", "RATE 500\n"}) CHECK(!strncmp(type(bad), "error: unknown", 14) && log_period == 500);
  for (int i = 0; i < 100; i++) { console_rx('x'); console_task(0, out, sizeof out); CHECK(!*out); }
  CHECK(!strncmp(type("\r\n"), "error: line too long", 20) && !*type(""));
  CHECK(!strcmp(type("stop\r"), "ok\r\n") && log_period == 0);
  // Ten commands arrive while the main loop is only just keeping up.
  int answers = 0;
  for (int i = 0; i < 10; i++) { for (const char *c = "help\r\n"; *c; c++) console_rx((uint8_t)*c); if (i % 5 == 4) for (int k = 0; k < 6; k++) { console_task(0, out, sizeof out); answers += !strncmp(out, "read |", 6); } }
  CHECK(answers == 10);
  // A full buffer drops letters and damages nothing.
  for (int i = 0; i < 500; i++) console_rx('y');
  console_task(0, out, sizeof out); type("\n"); CHECK(!strncmp(out, "error", 5));
  CHECK(!strcmp(type("read\n"), "26.9 C\r\n"));
  CHECK(tenths_of_degree(0) == 0 && tenths_of_degree(4095) == 3300);
}
