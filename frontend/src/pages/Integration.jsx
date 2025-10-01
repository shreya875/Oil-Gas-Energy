// Integration.jsx
import React from 'react';
import { Box, Paper, Typography, Grid, List, ListItem, ListItemIcon, ListItemText, Button, Divider } from '@mui/material';
import LanIcon from '@mui/icons-material/Lan';
import CloudSyncIcon from '@mui/icons-material/CloudSync';
import SecurityIcon from '@mui/icons-material/Security';
import CableIcon from '@mui/icons-material/Cable';

const Integration = () => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        p: { xs: 3, md: 6 },
        background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)',
      }}
    >
      <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" fontWeight={800} gutterBottom>
          OT–IT Integration
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Connect sensors, SCADA, historians and edge gateways with enterprise systems and cloud analytics.
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, height: '100%' }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LanIcon color="primary" /> Data Sources
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon><CableIcon /></ListItemIcon>
                  <ListItemText primary="Industrial protocols (Modbus, OPC-UA)" />
                </ListItem>
                <ListItem>
                  <ListItemIcon><CableIcon /></ListItemIcon>
                  <ListItemText primary="SCADA/DCS and PLCs" />
                </ListItem>
                <ListItem>
                  <ListItemIcon><CableIcon /></ListItemIcon>
                  <ListItemText primary="Historians (OSIsoft/AVEVA PI, InfluxDB)" />
                </ListItem>
                <ListItem>
                  <ListItemIcon><CableIcon /></ListItemIcon>
                  <ListItemText primary="Edge gateways and MQTT brokers" />
                </ListItem>
              </List>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, height: '100%' }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CloudSyncIcon color="primary" /> Targets
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon><CableIcon /></ListItemIcon>
                  <ListItemText primary="MongoDB time-series stores" />
                </ListItem>
                <ListItem>
                  <ListItemIcon><CableIcon /></ListItemIcon>
                  <ListItemText primary="Data lakes / warehouses (S3, ADLS, BigQuery)" />
                </ListItem>
                <ListItem>
                  <ListItemIcon><CableIcon /></ListItemIcon>
                  <ListItemText primary="Analytics apps (Streamlit, dashboards)" />
                </ListItem>
                <ListItem>
                  <ListItemIcon><CableIcon /></ListItemIcon>
                  <ListItemText primary="Downstream IT systems (CMMS/ERP)" />
                </ListItem>
              </List>
            </Paper>
          </Grid>
        </Grid>
        <Divider sx={{ my: 3 }} />
        <Grid container spacing={2}>
          <Grid item>
            <Button variant="contained" color="primary" href="/landing">Back to Landing</Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" color="primary" href="/signup">Get Started (Monitoring)</Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" color="secondary" onClick={() => window.open('http://localhost:8501', '_blank', 'noopener,noreferrer')}>Open Predictive Maintenance</Button>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default Integration;
