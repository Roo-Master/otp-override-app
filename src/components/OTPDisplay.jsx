import React from "react";
import { Grid, Box, Typography } from "@mui/material";
import OTPCard from "./OTPCard";

const OTPDisplay = ({ otps, onMarkUsed }) => {
  if (otps.length === 0) {
    return (
      <Box textAlign="center" py={6}>
        <Typography variant="body1" color="textSecondary">
          No OTPs generated yet{" "}
        </Typography>{" "}
        <Typography variant="caption" color="textSecondary">
          Click "Generate OTP" to create new OTPs{" "}
        </Typography>{" "}
      </Box>
    );
  }

  return (
    <Grid container spacing={2}>
      {" "}
      {otps.map((otp) => (
        <Grid item xs={12} sm={6} md={4} key={otp.id}>
          <OTPCard otp={otp} onMarkUsed={onMarkUsed} />{" "}
        </Grid>
      ))}{" "}
    </Grid>
  );
};

export default OTPDisplay;
