const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");
const SensorLog = require("./models/sensorLog");

let currentReading = {};
let latestWaterLevel = Number(process.env.DEFAULT_WATER_LEVEL || 75);
let isReadingBlock = false;

function parseNumberFromLine(line) {
  const match = line.match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function buildDecisionFromSerial(data) {
  const pumpStatus = data.motorStatus ? "ON" : "OFF";

  let irrigationMode = "Idle";
  let alertLevel = "Normal";
  let cropCondition = "Healthy";
  let reason =
    data.decision || "Sensor values processed from ESP32 serial data.";
  let recommendation = "No action required.";

  if (data.rainDetected) {
    irrigationMode = "Rain Protection Mode";
    alertLevel = "Normal";
    cropCondition = "Naturally Watered";
    reason = "Rain detected by ESP32. Motor is OFF.";
    recommendation = "Do not irrigate during rainfall.";
  } else if (pumpStatus === "ON") {
    irrigationMode = "Automatic Irrigation";
    alertLevel = "Warning";
    cropCondition = "Needs Water";
    reason = data.decision || "ESP32 relay turned the motor ON.";
    recommendation = "Motor is running. Continue until soil moisture improves.";
  } else if (data.soilMoisture >= 55) {
    irrigationMode = "Soil Moisture Safe";
    alertLevel = "Normal";
    cropCondition = "Healthy";
    reason = data.decision || "Soil moisture is already safe.";
    recommendation = "Soil moisture is sufficient. Motor remains OFF.";
  } else {
    irrigationMode = "Irrigation Not Required";
    alertLevel = "Normal";
    cropCondition = "Stable";
    reason = data.decision || "ESP32 decided irrigation is not required.";
    recommendation = "Monitor sensor values.";
  }

  if (latestWaterLevel < 20) {
    alertLevel = "Critical";
    irrigationMode = "Low Water Protection";
    cropCondition = "At Risk";
    reason =
      "Water tank level is low. Motor should not run without enough water.";
    recommendation = "Refill the water tank.";
  }

  return {
    pumpStatus,
    irrigationMode,
    alertLevel,
    cropCondition,
    reason,
    recommendation,
  };
}

async function saveReadingToDatabase() {
  const requiredFields =
    currentReading.temperature !== undefined &&
    currentReading.humidity !== undefined &&
    currentReading.soilMoisture !== undefined &&
    currentReading.rainDetected !== undefined &&
    currentReading.motorStatus !== undefined;

  if (!requiredFields) {
    console.log("Incomplete ESP32 reading skipped:", currentReading);
    currentReading = {};
    return;
  }

  if (currentReading.motorStatus) {
    latestWaterLevel = Math.max(latestWaterLevel - 2, 0);
  }

  const sensorData = {
    soilMoisture: Number(currentReading.soilMoisture),
    temperature: Number(currentReading.temperature),
    humidity: Number(currentReading.humidity),
    rainDetected: Boolean(currentReading.rainDetected),
    waterLevel: Number(latestWaterLevel),
  };

  const decision = buildDecisionFromSerial(currentReading);

  const savedLog = await SensorLog.create({
    source: "ESP32_SERIAL",
    ...sensorData,
    ...decision,
    esp32Status: "Active",
    deviceName: "ESP32 S3-WROOM-1 Dual Type-C USB N16R8",
  });

  console.log("ESP32 serial data saved:", {
    soilMoisture: savedLog.soilMoisture,
    temperature: savedLog.temperature,
    humidity: savedLog.humidity,
    rainDetected: savedLog.rainDetected,
    waterLevel: savedLog.waterLevel,
    pumpStatus: savedLog.pumpStatus,
    mode: savedLog.irrigationMode,
  });

  currentReading = {};
}

function processSerialLine(line) {
  const cleanLine = line.trim();

  if (!cleanLine) return;

  console.log("ESP32:", cleanLine);

  if (cleanLine.includes("---------- Reading Sensors ----------")) {
    isReadingBlock = true;
    currentReading = {};
    return;
  }

  if (!isReadingBlock) return;

  if (cleanLine.startsWith("Temperature")) {
    currentReading.temperature = parseNumberFromLine(cleanLine);
  }

  if (cleanLine.startsWith("Humidity")) {
    currentReading.humidity = parseNumberFromLine(cleanLine);
  }

  if (cleanLine.startsWith("Heat Stress")) {
    currentReading.heatStress = parseNumberFromLine(cleanLine);
  }

  if (cleanLine.startsWith("Soil Raw")) {
    currentReading.soilRaw = parseNumberFromLine(cleanLine);
  }

  if (cleanLine.startsWith("Soil Moisture")) {
    currentReading.soilMoisture = parseNumberFromLine(cleanLine);
  }

  if (cleanLine.startsWith("Rain Raw")) {
    currentReading.rainRaw = parseNumberFromLine(cleanLine);
  }

  if (cleanLine.startsWith("Rainfall")) {
    const upperLine = cleanLine.toUpperCase();
    currentReading.rainDetected =
      upperLine.includes("RAIN") && !upperLine.includes("NO RAIN");
  }

  if (cleanLine.startsWith("Decision:")) {
    currentReading.decision = cleanLine.replace("Decision:", "").trim();
  }

  if (cleanLine.includes("MOTOR STATUS")) {
    currentReading.motorStatus = cleanLine.toUpperCase().includes("ON");
  }

  if (cleanLine.startsWith("Irrigation Needed")) {
    currentReading.irrigationNeeded = cleanLine.toUpperCase().includes("YES");
  }

  if (cleanLine.includes("Waiting 10 seconds")) {
    isReadingBlock = false;

    saveReadingToDatabase().catch((error) => {
      console.log("Failed to save ESP32 serial data:", error.message);
    });
  }
}

function startSerialReader() {
  const portName = process.env.SERIAL_PORT;

  if (!portName) {
    console.log("SERIAL_PORT is not set. ESP32 USB serial reader is disabled.");
    return;
  }

  const port = new SerialPort({
    path: portName,
    baudRate: 115200,
  });

  const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }));

  port.on("open", () => {
    console.log(`ESP32 USB serial connected on ${portName}`);
  });

  port.on("error", (error) => {
    console.log("Serial port error:", error.message);
    console.log("Make sure no Serial Monitor is using the COM port.");
  });

  parser.on("data", processSerialLine);
}

module.exports = startSerialReader;
