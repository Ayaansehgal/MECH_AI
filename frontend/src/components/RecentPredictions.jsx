import React from 'react';

const defaultPredictions = [
    { region: 'Bangalore', risk: 'HIGH', score: 82, leadTime: '3 weeks', id: 'IYT194536' },
    { region: 'Noida', risk: 'MEDIUM', score: 55, leadTime: '2 weeks', id: 'IYT194537' },
    { region: 'Mumbai', risk: 'HIGH', score: 91, leadTime: '1 week', id: 'IYT194538' },
    { region: 'Delhi', risk: 'LOW', score: 18, leadTime: '6 weeks', id: 'IYT194539' },
];

export default function RecentPredictions({ predictions }) {
    const data = predictions || defaultPredictions;

    const getBadgeClass = (risk) => {
        switch (risk) {
            case 'HIGH': return 'badge-high';
            case 'MEDIUM': return 'badge-medium';
            default: return 'badge-low';
        }
    };

    const getIconClass = (risk) => {
        switch (risk) {
            case 'HIGH': return 'high';
            case 'MEDIUM': return 'medium';
            default: return 'low';
        }
    };

    return (
        <div className="card">
            <div className="card-header">
                <span className="card-title">Recent Predictions</span>
                <span className="card-link">View All →</span>
            </div>

            <div className="pred-grid">
                {data.map((pred) => (
                    <div className="pred-card" key={pred.id}>
                        <div className={`pred-icon ${getIconClass(pred.risk)}`}>
                            {pred.risk === 'HIGH' ? '🔴' : pred.risk === 'MEDIUM' ? '🟡' : '🟢'}
                        </div>
                        <div className="pred-info">
                            <h4>{pred.id}</h4>
                            <p><strong>{pred.region}</strong></p>
                            <div className="pred-meta">
                                <span className={`badge ${getBadgeClass(pred.risk)}`}>{pred.risk}</span>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                    Lead: {pred.leadTime}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
