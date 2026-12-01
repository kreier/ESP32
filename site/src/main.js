import "./styles.css";
import { readmeHtml } from "./generated/readmeHtml.js";
import {
  DEMO_PROBES,
  describeUsbBridge,
  enrichChipInfo,
  formatHardwareReportJson,
  formatHardwareReportMarkdown,
  parseConsoleRuntimeHints,
} from "./chipDatabase.js";
import { EspController } from "./espManager.js";

const THEME_KEY = "esp32-site-theme";
const MAX_LOG_CHARS = 120000;

const els = {
  tabDocs: document.getElementById("tab-docs"),
  tabTool: document.getElementById("tab-tool"),
  viewDocs: document.getElementById("view-docs"),
  viewTool: document.getElementById("view-tool"),
  openToolCta: document.getElementById("open-tool-cta"),
  themeToggle: document.getElementById("theme-toggle"),
  readmeContent: document.getElementById("readme-content"),

  webserialWarning: document.getElementById("webserial-warning"),
  statusPill: document.getElementById("status-pill"),
  portLabel: document.getElementById("port-label"),
  toolError: document.getElementById("tool-error"),

  btnInspect: document.getElementById("btn-inspect"),
  btnConsole: document.getElementById("btn-console"),
  btnResetConsole: document.getElementById("btn-reset-console"),
  btnChangePort: document.getElementById("btn-change-port"),
  btnDisconnect: document.getElementById("btn-disconnect"),

  selectEsptoolBaud: document.getElementById("select-esptool-baud"),
  selectConsoleBaud: document.getElementById("select-console-baud"),
  selectResetMode: document.getElementById("select-reset-mode"),
  demoButtons: Array.from(document.querySelectorAll(".btn-chip-demo")),

  btnCopyMd: document.getElementById("btn-copy-md"),
  btnCopyJson: document.getElementById("btn-copy-json"),
  hardwareEmpty: document.getElementById("hardware-empty"),
  hardwareDashboard: document.getElementById("hardware-dashboard"),

  hwFamilyBadge: document.getElementById("hw-family-badge"),
  hwIsaBadge: document.getElementById("hw-isa-badge"),
  hwDemoBadge: document.getElementById("hw-demo-badge"),
  hwFwBadge: document.getElementById("hw-fw-badge"),
  hwDescription: document.getElementById("hw-description"),
  hwTagline: document.getElementById("hw-tagline"),
  hwMac: document.getElementById("hw-mac"),
  btnCopyMac: document.getElementById("btn-copy-mac"),
  hwUsbBridge: document.getElementById("hw-usb-bridge"),
  hwDatasheet: document.getElementById("hw-datasheet"),

  hwArch: document.getElementById("hw-arch"),
  hwCores: document.getElementById("hw-cores"),
  hwCoproc: document.getElementById("hw-coproc"),
  hwFreq: document.getElementById("hw-freq"),
  hwCrystal: document.getElementById("hw-crystal"),
  hwGpio: document.getElementById("hw-gpio"),
  hwFlashSize: document.getElementById("hw-flash-size"),
  hwFlashMfg: document.getElementById("hw-flash-mfg"),
  hwFlashDev: document.getElementById("hw-flash-dev"),
  hwPsramStatus: document.getElementById("hw-psram-status"),
  hwSram: document.getElementById("hw-sram"),
  hwPsramDetail: document.getElementById("hw-psram-detail"),
  hwRadioPills: document.getElementById("hw-radio-pills"),
  hwWifi: document.getElementById("hw-wifi"),
  hwBt: document.getElementById("hw-bt"),
  hwUsb: document.getElementById("hw-usb"),
  hwHighlights: document.getElementById("hw-highlights"),
  hwSecurity: document.getElementById("hw-security"),
  hwEfuseFeatures: document.getElementById("hw-efuse-features"),

  esptoolLog: document.getElementById("esptool-log"),
  btnClearEsptool: document.getElementById("btn-clear-esptool"),
  btnCopyEsptool: document.getElementById("btn-copy-esptool"),

  serialConsole: document.getElementById("serial-console"),
  chkAutoscroll: document.getElementById("chk-autoscroll"),
  chkTimestamps: document.getElementById("chk-timestamps"),
  chkEcho: document.getElementById("chk-echo"),
  btnHwReset: document.getElementById("btn-hw-reset"),
  btnCtrlC: document.getElementById("btn-ctrl-c"),
  btnCtrlD: document.getElementById("btn-ctrl-d"),
  btnClearConsole: document.getElementById("btn-clear-console"),
  btnCopyConsole: document.getElementById("btn-copy-console"),
  btnDownloadConsole: document.getElementById("btn-download-console"),
  consoleForm: document.getElementById("console-form"),
  consoleInput: document.getElementById("console-input"),
  selectLineEnding: document.getElementById("select-line-ending"),
  btnSendConsole: document.getElementById("btn-send-console"),

  flashRows: document.getElementById("flash-rows"),
  btnAddFlashRow: document.getElementById("btn-add-flash-row"),
  selectFlashMode: document.getElementById("select-flash-mode"),
  selectFlashFreq: document.getElementById("select-flash-freq"),
  selectFlashSize: document.getElementById("select-flash-size"),
  chkEraseAll: document.getElementById("chk-erase-all"),
  flashProgressWrap: document.getElementById("flash-progress-wrap"),
  flashProgress: document.getElementById("flash-progress"),
  flashProgressLabel: document.getElementById("flash-progress-label"),
  btnFlashWrite: document.getElementById("btn-flash-write"),
  btnFlashErase: document.getElementById("btn-flash-erase"),
};

