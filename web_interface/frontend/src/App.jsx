import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { motion, AnimatePresence, useTime, useTransform } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import {
    Shield, Activity, Target, Zap, Layout, List, PieChart,
    Play, Square, Clock, CheckCircle, AlertCircle, Server,
    Search, BarChart2, Globe, ShieldAlert, Cpu, Info,
    Terminal, Lock, Unlock, Compass, Eye, Fingerprint, Database,
    Wifi, HardDrive, Share2, Grid, Layers
} from 'lucide-react';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS, ArcElement, Tooltip, Legend,
    CategoryScale, LinearScale, BarElement, PointElement,
    LineElement, Title, Filler
} from 'chart.js';

ChartJS.register(
    ArcElement, Tooltip, Legend, CategoryScale, LinearScale,
    BarElement, PointElement, LineElement, Title, Filler
);

const API_URL = 'http://localhost:5000/api/attacks';

// --- Precise Motion Orchestration ---
const v_container = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1, delayChildren: 0.1 }
    }
};

const v_item = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100, damping: 22 } }
};

// --- Balanced Dashboard Modules ---

const ValueCounter = ({ val }) => {
    const [curr, setCurr] = useState(0);
    const target = parseFloat(val.toString().replace(/,/g, '')) || 0;

    useEffect(() => {
        let s = null;
        const dur = 1000;
        const roll = (t) => {
            if (!s) s = t;
            const p = Math.min((t - s) / dur, 1);
            const ease = 1 - Math.pow(1 - p, 4);
            setCurr(Math.floor(ease * target));
            if (p < 1) requestAnimationFrame(roll);
        };
        requestAnimationFrame(roll);
    }, [target]);

    return curr.toLocaleString();
};

const MetricVessel = ({ label, value, icon: Icon, color }) => (
    <motion.div className="metric-vessel" variants={v_item}>
        <div className="vessel-top">
            <div className="icon-badge" style={{ color: color }}>
                <Icon size={22} />
            </div>
            <div className="v-label">{label}</div>
        </div>
        <div className="v-value" style={{ marginTop: '0.5rem' }}>
            <ValueCounter val={value} />
        </div>
    </motion.div>
);

