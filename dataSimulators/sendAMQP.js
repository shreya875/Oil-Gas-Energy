const { Client, Message } = require("azure-iot-device");
const { Amqp } = require("azure-iot-device-amqp");
require('dotenv').config();

const connString = process.env.AZURE_IOT_CONNECTION_STRING;

if (!connString) {
  console.error("Error: AZURE_IOT_CONNECTION_STRING not found in environment variables.");
  console.error("Please create a .env file in the dataSimulators directory with:");
  console.error("AZURE_IOT_CONNECTION_STRING=<your-connection-string>");
  process.exit(1);
}

const client = Client.fromConnectionString(connString, Amqp);

// Helper: Random number generator
function random(min, max) {
  return +(Math.random() * (max - min) + min).toFixed(2);
}

// === Upstream ===
function generateDrillingRigTelemetry() {
  return {
    modelId: "upstream-drillingRig",
    deviceId: "rig1",
    torque: random(1000, 2000),   // N.m
    pressure: random(50, 100),    // bar
    vibration: random(5, 15),     // Hz
    timestamp: new Date().toISOString()
  };
}

function generateWellheadTelemetry() {
  return {
    modelId: "upstream-wellhead",
    deviceId: "wellhead1",
    pressure: random(80, 120),    // bar
    temperature: random(50, 90),  // °C
    flowRate: random(100, 200),   // m3/h
    timestamp: new Date().toISOString()
  };
}

// === Midstream ===
function generateCompressorTelemetry() {
  return {
    modelId: "midstream-compressorStation",
    deviceId: "compressor1",
    status: Math.random() > 0.5,        // boolean
    energyConsumption: random(500, 1500), // kWh
    timestamp: new Date().toISOString()
  };
}

function generatePipelineTelemetry() {
  return {
    modelId: "midstream-pipelineSegment",
    deviceId: "pipeline1",
    pressure: random(30, 60),    // bar
    flowRate: random(100, 300),  // m3/h
    temperature: random(10, 40), // °C
    timestamp: new Date().toISOString()
  };
}

// === Downstream ===
function generateRefineryTelemetry() {
  return {
    modelId: "downstream-refineryUnit",
    deviceId: "refinery1",
    temperature: random(200, 400), // °C
    pressure: random(5, 20),       // bar
    throughput: random(1000, 3000), // m3/h
    timestamp: new Date().toISOString()
  };
}

function generateRetailTelemetry() {
  return {
    modelId: "downstream-retailStation",
    deviceId: "station1",
    fuelInventory: random(5000, 10000), // L
    sales: random(100, 500),            // L
    timestamp: new Date().toISOString()
  };
}

// === Power Generation ===
function generateGasTurbineTelemetry() {
  return {
    modelId: "power-gasTurbine",
    deviceId: "turbine1",
    temperature: random(600, 800), // °C
    pressure: random(10, 25),      // bar
    vibration: random(2, 8),       // Hz
    timestamp: new Date().toISOString()
  };
}

function generateTransformerTelemetry() {
  return {
    modelId: "power-transformer",
    deviceId: "transformer1",
    voltage: random(200, 400), // kV
    current: random(100, 300), // A
    timestamp: new Date().toISOString()
  };
}

// === Choose simulators ===
const simulators = [
  generateDrillingRigTelemetry,
  generateWellheadTelemetry,
  generateCompressorTelemetry,
  generatePipelineTelemetry,
  generateRefineryTelemetry,
  generateRetailTelemetry,
  generateGasTurbineTelemetry,
  generateTransformerTelemetry
];

// Connect and start simulation
client.open((err) => {
  if (err) {
    console.error("Connection failed:", err.message);
    return;
  }
  console.log("Connected to IoT Hub (AMQP)");

  setInterval(() => {
    const sim = simulators[Math.floor(Math.random() * simulators.length)];
    const payload = sim();
    const msg = new Message(JSON.stringify(payload));

    console.log("Sending:", msg.getData());

    client.sendEvent(msg, (err) => {
      if (err) {
        console.error("Send error:", err.message);
      } else {
        console.log("Message sent successfully");
      }
    });
  }, 5000);
});
