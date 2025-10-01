import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, CircularProgress, Alert, Grid, Table, TableBody, TableRow, TableCell, Chip } from '@mui/material';
import { getTwinTelemetry } from '../api/telemetry';

const AverageAnalytics = () => {
  const [averages, setAverages] = useState(null);
  const [error, setError] = useState(null);

  // Define all twin types we want to analyze
  const twinTypes = [
    'drillingRig',
    'wellhead',
    'compressorStation',
    'pipelineSegment',
    'refineryUnit',
    'retailStation',
    'gasTurbine',
    'transformer',
  ];

  // Sector mapping to render headings and group content
  const sectors = [
    { title: 'Upstream', twins: ['drillingRig', 'wellhead'] },
    { title: 'Midstream', twins: ['compressorStation', 'pipelineSegment'] },
    { title: 'Downstream', twins: ['refineryUnit', 'retailStation'] },
    { title: 'Power Generation', twins: ['gasTurbine', 'transformer'] },
  ];

  const prettyLabel = (key) => key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase());

  // Units for common properties across twins (extend as needed)
  const units = {
    pressure: 'bar',
    temperature: '°C',
    flowRate: 'L/min',
    torque: 'Nm',
    vibration: 'Hz',
    energyConsumption: 'kWh',
    fuelInventory: 'L',
    sales: 'L',
    throughput: 'm3/h',
    voltage: 'kV',
    current: 'A',
  };

  useEffect(() => {
    const fetchAndCompute = async () => {
      try {
        const results = await Promise.all(
          twinTypes.map(async (type) => {
            const data = await getTwinTelemetry(type, 200);
            return { type, data };
          })
        );

        const computed = {};
        results.forEach(({ type, data }) => {
          if (!Array.isArray(data) || data.length === 0) {
            computed[type] = 'No telemetry available';
            return;
          }

          const sums = {};
          const counts = {};

          data.forEach((row) => {
            Object.entries(row).forEach(([key, value]) => {
              // Skip non-numeric or meta fields
              if (
                key === '_id' ||
                key === 'id' ||
                key === 'twinType' ||
                key === 'twinId' ||
                key.toLowerCase().includes('time') ||
                key.toLowerCase().includes('date')
              ) {
                return;
              }
              if (typeof value === 'number' && Number.isFinite(value)) {
                sums[key] = (sums[key] || 0) + value;
                counts[key] = (counts[key] || 0) + 1;
              }
            });
          });

          const avgs = Object.fromEntries(
            Object.keys(sums).map((k) => [k, +(sums[k] / (counts[k] || 1)).toFixed(2)])
          );

          computed[type] = Object.keys(avgs).length > 0 ? avgs : 'No numeric fields to average';
        });

        setAverages(computed);
      } catch (e) {
        console.error(e);
        setError('Failed to compute averages from telemetry data.');
      }
    };

    fetchAndCompute();
  }, []);

  if (error) {
    return (
      <Box sx={{ padding: '32px 24px 0 24px' }}>
        <Typography variant="h4" gutterBottom color="primary">Average Analytics</Typography>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!averages) return (
    <Box sx={{ padding: '32px 24px 0 24px', display: 'flex', justifyContent: 'center' }}>
      <CircularProgress />
    </Box>
  );

  return (
    <Box sx={{ padding: '32px 24px 0 24px' }}>
      <Typography variant="h4" gutterBottom color="primary">Average Analytics</Typography>

      {sectors.map((sector) => (
        <Box key={sector.title} sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Typography variant="h5" sx={{ mr: 1 }}>{sector.title}</Typography>
            <Chip size="small" label={`${sector.twins.length} twins`} color="default" />
          </Box>

          <Grid container spacing={2}>
            {sector.twins.map((twinType) => {
              const fields = averages[twinType];
              return (
                <Grid item xs={12} md={12} key={twinType}>
                  <Paper sx={{ p: 2, height: 280, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                      {prettyLabel(twinType)}
                    </Typography>
                    {typeof fields === 'string' ? (
                      <Typography color="text.secondary">{fields}</Typography>
                    ) : (
                      <Box sx={{ overflow: 'auto', flex: 1 }}>
                        <Table size="small">
                          <TableBody>
                            {Object.entries(fields).map(([key, value]) => {
                              const unit = units[key] || '';
                              return (
                                <TableRow key={key}>
                                  <TableCell sx={{ width: '60%', borderBottom: '1px solid #e2e8f0' }}>
                                    {prettyLabel(key)}
                                  </TableCell>
                                  <TableCell align="right" sx={{ borderBottom: '1px solid #e2e8f0', fontWeight: 500 }}>
                                    {unit ? `${value} ${unit}` : value}
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </Box>
                    )}
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      ))}
    </Box>
  );
};

export default AverageAnalytics;
