// Signup.jsx
import React from 'react';
import { Box, Paper, Typography, Divider } from '@mui/material';
import AuthForm from '../components/AuthForm';

const Signup = () => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)',
        p: 2
      }}
    >
      <Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: 440, borderRadius: 3 }}>
        <Box sx={{ textAlign: 'center', mb: 2 }}>
          <Typography variant="h5" fontWeight={700}>Create your account</Typography>
          <Typography variant="body2" color="text.secondary">Sign up to get started</Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />
        <AuthForm mode="signup" />
      </Paper>
    </Box>
  );
};

export default Signup;