let currentProbe = null;
let currentInfo = null;
let consoleLineBuffer = "";
const commandHistory = [];
let historyCursor = -1;

// Render consolidated README
els.readmeContent.innerHTML = readmeHtml;

// Theme initialization
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  els.themeToggle.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
}

const savedTheme =
  localStorage.getItem(THEME_KEY) ||
  (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyTheme(savedTheme);

els.themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

// View switching (Docs <-> ESP Web Tool)
function setActiveTab(tabName) {
  const isTool = tabName === "tool";
  els.viewDocs.classList.toggle("hidden", isTool);
  els.viewTool.classList.toggle("hidden", !isTool);
  els.tabDocs.classList.toggle("active", !isTool);
  els.tabTool.classList.toggle("active", isTool);
  els.tabDocs.setAttribute("aria-selected", String(!isTool));
  els.tabTool.setAttribute("aria-selected", String(isTool));
  if (window.location.hash !== `#${tabName}`) {
    history.replaceState(null, "", `#${tabName}`);
  }
}

els.tabDocs.addEventListener("click", () => setActiveTab("docs"));
els.tabTool.addEventListener("click", () => setActiveTab("tool"));
els.openToolCta.addEventListener("click", () => setActiveTab("tool"));

if (window.location.hash === "#tool") {
  setActiveTab("tool");
}
window.addEventListener("hashchange", () => {
  if (window.location.hash === "#tool") setActiveTab("tool");
  else if (window.location.hash === "#docs") setActiveTab("docs");
});

// Log helpers
function appendBounded(preEl, text, autoScroll = true) {
  let next = preEl.textContent + text;
  if (next.length > MAX_LOG_CHARS) {
    next = next.slice(next.length - MAX_LOG_CHARS);
  }
  preEl.textContent = next;
  if (autoScroll) {
    preEl.scrollTop = preEl.scrollHeight;
  }
}

function appendEsptoolLine(text, newline = true) {
  appendBounded(els.esptoolLog, newline ? `${text}\n` : text, true);
}

function formatTimestamp() {
  const now = new Date();
  return `[${now.toTimeString().slice(0, 8)}] `;
}

function handleConsoleIncoming(chunk) {
  const normalized = chunk.replace(/\r\n/g, "\n");
  let output = "";

  if (els.chkTimestamps.checked) {
    for (const ch of normalized) {
      if (consoleLineBuffer.length === 0 && ch !== "\n") {
        output += formatTimestamp();
      }
      output += ch;
      if (ch === "\n") {
        processCompletedConsoleLine(consoleLineBuffer);
        consoleLineBuffer = "";
      } else {
        consoleLineBuffer += ch;
      }
    }
  } else {
    output = normalized;
    for (const ch of normalized) {
      if (ch === "\n") {
        processCompletedConsoleLine(consoleLineBuffer);
        consoleLineBuffer = "";
      } else {
        consoleLineBuffer += ch;
      }
    }
  }

  appendBounded(els.serialConsole, output, els.chkAutoscroll.checked);
}

function processCompletedConsoleLine(line) {
  const hints = parseConsoleRuntimeHints(line);
  if (!hints || !currentProbe || currentProbe.isDemo) return;

  let changed = false;
  if (hints.psram && currentProbe.runtimePsram !== hints.psram) {
    currentProbe.runtimePsram = hints.psram;
    changed = true;
  }
  if (hints.firmware && currentProbe.runtimeFirmware !== hints.firmware) {
    currentProbe.runtimeFirmware = hints.firmware;
    changed = true;
  }
  if (changed) {
    renderHardwareOverview(currentProbe);
  }
}

function showError(err) {
  const msg = err instanceof Error ? err.message : String(err);
  els.toolError.textContent = msg;
  els.toolError.classList.remove("hidden");
}

function clearError() {
  els.toolError.textContent = "";
  els.toolError.classList.add("hidden");
}

// Render enriched hardware dashboard
function makePill(text, extraClass = "") {
  const span = document.createElement("span");
  span.className = `tag-pill ${extraClass}`.trim();
  span.textContent = text;
  return span;
}

function renderHardwareOverview(probe) {
  currentProbe = probe;
  const info = enrichChipInfo(probe);
  currentInfo = info;

  els.hardwareEmpty.classList.add("hidden");
  els.hardwareDashboard.classList.remove("hidden");
  els.btnCopyMd.disabled = false;
  els.btnCopyJson.disabled = false;

  els.hwFamilyBadge.textContent = info.chipFamily;
  els.hwIsaBadge.textContent = info.isaShort;
  els.hwDemoBadge.classList.toggle("hidden", !info.isDemo);

  if (info.runtimeFirmware) {
    els.hwFwBadge.textContent = info.runtimeFirmware;
    els.hwFwBadge.classList.remove("hidden");
  } else {
    els.hwFwBadge.classList.add("hidden");
  }

  els.hwDescription.textContent = info.chipDescription;
  els.hwTagline.textContent = info.tagline;
  els.hwMac.textContent = info.mac;
  els.hwUsbBridge.textContent = info.usbBridge.vidPid
    ? `${info.usbBridge.label} (${info.usbBridge.vidPid})`
    : info.usbBridge.label;
  els.hwDatasheet.href = info.datasheetUrl;

  // Card 1: Processor & Architecture
  els.hwArch.textContent = info.architecture;
  els.hwCores.textContent =
    info.cores != null ? `${info.cores} (${info.coreDetail})` : info.coreDetail;
  els.hwCoproc.textContent = info.coprocessor;

  // Card 2: Clock & Crystal
  els.hwFreq.textContent = info.maxFreqMHz ? `Up to ${info.maxFreqMHz} MHz` : "See datasheet";
  els.hwCrystal.textContent = info.crystalText;
  els.hwGpio.textContent = info.gpio != null ? `${info.gpio} GPIOs` : "Unknown";

  // Card 3: Flash
  els.hwFlashSize.textContent = info.flashSummary;
  els.hwFlashMfg.textContent = info.flashManufacturerId
    ? `${info.flashManufacturer} (${info.flashManufacturerId})`
    : info.flashManufacturer;
  els.hwFlashDev.textContent = info.flashDeviceId || "Unavailable";

  // Card 4: Memory (SRAM & PSRAM)
  els.hwPsramStatus.textContent = info.psramStatus;
  els.hwSram.textContent = info.sram;
  els.hwPsramDetail.textContent = info.psramDetail;

  // Card 5: Wireless
  els.hwRadioPills.replaceChildren();
  const wifiPill = document.createElement("span");
  wifiPill.className = `radio-pill ${info.wifiSupported ? "radio-on" : "radio-off"}`;
  wifiPill.textContent = info.wifiSupported ? "Wi-Fi" : "No Wi-Fi";
  els.hwRadioPills.appendChild(wifiPill);

  const btPill = document.createElement("span");
  btPill.className = `radio-pill ${info.bluetoothSupported ? "radio-on" : "radio-off"}`;
  btPill.textContent = info.bluetoothSupported ? "Bluetooth" : "No Bluetooth";
  els.hwRadioPills.appendChild(btPill);

  if (info.ieee802154) {
    const zigPill = document.createElement("span");
    zigPill.className = "radio-pill radio-on";
    zigPill.textContent = "802.15.4 / Thread / Zigbee";
    els.hwRadioPills.appendChild(zigPill);
  }

  els.hwWifi.textContent = info.wifi;
  els.hwBt.textContent = info.bluetooth;

  // Card 6: Peripherals & Security
  els.hwUsb.textContent = info.usb;
  els.hwHighlights.replaceChildren(...info.highlights.map((h) => makePill(h)));
  els.hwSecurity.replaceChildren(
    ...info.securityBadges.map((b) => makePill(b.label, b.active ? "tag-active" : ""))
  );

  // eFuse feature tags
  els.hwEfuseFeatures.replaceChildren(
    ...(info.features.length ? info.features.map((f) => makePill(f)) : [makePill("No eFuse feature tags")])
  );
}

// Controller initialization
const controller = new EspController({
  onStateChange: ({ mode, hasPort, usbInfo }) => {
    const labels = {
      disconnected: "Disconnected",
      connecting: "Connecting...",
      esptool: "Connected (esptool)",
      console: "Serial Console",
    };

    els.statusPill.textContent = labels[mode] || mode;
    els.statusPill.className = `status-pill status-${mode}`;

    if (hasPort) {
      const bridge = describeUsbBridge(usbInfo);
      els.portLabel.textContent = bridge.vidPid ? `${bridge.label} (${bridge.vidPid})` : bridge.label;
    } else {
      els.portLabel.textContent = "No serial port selected";
    }

    const busy = mode === "connecting";
    const inEsptool = mode === "esptool";
    const inConsole = mode === "console";

    els.btnInspect.disabled = busy;
    els.btnConsole.disabled = busy;
    els.btnChangePort.disabled = busy;

    els.btnResetConsole.classList.toggle("hidden", !inEsptool);
    els.btnDisconnect.classList.toggle("hidden", mode === "disconnected");

    els.btnHwReset.disabled = !inConsole;
    els.btnCtrlC.disabled = !inConsole;
    els.btnCtrlD.disabled = !inConsole;
    els.consoleInput.disabled = !inConsole;
    els.btnSendConsole.disabled = !inConsole;

    els.btnFlashWrite.disabled = !inEsptool;
    els.btnFlashErase.disabled = !inEsptool;
  },
  onEsptoolLog: appendEsptoolLine,
  onConsoleText: handleConsoleIncoming,
});

if (!EspController.isWebSerialSupported()) {
  els.webserialWarning.classList.remove("hidden");
  els.btnInspect.disabled = true;
  els.btnConsole.disabled = true;
  els.btnChangePort.disabled = true;
}

// Primary control actions
els.btnInspect.addEventListener("click", async () => {
  clearError();
  els.esptoolLog.textContent = "";
  try {
    const probe = await controller.connectAndInspect({
      baudrate: Number(els.selectEsptoolBaud.value),
      resetMode: els.selectResetMode.value,
    });
    renderHardwareOverview(probe);
  } catch (err) {
    showError(err);
  }
});

els.btnConsole.addEventListener("click", async () => {
  clearError();
  try {
    await controller.startConsole({
      baudRate: Number(els.selectConsoleBaud.value),
    });
    els.consoleInput.focus();
  } catch (err) {
    showError(err);
  }
});

els.btnResetConsole.addEventListener("click", async () => {
  clearError();
  try {
    await controller.resetAndOpenConsole({
      consoleBaudRate: Number(els.selectConsoleBaud.value),
    });
    els.consoleInput.focus();
  } catch (err) {
    showError(err);
  }
});

els.btnChangePort.addEventListener("click", async () => {
  clearError();
  try {
    await controller.selectPort();
  } catch (err) {
    showError(err);
  }
});

els.btnDisconnect.addEventListener("click", async () => {
  clearError();
  try {
    await controller.disconnect(false);
  } catch (err) {
    showError(err);
  }
});

// Demo chip previews
for (const btn of els.demoButtons) {
  btn.addEventListener("click", () => {
    clearError();
    const key = btn.getAttribute("data-demo");
    const sample = DEMO_PROBES[key];
    if (sample) {
      renderHardwareOverview({ ...sample, probedAt: new Date().toISOString() });
    }
  });
}

// Copy helpers
async function copyTextWithFeedback(button, text) {
  if (!text) return;
  const orig = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied!";
    setTimeout(() => {
      button.textContent = orig;
    }, 1400);
  } catch (err) {
    showError(err);
  }
}

