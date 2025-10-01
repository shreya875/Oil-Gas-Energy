import React, { useState } from 'react';
import {
  Box, Typography, Select, MenuItem, FormControl, InputLabel,
  ToggleButtonGroup, ToggleButton, TextField
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import TwinTelemetryPanel from '../components/TwinTelemetryPanel';
import TwinGraphPanel from '../components/TwinGraphPanel';

const twinOptions = {
  refineryUnit: {
    properties: ["temperature", "pressure", "throughput"],
    units: {
      temperature: "°C",
      pressure: "bar",
      throughput: "m³/h"
    },
    graphable: ["temperature", "pressure", "throughput"]
  },
  retailStation: {
    properties: ["fuelInventory", "sales"],
    units: {
      fuelInventory: "L",
      sales: "L"
    },
    graphable: ["fuelInventory", "sales"]
  }
};

const Downstream = () => {
  const [selectedTwin, setSelectedTwin] = useState("refineryUnit");
  const [viewMode, setViewMode] = useState("table");
  const [selectedProperty, setSelectedProperty] = useState("temperature");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const handleTwinChange = (_, newTwin) => {
    if (newTwin) {
      setSelectedTwin(newTwin);
      setSelectedProperty(twinOptions[newTwin].graphable[0]);
    }
  };

  const handleViewChange = (_, newView) => {
    if (newView) setViewMode(newView);
  };

  return (
    <Box sx={{ padding: '32px 24px 0 24px' }}>
      <Typography variant="h4" gutterBottom color="primary">
        Downstream Telemetry
      </Typography>

      <Box sx={{ marginBottom: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Select Twin Type
        </Typography>
        <ToggleButtonGroup
          value={selectedTwin}
          exclusive
          onChange={handleTwinChange}
        >
          <ToggleButton value="refineryUnit">Refinery Unit</ToggleButton>
          <ToggleButton value="retailStation">Retail Station</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Box sx={{ marginBottom: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Select View Mode
        </Typography>
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={handleViewChange}
        >
          <ToggleButton value="table">Telemetry Table</ToggleButton>
          <ToggleButton value="graph">Graph View</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {viewMode === "graph" && (
        <Box sx={{ marginBottom: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Select Property</InputLabel>
            <Select
              value={selectedProperty}
              label="Select Property"
              onChange={(e) => setSelectedProperty(e.target.value)}
            >
              {twinOptions[selectedTwin].graphable.map((prop) => (
                <MenuItem key={prop} value={prop}>
                  {prop.charAt(0).toUpperCase() + prop.slice(1)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      )}

      {viewMode === "table" && (
        <Box sx={{ marginBottom: 3 }}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <DatePicker
                label="Start Date"
                value={startDate}
                onChange={(newValue) => setStartDate(newValue)}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
              <DatePicker
                label="End Date"
                value={endDate}
                onChange={(newValue) => setEndDate(newValue)}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Box>
          </LocalizationProvider>
        </Box>
      )}

      <Box>
        {viewMode === "table" && (
          <TwinTelemetryPanel
            twinType={selectedTwin}
            properties={twinOptions[selectedTwin].properties}
            units={twinOptions[selectedTwin].units}
            startDate={startDate}
            endDate={endDate}
          />
        )}
        {viewMode === "graph" && (
          <TwinGraphPanel
            twinType={selectedTwin}
            property={selectedProperty}
          />
        )}
      </Box>
    </Box>
  );
};

export default Downstream;
