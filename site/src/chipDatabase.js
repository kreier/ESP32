/**
 * Enriched Espressif SoC specifications, JEDEC flash ID decoding,
 * USB-UART bridge identification, eFuse feature overrides, and
 * runtime serial console hint extraction.
 */

export const CHIP_DATABASE = {
  ESP32: {
    family: "ESP32",
    tagline: "Classic dual-core Wi-Fi + Bluetooth SoC",
    architecture: "Xtensa LX6 32-bit",
    isaShort: "Xtensa",
    cores: 2,
    coreDetail: "Dual-core Xtensa LX6 (Pro + App CPU)",
    maxFreqMHz: 240,
    coprocessor: "ULP (FSM)",
    sram: "520 KB SRAM (+ 16 KB RTC SRAM)",
    rom: "448 KB",
    wifi: "Wi-Fi 4 (802.11 b/g/n, 2.4 GHz, up to 150 Mbps)",
    bluetooth: "Bluetooth 4.2 BR/EDR + BLE",
    ieee802154: null,
    usb: "External USB-UART bridge required",
    psramSupport: "Up to 16 MB external Quad SPI PSRAM (or embedded on PICO-V3-02)",
    gpio: 34,
    highlights: ["12-bit SAR ADC", "2× 8-bit DAC", "10× Touch", "Ethernet MAC", "CAN (TWAI)", "Hall Sensor"],
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf",
  },
  "ESP32-S2": {
    family: "ESP32-S2",
    tagline: "Single-core Wi-Fi MCU with native USB OTG",
    architecture: "Xtensa LX7 32-bit",
    isaShort: "Xtensa",
    cores: 1,
    coreDetail: "Single-core Xtensa LX7",
    maxFreqMHz: 240,
    coprocessor: "ULP-RISC-V & ULP-FSM",
    sram: "320 KB SRAM (+ 16 KB RTC SRAM)",
    rom: "128 KB",
    wifi: "Wi-Fi 4 (802.11 b/g/n, 2.4 GHz, up to 150 Mbps)",
    bluetooth: "None",
    ieee802154: null,
    usb: "Native USB 1.1 OTG (Full-Speed)",
    psramSupport: "Up to 1 GB external Quad SPI (or 2/4 MB embedded on FH4R2)",
    gpio: 43,
    highlights: ["USB OTG", "14× Touch", "LCD & Camera Interface", "2× 8-bit DAC", "Time-of-Flight Wi-Fi"],
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/esp32-s2_datasheet_en.pdf",
  },
  "ESP32-S3": {
    family: "ESP32-S3",
    tagline: "Dual-core AI/display SoC with Wi-Fi, BLE 5 & USB",
    architecture: "Xtensa LX7 32-bit (with AI Vector instructions)",
    isaShort: "Xtensa",
    cores: 2,
    coreDetail: "Dual-core Xtensa LX7 with SIMD/vector extensions",
    maxFreqMHz: 240,
    coprocessor: "ULP-RISC-V & ULP-FSM",
    sram: "512 KB SRAM (+ 16 KB RTC SRAM)",
    rom: "384 KB",
    wifi: "Wi-Fi 4 (802.11 b/g/n, 2.4 GHz, up to 150 Mbps)",
    bluetooth: "Bluetooth 5.0 LE (Long Range & 2 Mbps PHY)",
    ieee802154: null,
    usb: "USB 1.1 OTG + USB Serial/JTAG",
    psramSupport: "Up to 32 MB Octal/Quad SPI (2/8 MB embedded on N8R2/N8R8/PICO)",
    gpio: 45,
    highlights: ["AI Vector Extensions", "USB OTG + JTAG", "8/16-bit LCD & Camera", "14× Touch", "Octal SPI Flash/PSRAM"],
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/esp32-s3_datasheet_en.pdf",
  },
  "ESP32-C2": {
    family: "ESP32-C2",
    tagline: "Compact cost-optimized RISC-V Wi-Fi 4 + BLE 5 SoC",
    architecture: "RISC-V 32-bit (RV32IMC)",
    isaShort: "RISC-V",
    cores: 1,
    coreDetail: "Single-core 32-bit RISC-V",
    maxFreqMHz: 120,
    coprocessor: "None",
    sram: "272 KB SRAM",
    rom: "576 KB",
    wifi: "Wi-Fi 4 (802.11 b/g/n, 2.4 GHz)",
    bluetooth: "Bluetooth 5.0 LE",
    ieee802154: null,
    usb: "External USB-UART bridge required",
    psramSupport: "Not supported",
    gpio: 14,
    highlights: ["RISC-V Core", "Ultra-compact QFN24", "Low-cost IoT", "SPI/I2C/UART", "12-bit ADC"],
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/esp8684_datasheet_en.pdf",
  },
  "ESP32-C3": {
    family: "ESP32-C3",
    tagline: "Single-core RISC-V Wi-Fi 4 + BLE 5 SoC",
    architecture: "RISC-V 32-bit (RV32IMC)",
    isaShort: "RISC-V",
    cores: 1,
    coreDetail: "Single-core 32-bit RISC-V",
    maxFreqMHz: 160,
    coprocessor: "None",
    sram: "400 KB SRAM (+ 8 KB RTC SRAM)",
    rom: "384 KB",
    wifi: "Wi-Fi 4 (802.11 b/g/n, 2.4 GHz, up to 150 Mbps)",
    bluetooth: "Bluetooth 5.0 LE (Long Range & Mesh)",
    ieee802154: null,
    usb: "Built-in USB Serial/JTAG controller",
    psramSupport: "Not supported",
    gpio: 22,
    highlights: ["RISC-V Core", "USB Serial/JTAG", "TWAI (CAN)", "Hardware AES/SHA/RSA", "12-bit ADC"],
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/esp32-c3_datasheet_en.pdf",
  },
  "ESP32-C5": {
    family: "ESP32-C5",
    tagline: "Dual-band Wi-Fi 6 + BLE 5 + IEEE 802.15.4 RISC-V SoC",
    architecture: "RISC-V 32-bit (RV32IMAC)",
    isaShort: "RISC-V",
    cores: 1,
    coreDetail: "Single-core 32-bit RISC-V (HP) + LP RISC-V",
    maxFreqMHz: 240,
    coprocessor: "LP RISC-V (40 MHz)",
    sram: "384 KB HP SRAM (+ 16 KB LP SRAM)",
    rom: "320 KB",
    wifi: "Wi-Fi 6 (802.11ax, Dual-Band 2.4 & 5 GHz)",
    bluetooth: "Bluetooth 5.0 LE",
    ieee802154: "Thread 1.3 / Zigbee 3.0 / Matter",
    usb: "Built-in USB Serial/JTAG controller",
    psramSupport: "Supported via Quad SPI",
    gpio: 29,
    highlights: ["5 GHz Wi-Fi 6", "RISC-V HP+LP", "Matter / Thread / Zigbee", "SDIO 2.0", "USB Serial/JTAG"],
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/esp32-c5_datasheet_en.pdf",
  },
  "ESP32-C6": {
    family: "ESP32-C6",
    tagline: "RISC-V Wi-Fi 6 + BLE 5.3 + Thread/Zigbee SoC",
    architecture: "RISC-V 32-bit (RV32IMAC)",
    isaShort: "RISC-V",
    cores: 1,
    coreDetail: "High-Performance 32-bit RISC-V + Low-Power RISC-V",
    maxFreqMHz: 160,
    coprocessor: "LP RISC-V (20 MHz)",
    sram: "512 KB HP SRAM (+ 16 KB LP SRAM)",
    rom: "320 KB",
    wifi: "Wi-Fi 6 (802.11ax, 2.4 GHz, OFDMA & TWT)",
    bluetooth: "Bluetooth 5.3 LE",
    ieee802154: "Thread 1.3 / Zigbee 3.0 / Matter",
    usb: "Built-in USB Serial/JTAG controller",
    psramSupport: "Not supported",
    gpio: 30,
    highlights: ["Wi-Fi 6 + TWT", "Thread / Zigbee / Matter", "LP RISC-V Core", "2× TWAI (CAN)", "USB Serial/JTAG"],
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/esp32-c6_datasheet_en.pdf",
  },
  "ESP32-C61": {
    family: "ESP32-C61",
    tagline: "Cost-effective RISC-V Wi-Fi 6 + BLE 5.3 SoC with PSRAM",
    architecture: "RISC-V 32-bit (RV32IMAC)",
    isaShort: "RISC-V",
    cores: 1,
    coreDetail: "Single-core 32-bit RISC-V",
    maxFreqMHz: 160,
    coprocessor: "None",
    sram: "320 KB SRAM",
    rom: "256 KB",
    wifi: "Wi-Fi 6 (802.11ax, 2.4 GHz)",
    bluetooth: "Bluetooth 5.3 LE",
    ieee802154: null,
    usb: "Built-in USB Serial/JTAG controller",
    psramSupport: "Supported via Quad SPI (in-package or external)",
    gpio: 22,
    highlights: ["Wi-Fi 6", "BLE 5.3", "Quad SPI PSRAM", "USB Serial/JTAG", "TEE Security"],
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/esp32-c61_datasheet_en.pdf",
  },
  "ESP32-H2": {
    family: "ESP32-H2",
    tagline: "Low-power RISC-V Thread/Zigbee + BLE 5.3 SoC",
    architecture: "RISC-V 32-bit (RV32IMAC)",
    isaShort: "RISC-V",
    cores: 1,
    coreDetail: "Single-core 32-bit RISC-V",
    maxFreqMHz: 96,
    coprocessor: "None",
    sram: "320 KB SRAM (+ 4 KB LP memory)",
    rom: "128 KB",
    wifi: "None",
    bluetooth: "Bluetooth 5.3 LE",
    ieee802154: "Thread 1.3 / Zigbee 3.0 / Matter",
    usb: "Built-in USB Serial/JTAG controller",
    psramSupport: "Not supported",
    gpio: 19,
    highlights: ["IEEE 802.15.4 Radio", "Bluetooth 5.3 LE", "Ultra-low Power", "USB Serial/JTAG", "ECDSA / Hardware Crypto"],
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/esp32-h2_datasheet_en.pdf",
  },
  "ESP32-H4": {
    family: "ESP32-H4",
    tagline: "Dual-core RISC-V BLE 5.4 + IEEE 802.15.4 SoC",
    architecture: "RISC-V 32-bit (RV32IMAC)",
    isaShort: "RISC-V",
    cores: 2,
    coreDetail: "Dual-core 32-bit RISC-V",
    maxFreqMHz: 96,
    coprocessor: "LP core",
    sram: "320 KB SRAM",
    rom: "128 KB",
    wifi: "None",
    bluetooth: "Bluetooth 5.4 LE",
    ieee802154: "Thread / Zigbee / Matter",
    usb: "Built-in USB OTG + USB Serial/JTAG",
    psramSupport: "Supported",
    gpio: 35,
    highlights: ["Dual RISC-V", "BLE 5.4", "802.15.4", "Low Power"],
    datasheetUrl: "https://www.espressif.com/en/products/socs/esp32-h4",
  },
  "ESP32-H21": {
    family: "ESP32-H21",
    tagline: "Enhanced RISC-V IEEE 802.15.4 + BLE 5.3 SoC",
    architecture: "RISC-V 32-bit (RV32IMAC)",
    isaShort: "RISC-V",
    cores: 1,
    coreDetail: "Single-core 32-bit RISC-V",
    maxFreqMHz: 96,
    coprocessor: "None",
    sram: "320 KB SRAM",
    rom: "128 KB",
    wifi: "None",
    bluetooth: "Bluetooth 5.3 LE",
    ieee802154: "Thread / Zigbee / Matter",
    usb: "Built-in USB Serial/JTAG controller",
    psramSupport: "Not supported",
    gpio: 19,
    highlights: ["IEEE 802.15.4", "BLE 5.3", "Integrated DC-DC", "USB Serial/JTAG"],
    datasheetUrl: "https://www.espressif.com/en/products/socs",
  },
  "ESP32-P4": {
    family: "ESP32-P4",
    tagline: "High-performance dual-core RISC-V multimedia MCU",
    architecture: "RISC-V 32-bit (RV32IMAFC + AI extensions)",
    isaShort: "RISC-V",
    cores: 2,
    coreDetail: "Dual-core HP 32-bit RISC-V (with FPU & AI PIE) + LP RISC-V",
    maxFreqMHz: 400,
    coprocessor: "LP RISC-V (40 MHz)",
    sram: "768 KB HP L2MEM (+ 32 KB LP SRAM + 8 KB TCM)",
    rom: "128 KB",
    wifi: "None (pair with ESP-Hosted co-processor)",
    bluetooth: "None",
    ieee802154: null,
    usb: "USB 2.0 High-Speed OTG (480 Mbps) + USB Serial/JTAG",
    psramSupport: "Up to 32 MB High-Speed Hex/Octal PSRAM (often in-package)",
    gpio: 55,
    highlights: ["400 MHz Dual RISC-V", "MIPI-CSI & MIPI-DSI", "H.264 & JPEG Codec", "USB 2.0 HS OTG", "100M Ethernet MAC", "55 GPIOs"],
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/esp32-p4_datasheet_en.pdf",
  },
  "ESP32-S31": {
    family: "ESP32-S31",
    tagline: "Next-gen dual-core RISC-V Wi-Fi 6 + BLE + 802.15.4 SoC",
    architecture: "RISC-V 32-bit",
    isaShort: "RISC-V",
    cores: 2,
    coreDetail: "Dual-core 32-bit RISC-V + LP RISC-V",
    maxFreqMHz: 320,
    coprocessor: "LP RISC-V",
    sram: "512 KB SRAM",
    rom: "320 KB",
    wifi: "Wi-Fi 6 (802.11ax)",
    bluetooth: "Bluetooth 5.x LE",
    ieee802154: "Thread / Zigbee / Matter",
    usb: "USB OTG + USB Serial/JTAG",
    psramSupport: "Supported",
    gpio: 45,
    highlights: ["Dual RISC-V", "Wi-Fi 6", "BLE + 802.15.4", "USB OTG"],
    datasheetUrl: "https://www.espressif.com/en/products/socs",
  },
  "ESP32-E22": {
    family: "ESP32-E22",
    tagline: "High-speed RISC-V Wi-Fi 6E / BLE SoC",
    architecture: "RISC-V 32-bit",
    isaShort: "RISC-V",
    cores: 2,
    coreDetail: "Dual-core 32-bit RISC-V",
    maxFreqMHz: 240,
    coprocessor: "LP core",
    sram: "512 KB SRAM",
    rom: "256 KB",
    wifi: "Wi-Fi 6 / 6E",
    bluetooth: "Bluetooth 5.x LE",
    ieee802154: null,
    usb: "USB Serial/JTAG",
    psramSupport: "Supported",
    gpio: 32,
    highlights: ["RISC-V", "Wi-Fi 6E", "Bluetooth LE"],
    datasheetUrl: "https://www.espressif.com/en/products/socs",
  },
  ESP8266: {
    family: "ESP8266",
    tagline: "Classic low-cost Wi-Fi microcontroller",
    architecture: "Xtensa L106 32-bit",
    isaShort: "Xtensa",
    cores: 1,
    coreDetail: "Single-core Xtensa Diamond L106",
    maxFreqMHz: 160,
    coprocessor: "None",
    sram: "160 KB SRAM (~80 KB user DRAM)",
    rom: "64 KB",
    wifi: "Wi-Fi 4 (802.11 b/g/n, 2.4 GHz)",
    bluetooth: "None",
    ieee802154: null,
    usb: "External USB-UART bridge required",
    psramSupport: "Not supported",
    gpio: 17,
    highlights: ["Xtensa L106", "80/160 MHz", "10-bit ADC", "Wi-Fi 4"],
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/0a-esp8266ex_datasheet_en.pdf",
  },
};

