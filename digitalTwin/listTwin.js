const { DefaultAzureCredential } = require("@azure/identity");
const { DigitalTwinsClient } = require("@azure/digital-twins-core");

const adtEndpoint = "https://OilandGas.api.wcus.digitaltwins.azure.net";

async function main() {
  const credential = new DefaultAzureCredential();
  const client = new DigitalTwinsClient(adtEndpoint, credential);

  console.log("📋 Querying all digital twins...");

  try {
    const query = "SELECT * FROM digitaltwins";
    const twins = client.queryTwins(query);

    for await (const twin of twins) {
      console.log(`🧠 Twin ID: ${twin.$dtId}`);
      console.log(`   Model: ${twin.$dtModelId}`);
      console.log(`   Properties:`, twin);
    }
  } catch (err) {
    console.error("❌ Failed to query twins:", {
      message: err.message,
      code: err.code,
      status: err.statusCode,
      body: err.response?.bodyAsText
    });
  }
}

main().catch(err => console.error("💥 Fatal error:", err));
