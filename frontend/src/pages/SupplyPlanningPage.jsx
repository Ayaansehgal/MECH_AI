import React, { useState, useEffect } from 'react';
import {
    Package, Bell, BellOff, Plus, Minus, RefreshCw,
    Droplets, ShieldAlert, Syringe, Stethoscope, BedDouble,
    TrendingDown, TrendingUp, CheckCircle, AlertTriangle, AlertCircle, History
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';

const HOSPITAL_KEY = 'hospital_readiness_profile';
const SUPPLY_KEY = 'supply_tracker_data';

// Supply catalogue — links to hospital readiness fields
const SUPPLY_CATALOG = [
    { id: 'ivFluids', label: 'IV Fluid Bags', unit: 'units', icon: Droplets, minTarget: 200, color: '#0ea5e9', disease: 'Dengue/Cholera', critical: true },
    { id: 'oralRehydration', label: 'ORS Packets', unit: 'pkts', icon: Droplets, minTarget: 100, color: '#22d3ee', disease: 'Cholera/Typhoid', critical: false },
    { id: 'mosquitoNets', label: 'Mosquito Nets', unit: 'nets', icon: ShieldAlert, minTarget: 50, color: '#7c3aed', disease: 'Dengue/Malaria', critical: false },
    { id: 'antibiotics', label: 'Antibiotic Courses', unit: 'courses', icon: Syringe, minTarget: 50, color: '#f59e0b', disease: 'Typhoid/Cholera', critical: true },
    { id: 'bloodTests', label: 'Rapid Diagnostic Kits', unit: 'kits', icon: Stethoscope, minTarget: 200, color: '#10b981', disease: 'All Diseases', critical: false },
    { id: 'beds', label: 'Isolation Beds', unit: 'beds', icon: BedDouble, minTarget: 20, color: '#ec4899', disease: 'All Diseases', critical: true },
];

function loadSupplyData(profile) {
    const saved = localStorage.getItem(SUPPLY_KEY);
    if (saved) { try { return JSON.parse(saved); } catch { } }
    // Seed from hospital readiness profile
    const initial = {};
    SUPPLY_CATALOG.forEach(s => {
        const current = Number(profile?.[s.id]) || 0;
        initial[s.id] = {
            current,
            history: [{ date: new Date().toLocaleDateString('en-IN'), qty: current, note: 'Initial stock from hospital profile' }],
            notified: false,
            lastUpdated: new Date().toISOString(),
        };
    });
    return initial;
}

function saveSupplyData(data) {
    localStorage.setItem(SUPPLY_KEY, JSON.stringify(data));
}

function getStatus(current, min) {
    const pct = current / min;
    if (pct >= 1) return { label: 'Adequate', color: '#22c55e', bg: 'bg-emerald-900/30 border-emerald-700/40 text-emerald-300' };
    if (pct >= 0.5) return { label: 'Low', color: '#f59e0b', bg: 'bg-amber-900/30 border-amber-700/40 text-amber-300' };
    return { label: 'Critical', color: '#ef4444', bg: 'bg-red-900/30 border-red-700/40 text-red-300' };
}

export default function SupplyPlanningPage() {
    const [profile, setProfile] = useState(null);
    const [supplies, setSupplies] = useState(null);
    const [adjusting, setAdjusting] = useState({});   // id → delta string
    const [toast, setToast] = useState(null);
    const [historyOpen, setHistoryOpen] = useState(null);
    const [scenario, setScenario] = useState('High');

    useEffect(() => {
        const p = localStorage.getItem(HOSPITAL_KEY);
        const parsed = p ? JSON.parse(p) : null;
        setProfile(parsed);
        setSupplies(loadSupplyData(parsed));
    }, []);

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const updateStock = (id, delta, note = 'Manual adjustment') => {
        setSupplies(prev => {
            const item = prev[id];
            const newQty = Math.max(0, (item.current || 0) + delta);
            const updated = {
                ...prev,
                [id]: {
                    ...item,
                    current: newQty,
                    lastUpdated: new Date().toISOString(),
                    history: [
                        { date: new Date().toLocaleDateString('en-IN'), qty: newQty, note: `${delta > 0 ? '+' : ''}${delta} — ${note}` },
                        ...(item.history || []).slice(0, 9),
                    ],
                }
            };
            saveSupplyData(updated);
            return updated;
        });
        setAdjusting(a => ({ ...a, [id]: '' }));
        showToast(`Stock updated for ${SUPPLY_CATALOG.find(s => s.id === id)?.label}`);
    };

    const toggleNotify = (id) => {
        setSupplies(prev => {
            const updated = { ...prev, [id]: { ...prev[id], notified: !prev[id].notified } };
            saveSupplyData(updated);
            return updated;
        });
        const item = SUPPLY_CATALOG.find(s => s.id === id);
        showToast(supplies[id].notified ? `Reorder alert cleared for ${item?.label}` : `🔔 Reorder alert set for ${item?.label}`, supplies[id].notified ? 'info' : 'success');
    };

    // Forecast how much is needed based on scenario
    const forecastNeeded = (item) => {
        const mult = scenario === 'High' ? 2.5 : scenario === 'Medium' ? 1.5 : 1.0;
        return Math.round(item.minTarget * mult);
    };

    if (!supplies) return <div className="p-12 text-center text-slate-500">Loading supply data…</div>;

    const criticalCount = SUPPLY_CATALOG.filter(s => getStatus(supplies[s.id]?.current || 0, s.minTarget).label === 'Critical').length;
    const lowCount = SUPPLY_CATALOG.filter(s => getStatus(supplies[s.id]?.current || 0, s.minTarget).label === 'Low').length;
    const notifiedCount = SUPPLY_CATALOG.filter(s => supplies[s.id]?.notified).length;

    return (
        <div className="max-w-[1600px] mx-auto space-y-6">
            <PageHeader
                title="Supply Manager"
                subtitle={profile ? `${profile.hospitalName} — ${profile.location}` : 'Inventory tracking and reorder management'}
            />

            {/* Toast */}
            {toast && (
                <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl text-sm font-semibold text-white transition-all ${toast.type === 'success' ? 'bg-emerald-600' : toast.type === 'info' ? 'bg-slate-700' : 'bg-red-600'}`}>
                    {toast.msg}
                </div>
            )}

            {!profile && (
                <div className="bg-amber-900/20 border border-amber-700/40 rounded-2xl p-5 flex items-center gap-3 text-amber-300 text-sm">
                    <AlertCircle size={18} className="flex-shrink-0" />
                    <span>No hospital profile found. <a href="/hospital-readiness" className="underline font-bold">Set up your hospital</a> first to auto-import stock levels.</span>
                </div>
            )}

            {/* Summary bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Critical Items', value: criticalCount, color: '#ef4444', icon: AlertTriangle },
                    { label: 'Low Stock Items', value: lowCount, color: '#f59e0b', icon: TrendingDown },
                    { label: 'Active Alerts', value: notifiedCount, color: '#7c3aed', icon: Bell },
                    { label: 'Total Items', value: SUPPLY_CATALOG.length, color: '#22c55e', icon: Package },
                ].map(stat => (
                    <div key={stat.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${stat.color}22`, border: `1px solid ${stat.color}44` }}>
                            <stat.icon size={18} style={{ color: stat.color }} />
                        </div>
                        <div>
                            <div className="text-2xl font-extrabold text-white">{stat.value}</div>
                            <div className="text-xs text-slate-500">{stat.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Outbreak Scenario */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap gap-3 items-center">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Forecast Scenario:</span>
                {['Low', 'Medium', 'High'].map(s => (
                    <button key={s} onClick={() => setScenario(s)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${scenario === s
                            ? s === 'High' ? 'bg-red-600 border-red-600 text-white' : s === 'Medium' ? 'bg-amber-600 border-amber-600 text-white' : 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-700 text-slate-400 hover:border-slate-600'}`}>
                        {s} Outbreak Risk
                    </button>
                ))}
                <span className="text-xs text-slate-500 ml-auto">Multiplier: {scenario === 'High' ? '2.5×' : scenario === 'Medium' ? '1.5×' : '1.0×'} base target</span>
            </div>

            {/* Supply Items */}
            <div className="space-y-3">
                {SUPPLY_CATALOG.map(item => {
                    const sd = supplies[item.id] || { current: 0, history: [], notified: false };
                    const status = getStatus(sd.current, item.minTarget);
                    const needed = forecastNeeded(item);
                    const shortfall = Math.max(0, needed - sd.current);
                    const pct = Math.min(100, Math.round((sd.current / needed) * 100));
                    const isOpen = historyOpen === item.id;
                    const adjVal = adjusting[item.id] || '';

                    return (
                        <div key={item.id} className={`bg-slate-900 border rounded-2xl overflow-hidden transition-all ${sd.notified ? 'border-violet-700/50' : 'border-slate-800'}`}>
                            {/* Main row */}
                            <div className="p-5 flex flex-col md:flex-row gap-4 items-start md:items-center">
                                {/* Icon + info */}
                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                    <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${item.color}22`, border: `1px solid ${item.color}44` }}>
                                        <item.icon size={18} style={{ color: item.color }} />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-bold text-white">{item.label}</span>
                                            {item.critical && <span className="text-[9px] font-bold px-1.5 py-0.5 bg-red-900/40 border border-red-700/40 text-red-400 rounded uppercase tracking-wide">Critical Supply</span>}
                                            {sd.notified && <span className="text-[9px] font-bold px-1.5 py-0.5 bg-violet-900/40 border border-violet-700/40 text-violet-400 rounded uppercase tracking-wide flex items-center gap-0.5"><Bell size={8} /> Alert On</span>}
                                        </div>
                                        <div className="text-xs text-slate-500 mt-0.5">Used for: {item.disease}</div>
                                    </div>
                                </div>

                                {/* Stock numbers */}
                                <div className="flex items-center gap-6 flex-shrink-0">
                                    <div className="text-center">
                                        <div className="text-2xl font-extrabold text-white">{sd.current}</div>
                                        <div className="text-[10px] text-slate-500 uppercase tracking-wide">In Stock</div>
                                    </div>
                                    <div className="text-slate-700 font-bold">/</div>
                                    <div className="text-center">
                                        <div className="text-xl font-bold" style={{ color: item.color }}>{needed}</div>
                                        <div className="text-[10px] text-slate-500 uppercase tracking-wide">Needed</div>
                                    </div>
                                    <span className={`text-xs font-bold border px-2.5 py-1 rounded-full ${status.bg}`}>{status.label}</span>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                                    {/* Adjust qty inline */}
                                    <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
                                        <button onClick={() => updateStock(item.id, -10, 'Used/consumed')} className="px-3 py-2 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
                                            <Minus size={13} />
                                        </button>
                                        <input
                                            type="number"
                                            className="w-14 bg-transparent text-center text-sm text-white outline-none py-2"
                                            placeholder="±qty"
                                            value={adjVal}
                                            onChange={e => setAdjusting(a => ({ ...a, [item.id]: e.target.value }))}
                                            onKeyDown={e => {
                                                if (e.key === 'Enter' && adjVal) updateStock(item.id, Number(adjVal), 'Restocked');
                                            }}
                                        />
                                        <button onClick={() => updateStock(item.id, 10, 'Restocked')} className="px-3 py-2 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
                                            <Plus size={13} />
                                        </button>
                                    </div>
                                    {adjVal && (
                                        <button onClick={() => updateStock(item.id, Number(adjVal), 'Manual restock')}
                                            className="px-3 py-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-xl transition-all">
                                            Apply
                                        </button>
                                    )}

                                    {/* Notify button */}
                                    <button onClick={() => toggleNotify(item.id)}
                                        title={sd.notified ? 'Clear reorder alert' : 'Set reorder alert'}
                                        className={`p-2 rounded-xl border transition-all ${sd.notified ? 'bg-violet-900/40 border-violet-700/50 text-violet-400' : 'bg-slate-800 border-slate-700 text-slate-500 hover:text-violet-400'}`}>
                                        {sd.notified ? <Bell size={16} /> : <BellOff size={16} />}
                                    </button>

                                    {/* History toggle */}
                                    <button onClick={() => setHistoryOpen(isOpen ? null : item.id)}
                                        className={`p-2 rounded-xl border transition-all ${isOpen ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-800 border-slate-700 text-slate-500 hover:text-white'}`}>
                                        <History size={16} />
                                    </button>
                                </div>
                            </div>

                            {/* Progress bar */}
                            <div className="px-5 pb-4">
                                <div className="flex justify-between text-[10px] text-slate-600 mb-1.5">
                                    <span>Stock level vs forecast need</span>
                                    <span>{pct}%</span>
                                </div>
                                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: status.color }} />
                                </div>
                                {shortfall > 0 && (
                                    <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-400">
                                        <AlertTriangle size={11} /> Procure {shortfall} {item.unit} to meet {scenario.toLowerCase()} outbreak demand
                                    </div>
                                )}
                            </div>

                            {/* History dropdown */}
                            <div className="border-t border-slate-800">
                                <button
                                    onClick={() => setHistoryOpen(isOpen ? null : item.id)}
                                    className="w-full flex items-center justify-between px-5 py-3 text-xs font-semibold text-slate-500 hover:text-slate-300 hover:bg-slate-800/50 transition-colors group">
                                    <span className="flex items-center gap-2">
                                        <History size={13} />
                                        Stock History
                                        {sd.history.length > 0 && (
                                            <span className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] text-slate-500">
                                                {sd.history.length} entries
                                            </span>
                                        )}
                                    </span>
                                    <svg
                                        className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                                        fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                {isOpen && (
                                    <div className="px-5 pb-5 bg-slate-950/50">
                                        {sd.history.length === 0 ? (
                                            <p className="text-xs text-slate-600 py-2">No changes recorded yet.</p>
                                        ) : (
                                            <div className="space-y-1.5 mt-1">
                                                {sd.history.map((h, i) => {
                                                    const isAdd = h.note?.includes('+') || h.note?.toLowerCase().includes('restock');
                                                    const isDel = h.note?.includes('-') || h.note?.toLowerCase().includes('used');
                                                    return (
                                                        <div key={i} className="flex items-center gap-3 py-2 border-b border-slate-800/60 last:border-0">
                                                            <div className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 text-[10px] font-bold
                                                                ${isAdd ? 'bg-emerald-900/50 text-emerald-400' : isDel ? 'bg-red-900/50 text-red-400' : 'bg-slate-800 text-slate-400'}`}>
                                                                {isAdd ? '+' : isDel ? '−' : '●'}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-sm font-bold text-white">{h.qty} {item.unit}</span>
                                                                    <span className="text-xs text-slate-500 truncate">{h.note}</span>
                                                                </div>
                                                                <div className="text-[10px] text-slate-600 mt-0.5">{h.date}</div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
