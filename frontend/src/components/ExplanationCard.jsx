import React from 'react';

const defaultFactors = [
    { label: 'Rainfall spike', detail: '2 weeks ago', value: 85, color: '#ef4444' },
    { label: 'High humidity', detail: 'Trending up', value: 72, color: '#f59e0b' },
    { label: 'Rising cases', detail: 'Last 4 weeks', value: 65, color: '#f59e0b' },
    { label: 'Temperature', detail: 'Above threshold', value: 58, color: '#a78bfa' },
    { label: 'Vector density', detail: 'Seasonal peak', value: 40, color: '#94a3b8' },
];

export default function ExplanationCard({ factors }) {
    const data = factors || defaultFactors;

    return (
        <div className="card">
            <div className="card-header">
                <span className="card-title">Top Contributing Factors This Week</span>
            </div>

            {data.map((factor, idx) => (
                <div className="factor-item" key={idx}>
                    <div className="factor-dot" style={{ background: factor.color }} />
                    <span className="factor-label">{factor.label}</span>
                    <div className="factor-bar">
                        <div
                            className="factor-bar-fill"
                            style={{ width: `${factor.value}%`, background: factor.color }}
                        />
                    </div>
                    <span className="factor-value">{factor.value}%</span>
                </div>
            ))}
        </div>
    );
}
