import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { readmeHtml, copiedAssets } from "../src/generated/readmeHtml.js";
import {
  DEMO_PROBES,
  enrichChipInfo,
  formatHardwareReportJson,
  formatHardwareReportMarkdown,
  parseConsoleRuntimeHints,
} from "../src/chipDatabase.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, "..");

// 1. Verify synced README HTML and assets
assert.ok(readmeHtml.length > 1000, "Rendered README HTML should not be empty");
for (const expectedText of [
  "35.8",
  "131",
  "0.18 (0.35)",
  "Electric current when powered over USB",
  "Electric current when powered over built-in LiPo connector",
  "./docs/ESP32-starfield.gif",
  "./docs/IMG-5684.JPG",
  "https://github.com/kreier/ESP32/tree/main/sniplets/Blink2020",
  "https://github.com/kreier/ESP32/tree/main/sniplets/ESP32_power_consumption",
  "https://github.com/kreier/ESP32/blob/main/sniplets/i2c_scan.ino",
  'href="../ESP8266"',
  'href="../t-display"',
]) {
  assert.ok(
    readmeHtml.includes(expectedText),
    `Expected README HTML to include: ${expectedText}`
  );
}

for (const asset of ["ESP32-starfield.gif", "IMG-5684.JPG", "ArduinoIDE_1.png"]) {
  assert.ok(copiedAssets.includes(asset), `Expected copiedAssets to include ${asset}`);
  assert.ok(
    fs.existsSync(path.join(siteDir, "public", "docs", asset)),
    `Expected asset file in public/docs/${asset}`
  );
}

// 2. Verify enrichChipInfo across ESP chip variants and edge cases
const esp32Single = enrichChipInfo({
  chipFamily: "ESP32",
  chipDescription: "ESP32-S0WD (revision v1.0)",
  features: ["Wi-Fi", "Single Core", "160MHz"],
  crystalFreq: 26,
  mac: "aa:bb:cc:dd:ee:ff",
  flashIdRaw: 0x1640ef,
  flashSize: "4MB",
});
assert.equal(esp32Single.isaShort, "Xtensa");
assert.equal(esp32Single.cores, 1);
assert.equal(esp32Single.maxFreqMHz, 160);
assert.equal(esp32Single.bluetoothSupported, false);
assert.equal(esp32Single.bluetooth, "Disabled in eFuse");
assert.equal(esp32Single.flashManufacturer, "Winbond");
assert.equal(esp32Single.flashSize, "4 MB");

const esp32Dual = enrichChipInfo(DEMO_PROBES.ESP32);
assert.equal(esp32Dual.cores, 2);
assert.equal(esp32Dual.maxFreqMHz, 240);
assert.equal(esp32Dual.wifiSupported, true);
assert.equal(esp32Dual.bluetoothSupported, true);

// ESP32-S2 esptool-js typo: "No Embedded Flash" emitted twice when psramCap === 0
const esp32S2 = enrichChipInfo({
  chipFamily: "ESP32-S2",
  chipDescription: "ESP32-S2 (revision v0.0)",
  features: ["Wi-Fi", "No Embedded Flash", "No Embedded Flash"],
  psramInfo: { cap: 0, sizeLabel: "None", vendor: "" },
  crystalFreq: 40,
  flashSize: "4MB",
});
assert.equal(
  esp32S2.features.filter((f) => f === "No Embedded Flash").length,
  1,
  "Should deduplicate esptool-js ESP32-S2 No Embedded Flash typo"
);
assert.equal(esp32S2.psramDetected, false);

const esp32S3 = enrichChipInfo(DEMO_PROBES["ESP32-S3"]);
assert.equal(esp32S3.psramDetected, true);
assert.match(esp32S3.psramStatus, /8MB/);
assert.equal(esp32S3.flashManufacturer, "GigaDevice");

const esp32C6 = enrichChipInfo(DEMO_PROBES["ESP32-C6"]);
assert.equal(esp32C6.isaShort, "RISC-V");
assert.match(esp32C6.wifi, /Wi-Fi 6/);
assert.match(esp32C6.ieee802154, /Thread/);

const esp32P4 = enrichChipInfo(DEMO_PROBES["ESP32-P4"]);
assert.equal(esp32P4.isaShort, "RISC-V");
assert.equal(esp32P4.maxFreqMHz, 400);
assert.equal(esp32P4.wifiSupported, false);
assert.equal(esp32P4.bluetoothSupported, false);
assert.equal(esp32P4.psramDetected, true);

const esp8266 = enrichChipInfo({ chipFamily: "ESP8266", flashSize: "4MB" });
assert.equal(esp8266.cores, 1);
assert.equal(esp8266.bluetoothSupported, false);

const futureChip = enrichChipInfo({
  chipFamily: "ESP32-Z99",
  chipDescription: "ESP32-Z99 (rev v0.1)",
  features: ["Wi-Fi"],
});
assert.equal(futureChip.chipFamily, "ESP32-Z99");

// 3. Verify runtime console PSRAM & firmware parser
assert.deepEqual(
  parseConsoleRuntimeHints("I (450) esp_psram: Found 8MB PSRAM device"),
  { psram: "8 MB" }
);
assert.deepEqual(
  parseConsoleRuntimeHints("I (312) spiram: SPI SRAM memory test OK, PSRAM: 4096KB"),
  { psram: "4 MB" }
);
assert.deepEqual(
  parseConsoleRuntimeHints("Adafruit CircuitPython 9.2.1 on 2024-11-20; ESP32-S3"),
  { firmware: "CircuitPython 9.2.1" }
);
assert.deepEqual(
  parseConsoleRuntimeHints("I (120) boot: ESP-IDF v5.3.1 2nd stage bootloader"),
  { firmware: "ESP-IDF v5.3.1" }
);

// 4. Verify report formatters
const md = formatHardwareReportMarkdown(esp32C6);
assert.ok(md.includes("ESP32-C6") && md.includes("RISC-V") && md.includes("IEEE 802.15.4"));
const parsedJson = JSON.parse(formatHardwareReportJson(esp32Dual));
assert.equal(parsedJson.chipFamily, "ESP32");
assert.equal(parsedJson.cores, 2);

console.log("All site & chipDatabase assertions passed!");
