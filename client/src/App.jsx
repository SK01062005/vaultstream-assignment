import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { 
  LayoutDashboard, FileVideo, ShieldAlert, Activity, Search, Bell, 
  Cpu, Trash2, Shield, Lock, CheckCircle, Terminal 
} from 'lucide-react';

const API_URL = 'https://vaultstream-backend.onrender.com';
const socket = io(API_URL);

// --- COMPONENT: SYSTEM BOOT (LOADING SCREEN) ---
const SystemBoot = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("INITIALIZING KERNEL...");
  
  const bootSequence = [
    "LOADING SECURITY MODULES...",
    "ESTABLISHING SECURE SOCKET LAYER...",
    "CONNECTING TO FORENSIC CLOUD...",
    "VERIFYING BIOMETRIC HASHES...",
    "SYSTEM READY."
  ];

  useEffect(() => {
    // Progress Bar Animation
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 800); // Wait bit before opening
          return 100;
        }
        return prev + 1; // Speed of loading
      });
    }, 35); // 3.5 seconds total load time

    // Text changing logic
    const msgTimer = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * bootSequence.length);
        setMessage(bootSequence[randomIndex]);
    }, 600);

    return () => { clearInterval(timer); clearInterval(msgTimer); };
  }, []);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: '#020617', color: '#3b82f6' }}>
      
      {/* 1. PULSING LOGO */}
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse" }}
        style={{ position: 'relative', marginBottom: '40px' }}
      >
        <Shield size={80} color="#3b82f6" fill="rgba(59, 130, 246, 0.2)" />
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
            <Lock size={32} color="#fff" />
        </div>
      </motion.div>

      {/* 2. MAIN TITLE */}
      <motion.h1 
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} 
        style={{ fontFamily: 'monospace', fontSize: '24px', letterSpacing: '4px', marginBottom: '8px', color: '#fff' }}
      >
        VAULTSTREAM v3.0
      </motion.h1>

      {/* 3. CHANGING TEXT */}
      <p style={{ fontFamily: 'monospace', fontSize: '12px', color: '#94a3b8', marginBottom: '24px', height: '20px' }}>
        {">"} {progress === 100 ? "ACCESS GRANTED" : message}
      </p>

      {/* 4. PROGRESS BAR */}
      <div style={{ width: '300px', height: '4px', background: '#1e293b', borderRadius: '2px', overflow: 'hidden' }}>
        <motion.div 
          style={{ height: '100%', background: '#3b82f6', boxShadow: '0 0 10px #3b82f6' }}
          animate={{ width: `${progress}%` }}
        />
      </div>

      <p style={{ marginTop: '12px', fontSize: '10px', color: '#64748b' }}>{progress}%</p>
    </div>
  );
};

// --- SUB-COMPONENTS (DASHBOARD) ---

const StatCard = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
    className="glass-card"
    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
  >
    <div>
      <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>{title}</p>
      <h2 style={{ fontSize: '32px', margin: 0, color: 'white' }}>{value}</h2>
    </div>
    <div style={{ background: `${color}20`, padding: '12px', borderRadius: '12px' }}>
      <Icon size={24} color={color} />
    </div>
  </motion.div>
);