export const JEDEC_MANUFACTURERS = {
  0x01: "Infineon / Cypress",
  0x0b: "XTX",
  0x1c: "EON",
  0x1f: "Adesto / Renesas",
  0x20: "XMC / Micron",
  0x5e: "Zbit",
  0x68: "Boya",
  0x85: "Puya",
  0x9d: "ISSI",
  0xa1: "Fudan Micro",
  0xbf: "SST / Microchip",
  0xc2: "Macronix (MXIC)",
  0xc8: "GigaDevice",
  0xef: "Winbond",
};

export const USB_BRIDGES = {
  0x303a: {
    vendor: "Espressif Systems",
    chips: {
      0x1001: "Native USB Serial/JTAG",
      0x0002: "ESP32-S2 USB OTG",
      0x0009: "ESP32-S3 USB OTG",
      0x4001: "Espressif USB Bridge",
    },
    defaultName: "Espressif Native USB",
  },
  0x10c4: {
    vendor: "Silicon Labs",
    chips: {
      0xea60: "CP2102 / CP2109 USB-UART",
      0xea70: "CP2105 Dual USB-UART",
      0xea71: "CP2108 Quad USB-UART",
    },
    defaultName: "Silicon Labs CP210x USB-UART",
  },
  0x1a86: {
    vendor: "WCH (QinHeng)",
    chips: {
      0x7523: "CH340 / CH341 USB-UART",
      0x55d4: "CH9102 USB-UART",
      0x55d3: "CH343 USB-UART",
    },
    defaultName: "WCH CH34x / CH9102 USB-UART",
  },
  0x0403: {
    vendor: "FTDI",
    chips: {
      0x6001: "FT232R USB-UART",
      0x6010: "FT2232H Dual USB-UART/JTAG",
      0x6014: "FT232H USB-UART/JTAG",
      0x6015: "FT231X USB-UART",
    },
    defaultName: "FTDI USB-UART",
  },
  0x067b: {
    vendor: "Prolific",
    chips: {
      0x2303: "PL2303 USB-UART",
    },
    defaultName: "Prolific USB-UART",
  },
};

