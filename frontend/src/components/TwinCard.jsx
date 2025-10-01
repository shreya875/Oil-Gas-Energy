import React from "react";
import { Card, CardContent, Typography, Chip } from "@mui/material";

const TwinCard = ({ title, data, onClick }) => (
  <Card
    onClick={onClick}
    sx={{
      minWidth: 280,
      cursor: "pointer",
      transition: "transform 0.15s ease-in-out, box-shadow 0.2s",
      '&:hover': { transform: 'translateY(-2px)', boxShadow: 6 }
    }}
  >
    <CardContent>
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
        {title}
      </Typography>
      {Object.keys(data).map((key) => (
        <Typography key={key} variant="body2" sx={{ lineHeight: 1.8 }}>
          <strong>{key}:</strong> {data[key]}
        </Typography>
      ))}
    </CardContent>
  </Card>
);

export default TwinCard;
