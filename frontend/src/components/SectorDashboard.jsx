import React, { useEffect, useState } from 'react';
import { Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Box } from '@mui/material';
import { Line } from 'react-chartjs-2';
import { getAllLatestTelemetry, getTwinTelemetry } from '../api/telemetry';

const sectorMap = {
  upstream: ["drillingRig", "wellhead"],
  midstream: ["compressorStation", "pipelineSegment"],
  downstream: ["refineryUnit", "retailStation"],
  power: ["gasTurbine", "transformer"]
};

const SectorDashboard = () => {
  const [latestData, setLatestData] = useState({});
  const [graphData, setGraphData] = useState({});

  useEffect(() => {
    async function fetchData() {
      const latest = await getAllLatestTelemetry();
      setLatestData(latest);

      const graphPayload = {};
      for (const sector in sectorMap) {
        for (const twinType of sectorMap[sector]) {
          const history = await getTwinTelemetry(twinType, 10);
          graphPayload[twinType] = history;
        }
      }
      setGraphData(graphPayload);
    }

    fetchData();
  }, []);

  const renderTable = (sector, twinTypes) => (
    <TableContainer component={Paper} sx={{ marginBottom: 4 }}>
      <Typography variant="h6" sx={{ padding: 2 }}>{sector.toUpperCase()}</Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Twin Type</TableCell>
            <TableCell>Timestamp</TableCell>
            <TableCell>Torque</TableCell>
            <TableCell>Pressure</TableCell>
            <TableCell>Temperature</TableCell>
            <TableCell>Flow Rate</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {twinTypes.map(type => {
            const latest = latestData[type]?.[0];
            return latest ? (
              <TableRow key={type}>
                <TableCell>{type}</TableCell>
                <TableCell>{new Date(latest.timestamp).toLocaleString()}</TableCell>
                <TableCell>{latest.torque ?? "-"}</TableCell>
                <TableCell>{latest.pressure ?? "-"}</TableCell>
                <TableCell>{latest.temperature ?? "-"}</TableCell>
                <TableCell>{latest.flowRate ?? "-"}</TableCell>
              </TableRow>
            ) : null;
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );

  const renderGraph = (sector, twinTypes) => {
    const datasets = twinTypes.map(type => {
      const data = graphData[type] || [];
      return {
        label: type,
        data: data.map(d => d.temperature ?? 0),
        borderColor: '#' + Math.floor(Math.random()*16777215).toString(16),
        tension: 0.3
      };
    });

    const labels = graphData[twinTypes[0]]?.map(d => new Date(d.timestamp).toLocaleTimeString()) || [];

    return (
      <Box sx={{ marginBottom: 6 }}>
        <Typography variant="subtitle1" sx={{ marginBottom: 1 }}>{sector.toUpperCase()} Temperature Trends</Typography>
        <Line data={{ labels, datasets }} options={{ responsive: true, scales: { y: { beginAtZero: true } } }} />
      </Box>
    );
  };

  return (
    <>
      {Object.entries(sectorMap).map(([sector, twins]) => (
        <Box key={sector}>
          {renderTable(sector, twins)}
          {renderGraph(sector, twins)}
        </Box>
      ))}
    </>
  );
};

export default SectorDashboard;
