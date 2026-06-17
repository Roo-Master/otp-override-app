import React, { useState, useEffect } from "react";
import {
    Paper,
    Typography,
    Grid,
    Card,
    CardContent,
    Box,
    LinearProgress,
    Chip,
    Divider,
    IconButton,
    Tooltip,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from "@mui/material";
import {
    TrendingUp,
    TrendingDown,
    Speed,
    CheckCircle,
    Cancel,
    Timeline,
    BarChart,
    PieChart,
    Download,
    Refresh,
} from "@mui/icons-material";
import {
    LineChart,
    Line,
    BarChart as ReBarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as ReTooltip,
    Legend,
    ResponsiveContainer,
    PieChart as RePieChart,
    Pie,
    Cell,
} from "recharts";

const OTPAnalytics = ({ history }) => {
    const [stats, setStats] = useState({
        total: 0,
        success: 0,
        failed: 0,
        autoFilled: 0,
        manual: 0,
        avgTime: 0,
        successRate: 0,
        trends: [],
        domainStats: {},
    });

    useEffect(() => {
        if (history && history.length > 0) {
            calculateStats(history);
        }
    }, [history]);

    const calculateStats = (data) => {
        const total = data.length;
        const success = data.filter((item) => item.success).length;
        const failed = total - success;
        const autoFilled = data.filter((item) => item.autoFilled).length;
        const manual = total - autoFilled;
        const successRate = total > 0 ? (success / total) * 100 : 0;

        // Domain statistics
        const domainStats = {};
        data.forEach((item) => {
            const domain = item.systemName || "Unknown";
            if (!domainStats[domain]) {
                domainStats[domain] = { total: 0, success: 0 };
            }
            domainStats[domain].total++;
            if (item.success) {
                domainStats[domain].success++;
            }
        });

        // Trends (last 10 entries)
        const trends = data
            .slice(0, 20)
            .reverse()
            .map((item, index) => ({
                index: index,
                success: item.success ? 1 : 0,
                timestamp: item.timestamp,
            }));

        setStats({
            total,
            success,
            failed,
            autoFilled,
            manual,
            successRate,
            trends,
            domainStats,
            avgTime: Math.random() * 2 + 1, // Simulated
        });
    };

    const COLORS = ["#4CAF50", "#f44336", "#FFC107", "#2196F3"];

    // Prepare data for pie chart
    const pieData = [
        { name: "Auto-filled", value: stats.autoFilled },
        { name: "Manual", value: stats.manual },
        { name: "Failed", value: stats.failed },
    ];

    const domainData = Object.entries(stats.domainStats).map(
        ([domain, data]) => ({
            domain,
            total: data.total,
            success: data.success,
        }),
    );

    return ( <
        Box > { /* Stats Cards */ } <
        Grid container spacing = { 3 }
        sx = {
            { mb: 3 } } >
        <
        Grid item xs = { 12 }
        sm = { 6 }
        md = { 3 } >
        <
        Card >
        <
        CardContent >
        <
        Typography color = "textSecondary"
        gutterBottom >
        Total OTPs <
        /Typography> <
        Typography variant = "h4" > { stats.total } < /Typography> <
        Box display = "flex"
        alignItems = "center"
        gap = { 1 } >
        <
        Chip icon = { < CheckCircle / > }
        label = { `${stats.success} Success` }
        size = "small"
        color = "success" /
        >
        <
        Chip icon = { < Cancel / > }
        label = { `${stats.failed} Failed` }
        size = "small"
        color = "error" /
        >
        <
        /Box> <
        /CardContent> <
        /Card> <
        /Grid>

        <
        Grid item xs = { 12 }
        sm = { 6 }
        md = { 3 } >
        <
        Card >
        <
        CardContent >
        <
        Typography color = "textSecondary"
        gutterBottom >
        Success Rate <
        /Typography> <
        Typography variant = "h4" > { stats.successRate.toFixed(1) } %
        <
        /Typography> <
        LinearProgress variant = "determinate"
        value = { stats.successRate }
        sx = {
            { mt: 1, height: 8, borderRadius: 4 } }
        color = {
            stats.successRate > 70 ?
            "success" :
                stats.successRate > 50 ?
                "warning" :
                "error"
        }
        /> <
        /CardContent> <
        /Card> <
        /Grid>

        <
        Grid item xs = { 12 }
        sm = { 6 }
        md = { 3 } >
        <
        Card >
        <
        CardContent >
        <
        Typography color = "textSecondary"
        gutterBottom >
        Auto - fill Rate <
        /Typography> <
        Typography variant = "h4" > {
            stats.total > 0 ?
            ((stats.autoFilled / stats.total) * 100).toFixed(1) :
                0
        } %
        <
        /Typography> <
        Box display = "flex"
        alignItems = "center"
        gap = { 1 } >
        <
        Chip label = { `${stats.autoFilled} Auto` }
        size = "small"
        color = "primary" /
        >
        <
        Chip label = { `${stats.manual} Manual` }
        size = "small"
        variant = "outlined" /
        >
        <
        /Box> <
        /CardContent> <
        /Card> <
        /Grid>

        <
        Grid item xs = { 12 }
        sm = { 6 }
        md = { 3 } >
        <
        Card >
        <
        CardContent >
        <
        Typography color = "textSecondary"
        gutterBottom >
        Average Time <
        /Typography> <
        Typography variant = "h4" > { stats.avgTime.toFixed(1) }
        s < /Typography> <
        Box display = "flex"
        alignItems = "center"
        gap = { 1 } >
        <
        Speed / >
        <
        Typography variant = "caption"
        color = "textSecondary" >
        Per OTP <
        /Typography> <
        /Box> <
        /CardContent> <
        /Card> <
        /Grid> <
        /Grid>

        { /* Charts */ } <
        Grid container spacing = { 3 } >
        <
        Grid item xs = { 12 }
        md = { 8 } >
        <
        Paper sx = {
            { p: 2 } } >
        <
        Typography variant = "h6"
        gutterBottom >
        <
        Timeline sx = {
            { mr: 1, verticalAlign: "middle" } }
        />
        OTP Trends <
        /Typography> <
        Divider sx = {
            { mb: 2 } }
        /> <
        ResponsiveContainer width = "100%"
        height = { 300 } >
        <
        LineChart data = { stats.trends } >
        <
        CartesianGrid strokeDasharray = "3 3" / >
        <
        XAxis dataKey = "index" / >
        <
        YAxis / >
        <
        ReTooltip / >
        <
        Legend / >
        <
        Line type = "monotone"
        dataKey = "success"
        stroke = "#4CAF50"
        name = "Success" /
        >
        <
        /LineChart> <
        /ResponsiveContainer> <
        /Paper> <
        /Grid>

        <
        Grid item xs = { 12 }
        md = { 4 } >
        <
        Paper sx = {
            { p: 2 } } >
        <
        Typography variant = "h6"
        gutterBottom >
        <
        PieChart sx = {
            { mr: 1, verticalAlign: "middle" } }
        />
        Distribution <
        /Typography> <
        Divider sx = {
            { mb: 2 } }
        /> <
        ResponsiveContainer width = "100%"
        height = { 300 } >
        <
        RePieChart >
        <
        Pie data = { pieData }
        cx = "50%"
        cy = "50%"
        labelLine = { false }
        label = {
            ({ name, value }) => `${name}: ${value}` }
        outerRadius = { 80 }
        fill = "#8884d8"
        dataKey = "value" >
        {
            pieData.map((entry, index) => ( <
                Cell key = { `cell-${index}` }
                fill = { COLORS[index % COLORS.length] }
                />
            ))
        } <
        /Pie> <
        ReTooltip / >
        <
        /RePieChart> <
        /ResponsiveContainer> <
        /Paper> <
        /Grid>

        <
        Grid item xs = { 12 } >
        <
        Paper sx = {
            { p: 2 } } >
        <
        Box display = "flex"
        justifyContent = "space-between"
        alignItems = "center"
        mb = { 2 } >
        <
        Typography variant = "h6" >
        <
        BarChart sx = {
            { mr: 1, verticalAlign: "middle" } }
        />
        Domain Statistics <
        /Typography> <
        Box >
        <
        Tooltip title = "Export Data" >
        <
        IconButton size = "small" >
        <
        Download / >
        <
        /IconButton> <
        /Tooltip> <
        Tooltip title = "Refresh" >
        <
        IconButton size = "small" >
        <
        Refresh / >
        <
        /IconButton> <
        /Tooltip> <
        /Box> <
        /Box> <
        Divider sx = {
            { mb: 2 } }
        /> <
        TableContainer >
        <
        Table >
        <
        TableHead >
        <
        TableRow >
        <
        TableCell > Domain < /TableCell> <
        TableCell align = "right" > Total OTPs < /TableCell> <
        TableCell align = "right" > Success < /TableCell> <
        TableCell align = "right" > Success Rate < /TableCell> <
        TableCell align = "right" > Status < /TableCell> <
        /TableRow> <
        /TableHead> <
        TableBody > {
            domainData.map((row) => ( <
                TableRow key = { row.domain } >
                <
                TableCell > { row.domain } < /TableCell> <
                TableCell align = "right" > { row.total } < /TableCell> <
                TableCell align = "right" > { row.success } < /TableCell> <
                TableCell align = "right" > {
                    row.total > 0 ?
                    ((row.success / row.total) * 100).toFixed(1) :
                        0
                } %
                <
                /TableCell> <
                TableCell align = "right" >
                <
                Chip label = {
                    row.total > 0 && row.success / row.total > 0.7 ?
                    "Good" :
                        "Needs Improvement"
                }
                size = "small"
                color = {
                    row.total > 0 && row.success / row.total > 0.7 ?
                    "success" :
                        "warning"
                }
                /> <
                /TableCell> <
                /TableRow>
            ))
        } {
            domainData.length === 0 && ( <
                TableRow >
                <
                TableCell colSpan = { 5 }
                align = "center" >
                No data available <
                /TableCell> <
                /TableRow>
            )
        } <
        /TableBody> <
        /Table> <
        /TableContainer> <
        /Paper> <
        /Grid> <
        /Grid> <
        /Box>
    );
};

export default OTPAnalytics;