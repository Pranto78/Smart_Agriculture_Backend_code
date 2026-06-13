const mongoose = require("mongoose");

const sensorLogSchema = new mongoose.Schema(
  {
    source: {
      type: String,
      enum: ["MANUAL", "ESP32_SERIAL", "ESP32_WIFI"],
      default: "MANUAL",
    },

    soilMoisture: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    temperature: {
      type: Number,
      required: true,
    },

    humidity: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    rainDetected: {
      type: Boolean,
      required: true,
    },

    waterLevel: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    pumpStatus: {
      type: String,
      enum: ["ON", "OFF"],
      required: true,
    },

    irrigationMode: {
      type: String,
      required: true,
    },

    alertLevel: {
      type: String,
      enum: ["Normal", "Warning", "Critical"],
      required: true,
    },

    cropCondition: {
      type: String,
      required: true,
    },

    reason: {
      type: String,
      required: true,
    },

    recommendation: {
      type: String,
      required: true,
    },

    esp32Status: {
      type: String,
      enum: ["Manual Simulation", "Active", "Disconnected"],
      default: "Manual Simulation",
    },

    deviceName: {
      type: String,
      default: "ESP32 S3-WROOM-1 Dual Type-C USB N16R8",
    },
  },
  {
    timestamps: true,
  },
);

module.exports =
  mongoose.models.SensorLog || mongoose.model("SensorLog", sensorLogSchema);
