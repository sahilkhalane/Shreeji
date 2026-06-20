import React, { useState, useEffect, useMemo } from 'react';
// Make sure to install recharts: npm install recharts
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// --- Firebase Imports ---
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot,
  query,
  doc,
  getDoc,
  deleteDoc,
  updateDoc,
  where,
  Timestamp,
  orderBy
} from 'firebase/firestore';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';

// --- YOUR FIREBASE CONFIGURATION ---
const firebaseConfig = {
  apiKey: "AIzaSyABqNvWGB6nuP6gHvCRL07db6y-UxK257w",
  authDomain: "shreeji-prints.firebaseapp.com",
  projectId: "shreeji-prints",
  storageBucket: "shreeji-prints.firebasestorage.app",
  messagingSenderId: "367632065467",
  appId: "1:367632065467:web:0c4f042576ab0bdf461a9e",
  measurementId: "G-8C75404TS5"
};

// --- Initialize Firebase ---
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// --- Reusable Components & Helpers ---
const COLORS = ['#3b82f6', '#ec4899', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444', '#64748b'];
const toTitleCase = (str) => str.replace(/_/g, ' ').replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());

const Modal = ({ isOpen, onClose, children }) => {
    if (!isOpen) return null;
    return ( <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center backdrop-blur-sm p-4"><div className="bg-slate-800 border border-slate-700 rounded-lg shadow-xl p-8 relative max-w-lg w-full"><button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white text-3xl">&times;</button>{children}</div></div> );
};

const LoginComponent = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const handleLogin = async (e) => { e.preventDefault(); setError(''); try { await signInWithEmailAndPassword(auth, email, password); } catch (err) { setError(err.message); } };
    return ( <div className="flex items-center justify-center min-h-screen bg-slate-900 text-slate-200 p-4"><div className="w-full max-w-md p-8 space-y-8 bg-slate-800/50 border border-slate-700 rounded-2xl shadow-2xl shadow-blue-500/10"><div><h1 className="text-4xl font-bold text-center text-white">Shreeji</h1><p className="mt-2 text-sm text-center text-slate-400">Sign in to access your dashboard</p></div><form className="space-y-6" onSubmit={handleLogin}><div><label className="text-sm font-bold text-slate-400 block">Email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 bg-slate-700 border border-slate-600 rounded-md mt-1 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition" placeholder="employee@factory.com" /></div><div><label className="text-sm font-bold text-slate-400 block">Password</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 bg-slate-700 border border-slate-600 rounded-md mt-1 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition" placeholder="••••••••" /></div>{error && <p className="text-red-400 text-xs text-center">{error}</p>}<div><button type="submit" className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-md transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/20">Sign In</button></div></form></div></div> );
};

