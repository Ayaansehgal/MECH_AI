
import React from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export default function RegionalRiskDashboard({ riskData, trendData }) {
    const { risk_score, risk_category, lead_time_weeks, region } = riskData;

    const data = {
        labels: trendData.labels || ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
        datasets: [
            {
                label: 'Outbreak Risk Score',
                data: trendData.values || [20, 25, 30, 45, 60, risk_score],
                borderColor: 'rgb(14, 165, 233)',
                backgroundColor: 'rgba(14, 165, 233, 0.2)',
                fill: true,
                tension: 0.4,
            },
            {
                label: 'Threshold',
                data: [70, 70, 70, 70, 70, 70],
                borderColor: 'rgb(239, 68, 68)',
                borderDash: [5, 5],
                pointRadius: 0,
                fill: false,
            }
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: { position: 'top' },
            title: { display: false },
        },
        scales: {
            y: { min: 0, max: 100 }
        }
    };

    const getBadgeClass = (cat) => {
        switch (cat?.toLowerCase()) {
            case 'high': return 'badge-high';
            case 'medium': return 'badge-medium';
            default: return 'badge-low';
        }
    };

    return (
        <div className="card col-8">
            <div className="header" style={{ marginBottom: '1rem' }}>
                <div>
                    <h2 className="title" style={{ fontSize: '1.25rem' }}>{region} Risk Monitor</h2>
                    <p className="subtitle">Real-time outbreak prediction model</p>
                </div>
                <span className={`badge ${getBadgeClass(risk_category)}`}>
                    {risk_category} RISK
                </span>
            </div>

            <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem' }}>
                <div>
                    <div className="metric-value">{risk_score}%</div>
                    <div className="metric-label">Current Risk Score</div>
                </div>
                <div>
                    <div className="metric-value" style={{ color: 'var(--text-main)' }}>
                        {lead_time_weeks} wks
                    </div>
                    <div className="metric-label">Lead Time to Outbreak</div>
                </div>
            </div>

            <div style={{ height: '300px' }}>
                <Line options={options} data={data} />
            </div>
        </div>
    );
}
