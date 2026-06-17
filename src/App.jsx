import React, { useState } from "react";
import { Toaster } from "react-hot-toast";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";

import OTPControls from "./components/OTPControls";
import OTPDisplay from "./components/OTPDisplay";
import OTPHistory from "./components/OTPHistory";
import OTPOverride from "./components/OTPOverride";
import useOTP from "./hooks/useOTP";

import "./styles/App.css";

const theme = createTheme({
    palette: {
        primary: {
            main: "#667eea",
        },
        secondary: {
            main: "#764ba2",
        },
        background: {
            default: "#f5f7fa",
        },
    },
    shape: {
        borderRadius: 12,
    },
    typography: {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, sans-serif',
    },
});

function App() {
    const [tab, setTab] = useState(0);

    const {
        currentOTPs,
        history,
        generateOTPs,
        markAsUsed,
        clearAll,
        clearHistory,
        isLoading,
    } = useOTP();

    const [otpLength, setOtpLength] = useState(6);
    const [otpCount, setOtpCount] = useState(1);

    const handleGenerate = () => {
        generateOTPs(otpLength, otpCount);
    };

    const handleTabChange = (event, newValue) => {
        setTab(newValue);
    };

    return ( <
        ThemeProvider theme = { theme } >
        <
        CssBaseline / >
        <
        Toaster position = "top-right" / >
        <
        Container maxWidth = "lg"
        sx = {
            { py: 4 } } >
        <
        Paper elevation = { 3 }
        sx = {
            { p: 4, borderRadius: 4 } } >
        <
        Box textAlign = "center"
        mb = { 4 } >
        <
        Typography variant = "h4"
        component = "h1"
        gutterBottom > 🔐OTP Override Application <
        /Typography> <
        Typography variant = "body2"
        color = "textSecondary" >
        Generate and manage OTPs with override capabilities <
        /Typography> <
        /Box>

        { /* Tabs */ } <
        Box sx = {
            { borderBottom: 1, borderColor: 'divider', mb: 3 } } >
        <
        Tabs value = { tab }
        onChange = { handleTabChange }
        variant = "fullWidth"
        sx = {
            {
                '& .MuiTab-root': {
                    fontWeight: 600,
                    fontSize: '1rem',
                },
                '& .Mui-selected': {
                    color: '#667eea',
                },
                '& .MuiTabs-indicator': {
                    backgroundColor: '#667eea',
                },
            }
        } >
        <
        Tab label = "🔐 OTP Generator" / >
        <
        Tab label = "🌐 OTP Override" / >
        <
        /Tabs> <
        /Box>

        { /* Tab Panels */ } {
            tab === 0 && ( <
                Box >
                <
                OTPControls otpLength = { otpLength }
                setOtpLength = { setOtpLength }
                otpCount = { otpCount }
                setOtpCount = { setOtpCount }
                onGenerate = { handleGenerate }
                onClear = { clearAll }
                isLoading = { isLoading }
                /> <
                Divider sx = {
                    { my: 3 } }
                /> <
                OTPDisplay otps = { currentOTPs }
                onMarkUsed = { markAsUsed }
                /> <
                Divider sx = {
                    { my: 3 } }
                /> <
                OTPHistory history = { history }
                onClear = { clearHistory }
                /> <
                /Box>
            )
        }

        {
            tab === 1 && ( <
                Box >
                <
                OTPOverride / >
                <
                /Box>
            )
        } <
        /Paper> <
        /Container> <
        /ThemeProvider>
    );
}

export default App;