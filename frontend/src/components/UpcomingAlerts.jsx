import React from 'react';

const defaultAlerts = [
    { level: 'high', title: 'High risk predicted in Mumbai', desc: 'Expected outbreak window in ~1 week. Prepare surge capacity.', time: '2 hours ago' },
    { level: 'high', title: 'Bangalore approaching threshold', desc: 'Risk score at 82%. Monitor closely.', time: '5 hours ago' },
    { level: 'medium', title: 'Prepare hospital capacity - Delhi', desc: 'Medium risk detected. Review staffing levels.', time: '1 day ago' },
    { level: 'low', title: 'Noida risk stabilizing', desc: 'Risk declining. Continue standard surveillance.', time: '2 days ago' },
];

export default function UpcomingAlerts({ alerts }) {
    const data = alerts || defaultAlerts;

    return (
        <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 600 }}>Upcoming Actions</h3>
                <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 500, cursor: 'pointer' }}>View All</span>
            </div>

            {data.map((alert, idx) => (
                <div className="alert-item" key={idx}>
                    <div className={`alert-dot ${alert.level}`} />
                    <div style={{ flex: 1 }}>
                        <h4>{alert.title}</h4>
                        <p>{alert.desc}</p>
                        <span style={{ fontSize: '11px', color: '#cbd5e1' }}>{alert.time}</span>
                    </div>
                </div>
            ))}
        </div>
    );
}
