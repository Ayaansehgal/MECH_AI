import React from 'react';

const tableData = [
    { region: 'Bangalore', date: '11 Feb 2026', score: 82, risk: 'HIGH', leadTime: '3 weeks', status: 'Active' },
    { region: 'Mumbai', date: '11 Feb 2026', score: 91, risk: 'HIGH', leadTime: '1 week', status: 'Active' },
    { region: 'Delhi', date: '10 Feb 2026', score: 18, risk: 'LOW', leadTime: '6 weeks', status: 'Normal' },
    { region: 'Noida', date: '10 Feb 2026', score: 55, risk: 'MEDIUM', leadTime: '2 weeks', status: 'Monitoring' },
];

export default function DataTable() {
    const getBadgeClass = (risk) => {
        switch (risk) {
            case 'HIGH': return 'badge-high';
            case 'MEDIUM': return 'badge-medium';
            default: return 'badge-low';
        }
    };

    return (
        <div className="card">
            <div className="card-header">
                <span className="card-title">Regional Overview</span>
                <span className="card-link">Export CSV</span>
            </div>

            <table className="data-table">
                <thead>
                    <tr>
                        <th>Region</th>
                        <th>Date</th>
                        <th>Risk Score</th>
                        <th>Lead Time</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {tableData.map((row, idx) => (
                        <tr key={idx}>
                            <td style={{ fontWeight: 500 }}>{row.region}</td>
                            <td>{row.date}</td>
                            <td>
                                <span className={`badge ${getBadgeClass(row.risk)}`}>
                                    {row.score}% ({row.risk})
                                </span>
                            </td>
                            <td>{row.leadTime}</td>
                            <td style={{ color: row.status === 'Active' ? 'var(--danger)' : row.status === 'Monitoring' ? 'var(--warning)' : 'var(--success)', fontWeight: 500 }}>
                                {row.status}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
