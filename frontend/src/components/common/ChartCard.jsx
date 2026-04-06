import React from 'react';

export default function ChartCard({ title, subtitle, action, children, height = 'h-80', loading }) {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
                <div>
                    <h3 className="font-semibold text-slate-800 text-sm uppercase tracking-wide">{title}</h3>
                    {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
                </div>
                {action}
            </div>
            <div className={`p-6 flex-1 ${height}`}>
                {loading ? (
                    <div className="w-full h-full bg-slate-50 rounded flex items-center justify-center animate-pulse text-slate-300">
                        Chart Loading...
                    </div>
                ) : (
                    children
                )}
            </div>
        </div>
    );
}
