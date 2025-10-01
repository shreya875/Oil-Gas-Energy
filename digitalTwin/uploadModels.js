const { DefaultAzureCredential } = require("@azure/identity");
const { DigitalTwinsClient } = require("@azure/digital-twins-core");

const adtUrl = "https://oilgasADT.api.wcus.digitaltwins.azure.net";

const credential = new DefaultAzureCredential();
const client = new DigitalTwinsClient(adtUrl, credential);

// Array of your DTDL models
const models = [
    // Downstream
    {
        "@context": "dtmi:dtdl:context;2",
        "@id": "dtmi:industry:oilgas:downstream:RefineryUnit;1",
        "@type": "Interface",
        "displayName": "Refinery Unit",
        "contents": [
            {"@type": "Property", "name": "temperature", "schema": "double"},
            {"@type": "Property", "name": "pressure", "schema": "double"},
            {"@type": "Property", "name": "throughput", "schema": "double"},
            {
                "@type": "Relationship",
                "name": "supplies",
                "displayName": "Supplies",
                "target": "dtmi:industry:oilgas:downstream:RetailStation;1"
            }
        ]
    },
    {
        "@context": "dtmi:dtdl:context;2",
        "@id": "dtmi:industry:oilgas:downstream:RetailStation;1",
        "@type": "Interface",
        "displayName": "Retail Station",
        "contents": [
            {"@type": "Property", "name": "fuelInventory", "schema": "double"},
            {"@type": "Property", "name": "sales", "schema": "double"}
        ]
    },

    // Upstream
    {
        "@context": "dtmi:dtdl:context;2",
        "@id": "dtmi:industry:oilgas:upstream:DrillingRig;1",
        "@type": "Interface",
        "displayName": "Drilling Rig",
        "description": "Upstream drilling rig with sensors mapped to WITSML standards",
        "contents": [
            {"@type": "Property", "name": "torque", "schema": "double"},
            {"@type": "Property", "name": "pressure", "schema": "double"},
            {"@type": "Property", "name": "vibration", "schema": "double"},
            {    
                "@type": "Relationship",
                "displayName": "Drills",
                "name": "drills",
                "target": "dtmi:industry:oilgas:upstream:Wellhead;1"
            }
        ]
    },
    {
        "@context": "dtmi:dtdl:context;2",
        "@id": "dtmi:industry:oilgas:upstream:Wellhead;1",
        "@type": "Interface",
        "displayName": "Wellhead",
        "description": "Wellhead properties aligned with WITSML standards",
        "contents": [
            {"@type": "Property", "name": "pressure", "schema": "double"},
            {"@type": "Property", "name": "temperature", "schema": "double"},
            {"@type": "Property", "name": "flowRate", "schema": "double"}
        ]
    },
    // Midstream
    {
        "@context": "dtmi:dtdl:context;2",
        "@id": "dtmi:industry:oilgas:midstream:CompressorStation;1",
        "@type": "Interface",
        "displayName": "Compressor Station",
        "contents": [
            {"@type": "Property", "name": "status", "schema": "boolean"},
            {"@type": "Property", "name": "energyConsumption", "schema": "double"},
            {
                "@type": "Relationship",
                "displayName": "ConnectedTo",
                "name": "connectedto",
                "target": "dtmi:industry:oilgas:midstream:PipelineSegment;1"
            }
            
        ]
    },
    {
        "@context": "dtmi:dtdl:context;2",
        "@id": "dtmi:industry:oilgas:midstream:PipelineSegment;1",
        "@type": "Interface",
        "displayName": "Pipeline Segment",
        "description": "Pipeline segment with standard properties based on ISO 15926",
        "contents": [
            {"@type": "Property", "name": "pressure", "schema": "double"},
            {"@type": "Property", "name": "flowRate", "schema": "double"},
            {"@type": "Property", "name": "temperature", "schema": "double"}
        ]
    },
    // Power Generation
    {
        "@context": "dtmi:dtdl:context;2",
        "@id": "dtmi:industry:power:GasTurbine;1",
        "@type": "Interface",
        "displayName": "Gas Turbine",
        "contents": [
            {"@type": "Property", "name": "temperature", "schema": "double"},
            {"@type": "Property", "name": "pressure", "schema": "double"},
            {"@type": "Property", "name": "vibration", "schema": "double"},
            {
                "@type": "Relationship",
                "displayName": "SuppliesPowerTo",
                "name": "suppliespowerto",
                "target": "dtmi:industry:power:Transformer;1"
            }
        ]
    },
    {
        "@context": "dtmi:dtdl:context;2",
        "@id": "dtmi:industry:power:Transformer;1",
        "@type": "Interface",
        "displayName": "Transformer",
        "contents": [
            {"@type": "Property", "name": "voltage", "schema": "double"},
            {"@type": "Property", "name": "current", "schema": "double"}
        ]
    },
];

// Upload models
async function uploadModels() {
    for (const model of models) {
        try {
            const result = await client.createModels([model]);
            console.log(`Uploaded model: ${model["@id"]}`);
        } catch (err) {
            console.error(`Error uploading model ${model["@id"]}:`, err.message);
        }
    }
}

uploadModels();
