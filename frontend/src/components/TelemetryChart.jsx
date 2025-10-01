import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

const TelemetryChart = ({ twinType }) => {
  const [property, setProperty] = useState("torque");
  const [dataPoints, setDataPoints] = useState([]);
  const chartRef = useRef();

  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/telemetry/${twinType}/latest`);
        const latest = res.data;
        if (latest && latest[property]) {
          setDataPoints(prev => [
            ...prev.slice(-19), // keep last 20 points
            {
              time: new Date(latest.timestamp).toLocaleTimeString(),
              value: latest[property]
            }
          ]);
        }
      } catch (err) {
        console.error("Error fetching telemetry:", err.message);
      }
    };

    const interval = setInterval(fetchLatest, 5000); // every 5 seconds
    return () => clearInterval(interval);
  }, [twinType, property]);

  const chartData = {
    labels: dataPoints.map(d => d.time),
    datasets: [{
      label: `${property} over time`,
      data: dataPoints.map(d => d.value),
      borderColor: 'blue',
      backgroundColor: 'rgba(0,0,255,0.1)',
      tension: 0.3
    }]
  };

  return (
    <div>
      <select onChange={(e) => setProperty(e.target.value)}>
        {["torque", "pressure", "vibration", "temperature", "flowRate", "sales", "fuelInventory", "voltage", "current", "energyConsumption"]
          .map(p => <option key={p} value={p}>{p}</option>)}
      </select>
      <Line ref={chartRef} data={chartData} options={{
        animation: { duration: 500 },
        scales: {
          y: { beginAtZero: true }
        }
      }} />
    </div>
  );
};

export default TelemetryChart;
