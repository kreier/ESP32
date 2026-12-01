import { ESPLoader, Transport } from "esptool-js";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const S2_PSRAM_SIZES = { 0: "None", 1: "2MB", 2: "4MB" };
const S3_PSRAM_SIZES = { 0: "None", 1: "8MB", 2: "2MB" };

/**
 * Manages Web Serial port lifecycle, esptool-js inspection/flashing,
 * and bidirectional serial console streaming on a single selected port.
 */
export class EspController {
  constructor({
    onStateChange = () => {},
    onEsptoolLog = () => {},
    onConsoleText = () => {},
    onConsoleClear = () => {},
  } = {}) {
    this.onStateChange = onStateChange;
    this.onEsptoolLog = onEsptoolLog;
    this.onConsoleText = onConsoleText;
    this.onConsoleClear = onConsoleClear;

    this.port = null;
    this.transport = null;
    this.esploader = null;
    this.mode = "disconnected"; // "disconnected" | "connecting" | "esptool" | "console"
    this.lastProbe = null;

    this._consoleClosing = false;
    this._consoleReader = null;
    this._consoleLoopPromise = null;
    this._writeQueue = Promise.resolve();

    if (typeof navigator !== "undefined" && navigator.serial) {
      navigator.serial.addEventListener("disconnect", (event) => {
        if (this.port && event.target === this.port) {
          this.onEsptoolLog("[USB device disconnected]");
          this.onConsoleText("\r\n[USB device disconnected]\r\n");
          this._resetReferences();
          this._setMode("disconnected");
        }
      });
    }
  }

  static isWebSerialSupported() {
    return typeof navigator !== "undefined" && "serial" in navigator;
  }

  _setMode(nextMode) {
    this.mode = nextMode;
    this.onStateChange({
      mode: this.mode,
      hasPort: Boolean(this.port),
      usbInfo: this.port?.getInfo ? this.port.getInfo() : null,
    });
  }

  _resetReferences() {
    this.esploader = null;
    this.transport = null;
    this.port = null;
    this._consoleReader = null;
    this._consoleLoopPromise = null;
    this._consoleClosing = false;
  }

  async selectPort() {
    if (!EspController.isWebSerialSupported()) {
      throw new Error("Web Serial API is not supported in this browser. Use Chrome, Edge, or Opera over HTTPS.");
    }
    const chosen = await navigator.serial.requestPort();
    if (this.port && this.port !== chosen) {
      await this.disconnect(true);
    }
    this.port = chosen;
    this._setMode(this.mode);
    return this.port;
  }

  async _ensurePort(forcePick = false) {
    if (forcePick || !this.port) {
      await this.selectPort();
    }
    return this.port;
  }

  async _teardownActiveSession() {
    // Stop serial console loop if active
    if (this.mode === "console" || this._consoleLoopPromise) {
      this._consoleClosing = true;
      if (this._consoleReader) {
        try {
          await this._consoleReader.cancel();
        } catch {
          // Ignore stream cancel errors during teardown
        }
      }
      if (this._consoleLoopPromise) {
        try {
          await this._consoleLoopPromise;
        } catch {
          // Ignore read loop exit errors
        }
        this._consoleLoopPromise = null;
      }
      if (this.port && this.port.readable) {
        try {
          await this.port.close();
        } catch {
          // Port may already be closed
        }
      }
    }

    // Stop esptool transport if active
    if (this.transport) {
      try {
        await this.transport.disconnect();
      } catch {
        // Ignore disconnect errors if already closed
      }
      this.transport = null;
      this.esploader = null;
    }

    // Ensure port is closed before reopening in another mode
    if (this.port && (this.port.readable || this.port.writable)) {
      try {
        await this.port.close();
      } catch {
        // Ignore close errors
      }
    }
  }