const RadarPoint = ({ p, rotation }) => {
    const opacity = useTransform(rotation, r => {
        const d = (r % 360) - (p.angle + 90);
        // Normalize d to range [0, 360)
        let diff = ((d % 360) + 360) % 360;

        // Beam leading edge is at 'r'.
        // If 'diff' is 0, the beam head is exactly on the point.
        // We fade out as the beam moves past (diff increases).

        const trailLength = 240; // Degrees of visibility trail (2 seconds at 4s rotation)
        if (diff < trailLength) {
            // Linear fade: 1.0 down to 0.1
            return 1 - (diff / trailLength) * 0.9;
        }
        return 0.1;
    });

    return (
        <motion.div
            style={{
                position: 'absolute',
                left: `calc(50% + ${Math.cos((p.angle * Math.PI) / 180) * p.distance}px)`,
                top: `calc(50% + ${Math.sin((p.angle * Math.PI) / 180) * p.distance}px)`,
                zIndex: 20,
                opacity
            }}
        >
            <motion.div
                animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                style={{ position: 'absolute', inset: -4, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.4)' }}
            />
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444', border: '2px solid white', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }} />
            <div style={{
                position: 'absolute',
                left: '16px',
                top: '-8px',
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(4px)',
                padding: '4px 8px',
                borderRadius: '4px',
                border: '1px solid #e2e8f0',
                fontSize: '0.75rem',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                color: '#1e293b',
                boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
            }}>
                {p.id} <span style={{ color: '#ef4444' }}>{p.val}</span>
            </div>
        </motion.div>
    );
};

const TacticalSyncRadar = ({ data }) => {
    const points = useMemo(() => {
        return Object.entries(data.stats.attacks_by_type)
            .filter(([k, v]) => v > 0 && k !== 'Benign')
            .map(([k, v], i, arr) => {
                const angle = (i * (360 / Math.max(arr.length, 1))) - 90;
                const distance = 90 + (v % 120);
                return { id: k, val: v, angle, distance };
            });
    }, [data.stats.attacks_by_type]);

    const time = useTime();
    const rotate = useTransform(time, [0, 4000], [0, 360], { clamp: false });

    return (
        <div style={{ position: 'relative', width: '100%', height: '390px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {/* Base Grid */}
            <div style={{ position: 'absolute', width: '360px', height: '360px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.05) 0%, transparent 70%)' }} />

            {/* Concentric Rings */}
            {[280, 200, 120, 40].map((s) => (
                <div key={s} style={{
                    position: 'absolute',
                    width: s,
                    height: s,
                    borderRadius: '50%',
                    border: '1px solid rgba(148, 163, 184, 0.4)'
                }} />
            ))}

            {/* Pulse Wave Animation */}
            <motion.div
                animate={{ scale: [0, 1.5], opacity: [0.6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeOut" }}
                style={{ position: 'absolute', width: '200px', height: '200px', borderRadius: '50%', border: '2px solid rgba(59, 130, 246, 0.3)' }}
            />

            {/* Radar Sweep Beam */}
            <motion.div
                style={{
                    rotate,
                    position: 'absolute',
                    width: '360px',
                    height: '360px',
                    borderRadius: '50%',
                    background: 'conic-gradient(from 0deg, transparent 270deg, rgba(59, 130, 246, 0.05) 300deg, rgba(59, 130, 246, 0.6) 360deg)',
                    zIndex: 10
                }}
            />

            {/* Attack Points */}
            {points.map(p => (
                <RadarPoint key={p.id} p={p} rotation={rotate} />
            ))}

            {/* Center Core */}
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--brand-glow)', position: 'absolute', border: '2px solid white', boxShadow: '0 0 10px var(--brand-glow)' }} />
        </div>
    );
};

// --- Page Views ---

const OverviewCenter = ({ data }) => {
    const metrics = [
        { label: 'Stream Volume', value: data.stats.total_traffic, icon: Activity, color: 'var(--brand-glow)' },
        { label: 'Identified Threats', value: data.stats.total_attacks, icon: Target, color: 'var(--status-danger)' },
        { label: 'Secured Traffic', value: data.stats.benign_count, icon: Shield, color: 'var(--status-success)' },
        { label: 'Blocked Hostiles', value: (data.blocked_ips ? data.blocked_ips.length : 0), icon: Lock, color: 'var(--status-danger)' }
    ];

    return (
        <motion.div variants={v_container} initial="hidden" animate="visible" exit="hidden">
            <div className="page-header">
                <motion.div variants={v_item}>
                    <h2>Command Center</h2>
                    <p>Orchestrated neural intelligence for real-time network defense.</p>
                </motion.div>
            </div>

            <div className="metrics-row">
                {metrics.map(m => <MetricVessel key={m.label} {...m} />)}
            </div>

            <div className="bento-grid">
                <motion.div className="bento-panel" variants={v_item}>
                    <div className="panel-sub">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <Compass size={18} color="var(--brand-glow)" />
                            <span style={{ fontWeight: 700 }}>Tactical Threat Scoper</span>
                        </div>
                    </div>
                    <TacticalSyncRadar data={data} />
                </motion.div>

                <motion.div className="bento-panel" variants={v_item}>
                    <div className="panel-sub">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <Grid size={18} color="var(--brand-glow)" />
                            <span style={{ fontWeight: 700 }}>Vector Composition</span>
                        </div>
                    </div>
                    <div style={{ height: '390px', padding: '3.5rem', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Doughnut
                            data={{
                                labels: Object.keys(data.stats.attacks_by_type),
                                datasets: [{
                                    data: Object.values(data.stats.attacks_by_type),
                                    backgroundColor: ['#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6'],
                                    borderWidth: 4,
                                    borderColor: 'white',
                                    hoverOffset: 20,
                                    borderRadius: 10
                                }]
                            }}
                            options={{
                                maintainAspectRatio: false,
                                cutout: '75%',
                                plugins: { legend: { display: false } },
                                layout: {
                                    padding: 10
                                }
                            }}
                        />
                        <div style={{ position: 'absolute', top: '48%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em' }}>Threats</div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--brand-primary)', letterSpacing: '-0.05em' }}>{data.stats.total_attacks}</div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
};

const AuditLedgerView = ({ data, onUnblock }) => (
    <motion.div variants={v_container} initial="hidden" animate="visible">
        <div className="page-header">
            <motion.div variants={v_item}>
                <h2>Audit Ledger</h2>
                <p>Immutable sequential record of network behaviors and security events.</p>
            </motion.div>
            <div className="status-pill-pro" style={{ border: '1px solid #10b98150' }}>
                <div className="pulse-dot-lite p-green" />
                <span style={{ color: 'var(--status-success)' }}>STREAM_LIVE</span>
            </div>
        </div>

        <motion.div className="bento-panel" variants={v_item} style={{ padding: '0 2rem 2rem' }}>
            <div className="hide-scrollbar" style={{ maxHeight: '420px', overflowY: 'auto' }}>
                <table className="audit-ledger">
                    <thead style={{ position: 'sticky', top: 0, zIndex: 10 }}>
                        <tr>
                            <th>Temporal Marker</th>
                            <th>Origin Identifier</th>
                            <th>Threat Vector</th>
                            <th style={{ textAlign: 'right' }}>Security Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence mode="popLayout">
                            {(!data.alerts || data.alerts.length === 0) ? (
                                <motion.tr
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-dim)' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', opacity: 0.7 }}>
                                            <Search size={32} strokeWidth={1.5} />
                                            <span style={{ fontSize: '0.95rem', fontWeight: 600, letterSpacing: '0.02em' }}>NO DATA AVAILABLE</span>
                                        </div>
                                    </td>
                                </motion.tr>
                            ) : (
                                data.alerts.map((a, i) => (
                                    <motion.tr
                                        key={`${a.timestamp}-${i}`}
                                        layout
                                        initial={{ opacity: 0, scale: 0.98 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.01 }}
                                    >
                                        <td style={{ color: 'var(--text-dim)', fontWeight: 700, fontSize: '0.8rem' }}>{a.timestamp}</td>
                                        <td><code style={{ background: 'var(--bg-accent)', padding: '3px 8px', borderRadius: '6px', color: 'var(--brand-glow)', fontWeight: 800, fontSize: '0.85rem' }}>{a.src_ip}</code></td>
                                        <td><span style={{ fontWeight: 800, color: 'var(--brand-primary)', fontSize: '0.85rem' }}>{a.attack_type}</span></td>
                                        <td style={{ textAlign: 'right' }}>
                                            {a.mitigated ? (
                                                <div className="status-pill-pro" style={{ color: 'var(--status-danger)', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.2rem 0.6rem', fontSize: '0.65rem' }}>
                                                    BLOCKED
                                                </div>
                                            ) : (
                                                <div className="status-pill-pro" style={{ color: 'var(--status-warning)', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)', padding: '0.2rem 0.6rem', fontSize: '0.65rem' }}>
                                                    DETECTED
                                                </div>
                                            )}
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>
        </motion.div>

        {/* --- Blocked Hostiles Repository --- */}
        {data.blocked_ips && data.blocked_ips.length > 0 && (
            <motion.div className="bento-panel" variants={v_item} style={{ marginTop: '2rem' }}>
                <div className="panel-sub" style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Lock size={18} color="var(--status-danger)" />
                        <span style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Blocked Hostiles Repository</span>
                    </div>
                </div>
                <div style={{ padding: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                    {data.blocked_ips.map(ip => (
                        <motion.div
                            key={ip}
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="status-pill-pro"
                            style={{
                                color: 'var(--status-danger)',
                                background: 'rgba(239, 68, 68, 0.05)',
                                border: '1px solid rgba(239, 68, 68, 0.2)',
                                fontWeight: 800,
                                fontSize: '0.8rem',
                                padding: '0.5rem 0.8rem 0.5rem 1rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem'
                            }}
                        >
                            <span>{ip}</span>
                            <motion.button
                                whileHover={{ scale: 1.1, backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => onUnblock(ip)}
                                style={{
                                    border: 'none',
                                    background: 'transparent',
                                    color: 'var(--status-danger)',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '2px',
                                    borderRadius: '4px'
                                }}
                                title="Unblock IP"
                            >
                                <Unlock size={14} />
                            </motion.button>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        )}
    </motion.div>
);

const NeuralInsightsView = ({ data }) => {
    const rawMax = Math.max(...Object.values(data.stats.attacks_by_type), 50);
    const maxAttack = Math.ceil(rawMax * 1.2); // Add 20% headroom and round up

    // Generate smooth chart data
    const chartData = {
        labels: Object.keys(data.stats.attacks_by_type),
        datasets: [{
            label: 'Incident Volume',
            data: Object.values(data.stats.attacks_by_type),
            backgroundColor: [
                'rgba(59, 130, 246, 0.85)', // Blue
                'rgba(16, 185, 129, 0.85)', // Green
                'rgba(239, 68, 68, 0.85)',  // Red
                'rgba(245, 158, 11, 0.85)', // Amber
                'rgba(139, 92, 246, 0.85)'  // Purple
            ],
            borderRadius: 8,
            borderSkipped: false,
            barThickness: 'flex',
            maxBarThickness: 50
        }]
    };

    return (
        <motion.div variants={v_container} initial="hidden" animate="visible">
            <div className="page-header">
                <motion.div variants={v_item}>
                    <h2>Neural Insights</h2>
                    <p>Deep heuristic analysis and predictive vector distribution.</p>
                </motion.div>
            </div>

            <div className="bento-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {/* Chart Panel */}
                <motion.div
                    className="bento-panel"
                    variants={v_item}
                    whileHover={{ y: -5, boxShadow: '0 25px 50px -12px rgba(59, 130, 246, 0.15)' }}
                    transition={{ type: "spring", stiffness: 300 }}
                >
                    <div className="panel-sub" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700 }}>Heuristic Barometric</span>
                        <motion.div
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            <BarChart2 size={18} color="var(--brand-glow)" />
                        </motion.div>
                    </div>
                    <div className="panel-body" style={{ height: '100px' }}>
                        <Bar
                            data={chartData}
                            options={{
                                maintainAspectRatio: false,
                                responsive: true,
                                plugins: {
                                    legend: { display: false },
                                    tooltip: {
                                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                                        titleColor: '#94a3b8',
                                        bodyColor: '#f8fafc',
                                        padding: 12,
                                        cornerRadius: 8,
                                        displayColors: true,
                                        boxPadding: 4
                                    }
                                },
                                scales: {
                                    y: {
                                        beginAtZero: true,
                                        max: maxAttack,
                                        grid: { color: 'rgba(241, 245, 249, 0.05)', drawBorder: false },
                                        ticks: { color: '#64748b', font: { size: 11 } }
                                    },
                                    x: {
                                        grid: { display: false, drawBorder: false },
                                        ticks: { color: '#64748b', font: { size: 11, weight: 'bold' } }
                                    }
                                },
                                animation: {
                                    duration: 1000,
                                    easing: 'easeOutQuart',
                                    delay: (c) => c.dataIndex * 150
                                }
                            }}
                        />
                    </div>
                </motion.div>

                {/* Interactive Stream Panel */}
                <motion.div
                    className="bento-panel"
                    variants={v_item}
                    whileHover={{ y: -5, boxShadow: '0 25px 50px -12px rgba(59, 130, 246, 0.15)' }}
                    transition={{ type: "spring", stiffness: 300 }}
                >
                    <div className="panel-sub">
                        <span style={{ fontWeight: 700 }}>Active Vector Stream</span>
                    </div>
                    <div className="panel-body hide-scrollbar" style={{ padding: '1rem', height: '100px', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.0rem' }}>
                            <AnimatePresence>
                                {Object.entries(data.stats.attacks_by_type).map(([k, v], i) => (
                                    <motion.div
                                        key={k}
                                        layout
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        whileHover={{ scale: 1.02, x: 5, backgroundColor: 'rgba(59, 130, 246, 0.03)' }}
                                        style={{
                                            padding: '0.8rem',
                                            borderRadius: '12px',
                                            cursor: 'default',
                                            border: '1px solid var(--border-light)'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--brand-glow)', boxShadow: '0 0 8px var(--brand-glow)' }} />
                                                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#334155' }}>{k}</span>
                                            </div>
                                            <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--brand-glow)' }}>{v}</span>
                                        </div>

                                        <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '10px', overflow: 'hidden', position: 'relative' }}>
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${Math.min((v / maxAttack) * 100, 100)}%` }}
                                                transition={{ type: "spring", stiffness: 40, damping: 15 }}
                                                style={{ height: '100%', background: 'linear-gradient(90deg, #60a5fa 0%, #3b82f6 100%)', borderRadius: '10px' }}
                                            />
                                            {/* Shimmer Overlay */}
                                            <motion.div
                                                animate={{ x: ['-100%', '100%'] }}
                                                transition={{ duration: 1.5, repeat: Infinity, ease: "linear", delay: i * 0.2 }}
                                                style={{
                                                    position: 'absolute',
                                                    top: 0,
                                                    bottom: 0,
                                                    left: 0,
                                                    width: '50%',
                                                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
                                                    skewX: '-20deg'
                                                }}
                                            />
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
};

// --- Main App Logic ---

function App() {
    const [data, setData] = useState({
        alerts: [],
        stats: { total_traffic: 0, total_attacks: 0, benign_count: 0, attacks_by_type: {} },
        blocked_ips: [],
        is_monitoring: false
    });
    const [lastUp, setLastUp] = useState('--:--:--');
    const [isStarting, setIsStarting] = useState(false);
    const [confirmIP, setConfirmIP] = useState(null);

    const pull = async () => {
        try {
            const res = await axios.get(API_URL);
            const d = res.data;
            if (d.stats?.attacks_by_type) {
                const f = {};
                for (const [k, v] of Object.entries(d.stats.attacks_by_type)) {
                    if (k !== 'Infiltration') f[k] = v;
                }
                d.stats.attacks_by_type = f;
                d.stats.total_attacks = Object.values(f).reduce((a, b) => a + b, 0);
                d.stats.total_traffic = d.stats.benign_count + d.stats.total_attacks;
            }
            if (d.alerts) d.alerts = d.alerts.filter(x => x.attack_type !== 'Infiltration');

            setData(d);
            setLastUp(new Date().toLocaleTimeString());
        } catch (e) { console.warn("Link lag."); }
    };

    useEffect(() => {
        pull();
        const tick = setInterval(pull, 2000);
        return () => clearInterval(tick);
    }, []);


    const handleMonitorToggle = async () => {
        setIsStarting(true);
        try {
            const endpoint = data.is_monitoring ? 'stop' : 'start';
            const res = await axios.post(`http://localhost:5000/api/monitor/${endpoint}`);

            if (res.data.status === 'error') {
                alert(`Security Core Error: ${res.data.message}`);
            }

            setTimeout(pull, 1000);
        } catch (e) {
            const errorMsg = e.response?.data?.message || "Sync connection timeout.";
            alert(`Link Error: ${errorMsg}`);
            console.error("Monitor toggle failed", e);
        } finally {
            setIsStarting(false);
        }
    };

    const handleUnblock = async (ip) => {
        if (!ip) return;
        setConfirmIP(null);
        try {
            const res = await axios.post('http://localhost:5000/api/unblock', { ip });
            if (res.data.status === 'success') {
                pull(); // Refresh data to update the list
            } else {
                alert(`Security Core: ${res.data.message}`);
            }
        } catch (e) {
            const serverMsg = e.response?.data?.message;
            if (serverMsg) {
                alert(`Security Core: ${serverMsg}`);
            } else {
                alert("Failed to reach Security Core. Ensure the backend is running as Administrator.");
            }
            console.error("Unblock transition failed", e);
        }
    };

    return (
        <Router>
            <div className="app-shell">
                <aside className="sidebar-anchor">
                    <div className="brand-identity">
                        <motion.div style={{ background: 'var(--brand-glow)', padding: '0.6rem', borderRadius: '12px', boxShadow: '0 8px 15px rgba(59, 130, 246, 0.2)' }}>
                            <Shield size={24} color="white" />
                        </motion.div>
                        <h1>DefendX</h1>
                    </div>

                    <nav className="navigation-stack">
                        <NavLink to="/" className={({ isActive }) => isActive ? "nav-anchor active" : "nav-anchor"}>
                            <Layout size={20} />
                            <span>Command View</span>
                        </NavLink>
                        <NavLink to="/logs" className={({ isActive }) => isActive ? "nav-anchor active" : "nav-anchor"}>
                            <Database size={20} />
                            <span>Audit Ledger</span>
                        </NavLink>
                        <NavLink to="/analytics" className={({ isActive }) => isActive ? "nav-anchor active" : "nav-anchor"}>
                            <Eye size={20} />
                            <span>Neural Insights</span>
                        </NavLink>
                    </nav>

                    <div style={{ marginTop: 'auto', padding: '1.25rem', background: 'var(--bg-accent)', borderRadius: '20px', border: '1px solid var(--border-light)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                            <div className={`pulse-dot-lite ${data.is_monitoring ? 'p-green' : 'p-red'}`} />
                            <span style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--text-soft)', letterSpacing: '0.1em' }}>{data.is_monitoring ? 'LINK_ACTIVE' : 'LINK_HALTED'}</span>
                        </div>
                        <button
                            className="btn-primary-pro"
                            style={{ width: '100%', padding: '0.85rem', opacity: isStarting ? 0.7 : 1 }}
                            onClick={handleMonitorToggle}
                            disabled={isStarting}
                        >
                            {isStarting ? (
                                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} style={{ width: '16px', height: '16px', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%' }} />
                            ) : data.is_monitoring ? (
                                <Square size={16} fill="currentColor" />
                            ) : (
                                <Play size={16} fill="currentColor" />
                            )}
                            <span>{isStarting ? 'STARTING...' : data.is_monitoring ? 'TERMINATE' : 'INITIALIZE'}</span>
                        </button>
                    </div>
                </aside>

                <main className="main-canvas">
                    <div className="content-width">
                        <header style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '2rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: 'var(--text-dim)', fontSize: '0.85rem', fontWeight: 800 }}>
                                <Clock size={16} />
                                <span>SYNC {lastUp}</span>
                            </div>

                        </header>

                        <AnimatePresence mode="wait">
                            <Routes>
                                <Route path="/" element={<OverviewCenter data={data} />} />
                                <Route path="/logs" element={<AuditLedgerView data={data} onUnblock={setConfirmIP} />} />
                                <Route path="/analytics" element={<NeuralInsightsView data={data} />} />
                            </Routes>
                        </AnimatePresence>

                        {/* --- Mitigation Confirmation Modal --- */}
                        <AnimatePresence>
                            {confirmIP && (
                                <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', inset: 0, background: 'rgba(15, 23, 41, 0.4)', backdropFilter: 'blur(8px)' }} onClick={() => setConfirmIP(null)} />
                                    <motion.div initial={{ scale: 0.9, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 10 }} className="bento-panel" style={{ width: '100%', maxWidth: '420px', position: 'relative', padding: '2.5rem', textAlign: 'center' }}>
                                        <div style={{ background: 'rgba(239, 68, 68, 0.1)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                                            <ShieldAlert size={32} color="var(--status-danger)" />
                                        </div>
                                        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--brand-primary)', marginBottom: '1rem' }}>Confirm Mitigation Override</h3>
                                        <p style={{ color: 'var(--text-soft)', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '2rem' }}>
                                            Are you sure you want to unblock <code style={{ color: 'var(--status-danger)', fontWeight: 800 }}>{confirmIP}</code>? This will immediately restore its access to the network infrastructure.
                                        </p>
                                        <div style={{ display: 'flex', gap: '1rem' }}>
                                            <button className="btn-primary-pro" style={{ flex: 1, background: 'var(--bg-accent)', color: 'var(--text-base)', border: '1px solid var(--border-light)' }} onClick={() => setConfirmIP(null)}>Cancel</button>
                                            <button className="btn-primary-pro" style={{ flex: 1, background: 'var(--status-danger)', color: 'white' }} onClick={() => handleUnblock(confirmIP)}>Unblock Source</button>
                                        </div>
                                    </motion.div>
                                </div>
                            )}
                        </AnimatePresence>


                    </div>
                </main>

            </div>
        </Router>
    );
}

export default App;
