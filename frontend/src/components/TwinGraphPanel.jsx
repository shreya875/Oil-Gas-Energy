import React, { useEffect, useState } from 'react';
import { Typography, Box } from '@mui/material';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { getTwinTelemetry } from '../api/telemetry';

ChartJS.register(
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend
);

const TwinGraphPanel = ({ twinType, property }) => {
  const [data, setData] = useState([]);

  useEffect(() => {
    async function fetchData() {
      const res = await getTwinTelemetry(twinType, 100);
      setData(res);
    }
    fetchData();
  }, [twinType, property]);

  const chartData = {
    labels: data.map(d => new Date(d.timestamp).toLocaleTimeString()),
    datasets: [
      {
        label: `${property.charAt(0).toUpperCase() + property.slice(1)} over time`,
        data: data.map(d => d[property] ?? 0),
        borderColor: '#1976d2',
        backgroundColor: 'rgba(25, 118, 210, 0.2)',
        tension: 0.3,
        pointRadius: 2
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        type: 'category',
        title: {
          display: true,
          text: 'Time'
        }
      },
      y: {
        type: 'linear',
        beginAtZero: true,
        title: {
          display: true,
          text: property.charAt(0).toUpperCase() + property.slice(1)
        }
      }
    },
    plugins: {
      legend: { display: true },
      tooltip: { mode: 'index', intersect: false }
    }
  };

  return (
    <Box sx={{ marginBottom: 4, height: 400 }}>
      <Typography variant="h6" sx={{ marginBottom: 2, color: '#1976d2' }}>
        {twinType} - {property.charAt(0).toUpperCase() + property.slice(1)} Graph
      </Typography>
      <Line data={chartData} options={chartOptions} />
    </Box>
  );
};

export default TwinGraphPanel;
