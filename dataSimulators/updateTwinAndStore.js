const { EventHubConsumerClient } = require("@azure/event-hubs");
const { DefaultAzureCredential } = require("@azure/identity");
const { DigitalTwinsClient } = require("@azure/digital-twins-core");
const { MongoClient } = require("mongodb");

// --- IoT Hub Event Hub consumer ---
const eventHubConnectionString =
  "Endpoint=sb://iothub-ns-iothub79-67489001-27c66d9b9c.servicebus.windows.net/;SharedAccessKeyName=iothubowner;SharedAccessKey=RewDEAoIpK19d9zLWPop34uc2AYFTvkKyAIoTGWOWrM=;EntityPath=iothub79";
const eventHubName = "iothub79";
const consumerGroup = "$Default";

// --- ADT connection ---
const adtUrl = "https://oilgasADT.api.wcus.digitaltwins.azure.net";
const credential = new DefaultAzureCredential();
const adtClient = new DigitalTwinsClient(adtUrl, credential);

// --- MongoDB connection ---
const mongoUri = "mongodb://localhost:27017";
const mongoClient = new MongoClient(mongoUri);

// --- Mapping of modelId → DB + Collection ---
const mapping = {
  "upstream-drillingRig": { db: "upstream_db", collection: "drillingRig" },
  "upstream-wellhead": { db: "upstream_db", collection: "wellhead" },
  "midstream-pipelineSegment": { db: "midstream_db", collection: "pipelineSegments" },
  "midstream-compressorStation": { db: "midstream_db", collection: "compressorStations" },
  "downstream-refineryUnit": { db: "downstream_db", collection: "refineryUnits" },
  "downstream-retailStation": { db: "downstream_db", collection: "retailStations" },
  "power-gasTurbine": { db: "power_db", collection: "gasTurbine" },
  "power-transformer": { db: "power_db", collection: "transformer" },
};

// --- Update ADT twin ---
async function updateTwin(twinId, telemetry) {
  const patch = [];
  Object.keys(telemetry).forEach((key) => {
    if (!["deviceId", "modelId", "timestamp"].includes(key)) {
      patch.push({ op: "replace", path: `/${key}`, value: telemetry[key] });
    }
  });

  if (patch.length > 0) {
    try {
      await adtClient.updateDigitalTwin(twinId, patch);
      console.log(`✅ Twin '${twinId}' updated with`, patch);
    } catch (err) {
      console.error(`❌ Error updating twin ${twinId}:`, err.message);
    }
  }
}

// --- Store telemetry in MongoDB ---
async function storeTelemetry(telemetry) {
  const { modelId, deviceId, timestamp } = telemetry;
  const map = mapping[modelId];

  if (!map) {
    console.warn(`⚠️ No mapping found for modelId: ${modelId}`);
    return;
  }

  const dataToInsert = {
    twinId: deviceId,
    timestamp: new Date(timestamp),
    ...telemetry,
  };

  try {
    await mongoClient.db(map.db).collection(map.collection).insertOne(dataToInsert);
    console.log(`📥 Stored telemetry in ${map.db}.${map.collection}`);
  } catch (err) {
    console.error("❌ MongoDB insert error:", err.message);
  }
}

// --- Alert Generator ---
async function generateAlert(twinId, property, value, threshold, message, severity = "high") {
  const alert = {
    twinId,
    property,
    value,
    threshold,
    timestamp: new Date(),
    severity,
    message
  };

  try {
    const alertsCollection = mongoClient.db("alerts_db").collection("alerts");
    await alertsCollection.insertOne(alert);
    console.log(`🚨 Alert generated for ${twinId}: ${message}`);
  } catch (err) {
    console.error("❌ Error storing alert:", err.message);
  }
}


