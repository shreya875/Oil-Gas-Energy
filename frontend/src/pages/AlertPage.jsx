import React, { useEffect, useState } from 'react';
import {
  Box, Tabs, Tab, FormControl, InputLabel, Select,
  MenuItem, CircularProgress, Alert as MuiAlert, AlertTitle, Typography
} from '@mui/material';
import { getAllAlerts, getAlertsByTwin } from '../api/alerts';

const twinOptions = [
  "rig1", "turbine1", "compressor1", "station1",
  "refinery1", "wellhead1", "transformer1"
];

const AlertPage = () => {
  const [alerts, setAlerts] = useState([]);
  const [selectedTwin, setSelectedTwin] = useState('');
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true);
      try {
        const data = selectedTwin
          ? await getAlertsByTwin(selectedTwin)
          : await getAllAlerts();
        setAlerts(data || []);
      } catch (err) {
        console.error("Failed to fetch alerts:", err);
        setAlerts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, [selectedTwin]);

  const renderSingleAlerts = () => {
    if (!alerts || alerts.length === 0) {
      return <Typography>No single alerts found.</Typography>;
    }

    return alerts.map((alert, idx) => (
      <MuiAlert
        key={idx}
        severity={alert.severity === "high" ? "error" : "warning"}
        sx={{ marginBottom: 2 }}
      >
        <AlertTitle>
          {alert.twinId} — {alert.property.charAt(0).toUpperCase() + alert.property.slice(1)}
        </AlertTitle>
        <strong>{alert.message}</strong><br />
        Value: <strong>{alert.value}</strong> | Threshold: {alert.threshold}<br />
        Time: {new Date(alert.timestamp).toLocaleString()}
      </MuiAlert>
    ));
  };

  const renderPersistentAlerts = () => {
    const grouped = {};
    alerts.forEach((a) => {
      const key = `${a.twinId}-${a.property}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(a);
    });

    const persistent = Object.entries(grouped).filter(([_, group]) => {
      if (group.length < 5) return false;
      const sorted = group.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      const duration = (new Date(sorted[4].timestamp) - new Date(sorted[0].timestamp)) / 1000;
      return duration <= 300;
    });

    if (persistent.length === 0) {
      return <Typography>No persistent alerts detected in last 5 minutes.</Typography>;
    }

    return persistent.map(([key, group], idx) => {
      const latest = group[group.length - 1];
      return (
        <MuiAlert
          key={idx}
          severity="error"
          sx={{ marginBottom: 2 }}
        >
          <AlertTitle>
            {latest.twinId} — {latest.property.charAt(0).toUpperCase() + latest.property.slice(1)}
          </AlertTitle>
          <strong>Persistent alert for 5+ minutes</strong><br />
          Value: <strong>{latest.value}</strong> | Threshold: {latest.threshold}<br />
          Time: {new Date(latest.timestamp).toLocaleString()}
        </MuiAlert>
      );
    });
  };

  return (
    <Box sx={{ padding: 3 }}>
      <FormControl fullWidth sx={{ marginBottom: 2 }}>
        <InputLabel>Select Twin</InputLabel>
        <Select
          value={selectedTwin}
          label="Select Twin"
          onChange={(e) => setSelectedTwin(e.target.value)}
        >
          <MenuItem value="">All Twins</MenuItem>
          {twinOptions.map((id) => (
            <MenuItem key={id} value={id}>{id}</MenuItem>
          ))}
        </Select>
      </FormControl>

      <Tabs value={tab} onChange={(_, newTab) => setTab(newTab)} sx={{ marginBottom: 2 }}>
        <Tab label="Single Alerts" />
        <Tab label="Persistent Alerts" />
      </Tabs>

      {loading ? (
        <CircularProgress />
      ) : tab === 0 ? renderSingleAlerts() : renderPersistentAlerts()}
    </Box>
  );
};

export default AlertPage;
