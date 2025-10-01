import axios from "axios";

const BASE_URL = "http://localhost:5000/api";

// Get all alerts
export const getAllAlerts = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/alerts`);
    return response.data; // returns array of alert objects
  } catch (err) {
    console.error("Error fetching alerts:", err);
    return [];
  }
};

// Get alerts for a specific twinId
export const getAlertsByTwin = async (twinId) => {
  try {
    const response = await axios.get(`${BASE_URL}/alerts/${twinId}`);
    return response.data;
  } catch (err) {
    console.error(`Error fetching alerts for ${twinId}:`, err);
    return [];
  }
};