function normalizeFamilyKey(chipFamily) {
  if (!chipFamily || typeof chipFamily !== "string") return "";
  const upper = chipFamily.trim().toUpperCase();
  if (CHIP_DATABASE[upper]) return upper;

  const sortedKeys = Object.keys(CHIP_DATABASE).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (upper.startsWith(`${key} `) || upper.startsWith(`${key}(`)) {
      return key;
    }
  }
  if (/^ESP32-(?:D\d|S0|U\d|PICO)/.test(upper)) {
    return "ESP32";
  }
  return upper;
}

export function decodeFlashId(flashIdRaw) {
  if (typeof flashIdRaw !== "number" || !Number.isFinite(flashIdRaw) || flashIdRaw <= 0) {
    return null;
  }
  const mfgByte = flashIdRaw & 0xff;
  const memTypeByte = (flashIdRaw >> 8) & 0xff;
  const capByte = (flashIdRaw >> 16) & 0xff;
  const hex2 = (n) => n.toString(16).padStart(2, "0");

  return {
    raw: flashIdRaw,
    manufacturerIdHex: `0x${hex2(mfgByte)}`,
    manufacturerName: JEDEC_MANUFACTURERS[mfgByte] || `Unknown (0x${hex2(mfgByte)})`,
    deviceIdHex: `0x${hex2(memTypeByte)}${hex2(capByte)}`,
  };
}

