// import React from 'react';
// import { Box, Typography, Button } from '@mui/material';
// import BuildIcon from '@mui/icons-material/Build';

// const Maintenance = () => {
//   return (
//     <Box
//       sx={{
//         padding: 4,
//         textAlign: 'center',
//         backgroundColor: '#f8fafc',
//         minHeight: 'calc(100vh - 64px)', // offset for top bar
//         display: 'flex',
//         flexDirection: 'column',
//         justifyContent: 'center',
//         alignItems: 'center'
//       }}
//     >
//       <BuildIcon sx={{ fontSize: 80, color: '#94a3b8', marginBottom: 2 }} />
//       <Typography variant="h4" fontWeight="bold" sx={{ marginBottom: 1 }}>
//         Maintenance Panel Coming Soon
//       </Typography>
//       <Typography variant="body1" sx={{ color: '#64748b', marginBottom: 3 }}>
//         We're building a dedicated space for tracking maintenance tasks, schedules, and equipment health.
//       </Typography>
//       <Button variant="contained" color="primary" disabled>
//         Stay Tuned
//       </Button>
//     </Box>
//   );
// };

// export default Maintenance;

import React from "react";

export default function PredictiveMaintenance() {
  const url = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_PM_URL) || "http://localhost:8501";
  return (
    <div className="card" style={{ padding: 0 }}>
      <div style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>
        <h2 style={{ margin: 0 }}>Predictive Maintenance</h2>
        <small style={{ color: "var(--muted)" }}>Embedded Streamlit app at {url}</small>
      </div>
      <iframe
        title="Predictive Maintenance"
        src={url}
        style={{ width: "100%", height: "80vh", border: 0 }}
      />
    </div>
  );
}