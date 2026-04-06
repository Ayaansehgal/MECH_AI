import React from 'react';

export default function RiskBadge({ level }) {
    const normLevel = level?.toLowerCase();

    const styles = {
        high: 'bg-red-50 text-red-700 border-red-200',
        medium: 'bg-amber-50 text-amber-700 border-amber-200',
        low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        default: 'bg-slate-50 text-slate-700 border-slate-200',
    };

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[normLevel] || styles.default}`}>
            {level || 'Unknown'}
        </span>
    );
}