export function describeUsbBridge(usbInfo) {
  if (!usbInfo || (usbInfo.vendorId == null && usbInfo.productId == null)) {
    return {
      label: "Serial Port (VID/PID hidden by driver or browser)",
      vidPid: null,
    };
  }
  const vid = usbInfo.vendorId;
  const pid = usbInfo.productId;
  const hex4 = (n) => (n != null ? `0x${n.toString(16).padStart(4, "0")}` : "----");
  const entry = USB_BRIDGES[vid];
  const label = entry
    ? entry.chips[pid] || entry.defaultName
    : `USB Serial Device (${hex4(vid)}:${hex4(pid)})`;
  return {
    label,
    vidPid: `${hex4(vid)}:${hex4(pid)}`,
  };
}

function formatSizeSpacing(sizeStr) {
  if (!sizeStr) return null;
  return String(sizeStr).replace(/(\d+)(KB|MB|GB)/gi, "$1 $2");
}

function parseEmbeddedFromFeatures(features, chipFamilyKey, psramInfo) {
  let embeddedFlash = null;
  let embeddedPsram = null;
  const cleanedFeatures = [];

  for (const raw of features || []) {
    const feat = String(raw).trim();
    if (!feat) continue;

    // esptool-js ESP32-S2 has a known bug where psramCap === 0 emits "No Embedded Flash"
    if (
      chipFamilyKey === "ESP32-S2" &&
      feat === "No Embedded Flash" &&
      cleanedFeatures.includes("No Embedded Flash")
    ) {
      continue;
    }

    cleanedFeatures.push(feat);

    if (/^Embedded Flash/i.test(feat)) {
      embeddedFlash = feat;
    } else if (/^Embedded PSRAM/i.test(feat)) {
      embeddedPsram = feat;
    }
  }

  // Explicit PSRAM probe from eFuse (handles ESP32-S2 / ESP32-S3 cleanly)
  if (psramInfo && psramInfo.sizeLabel) {
    if (psramInfo.sizeLabel === "None") {
      embeddedPsram = null;
    } else {
      embeddedPsram = psramInfo.vendor
        ? `Embedded PSRAM ${psramInfo.sizeLabel} (${psramInfo.vendor})`
        : `Embedded PSRAM ${psramInfo.sizeLabel}`;
    }
  }

  return { embeddedFlash, embeddedPsram, cleanedFeatures };
}

