//not needed

const { DefaultAzureCredential } = require("@azure/identity");
const { DigitalTwinsClient } = require("@azure/digital-twins-core");

const adtUrl = "https://oilgasADT.api.wcus.digitaltwins.azure.net";

const credential = new DefaultAzureCredential();
const client = new DigitalTwinsClient(adtUrl, credential);

async function createRelationships() {
    try {
        // === Downstream ===
        await client.upsertRelationship(
            "refinery1",                // Source twin ID
            "refinery1-supplies-retail1", // Relationship instance ID
            { $relationshipName: "Supplies", $targetId: "retailStation1" }
        );
        console.log("Refinery -> RetailStation relationship created.");

        // === Upstream ===
        await client.upsertRelationship(
            "drillingRig1",
            "drillingRig1-drills-wellhead1",
            { $relationshipName: "Drills", $targetId: "wellhead1" }
        );
        console.log("DrillingRig -> Wellhead relationship created.");

        // === Midstream ===
        await client.upsertRelationship(
            "pipelineSegment1",
            "pipeline1-connectedTo-compressor1",
            { $relationshipName: "ConnectedTo", $targetId: "compressorStation1" }
        );
        console.log("PipelineSegment -> CompressorStation relationship created.");

        // === Power Generation ===
        await client.upsertRelationship(
            "gasTurbine1",
            "gasTurbine1-supplies-transformer1",
            { $relationshipName: "SuppliesPowerTo", $targetId: "transformer1" }
        );
        console.log("GasTurbine -> Transformer relationship created.");

    } catch (err) {
        console.error("Error creating relationships:", err);
    }
}

createRelationships();
