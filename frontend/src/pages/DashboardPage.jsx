import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Chart as ChartJS, CategoryScale, LinearScale, PointElement,
    LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Activity, AlertTriangle, Clock, Bell, ArrowRight, TrendingUp, Droplets, Thermometer } from 'lucide-react';
import { fetchRegionalRisk, fetchTrends, fetchAlerts, getRiskColor } from '../services/api';

import PageHeader from '../components/common/PageHeader';
import KpiCard from '../components/common/KpiCard';
import ChartCard from '../components/common/ChartCard';
import DataTable from '../components/common/DataTable';
import RiskBadge from '../components/common/RiskBadge';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const DISEASE_META = [
    { key: 'dengue', label: 'Dengue', icon: '🦟', color: '#7c3aed', bg: 'from-violet-500 to-purple-600', type: 'Vector-borne', peak: 'Jun–Oct' },
    { key: 'malaria', label: 'Malaria', icon: '🦟', color: '#dc2626', bg: 'from-red-500 to-rose-600', type: 'Vector-borne', peak: 'Jul–Sep' },
];

// Simulated real-time disease risk scores per region
const DISEASE_RISK = {
    dengue: { score: 72, trend: '+5%', status: 'High' },
    malaria: { score: 58, trend: '+2%', status: 'Medium' },
};

