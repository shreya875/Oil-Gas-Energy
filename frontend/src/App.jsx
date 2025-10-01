import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Box } from '@mui/material';

import Sidebar, { drawerWidth } from './components/Sidebar';
import TopBar from './components/TopBar';

import Dashboard from './pages/Dashboard';
import Upstream from './pages/Upstream';
import Midstream from './pages/Midstream';
import Downstream from './pages/Downstream';
import PowerGeneration from './pages/PowerGeneration';
import AlertPage from './pages/AlertPage';
import Maintenance from './pages/Maintenance';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AverageAnalytics from './pages/AverageAnalytics';
import Landing from './pages/Landing';
import Integration from './pages/Integration';

function App() {
  const location = useLocation();
  const hideChrome = ['/login','/signup','/landing'].includes(location.pathname);
  return (
    <Box sx={{ display: 'flex' }}>
      {!hideChrome && <TopBar />}
      {!hideChrome && <Sidebar />}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          marginLeft: 0,
          marginTop: hideChrome ? 0 : '64px',
          backgroundColor: '#f8fafc',
          minHeight: '100vh'
        }}
      >
        <Routes>
          <Route path="/landing" element={<Landing />} />
          <Route path="/integration" element={<Integration />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<Dashboard/>} />
          <Route path="/upstream" element={<Upstream />} />
          <Route path="/midstream" element={<Midstream />} />
          <Route path="/downstream" element={<Downstream />} />
          <Route path="/power" element={<PowerGeneration />} />
          <Route path="/alerts" element={<AlertPage />} />
          <Route path="/analytics/average" element={<AverageAnalytics />} />
          <Route path="/maintenance" element={<Maintenance />} />
        </Routes>
      </Box>
    </Box>
  );
}

export default App;