/**
 * Combine live esptool-js probe telemetry with the SoC hardware database.
 */
export function enrichChipInfo(probe) {
  const familyKey = normalizeFamilyKey(probe?.chipFamily || probe?.chipDescription || "");
  const baseSpec = CHIP_DATABASE[familyKey] || {
    family: familyKey || "Unknown ESP",
    tagline: "Espressif microcontroller",
    architecture: "32-bit MCU",
    isaShort: "Unknown",
    cores: null,
    coreDetail: "See chip datasheet",
    maxFreqMHz: null,
    coprocessor: "Unknown",
    sram: "Unknown",
    rom: "Unknown",
    wifi: "Check chip features",
    bluetooth: "Check chip features",
    ieee802154: null,
    usb: "Unknown",
    psramSupport: "Unknown",
    gpio: null,
    highlights: [],
    datasheetUrl: "https://www.espressif.com/en/products/socs",
  };

  const rawFeatures = Array.isArray(probe?.features) ? probe.features : [];
  const { embeddedFlash, embeddedPsram, cleanedFeatures } = parseEmbeddedFromFeatures(
    rawFeatures,
    familyKey,
    probe?.psramInfo
  );

  // Dynamic overrides from live eFuse features (especially classic ESP32 variants)
  let cores = baseSpec.cores;
  let coreDetail = baseSpec.coreDetail;
  let maxFreqMHz = baseSpec.maxFreqMHz;
  let bluetooth = baseSpec.bluetooth;
  let wifi = baseSpec.wifi;

  if (familyKey === "ESP32") {
    const hasSingleCore = cleanedFeatures.some((f) => /Single Core/i.test(f));
    const hasDualCore = cleanedFeatures.some((f) => /Dual Core/i.test(f));
    if (hasSingleCore) {
      cores = 1;
      coreDetail = "Single-core Xtensa LX6 (eFuse APP_CPU disabled)";
    } else if (hasDualCore) {
      cores = 2;
      coreDetail = "Dual-core Xtensa LX6 (Pro + App CPU)";
    }

    if (cleanedFeatures.some((f) => /\b160\s*MHz\b/i.test(f))) {
      maxFreqMHz = 160;
    } else if (cleanedFeatures.some((f) => /\b240\s*MHz\b/i.test(f))) {
      maxFreqMHz = 240;
    }

    const hasBt = cleanedFeatures.some((f) => /\bBT\b/i.test(f));
    if (cleanedFeatures.length > 0 && !hasBt) {
      bluetooth = "Disabled in eFuse";
    }
  }

  // Decode SPI flash
  const decodedFlash = decodeFlashId(probe?.flashIdRaw);
  const flashSizeFormatted = formatSizeSpacing(probe?.flashSize);
  let flashSummary = flashSizeFormatted || "Unknown";
  if (embeddedFlash && flashSizeFormatted && !embeddedFlash.includes(flashSizeFormatted.replace(/\s+/g, ""))) {
    flashSummary = `${flashSizeFormatted} (${embeddedFlash})`;
  } else if (embeddedFlash && !flashSizeFormatted) {
    flashSummary = embeddedFlash;
  }

  // Determine PSRAM status across eFuse embedded, runtime boot log, and SoC support
  let psramStatus = "Not detected via ROM";
  let psramDetail = baseSpec.psramSupport;
  let psramDetected = false;

  if (embeddedPsram) {
    psramStatus = embeddedPsram.replace(/^Embedded PSRAM\s*/i, "") || "Embedded PSRAM";
    psramDetail = `${embeddedPsram} (verified via eFuse)`;
    psramDetected = true;
  } else if (probe?.runtimePsram) {
    psramStatus = `${probe.runtimePsram} (Runtime detected)`;
    psramDetail = "Reported by firmware over Serial Console boot log";
    psramDetected = true;
  } else if (/Not supported/i.test(baseSpec.psramSupport)) {
    psramStatus = "Not supported";
    psramDetail = "This SoC family does not include a PSRAM controller";
  } else {
    psramStatus = "No embedded PSRAM";
    psramDetail = `${baseSpec.psramSupport}. External SPI PSRAM is initialized by firmware at boot (open Serial Console + Reset to detect).`;
  }

  const usbBridge = describeUsbBridge(probe?.usbInfo);
  const crystalText = probe?.crystalFreq ? `${probe.crystalFreq} MHz` : "Unknown";

  const securityBadges = [];
  if (probe?.securityInfo) {
    const sec = probe.securityInfo;
    const flags = sec.parsedFlags || {};
    securityBadges.push({
      label: flags.SECURE_BOOT_EN ? "Secure Boot: ON" : "Secure Boot: Off",
      active: Boolean(flags.SECURE_BOOT_EN),
    });
    securityBadges.push({
      label: sec.flashCryptCnt > 0 ? `Flash Encryption: ON (${sec.flashCryptCnt})` : "Flash Encryption: Off",
      active: sec.flashCryptCnt > 0,
    });
    if (flags.HARD_DIS_JTAG || flags.SOFT_DIS_JTAG) {
      securityBadges.push({ label: "JTAG Disabled", active: true });
    }
    if (flags.SECURE_DOWNLOAD_ENABLE) {
      securityBadges.push({ label: "Secure Download Mode", active: true });
    }
  }

  return {
    isDemo: Boolean(probe?.isDemo),
    chipFamily: baseSpec.family,
    chipDescription: probe?.chipDescription || baseSpec.family,
    chipRevision: probe?.chipRevision ?? null,
    tagline: baseSpec.tagline,
    architecture: baseSpec.architecture,
    isaShort: baseSpec.isaShort,
    cores,
    coreDetail,
    maxFreqMHz,
    crystalFreqMHz: probe?.crystalFreq ?? null,
    crystalText,
    coprocessor: baseSpec.coprocessor,
    sram: baseSpec.sram,
    rom: baseSpec.rom,
    mac: probe?.mac || "Unavailable",
    flashSize: flashSizeFormatted || "Unknown",
    flashSummary,
    embeddedFlash,
    flashManufacturer: decodedFlash?.manufacturerName || "Unknown",
    flashManufacturerId: decodedFlash?.manufacturerIdHex || null,
    flashDeviceId: decodedFlash?.deviceIdHex || null,
    psramStatus,
    psramDetail,
    psramDetected,
    psramSupport: baseSpec.psramSupport,
    wifi,
    wifiSupported: wifi && wifi !== "None" && !/^None\b/i.test(wifi),
    bluetooth,
    bluetoothSupported:
      bluetooth && bluetooth !== "None" && !/Disabled/i.test(bluetooth),
    ieee802154: baseSpec.ieee802154,
    usb: baseSpec.usb,
    usbBridge,
    gpio: baseSpec.gpio,
    highlights: baseSpec.highlights,
    features: cleanedFeatures,
    securityBadges,
    secureDownloadMode: Boolean(probe?.secureDownloadMode),
    runtimeFirmware: probe?.runtimeFirmware || null,
    datasheetUrl: baseSpec.datasheetUrl,
    baudrate: probe?.baudrate || null,
    probedAt: probe?.probedAt || new Date().toISOString(),
  };
}

