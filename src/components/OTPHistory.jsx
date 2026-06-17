import React from "react";
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Chip,
  IconButton,
  Button,
  Paper,
} from "@mui/material";
import { DeleteSweep } from "@mui/icons-material";
import HistoryItem from "./HistoryItem";

const OTPHistory = ({ history, onClear }) => {
  if (history.length === 0) {
    return (
      <Box textAlign="center" py={3}>
        <Typography variant="body2" color="textSecondary">
          No history available{" "}
        </Typography>{" "}
      </Box>
    );
  }

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h6"> 📋OTP History({history.length}) </Typography>{" "}
        <Button
          size="small"
          color="error"
          startIcon={<DeleteSweep />}
          onClick={onClear}
        >
          Clear History{" "}
        </Button>{" "}
      </Box>
      <Paper
        variant="outlined"
        sx={{
          maxHeight: 200,
          overflow: "auto",
          bgcolor: "background.default",
        }}
      >
        <List dense>
          {" "}
          {history.map((item) => (
            <HistoryItem key={item.id} item={item} />
          ))}{" "}
        </List>{" "}
      </Paper>{" "}
    </Box>
  );
};

export default OTPHistory;
