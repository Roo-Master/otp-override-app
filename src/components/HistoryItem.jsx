import React from "react";
import { ListItem, ListItemText, Chip, Box } from "@mui/material";

const HistoryItem = ({ item }) => {
  return (
    <ListItem
      divider
      secondaryAction={
        <Chip
          label={item.isUsed ? "Used" : "Active"}
          size="small"
          color={item.isUsed ? "error" : "success"}
          variant={item.isUsed ? "outlined" : "filled"}
        />
      }
    >
      <ListItemText
        primary={
          <Box
            component="span"
            sx={{ fontFamily: "Courier New, monospace", fontWeight: 600 }}
          >
            {" "}
            {item.otp}{" "}
          </Box>
        }
        secondary={
          <Box
            component="span"
            sx={{ fontSize: "0.75rem", color: "text.secondary" }}
          >
            {" "}
            {item.length} - digit• {item.timestamp}{" "}
          </Box>
        }
      />{" "}
    </ListItem>
  );
};

export default HistoryItem;
