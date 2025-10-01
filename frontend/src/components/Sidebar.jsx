import React from 'react';
import {
  Box, Drawer, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, Divider
} from '@mui/material';
import { Link } from 'react-router-dom';

import DashboardIcon from '@mui/icons-material/Dashboard';
import WaterIcon from '@mui/icons-material/Water';
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import FactoryIcon from '@mui/icons-material/Factory';
import BoltIcon from '@mui/icons-material/Bolt';
import WarningIcon from '@mui/icons-material/Warning';
import BuildIcon from '@mui/icons-material/Build';
import InsertChartIcon from '@mui/icons-material/InsertChart';

export const drawerWidth = 240;

const navItems = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/', color: '#38bdf8' },
  { label: 'Upstream', icon: <WaterIcon />, path: '/upstream', color: '#0ea5e9' },
  { label: 'Midstream', icon: <SyncAltIcon />, path: '/midstream', color: '#10b981' },
  { label: 'Downstream', icon: <FactoryIcon />, path: '/downstream', color: '#f59e0b' },
  { label: 'Power Generation', icon: <BoltIcon />, path: '/power', color: '#f43f5e' },
  { label: 'Alerts', icon: <WarningIcon />, path: '/alerts', color: '#facc15' },
  { label: 'Average Analytics', icon: <InsertChartIcon />, path: '/analytics/average', color: '#22c55e' },
  { label: 'Maintenance', icon: <BuildIcon />, path: '/maintenance', color: '#a78bfa' }
];

const Sidebar = () => {
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: '#1e293b',
          color: '#ffffff',
          borderRight: '1px solid #334155'
        }
      }}
    >
      <Box sx={{ padding: 4 }} />
      <Divider sx={{ borderColor: '#334155ff' }} />
      <List>
        {navItems.map(({ label, icon, path, color }) => (
          <ListItem key={label} disablePadding>
            <ListItemButton
              component={Link}
              to={path}
              sx={{
                paddingY: 1.2,
                paddingX: 2,
                '&:hover': { backgroundColor: '#334155' }
              }}
            >
              <ListItemIcon sx={{ color }}>{icon}</ListItemIcon>
              <ListItemText
                primary={label}
                primaryTypographyProps={{ style: { color: '#ffffff' } }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
};

export default Sidebar;