  /**
   * Connect with esptool-js, sync ROM/stub bootloader, and gather full chip telemetry.
   */
  async connectAndInspect({
    baudrate = 921600,
    resetMode = "default_reset",
    forcePick = false,
  } = {}) {
    await this._teardownActiveSession();
    const port = await this._ensurePort(forcePick);

    this._setMode("connecting");

    const terminal = {
      clean: () => {},
      writeLine: (data) => this.onEsptoolLog(String(data)),
      write: (data) => this.onEsptoolLog(String(data), false),
    };

    try {
      const transport = new Transport(port, false);
      this.transport = transport;

      const loader = new ESPLoader({
        transport,
        baudrate: Number(baudrate) || 921600,
        romBaudrate: 115200,
        terminal,
      });
      this.esploader = loader;

      const chipDescription = await loader.main(resetMode);
      const chipFamily = loader.chip?.CHIP_NAME || "ESP";

      let features = [];
      let crystalFreq = null;
      let mac = null;
      let chipRevision = null;
      let flashIdRaw = null;
      let flashSize = null;
      let psramInfo = null;
      let securityInfo = null;

      if (!loader.secureDownloadMode && loader.chip) {
        try {
          features = await loader.chip.getChipFeatures(loader);
        } catch (err) {
          this.onEsptoolLog(`Note: could not read chip features (${err.message})`);
        }

        try {
          crystalFreq = await loader.chip.getCrystalFreq(loader);
        } catch {
          crystalFreq = null;
        }

        try {
          mac = await loader.chip.readMac(loader);
        } catch {
          mac = null;
        }

        if (typeof loader.chip.getChipRevision === "function") {
          try {
            chipRevision = await loader.chip.getChipRevision(loader);
          } catch {
            chipRevision = null;
          }
        }

        if (typeof loader.chip.getPsramCap === "function") {
          try {
            const cap = await loader.chip.getPsramCap(loader);
            let vendor = "";
            if (typeof loader.chip.getPsramVendor === "function") {
              vendor = (await loader.chip.getPsramVendor(loader)) || "";
            }
            const map = chipFamily === "ESP32-S2" ? S2_PSRAM_SIZES : S3_PSRAM_SIZES;
            psramInfo = {
              cap,
              sizeLabel: map[cap] ?? `Code ${cap}`,
              vendor,
            };
          } catch {
            psramInfo = null;
          }
        }
      }

      try {
        flashIdRaw = await loader.readFlashId();
        await loader.flashId();
      } catch (err) {
        this.onEsptoolLog(`Note: could not read SPI Flash ID (${err.message})`);
      }

      try {
        flashSize = (await loader.detectFlashSize()) || null;
      } catch {
        flashSize = null;
      }

      if (typeof loader.getSecurityInfo === "function") {
        try {
          securityInfo = await loader.getSecurityInfo(true);
        } catch {
          securityInfo = null;
        }
      }

      const usbInfo = port.getInfo ? port.getInfo() : null;
      const probe = {
        isDemo: false,
        chipFamily,
        chipDescription,
        chipRevision,
        features,
        crystalFreq,
        mac,
        flashIdRaw,
        flashSize,
        psramInfo,
        securityInfo,
        secureDownloadMode: Boolean(loader.secureDownloadMode),
        usbInfo,
        baudrate: Number(baudrate) || 921600,
        probedAt: new Date().toISOString(),
      };

      this.lastProbe = probe;
      this._setMode("esptool");
      return probe;
    } catch (error) {
      await this._teardownActiveSession();
      this._setMode("disconnected");
      throw error;
    }
  }

  /**
   * Open raw bidirectional Web Serial console on the selected (or newly picked) port.
   */
  async startConsole({ baudRate = 115200, forcePick = false, resetAfterOpen = false } = {}) {
    await this._teardownActiveSession();
    const port = await this._ensurePort(forcePick);

    this._setMode("connecting");
    try {
      await port.open({ baudRate: Number(baudRate) || 115200 });
      this._consoleClosing = false;
      this._setMode("console");

      this._consoleLoopPromise = this._readConsoleLoop(port);

      if (resetAfterOpen) {
        await this.hardwareReset();
      }
    } catch (error) {
      await this._teardownActiveSession();
      this._setMode("disconnected");
      throw error;
    }
  }

