#include "Arduino.h"
#include "check.h"
#include "room-monitor.ino"
static void run(unsigned long ms) { for (unsigned long end = now_ms + ms; now_ms < end; now_ms += 10) loop(); }
int main() {
  setup(); run(300000);
  std::string data = dataTopic, status = statusTopic;
  CHECK(broker.count[data] >= 29 && broker.count[data] <= 31);
  CHECK(broker.last[data] == "{\"t\":27.4,\"h\":61.0}");
  CHECK(broker.retained[status] == "online" && broker.willTopic == status && broker.will == "offline");
  WiFi.up = false; int n = broker.count[data]; run(120000); CHECK(broker.count[data] == n);
  broker.retained[status] = "offline"; WiFi.up = true; run(20000);
  CHECK(broker.retained[status] == "online" && broker.count[data] > n);
  broker.up = false; run(60000); broker.up = true; run(20000); CHECK(broker.connected);
  dht_t = dht_h = NAN; n = broker.count[data]; run(30000);
  CHECK(broker.count[data] == n && broker.retained[status] == "sensor error");
  WiFi.up = false; run(20000); WiFi.up = true; run(20000); CHECK(broker.retained[status] == "sensor error");
  dht_t = -5.25f; dht_h = 100; run(20000);
  CHECK(broker.retained[status] == "online" && broker.last[data].find("\"h\":100.0") != std::string::npos);
}
