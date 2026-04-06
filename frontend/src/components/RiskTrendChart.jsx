import React, { useState, useRef, useEffect } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, Title, Tooltip, Legend, Filler
);

const WEEK_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const diseaseData = {
    Dengue: [12, 18, 25, 35, 55, 72, 85, 78, 60, 42, 28, 15],
    Malaria: [20, 22, 28, 32, 40, 48, 52, 50, 44, 35, 25, 18],
    Cholera: [8, 10, 14, 18, 22, 30, 35, 32, 26, 20, 12, 7],
};

export default function RiskTrendChart() {
    const [active, setActive] = useState('Dengue');

    const data = {
        labels: WEEK_LABELS,
        datasets: [
            {
                label: `${active} Risk Score`,
                data: diseaseData[active],
                backgroundColor: diseaseData[active].map(v =>
                    v > 70 ? 'rgba(239, 68, 68, 0.7)' :
                        v > 40 ? 'rgba(245, 158, 11, 0.7)' :
                            'rgba(196, 181, 253, 0.5)'
                ),
                borderRadius: 6,
                borderSkipped: false,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#1e293b',
                titleFont: { size: 12 },
                bodyFont: { size: 12 },
                padding: 10,
                cornerRadius: 8,
                callbacks: {
                    label: (ctx) => `Risk Score: ${ctx.raw}%`
                }
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                max: 100,
                grid: { color: '#f1f5f9' },
                ticks: { font: { size: 11 }, color: '#94a3b8' },
            },
            x: {
                grid: { display: false },
                ticks: { font: { size: 11 }, color: '#94a3b8' },
            },
        },
    };

    return (
        <div className="card">
            <div className="card-header">
                <span className="card-title">Outbreak Risk Trend</span>
                <span className="card-link">Show full report</span>
            </div>

            <div className="chart-toggle" style={{ marginBottom: '16px' }}>
                {Object.keys(diseaseData).map((disease) => (
                    <button
                        key={disease}
                        className={active === disease ? 'active' : ''}
                        onClick={() => setActive(disease)}
                    >
                        {disease}
                    </button>
                ))}
            </div>

            <div className="chart-container">
                <Bar options={options} data={data} />
            </div>
        </div>
    );
}
