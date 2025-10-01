const { DefaultAzureCredential } = require("@azure/identity");
const { DigitalTwinsClient } = require("@azure/digital-twins-core");

// ADT connection
const adtUrl = "https://oilgasADT.api.wcus.digitaltwins.azure.net";
const adtClient = new DigitalTwinsClient(adtUrl, new DefaultAzureCredential());

// List of twin IDs you want to poll
const twinIds = [
  "rig1",
  "wellhead1",
  "compressor1",
  "pipeline1",
  "refinery1",
  "station1",
  "turbine1",
  "transformer1"
];

async function pollTwins() {
  try {
    for (const twinId of twinIds) {
      const twin = await adtClient.getDigitalTwin(twinId);
      console.log(`\n--- Twin: ${twinId} ---`);
      console.log(JSON.stringify(twin, null, 2));
    }
  } catch (err) {
    console.error("Error polling twins:", err.message);
  }
}

// Poll every 5 seconds
setInterval(pollTwins, 5000);
