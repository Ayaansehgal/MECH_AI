
import React from 'react';

export default function AlertsPanel({ alerts }) {
    // Mock data if none provided
    const alertList = alerts || [
        { date: '2023-11-01', level: 'High', message: 'Rainfall exceeded critical threshold (180mm)' },
        { date: '2023-10-25', level: 'Medium', message: 'Vector density observed increasing in Sector 4' },
        { date: '2023-10-10', level: 'Low', message: 'Seasonal monitoring active. No anomalies.' },
    ];

    const getAlertColor = (level) => {
        switch (level.toLowerCase()) {
            case 'high': return 'var(--danger)';
            case 'medium': return 'var(--accent)';
            default: return 'var(--success)';
        }
    };

    return (
        <div className="card col-4" style={{ height: 'fit-content' }}>
            <div className="header">
                <h2 className="title" style={{ fontSize: '1.25rem' }}>Alert Timeline</h2>
                <button className="btn" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>Export PDF</button>
            </div>

            <div style={{ position: 'relative', borderLeft: '2px solid #e2e8f0', marginLeft: '1rem', paddingLeft: '1.5rem' }}>
                {alertList.map((alert, idx) => (
                    <div key={idx} style={{ marginBottom: '1.5rem', position: 'relative' }}>
                        <div style={{
                            position: 'absolute',
                            left: '-2.1rem',
                            top: '0.25rem',
                            width: '1rem',
                            height: '1rem',
                            borderRadius: '50%',
                            background: getAlertColor(alert.level),
                            border: '2px solid white',
                            boxShadow: '0 0 0 2px #e2e8f0'
                        }} />
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                            {alert.date}
                        </div>
                        <div style={{ fontWeight: '600', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                            {alert.level} Risk Alert
                        </div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>
                            {alert.message}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
