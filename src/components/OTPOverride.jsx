import React, { useState, useEffect, useRef } from 'react';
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
    Divider,
    Stack,
    Switch,
    FormControlLabel,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Badge,
    Avatar,
    Tabs,
    Tab,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    LinearProgress,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    CircularProgress,
} from '@mui/material';
import {
    Add,
    Delete,
    Refresh,
    ContentCopy,
    CheckCircle,
    Cancel,
    Link,
    Security,
    History,
    Settings,
    PlayArrow,
    Fingerprint,
    Timer,
    AutoAwesome,
    Storage,
    Verified,
    Warning,
    Check,
    Close,
    OpenInNew,
    Input,
    Webhook,
    Search,
} from '@mui/icons-material';

// ============================================
// OTP AUTO-DETECTION & OVERRIDE ENGINE
// ============================================
class OTPAutoOverrideEngine {
    constructor() {
        this.activeOverrides = [];
        this.detectedFields = [];
        this.otpHistory = [];
        this.autoFillEnabled = true;
        this.listeners = [];
    }

    // Detect OTP input fields in the DOM
    detectOTPFields(container = document) {
        const selectors = [
            'input[type="text"]',
            'input[type="tel"]',
            'input[type="number"]',
            'input[type="password"]',
            'input[autocomplete="one-time-code"]',
            'input[autocomplete="otp"]',
            'input[name*="otp" i]',
            'input[name*="code" i]',
            'input[name*="token" i]',
            'input[name*="verification" i]',
            'input[placeholder*="OTP" i]',
            'input[placeholder*="code" i]',
            'input[placeholder*="token" i]',
            'input[placeholder*="verification" i]',
            'input[pattern*="[0-9]{4,6}" i]',
            'input[maxlength="4"]',
            'input[maxlength="6"]',
            'input[maxlength="8"]',
            'input[class*="otp" i]',
            'input[class*="code" i]',
            'input[class*="token" i]',
            'div[class*="otp" i] input',
            'div[class*="code" i] input',
            'div[class*="verification" i] input',
            '.otp-input',
            '.code-input',
            '.verification-code',
            '#otp',
            '#code',
            '#verification-code',
        ];

        const fields = [];
        const elements = container.querySelectorAll(selectors.join(','));

        elements.forEach(element => {
            if (element.tagName === 'INPUT') {
                const fieldInfo = {
                    element: element,
                    type: element.type || 'text',
                    maxLength: element.maxLength || 0,
                    placeholder: element.placeholder || '',
                    name: element.name || '',
                    id: element.id || '',
                    className: element.className || '',
                    autocomplete: element.autocomplete || '',
                    detected: true,
                };
                fields.push(fieldInfo);
                this.detectedFields.push(fieldInfo);
            }
        });

        return fields;
    }

    // Auto-fill OTP into detected fields
    autoFillOTP(otp, container = document) {
        if (!this.autoFillEnabled) return false;

        const fields = this.detectOTPFields(container);
        let filled = 0;

        fields.forEach(field => {
            const input = field.element;
            if (input && !input.disabled && !input.readOnly) {
                const otpLength = otp.replace(/\s/g, '').length;
                if (input.maxLength === 0 || input.maxLength >= otpLength) {
                    // Set value directly
                    input.value = otp;

                    // Trigger events for React/Vue/Angular
                    const events = ['input', 'change', 'blur', 'keyup'];
                    events.forEach(eventType => {
                        const event = new Event(eventType, { bubbles: true });
                        input.dispatchEvent(event);
                    });

                    // For React specifically
                    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
                        window.HTMLInputElement.prototype,
                        'value'
                    );

                    if (nativeInputValueSetter && nativeInputValueSetter.set) {
                        nativeInputValueSetter.set.call(input, otp);
                        input.dispatchEvent(new Event('input', { bubbles: true }));
                    }

                    filled++;
                }
            }
        });

        if (filled > 0) {
            this.addToHistory(otp, 'auto-filled', true);
        }

