import React from 'react';
import { ArrowUp, ArrowDown, Activity } from 'lucide-react';

export default function KpiCard({ title, value, label, icon: Icon, trend, color = 'primary', loading }) {
    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 h-full animate-pulse">
                <div className="flex justify-between items-start mb-4">
                    <div className="h-10 w-10 bg-slate-100 rounded-lg"></div>
                    <div className="h-4 w-16 bg-slate-100 rounded"></div>
                </div>
                <div className="h-8 w-24 bg-slate-100 rounded mb-2"></div>
                <div className="h-4 w-32 bg-slate-100 rounded"></div>
            </div>
        );
    }

    const colorStyles = {
        primary: { bg: 'bg-violet-50', text: 'text-violet-600', iconBg: 'bg-violet-100' },
        danger: { bg: 'bg-red-50', text: 'text-red-600', iconBg: 'bg-red-100' },
        warning: { bg: 'bg-amber-50', text: 'text-amber-600', iconBg: 'bg-amber-100' },
        success: { bg: 'bg-emerald-50', text: 'text-emerald-600', iconBg: 'bg-emerald-100' },
    };

    const style = colorStyles[color] || colorStyles.primary;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 transition-shadow hover:shadow-md h-full flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
                <div className={`p-2.5 rounded-lg ${style.iconBg} ${style.text}`}>
                    {Icon ? <Icon size={20} /> : <Activity size={20} />}
                </div>
                {trend && (
                    <div className={`flex items-center text-xs font-semibold px-2 py-1 rounded-full ${trend > 0 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                        }`}>
                        {trend > 0 ? <ArrowUp size={12} className="mr-1" /> : <ArrowDown size={12} className="mr-1" />}
                        {Math.abs(trend)}%
                    </div>
                )}
            </div>
            <div>
                <div className="text-2xl font-bold text-slate-800 tracking-tight mb-1">{value}</div>
                <div className="text-sm font-medium text-slate-500 uppercase tracking-wide">{title}</div>
                {label && <div className="text-xs text-slate-400 mt-1">{label}</div>}
            </div>
        </div>
    );
}
