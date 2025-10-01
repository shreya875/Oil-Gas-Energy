import React from 'react';
import { Box, TextField } from '@mui/material';

const DateRangePicker = ({ onChange }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange(prev => ({ ...prev, [name]: value }));
  };

  return (
    <Box sx={{ display: 'flex', gap: 2, marginY: 2 }}>
      <TextField
        label="Start Date"
        type="date"
        name="start"
        InputLabelProps={{ shrink: true }}
        onChange={handleChange}
      />
      <TextField
        label="End Date"
        type="date"
        name="end"
        InputLabelProps={{ shrink: true }}
        onChange={handleChange}
      />
    </Box>
  );
};

export default DateRangePicker;
