// function getSmartAgricultureDecision({
//   soilMoisture,
//   temperature,
//   humidity,
//   rainDetected,
//   waterLevel,
// }) {
//   let pumpStatus = "OFF";
//   let irrigationMode = "Idle";
//   let alertLevel = "Normal";
//   let cropCondition = "Healthy";
//   let reason = "System condition is normal";
//   let recommendation = "No action required";

//   if (rainDetected) {
//     pumpStatus = "OFF";
//     irrigationMode = "Rain Protection Mode";
//     alertLevel = "Normal";
//     cropCondition = "Naturally Watered";
//     reason = "Rain detected, irrigation is not needed";
//     recommendation = "Keep pump OFF and monitor soil moisture after rainfall";
//   } else if (waterLevel < 10) {
//     pumpStatus = "OFF";
//     irrigationMode = "Emergency Stop";
//     alertLevel = "Critical";
//     cropCondition = "At Risk";
//     reason = "Water tank is critically low";
//     recommendation = "Refill the water tank immediately";
//   } else if (waterLevel < 20) {
//     pumpStatus = "OFF";
//     irrigationMode = "Water Saving Mode";
//     alertLevel = "Warning";
//     cropCondition = "Needs Monitoring";
//     reason = "Water tank level is too low for irrigation";
//     recommendation = "Refill the tank before starting irrigation";
//   } else if (soilMoisture < 25 && temperature >= 32) {
//     pumpStatus = "ON";
//     irrigationMode = "High Priority Irrigation";
//     alertLevel = "Critical";
//     cropCondition = "Dry Stress";
//     reason = "Soil is very dry and temperature is high";
//     recommendation = "Start irrigation immediately and monitor crop stress";
//   } else if (soilMoisture < 40) {
//     pumpStatus = "ON";
//     irrigationMode = "Normal Irrigation";
//     alertLevel = "Warning";
//     cropCondition = "Needs Water";
//     reason = "Soil moisture is below the safe level";
//     recommendation = "Irrigate until soil moisture reaches normal range";
//   } else if (temperature >= 35 && humidity < 35) {
//     pumpStatus = "ON";
//     irrigationMode = "Heat Protection Irrigation";
//     alertLevel = "Warning";
//     cropCondition = "Heat Stress Risk";
//     reason = "High temperature and low humidity may dry the soil quickly";
//     recommendation = "Apply light irrigation to reduce heat stress";
//   } else if (soilMoisture > 80) {
//     pumpStatus = "OFF";
//     irrigationMode = "Overwatering Protection";
//     alertLevel = "Warning";
//     cropCondition = "Overwatered";
//     reason = "Soil moisture is too high";
//     recommendation = "Stop irrigation and check drainage";
//   } else if (humidity > 85) {
//     pumpStatus = "OFF";
//     irrigationMode = "Humidity Monitoring";
//     alertLevel = "Warning";
//     cropCondition = "Fungal Risk";
//     reason = "Humidity is very high, which may increase disease risk";
//     recommendation = "Avoid extra watering and monitor plant leaves";
//   } else if (temperature < 15) {
//     pumpStatus = "OFF";
//     irrigationMode = "Cold Weather Protection";
//     alertLevel = "Warning";
//     cropCondition = "Cold Stress Risk";
//     reason = "Temperature is too low for normal irrigation";
//     recommendation = "Avoid irrigation during cold conditions";
//   }

//   return {
//     pumpStatus,
//     irrigationMode,
//     alertLevel,
//     cropCondition,
//     reason,
//     recommendation,
//   };
// }

// module.exports = getSmartAgricultureDecision;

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
  let recommendation = "No irrigation needed right now";

  // Rainfall > 0 mm means motor must be OFF
  if (rainDetected) {
    pumpStatus = "OFF";
    irrigationMode = "Rain Protection Mode";
    alertLevel = "Normal";
    cropCondition = "Naturally Watered";
    reason = "Rainfall detected. Motor is turned OFF automatically.";
    recommendation = "Do not irrigate during rainfall.";
  }

  // Safety condition: water tank too low
  else if (waterLevel < 10) {
    pumpStatus = "OFF";
    irrigationMode = "Emergency Stop";
    alertLevel = "Critical";
    cropCondition = "At Risk";
    reason = "Water level is critically low. Motor is turned OFF for safety.";
    recommendation = "Refill the water tank immediately.";
  }

  // Safety condition: water tank low
  else if (waterLevel < 20) {
    pumpStatus = "OFF";
    irrigationMode = "Water Saving Mode";
    alertLevel = "Warning";
    cropCondition = "Needs Monitoring";
    reason = "Water level is low. Motor is turned OFF to protect the pump.";
    recommendation = "Refill the tank before irrigation.";
  }

  // Soil moisture < 40% and Humidity > 50%
  else if (soilMoisture < 40 && humidity > 50) {
    pumpStatus = "ON";
    irrigationMode = "Moisture Recovery Irrigation";
    alertLevel = "Warning";
    cropCondition = "Dry Soil";
    reason =
      "Soil moisture is below 40% and humidity is above 50%. Motor is ON.";
    recommendation = "Irrigate until soil moisture reaches the safe level.";
  }

  // Soil moisture < 45% and Humidity <= 70%
  else if (soilMoisture < 45 && humidity <= 70) {
    pumpStatus = "ON";
    irrigationMode = "Balanced Irrigation";
    alertLevel = "Warning";
    cropCondition = "Needs Water";
    reason =
      "Soil moisture is below 45% and humidity is 70% or lower. Motor is ON.";
    recommendation = "Continue irrigation and monitor soil moisture.";
  }

  // Soil moisture < 50% and Humidity <= 60%
  else if (soilMoisture < 50 && humidity <= 60) {
    pumpStatus = "ON";
    irrigationMode = "Preventive Irrigation";
    alertLevel = "Warning";
    cropCondition = "Dryness Risk";
    reason =
      "Soil moisture is below 50% and humidity is 60% or lower. Motor is ON.";
    recommendation = "Apply irrigation to prevent soil dryness.";
  }

  // Soil moisture < 50% and Humidity > 60%
  else if (soilMoisture < 50 && humidity > 60) {
    pumpStatus = "OFF";
    irrigationMode = "Humidity Protection Mode";
    alertLevel = "Normal";
    cropCondition = "Moisture Supported";
    reason =
      "Soil moisture is below 50%, but humidity is above 60%. Motor is OFF.";
    recommendation = "Wait and monitor because air humidity is already high.";
  }

  // Other cases
  else {
    pumpStatus = "OFF";
    irrigationMode = "Idle";
    alertLevel = "Normal";
    cropCondition = "Healthy";
    reason = "Sensor values do not require irrigation. Motor is OFF.";
    recommendation = "No action required.";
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