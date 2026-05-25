function getSmartAgricultureDecision({
  soilMoisture,
  temperature,
  humidity,
  rainDetected,
  waterLevel,
}) {
  let pumpStatus = "OFF";
  let irrigationMode = "Idle";
  let alertLevel = "Normal";
  let cropCondition = "Healthy";
  let reason = "System condition is normal";
  let recommendation = "No action required";

  if (rainDetected) {
    pumpStatus = "OFF";
    irrigationMode = "Rain Protection Mode";
    alertLevel = "Normal";
    cropCondition = "Naturally Watered";
    reason = "Rain detected, irrigation is not needed";
    recommendation = "Keep pump OFF and monitor soil moisture after rainfall";
  } else if (waterLevel < 10) {
    pumpStatus = "OFF";
    irrigationMode = "Emergency Stop";
    alertLevel = "Critical";
    cropCondition = "At Risk";
    reason = "Water tank is critically low";
    recommendation = "Refill the water tank immediately";
  } else if (waterLevel < 20) {
    pumpStatus = "OFF";
    irrigationMode = "Water Saving Mode";
    alertLevel = "Warning";
    cropCondition = "Needs Monitoring";
    reason = "Water tank level is too low for irrigation";
    recommendation = "Refill the tank before starting irrigation";
  } else if (soilMoisture < 25 && temperature >= 32) {
    pumpStatus = "ON";
    irrigationMode = "High Priority Irrigation";
    alertLevel = "Critical";
    cropCondition = "Dry Stress";
    reason = "Soil is very dry and temperature is high";
    recommendation = "Start irrigation immediately and monitor crop stress";
  } else if (soilMoisture < 40) {
    pumpStatus = "ON";
    irrigationMode = "Normal Irrigation";
    alertLevel = "Warning";
    cropCondition = "Needs Water";
    reason = "Soil moisture is below the safe level";
    recommendation = "Irrigate until soil moisture reaches normal range";
  } else if (temperature >= 35 && humidity < 35) {
    pumpStatus = "ON";
    irrigationMode = "Heat Protection Irrigation";
    alertLevel = "Warning";
    cropCondition = "Heat Stress Risk";
    reason = "High temperature and low humidity may dry the soil quickly";
    recommendation = "Apply light irrigation to reduce heat stress";
  } else if (soilMoisture > 80) {
    pumpStatus = "OFF";
    irrigationMode = "Overwatering Protection";
    alertLevel = "Warning";
    cropCondition = "Overwatered";
    reason = "Soil moisture is too high";
    recommendation = "Stop irrigation and check drainage";
  } else if (humidity > 85) {
    pumpStatus = "OFF";
    irrigationMode = "Humidity Monitoring";
    alertLevel = "Warning";
    cropCondition = "Fungal Risk";
    reason = "Humidity is very high, which may increase disease risk";
    recommendation = "Avoid extra watering and monitor plant leaves";
  } else if (temperature < 15) {
    pumpStatus = "OFF";
    irrigationMode = "Cold Weather Protection";
    alertLevel = "Warning";
    cropCondition = "Cold Stress Risk";
    reason = "Temperature is too low for normal irrigation";
    recommendation = "Avoid irrigation during cold conditions";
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

module.exports = getSmartAgricultureDecision;
