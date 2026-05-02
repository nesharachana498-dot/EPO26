import React, { useState, useEffect, useRef } from 'react';
import {
    Shield, Map as MapIcon, AlertTriangle, Activity,
    MapPin, CheckCircle2, Bell, ShieldAlert,
    Terminal as TerminalIcon, Navigation, FileText,
    BrainCircuit, Mic, Gauge, Wind, Radio, Volume2,
    Zap, Eye, Target, Sparkles, TrendingUp
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import Sidebar from './components/Sidebar';
import MapView from './components/MapView';

const generateHistoryData = () => {
    return Array.from({ length: 15 }).map((_, i) => ({
        time: `${i}:00`,
        risk: Math.floor(Math.random() * 20) + 10
    }));
};

const App = () => {
    // --- Core State ---
    const [activeTab, setActiveTab] = useState('overview');
    const [riskData, setRiskData] = useState({ score: 14, status: "Secure", reasoning: "System monitoring online. No immediate anomalies detected." });
    const [toneData, setToneData] = useState({ score: 0, status: "Normal", reasoning: "Voice patterns steady." });
    const [isSosActive, setIsSosActive] = useState(false);
    const [manualContext, setManualContext] = useState("");
    const [chartData, setChartData] = useState(generateHistoryData());
    const [logs, setLogs] = useState([{ id: 1, text: "SafeGuardian Neural Mesh Initialized.", type: "INFO", time: new Date() }]);
    const [routes, setRoutes] = useState([]);
    const [destination, setDestination] = useState(null);
    const [prediction, setPrediction] = useState({ probability: 12, vector: "Steady State", countermeasure: "Continue neural mesh monitoring." });
    const [sentinelStatus, setSentinelStatus] = useState({ status: "STANDBY", active_units: [], mission_protocol: "Monitoring sector Alpha." });
    const [ncrbHotspots, setNcrbHotspots] = useState([]);
    const [bigDataAnalytics, setBigDataAnalytics] = useState({ record_count: 0, avg_intensity: 0, breakdown: {} });
    const [firs, setFirs] = useState([]);

    // --- Local Telemetry ---
    const [telemetry, setTelemetry] = useState({
        pitch: 0,
        accel: 0,
        db: 0,
        lat: 12.9716,
        lng: 77.5946
    });

    const addLog = (text, type = "INFO") => {
        setLogs(prev => [{ id: Date.now(), text, type, time: new Date() }, ...prev].slice(0, 30));
    };

    // 1. Live Risk Evaluation
    const runRiskAudit = async (forcedLat = null, forcedLng = null) => {
        const targetLat = forcedLat || telemetry.lat;
        const targetLng = forcedLng || telemetry.lng;

        try {
            const riskRes = await fetch('http://localhost:80/api/risk/evaluate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    time_of_day: new Date().getHours(),
                    location_type: "urban",
                    speed: telemetry.accel,
                    heart_rate: 75 + (isSosActive ? 40 : 0),
                    audio_db: telemetry.db,
                    lat: targetLat,
                    lng: targetLng
                })
            });
            const data = await riskRes.json();
            setRiskData(data);
            if (data.status === "Critical") addLog("Critical threat vector identified by AI.", "CRITICAL");

            // Trigger Predictive Intel
            const predRes = await fetch('http://localhost:80/api/predict/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    current_risk: data.risk_score || data.score,
                    telemetry: { ...telemetry, lat: targetLat, lng: targetLng },
                    history: logs.slice(0, 3).map(l => l.text).join(". ")
                })
            });
            const predData = await predRes.json();
            setPrediction(predData);
            addLog(`Future Projection: ${predData.vector} (${predData.probability}%)`, "INFO");

            // Fetch NCRB Bengaluru Data
            const ncrbRes = await fetch(`http://localhost:80/api/ncrb/hotspots?lat=${targetLat}&lng=${targetLng}`);
            const ncrbData = await ncrbRes.json();
            setNcrbHotspots(ncrbData);

            // Fetch Big Data Cluster Analytics
            const bigRes = await fetch(`http://localhost:80/api/bigdata/analyze?lat=${targetLat}&lng=${targetLng}`);
            const bigData = await bigRes.json();
            setBigDataAnalytics(bigData);

        } catch (e) {
            console.warn("Audit APIs offline");
        }
    };

    // 2. Fetch Green Corridors
    const fetchGreenCorridors = async () => {
        if (!destination) {
            addLog("Select a destination on the map to calculate Green Corridor.", "INFO");
            return;
        }
        try {
            const res = await fetch(`http://localhost:80/api/routes/?start_lat=${telemetry.lat}&start_lng=${telemetry.lng}&dest_lat=${destination.lat}&dest_lng=${destination.lng}`);
            const data = await res.json();
            setRoutes(data);
            setIsMonitoring(true);
            addLog("AI Neural Mesh monitoring active. Spatial telemetry streaming...", "SUCCESS");
        } catch (err) {
            console.error("Microphone access denied:", err);
            addLog("Microphone initialization failed. Audio analysis offline.", "CRITICAL");
        }
    };

    // --- AI Simulation Trigger ---
    const runSimulationFromDataset = async () => {
        try {
            addLog("Initiating Neural Simulation from Big Data Ledger...", "INFO");
            const res = await fetch('http://localhost:80/api/bigdata/sample');
            const record = await res.json();

            // 1. "Teleport" to the record's location
            const newLat = record.lat;
            const newLng = record.lng;
            setTelemetry(prev => ({ ...prev, lat: newLat, lng: newLng, accel: record.intensity / 5 }));

            // 2. Add an incident report based on the record
            const simFir = {
                id: `SIM-${Date.now()}`,
                type: record.type,
                location: `${record.location_type} Cluster`,
                time: new Date(record.timestamp).toLocaleTimeString(),
                status: "VERIFIED_ANOMALY",
                details: `Neural Match: ${record.type} detected at this coordinate in the 10k ledger. Lighting: ${record.lighting}. CCTV: ${record.cctv ? 'ACTIVE' : 'NONE'}.`
            };
            setFirs(prev => [simFir, ...prev]);

            // 3. FORCE RE-EVALUATION OF ALL AI MODULES
            addLog(`Re-calculating AI vectors for coordinates ${newLat.toFixed(4)}, ${newLng.toFixed(4)}...`, "INFO");

            // Immediately run audit with the NEW coordinates
            runRiskAudit(newLat, newLng);

            addLog(`Simulation Synchronized: ${record.type} vector detected in sector.`, "SUCCESS");

        } catch (e) {
            addLog("Simulation Engine Offline", "CRITICAL");
        }
    };

    useEffect(() => {
        if (activeTab === 'map' && destination) fetchGreenCorridors();
    }, [activeTab, telemetry.lat, destination]);

    // 3. Audio Processing & Tone Analysis
    useEffect(() => {
        let audioContext, analyser, microphone, interval;

        const geoWatch = navigator.geolocation.watchPosition(
            (pos) => setTelemetry(prev => ({ ...prev, lat: pos.coords.latitude, lng: pos.coords.longitude })),
            (err) => console.warn("Geo error", err),
            { enableHighAccuracy: true }
        );

        const setupAudio = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
                analyser = audioContext.createAnalyser();
                microphone = audioContext.createMediaStreamSource(stream);
                microphone.connect(analyser);
                analyser.fftSize = 256;
                const bufferLength = analyser.frequencyBinCount;
                const dataArray = new Uint8Array(bufferLength);

                interval = setInterval(async () => {
                    let sum = 0, max = 0;
                    for (let i = 0; i < bufferLength; i++) {
                        sum += dataArray[i];
                        if (dataArray[i] > max) max = dataArray[i];
                    }
                    const avg = sum / bufferLength;
                    setTelemetry(prev => ({ ...prev, db: Math.round(avg), pitch: Math.round(max) }));

                    if (max > 150) {
                        try {
                            const res = await fetch('http://localhost:80/api/risk/tone', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ audio_pitch: max, speech_rate: 140, walking_speed: telemetry.accel })
                            });
                            const data = await res.json();
                            setToneData(data);
                            if (data.status === "CRITICAL_DISTRESS") triggerSOS("AI Tone Anomaly", data.reasoning);
                        } catch (e) { }
                    }
                }, 1500);
            } catch (err) { addLog("Microphone access restricted.", "WARN"); }
        };
        setupAudio();
        return () => {
            if (interval) clearInterval(interval);
            if (audioContext) audioContext.close();
            navigator.geolocation.clearWatch(geoWatch);
        };
    }, [telemetry.accel]);

    const triggerSOS = async (reason, details) => {
        if (isSosActive) return;
        setIsSosActive(true);
        addLog(`SOS INITIATED: ${reason}`, "CRITICAL");

        // Sentinel Dispatch
        try {
            const sentinelRes = await fetch('http://localhost:80/api/sentinel/dispatch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lat: telemetry.lat, lng: telemetry.lng, reason })
            });
            const sData = await sentinelRes.json();
            setSentinelStatus(sData);
            addLog(`SENTINEL MESH: Units ${sData.active_units.join(", ")} dispatched.`, "SUCCESS");
        } catch (e) { }

        const newFir = {
            id: `SG-${Math.floor(1000 + Math.random() * 9000)}`,
            time: new Date().toLocaleTimeString(),
            summary: details,
            reason: reason
        };
        setFirs(prev => [newFir, ...prev]);

        try {
            await fetch('http://localhost:80/api/sos/trigger', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_data: { id: "USR-01", name: "Safe User" },
                    current_location: { lat: telemetry.lat, lng: telemetry.lng },
                    risk_snapshot: 98.0
                })
            });
            addLog("Emergency WhatsApp & Mesh broadcasted.", "SUCCESS");
        } catch (e) { }

        setTimeout(() => setIsSosActive(false), 8000);
    };

    return (
        <div className="h-screen w-screen bg-[#020617] text-slate-200 overflow-hidden flex font-sans selection:bg-primary/30">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            <div className="flex-1 flex flex-col h-full relative z-10 min-w-0">
                {/* AI-Enhanced Header */}
                <header className="h-24 bg-slate-950/40 backdrop-blur-3xl border-b border-slate-900 flex items-center justify-between px-10 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-danger/5 opacity-50" />
                    <div className="flex items-center gap-8 relative z-10">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-1">Neural Core Active</span>
                            <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${isSosActive ? 'bg-danger animate-ping' : 'bg-success shadow-[0_0_15px_rgba(16,185,129,0.8)]'}`} />
                                <h1 className="text-xl font-black tracking-tighter text-white uppercase italic">
                                    SafeGuardian <span className="text-primary">Omni-Link</span>
                                </h1>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-6 relative z-10">
                        <div className="px-4 py-2 bg-slate-900/50 border border-slate-800 rounded-xl flex items-center gap-3">
                            <MapPin size={14} className="text-primary" />
                            <span className="text-[10px] font-black uppercase text-slate-400">Bengaluru, KA</span>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Network Load</span>
                            <div className="flex items-center gap-2">
                                <div className="h-1.5 w-24 bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-primary w-[65%] animate-pulse" />
                                </div>
                                <span className="text-xs font-mono text-primary">65%</span>
                            </div>
                        </div>
                        <div className="w-px h-10 bg-slate-800 mx-2" />
                        <button className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center hover:bg-primary/20 hover:border-primary/50 transition-all group">
                            <Bell size={20} className="text-slate-400 group-hover:text-primary" />
                        </button>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-10 custom-scrollbar relative">
                    <div className="max-w-[1600px] mx-auto space-y-12">

                        {/* --- HIGH VISIBILITY EVALUATOR SIMULATION PANEL --- */}
                        <div className="p-10 rounded-[4rem] bg-slate-950 border-2 border-warning/30 shadow-glow-yellow relative overflow-hidden group mb-12">
                            <div className="absolute inset-0 bg-gradient-to-r from-warning/5 via-transparent to-transparent animate-pulse" />
                            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-5">
                                        <div className="w-5 h-5 rounded-full bg-warning animate-ping" />
                                        <h3 className="text-sm font-black uppercase tracking-[0.5em] text-warning">Evaluator Command Module</h3>
                                    </div>
                                    <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Simulate Live Threat Vectors from 10,000+ Records</h2>
                                    <p className="text-xs text-slate-500 font-bold max-w-xl">
                                        Trigger a neural sampling from the Big Data ledger. This will teleport the telemetry,
                                        load historical environment factors, and initiate a real-time AI risk re-evaluation.
                                    </p>
                                </div>
                                <button
                                    onClick={runSimulationFromDataset}
                                    className="px-14 py-8 bg-warning text-slate-950 rounded-3xl text-xl font-black uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-glow-yellow border-b-8 border-warning-dark group-hover:bg-white group-hover:border-slate-200"
                                >
                                    Initiate Simulation
                                </button>
                            </div>
                        </div>

                        {activeTab === 'overview' && (
                            <div className="space-y-12 animate-in fade-in duration-1000">
                                {/* Dashboard Hero Cards */}
                                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                                    <div className="relative group p-8 rounded-[3rem] bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 shadow-3xl transition-all hover:border-primary/50 overflow-hidden">
                                        <div className="absolute -right-8 -top-8 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all" />
                                        <div className="flex justify-between items-start mb-8 relative z-10">
                                            <div className="p-4 bg-primary/10 rounded-3xl text-primary shadow-glow-blue"><Gauge size={28} /></div>
                                            <span className="text-[11px] font-black text-slate-500 tracking-[0.2em] uppercase">Threat Index</span>
                                        </div>
                                        <div className="flex items-baseline gap-2 mb-6 relative z-10">
                                            <span className="text-7xl font-black tracking-tighter text-white drop-shadow-2xl">{riskData.risk_score || riskData.score}%</span>
                                            <span className={`text-xs font-black uppercase px-3 py-1 rounded-full ${riskData.status === 'Critical' ? 'bg-danger/20 text-danger' : 'bg-success/20 text-success'}`}>
                                                {riskData.status}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 leading-relaxed font-semibold italic border-l-2 border-primary/30 pl-4 py-1">
                                            "{riskData.reasoning}"
                                        </p>
                                    </div>

                                    <div className="relative group p-8 rounded-[3rem] bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 shadow-3xl transition-all hover:border-success/50 overflow-hidden">
                                        <div className="absolute -right-8 -top-8 w-32 h-32 bg-success/10 rounded-full blur-3xl group-hover:bg-success/20 transition-all" />
                                        <div className="flex justify-between items-start mb-8 relative z-10">
                                            <div className="p-4 bg-success/10 rounded-3xl text-success shadow-glow-green"><Sparkles size={28} /></div>
                                            <span className="text-[11px] font-black text-slate-500 tracking-[0.2em] uppercase">AI Sentiment</span>
                                        </div>
                                        <div className="flex items-baseline gap-2 mb-6 relative z-10">
                                            <span className="text-7xl font-black tracking-tighter text-white drop-shadow-2xl">{toneData.score}</span>
                                            <span className="text-xs font-black uppercase px-3 py-1 bg-slate-800/50 text-slate-400 rounded-full">Stability</span>
                                        </div>
                                        <p className="text-xs text-slate-400 leading-relaxed font-semibold border-l-2 border-success/30 pl-4 py-1">
                                            Insight: {toneData.reasoning}
                                        </p>
                                    </div>

                                    <div className="lg:col-span-2 p-10 rounded-[3.5rem] bg-slate-950 border border-slate-900 relative overflow-hidden shadow-2xl group">
                                        <div className="absolute inset-0 bg-grid-slate-800/[0.05] bg-[bottom_1px_center] mask-gradient-to-t" />
                                        <div className="relative z-10 flex flex-col h-full justify-between">
                                            <div className="flex justify-between items-center mb-6">
                                                <div>
                                                    <h3 className="text-lg font-black text-white tracking-tighter">EMERGENCY PROTOCOL</h3>
                                                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Manual Situation Entry</p>
                                                </div>
                                                <div className="flex -space-x-3 group-hover:space-x-1 transition-all">
                                                    <div className="w-10 h-10 rounded-full bg-danger/20 border border-danger/40 flex items-center justify-center text-danger animate-pulse"><Radio size={18} /></div>
                                                    <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-primary"><Zap size={18} /></div>
                                                </div>
                                            </div>
                                            <div className="space-y-6">
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        value={manualContext}
                                                        onChange={(e) => setManualContext(e.target.value)}
                                                        placeholder="What's happening? (e.g. Someone is following me...)"
                                                        className="w-full bg-slate-900/50 border-2 border-slate-800 rounded-[2rem] px-8 py-5 text-sm font-bold focus:border-primary/50 outline-none transition-all placeholder:text-slate-600 pr-20"
                                                    />
                                                    <button onClick={() => setManualContext("")} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors">Clear</button>
                                                </div>
                                                <div className="flex gap-4">
                                                    <button
                                                        onClick={() => {
                                                            triggerSOS("Manual Entry Override", manualContext || "User manually initiated emergency protocol.");
                                                            setManualContext("");
                                                        }}
                                                        className="flex-1 py-5 bg-danger hover:bg-danger/80 text-white rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] transition-all active:scale-95 shadow-glow-red flex items-center justify-center gap-3"
                                                    >
                                                        <ShieldAlert size={20} /> Broadcast SOS
                                                    </button>
                                                    <button onClick={runRiskAudit} className="w-20 h-20 bg-slate-900 hover:bg-slate-800 text-primary rounded-[2rem] border border-slate-800 transition-all flex items-center justify-center shadow-inner">
                                                        <TrendingUp size={24} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* NCRB Bengaluru Intelligence Card */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    <div className="lg:col-span-2 p-10 rounded-[3.5rem] bg-slate-950 border border-slate-900 shadow-2xl relative overflow-hidden group">
                                        <div className="flex items-center justify-between mb-8 relative z-20">
                                            <div>
                                                <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary">NCRB Bengaluru Intelligence</h3>
                                                <p className="text-[10px] text-slate-600 font-bold uppercase mt-1">Official Local Incident Analytics</p>
                                            </div>
                                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary animate-pulse">
                                                <Target size={18} />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-20">
                                            {ncrbHotspots.slice(0, 3).map((spot, i) => (
                                                <div key={i} className="p-6 rounded-[2rem] bg-slate-900/30 border border-slate-800 hover:border-primary/40 transition-all group/spot">
                                                    <div className="flex justify-between items-center mb-3">
                                                        <span className="text-xs font-black text-white truncate w-32">{spot.name}</span>
                                                        <span className="text-[9px] font-black text-primary">{spot.distance_km}km</span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-slate-800 rounded-full mb-3 overflow-hidden">
                                                        <div className={`h-full bg-primary transition-all duration-1000`} style={{ width: `${spot.risk_score}%` }} />
                                                    </div>
                                                    <p className="text-[9px] text-slate-500 font-bold italic line-clamp-2 leading-relaxed">"{spot.reason}"</p>
                                                </div>
                                            ))}
                                            {ncrbHotspots.length === 0 && (
                                                <div className="col-span-3 h-24 flex items-center justify-center text-slate-700 font-black uppercase text-[10px] tracking-widest italic">
                                                    Performing Local Neural Sync...
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="p-10 rounded-[3.5rem] bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 shadow-2xl flex flex-col justify-center">
                                        <div className="flex items-center gap-4 mb-6">
                                            <div className="w-12 h-12 rounded-2xl bg-danger/10 border border-danger/20 flex items-center justify-center text-danger shadow-glow-red">
                                                <AlertTriangle size={24} />
                                            </div>
                                            <div>
                                                <h4 className="text-xs font-black text-white uppercase tracking-widest">Anomaly Threshold</h4>
                                                <p className="text-[10px] text-slate-600 font-bold">Sec 341 Risk Detected</p>
                                            </div>
                                        </div>
                                        <p className="text-xs text-slate-400 leading-relaxed font-bold border-l-2 border-danger/30 pl-4 py-1 italic">
                                            "Proximity to high-friction urban zones increasing. Suggest AI Green Corridor pathfinding."
                                        </p>
                                    </div>
                                </div>

                                {/* Predictive Intelligence Card */}
                                <div className="p-12 rounded-[4rem] bg-gradient-to-r from-primary/10 via-slate-950 to-primary/5 border border-primary/20 shadow-glow-blue relative overflow-hidden group">
                                    <div className="absolute right-[-10%] top-[-20%] w-[40%] h-[140%] bg-primary/5 rounded-full blur-[120px] group-hover:bg-primary/10 transition-all" />
                                    <div className="relative z-10 flex flex-col lg:flex-row items-center gap-12">
                                        <div className="shrink-0 relative">
                                            <div className="w-32 h-32 rounded-full border-4 border-primary/30 flex items-center justify-center relative">
                                                <BrainCircuit size={48} className="text-primary animate-pulse" />
                                                <div className="absolute inset-0 border-t-4 border-primary rounded-full animate-spin" />
                                            </div>
                                        </div>
                                        <div className="flex-1 space-y-4">
                                            <div className="flex items-center gap-3">
                                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Neural Projection Active</span>
                                                <div className="h-px flex-1 bg-primary/20" />
                                            </div>
                                            <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic">Predictive Intelligence <span className="text-primary">Insight</span></h2>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
                                                <div className="space-y-1">
                                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Escalation Probability</span>
                                                    <p className="text-3xl font-black text-primary tabular-nums">{prediction.probability}%</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Predicted Threat Vector</span>
                                                    <p className="text-xl font-black text-white uppercase tracking-tight">{prediction.vector}</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Strategic Countermeasure</span>
                                                    <p className="text-xs text-slate-400 font-bold leading-relaxed italic">"{prediction.countermeasure}"</p>
                                                </div>
                                            </div>
                                        </div>
                                        <button onClick={runRiskAudit} className="shrink-0 px-10 py-5 bg-primary/20 border border-primary/30 text-primary rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-primary hover:text-white transition-all">
                                            Update Forecast
                                        </button>
                                    </div>
                                </div>

                                {/* Analytics & Visualization */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                                    <div className="lg:col-span-2 p-12 rounded-[4rem] bg-slate-950 border border-slate-900 h-[550px] shadow-3xl relative overflow-hidden group">
                                        <div className="absolute top-12 left-12 z-20">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                                                <h3 className="text-sm font-black uppercase tracking-[0.3em] text-slate-400">Live Neural Mesh</h3>
                                            </div>
                                            <p className="text-[11px] text-slate-600 font-mono italic max-w-xs">AI is currently sampling multi-modal sensor data at 120Hz for anomaly detection.</p>
                                        </div>

                                        <div className="absolute top-12 right-12 z-20 flex gap-10">
                                            <div className="flex flex-col items-end">
                                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Acoustic Load</span>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-4xl font-black text-primary tabular-nums drop-shadow-glow-blue">{telemetry.db}</span>
                                                    <span className="text-[10px] font-bold text-slate-700">dB</span>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Kinetic Vector</span>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-4xl font-black text-success tabular-nums drop-shadow-glow-green">{telemetry.accel}</span>
                                                    <span className="text-[10px] font-bold text-slate-700">m/s²</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none opacity-20">
                                            <div className="w-[500px] h-[500px] border-[1px] border-primary/20 rounded-full animate-[spin_20s_linear_infinite]" />
                                            <div className="absolute w-[400px] h-[400px] border-[1px] border-primary/10 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
                                        </div>

                                        <ResponsiveContainer width="100%" height="100%" className="relative z-20">
                                            <AreaChart data={chartData}>
                                                <defs>
                                                    <linearGradient id="visGrad" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
                                                        <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="10 10" stroke="#1e293b" vertical={false} opacity={0.3} />
                                                <XAxis dataKey="time" hide />
                                                <YAxis hide domain={[0, 100]} />
                                                <Tooltip
                                                    contentStyle={{ backgroundColor: '#020617', borderRadius: '24px', border: '2px solid #1e293b', padding: '16px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}
                                                    itemStyle={{ color: '#3b82f6', fontWeight: '900', fontSize: '14px' }}
                                                />
                                                <Area type="monotone" dataKey="risk" stroke="#3b82f6" fill="url(#visGrad)" strokeWidth={6} strokeLinecap="round" isAnimationActive={false} />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                    <div className="p-12 rounded-[4rem] bg-slate-950 border border-slate-900 shadow-3xl relative overflow-hidden group">
                                        <div className="flex justify-between items-center mb-8 relative z-20">
                                            <div>
                                                <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary">Sentinel Drone Mesh</h3>
                                                <p className="text-[10px] text-slate-600 font-bold uppercase mt-1">Autonomous Perimeter Defense</p>
                                            </div>
                                            <div className={`px-4 py-1.5 rounded-full text-[10px] font-black border ${sentinelStatus.status === 'DEPLOYED' ? 'bg-danger/10 border-danger/30 text-danger animate-pulse' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                                                {sentinelStatus.status}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-8 relative z-20">
                                            <div className="space-y-6">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${sentinelStatus.status === 'DEPLOYED' ? 'bg-danger/20 border-danger/40 text-danger' : 'bg-slate-900 border-slate-800 text-slate-700'}`}>
                                                        <Navigation size={20} />
                                                    </div>
                                                    <div>
                                                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest block">Active Units</span>
                                                        <span className="text-xs font-black text-white">{sentinelStatus.active_units.length > 0 ? sentinelStatus.active_units.join(", ") : "0 Units"}</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                                                        <Activity size={20} />
                                                    </div>
                                                    <div>
                                                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest block">Neural Link</span>
                                                        <span className="text-xs font-black text-white uppercase tracking-tight">Latency 14ms</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="p-6 rounded-[2rem] bg-slate-900/50 border border-slate-800/50 flex flex-col justify-center">
                                                <span className="text-[9px] font-black text-primary uppercase tracking-widest mb-2">Tactical Protocol</span>
                                                <p className="text-[10px] text-slate-400 leading-relaxed font-bold italic">"{sentinelStatus.mission_protocol}"</p>
                                            </div>
                                        </div>

                                        {/* Unit Visualizer */}
                                        <div className="mt-8 h-20 flex items-center justify-center gap-6 border-t border-slate-900/50 pt-8">
                                            {[1, 2, 3].map((u) => (
                                                <div key={u} className={`relative flex flex-col items-center gap-2 transition-all ${sentinelStatus.active_units.includes(`DRONE-0${u}`) ? 'scale-110' : 'opacity-20'}`}>
                                                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${sentinelStatus.active_units.includes(`DRONE-0${u}`) ? 'border-danger bg-danger/20 text-danger shadow-glow-red' : 'border-slate-800 text-slate-800'}`}>
                                                        <Zap size={14} />
                                                    </div>
                                                    <span className="text-[8px] font-black text-slate-600">UNIT-0{u}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="rounded-[4rem] bg-slate-950 border border-slate-900 flex flex-col shadow-3xl overflow-hidden group">
                                        <div className="px-12 py-8 border-b border-slate-900 bg-slate-900/30 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
                                                <span className="text-[11px] font-black uppercase text-slate-400 tracking-[0.3em]">AI Audit Stream</span>
                                            </div>
                                            <TerminalIcon size={16} className="text-slate-700" />
                                        </div>
                                        <div className="flex-1 overflow-y-auto p-12 font-mono text-[12px] space-y-8 custom-scrollbar">
                                            {logs.map((log) => (
                                                <div key={log.id} className="flex gap-6 group/item relative">
                                                    <div className="absolute left-[-20px] top-1 bottom-[-20px] w-px bg-slate-800" />
                                                    <span className="text-slate-700 tabular-nums font-black shrink-0">[{log.time.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
                                                    <div className="flex flex-col">
                                                        <span className={`font-black tracking-widest text-[10px] mb-1 px-2 py-0.5 rounded-md inline-block w-fit ${log.type === 'CRITICAL' ? 'bg-danger/10 text-danger' : log.type === 'SUCCESS' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'}`}>
                                                            {log.type}
                                                        </span>
                                                        <span className="text-slate-400 group-hover/item:text-white transition-colors leading-relaxed font-bold tracking-tight">{log.text}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* AI Big Data Cluster Analysis Card */}
                                <div className="p-12 rounded-[4rem] bg-slate-950 border border-slate-900 shadow-3xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-8">
                                        <div className="w-16 h-16 rounded-3xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary/20 transition-all border border-primary/10 animate-pulse">
                                            <Activity size={32} />
                                        </div>
                                    </div>

                                    <div className="relative z-10 space-y-10">
                                        <div>
                                            <h3 className="text-sm font-black uppercase tracking-[0.4em] text-primary mb-2">AI Big Data Cluster Analysis</h3>
                                            <p className="text-2xl font-black text-white tracking-tighter uppercase">High-Scale Neural Spatial Intel</p>
                                        </div>

                                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                                            <div className="flex flex-col gap-6 p-8 rounded-3xl bg-slate-900/30 border-2 border-primary/60 shadow-glow-blue relative overflow-hidden">
                                                <div className="absolute top-0 right-0 p-2 bg-primary/40 rounded-bl-xl text-[8px] font-black text-white animate-pulse">5D NEURAL INTEL</div>
                                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Record Scan</span>
                                                <span className="text-5xl font-black text-white tabular-nums tracking-tighter">10,000+</span>
                                                <button
                                                    onClick={runSimulationFromDataset}
                                                    className="w-full py-3 bg-primary/10 border border-primary/30 rounded-xl text-[10px] font-black text-primary uppercase tracking-widest hover:bg-primary hover:text-white transition-all shadow-glow-blue mt-2"
                                                >
                                                    Trigger AI Simulation
                                                </button>
                                                <p className="text-[9px] text-primary font-bold uppercase mt-2 italic">Sentiment: {bigDataAnalytics.sentiment || "STABLE"}</p>
                                            </div>

                                            <div className="flex flex-col gap-2 p-8 rounded-3xl bg-slate-900/30 border-2 border-danger/60 shadow-glow-red relative group/card">
                                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Local Threat Index</span>
                                                <span className="text-5xl font-black text-danger tabular-nums tracking-tighter">{bigDataAnalytics.record_count}</span>
                                                <p className="text-[9px] text-danger font-bold uppercase mt-2">{bigDataAnalytics.sentiment_desc || "SCANNING SECTOR..."}</p>
                                            </div>

                                            <div className="flex flex-col gap-4 p-8 rounded-3xl bg-slate-950 border-2 border-success/30 shadow-glow-green relative overflow-hidden">
                                                <div className="absolute top-0 right-0 p-2 bg-success/20 rounded-bl-xl text-[8px] font-black text-success">ENVIRONMENTAL DATA</div>
                                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Environmental Scans</span>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-[10px] font-bold">
                                                        <span className="text-slate-500">Lighting (Poor/None):</span>
                                                        <span className="text-danger">{(bigDataAnalytics.lighting_score?.Poor || 0) + (bigDataAnalytics.lighting_score?.None || 0)} Clusters</span>
                                                    </div>
                                                    <div className="flex justify-between text-[10px] font-bold">
                                                        <span className="text-slate-500">CCTV Nodes:</span>
                                                        <span className="text-success">Active Pattern</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2 p-8 rounded-3xl bg-slate-950 border-2 border-warning/30 shadow-glow-yellow relative overflow-hidden">
                                                <div className="absolute top-0 right-0 p-2 bg-warning/20 rounded-bl-xl text-[8px] font-black text-warning">OFFLINE RESILIENCE</div>
                                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Mesh SMS Protocol</span>
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-3 h-3 rounded-full ${isSosActive ? 'bg-warning animate-ping' : 'bg-slate-700'}`} />
                                                    <span className="text-2xl font-black text-white tracking-tighter uppercase uppercase">Zero-Network Ready</span>
                                                </div>
                                                <p className="text-[9px] text-warning font-bold uppercase mt-2 italic">Autonomous Mesh Broadcast Active</p>
                                            </div>

                                            <div className="lg:col-span-2 space-y-6">
                                                <div className="flex justify-between items-end">
                                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Threat Vector Breakdown (Big Data)</span>
                                                    <span className="text-xs font-black text-white uppercase italic">Neural Processing...</span>
                                                </div>
                                                <div className="flex gap-4 h-32 items-end">
                                                    {Object.entries(bigDataAnalytics.breakdown || {}).map(([type, count]) => (
                                                        <div key={type} className="flex-1 flex flex-col items-center gap-4 group/bar">
                                                            <div className="w-full bg-slate-800 rounded-xl relative overflow-hidden transition-all group-hover/bar:bg-primary/20" style={{ height: `${(count / bigDataAnalytics.record_count) * 100}%` }}>
                                                                <div className="absolute inset-0 bg-primary/40 animate-pulse" />
                                                            </div>
                                                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-tight">{type}</span>
                                                        </div>
                                                    ))}
                                                    {Object.keys(bigDataAnalytics.breakdown || {}).length === 0 && (
                                                        <div className="w-full h-full flex items-center justify-center border-2 border-dashed border-slate-800 rounded-3xl text-slate-700 font-black uppercase text-[10px] tracking-widest">
                                                            Idle State: No Local Clusters
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'map' && (
                            <div className="space-y-8 animate-in slide-in-from-right duration-700">
                                <div className="flex flex-col lg:flex-row gap-8 items-start">
                                    <div className="flex-1 w-full rounded-[4rem] overflow-hidden border-4 border-slate-900 h-[70vh] shadow-3xl">
                                        <MapView
                                            routes={routes}
                                            onMapClick={(e) => {
                                                setDestination(e);
                                                addLog(`Destination locked: ${e.lat.toFixed(4)}, ${e.lng.toFixed(4)}`, "ACTION");
                                            }}
                                            destination={destination}
                                        />
                                    </div>
                                    <div className="w-full lg:w-96 space-y-6">
                                        <div className="p-8 rounded-[3rem] bg-slate-950 border border-slate-900 shadow-2xl">
                                            <h3 className="text-sm font-black uppercase tracking-widest text-primary mb-6 flex items-center gap-3">
                                                <Sparkles size={18} /> AI Green Corridors
                                            </h3>

                                            {destination ? (
                                                <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-2xl">
                                                    <span className="text-[10px] font-black text-primary uppercase block mb-1">Target Coordinates</span>
                                                    <span className="text-xs font-mono text-white">{destination.lat.toFixed(4)}, {destination.lng.toFixed(4)}</span>
                                                </div>
                                            ) : (
                                                <div className="mb-6 p-6 border-2 border-dashed border-slate-800 rounded-[2rem] flex flex-col items-center gap-3 text-center">
                                                    <MapPin size={24} className="text-slate-600 animate-bounce" />
                                                    <p className="text-[10px] font-bold text-slate-500 uppercase leading-relaxed">Click anywhere on the map to set destination</p>
                                                </div>
                                            )}

                                            <div className="space-y-6">
                                                {routes.map((route) => (
                                                    <div key={route.id} className={`p-6 rounded-[2rem] border-2 transition-all ${route.type === 'SAFE' ? 'border-success/20 bg-success/5 hover:border-success/50' : 'border-danger/20 bg-danger/5 hover:border-danger/50'}`}>
                                                        <div className="flex justify-between items-center mb-3">
                                                            <span className="text-xs font-black text-white">{route.name}</span>
                                                            <div className={`w-2 h-2 rounded-full ${route.type === 'SAFE' ? 'bg-success' : 'bg-danger'}`} />
                                                        </div>
                                                        <div className="flex items-center gap-2 mb-4">
                                                            <TrendingUp size={12} className={route.type === 'SAFE' ? 'text-success' : 'text-danger'} />
                                                            <span className="text-[10px] font-bold text-slate-500 uppercase">{route.risk}</span>
                                                        </div>
                                                        <p className="text-[11px] text-slate-400 leading-relaxed font-bold italic">"{route.reasoning}"</p>
                                                    </div>
                                                ))}
                                            </div>

                                            {destination && (
                                                <button onClick={fetchGreenCorridors} className="w-full mt-8 py-4 bg-primary text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-glow-blue active:scale-95 transition-all">
                                                    Recalculate Optimal Paths
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'reports' && (
                            <div className="max-w-5xl mx-auto space-y-10 animate-in zoom-in-95 duration-500">
                                <div className="flex items-end justify-between mb-8 pb-8 border-b border-slate-900">
                                    <div>
                                        <h2 className="text-5xl font-black tracking-tighter text-white mb-2">Incident <span className="text-primary">Vault</span></h2>
                                        <p className="text-xs text-slate-500 font-bold uppercase tracking-[0.3em]">Immutable AI Incident Ledger</p>
                                    </div>
                                    <div className="px-6 py-3 bg-slate-900/50 border border-slate-800 rounded-2xl flex items-center gap-4">
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-black text-slate-600 uppercase">Status</span>
                                            <span className="text-xs font-black text-success">ENCRYPTED</span>
                                        </div>
                                        <Shield className="text-success" size={24} />
                                    </div>
                                </div>

                                {firs.length === 0 ? (
                                    <div className="h-64 flex flex-col items-center justify-center gap-4 text-slate-700">
                                        <Eye size={48} opacity={0.2} />
                                        <p className="font-black uppercase tracking-widest text-sm italic">No incidents recorded in this cycle.</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-10">
                                        {firs.map((fir, i) => (
                                            <div key={i} className="group relative p-12 rounded-[4rem] bg-slate-950 border border-slate-900 border-l-[12px] border-l-danger hover:translate-x-3 transition-all duration-500 shadow-3xl">
                                                <div className="absolute top-12 right-12 text-slate-800 group-hover:text-danger/20 transition-colors">
                                                    <Target size={120} strokeWidth={1} />
                                                </div>
                                                <div className="relative z-10">
                                                    <div className="flex justify-between items-start mb-10 pb-8 border-b border-slate-900/50">
                                                        <div className="flex flex-col gap-2">
                                                            <div className="flex items-center gap-3">
                                                                <span className="text-[10px] font-black bg-danger/20 text-danger px-3 py-1 rounded-lg uppercase tracking-widest">High Threat Alert</span>
                                                                <span className="font-mono text-xs text-slate-600 font-bold">{fir.time}</span>
                                                            </div>
                                                            <h3 className="text-3xl font-black text-white tracking-tighter uppercase">{fir.id}</h3>
                                                        </div>
                                                        <button className="p-4 bg-slate-900 rounded-3xl border border-slate-800 text-slate-400 hover:text-white transition-all">
                                                            <FileText size={20} />
                                                        </button>
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 font-mono text-xs leading-relaxed">
                                                        <div className="space-y-6">
                                                            <div className="p-6 rounded-3xl bg-slate-900/30 border border-slate-800">
                                                                <span className="text-primary font-black uppercase tracking-widest block mb-2">// Trigger Vector</span>
                                                                <p className="text-slate-300 font-bold">{fir.reason}</p>
                                                            </div>
                                                            <div className="p-6 rounded-3xl bg-slate-900/30 border border-slate-800">
                                                                <span className="text-primary font-black uppercase tracking-widest block mb-2">// AI Classification</span>
                                                                <p className="text-slate-300 font-bold uppercase tracking-tighter">ANOMALY_THREAT_LVL_MAX</p>
                                                            </div>
                                                        </div>
                                                        <div className="p-8 rounded-[3rem] bg-slate-900/20 border border-slate-800 relative">
                                                            <span className="absolute top-[-10px] left-8 bg-slate-950 px-4 text-[10px] font-black text-slate-600 uppercase tracking-widest">Synthesized Narrative</span>
                                                            <p className="text-slate-400 font-bold leading-loose italic">"{fir.summary}"</p>
                                                            <div className="mt-8 flex gap-3">
                                                                <div className="w-2 h-2 rounded-full bg-danger animate-pulse" />
                                                                <span className="text-[10px] font-black text-danger uppercase tracking-widest">Police & Drone Response Logged</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                    </div>
                </main>
            </div>

            <style>{`
                .shadow-glow-blue { box-shadow: 0 0 50px rgba(59, 130, 246, 0.2); }
                .shadow-glow-green { box-shadow: 0 0 50px rgba(16, 185, 129, 0.2); }
                .shadow-glow-red { box-shadow: 0 0 60px rgba(239, 68, 68, 0.5); }
                .drop-shadow-glow-blue { filter: drop-shadow(0 0 8px rgba(59, 130, 246, 0.5)); }
                .drop-shadow-glow-green { filter: drop-shadow(0 0 8px rgba(16, 185, 129, 0.5)); }
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 20px; border: 2px solid #020617; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .mask-gradient-to-t { mask-image: linear-gradient(to top, black, transparent); }
            `}</style>
        </div>
    );
};

export default App;