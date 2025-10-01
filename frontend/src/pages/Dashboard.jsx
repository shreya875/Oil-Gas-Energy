import React from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button
} from '@mui/material';
import { Link } from 'react-router-dom';
import SpeedIcon from '@mui/icons-material/Speed';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import BoltIcon from '@mui/icons-material/Bolt';
import TimelineIcon from '@mui/icons-material/Timeline';
import BuildIcon from '@mui/icons-material/Build';
import InsertChartIcon from '@mui/icons-material/InsertChart';

const summaryCards = [
  {
    title: 'Active Alerts',
    value: 12,
    icon: <WarningAmberIcon fontSize="large" />,
    color: '#f87171',
    link: '/alerts'
  },
  {
    title: 'Power Output',
    value: '128 kWh',
    icon: <BoltIcon fontSize="large" />,
    color: '#34d399',
    link: '/power'
  },
  {
    title: 'Maintenance',
    value: '2 tasks',
    icon: <BuildIcon fontSize="large" />,
    color: '#38bdf8',
    link: '/maintenance'
  },
  {
    title: 'Average Analytics',
    value: '8 twins',
    icon: <InsertChartIcon fontSize="large" />,
    color: '#22c55e',
    link: '/analytics/average'
  },
  {
    title: 'Telemetry Streams',
    value: '8 sectors',
    icon: <TimelineIcon fontSize="large" />,
    color: '#facc15',
    link: '/upstream'
  }
];

const Dashboard = () => {
  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h3" fontWeight="bold" sx={{ marginBottom: 3 }} color='#104794ff'>
        Welcome to EnergyOps Dashboard
      </Typography>

      <Grid container spacing={5}>
        {summaryCards.map(({ title, value, icon, color, link }) => (
          <Grid item xs={12} sm={6} md={3} key={title}>
            <Card
              sx={{
                backgroundColor: color,
                color: '#fff',
                boxShadow: 4,
                height: 180,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: 1 }}>
                  {icon}
                  <Typography variant="h6" sx={{ marginLeft: 1 }}>
                    {title}
                  </Typography>
                </Box>
                <Typography variant="h4" fontWeight="bold">
                  {value}
                </Typography>
              </CardContent>
              <Box sx={{ paddingX: 2, paddingBottom: 2 }}>
                <Button
                  component={Link}
                  to={link}
                  variant="outlined"
                  size="small"
                  sx={{
                    borderColor: '#fff',
                    color: '#fff',
                    '&:hover': {
                      backgroundColor: '#fff',
                      color: color
                    }
                  }}
                >
                  View Details
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Dashboard;
