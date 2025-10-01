// // // src/api/telemetry.js
// // import axios from "axios";

// // const BASE_URL = "http://localhost:5000/api";

// // export const getAllTelemetry = async () => {
// //   const res = await axios.get(`${BASE_URL}/telemetry`);
// //   return res.data;
// // };

// // export const getTwinTelemetry = async (twinType, limit = 10) => {
// //   const res = await axios.get(`${BASE_URL}/telemetry/${twinType}?limit=${limit}`);
// //   return res.data;
// // };

// // export const getLatestTelemetry = async (twinType) => {
// //   const res = await axios.get(`${BASE_URL}/telemetry/${twinType}/latest`);
// //   return res.data;
// // };
// import axios from "axios";

// const BASE_URL = "http://localhost:5000/api";

// export const getLatestTelemetry = async (twinType) => {
//   const res = await axios.get(`${BASE_URL}/telemetry/${twinType}/latest`);
//   return res.data;
// };

// export const getAllLatestTelemetry = async () => {
//   // List of all twin types
//   const twinTypes = [
//     "drillingRig",
//     "wellhead",
//     "compressorStation",
//     "pipelineSegment",
//     "refineryUnit",
//     "retailStation",
//     "gasTurbine",
//     "transformer",
//   ];

//   const promises = twinTypes.map((type) => getLatestTelemetry(type));
//   const results = await Promise.all(promises);

//   // Return object { twinType: latestData }
//   const latestTelemetry = {};
//   twinTypes.forEach((type, idx) => {
//     latestTelemetry[type] = results[idx];
//   });
//   return latestTelemetry;
// };
import axios from "axios";

const BASE_URL = "http://localhost:5000/api"; // make sure this matches your backend

// Get all latest telemetry for dashboard (last 10 records per twin type)
export const getAllLatestTelemetry = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/telemetry`);
    return response.data; // returns { drillingRig: [...], wellhead: [...], ... }
  } catch (err) {
    console.error("Error fetching latest telemetry:", err);
    return {};
  }
};

// Get latest N telemetry for a specific twin type
export const getTwinTelemetry = async (twinType, limit = 50) => {
  try {
    const response = await axios.get(`${BASE_URL}/telemetry/${twinType}`, {
      params: { limit }
    });
    return response.data; // returns array of telemetry objects
  } catch (err) {
    console.error(`Error fetching telemetry for ${twinType}:`, err);
    return [];
  }
};

// Get only the latest telemetry record for a twin type
export const getTwinLatest = async (twinType) => {
  try {
    const response = await axios.get(`${BASE_URL}/telemetry/${twinType}/latest`);
    return response.data; // returns single telemetry object
  } catch (err) {
    console.error(`Error fetching latest telemetry for ${twinType}:`, err);
    return null;
  }
};




