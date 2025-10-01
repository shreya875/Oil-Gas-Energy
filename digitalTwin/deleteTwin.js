const { DefaultAzureCredential } = require("@azure/identity");
const { DigitalTwinsClient } = require("@azure/digital-twins-core");

const adtEndpoint = "https://oilgasADT.api.wcus.digitaltwins.azure.net";

async function main() {
  const credential = new DefaultAzureCredential();
  const client = new DigitalTwinsClient(adtEndpoint, credential);

  const twins = [
    {
      id: "RefineryUnit1",
      relationships: [
        { name: "supplies", targetId: "RetailStation1", relId: "SuppliesRel1" }
      ]
    },
    {
      id: "RetailStation1"
    },
    {
      id: "PipelineSegment1",
      relationships: [
        { name: "connectedTo", targetId: "CompressorStation1", relId: "ConnectedRel1" }
      ]
    },
    {
      id: "CompressorStation1"
    },
    {
      id: "GasTurbine1",
      relationships: [
        { name: "suppliesPowerTo", targetId: "Transformer1", relId: "PowerRel1" }
      ]
    },
    {
      id: "Transformer1"
    },
    {
      id: "DrillingRig1",
      relationships: [
        { name: "drills", targetId: "Wellhead1", relId: "DrillsRel1" }
      ]
    },
    {
      id: "Wellhead1"
    }
  ];

  // Step 1: Delete relationships
  for (const twin of twins) {
    if (!twin.relationships) continue;

    for (const rel of twin.relationships) {
      try {
        await client.deleteRelationship(twin.id, rel.relId);
        console.log(`🗑️ Deleted relationship: ${twin.id} --${rel.name}--> ${rel.targetId}`);
      } catch (err) {
        console.error(`⚠️ Failed to delete relationship ${rel.relId} from ${twin.id}:`, err.message);
      }
    }
  }

  // Step 2: Delete twins
  for (const twin of twins) {
    try {
      await client.deleteDigitalTwin(twin.id);
      console.log(`✅ Deleted twin: ${twin.id}`);
    } catch (err) {
      console.error(`❌ Failed to delete twin ${twin.id}:`, err.message);
    }
  }

  console.log("🧹 Cleanup complete!");
}

main().catch(err => console.error("💥 Fatal error:", err));