// --- EventHub consumer ---
async function main() {
  await mongoClient.connect();
  console.log("✅ Connected to MongoDB");
  console.log("Listening for IoT Hub telemetry...");

  const consumerClient = new EventHubConsumerClient(
    consumerGroup,
    eventHubConnectionString,
    eventHubName
  );

  consumerClient.subscribe({
    processEvents: async (events, context) => {
      for (const event of events) {
        try {
          const body = event.body;

          // Device ID / twin ID
          const twinId = body.deviceId;
          if (!twinId) {
            console.warn("⚠️ Telemetry without deviceId field, skipping:", body);
            continue;
          }

          console.log(`Telemetry from ${twinId}:`, body);

          // 1️⃣ Update ADT twin
          await updateTwin(twinId, body);

          // 2️⃣ Store in MongoDB
          await storeTelemetry(body);

          //------Alert logic--------
          if (body.modelId === "upstream-drillingRig" && body.torque > 1800) {
            await generateAlert(body.deviceId, "torque", body.torque, 1800, "Torque exceeded safe limit");
          }
          if (body.modelId === "upstream-drillingRig" && body.pressure > 90) {
            await generateAlert(body.deviceId, "pressure", body.pressure, 90, "Pressure too high in drilling rig");
            }
            if (body.modelId === "upstream-drillingRig" && body.vibration > 12) {
            await generateAlert(body.deviceId, "vibration", body.vibration, 12, "Excessive vibration detected");
            }

            if (body.modelId === "upstream-wellhead" && body.pressure > 110) {
            await generateAlert(body.deviceId, "pressure", body.pressure, 110, "Wellhead pressure critical");
            }
            if (body.modelId === "upstream-wellhead" && body.temperature > 85) {
            await generateAlert(body.deviceId, "temperature", body.temperature, 85, "Wellhead temperature too high");
            }
            if (body.modelId === "upstream-wellhead" && body.flowRate < 120) {
            await generateAlert(body.deviceId, "flowRate", body.flowRate, 120, "Flow rate below expected threshold");
            }

            if (body.modelId === "midstream-compressorStation" && body.status === false) {
            await generateAlert(body.deviceId, "status", false, true, "Compressor Station offline", "medium");
            }
            if (body.modelId === "midstream-compressorStation" && body.energyConsumption > 1400) {
            await generateAlert(body.deviceId, "energyConsumption", body.energyConsumption, 1400, "High energy consumption");
            }

            if (body.modelId === "midstream-pipelineSegment" && body.pressure > 55) {
            await generateAlert(body.deviceId, "pressure", body.pressure, 55, "Pipeline pressure approaching limit");
            }
            if (body.modelId === "midstream-pipelineSegment" && body.flowRate < 150) {
            await generateAlert(body.deviceId, "flowRate", body.flowRate, 150, "Pipeline flow rate too low");
            }
            if (body.modelId === "midstream-pipelineSegment" && body.temperature > 35) {
            await generateAlert(body.deviceId, "temperature", body.temperature, 35, "Pipeline temperature elevated");
            }

            if (body.modelId === "downstream-refineryUnit" && body.temperature > 380) {
            await generateAlert(body.deviceId, "temperature", body.temperature, 380, "Refinery temperature too high");
            }
            if (body.modelId === "downstream-refineryUnit" && body.pressure > 18) {
            await generateAlert(body.deviceId, "pressure", body.pressure, 18, "Refinery pressure nearing danger zone");
            }
            if (body.modelId === "downstream-refineryUnit" && body.throughput < 1200) {
            await generateAlert(body.deviceId, "throughput", body.throughput, 1200, "Refinery throughput below target");
            }

            if (body.modelId === "downstream-retailStation" && body.fuelInventory < 6000) {
            await generateAlert(body.deviceId, "fuelInventory", body.fuelInventory, 6000, "Low fuel inventory at retail station");
            }
            if (body.modelId === "downstream-retailStation" && body.sales > 450) {
            await generateAlert(body.deviceId, "sales", body.sales, 450, "Unusually high fuel sales");
            }

            if (body.modelId === "power-gasTurbine" && body.temperature > 750) {
            await generateAlert(body.deviceId, "temperature", body.temperature, 750, "Gas turbine overheating");
            }
            if (body.modelId === "power-gasTurbine" && body.pressure > 22) {
            await generateAlert(body.deviceId, "pressure", body.pressure, 22, "Gas turbine pressure high");
            }
            if (body.modelId === "power-gasTurbine" && body.vibration > 6) {
            await generateAlert(body.deviceId, "vibration", body.vibration, 6, "Gas turbine vibration abnormal");
            }

            if (body.modelId === "power-transformer" && body.voltage > 380) {
            await generateAlert(body.deviceId, "voltage", body.voltage, 380, "Transformer voltage spike");
            }
            if (body.modelId === "power-transformer" && body.current > 280) {
            await generateAlert(body.deviceId, "current", body.current, 280, "Transformer current overload");
            }





        } catch (err) {
          console.error("❌ Error processing event:", err.message);
        }
      }
    },
    processError: async (err, context) => {
      console.error("❌ Error in EventHub subscription:", err.message);
    },
  });
}

main().catch((err) => console.error("Fatal error:", err.message));