els.btnCopyMac.addEventListener("click", () => {
  copyTextWithFeedback(els.btnCopyMac, currentInfo?.mac || "");
});

els.btnCopyMd.addEventListener("click", () => {
  if (currentInfo) {
    copyTextWithFeedback(els.btnCopyMd, formatHardwareReportMarkdown(currentInfo));
  }
});

els.btnCopyJson.addEventListener("click", () => {
  if (currentInfo) {
    copyTextWithFeedback(els.btnCopyJson, formatHardwareReportJson(currentInfo));
  }
});

els.btnClearEsptool.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
  els.esptoolLog.textContent = "";
});

els.btnCopyEsptool.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
  copyTextWithFeedback(els.btnCopyEsptool, els.esptoolLog.textContent);
});

// Serial Console actions
function getLineEnding() {
  switch (els.selectLineEnding.value) {
    case "crlf":
      return "\r\n";
    case "lf":
      return "\n";
    case "cr":
      return "\r";
    default:
      return "";
  }
}

els.consoleForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearError();
  const raw = els.consoleInput.value;
  const payload = raw + getLineEnding();
  if (!payload) return;

  try {
    await controller.sendText(payload);
    if (els.chkEcho.checked) {
      appendBounded(els.serialConsole, `> ${raw}\n`, els.chkAutoscroll.checked);
    }
    if (raw.trim() && commandHistory[commandHistory.length - 1] !== raw) {
      commandHistory.push(raw);
    }
    historyCursor = commandHistory.length;
    els.consoleInput.value = "";
  } catch (err) {
    showError(err);
  }
});

