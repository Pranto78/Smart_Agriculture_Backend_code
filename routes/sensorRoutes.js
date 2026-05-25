const express = require("express");
const SensorLog = require("../models/SensorLog");
const getSmartAgricultureDecision = require("../utils/decisionEngine");

const router = express.Router();

router.post("/manual", async (req, res) => {
  try {
    const { soilMoisture, temperature, humidity, rainDetected, waterLevel } =
      req.body;

    if (
      soilMoisture === undefined ||
      temperature === undefined ||
      humidity === undefined ||
      rainDetected === undefined ||
      waterLevel === undefined
    ) {
      return res.status(400).json({
        message:
          "soilMoisture, temperature, humidity, rainDetected, and waterLevel are required",
      });
    }

    const sensorData = {
      soilMoisture: Number(soilMoisture),
      temperature: Number(temperature),
      humidity: Number(humidity),
      rainDetected: Boolean(rainDetected),
      waterLevel: Number(waterLevel),
    };

    if (
      sensorData.soilMoisture < 0 ||
      sensorData.soilMoisture > 100 ||
      sensorData.humidity < 0 ||
      sensorData.humidity > 100 ||
      sensorData.waterLevel < 0 ||
      sensorData.waterLevel > 100
    ) {
      return res.status(400).json({
        message:
          "soilMoisture, humidity, and waterLevel must be between 0 and 100",
      });
    }

    const decision = getSmartAgricultureDecision(sensorData);

    const sensorLog = await SensorLog.create({
      source: "MANUAL",
      ...sensorData,
      ...decision,
      esp32Status: "Manual Simulation",
      deviceName: "ESP32 S3-WROOM-1 Dual Type-C USB N16R8",
    });

    res.status(201).json({
      message: "Manual sensor data saved successfully",
      data: sensorLog,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save manual sensor data",
      error: error.message,
    });
  }
});

// This route is prepared for later ESP32 WiFi mode.
// Later ESP32 can send real sensor JSON to this same endpoint.
router.post("/iot", async (req, res) => {
  try {
    const { soilMoisture, temperature, humidity, rainDetected, waterLevel } =
      req.body;

    const sensorData = {
      soilMoisture: Number(soilMoisture),
      temperature: Number(temperature),
      humidity: Number(humidity),
      rainDetected: Boolean(rainDetected),
      waterLevel: Number(waterLevel),
    };

    const decision = getSmartAgricultureDecision(sensorData);

    const sensorLog = await SensorLog.create({
      source: "ESP32_WIFI",
      ...sensorData,
      ...decision,
      esp32Status: "Active",
      deviceName: "ESP32 S3-WROOM-1 Dual Type-C USB N16R8",
    });

    res.status(201).json({
      message: "IoT sensor data saved successfully",
      data: sensorLog,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save IoT sensor data",
      error: error.message,
    });
  }
});

router.get("/latest", async (req, res) => {
  try {
    const latestData = await SensorLog.findOne().sort({ createdAt: -1 });

    if (!latestData) {
      return res.status(404).json({
        message: "No sensor data found",
      });
    }

    res.status(200).json(latestData);
  } catch (error) {
    res.status(500).json({
      message: "Failed to get latest sensor data",
      error: error.message,
    });
  }
});

router.get("/logs", async (req, res) => {
  try {
    const logs = await SensorLog.find().sort({ createdAt: -1 }).limit(20);

    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({
      message: "Failed to get sensor logs",
      error: error.message,
    });
  }
});

router.delete("/logs", async (req, res) => {
  try {
    await SensorLog.deleteMany();

    res.status(200).json({
      message: "All sensor logs deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete sensor logs",
      error: error.message,
    });
  }
});

module.exports = router;
