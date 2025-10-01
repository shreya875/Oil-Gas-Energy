const { DefaultAzureCredential } = require("@azure/identity");
const { DigitalTwinsClient } = require("@azure/digital-twins-core");

const adtUrl = "https://oilgasADT.api.wcus.digitaltwins.azure.net";
const credential = new DefaultAzureCredential();
const client = new DigitalTwinsClient(adtUrl, credential);

// Extract model IDs from your array
const modelIds = [
    "dtmi:industry:oilgas:downstream:RefineryUnit;1",
    "dtmi:industry:oilgas:downstream:RetailStation;1",
    "dtmi:industry:oilgas:upstream:DrillingRig;1",
    "dtmi:industry:oilgas:upstream:Wellhead;1",
    "dtmi:industry:oilgas:midstream:CompressorStation;1",
    "dtmi:industry:oilgas:midstream:PipelineSegment;1",
    "dtmi:industry:power:GasTurbine;1",
    "dtmi:industry:power:Transformer;1"
];

async function deleteModels() {
    for (const modelId of modelIds) {
        try {
            await client.deleteModel(modelId);
            console.log(`✅ Deleted model: ${modelId}`);
        } catch (err) {
            console.error(`❌ Failed to delete model ${modelId}:`, err.message);
        }
    }
}

deleteModels();
