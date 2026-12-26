#include "Arduino.h"
#include "check.h"
#include "secure-node.ino"
static void wake() { now_ms = 0; marked_good = false; announced[0] = 0; trusted = ""; try { setup(); CHECK(false); } catch (Slept &) {} CHECK(sleep_us == 300000000ull); }
int main() {
  CHECK(is_newer("1.0.1", "1.0.0") && is_newer("1.10.0", "1.9.9") && is_newer("2.0.0", "1.99.99"));
  for (const char *bad : {"1.0.0", "0.9.9", "", "1.1", "1.1.0-beta", "1.1.0.1", "latest"}) CHECK(!is_newer(bad, "1.0.0"));
  CHECK(verifyRollbackLater());
  flash = {{"wifi", "a"}, {"wifiPass", "b"}, {"user", "node7"}, {"pass", "c"}};
  wake(); CHECK(marked_good && trusted == "test root" && httpUpdate.updates == 0);
  CHECK(broker.last["nodes/node7/data"] == "{\"mv\":1850,\"version\":\"1.0.0\"}" && now_ms < 3000);
  broker.retained["nodes/latest-version"] = "0.9.0"; wake(); CHECK(httpUpdate.updates == 0);
  broker.retained["nodes/latest-version"] = "1.1.0"; wake(); CHECK(httpUpdate.updates == 1 && httpUpdate.url.rfind("https://", 0) == 0 && marked_good);
  // Firmware that cannot reach the broker or the Wi-Fi never marks itself as good, so the bootloader goes back.
  broker.up = false; wake(); CHECK(!marked_good && httpUpdate.updates == 1);
  broker.up = true; WiFi.up = false; wake(); CHECK(!marked_good && now_ms > 30000);
}
