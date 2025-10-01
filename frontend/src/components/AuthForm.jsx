import React, { useState } from 'react';
import { Box, TextField, Button, Typography, Divider, Alert } from '@mui/material';
import axios from 'axios';

const AuthForm = ({ mode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    const BASE_URL = 'http://localhost:5000';
    const endpoint = mode === 'login' ? `${BASE_URL}/api/auth/login` : `${BASE_URL}/api/auth/signup`;
    try {
      setError('');
      const res = await axios.post(endpoint, { email, password });
      if (mode === 'login') {
        localStorage.setItem('auth_token', res.data.token);
        window.location.href = '/'; // redirect to dashboard
      } else {
        // After signup, redirect to login (do not auto-login)
        window.location.href = '/login';
      }
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.error || 'Authentication failed');
    }
  };

  return (
    <Box sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
      <Typography variant="h5" gutterBottom>{mode === 'login' ? 'Login' : 'Sign Up'}</Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
      )}
      <TextField fullWidth label="Email" variant="outlined" sx={{ mb: 2 }} value={email} onChange={e => setEmail(e.target.value)} />
      <TextField fullWidth label="Password" type="password" variant="outlined" sx={{ mb: 2 }} value={password} onChange={e => setPassword(e.target.value)} />
      <Button variant="contained" fullWidth onClick={handleSubmit}>{mode === 'login' ? 'Login' : 'Sign Up'}</Button>
      <Divider sx={{ my: 2 }}>OR</Divider>
      <Button
        variant="outlined"
        fullWidth
        onClick={() => { window.location.href = 'http://localhost:5000/auth/google'; }}
      >
        Continue with Google
      </Button>
      {mode === 'signup' ? (
        <Typography variant="body2" sx={{ mt: 2, textAlign: 'center' }}>
          Already a user?{' '}
          <Button variant="text" size="small" onClick={() => (window.location.href = '/login')}>Log in</Button>
        </Typography>
      ) : (
        <Typography variant="body2" sx={{ mt: 2, textAlign: 'center' }}>
          New here?{' '}
          <Button variant="text" size="small" onClick={() => (window.location.href = '/signup')}>Sign up</Button>
        </Typography>
      )}
    </Box>
  );
};

export default AuthForm;