/**
 * Inspect a line from the live Serial Console for boot-time PSRAM or firmware hints.
 */
export function parseConsoleRuntimeHints(line) {
  if (!line || typeof line !== "string") return null;
  const hints = {};

  // Match ESP-IDF / Arduino / MicroPython / CircuitPython PSRAM messages:
  // e.g. "Found 8MB PSRAM device", "SPIRAM: 8MB", "PSRAM: 4096KB", "Total PSRAM: 8388608"
  const mbMatch =
    line.match(/(\d+(?:\.\d+)?)\s*MB\s+(?:SPI\s*)?(?:PSRAM|SPIRAM)/i) ||
    line.match(/(?:Found|Total|SPI)\s*(?:PSRAM|SPIRAM)(?:\s+device)?[:\s=]+(\d+(?:\.\d+)?)\s*MB/i) ||
    line.match(/PSRAM[:\s=]+(\d+(?:\.\d+)?)\s*MB/i) ||
    line.match(/SPIRAM[:\s=]+.*?(\d+(?:\.\d+)?)\s*MB/i);

  if (mbMatch) {
    hints.psram = `${mbMatch[1]} MB`;
  } else {
    const kbMatch = line.match(/(?:PSRAM|SPIRAM|SPI\s*RAM)[^\r\n]*?(\d{3,6})\s*KB/i);
    if (kbMatch) {
      const kb = Number(kbMatch[1]);
      hints.psram = kb >= 1024 && kb % 1024 === 0 ? `${kb / 1024} MB` : `${kb} KB`;
    } else {
      const bytesMatch = line.match(/(?:psram_size|SPIRAM size|PSRAM size)[:\s=]+(\d{6,9})/i);
      if (bytesMatch) {
        const bytes = Number(bytesMatch[1]);
        if (bytes > 0) {
          const mb = bytes / (1024 * 1024);
          hints.psram = Number.isInteger(mb) ? `${mb} MB` : `${Math.round(bytes / 1024)} KB`;
        }
      }
    }
  }

  // Firmware banner detection
  const cpMatch = line.match(/Adafruit CircuitPython\s+([^\s;]+)/i);
  if (cpMatch) {
    hints.firmware = `CircuitPython ${cpMatch[1]}`;
  } else {
    const mpMatch = line.match(/MicroPython\s+(v[^\s,;]+)/i);
    if (mpMatch) {
      hints.firmware = `MicroPython ${mpMatch[1]}`;
    } else {
      const idfMatch = line.match(/ESP-IDF\s+(v[0-9]+\.[0-9]+[^\s,]*)/i);
      if (idfMatch) {
        hints.firmware = `ESP-IDF ${idfMatch[1]}`;
      }
    }
  }

  return Object.keys(hints).length > 0 ? hints : null;
}

