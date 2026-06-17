import React, { useState } from 'react';
import {
    Card,
    CardContent,
    CardActions,
    Typography,
    Chip,
    Button,
    Box,
    IconButton,
    Tooltip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Snackbar,
    Alert,
    LinearProgress,
    Collapse,
    Avatar,
} from '@mui/material';
import {
    ContentCopy,
    CheckCircle,
    Cancel,
    Delete,
    Refresh,
    QrCodeScanner,
    Timer,
    Check,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const OTPCard = ({
        otp,
        onMarkUsed,
        onDelete,
        onRefresh,
        index,
        isHighlighted = false,
        showActions = true,
        compact = false,
    }) => {
        const [showQR, setShowQR] = useState(false);
        const [showDetails, setShowDetails] = useState(false);
        const [copied, setCopied] = useState(false);
        const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
        const [confirmDialog, setConfirmDialog] = useState({ open: false, action: null });

        // Calculate time remaining if expiry is set
        const getTimeRemaining = () => {
            if (!otp.expiresIn) return null;
            const expiryTime = new Date(otp.expiresIn).getTime();
            const now = Date.now();
            const timeLeft = Math.max(0, expiryTime - now);
            const minutes = Math.floor(timeLeft / 60000);
            const seconds = Math.floor((timeLeft % 60000) / 1000);
            return { minutes, seconds, total: timeLeft };
        };

        const [timeRemaining, setTimeRemaining] = useState(getTimeRemaining());

        // Update timer every second if expiry exists
        React.useEffect(() => {
            if (!otp.expiresIn) return;

            const timer = setInterval(() => {
                const remaining = getTimeRemaining();
                setTimeRemaining(remaining);
                if (remaining && remaining.total === 0) {
                    clearInterval(timer);
                }
            }, 1000);

            return () => clearInterval(timer);
        }, [otp.expiresIn]);

        // Get status color
        const getStatusColor = () => {
            if (otp.isUsed) return 'error';
            if (timeRemaining && timeRemaining.total < 30000) return 'warning';
            return 'success';
        };

        // Get status label
        const getStatusLabel = () => {
            if (otp.isUsed) return 'Used';
            if (timeRemaining && timeRemaining.total < 30000) return 'Expiring';
            if (timeRemaining && timeRemaining.total > 0) return 'Active';
            return 'Active';
        };

        // Copy OTP to clipboard
        const handleCopy = () => {
            navigator.clipboard.writeText(otp.otp).then(() => {
                setCopied(true);
                showSnackbar('OTP copied to clipboard!', 'success');
                setTimeout(() => setCopied(false), 2000);
            }).catch(() => {
                showSnackbar('Failed to copy OTP', 'error');
            });
        };

        // Show snackbar
        const showSnackbar = (message, severity = 'success') => {
            setSnackbar({ open: true, message, severity });
        };

        // Handle close snackbar
        const handleCloseSnackbar = () => {
            setSnackbar({...snackbar, open: false });
        };

        // Handle mark as used
        const handleMarkUsed = () => {
            if (onMarkUsed) {
                onMarkUsed(otp.id);
                showSnackbar('OTP marked as used', 'success');
            }
        };

        // Handle delete
        const handleDelete = () => {
            setConfirmDialog({ open: true, action: 'delete' });
        };

        // Handle refresh
        const handleRefresh = () => {
            if (onRefresh) {
                onRefresh(otp.id);
                showSnackbar('OTP refreshed', 'info');
            }
        };

        // Confirm action
        const handleConfirm = () => {
            if (confirmDialog.action === 'delete' && onDelete) {
                onDelete(otp.id);
                showSnackbar('OTP deleted', 'info');
            }
            setConfirmDialog({ open: false, action: null });
        };

        return ( <
            >
            <
            motion.div initial = {
                { opacity: 0, scale: 0.9 }
            }
            animate = {
                { opacity: 1, scale: 1 }
            }
            transition = {
                { delay: index * 0.05 }
            }
            whileHover = {
                { y: -4 }
            }
            style = {
                { width: '100%', height: '100%' }
            } >
            <
            Card elevation = { isHighlighted ? 6 : 3 }
            sx = {
                {
                    position: 'relative',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    border: isHighlighted ? '2px solid #667eea' : 'none',
                    background: otp.isUsed ? 'linear-gradient(145deg, #f5f5f5, #e8e8e8)' : 'linear-gradient(145deg, #ffffff, #f8f9fa)',
                    cursor: 'pointer',
                    borderRadius: '16px',
                    opacity: otp.isUsed ? 0.7 : 1,
                    '&:hover': {
                        boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                    },
                    ...(timeRemaining && timeRemaining.total > 0 && timeRemaining.total < 30000 && {
                        animation: 'pulse 1.5s ease-in-out infinite',
                        '@keyframes pulse': {
                            '0%, 100%': {
                                boxShadow: '0 0 0 0 rgba(255, 152, 0, 0.4)',
                            },
                            '50%': {
                                boxShadow: '0 0 0 8px rgba(255, 152, 0, 0)',
                            },
                        },
                    }),
                }
            }
            onClick = {
                () => setShowDetails(!showDetails)
            } > { /* Badge Section */ } <
            Box sx = {
                { position: 'absolute', top: -10, right: -10, display: 'flex', gap: 0.5, zIndex: 1 }
            } >
            <
            Chip label = { `${otp.length}-digit` }
            size = "small"
            color = "primary"
            sx = {
                {
                    fontWeight: 600,
                    boxShadow: '0 2px 8px rgba(102,126,234,0.3)',
                }
            }
            /> {
            otp.isUsed && ( <
                Chip label = "Used"
                size = "small"
                color = "error"
                icon = { < Cancel sx = {
                        { fontSize: 14 }
                    }
                    />}
                    sx = {
                        { fontWeight: 600 }
                    }
                    />
                )
            } <
            /Box>

            <
            CardContent sx = {
                { flex: 1, textAlign: 'center', pt: 3 }
            } > { /* OTP Value */ } <
            Box onClick = { handleCopy }
            sx = {
                { cursor: 'pointer' }
            } >
            <
            Typography variant = "h3"
            sx = {
                {
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    letterSpacing: 4,
                    fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                    color: otp.isUsed ? 'text.disabled' : 'text.primary',
                    position: 'relative',
                    '&:hover': {
                        '& .copy-hint': {
                            opacity: 1,
                        },
                    },
                }
            } > { otp.otp } <
            Typography className = "copy-hint"
            sx = {
                {
                    position: 'absolute',
                    bottom: -20,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontSize: '0.6rem',
                    color: 'primary.main',
                    opacity: 0,
                    transition: 'opacity 0.3s',
                    whiteSpace: 'nowrap',
                }
            } >
            Click to copy <
            /Typography> < /
            Typography > <
            /Box>

            { /* Status & Timer */ } <
            Box sx = {
                { mt: 1.5, display: 'flex', justifyContent: 'center', gap: 1, flexWrap: 'wrap' }
            } >
            <
            Chip label = { getStatusLabel() }
            size = "small"
            color = { getStatusColor() }
            variant = { otp.isUsed ? 'outlined' : 'filled' }
            sx = {
                { fontWeight: 500 }
            }
            />

            {
                otp.expiresIn && !otp.isUsed && ( <
                        Chip icon = { < Timer sx = {
                                { fontSize: 14 }
                            }
                            />}
                            label = { `${timeRemaining?.minutes || 0}:${String(timeRemaining?.seconds || 0).padStart(2, '0')}` }
                            size = "small"
                            color = { getStatusColor() }
                            variant = "outlined" /
                            >
                        )
                    } <
                    /Box>

                { /* Progress bar for expiry */ } {
                    otp.expiresIn && !otp.isUsed && timeRemaining && timeRemaining.total > 0 && ( <
                        LinearProgress variant = "determinate"
                        value = {
                            (timeRemaining.total / 60000) * 100
                        }
                        color = { getStatusColor() }
                        sx = {
                            { mt: 1, height: 4, borderRadius: 2 }
                        }
                        />
                    )
                }

                { /* Timestamp */ } <
                Typography variant = "caption"
                color = "textSecondary"
                sx = {
                        { display: 'block', mt: 1 }
                    } > { otp.timestamp } <
                    /Typography>

                { /* Expiry info */ } {
                    otp.expiresIn && !otp.isUsed && ( <
                        Typography variant = "caption"
                        color = "textSecondary" >
                        Expires: { otp.expiresIn } <
                        /Typography>
                    )
                } <
                /CardContent>

                { /* Actions */ } {
                    showActions && !compact && ( <
                        CardActions sx = {
                            { justifyContent: 'center', pb: 2, pt: 0, gap: 0.5, flexWrap: 'wrap' }
                        } >
                        <
                        Tooltip title = "Copy OTP" >
                        <
                        IconButton size = "small"
                        onClick = {
                            (e) => {
                                e.stopPropagation();
                                handleCopy();
                            }
                        }
                        disabled = { otp.isUsed }
                        color = { copied ? 'success' : 'primary' } > { copied ? < Check / > : < ContentCopy / > } <
                        /IconButton> < /
                        Tooltip >

                        {!otp.isUsed && ( <
                                Tooltip title = "Mark as Used" >
                                <
                                IconButton size = "small"
                                color = "success"
                                onClick = {
                                    (e) => {
                                        e.stopPropagation();
                                        handleMarkUsed();
                                    }
                                } >
                                <
                                CheckCircle / >
                                <
                                /IconButton> < /
                                Tooltip >
                            )
                        }

                        <
                        Tooltip title = "Refresh OTP" >
                        <
                        IconButton size = "small"
                        color = "info"
                        onClick = {
                            (e) => {
                                e.stopPropagation();
                                handleRefresh();
                            }
                        }
                        disabled = { otp.isUsed } >
                        <
                        Refresh / >
                        <
                        /IconButton> < /
                        Tooltip >

                        <
                        Tooltip title = "Delete" >
                        <
                        IconButton size = "small"
                        color = "error"
                        onClick = {
                            (e) => {
                                e.stopPropagation();
                                handleDelete();
                            }
                        } >
                        <
                        Delete / >
                        <
                        /IconButton> < /
                        Tooltip >

                        <
                        Tooltip title = "QR Code" >
                        <
                        IconButton size = "small"
                        color = "primary"
                        onClick = {
                            (e) => {
                                e.stopPropagation();
                                setShowQR(!showQR);
                            }
                        } >
                        <
                        QrCodeScanner / >
                        <
                        /IconButton> < /
                        Tooltip > <
                        /CardActions>
                    )
                } <
                /Card>

                { /* Expandable Details */ } <
                Collapse in = { showDetails } >
                    <
                    Card sx = {
                        { mt: 1, p: 2, bgcolor: 'background.default', borderRadius: 2 }
                    } >
                    <
                    Box display = "flex"
                flexDirection = "column"
                gap = { 1 } >
                    <
                    Box display = "flex"
                justifyContent = "space-between" >
                    <
                    Typography variant = "caption"
                color = "textSecondary" > ID: < /Typography> <
                Typography variant = "caption" > { otp.id } < /Typography> < /
                Box > <
                    Box display = "flex"
                justifyContent = "space-between" >
                    <
                    Typography variant = "caption"
                color = "textSecondary" > Length: < /Typography> <
                Typography variant = "caption" > { otp.length }
                digits < /Typography> < /
                Box > <
                    Box display = "flex"
                justifyContent = "space-between" >
                    <
                    Typography variant = "caption"
                color = "textSecondary" > Status: < /Typography> <
                Chip label = { otp.isUsed ? 'Used' : 'Active' }
                size = "small"
                color = { otp.isUsed ? 'error' : 'success' }
                /> < /
                Box > {
                        otp.options && ( <
                            Box display = "flex"
                            justifyContent = "space-between" >
                            <
                            Typography variant = "caption"
                            color = "textSecondary" > Options: < /Typography> <
                            Typography variant = "caption" > {
                                Object.entries(otp.options)
                                .filter(([_, value]) => value)
                                .map(([key]) => key)
                                .join(', ') || 'None'
                            } <
                            /Typography> < /
                            Box >
                        )
                    } <
                    /Box> < /
                Card > <
                    /Collapse> < /
                motion.div >

                    { /* Confirm Dialog */ } <
                    Dialog open = { confirmDialog.open }
                onClose = {
                        () => setConfirmDialog({ open: false, action: null })
                    } >
                    <
                    DialogTitle > Confirm Delete < /DialogTitle> <
                DialogContent >
                    <
                    Typography > Are you sure you want to delete this OTP ? < /Typography> <
                Typography variant = "body2"
                color = "textSecondary"
                sx = {
                        { mt: 1 }
                    } >
                    OTP: { otp.otp } <
                    /Typography> < /
                DialogContent > <
                    DialogActions >
                    <
                    Button onClick = {
                        () => setConfirmDialog({ open: false, action: null })
                    } > Cancel < /Button> <
                Button onClick = { handleConfirm }
                color = "error"
                variant = "contained" > Delete < /Button> < /
                DialogActions > <
                    /Dialog>

                { /* QR Code Dialog */ } <
                Dialog open = { showQR }
                onClose = {
                    () => setShowQR(false)
                }
                maxWidth = "xs"
                fullWidth >
                    <
                    DialogTitle > QR Code
                for OTP < /DialogTitle> <
                DialogContent sx = {
                        { display: 'flex', flexDirection: 'column', alignItems: 'center', py: 3 }
                    } >
                    <
                    Avatar
                sx = {
                        {
                            width: 200,
                            height: 200,
                            bgcolor: 'white',
                            border: '2px solid #667eea',
                        }
                    } >
                    <
                    Typography variant = "h3"
                sx = {
                        { fontFamily: 'monospace' }
                    } > { otp.otp } <
                    /Typography> < /
                Avatar > <
                    Typography variant = "caption"
                color = "textSecondary"
                sx = {
                        { mt: 2 }
                    } >
                    Scan this QR code to use the OTP <
                    /Typography> < /
                DialogContent > <
                    DialogActions >
                    <
                    Button onClick = {
                        () => setShowQR(false)
                    } > Close < /Button> <
                Button
                variant = "contained"
                startIcon = { < ContentCopy / > }
                onClick = {
                        () => {
                            handleCopy();
                            setShowQR(false);
                        }
                    } >
                    Copy OTP <
                    /Button> < /
                DialogActions > <
                    /Dialog>

                { /* Snackbar */ } <
                Snackbar
                open = { snackbar.open }
                autoHideDuration = { 3000 }
                onClose = { handleCloseSnackbar }
                anchorOrigin = {
                        { vertical: 'bottom', horizontal: 'center' }
                    } >
                    <
                    Alert onClose = { handleCloseSnackbar }
                severity = { snackbar.severity }
                variant = "filled" > { snackbar.message } <
                    /Alert> < /
                Snackbar > <
                    />
            );
        };

        export default OTPCard;