        return filled > 0;
    }

    // Add to history
    addToHistory(otp, method = 'manual', success = true) {
        this.otpHistory.unshift({
            id: Date.now(),
            otp: otp,
            method: method,
            success: success,
            timestamp: new Date().toLocaleString(),
            autoFilled: method === 'auto-filled',
        });
        if (this.otpHistory.length > 100) {
            this.otpHistory = this.otpHistory.slice(0, 100);
        }
        this.notifyListeners('historyUpdated', this.otpHistory);
    }

    // Get history
    getHistory() {
        return this.otpHistory;
    }

    // Clear history
    clearHistory() {
        this.otpHistory = [];
        this.notifyListeners('historyUpdated', this.otpHistory);
    }

    // Add listener
    addListener(callback) {
        this.listeners.push(callback);
    }

    // Notify listeners
    notifyListeners(event, data) {
        this.listeners.forEach(callback => callback(event, data));
    }

    // Get detected fields
    getDetectedFields() {
        return this.detectedFields;
    }

    // Clear detected fields
    clearDetectedFields() {
        this.detectedFields = [];
    }

    // Enable/disable auto-fill
    setAutoFillEnabled(enabled) {
        this.autoFillEnabled = enabled;
    }

    // Generate and auto-fill OTP
    generateAndAutoFill(options = {}) {
        const {
            length = 6,
                type = 'numeric',
                container = document,
                systemName = 'Unknown',
        } = options;

        // Generate OTP
        const digits = '0123456789';
        let otp = '';
        const array = new Uint32Array(length);
        crypto.getRandomValues(array);
        for (let i = 0; i < length; i++) {
            otp += digits[array[i] % 10];
        }

        // Auto-fill
        const success = this.autoFillOTP(otp, container);
        this.addToHistory(otp, success ? 'auto-filled' : 'generated', success);

        return { otp, success, fields: this.detectedFields };
    }
}