  /**
   * Hard-reset out of esptool bootloader and open the Serial Console to capture boot output.
   */
  async resetAndOpenConsole({ consoleBaudRate = 115200 } = {}) {
    if (this.esploader) {
      try {
        await this.esploader.after("hard_reset");
      } catch {
        // Fallback to RTS toggle after opening console
      }
    }
    await this.startConsole({
      baudRate: consoleBaudRate,
      forcePick: false,
      resetAfterOpen: true,
    });
  }

  async _readConsoleLoop(port) {
    const decoder = new TextDecoder("utf-8", { fatal: false });
    while (port.readable && !this._consoleClosing) {
      const reader = port.readable.getReader();
      this._consoleReader = reader;
      try {
        while (!this._consoleClosing) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value && value.length > 0) {
            const text = decoder.decode(value, { stream: true });
            if (text) this.onConsoleText(text);
          }
        }
      } catch (err) {
        if (!this._consoleClosing) {
          this.onConsoleText(`\r\n[Serial read error: ${err.message}]\r\n`);
        }
        break;
      } finally {
        try {
          reader.releaseLock();
        } catch {
          // Ignore lock release failure
        }
        this._consoleReader = null;
      }
    }
    const tail = decoder.decode();
    if (tail) this.onConsoleText(tail);
  }

  /**
   * Write text to the serial console port.
   */
  async sendText(text) {
    const encoded = new TextEncoder().encode(text);
    return this.sendBytes(encoded);
  }

  /**
   * Write raw bytes (e.g. Ctrl+C = 0x03) to the serial console port.
   */
  async sendBytes(bytes) {
    if (this.mode !== "console" || !this.port || !this.port.writable) {
      throw new Error("Serial console is not connected.");
    }
    this._writeQueue = this._writeQueue.then(async () => {
      const writer = this.port.writable.getWriter();
      try {
        await writer.write(bytes);
      } finally {
        writer.releaseLock();
      }
    });
    return this._writeQueue;
  }

  /**
   * Pulse RTS/EN low to reboot the ESP chip while staying in Serial Console mode.
   */
  async hardwareReset() {
    if (!this.port || this.mode !== "console") {
      throw new Error("Open the Serial Console before resetting the board.");
    }
    try {
      await this.port.setSignals({ dataTerminalReady: false, requestToSend: true });
      await sleep(120);
      await this.port.setSignals({ dataTerminalReady: false, requestToSend: false });
    } catch (err) {
      throw new Error(`Could not toggle RTS reset line: ${err.message}`);
    }
  }

  /**
   * Flash one or more binary images using the active esptool-js session.
   */
  async writeFlash({
    fileArray,
    flashMode = "keep",
    flashFreq = "keep",
    flashSize = "detect",
    eraseAll = false,
    compress = true,
    reportProgress = () => {},
  }) {
    if (this.mode !== "esptool" || !this.esploader) {
      throw new Error("Connect in esptool mode first before flashing.");
    }
    await this.esploader.writeFlash({
      fileArray,
      flashMode,
      flashFreq,
      flashSize,
      eraseAll,
      compress,
      reportProgress,
    });
  }

  /**
   * Erase the entire SPI flash chip in esptool mode.
   */
  async eraseFlash() {
    if (this.mode !== "esptool" || !this.esploader) {
      throw new Error("Connect in esptool mode first before erasing flash.");
    }
    await this.esploader.eraseFlash();
  }

  /**
   * Disconnect active session; optionally forget the selected SerialPort.
   */
  async disconnect(forgetPort = false) {
    await this._teardownActiveSession();
    if (forgetPort) {
      this.port = null;
    }
    this._setMode("disconnected");
  }
}