export default function DashboardPage() {
    const [regions, setRegions] = useState([]);
    const [trends, setTrends] = useState(null);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeDisease, setActiveDisease] = useState('dengue');

    useEffect(() => {
        Promise.all([fetchRegionalRisk(), fetchTrends(), fetchAlerts()])
            .then(([r, t, a]) => { setRegions(r); setTrends(t); setAlerts(a); })
            .catch(err => console.error('Dashboard data fetch failed:', err))
            .finally(() => setLoading(false));
    }, []);

    const highRisk = regions.filter(r => r.category === 'High');
    const overallRisk = regions.length ? Math.round(regions.reduce((s, r) => s + r.score, 0) / regions.length) : 0;
    const overallCat = overallRisk > 70 ? 'High' : overallRisk > 40 ? 'Medium' : 'Low';

    const chartData = {
        labels: trends?.labels || [],
        datasets: DISEASE_META.map(d => ({
            label: d.label,
            data: trends?.[d.key] || [],
            borderColor: d.color,
            backgroundColor: d.key === activeDisease
                ? `${d.color}22`
                : 'transparent',
            fill: d.key === activeDisease,
            tension: 0.4,
            borderWidth: d.key === activeDisease ? 2.5 : 1.5,
            pointRadius: 0,
            pointHoverRadius: 4,
            borderDash: d.key === activeDisease ? [] : [4, 4],
        })),
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top', align: 'end',
                labels: { boxWidth: 10, usePointStyle: true, pointStyle: 'circle', color: '#94a3b8' }
            },
            tooltip: {
                mode: 'index', intersect: false,
                backgroundColor: '#0f172a',
                titleFont: { size: 12 }, bodyFont: { size: 12 },
                padding: 10, cornerRadius: 8, displayColors: true,
            }
        },
        scales: {
            y: { beginAtZero: true, max: 100, grid: { color: '#1e293b' }, ticks: { color: '#64748b' }, border: { display: false } },
            x: { grid: { display: false }, ticks: { color: '#64748b' }, border: { display: false } },
        },
        interaction: { mode: 'nearest', axis: 'x', intersect: false },
    };

    const regionColumns = [
        { header: 'Region', field: 'region', render: (row) => <span className="font-semibold text-white">{row.region}</span> },
        {
            header: 'Risk Score', field: 'score', align: 'right',
            render: (row) => (
                <div className="flex items-center justify-end gap-2">
                    <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${row.score}%`, background: getRiskColor(row.category) }} />
                    </div>
                    <span className="font-medium text-slate-300 w-8 text-right">{row.score}%</span>
                </div>
            )
        },
        { header: 'Status', field: 'category', render: (row) => <RiskBadge level={row.category} /> },
        { header: 'Lead Time', field: 'leadTime', align: 'right', className: 'text-slate-400' },
    ];

    return (
        <div className="max-w-[1600px] mx-auto space-y-6">
            <PageHeader
                title="Dashboard"
                subtitle="Real-time outbreak risk monitoring across all 4 diseases"
                actions={
                    <Link to="/predictions" className="inline-flex items-center justify-center px-4 py-2 bg-violet-600 text-white text-sm font-semibold rounded-lg hover:bg-violet-500 transition-colors shadow-sm gap-2">
                        <TrendingUp size={16} /> Generate Forecast
                    </Link>
                }
            />

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard title="Overall Risk" value={`${overallRisk}%`} label="Average across all regions"
                    icon={Activity} color={overallCat === 'High' ? 'danger' : overallCat === 'Medium' ? 'warning' : 'success'} loading={loading} />
                <KpiCard title="High-Risk Regions" value={highRisk.length} label="Requiring immediate attention"
                    icon={AlertTriangle} color="danger" loading={loading} />
                <KpiCard title="Nearest Outbreak" value={highRisk[0]?.leadTime || 'N/A'} label="Estimated lead time"
                    icon={Clock} color="primary" loading={loading} />
                <KpiCard title="Active Alerts" value={alerts.filter(a => !a.acknowledged).length} label="Unacknowledged notifications"
                    icon={Bell} color="warning" loading={loading} />
            </div>

            {/* Disease Overview Cards */}
            <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">Disease Risk Overview</h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {DISEASE_META.map(d => {
                        const risk = DISEASE_RISK[d.key];
                        const isActive = activeDisease === d.key;
                        return (
                            <button
                                key={d.key}
                                onClick={() => setActiveDisease(d.key)}
                                className={`relative text-left p-5 rounded-2xl border transition-all ${isActive
                                    ? 'border-violet-500/50 bg-violet-950/30 ring-1 ring-violet-500/30'
                                    : 'border-slate-800 bg-slate-900 hover:border-slate-600'}`}
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className={`text-2xl bg-gradient-to-br ${d.bg} w-10 h-10 rounded-xl flex items-center justify-center shadow-lg`}>
                                        {d.icon}
                                    </div>
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${risk.status === 'High' ? 'bg-red-900/40 text-red-300 border-red-700/50' :
                                            risk.status === 'Medium' ? 'bg-amber-900/40 text-amber-300 border-amber-700/50' :
                                                'bg-green-900/40 text-green-300 border-green-700/50'}`}>
                                        {risk.status}
                                    </span>
                                </div>
                                <div className="text-2xl font-bold text-white mb-0.5">{risk.score}%</div>
                                <div className="text-sm font-medium text-slate-300">{d.label}</div>
                                <div className="text-xs text-slate-500 mt-1">{d.type} · Peak: {d.peak}</div>
                                <div className="mt-3 h-1 bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full rounded-full transition-all" style={{ width: `${risk.score}%`, background: d.color }} />
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Chart + Region Table */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8">
                    <ChartCard
                        title="Risk Trend Analysis"
                        subtitle={`12-week projection — click a disease card above to highlight`}
                        loading={loading}
                    >
                        <div className="relative h-full w-full min-h-[300px]">
                            <Line data={chartData} options={chartOptions} />
                        </div>
                    </ChartCard>
                </div>

                <div className="lg:col-span-4">
                    <ChartCard
                        title="Risk by Region"
                        subtitle="Top areas by current risk score"
                        action={
                            <Link to="/regional-risk" className="text-violet-400 text-xs font-semibold hover:text-violet-300 flex items-center gap-1">
                                Full Report <ArrowRight size={14} />
                            </Link>
                        }
                        loading={loading}
                        height="h-auto"
                    >
                        <DataTable
                            columns={regionColumns}
                            data={regions.sort((a, b) => b.score - a.score).slice(0, 5)}
                            onRowClick={() => { }}
                        />
                    </ChartCard>
                </div>
            </div>

            {/* Recent Alerts */}
            <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">Recent Alerts</h3>
                <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
                    {loading ? (
                        <div className="p-8 text-center text-slate-500">Loading alerts...</div>
                    ) : alerts.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">No active alerts</div>
                    ) : (
                        <div className="divide-y divide-slate-800">
                            {alerts.slice(0, 4).map(alert => (
                                <div key={alert.id} className="p-4 flex items-start gap-4 hover:bg-slate-800/50 transition-colors">
                                    <div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${alert.severity === 'high' ? 'bg-red-500' : alert.severity === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className="text-sm font-semibold text-white truncate">{alert.message}</h4>
                                            <span className="text-xs text-slate-500 whitespace-nowrap ml-4">{alert.date}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs text-slate-400">{alert.region}</span>
                                            <RiskBadge level={alert.severity} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