export const DEMO_PROBES = {
  ESP32: {
    isDemo: true,
    chipFamily: "ESP32",
    chipDescription: "ESP32-D0WD-V3 (revision v3.0)",
    chipRevision: 300,
    features: ["Wi-Fi", "BT", "Dual Core", "240MHz", "VRef calibration in efuse", "Coding Scheme None"],
    crystalFreq: 40,
    mac: "24:6f:28:a1:b2:c3",
    flashIdRaw: 0x1640ef, // Winbond 4MB (0xef, 0x4016)
    flashSize: "4MB",
    usbInfo: { vendorId: 0x10c4, productId: 0xea60 },
    baudrate: 921600,
  },
  "ESP32-S3": {
    isDemo: true,
    chipFamily: "ESP32-S3",
    chipDescription: "ESP32-S3 (QFN56) (revision v0.2)",
    chipRevision: 2,
    features: ["Wi-Fi", "BLE", "Embedded PSRAM 8MB (AP_3v3)"],
    psramInfo: { cap: 1, sizeLabel: "8MB", vendor: "AP_3v3" },
    crystalFreq: 40,
    mac: "dc:54:75:c8:91:04",
    flashIdRaw: 0x1840c8, // GigaDevice 16MB
    flashSize: "16MB",
    usbInfo: { vendorId: 0x303a, productId: 0x1001 },
    baudrate: 921600,
  },
  "ESP32-C6": {
    isDemo: true,
    chipFamily: "ESP32-C6",
    chipDescription: "ESP32-C6FH4 (QFN32) (revision v0.0)",
    chipRevision: 0,
    features: ["Wi-Fi 6", "BT 5", "IEEE802.15.4"],
    crystalFreq: 40,
    mac: "40:4c:ca:51:7e:90",
    flashIdRaw: 0x164020, // XMC 4MB
    flashSize: "4MB",
    usbInfo: { vendorId: 0x303a, productId: 0x1001 },
    baudrate: 921600,
  },
  "ESP32-P4": {
    isDemo: true,
    chipFamily: "ESP32-P4",
    chipDescription: "ESP32-P4 (revision v1.0)",
    chipRevision: 100,
    features: ["High-Performance MCU"],
    crystalFreq: 40,
    mac: "9c:9e:6e:12:34:56",
    flashIdRaw: 0x1860ef, // Winbond 16MB
    flashSize: "16MB",
    runtimePsram: "32 MB",
    usbInfo: { vendorId: 0x303a, productId: 0x1001 },
    baudrate: 921600,
  },
};

