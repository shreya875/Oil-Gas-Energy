import React, { useEffect, useState } from 'react';
import {
  Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip
} from '@mui/material';
import { getTwinTelemetry } from '../api/telemetry';

const alertThresholds = {
  pressure: 100,
  temperature: 120,
  vibration: 50,
  voltage: 250,
  current: 100,
  throughput: 5000,
  fuelInventory: 100,
  sales: 10000
};

const TwinTelemetryPanel = ({ twinType, properties, units, startDate, endDate }) => {
  const [data, setData] = useState([]);
  const [persistentAlerts, setPersistentAlerts] = useState([]);

  useEffect(() => {
    async function fetchData() {
      const res = await getTwinTelemetry(twinType, 500);
      setData(res);
    }
    fetchData();
  }, [twinType]);

  const filteredData = data.filter(d => {
    const ts = new Date(d.timestamp);
    return (!startDate || ts >= startDate) && (!endDate || ts <= endDate);
  });

  const alertLog = {};

  filteredData.forEach((d) => {
    properties.forEach((prop) => {
      const value = d[prop];
      const threshold = alertThresholds[prop];
      if (threshold !== undefined && value > threshold) {
        const key = `${twinType}-${prop}`;
        if (!alertLog[key]) alertLog[key] = [];
        alertLog[key].push(new Date(d.timestamp));
      }
    });
  });

  useEffect(() => {
    const persistent = Object.entries(alertLog).filter(([_, timestamps]) => {
      if (timestamps.length < 5) return false;
      const recent = timestamps.slice(-5);
      const duration = (recent[4] - recent[0]) / 1000;
      return duration <= 300;
    }).map(([key]) => key);
    setPersistentAlerts(persistent);
  }, [data]);

  const renderCell = (prop, value) => {
    if (prop === "status") {
      return (
        <Chip
          label={value ? "Active" : "Inactive"}
          color={value ? "success" : "error"}
          size="small"
          variant="outlined"
        />
      );
    }
    return value ?? "-";
  };

  const isRowAlert = (row) => {
    return properties.some((prop) => {
      const threshold = alertThresholds[prop];
      return threshold !== undefined && row[prop] > threshold;
    });
  };

  return (
    <TableContainer component={Paper} sx={{ maxHeight: 600, overflow: 'auto', marginBottom: 4 }}>
      <Typography variant="h6" sx={{ padding: 2, backgroundColor: '#f5f5f5', color: '#1976d2' }}>
        {twinType} Telemetry
      </Typography>
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell>Timestamp</TableCell>
            {properties.map((prop) => (
              <TableCell key={prop}>
                {prop === "status"
                  ? "Status"
                  : `${prop.charAt(0).toUpperCase() + prop.slice(1)} (${units[prop]})`}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredData.map((d, idx) => (
            <TableRow
              key={idx}
              sx={{ backgroundColor: 'inherit' }}

            >
              <TableCell>{new Date(d.timestamp).toLocaleString()}</TableCell>
              {properties.map((prop) => (
                <TableCell key={prop}>{renderCell(prop, d[prop])}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default TwinTelemetryPanel;
