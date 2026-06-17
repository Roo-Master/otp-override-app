import React from "react";
import {
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Stack,
} from "@mui/material";
import { PlayArrow, ClearAll } from "@mui/icons-material";
import { OTP_LENGTHS, OTP_COUNTS } from "../utils/constants";

const OTPControls = ({
  otpLength,
  setOtpLength,
  otpCount,
  setOtpCount,
  onGenerate,
  onClear,
  isLoading,
}) => {
  return (
    <Box sx={{ p: 2, bgcolor: "background.default", borderRadius: 2 }}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <FormControl size="small" sx={{ minWidth: 120, flex: 1 }}>
          <InputLabel> OTP Length </InputLabel>{" "}
          <Select
            value={otpLength}
            label="OTP Length"
            onChange={(e) => setOtpLength(e.target.value)}
          >
            {OTP_LENGTHS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {" "}
                {option.label}{" "}
              </MenuItem>
            ))}{" "}
          </Select>{" "}
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 120, flex: 1 }}>
          <InputLabel> Count </InputLabel>{" "}
          <Select
            value={otpCount}
            label="Count"
            onChange={(e) => setOtpCount(e.target.value)}
          >
            {OTP_COUNTS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {" "}
                {option.label}{" "}
              </MenuItem>
            ))}{" "}
          </Select>{" "}
        </FormControl>
        <Button
          variant="contained"
          startIcon={<PlayArrow />}
          onClick={onGenerate}
          disabled={isLoading}
          fullWidth
          sx={{ flex: 2 }}
        >
          {isLoading ? "Generating..." : "Generate OTP"}{" "}
        </Button>
        <Button
          variant="outlined"
          color="error"
          startIcon={<ClearAll />}
          onClick={onClear}
          fullWidth
          sx={{ flex: 1 }}
        >
          Clear All{" "}
        </Button>{" "}
      </Stack>{" "}
    </Box>
  );
};

export default OTPControls;