els.consoleInput.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp") {
    if (commandHistory.length === 0) return;
    e.preventDefault();
    historyCursor = Math.max(0, historyCursor - 1);
    els.consoleInput.value = commandHistory[historyCursor] || "";
  } else if (e.key === "ArrowDown") {
    if (commandHistory.length === 0) return;
    e.preventDefault();
    historyCursor = Math.min(commandHistory.length, historyCursor + 1);
    els.consoleInput.value =
      historyCursor < commandHistory.length ? commandHistory[historyCursor] : "";
  }
});

els.btnHwReset.addEventListener("click", async () => {
  clearError();
  try {
    await controller.hardwareReset();
  } catch (err) {
    showError(err);
  }
});

els.btnCtrlC.addEventListener("click", async () => {
  clearError();
  try {
    await controller.sendBytes(new Uint8Array([0x03]));
  } catch (err) {
    showError(err);
  }
});

els.btnCtrlD.addEventListener("click", async () => {
  clearError();
  try {
    await controller.sendBytes(new Uint8Array([0x04]));
  } catch (err) {
    showError(err);
  }
});

els.btnClearConsole.addEventListener("click", () => {
  els.serialConsole.textContent = "";
  consoleLineBuffer = "";
});

els.btnCopyConsole.addEventListener("click", () => {
  copyTextWithFeedback(els.btnCopyConsole, els.serialConsole.textContent);
});

