import React from 'react';
import { Alert, AlertTitle, Typography } from '@mui/material';

const SingleAlertList = ({ alerts }) => {
  if (!alerts || alerts.length === 0) {
    return <Typography>No single alerts found.</Typography>;
  }

  return alerts.map((alert, idx) => (
    <Alert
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
    </Alert>
  ));
};

export default SingleAlertList;
