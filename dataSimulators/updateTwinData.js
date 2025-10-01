const { EventHubConsumerClient } = require("@azure/event-hubs");
const { DefaultAzureCredential } = require("@azure/identity");
const { DigitalTwinsClient } = require("@azure/digital-twins-core");

const eventHubConnectionString =
  "Endpoint=sb://iothub-ns-iothub79-67005161-834729fdfe.servicebus.windows.net/;SharedAccessKeyName=iothubowner;SharedAccessKey=Hrb6TzOo7QuLYC4b+Oe723lOa3QC04Cp4AIoTA46Kdc=;EntityPath=iothub79";
const eventHubName = "iothub79";
const consumerGroup = "$Default";

const adtUrl = "https://oilgasADT.api.wcus.digitaltwins.azure.net"; // ADT instance URL
const credential = new DefaultAzureCredential();
const adtClient = new DigitalTwinsClient(adtUrl, credential);

async function main() {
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

          // Use the deviceId inside your telemetry, not IoT Hub system property
          const twinId = body.deviceId;
          if (!twinId) {
            console.warn("Telemetry without deviceId field, skipping:", body);
            continue;
          }

          console.log(`Telemetry from ${twinId}:`, body);

          // Build a patch from all fields except deviceId, modelId, timestamp
          const patch = [];
          Object.keys(body).forEach((key) => {
            if (!["deviceId", "modelId", "timestamp"].includes(key)) {
              patch.push({
                op: "replace",
                path: `/${key}`,
                value: body[key],
              });
            }
          });

          if (patch.length > 0) {
            await adtClient.updateDigitalTwin(twinId, patch);
            console.log(`✅ Twin '${twinId}' updated with`, patch);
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

main().catch((err) => {
  console.error("Fatal error:", err.message);
});
