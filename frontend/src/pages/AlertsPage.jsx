import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, Info, CheckCircle, Filter } from 'lucide-react';
import { fetchAlerts } from '../services/api';
import PageHeader from '../components/common/PageHeader';
import KpiCard from '../components/common/KpiCard';
import RiskBadge from '../components/common/RiskBadge';

const DISEASE_ICONS = { Dengue: '🦟', Malaria: '🦟', Cholera: '💧', Typhoid: '🌡️' };
const DISEASE_COLORS = {
    Dengue: { bg: 'bg-violet-900/30', border: 'border-violet-700/50', text: 'text-violet-300' },
    Malaria: { bg: 'bg-red-900/30', border: 'border-red-700/50', text: 'text-red-300' },
    Cholera: { bg: 'bg-sky-900/30', border: 'border-sky-700/50', text: 'text-sky-300' },
    Typhoid: { bg: 'bg-amber-900/30', border: 'border-amber-700/50', text: 'text-amber-300' },
};

// Augment API alerts with disease tags for richer display
function enrichAlerts(alerts) {
    const diseases = ['Dengue', 'Malaria', 'Cholera', 'Typhoid'];
    const states = ['West Bengal', 'Bihar', 'Delhi', 'Odisha', 'Uttar Pradesh', 'Assam', 'Jharkhand', 'Maharashtra'];
    return alerts.map((a, i) => ({
        ...a,
        disease: a.disease || diseases[i % 4],
        stateLabel: a.stateLabel || states[i % 8],
        type: a.type || (a.severity === 'high' ? 'Outbreak Alert' : a.severity === 'medium' ? 'Elevated Risk' : 'Advisory'),
    }));
}

export default function AlertsPage() {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [diseaseFilter, setDiseaseFilter] = useState('All');

    useEffect(() => {
        fetchAlerts()
            .then(data => setAlerts(enrichAlerts(data)))
            .catch(err => console.error('Failed to fetch alerts', err))
            .finally(() => setLoading(false));
    }, []);

    const handleAcknowledge = (id) => {
        setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
    };

    const handleAcknowledgeAll = () => {
        setAlerts(prev => prev.map(a => ({ ...a, acknowledged: true })));
    };

    const filtered = alerts
        .filter(a => filter === 'all' ? true : filter === 'pending' ? !a.acknowledged : a.severity === filter)
        .filter(a => diseaseFilter === 'All' ? true : a.disease === diseaseFilter);

    const counts = {
        total: alerts.length,
        high: alerts.filter(a => a.severity === 'high').length,
        pending: alerts.filter(a => !a.acknowledged).length,
    };

    const severityStyle = (sev) => sev === 'high'
        ? 'bg-red-900/30 border-red-700/50 text-red-400'
        : sev === 'medium'
            ? 'bg-amber-900/30 border-amber-700/50 text-amber-400'
            : 'bg-green-900/30 border-green-700/50 text-green-400';

    return (
        <div className="max-w-[1600px] mx-auto space-y-6">
            <PageHeader
                title="Alerts & Notifications"
                subtitle="Disease outbreak alerts and risk advisories across Indian states"
                actions={
                    counts.pending > 0 && (
                        <button
                            onClick={handleAcknowledgeAll}
                            className="px-4 py-2 bg-slate-800 text-slate-300 border border-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-700 transition-colors flex items-center gap-2">
                            <CheckCircle size={15} /> Mark All Reviewed
                        </button>
                    )
                }
            />

            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <KpiCard title="Total Alerts" value={counts.total} icon={Bell} color="primary" loading={loading} />
                <KpiCard title="High Severity" value={counts.high} icon={AlertTriangle} color="danger" loading={loading} />
                <KpiCard title="Pending Review" value={counts.pending} icon={Info} color="warning" loading={loading} />
            </div>

            {/* Filter Bar */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="flex flex-wrap gap-3 items-center">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold mr-1">
                        <Filter size={12} /> Status:
                    </div>
                    {['all', 'pending', 'high', 'medium', 'low'].map(f => (
                        <button key={f} onClick={() => setFilter(f)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${filter === f
                                ? 'bg-violet-600 text-white border-violet-600'
                                : 'text-slate-400 border-slate-700 hover:border-slate-500'}`}>
                            {f === 'all' ? 'All' : f === 'pending' ? `Pending (${counts.pending})` : f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}

                    <div className="w-px h-5 bg-slate-700 mx-1" />

                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold mr-1">Disease:</div>
                    {['All', 'Dengue', 'Malaria', 'Cholera', 'Typhoid'].map(d => (
                        <button key={d} onClick={() => setDiseaseFilter(d)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${diseaseFilter === d
                                ? 'bg-slate-700 text-white border-slate-600'
                                : 'text-slate-400 border-slate-700 hover:border-slate-500'}`}>
                            {DISEASE_ICONS[d] ? `${DISEASE_ICONS[d]} ${d}` : d}
                        </button>
                    ))}
                </div>
            </div>

            {/* Alert List */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-slate-500">Loading alerts...</div>
                ) : filtered.length === 0 ? (
                    <div className="p-16 text-center">
                        <CheckCircle size={40} className="text-emerald-500 mx-auto mb-3 opacity-60" />
                        <p className="text-slate-400 font-medium">No alerts for this filter</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-800">
                        {filtered.map(alert => {
                            const diseaseStyle = DISEASE_COLORS[alert.disease] || DISEASE_COLORS['Dengue'];
                            return (
                                <div key={alert.id}
                                    className={`p-5 flex flex-col md:flex-row gap-4 hover:bg-slate-800/40 transition-colors ${alert.acknowledged ? 'opacity-50' : ''}`}>

                                    {/* Left — severity icon */}
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${severityStyle(alert.severity)}`}>
                                        <AlertTriangle size={18} />
                                    </div>

                                    {/* Middle — content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <h4 className="text-sm font-bold text-white">{alert.message}</h4>
                                            <RiskBadge level={alert.severity} />
                                            {/* Disease tag */}
                                            <span className={`text-xs font-semibold border px-2 py-0.5 rounded-full ${diseaseStyle.bg} ${diseaseStyle.border} ${diseaseStyle.text}`}>
                                                {DISEASE_ICONS[alert.disease]} {alert.disease}
                                            </span>
                                            {alert.acknowledged && (
                                                <span className="text-xs font-semibold text-emerald-400 bg-emerald-900/30 border border-emerald-700/50 px-2 py-0.5 rounded-full flex items-center gap-1">
                                                    <CheckCircle size={10} /> Reviewed
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3 text-xs text-slate-500">
                                            <span className="font-medium text-slate-400">{alert.stateLabel || alert.region}</span>
                                            <span>·</span>
                                            <span>{alert.type}</span>
                                            <span>·</span>
                                            <span>{alert.date}</span>
                                        </div>
                                    </div>

                                    {/* Right — action */}
                                    {!alert.acknowledged && (
                                        <button
                                            onClick={() => handleAcknowledge(alert.id)}
                                            className="self-start md:self-center px-4 py-2 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5">
                                            <CheckCircle size={13} /> Mark Reviewed
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