// ============================================
// OTP AUTO OVERRIDE COMPONENT
// ============================================
const OTPOverride = () => {
    const [engine] = useState(() => new OTPAutoOverrideEngine());
    const [activeTab, setActiveTab] = useState(0);
    const [targetUrl, setTargetUrl] = useState('');
    const [generatedOTP, setGeneratedOTP] = useState('');
    const [detectedFields, setDetectedFields] = useState([]);
    const [history, setHistory] = useState([]);
    const [autoFillEnabled, setAutoFillEnabled] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [showIframe, setShowIframe] = useState(false);
    const [iframeUrl, setIframeUrl] = useState('');
    const iframeRef = useRef(null);
    const [otpOptions, setOtpOptions] = useState({
        length: 6,
        type: 'numeric',
        systemName: '',
    });
    const [activeOverrides, setActiveOverrides] = useState([]);
    const [isScanning, setIsScanning] = useState(false);

    // Load data on mount
    useEffect(() => {
        setHistory(engine.getHistory());
        engine.addListener((event, data) => {
            if (event === 'historyUpdated') {
                setHistory(data);
            }
        });
    }, []);

    // Detect fields in current page
    const detectFields = () => {
        setIsScanning(true);
        setTimeout(() => {
            const fields = engine.detectOTPFields();
            setDetectedFields(fields);
            showSnackbar(`Detected ${fields.length} OTP field(s)`, 'success');
            setIsScanning(false);
        }, 500);
    };

    // Generate and auto-fill OTP
    const handleGenerateAndFill = () => {
        setIsLoading(true);
        setTimeout(() => {
            const result = engine.generateAndAutoFill({
                length: otpOptions.length,
                type: otpOptions.type,
                systemName: otpOptions.systemName || targetUrl || 'Current Page',
            });

            setGeneratedOTP(result.otp);
            setDetectedFields(result.fields);
            setHistory(engine.getHistory());

            if (result.success) {
                showSnackbar(`OTP ${result.otp} auto-filled into ${result.fields.length} field(s)`, 'success');
            } else {
                showSnackbar('OTP generated but no fields found to fill', 'warning');
            }

            setIsLoading(false);
        }, 500);
    };

    // Manual fill OTP into fields
    const handleManualFill = (otp) => {
        const success = engine.autoFillOTP(otp);
        if (success) {
            engine.addToHistory(otp, 'manual-fill', true);
            setHistory(engine.getHistory());
            showSnackbar('OTP filled successfully', 'success');
        } else {
            showSnackbar('No OTP fields found', 'error');
        }
    };

    // Copy OTP
    const handleCopyOTP = (otp) => {
        navigator.clipboard.writeText(otp).then(() => {
            showSnackbar('OTP copied to clipboard!', 'success');
        }).catch(() => {
            showSnackbar('Failed to copy OTP', 'error');
        });
    };

    // Clear history
    const handleClearHistory = () => {
        engine.clearHistory();
        setHistory([]);
        showSnackbar('History cleared', 'info');
    };

    // Show snackbar
    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({...snackbar, open: false });
    };

    // Load URL in iframe
    const handleLoadUrl = () => {
        if (!targetUrl) {
            showSnackbar('Please enter a URL', 'error');
            return;
        }
        try {
            new URL(targetUrl);
            setIframeUrl(targetUrl);
            setShowIframe(true);
            showSnackbar('Loading URL in iframe...', 'info');
        } catch {
            showSnackbar('Invalid URL format', 'error');
        }
    };

    // Handle iframe load
    const handleIframeLoad = () => {
        setTimeout(() => {
            try {
                if (iframeRef.current) {
                    const iframeDoc = iframeRef.current.contentDocument;
                    if (iframeDoc) {
                        const fields = engine.detectOTPFields(iframeDoc);
                        setDetectedFields(fields);
                        if (fields.length > 0) {
                            showSnackbar(`Found ${fields.length} OTP field(s) in iframe`, 'info');
                        }
                    }
                }
            } catch (e) {
                console.log('Cannot access iframe content (CORS restriction)');
            }
        }, 1000);
    };

    // Detect and fill with current page
    const handleDetectAndFillCurrent = () => {
        detectFields();
        if (detectedFields.length > 0) {
            handleGenerateAndFill();
        } else {
            showSnackbar('No OTP fields detected on this page', 'warning');
        }
    };

    return ( <
        Box sx = {
            { p: 2 }
        } > { /* Header */ } <
        Paper elevation = { 3 }
        sx = {
            {
                p: 3,
                mb: 3,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }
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
        Fingerprint sx = {
            { fontSize: 40, color: 'white' }
        }
        /> <
        Box >
        <
        Typography variant = "h4"
        color = "white"
        fontWeight = "bold" >
        Auto OTP Override <
        /Typography> <
        Typography variant = "body2"
        color = "rgba(255,255,255,0.8)" >
        Automatically detect OTP fields and override verification <
        /Typography> < /
        Box > <
        /Box> <
        Box display = "flex"
        gap = { 1 } >
        <
        Chip icon = { < Badge badgeContent = { detectedFields.length }
            color = "success" / >
        }
        label = "Fields"
        sx = {
            { bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }
        }
        /> <
        Chip icon = { < Timer / > }
        label = { `${history.length} History` }
        sx = {
            { bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }
        }
        /> < /
        Box > <
        /Box> < /
        Paper >

        { /* Quick Actions */ } <
        Paper elevation = { 2 }
        sx = {
            { p: 3, mb: 3 }
        } >
        <
        Grid container spacing = { 2 }
        alignItems = "center" >
        <
        Grid item xs = { 12 }
        md = { 4 } >
        <
        TextField fullWidth size = "small"
        label = "Target URL"
        placeholder = "https://example.com/login"
        value = { targetUrl }
        onChange = {
            (e) => setTargetUrl(e.target.value)
        }
        InputProps = {
            {
                startAdornment: < Link sx = {
                    { mr: 1, color: 'text.secondary' }
                }
                />,
            }
        }
        /> < /
        Grid > <
        Grid item xs = { 12 }
        md = { 2 } >
        <
        FormControl fullWidth size = "small" >
        <
        InputLabel > OTP Length < /InputLabel> <
        Select value = { otpOptions.length }
        label = "OTP Length"
        onChange = {
            (e) => setOtpOptions({...otpOptions, length: e.target.value })
        } > {
            [4, 6, 8, 10, 12].map(len => ( <
                MenuItem key = { len }
                value = { len } > { len }
                digits < /MenuItem>
            ))
        } <
        /Select> < /
        FormControl > <
        /Grid> <
        Grid item xs = { 12 }
        md = { 2 } >
        <
        Button fullWidth variant = "contained"
        startIcon = {
            isLoading ? < CircularProgress size = { 20 }
            color = "inherit" / > : < PlayArrow / >
        }
        onClick = { handleGenerateAndFill }
        disabled = { isLoading } > { isLoading ? 'Working...' : 'Generate & Fill' } <
        /Button> < /
        Grid > <
        Grid item xs = { 12 }
        md = { 2 } >
        <
        Button fullWidth variant = "outlined"
        startIcon = { < Search / > }
        onClick = { detectFields }
        disabled = { isScanning } > { isScanning ? 'Scanning...' : 'Detect Fields' } <
        /Button> < /
        Grid > <
        Grid item xs = { 12 }
        md = { 2 } >
        <
        Button fullWidth variant = "outlined"
        color = "info"
        startIcon = { < OpenInNew / > }
        onClick = { handleLoadUrl } >
        Load URL <
        /Button> < /
        Grid > <
        /Grid>

        { /* Auto-fill toggle */ } <
        Box mt = { 2 }
        display = "flex"
        alignItems = "center"
        gap = { 2 } >
        <
        FormControlLabel control = { <
            Switch
            checked = { autoFillEnabled }
            onChange = {
                (e) => {
                    setAutoFillEnabled(e.target.checked);
                    engine.setAutoFillEnabled(e.target.checked);
                }
            }
            />
        }
        label = "Auto-fill OTPs" /
        >
        <
        Chip label = { autoFillEnabled ? 'Active' : 'Inactive' }
        color = { autoFillEnabled ? 'success' : 'default' }
        size = "small" /
        >
        <
        Button size = "small"
        variant = "outlined"
        startIcon = { < Refresh / > }
        onClick = { handleDetectAndFillCurrent } >
        Detect Current Page <
        /Button> < /
        Box > <
        /Paper>

        { /* Generated OTP Display */ } {
            generatedOTP && ( <
                Paper elevation = { 2 }
                sx = {
                    { p: 2, mb: 3, bgcolor: 'success.light' }
                } >
                <
                Box display = "flex"
                alignItems = "center"
                justifyContent = "space-between"
                flexWrap = "wrap" >
                <
                Box >
                <
                Typography variant = "caption"
                color = "textSecondary" >
                Generated OTP <
                /Typography> <
                Typography variant = "h3"
                sx = {
                    { fontFamily: 'monospace', letterSpacing: 4 }
                } > { generatedOTP } <
                /Typography> < /
                Box > <
                Box display = "flex"
                gap = { 1 } >
                <
                Button variant = "contained"
                startIcon = { < ContentCopy / > }
                onClick = {
                    () => handleCopyOTP(generatedOTP)
                } >
                Copy <
                /Button> <
                Button variant = "outlined"
                startIcon = { < Input / > }
                onClick = {
                    () => handleManualFill(generatedOTP)
                } >
                Fill Manually <
                /Button> <
                Button variant = "outlined"
                color = "success"
                startIcon = { < AutoAwesome / > }
                onClick = { handleGenerateAndFill } >
                Regenerate <
                /Button> < /
                Box > <
                /Box> < /
                Paper >
            )
        }

        { /* Tabs */ } <
        Tabs value = { activeTab }
        onChange = {
            (e, v) => setActiveTab(v)
        }
        sx = {
            { mb: 3 }
        } >
        <
        Tab icon = { < Storage / > }
        label = "Detected Fields" / >
        <
        Tab icon = { < History / > }
        label = "History" / >
        <
        Tab icon = { < Webhook / > }
        label = "Iframe Preview" / >
        <
        Tab icon = { < Settings / > }
        label = "Settings" / >
        <
        /Tabs>

        { /* Tab Panels */ } {
            activeTab === 0 && ( <
                Paper >
                <
                Box p = { 2 } >
                <
                Typography variant = "h6"
                gutterBottom >
                <
                Input sx = {
                    { mr: 1, verticalAlign: 'middle' }
                }
                />
                Detected OTP Fields({ detectedFields.length }) <
                /Typography> <
                Divider / >
                <
                Box maxHeight = { 400 }
                overflow = "auto" > {
                    detectedFields.length > 0 ? (
                        detectedFields.map((field, index) => ( <
                            ListItem key = { index }
                            divider >
                            <
                            ListItemIcon >
                            <
                            Badge badgeContent = { index + 1 }
                            color = "primary" / >
                            <
                            /ListItemIcon> <
                            ListItemText primary = { <
                                Box display = "flex"
                                alignItems = "center"
                                gap = { 1 } >
                                <
                                Typography variant = "body2"
                                fontWeight = { 600 } > { field.id || field.name || `Field ${index + 1}` } <
                                /Typography> <
                                Chip
                                label = { field.type }
                                size = "small"
                                variant = "outlined" /
                                >
                                <
                                /Box>
                            }
                            secondary = { <
                                Box >
                                <
                                Typography variant = "caption"
                                color = "textSecondary" >
                                Placeholder: { field.placeholder || 'None' } |
                                MaxLength: { field.maxLength || 'Auto' } |
                                Autocomplete: { field.autocomplete || 'None' } <
                                /Typography> < /
                                Box >
                            }
                            /> <
                            Tooltip title = "Fill with current OTP" >
                            <
                            IconButton size = "small"
                            color = "primary"
                            onClick = {
                                () => {
                                    if (generatedOTP) {
                                        field.element.value = generatedOTP;
                                        field.element.dispatchEvent(new Event('input', { bubbles: true }));
                                        showSnackbar('Field filled successfully', 'success');
                                    }
                                }
                            }
                            disabled = {!generatedOTP } >
                            <
                            Input / >
                            <
                            /IconButton> < /
                            Tooltip > <
                            /ListItem>
                        ))
                    ) : ( <
                        Box p = { 4 }
                        textAlign = "center" >
                        <
                        Typography color = "textSecondary" >
                        No OTP fields detected.Click "Detect Fields"
                        to scan. <
                        /Typography> < /
                        Box >
                    )
                } <
                /Box> < /
                Box > <
                /Paper>
            )
        }

        {
            activeTab === 1 && ( <
                Paper >
                <
                Box p = { 2 }
                display = "flex"
                justifyContent = "space-between"
                alignItems = "center" >
                <
                Typography variant = "h6" >
                <
                History sx = {
                    { mr: 1, verticalAlign: 'middle' }
                }
                />
                OTP History({ history.length }) <
                /Typography> <
                Button size = "small"
                color = "error"
                startIcon = { < Delete / > }
                onClick = { handleClearHistory }
                disabled = { history.length === 0 } >
                Clear All <
                /Button> < /
                Box > <
                Divider / >
                <
                Box maxHeight = { 400 }
                overflow = "auto" > {
                    history.map((item) => ( <
                        ListItem key = { item.id }
                        divider >
                        <
                        ListItemIcon > {
                            item.success ? ( <
                                CheckCircle color = "success" / >
                            ) : ( <
                                Cancel color = "error" / >
                            )
                        } <
                        /ListItemIcon> <
                        ListItemText primary = { <
                            Box display = "flex"
                            alignItems = "center"
                            gap = { 1 } >
                            <
                            Typography sx = {
                                { fontFamily: 'monospace', fontWeight: 600 }
                            } > { item.otp } <
                            /Typography> <
                            Chip
                            label = { item.method || 'Manual' }
                            size = "small"
                            variant = "outlined"
                            color = { item.autoFilled ? 'success' : 'default' }
                            /> < /
                            Box >
                        }
                        secondary = { item.timestamp }
                        /> <
                        Button size = "small"
                        startIcon = { < ContentCopy / > }
                        onClick = {
                            () => handleCopyOTP(item.otp)
                        } >
                        Copy <
                        /Button> <
                        Button size = "small"
                        startIcon = { < Input / > }
                        onClick = {
                            () => handleManualFill(item.otp)
                        } >
                        Fill <
                        /Button> < /
                        ListItem >
                    ))
                } {
                    history.length === 0 && ( <
                        Box p = { 4 }
                        textAlign = "center" >
                        <
                        Typography color = "textSecondary" > No history available < /Typography> < /
                        Box >
                    )
                } <
                /Box> < /
                Paper >
            )
        }

        {
            activeTab === 2 && ( <
                    Paper sx = {
                        { p: 2 }
                    } >
                    <
                    Box display = "flex"
                    justifyContent = "space-between"
                    alignItems = "center"
                    mb = { 2 } >
                    <
                    Typography variant = "h6" >
                    <
                    OpenInNew sx = {
                        { mr: 1, verticalAlign: 'middle' }
                    }
                    />
                    Iframe Preview <
                    /Typography> {
                    iframeUrl && ( <
                        Chip label = { iframeUrl }
                        size = "small"
                        onDelete = {
                            () => setShowIframe(false)
                        }
                        />
                    )
                } <
                /Box> <
            Divider / > {
                    showIframe && iframeUrl ? ( <
                        Box ref = { iframeRef }
                        component = "iframe"
                        src = { iframeUrl }
                        sx = {
                            {
                                width: '100%',
                                height: 600,
                                border: 'none',
                                borderRadius: 2,
                                mt: 2,
                            }
                        }
                        onLoad = { handleIframeLoad }
                        sandbox = "allow-scripts allow-same-origin allow-forms" /
                        >
                    ) : ( <
                        Box p = { 4 }
                        textAlign = "center" >
                        <
                        Typography color = "textSecondary" >
                        Enter a URL in the input above and click "Load URL"
                        to preview <
                        /Typography> <
                        Typography variant = "caption"
                        color = "textSecondary" >
                        Note: Some websites may block iframe embedding <
                        /Typography> < /
                        Box >
                    )
                } <
                /Paper>
        )
    }

    {
        activeTab === 3 && ( <
            Paper sx = {
                { p: 3 }
            } >
            <
            Typography variant = "h6"
            gutterBottom >
            <
            Settings sx = {
                { mr: 1, verticalAlign: 'middle' }
            }
            />
            Override Settings <
            /Typography> <
            Divider sx = {
                { mb: 3 }
            }
            />

            <
            Grid container spacing = { 3 } >
            <
            Grid item xs = { 12 }
            md = { 6 } >
            <
            Typography variant = "subtitle2"
            gutterBottom >
            Auto - fill Behavior <
            /Typography> <
            FormControlLabel control = { <
                Switch
                checked = { autoFillEnabled }
                onChange = {
                    (e) => {
                        setAutoFillEnabled(e.target.checked);
                        engine.setAutoFillEnabled(e.target.checked);
                    }
                }
                />
            }
            label = "Enable auto-fill on detection" /
            >
            <
            FormControlLabel control = { < Switch defaultChecked / > }
            label = "Auto-detect OTP fields on page load" /
            >
            <
            FormControlLabel control = { < Switch / > }
            label = "Show notifications on auto-fill" /
            >
            <
            /Grid> <
            Grid item xs = { 12 }
            md = { 6 } >
            <
            Typography variant = "subtitle2"
            gutterBottom >
            Default OTP Settings <
            /Typography> <
            FormControl fullWidth size = "small"
            sx = {
                { mb: 2 }
            } >
            <
            InputLabel > Default OTP Type < /InputLabel> <
            Select value = { otpOptions.type }
            label = "Default OTP Type"
            onChange = {
                (e) => setOtpOptions({...otpOptions, type: e.target.value })
            } >
            <
            MenuItem value = "numeric" > Numeric < /MenuItem> <
            MenuItem value = "alphanumeric" > Alphanumeric < /MenuItem> <
            MenuItem value = "special" > Special Characters < /MenuItem> < /
            Select > <
            /FormControl> <
            FormControl fullWidth size = "small" >
            <
            InputLabel > Default Length < /InputLabel> <
            Select value = { otpOptions.length }
            label = "Default Length"
            onChange = {
                (e) => setOtpOptions({...otpOptions, length: e.target.value })
            } > {
                [4, 6, 8, 10, 12].map(len => ( <
                    MenuItem key = { len }
                    value = { len } > { len }
                    digits < /MenuItem>
                ))
            } <
            /Select> < /
            FormControl > <
            /Grid> < /
            Grid >

            <
            Divider sx = {
                { my: 3 }
            }
            />

            <
            Typography variant = "subtitle2"
            gutterBottom >
            Advanced <
            /Typography> <
            Stack direction = "row"
            spacing = { 2 } >
            <
            Button variant = "outlined"
            color = "warning"
            startIcon = { < Delete / > }
            onClick = {
                () => {
                    engine.clearDetectedFields();
                    setDetectedFields([]);
                    showSnackbar('Cleared detected fields cache', 'info');
                }
            } >
            Clear Field Cache <
            /Button> <
            Button variant = "outlined"
            color = "info"
            startIcon = { < Refresh / > }
            onClick = {
                () => {
                    detectFields();
                    showSnackbar('Rescanned for OTP fields', 'success');
                }
            } >
            Rescan Fields <
            /Button> < /
            Stack > <
            /Paper>
        )
    }

    { /* Snackbar */ } <
    Snackbar open = { snackbar.open }
    autoHideDuration = { 4000 }
    onClose = { handleCloseSnackbar }
    anchorOrigin = {
            { vertical: 'bottom', horizontal: 'right' }
        } >
        <
        Alert onClose = { handleCloseSnackbar }
    severity = { snackbar.severity }
    variant = "filled" > { snackbar.message } <
        /Alert> < /
        Snackbar > <
        /Box>
);
};

export default OTPOverride;