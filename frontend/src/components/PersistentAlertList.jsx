import React from 'react';
import { Alert, AlertTitle, Typography } from '@mui/material';

const PersistentAlertList = ({ alerts }) => {
  if (!alerts || alerts.length === 0) {
    return <Typography>No persistent alerts found.</Typography>;
  }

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
      <Alert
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
      </Alert>
    );
  });
};

export default PersistentAlertList;
