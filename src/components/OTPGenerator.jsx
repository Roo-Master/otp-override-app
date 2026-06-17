import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Grid,
    Card,
    CardContent,
    Chip,
    IconButton,
    Tooltip,
    Snackbar,
    Alert,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Slider,
    Switch,
    FormControlLabel,
    Divider,
    Stack,
    Fade,
    Grow,
    Zoom,
    Badge,
} from '@mui/material';
import {
    ContentCopy,
    CheckCircle,
    Cancel,
    Refresh,
    DeleteSweep,
    History,
    QrCodeScanner,
    Security,
    Timer,
    Visibility,
    VisibilityOff,
    Download,
    Print,
    Share,
    Add,
    Remove,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

// OTP Generator Class
class OTPGeneratorClass {
    constructor() {
        this.history = [];
        this.MAX_HISTORY = 100;
    }

    generateOTP(length = 6, options = {}) {
        const {
            useAlphanumeric = false,
                useSpecialChars = false,
                excludeSimilar = false,
                excludeAmbiguous = false
        } = options;

        let chars = '0123456789';
        if (useAlphanumeric) {
            chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            if (length <= 6) chars += 'abcdefghijklmnopqrstuvwxyz';
        }
        if (useSpecialChars && length > 4) {
            chars += '!@#$%^&*()_+-=';
        }

        // Remove similar looking characters
        if (excludeSimilar) {
            chars = chars.replace(/[0O1lI]/g, '');
        }

        // Remove ambiguous characters
        if (excludeAmbiguous) {
            chars = chars.replace(/[B8G6S5Z2]/g, '');
        }

        let otp = '';
        const array = new Uint32Array(length);
        crypto.getRandomValues(array);

        for (let i = 0; i < length; i++) {
            otp += chars[array[i] % chars.length];
        }

        return otp;
    }

    generateMultipleOTP(count = 1, length = 6, options = {}) {
        const otps = [];
        const now = Date.now();
        for (let i = 0; i < count; i++) {
            otps.push({
                id: now + i,
                otp: this.generateOTP(length, options),
                length: length,
                timestamp: new Date().toLocaleString(),
                isUsed: false,
                options: options,
                expiresIn: options.expiry ? new Date(Date.now() + options.expiry * 60000).toLocaleString() : null,
            });
        }
        return otps;
    }

    addToHistory(otpData) {
        if (Array.isArray(otpData)) {
            this.history = [...otpData, ...this.history].slice(0, this.MAX_HISTORY);
        } else {
            this.history.unshift(otpData);
            if (this.history.length > this.MAX_HISTORY) {
                this.history.pop();
            }
        }
    }

    markAsUsed(id) {
        const otp = this.history.find(item => item.id === id);
        if (otp) {
            otp.isUsed = true;
        }
        return otp;
    }

    clearHistory() {
        this.history = [];
    }

    getHistory() {
        return this.history;
    }

    validateOTP(otp, length) {
        if (!otp) return false;
        if (otp.length !== length) return false;
        if (!/^\d+$/.test(otp) && !/^[A-Za-z0-9]+$/.test(otp)) return false;
        return true;
    }
}

// Main OTP Generator Component
const OTPGenerator = () => {
    const [otpLength, setOtpLength] = useState(6);
    const [otpCount, setOtpCount] = useState(1);
    const [currentOTPs, setCurrentOTPs] = useState([]);
    const [history, setHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [showHistory, setShowHistory] = useState(false);
    const [options, setOptions] = useState({
        useAlphanumeric: false,
        useSpecialChars: false,
        excludeSimilar: false,
        excludeAmbiguous: false,
        expiry: 0,
    });

    const generator = new OTPGeneratorClass();

    const generateOTPs = () => {
        setIsLoading(true);

        setTimeout(() => {
            try {
                const newOTPs = generator.generateMultipleOTP(otpCount, otpLength, options);

                setCurrentOTPs(prev => {
                    const updated = [...newOTPs, ...prev].slice(0, 20);
                    return updated;
                });

                generator.addToHistory(newOTPs);
                setHistory(generator.getHistory());

                showSnackbar(`Generated ${otpCount} OTP(s) successfully!`, 'success');
            } catch (error) {
                showSnackbar('Failed to generate OTPs', 'error');
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        }, 500);
    };

    const markAsUsed = (id) => {
        const updatedOTP = generator.markAsUsed(id);
        if (updatedOTP) {
            setCurrentOTPs(prev =>
                prev.map(otp =>
                    otp.id === id ? {...otp, isUsed: true } : otp
                )
            );
            setHistory(generator.getHistory());
            showSnackbar('OTP marked as used', 'info');
        }
    };

    const copyToClipboard = (otp) => {
        navigator.clipboard.writeText(otp).then(() => {
            showSnackbar('OTP copied to clipboard!', 'success');
        }).catch(() => {
            showSnackbar('Failed to copy OTP', 'error');
        });
    };

    const clearAll = () => {
        setCurrentOTPs([]);
        showSnackbar('All OTPs cleared', 'info');
    };

    const clearHistory = () => {
        generator.clearHistory();
        setHistory([]);
        showSnackbar('History cleared', 'info');
    };

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({...snackbar, open: false });
    };

    const getExpiryStatus = (expiresIn) => {
        if (!expiresIn) return null;
        const expiryTime = new Date(expiresIn).getTime();
        const now = Date.now();
        const timeLeft = expiryTime - now;
        if (timeLeft <= 0) return 'expired';
        if (timeLeft < 60000) return 'expiring';
        return 'valid';
    };

    return ( <
        Box sx = {
            { p: 3, maxWidth: 1200, mx: 'auto' }
        } > { /* Header */ } <
        Paper elevation = { 3 }
        sx = {
            { p: 3, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }
        } >
        <
        Box display = "flex"
        alignItems = "center"
        justifyContent = "space-between"
        flexWrap = "wrap" >
        <
        Box display = "flex"
        alignItems = "center"
        gap = { 2 } >
        <
        Security sx = {
            { fontSize: 40, color: 'white' }
        }
        /> <
        Box >
        <
        Typography variant = "h4"
        color = "white"
        fontWeight = "bold" >
        OTP Generator <
        /Typography> <
        Typography variant = "body2"
        color = "rgba(255,255,255,0.8)" >
        Secure One - Time Password Generator <
        /Typography> < /
        Box > <
        /Box> <
        Box display = "flex"
        gap = { 1 } >
        <
        Chip icon = { < History / > }
        label = { `${history.length} History` }
        color = "primary"
        variant = "filled"
        onClick = {
            () => setShowHistory(!showHistory)
        }
        sx = {
            { bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }
        }
        /> <
        Chip icon = { < Timer / > }
        label = "Active"
        color = "success"
        sx = {
            { bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }
        }
        /> < /
        Box > <
        /Box> < /
        Paper >

        { /* Controls */ } <
        Paper elevation = { 2 }
        sx = {
            { p: 3, mb: 3 }
        } >
        <
        Grid container spacing = { 3 } >
        <
        Grid item xs = { 12 }
        md = { 3 } >
        <
        FormControl fullWidth >
        <
        InputLabel > OTP Length < /InputLabel> <
        Select value = { otpLength }
        label = "OTP Length"
        onChange = {
            (e) => setOtpLength(e.target.value)
        } >
        <
        MenuItem value = { 4 } > 4 Digits < /MenuItem> <
        MenuItem value = { 6 } > 6 Digits < /MenuItem> <
        MenuItem value = { 8 } > 8 Digits < /MenuItem> <
        MenuItem value = { 10 } > 10 Digits < /MenuItem> < /
        Select > <
        /FormControl> < /
        Grid >

        <
        Grid item xs = { 12 }
        md = { 2 } >
        <
        FormControl fullWidth >
        <
        InputLabel > Count < /InputLabel> <
        Select value = { otpCount }
        label = "Count"
        onChange = {
            (e) => setOtpCount(e.target.value)
        } > {
            [1, 2, 3, 5, 10, 20].map(num => ( <
                MenuItem key = { num }
                value = { num } > { num } < /MenuItem>
            ))
        } <
        /Select> < /
        FormControl > <
        /Grid>

        <
        Grid item xs = { 12 }
        md = { 4 } >
        <
        Box >
        <
        Typography variant = "caption"
        color = "textSecondary" >
        Advanced Options <
        /Typography> <
        Stack direction = "row"
        spacing = { 1 }
        flexWrap = "wrap" >
        <
        FormControlLabel control = { <
            Switch
            size = "small"
            checked = { options.useAlphanumeric }
            onChange = {
                (e) => setOptions({...options, useAlphanumeric: e.target.checked })
            }
            />
        }
        label = "A-Z" /
        >
        <
        FormControlLabel control = { <
            Switch
            size = "small"
            checked = { options.useSpecialChars }
            onChange = {
                (e) => setOptions({...options, useSpecialChars: e.target.checked })
            }
            />
        }
        label = "!@#" /
        >
        <
        FormControlLabel control = { <
            Switch
            size = "small"
            checked = { options.excludeSimilar }
            onChange = {
                (e) => setOptions({...options, excludeSimilar: e.target.checked })
            }
            />
        }
        label = "No Similar" /
        >
        <
        /Stack> < /
        Box > <
        /Grid>

        <
        Grid item xs = { 12 }
        md = { 3 } >
        <
        Stack direction = "row"
        spacing = { 1 } >
        <
        Button variant = "contained"
        startIcon = { < Refresh / > }
        onClick = { generateOTPs }
        disabled = { isLoading }
        fullWidth sx = {
            {
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: 3,
                },
                transition: 'all 0.3s',
            }
        } > { isLoading ? 'Generating...' : 'Generate' } <
        /Button> <
        Button variant = "outlined"
        color = "error"
        startIcon = { < DeleteSweep / > }
        onClick = { clearAll } >
        Clear <
        /Button> < /
        Stack > <
        /Grid> < /
        Grid > <
        /Paper>

        { /* OTP Display */ } <
        AnimatePresence > {
            currentOTPs.length > 0 ? ( <
                motion.div initial = {
                    { opacity: 0, y: 20 }
                }
                animate = {
                    { opacity: 1, y: 0 }
                }
                exit = {
                    { opacity: 0, y: -20 }
                } >
                <
                Grid container spacing = { 2 } > {
                    currentOTPs.map((otp, index) => ( <
                        Grid item xs = { 12 }
                        sm = { 6 }
                        md = { 4 }
                        lg = { 3 }
                        key = { otp.id } >
                        <
                        motion.div initial = {
                            { scale: 0.8, opacity: 0 }
                        }
                        animate = {
                            { scale: 1, opacity: 1 }
                        }
                        transition = {
                            { delay: index * 0.05 }
                        } >
                        <
                        Card elevation = { 3 }
                        sx = {
                            {
                                position: 'relative',
                                transition: 'all 0.3s',
                                '&:hover': {
                                    transform: 'translateY(-4px)',
                                    boxShadow: 6,
                                },
                                opacity: otp.isUsed ? 0.6 : 1,
                                background: otp.isUsed ? '#f5f5f5' : 'white',
                            }
                        } > {
                            otp.expiresIn && ( <
                                Chip label = { getExpiryStatus(otp.expiresIn) === 'expired' ? 'Expired' : 'Active' }
                                size = "small"
                                color = { getExpiryStatus(otp.expiresIn) === 'expired' ? 'error' : 'success' }
                                sx = {
                                    { position: 'absolute', top: 8, right: 8 }
                                }
                                />
                            )
                        } <
                        CardContent >
                        <
                        Box textAlign = "center" >
                        <
                        Typography variant = "h3"
                        sx = {
                            {
                                fontFamily: 'monospace',
                                fontWeight: 700,
                                letterSpacing: 4,
                                color: otp.isUsed ? 'text.disabled' : 'text.primary',
                                fontSize: { xs: '2rem', sm: '2.5rem' },
                            }
                        } > { otp.otp } <
                        /Typography> <
                        Typography variant = "caption"
                        color = "textSecondary" > { otp.timestamp } <
                        /Typography> <
                        Box mt = { 1 } >
                        <
                        Chip size = "small"
                        label = { `${otp.length}-digit` }
                        color = "primary"
                        variant = "outlined" /
                        >
                        <
                        /Box> <
                        Box mt = { 2 }
                        display = "flex"
                        justifyContent = "center"
                        gap = { 1 } >
                        <
                        Tooltip title = "Copy OTP" >
                        <
                        IconButton size = "small"
                        onClick = {
                            () => copyToClipboard(otp.otp)
                        }
                        disabled = { otp.isUsed }
                        color = "primary" >
                        <
                        ContentCopy / >
                        <
                        /IconButton> < /
                        Tooltip > {!otp.isUsed ? ( <
                                Button size = "small"
                                variant = "contained"
                                color = "success"
                                startIcon = { < CheckCircle / > }
                                onClick = {
                                    () => markAsUsed(otp.id)
                                } >
                                Use <
                                /Button>
                            ) : ( <
                                Chip icon = { < Cancel / > }
                                label = "Used"
                                size = "small"
                                color = "error"
                                variant = "outlined" /
                                >
                            )
                        } <
                        /Box> < /
                        Box > <
                        /CardContent> < /
                        Card > <
                        /motion.div> < /
                        Grid >
                    ))
                } <
                /Grid> < /
                motion.div >
            ) : ( <
                Paper elevation = { 1 }
                sx = {
                    { p: 6, textAlign: 'center' }
                } >
                <
                Security sx = {
                    { fontSize: 60, color: '#ccc', mb: 2 }
                }
                /> <
                Typography variant = "h6"
                color = "textSecondary" >
                No OTPs Generated Yet <
                /Typography> <
                Typography variant = "body2"
                color = "textSecondary" >
                Click the "Generate"
                button to create secure OTPs <
                /Typography> < /
                Paper >
            )
        } <
        /AnimatePresence>

        { /* History Section */ } <
        AnimatePresence > {
            showHistory && history.length > 0 && ( <
                motion.div initial = {
                    { opacity: 0, height: 0 }
                }
                animate = {
                    { opacity: 1, height: 'auto' }
                }
                exit = {
                    { opacity: 0, height: 0 }
                } >
                <
                Paper elevation = { 2 }
                sx = {
                    { mt: 3, p: 3 }
                } >
                <
                Box display = "flex"
                justifyContent = "space-between"
                alignItems = "center"
                mb = { 2 } >
                <
                Typography variant = "h6" > 📋History({ history.length }) <
                /Typography> <
                Button size = "small"
                color = "error"
                startIcon = { < DeleteSweep / > }
                onClick = { clearHistory } >
                Clear History <
                /Button> < /
                Box > <
                Box sx = {
                    { maxHeight: 300, overflow: 'auto' }
                } > {
                    history.map((item) => ( <
                        Box key = { item.id }
                        sx = {
                            {
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                p: 1,
                                borderBottom: '1px solid #f0f0f0',
                                '&:hover': { bgcolor: '#f8f9fa' },
                            }
                        } >
                        <
                        Box display = "flex"
                        alignItems = "center"
                        gap = { 2 } >
                        <
                        Typography sx = {
                            { fontFamily: 'monospace', fontWeight: 600 }
                        } > { item.otp } <
                        /Typography> <
                        Chip label = { item.isUsed ? 'Used' : 'Active' }
                        size = "small"
                        color = { item.isUsed ? 'error' : 'success' }
                        /> < /
                        Box > <
                        Typography variant = "caption"
                        color = "textSecondary" > { item.timestamp } <
                        /Typography> < /
                        Box >
                    ))
                } <
                /Box> < /
                Paper > <
                /motion.div>
            )
        } <
        /AnimatePresence>

        { /* Snackbar */ } <
        Snackbar open = { snackbar.open }
        autoHideDuration = { 3000 }
        onClose = { handleCloseSnackbar }
        anchorOrigin = {
            { vertical: 'bottom', horizontal: 'right' }
        } >
        <
        Alert onClose = { handleCloseSnackbar }
        severity = { snackbar.severity }
        variant = "filled" > { snackbar.message } <
        /Alert> < /
        Snackbar >

        { /* Floating Stats */ } <
        Box sx = {
            {
                position: 'fixed',
                bottom: 20,
                right: 20,
                display: 'flex',
                gap: 1,
            }
        } >
        <
        Badge badgeContent = { currentOTPs.filter(o => !o.isUsed).length }
        color = "primary" >
        <
        Paper elevation = { 3 }
        sx = {
            { p: 1, px: 2 }
        } >
        <
        Typography variant = "caption" > Active < /Typography> < /
        Paper > <
        /Badge> <
        Badge badgeContent = { currentOTPs.filter(o => o.isUsed).length }
        color = "error" >
        <
        Paper elevation = { 3 }
        sx = {
            { p: 1, px: 2 }
        } >
        <
        Typography variant = "caption" > Used < /Typography> < /
        Paper > <
        /Badge> < /
        Box > <
        /Box>
    );
};

export default OTPGenerator;