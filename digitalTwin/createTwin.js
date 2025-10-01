const { DefaultAzureCredential } = require("@azure/identity");
const { DigitalTwinsClient } = require("@azure/digital-twins-core");

const adtUrl = "https://oilgasADT.api.wcus.digitaltwins.azure.net";
const credential = new DefaultAzureCredential();
const client = new DigitalTwinsClient(adtUrl, credential);

async function createTwins() {
  try {
    // ------------ Downstream Twins -----------------
    const refineryTwin = {
      $metadata: { $model: "dtmi:industry:oilgas:downstream:RefineryUnit;1" },
      temperature: 350.0,
      pressure: 25.0,
      throughput: 1200.0
    };

    const retailStationTwin = {
      $metadata: { $model: "dtmi:industry:oilgas:downstream:RetailStation;1" },
      fuelInventory: 50000.0,
      sales: 1200.0
    };

    await client.upsertDigitalTwin("refinery1", JSON.stringify(refineryTwin));
    console.log("Created twin: refinery1");

    await client.upsertDigitalTwin("station1", JSON.stringify(retailStationTwin));
    console.log("Created twin: station1");

    // Create relationship Refinery -> RetailStation
    await client.upsertRelationship("refinery1", "refinery1_supplies_station1", {
      $relationshipId: "refinery1_supplies_station1",
      $sourceId: "refinery1",
      $relationshipName: "supplies",
      $targetId: "station1"
    });
    console.log("Created relationship: refinery1 -> station1");

    // ------------ Upstream Twins -----------------
    const rigTwin = {
      $metadata: { $model: "dtmi:industry:oilgas:upstream:DrillingRig;1" },
      torque: 1500.0,
      pressure: 300.0,
      vibration: 20.0
    };

    const wellheadTwin = {
      $metadata: { $model: "dtmi:industry:oilgas:upstream:Wellhead;1" },
      pressure: 250.0,
      temperature: 180.0,
      flowRate: 1000.0
    };

    await client.upsertDigitalTwin("rig1", JSON.stringify(rigTwin));
    console.log("Created twin: rig1");

    await client.upsertDigitalTwin("wellhead1", JSON.stringify(wellheadTwin));
    console.log("Created twin: wellhead1");

    await client.upsertRelationship("rig1", "rig1_drills_wellhead1", {
      $relationshipId: "rig1_drills_wellhead1",
      $sourceId: "rig1",
      $relationshipName: "drills",
      $targetId: "wellhead1"
    });
    console.log("Created relationship: rig1 -> wellhead1");

    // ------------ Midstream Twins -----------------
    const compressorTwin = {
      $metadata: { $model: "dtmi:industry:oilgas:midstream:CompressorStation;1" },
      status: true,
      energyConsumption: 5000.0
    };

    const pipelineTwin = {
      $metadata: { $model: "dtmi:industry:oilgas:midstream:PipelineSegment;1" },
      pressure: 80.0,
      flowRate: 2000.0,
      temperature: 40.0
    };

    await client.upsertDigitalTwin("compressor1", JSON.stringify(compressorTwin));
    console.log("Created twin: compressor1");

    await client.upsertDigitalTwin("pipeline1", JSON.stringify(pipelineTwin));
    console.log("Created twin: pipeline1");

    await client.upsertRelationship("compressor1", "compressor1_connected_pipeline1", {
      $relationshipId: "compressor1_connected_pipeline1",
      $sourceId: "compressor1",
      $relationshipName: "connectedto",
      $targetId: "pipeline1"
    });
    console.log("Created relationship: compressor1 -> pipeline1");

    // ------------ Power Generation Twins -----------------
    const turbineTwin = {
      $metadata: { $model: "dtmi:industry:power:GasTurbine;1" },
      temperature: 600.0,
      pressure: 50.0,
      vibration: 10.0
    };

    const transformerTwin = {
      $metadata: { $model: "dtmi:industry:power:Transformer;1" },
      voltage: 11000.0,
      current: 500.0
    };

    await client.upsertDigitalTwin("turbine1", JSON.stringify(turbineTwin));
    console.log("Created twin: turbine1");

    await client.upsertDigitalTwin("transformer1", JSON.stringify(transformerTwin));
    console.log("Created twin: transformer1");

    await client.upsertRelationship("turbine1", "turbine1_supplies_transformer1", {
      $relationshipId: "turbine1_supplies_transformer1",
      $sourceId: "turbine1",
      $relationshipName: "suppliespowerto",
      $targetId: "transformer1"
    });
    console.log("Created relationship: turbine1 -> transformer1");

  } catch (err) {
    console.error("Error creating twins/relationships:", err);
  }
}

createTwins();