const EvidenceGrid = ({ videos, progress, onDelete }) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
    <AnimatePresence>
      {videos.map((vid, i) => (
        <motion.div
          key={vid._id}
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: i * 0.1 }}
          className="glass-card"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <span className="status-badge" style={{ 
              background: vid.riskLevel === 'SAFE' ? '#10b98120' : '#ef444420',
              color: vid.riskLevel === 'SAFE' ? '#10b981' : '#ef4444',
              border: `1px solid ${vid.riskLevel === 'SAFE' ? '#10b981' : '#ef4444'}`
            }}>
              {vid.riskLevel}
            </span>
            <button onClick={() => onDelete(vid._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><Trash2 size={16} /></button>
          </div>

          <div style={{ borderRadius: '12px', overflow: 'hidden', height: '180px', background: '#000', position: 'relative', marginBottom: '16px' }}>
            {progress[vid._id] && progress[vid._id] < 100 ? (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
                  <Cpu color="#3b82f6" size={32} />
                </motion.div>
                <p style={{ color: '#3b82f6', marginTop: '12px', fontSize: '12px', fontFamily: 'monospace' }}>SCANNING: {progress[vid._id]}%</p>
              </div>
            ) : (
              <video src={`${API_URL}/stream/${vid.filename}`} controls style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )}
          </div>

          <div style={{ fontSize: '12px', color: '#94a3b8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span>ID: {vid.chainOfCustodyId?.slice(0, 8)}...</span>
              <span>{vid.metadata?.device || 'Unknown'}</span>
            </div>
            {vid.deepfakeScore > 50 && (
              <div style={{ background: '#ef444420', color: '#ef4444', padding: '8px', borderRadius: '6px', textAlign: 'center', fontWeight: 'bold' }}>⚠️ DEEPFAKE DETECTED</div>
            )}
          </div>
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);

const ThreatView = ({ videos }) => {
  const data = [
    { name: 'Safe', value: videos.filter(v => v.riskLevel === 'SAFE').length, color: '#10b981' },
    { name: 'Deepfake', value: videos.filter(v => v.deepfakeScore > 50).length, color: '#8b5cf6' },
    { name: 'Tampered', value: videos.filter(v => v.riskLevel === 'THREAT DETECTED' && v.deepfakeScore <= 50).length, color: '#ef4444' },
  ];
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card" style={{ height: '500px' }}>
      <h3 style={{ marginBottom: '24px' }}>Global Threat Analysis</h3>
      <ResponsiveContainer width="100%" height="90%">
        <BarChart data={data}>
          <XAxis dataKey="name" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px' }} />
          <Bar dataKey="value" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

const LogView = ({ logs }) => {
  const scrollRef = useRef(null);
  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [logs]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card" style={{ height: '600px', display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}><Activity color="#3b82f6" /> Audit Trail</h3>
      <div style={{ flex: 1, overflowY: 'auto', fontFamily: 'monospace', fontSize: '13px', color: '#10b981', background: '#020617', padding: '16px', borderRadius: '12px' }}>
        {logs.map((log, i) => (
          <div key={i} style={{ marginBottom: '8px', borderBottom: '1px solid #1e293b', paddingBottom: '4px' }}>
            <span style={{ color: '#64748b' }}>[{new Date().toLocaleTimeString()}]</span> {log}
          </div>
        ))}
        <div ref={scrollRef} />
      </div>
    </motion.div>
  );
};

// --- MAIN APP COMPONENT ---
export default function App() {
  const [isLoading, setIsLoading] = useState(true); // REPLACES AUTH STATE
  const [activeTab, setActiveTab] = useState('dashboard');
  const [videos, setVideos] = useState([]);
  const [progress, setProgress] = useState({});
  const [logs, setLogs] = useState(['System Initialized', 'Connecting to Secure Socket Layer...']);
  const [file, setFile] = useState(null);

  const fetchVideos = async () => {
    try { const res = await axios.get(`${API_URL}/videos`); setVideos(res.data); } catch (e) { console.error(e); }
  };

  useEffect(() => {
    if (!isLoading) {
      fetchVideos();
      socket.on('audit_progress', d => setProgress(p => ({...p, [d.id]: d.progress})));
      socket.on('audit_complete', (vid) => { fetchVideos(); addLog(`AUDIT COMPLETE: ${vid.filename} [Risk: ${vid.riskLevel}]`); });
      socket.on('audit_log', msg => addLog(msg));
    }
  }, [isLoading]);

  const addLog = (msg) => setLogs(prev => [...prev, msg]);
  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('video', file);
    addLog(`UPLOAD STARTED: ${file.name}`);
    await axios.post(`${API_URL}/upload`, formData);
    setFile(null);
    fetchVideos();
  };
  const handleDelete = async (id) => {
    if(!window.confirm("CONFIRM PURGE?")) return;
    await axios.delete(`${API_URL}/videos/${id}`);
    fetchVideos();
  };

  // SHOW BOOT SCREEN IF LOADING
  if (isLoading) return <SystemBoot onComplete={() => setIsLoading(false)} />;

  // SHOW DASHBOARD IF LOADED
  return (
    <div className="app-layout">
      {/* SIDEBAR */}
      <div className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
          <div style={{ position: 'relative', width: '42px', height: '42px' }}>
            <Shield size={42} color="#3b82f6" fill="rgba(59, 130, 246, 0.2)" strokeWidth={1.5} />
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}><Lock size={18} color="#e2e8f0" /></div>
          </div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '800', margin: 0, background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>VAULTSTREAM</h2>
            <span style={{ fontSize: '9px', color: '#3b82f6', letterSpacing: '2px', fontWeight: 'bold' }}>SECURE • AUDIT</span>
          </div>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Overview' },
            { id: 'evidence', icon: FileVideo, label: 'Evidence Locker' },
            { id: 'threats', icon: ShieldAlert, label: 'Threat Intel' },
            { id: 'logs', icon: Activity, label: 'System Logs' },
          ].map((item) => (
            <button
              key={item.id} onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px',
                background: activeTab === item.id ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                color: activeTab === item.id ? '#3b82f6' : '#94a3b8', border: activeTab === item.id ? '1px solid rgba(59, 130, 246, 0.2)' : 'none',
                borderRadius: '10px', cursor: 'pointer', textAlign: 'left', fontWeight: 600, transition: 'all 0.2s'
              }}
            >
              <item.icon size={20} /> {item.label}
            </button>
          ))}
        </nav>
      </div>

      {/* CONTENT */}
      <div style={{ padding: '32px', overflowY: 'auto' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>{activeTab === 'dashboard' ? 'Security Operations' : activeTab === 'evidence' ? 'Evidence Locker' : activeTab === 'threats' ? 'Threat Intelligence' : 'System Logs'}</h1>
            <p style={{ color: '#64748b' }}>System Status: <span style={{ color: '#10b981' }}>● ONLINE</span></p>
          </div>
          <div className="glass-card" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Search size={18} color="#64748b" /><input placeholder="Search Case ID..." style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none' }} />
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
              <StatCard title="TOTAL EVIDENCE" value={videos.length} icon={FileVideo} color="#3b82f6" delay={0} />
              <StatCard title="THREATS DETECTED" value={videos.filter(v => v.riskLevel === 'THREAT DETECTED').length} icon={ShieldAlert} color="#ef4444" delay={0.1} />
              <StatCard title="SYSTEM HEALTH" value="98.2%" icon={Activity} color="#10b981" delay={0.2} />
            </div>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ padding: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><h2 style={{ fontSize: '24px' }}>Secure Evidence Ingestion</h2><p style={{ color: '#94a3b8' }}>Upload video evidence for automated analysis.</p></div>
              <div>
                <input type="file" id="upload" hidden onChange={e => setFile(e.target.files[0])} />
                <label htmlFor="upload" className="btn-glow" style={{ cursor: 'pointer' }}>{file ? file.name : 'Select File'}</label>
                {file && <button onClick={handleUpload} className="btn-glow" style={{ marginLeft: '12px', background: '#10b981' }}>UPLOAD</button>}
              </div>
            </motion.div>
            <EvidenceGrid videos={videos.slice(0, 3)} progress={progress} onDelete={handleDelete} />
          </div>
        )}

        {activeTab === 'evidence' && <EvidenceGrid videos={videos} progress={progress} onDelete={handleDelete} />}
        {activeTab === 'threats' && <ThreatView videos={videos} />}
        {activeTab === 'logs' && <LogView logs={logs} />}
      </div>
    </div>
  );
}