els.btnDownloadConsole.addEventListener("click", () => {
  const blob = new Blob([els.serialConsole.textContent], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `esp32-serial-${new Date().toISOString().replace(/[:.]/g, "-")}.log`;
  a.click();
  URL.revokeObjectURL(url);
});

// Flash Firmware Tools
function addFlashRow(defaultOffset = "0x10000") {
  const row = document.createElement("div");
  row.className = "flash-row";

  const offsetInput = document.createElement("input");
  offsetInput.type = "text";
  offsetInput.className = "flash-offset-input";
  offsetInput.value = defaultOffset;
  offsetInput.placeholder = "0x10000";
  offsetInput.title = "Hexadecimal flash address offset";

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.className = "flash-file-input";
  fileInput.accept = ".bin,.hex,application/octet-stream";

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn btn-ghost btn-sm";
  removeBtn.textContent = "Remove";
  removeBtn.addEventListener("click", () => {
    if (els.flashRows.children.length > 1) {
      row.remove();
    } else {
      fileInput.value = "";
    }
  });

  row.append(offsetInput, fileInput, removeBtn);
  els.flashRows.appendChild(row);
}

addFlashRow("0x1000");

els.btnAddFlashRow.addEventListener("click", () => {
  addFlashRow("0x10000");
});

els.btnFlashWrite.addEventListener("click", async () => {
  clearError();
  try {
    const fileArray = [];
    for (const row of els.flashRows.children) {
      const offsetStr = row.querySelector(".flash-offset-input").value.trim();
      const file = row.querySelector(".flash-file-input").files?.[0];
      if (!file) continue;

      const address = Number.parseInt(offsetStr, 16);
      if (!Number.isFinite(address) || address < 0) {
        throw new Error(`Invalid hex flash address: "${offsetStr}"`);
      }

      const buf = await file.arrayBuffer();
      fileArray.push({
        data: new Uint8Array(buf),
        address,
      });
    }

    if (fileArray.length === 0) {
      throw new Error("Select at least one .bin firmware file to flash.");
    }

    els.flashProgressWrap.classList.remove("hidden");
    els.flashProgress.value = 0;
    els.flashProgressLabel.textContent = "0%";
    els.btnFlashWrite.disabled = true;
    els.btnFlashErase.disabled = true;

    await controller.writeFlash({
      fileArray,
      flashMode: els.selectFlashMode.value,
      flashFreq: els.selectFlashFreq.value,
      flashSize: els.selectFlashSize.value,
      eraseAll: els.chkEraseAll.checked,
      compress: true,
      reportProgress: (fileIndex, written, total) => {
        const pct = total > 0 ? Math.min(100, Math.round((written / total) * 100)) : 0;
        els.flashProgress.value = pct;
        els.flashProgressLabel.textContent = `Image ${fileIndex + 1}: ${pct}% (${written}/${total} bytes)`;
      },
    });

    els.flashProgressLabel.textContent = "Flash complete! Click 'Reset -> Console' to boot.";
  } catch (err) {
    showError(err);
  } finally {
    const inEsptool = controller.mode === "esptool";
    els.btnFlashWrite.disabled = !inEsptool;
    els.btnFlashErase.disabled = !inEsptool;
  }
});

els.btnFlashErase.addEventListener("click", async () => {
  clearError();
  if (!window.confirm("Erase the entire SPI flash memory on the connected ESP device?")) {
    return;
  }
  try {
    els.btnFlashWrite.disabled = true;
    els.btnFlashErase.disabled = true;
    await controller.eraseFlash();
    appendEsptoolLine("Flash erase complete.");
  } catch (err) {
    showError(err);
  } finally {
    const inEsptool = controller.mode === "esptool";
    els.btnFlashWrite.disabled = !inEsptool;
    els.btnFlashErase.disabled = !inEsptool;
  }
});
