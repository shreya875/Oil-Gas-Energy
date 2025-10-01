import React from 'react';
import { Box, Card, CardContent, Typography, Grid } from '@mui/material';

const StatCard = ({ title, color }) => (
  <Card elevation={2} sx={{ borderTop: `4px solid ${color}` }}>
    <CardContent>
      <Typography variant="h6" sx={{ color }}>{title}</Typography>
      <Typography variant="body2" color="text.secondary">
        Key metrics and insights at a glance
      </Typography>
    </CardContent>
  </Card>
);

export default function TopBoard() {
  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <StatCard title="Oil" color="#ff9800" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Gas" color="#4caf50" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Energy" color="#2196f3" />
        </Grid>
      </Grid>
    </Box>
  );
}