export function formatHardwareReportMarkdown(info) {
  const lines = [
    `## ${info.chipDescription}`,
    `- **Family:** ${info.chipFamily}${info.isDemo ? " (Demo Preview)" : ""}`,
    `- **Architecture:** ${info.architecture}`,
    `- **CPU Cores:** ${info.cores ?? "Unknown"} (${info.coreDetail})`,
    `- **Max CPU Frequency:** ${info.maxFreqMHz ? `${info.maxFreqMHz} MHz` : "Unknown"}`,
    `- **Crystal Oscillator:** ${info.crystalText}`,
    `- **Internal SRAM / ROM:** ${info.sram} / ${info.rom}`,
    `- **Flash:** ${info.flashSummary} — ${info.flashManufacturer}${info.flashDeviceId ? ` (${info.flashDeviceId})` : ""}`,
    `- **PSRAM:** ${info.psramStatus} — ${info.psramDetail}`,
    `- **Wi-Fi:** ${info.wifi}`,
    `- **Bluetooth:** ${info.bluetooth}`,
  ];
  if (info.ieee802154) {
    lines.push(`- **IEEE 802.15.4:** ${info.ieee802154}`);
  }
  lines.push(
    `- **USB Interface:** ${info.usb} (Connected via ${info.usbBridge.label})`,
    `- **MAC Address:** \`${info.mac}\``,
    `- **eFuse Features:** ${info.features.length ? info.features.join(", ") : "None"}`
  );
  return lines.join("\n");
}

export function formatHardwareReportJson(info) {
  return JSON.stringify(info, null, 2);
}
