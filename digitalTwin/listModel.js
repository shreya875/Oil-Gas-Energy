const { DefaultAzureCredential } = require("@azure/identity");
const { DigitalTwinsClient } = require("@azure/digital-twins-core");

const adtUrl = "https://oilgasADT.api.wcus.digitaltwins.azure.net";
const credential = new DefaultAzureCredential();
const client = new DigitalTwinsClient(adtUrl, credential);

async function listModels() {
    console.log("Hi");
    try {
        const models = client.listModels();
        for await (const model of models) {
            console.log(`Model ID: ${model.id}`);
        }
    } catch (err) {
        console.error("Error listing models:", err.message);
    }
}

listModels();
