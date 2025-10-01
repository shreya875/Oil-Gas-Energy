import React from 'react';
import { Box, Typography, Button, Grid, Paper, TextField, Divider, Alert } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import SensorsIcon from '@mui/icons-material/Sensors';
import LanIcon from '@mui/icons-material/Lan';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';

const Landing = () => {
  const navigate = useNavigate();

  const cards = [
    {
      title: 'Monitoring',
      desc: 'End-to-end visibility of assets across upstream, midstream, downstream and power.',
      icon: <SensorsIcon fontSize="large" />,
      onClick: () => navigate('/signup'), // route to signup page
      cta: 'Get Started',
    },
    {
      title: 'OT–IT Integration',
      desc: 'Bridge operational technology data with enterprise IT systems securely.',
      icon: <LanIcon fontSize="large" />,
      onClick: () => navigate('/integration'),
      cta: 'Explore',
    },
    {
      title: 'Predictive Maintenance',
      desc: 'Streamlit-driven ML predictions to prevent failures before they happen.',
      icon: <BuildCircleIcon fontSize="large" />,
      onClick: () => window.open('http://localhost:8501', '_blank', 'noopener,noreferrer'),
      cta: 'Open App',
    },
  ];

  const [fbName, setFbName] = React.useState('');
  const [fbEmail, setFbEmail] = React.useState('');
  const [fbMsg, setFbMsg] = React.useState('');
  const [fbOk, setFbOk] = React.useState('');
  const [fbErr, setFbErr] = React.useState('');

  const submitFeedback = async () => {
    try {
      setFbOk(''); setFbErr('');
      await axios.post('http://localhost:5000/api/feedback', {
        name: fbName || undefined,
        email: fbEmail || undefined,
        message: fbMsg,
      });
      setFbOk('Thanks for your feedback!');
      setFbName(''); setFbEmail(''); setFbMsg('');
    } catch (e) {
      setFbErr('Failed to submit feedback. Please try again.');
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #0b1220 0%, #0a2540 100%)',
      color: 'inherit',
      p: { xs: 3, md: 6 }
    }}>
      <Box sx={{ textAlign: 'center', mb: 8 }}>
        <Typography variant="overline" sx={{ color: '#7dd3fc', letterSpacing: 2 }}>ENERGYOPS</Typography>
        <Typography variant="h3" fontWeight={800} sx={{ letterSpacing: 0.2, color: '#e5e7eb' }}>Oil & Gas Energy Suite</Typography>
        <Typography variant="h6" color="rgba(229,231,235,0.7)" sx={{ mt: 1 }}>
          Monitor. Integrate. Predict.
        </Typography>
      </Box>

      <Grid container spacing={3} justifyContent="center" sx={{ mb: 6 }}>
        {cards.map((card) => (
          <Grid key={card.title} item xs={12} md={4}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                height: '100%',
                borderRadius: 3,
                backgroundColor: 'rgba(15,23,42,0.8)',
                color: '#e5e7eb',
                border: '1px solid #1f2a44',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 10px 24px rgba(0,0,0,0.3)' }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: '#7dd3fc' }}>
                {card.icon}
                <Typography variant="h6" fontWeight={700} sx={{ color: '#e5e7eb' }}>{card.title}</Typography>
              </Box>
              <Typography variant="body2" sx={{ color: 'rgba(229,231,235,0.7)', mb: 2 }}>{card.desc}</Typography>
              <Button
                variant="contained"
                onClick={card.onClick}
                sx={{ backgroundColor: '#0a2540', '&:hover': { backgroundColor: '#0d2e5e' } }}
              >
                {card.cta}
              </Button>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Professional description */}
      <Box sx={{ mt: 6, maxWidth: 1000, mx: 'auto', textAlign: 'center' }}>
        <Typography variant="h5" fontWeight={700} sx={{ color: '#ffffff' }}>Built for industrial reliability</Typography>
        <Typography variant="body1" sx={{ mt: 1, color: 'rgba(255,255,255,0.85)' }}>
          Oil & Gas Energy Suite unifies telemetry from field assets, integrates OT with enterprise IT systems, and applies predictive analytics to
          help teams act before failures happen. Designed with security, scalability, and operator workflows in mind.
        </Typography>
      </Box>

      {/* Feedback form */}
      <Box sx={{ mt: 6, maxWidth: 720, mx: 'auto' }}>
        <Paper elevation={2} sx={{ p: 3, borderRadius: 2, backgroundColor: '#ffffff', color: '#111827', border: '1px solid #e5e7eb' }}>
          <Typography variant="h6" sx={{ mb: 1 }}>Share feedback</Typography>
          <Typography variant="body2" sx={{ color: '#4b5563', mb: 2 }}>
            Tell us what you’d like to see next—features, integrations, or improvements.
          </Typography>
          {fbOk && <Alert severity="success" sx={{ mb: 2 }}>{fbOk}</Alert>}
          {fbErr && <Alert severity="error" sx={{ mb: 2 }}>{fbErr}</Alert>}
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Name (optional)" value={fbName} onChange={e=>setFbName(e.target.value)} />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Email (optional)" value={fbEmail} onChange={e=>setFbEmail(e.target.value)} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline minRows={3} label="Message" value={fbMsg} onChange={e=>setFbMsg(e.target.value)} />
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={submitFeedback}
                disabled={!fbMsg}
                sx={{
                  backgroundColor: '#0a2540',
                  '&:hover': { backgroundColor: '#0d2e5e' }
                }}
              >
                Submit Feedback
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Box>

      {/* Footer */}
      <Divider sx={{ my: 6, borderColor: 'rgba(255,255,255,0.12)' }} />
      <Box sx={{ textAlign: 'center', color: 'rgba(229,231,235,0.7)' }}>
        <Typography variant="body2" sx={{ mb: 1 }}>© 2025 Oil & Gas Energy Suite</Typography>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap', mb: 1 }}>
          <Button size="small" color="inherit" sx={{ textTransform: 'none', opacity: 0.8 }} href="/landing">Home</Button>
          <Button size="small" color="inherit" sx={{ textTransform: 'none', opacity: 0.8 }} href="/integration">Integration</Button>
          <Button size="small" color="inherit" sx={{ textTransform: 'none', opacity: 0.8 }} href="/signup">Monitoring</Button>
        </Box>
        <Typography variant="caption">Security-first. Operator-centric. Analytics-ready.</Typography>
      </Box>
    </Box>
  );
};

export default Landing;