// --- Owner's Dashboard Component ---
const OwnerDashboard = ({ handleLogout }) => {
    const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
    const [dailyLogs, setDailyLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [chartType, setChartType] = useState('process'); // 'process', 'master'

    useEffect(() => {
        setLoading(true);
        const startOfDay = new Date(reportDate); startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(reportDate); endOfDay.setHours(23, 59, 59, 999);
        const q = query(collection(db, "productionLogs"), where("logDate", ">=", Timestamp.fromDate(startOfDay)), where("logDate", "<=", Timestamp.fromDate(endOfDay)));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setDailyLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        });
        return () => unsubscribe();
    }, [reportDate]);

    const { processReport, processChartData, masterChartData } = useMemo(() => {
        const report = {};
        const masterTotals = {};
        dailyLogs.forEach(log => {
            const process = log.processName || 'Uncategorized';
            const master = log.masterName || 'Unknown';
            if (!report[process]) report[process] = { masters: {}, totals: {} };
            if (!report[process].masters[master]) report[process].masters[master] = [];
            report[process].masters[master].push(log);
            let logTotal = 0;
            // FIX: Use fallback empty object for metrics to prevent crash
            Object.entries(log.metrics || {}).forEach(([key, value]) => { 
                report[process].totals[key] = (report[process].totals[key] || 0) + value;
                logTotal += value;
            });
            masterTotals[master] = (masterTotals[master] || 0) + logTotal;
        });
        const processChartData = Object.entries(report).map(([processName, data]) => ({ name: processName, ...data.totals }));
        const masterChartData = Object.entries(masterTotals).map(([name, total]) => ({ name, totalProduction: total })).sort((a,b) => b.totalProduction - a.totalProduction);
        return { processReport: report, processChartData, masterChartData };
    }, [dailyLogs]);

    const allMetricKeys = useMemo(() => {
        const keys = new Set();
        processChartData.forEach(d => Object.keys(d).forEach(k => k !== 'name' && keys.add(k)));
        return Array.from(keys);
    }, [processChartData]);
    
    return (
        <div className="bg-slate-900 text-slate-200 min-h-screen">
            <header className="bg-slate-800/80 backdrop-blur-lg border-b border-slate-700 sticky top-0 z-40"><nav className="container mx-auto px-4 sm:px-6 py-4 flex justify-between items-center"><h1 className="text-xl sm:text-2xl font-bold text-white">Owner's Process Report</h1><button onClick={handleLogout} className="px-4 py-2 rounded-md font-semibold bg-red-600 hover:bg-red-500 text-white transition-colors">Logout</button></nav></header>
            <main className="container mx-auto px-4 sm:px-6 py-8">
                <div className="bg-slate-800 border border-slate-700 p-4 rounded-xl shadow-lg mb-8 flex items-center gap-4">
                    <label htmlFor="reportDate" className="font-semibold text-white">Select Report Date:</label>
                    <input type="date" id="reportDate" value={reportDate} onChange={e => setReportDate(e.target.value)} className="p-2 bg-slate-700 border border-slate-600 rounded-md"/>
                </div>
                
                <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-xl shadow-lg mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold text-white">Daily Performance Charts</h3>
                        <div className="flex gap-2 p-1 bg-slate-700 rounded-lg">
                            <button onClick={() => setChartType('process')} className={`px-3 py-1 text-sm rounded-md ${chartType === 'process' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}>By Process</button>
                            <button onClick={() => setChartType('master')} className={`px-3 py-1 text-sm rounded-md ${chartType === 'master' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}>By Master</button>
                        </div>
                    </div>
                    <div className="h-96">
                        {chartType === 'process' && (processChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={processChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" /><XAxis dataKey="name" tick={{ fill: '#9ca3af' }} /><YAxis tick={{ fill: '#9ca3af' }} /><Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} /><Legend wrapperStyle={{ color: '#9ca3af' }} />
                                    {allMetricKeys.map((key, index) => (<Bar key={key} dataKey={key} stackId="a" fill={COLORS[index % COLORS.length]} name={toTitleCase(key)} />))}
                                </BarChart>
                            </ResponsiveContainer>
                        ) : <div className="flex items-center justify-center h-full text-slate-500">No data for chart.</div>)}
                        
                        {chartType === 'master' && (masterChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={masterChartData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" /><XAxis type="number" tick={{ fill: '#9ca3af' }} /><YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af' }} width={100} /><Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} /><Legend wrapperStyle={{ color: '#9ca3af' }} />
                                    <Bar dataKey="totalProduction" fill={COLORS[0]} name="Total Production" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : <div className="flex items-center justify-center h-full text-slate-500">No data for chart.</div>)}
                    </div>
                </div>

                {loading ? <div className="text-center py-8">Loading report...</div> : Object.keys(processReport).length === 0 ? <div className="text-center py-8 bg-slate-800 rounded-xl">No data found for this date.</div> : (
                    <div className="space-y-8">
                        {Object.entries(processReport).map(([processName, data]) => {
                            const metricKeys = Object.keys(data.totals);
                            const pieData = Object.entries(data.totals).map(([name, value]) => ({ name: toTitleCase(name), value }));
                            const hasMultipleMetrics = metricKeys.length > 1;

                            return (
                                <div key={processName} className="bg-slate-800/50 border border-slate-700 p-6 rounded-xl shadow-lg">
                                    <h3 className="text-2xl font-bold text-blue-400 mb-4">{processName}</h3>
                                    <div className={`grid grid-cols-1 ${hasMultipleMetrics ? 'lg:grid-cols-3' : ''} gap-8`}>
                                        <div className={hasMultipleMetrics ? 'lg:col-span-2' : ''}>
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left min-w-[600px]">
                                                    <thead><tr className="bg-slate-700/50 border-b border-slate-600"><th className="p-3">Master</th><th className="p-3">Machine</th>{metricKeys.map(key => <th key={key} className="p-3 text-right">{toTitleCase(key)}</th>)}</tr></thead>
                                                    <tbody>
                                                        {Object.entries(data.masters).map(([masterName, logs]) => (
                                                           logs.map((log, index) => (
                                                                <tr key={log.id} className="border-b border-slate-700">
                                                                    {index === 0 && <td className="p-3 font-semibold align-top" rowSpan={logs.length}>{masterName}</td>}
                                                                    <td className="p-3">{log.machineName}</td>
                                                                    {metricKeys.map(key => <td key={key} className="p-3 text-right">{(log.metrics || {})[key]?.toLocaleString() || '0'}</td>)}
                                                                </tr>
                                                           ))
                                                        ))}
                                                    </tbody>
                                                    <tfoot><tr className="bg-slate-700 font-bold border-t-2 border-slate-600"><td className="p-3" colSpan={2}>Total</td>{metricKeys.map(key => <td key={key} className="p-3 text-right">{data.totals[key]?.toLocaleString()}</td>)}</tr></tfoot>
                                                </table>
                                            </div>
                                        </div>
                                        {hasMultipleMetrics && (
                                            <div className="flex flex-col items-center">
                                                 <h4 className="text-lg font-semibold mb-2 text-white">Metric Breakdown</h4>
                                                <div className="w-full h-64">
                                                    <ResponsiveContainer>
                                                        <PieChart>
                                                            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                                                {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                                            </Pie>
                                                            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} />
                                                        </PieChart>
                                                    </ResponsiveContainer>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
};

// --- Employee's Portal Component ---
const EmployeePortal = ({ user, handleLogout, productionLogs, masters, machines, processes }) => {
    const [view, setView] = useState('dashboard');
    const [menuOpen, setMenuOpen] = useState(false);
    const [editingLog, setEditingLog] = useState(null);
    const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedMaster, setSelectedMaster] = useState('');
    const [selectedMachine, setSelectedMachine] = useState('');
    const [selectedProcess, setSelectedProcess] = useState('');
    const [metrics, setMetrics] = useState({});
    const [newMasterName, setNewMasterName] = useState('');
    const [newMachineName, setNewMachineName] = useState('');
    const [manageView, setManageView] = useState('masters');

    const handleMetricChange = (key, value) => setMetrics(prev => ({ ...prev, [key]: Number(value) || 0 }));
    const handleProcessChange = (processId) => { setSelectedProcess(processId); setMetrics({}); };
    const resetForm = () => { setSelectedMaster(''); setSelectedMachine(''); setSelectedProcess(''); setMetrics({}); };

    const handleAddLog = async (e) => {
        e.preventDefault();
        const process = processes.find(p => p.id === selectedProcess);
        const master = masters.find(m => m.id === selectedMaster);
        const machine = machines.find(m => m.id === selectedMachine);
        const allMetricsEntered = (process?.metric_fields || []).every(key => metrics[key] !== undefined && metrics[key] > 0);
        if (!process || !master || !machine || !allMetricsEntered) { alert("Please fill all fields and metrics with non-zero values."); return; }
        try {
            await addDoc(collection(db, "productionLogs"), {
                logDate: Timestamp.fromDate(new Date(logDate)), masterId: master.id, masterName: master.name,
                machineId: machine.id, machineName: machine.name, processId: process.id, processName: process.name,
                metrics: metrics, addedBy: user.email
            });
            setView('dashboard'); resetForm();
        } catch (error) { console.error("Error adding log:", error); }
    };
    
    const handleDeleteLog = async (logId) => { if(window.confirm('Are you sure you want to delete this log?')) await deleteDoc(doc(db, "productionLogs", logId))};
    const handleEditLog = (log) => setEditingLog(log);
    const handleUpdateLog = async (logId, updatedMetrics) => { try { await updateDoc(doc(db, "productionLogs", logId), { metrics: updatedMetrics }); setEditingLog(null); } catch (error) { console.error("Error updating log:", error); }};
    const handleAddMaster = async (e) => { e.preventDefault(); if(newMasterName) { await addDoc(collection(db, "masters"), { name: newMasterName }); setNewMasterName(''); }};
    const handleDeleteMaster = async (id) => { if(window.confirm('Delete this master?')) await deleteDoc(doc(db, "masters", id)); };
    const handleAddMachine = async (e) => { e.preventDefault(); if(newMachineName) { await addDoc(collection(db, "machines"), { name: newMachineName }); setNewMachineName(''); }};
    const handleDeleteMachine = async (id) => { if(window.confirm('Delete this machine?')) await deleteDoc(doc(db, "machines", id)); };

    const currentProcessFields = useMemo(() => processes.find(p => p.id === selectedProcess)?.metric_fields || [], [selectedProcess, processes]);

    return (
        <div className="bg-slate-900 text-slate-200 min-h-screen">
<header className="bg-slate-800/80 backdrop-blur-lg border-b border-slate-700 sticky top-0 z-40">
  <nav className="container mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
    {/* Logo / Title */}
    <h1 className="text-xl sm:text-2xl font-bold text-white">Employee Portal</h1>

    {/* Hamburger for Mobile */}
    <button
      className="sm:hidden p-2 rounded-md text-slate-200 hover:bg-slate-700"
      onClick={() => setMenuOpen(!menuOpen)}
    >
      {/* simple 3-line icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        {menuOpen ? (
          // X icon
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        ) : (
          // Hamburger icon
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        )}
      </svg>
    </button>

    {/* Desktop Menu */}
    <div className="hidden sm:flex items-center gap-4">
      <button
        onClick={() => setView("dashboard")}
        className={`px-4 py-2 rounded-md font-semibold transition-colors ${
          view === "dashboard" ? "bg-blue-600 text-white" : "hover:bg-slate-700"
        }`}
      >
        Dashboard
      </button>
      <button
        onClick={() => setView("dataEntry")}
        className={`px-4 py-2 rounded-md font-semibold transition-colors ${
          view === "dataEntry" ? "bg-blue-600 text-white" : "hover:bg-slate-700"
        }`}
      >
        Add Data
      </button>
      <button
        onClick={() => setView("manage")}
        className={`px-4 py-2 rounded-md font-semibold transition-colors ${
          view === "manage" ? "bg-blue-600 text-white" : "hover:bg-slate-700"
        }`}
      >
        Manage
      </button>
      <button
        onClick={handleLogout}
        className="px-4 py-2 rounded-md font-semibold bg-red-600 hover:bg-red-500 text-white transition-colors"
      >
        Logout
      </button>
    </div>
  </nav>

  {/* Mobile Menu (dropdown style) */}
  {menuOpen && (
    <div className="sm:hidden flex flex-col gap-2 px-4 pb-4">
      <button
        onClick={() => { setView("dashboard"); setMenuOpen(false); }}
        className={`px-4 py-2 rounded-md font-semibold transition-colors ${
          view === "dashboard" ? "bg-blue-600 text-white" : "hover:bg-slate-700"
        }`}
      >
        Dashboard
      </button>
      <button
        onClick={() => { setView("dataEntry"); setMenuOpen(false); }}
        className={`px-4 py-2 rounded-md font-semibold transition-colors ${
          view === "dataEntry" ? "bg-blue-600 text-white" : "hover:bg-slate-700"
        }`}
      >
        Add Data
      </button>
      <button
        onClick={() => { setView("manage"); setMenuOpen(false); }}
        className={`px-4 py-2 rounded-md font-semibold transition-colors ${
          view === "manage" ? "bg-blue-600 text-white" : "hover:bg-slate-700"
        }`}
      >
        Manage
      </button>
      <button
        onClick={handleLogout}
        className="px-4 py-2 rounded-md font-semibold bg-red-600 hover:bg-red-500 text-white transition-colors"
      >
        Logout
      </button>
    </div>
  )}
</header>
            <main className="container mx-auto px-4 sm:px-6 py-8">
                {view === 'dashboard' && ( <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-xl shadow-lg"><h3 className="text-xl font-semibold mb-4 text-white">Recent Production Logs</h3><div className="overflow-x-auto"><table className="w-full text-left min-w-[700px]"><thead><tr className="bg-slate-700/50 border-b border-slate-600"><th className="p-3">Date</th><th className="p-3">Process</th><th className="p-3">Master</th><th className="p-3">Machine</th><th className="p-3">Metrics</th><th className="p-3 text-center">Actions</th></tr></thead><tbody>{productionLogs.map(log => (<tr key={log.id} className="border-b border-slate-700"><td className="p-3">{log.formattedDate}</td><td className="p-3">{log.processName}</td><td className="p-3">{log.masterName}</td><td className="p-3">{log.machineName}</td><td className="p-3 text-sm">{Object.entries(log.metrics || {}).map(([k,v]) => `${toTitleCase(k)}: ${v.toLocaleString()}`).join('; ')}</td><td className="p-3 text-center space-x-4"><button onClick={() => handleEditLog(log)} className="text-blue-400 hover:text-blue-300 font-semibold">Edit</button><button onClick={() => handleDeleteLog(log.id)} className="text-red-500 hover:text-red-400 font-semibold">Delete</button></td></tr>))}</tbody></table></div></div> )}
                {view === 'dataEntry' && ( <div className="bg-slate-800/50 border border-slate-700 p-8 rounded-xl shadow-lg max-w-3xl mx-auto"><h2 className="text-2xl font-bold mb-6 text-white text-center">Add New Production Log</h2><form onSubmit={handleAddLog} className="space-y-6"><div className="grid grid-cols-1 md:grid-cols-2 gap-6"><div><label className="block text-sm font-medium text-slate-400">Date</label><input type="date" value={logDate} onChange={e => setLogDate(e.target.value)} className="mt-1 w-full p-2 bg-slate-700 border border-slate-600 rounded-md"/></div><div><label className="block text-sm font-medium text-slate-400">Process</label><select value={selectedProcess} onChange={e => handleProcessChange(e.target.value)} className="mt-1 w-full p-2 bg-slate-700 border border-slate-600 rounded-md"><option value="">Select Process</option>{processes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div><label className="block text-sm font-medium text-slate-400">Master</label><select value={selectedMaster} onChange={e => setSelectedMaster(e.target.value)} className="mt-1 w-full p-2 bg-slate-700 border border-slate-600 rounded-md"><option value="">Select Master</option>{masters.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div><div><label className="block text-sm font-medium text-slate-400">Machine</label><select value={selectedMachine} onChange={e => setSelectedMachine(e.target.value)} className="mt-1 w-full p-2 bg-slate-700 border border-slate-600 rounded-md"><option value="">Select Machine</option>{machines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div></div>{currentProcessFields.length > 0 && <div className="border-t border-slate-700 pt-6 mt-6"><h3 className="text-lg font-semibold text-white">Metrics</h3></div>}<div className="grid grid-cols-1 md:grid-cols-3 gap-4">{currentProcessFields.map(key => (<div key={key}><label className="block text-sm font-medium text-slate-400">{toTitleCase(key)}</label><input type="number" value={metrics[key] || ''} onChange={e => handleMetricChange(key, e.target.value)} className="mt-1 w-full p-2 bg-slate-700 border border-slate-600 rounded-md" /></div>))}<button type="submit" className="w-full py-3 px-4 bg-blue-600 text-white font-bold rounded-md hover:bg-blue-500 transition-all transform hover:scale-105 shadow-lg shadow-blue-500/20 col-span-1 md:col-span-3">Submit Log</button></div></form></div> )}
                {view === 'manage' && ( <div> <h2 className="text-3xl font-bold text-white text-center mb-8">Manage Factory Data</h2> <div className="flex justify-center mb-8 border-b border-slate-700"> <button onClick={() => setManageView('masters')} className={`py-2 px-6 text-lg transition-colors ${manageView === 'masters' ? 'border-b-2 border-blue-500 text-white font-semibold' : 'text-slate-400'}`}>Masters</button> <button onClick={() => setManageView('machines')} className={`py-2 px-6 text-lg transition-colors ${manageView === 'machines' ? 'border-b-2 border-blue-500 text-white font-semibold' : 'text-slate-400'}`}>Machines</button> </div> <div className="grid grid-cols-1 md:grid-cols-2 gap-8"> {manageView === 'masters' && ( <> <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-xl"><h3 className="text-xl font-semibold mb-4 text-white">Add New Master</h3><form onSubmit={handleAddMaster} className="flex gap-2"><input type="text" value={newMasterName} onChange={(e) => setNewMasterName(e.target.value)} placeholder="New master name..." className="flex-grow p-2 bg-slate-700 border border-slate-600 rounded-md" /><button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-500">Add</button></form></div> <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-xl"><h3 className="text-xl font-semibold mb-4 text-white">Existing Masters</h3><ul className="space-y-2 max-h-96 overflow-y-auto">{masters.map(m => <li key={m.id} className="p-2 bg-slate-700/50 rounded flex justify-between items-center"><span>{m.name}</span><button onClick={() => handleDeleteMaster(m.id)} className="text-red-500 hover:text-red-400 font-semibold text-sm">Delete</button></li>)}</ul></div> </> )} {manageView === 'machines' && ( <> <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-xl"><h3 className="text-xl font-semibold mb-4 text-white">Add New Machine</h3><form onSubmit={handleAddMachine} className="flex gap-2"><input type="text" value={newMachineName} onChange={(e) => setNewMachineName(e.target.value)} placeholder="New machine name..." className="flex-grow p-2 bg-slate-700 border border-slate-600 rounded-md" /><button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-500">Add</button></form></div> <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-xl"><h3 className="text-xl font-semibold mb-4 text-white">Existing Machines</h3><ul className="space-y-2 max-h-96 overflow-y-auto">{machines.map(m => <li key={m.id} className="p-2 bg-slate-700/50 rounded flex justify-between items-center"><span>{m.name}</span><button onClick={() => handleDeleteMachine(m.id)} className="text-red-500 hover:text-red-400 font-semibold text-sm">Delete</button></li>)}</ul></div> </> )} </div> </div> )}
            </main>
            <Modal isOpen={!!editingLog} onClose={() => setEditingLog(null)}>
                {editingLog && <EditLogForm log={editingLog} onUpdate={handleUpdateLog} onClose={() => setEditingLog(null)} />}
            </Modal>
        </div>
    );
};

const EditLogForm = ({ log, onUpdate, onClose }) => {
    const [currentMetrics, setCurrentMetrics] = useState(log.metrics || {});
    const handleMetricChange = (key, value) => { setCurrentMetrics(prev => ({...prev, [key]: Number(value) || 0})); };
    const handleSubmit = (e) => { e.preventDefault(); onUpdate(log.id, currentMetrics); };
    return ( <form onSubmit={handleSubmit} className="space-y-4"><h2 className="text-xl font-bold text-white">Edit Log for {log.masterName} on {log.formattedDate}</h2>{Object.keys(log.metrics || {}).map(key => ( <div key={key}><label className="block text-sm font-medium text-slate-400">{toTitleCase(key)}</label><input type="number" value={currentMetrics[key]} onChange={e => handleMetricChange(key, e.target.value)} className="mt-1 w-full p-2 bg-slate-700 border border-slate-600 rounded-md" /></div>))}<div className="flex justify-end pt-4 space-x-4"><button type="button" onClick={onClose} className="px-4 py-2 bg-slate-600 rounded-md hover:bg-slate-500 text-white">Cancel</button><button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-500">Save Changes</button></div></form> );
};

// --- Main App Component (acts as a router) ---
function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [productionLogs, setProductionLogs] = useState([]);
  const [masters, setMasters] = useState([]);
  const [machines, setMachines] = useState([]);
  const [processes, setProcesses] = useState([]);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const userDocRef = doc(db, "users", currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);
        setUserRole(userDocSnap.exists() ? userDocSnap.data().role : null);
        setUser(currentUser);
      } else { setUser(null); setUserRole(null); }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsubMasters = onSnapshot(collection(db, "masters"), (snap) => setMasters(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubMachines = onSnapshot(collection(db, "machines"), (snap) => setMachines(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubProcesses = onSnapshot(collection(db, "processes"), (snap) => setProcesses(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const q = query(collection(db, "productionLogs"), orderBy("logDate", "desc"));
    const unsubLogs = onSnapshot(q, (snap) => setProductionLogs(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    return () => { unsubMasters(); unsubMachines(); unsubProcesses(); unsubLogs(); };
  }, [user]);

  const handleLogout = async () => { await signOut(auth); };

  if (loading) return <div className="bg-slate-900 flex items-center justify-center min-h-screen text-white text-xl">Loading Application...</div>;
  if (!user) return <LoginComponent />;

  // Router logic
  if (userRole === 'OWNER') {
    return <OwnerDashboard productionLogs={productionLogs} handleLogout={handleLogout} />;
  }
  
  if (userRole === 'EMPLOYEE') {
    return <EmployeePortal user={user} handleLogout={handleLogout} productionLogs={productionLogs} masters={masters} machines={machines} processes={processes} />;
  }

  return <div className="bg-slate-900 flex items-center justify-center min-h-screen text-white text-xl"><p>Your user role is not configured. Please contact an administrator.</p><button onClick={handleLogout} className="ml-4 px-4 py-2 rounded-md font-semibold bg-red-600 hover:bg-red-500 text-white">Logout</button></div>;
}

export default App;

