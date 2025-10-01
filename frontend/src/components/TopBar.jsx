import React from 'react';
import { AppBar, Toolbar, Typography } from '@mui/material';

const TopBar = () => {
  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: 1201, // stays above sidebar
        backgroundColor: '#1e293b', // same as sidebar
        height: '64px',
        boxShadow: 'none',
        borderBottom: '1px solid #334155'
      }}
    >
      <Toolbar sx={{ minHeight: '64px', paddingX: 3 }}>
        <Typography variant="h6" fontWeight="bold" sx={{ flexGrow: 1, color: '#38bdf8' }}>
          EnergyOps Control Center
        </Typography>
        <Typography variant="body2" sx={{ color: '#94a3b8' }}>
          Real-Time Monitoring Across All Sectors
        </Typography>
      </Toolbar>
    </AppBar>
  );
};

export default TopBar;
