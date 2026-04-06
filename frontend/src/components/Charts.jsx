import React from 'react';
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
    Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

/**
 * Time series chart for predictions
 */
export function PredictionChart({ predictions = [], title = 'Risk Predictions' }) {
    const labels = predictions.map(p => {
        const date = new Date(p.date);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    const riskScores = predictions.map(p => p.risk_score);
    const cases = predictions.map(p => p.cases_observed || 0);

    const data = {
        labels,
        datasets: [
            {
                label: 'Risk Score (%)',
                data: riskScores,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 6,
                yAxisID: 'y',
            },
            {
                label: 'Cases Observed',
                data: cases,
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.3)',
                type: 'bar',
                yAxisID: 'y1',
            }
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: 'index',
            intersect: false,
        },
        plugins: {
            legend: {
                labels: {
                    color: '#9ca3af',
                    font: { family: 'Inter' }
                }
            },
            tooltip: {
                backgroundColor: '#1f2937',
                titleColor: '#f9fafb',
                bodyColor: '#9ca3af',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                padding: 12,
                cornerRadius: 8,
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: '#6b7280' }
            },
            y: {
                type: 'linear',
                display: true,
                position: 'left',
                min: 0,
                max: 100,
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: '#6b7280' },
                title: {
                    display: true,
                    text: 'Risk Score (%)',
                    color: '#6b7280'
                }
            },
            y1: {
                type: 'linear',
                display: true,
                position: 'right',
                grid: { drawOnChartArea: false },
                ticks: { color: '#6b7280' },
                title: {
                    display: true,
                    text: 'Cases',
                    color: '#6b7280'
                }
            }
        }
    };

    return (
        <div className="chart-container">
            <Line data={data} options={options} />
        </div>
    );
}

/**
 * Feature importance bar chart
 */
export function FeatureImportanceChart({ features = [] }) {
    const sortedFeatures = [...features]
        .sort((a, b) => b.importance - a.importance)
        .slice(0, 10);

    const data = {
        labels: sortedFeatures.map(f => f.name.replace(/_/g, ' ')),
        datasets: [
            {
                label: 'Importance',
                data: sortedFeatures.map(f => f.importance * 100),
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(99, 102, 241, 0.8)',
                    'rgba(139, 92, 246, 0.8)',
                    'rgba(168, 85, 247, 0.8)',
                    'rgba(192, 132, 252, 0.8)',
                    'rgba(216, 180, 254, 0.7)',
                    'rgba(196, 181, 253, 0.6)',
                    'rgba(167, 139, 250, 0.5)',
                    'rgba(129, 140, 248, 0.4)',
                    'rgba(99, 102, 241, 0.3)',
                ],
                borderRadius: 6,
            }
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#1f2937',
                titleColor: '#f9fafb',
                bodyColor: '#9ca3af',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                padding: 12,
                cornerRadius: 8,
                callbacks: {
                    label: (context) => `Importance: ${context.raw.toFixed(1)}%`
                }
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: '#6b7280' },
                max: 100,
                title: {
                    display: true,
                    text: 'Importance (%)',
                    color: '#6b7280'
                }
            },
            y: {
                grid: { display: false },
                ticks: {
                    color: '#9ca3af',
                    font: { size: 11 }
                }
            }
        }
    };

    return (
        <div className="chart-container" style={{ height: '350px' }}>
            <Bar data={data} options={options} />
        </div>
    );
}

/**
 * Model metrics chart
 */
export function MetricsChart({ metrics = {} }) {
    const metricLabels = ['Accuracy', 'Precision', 'Recall', 'F1 Score', 'ROC-AUC'];
    const metricKeys = ['accuracy', 'precision', 'recall', 'f1', 'roc_auc'];

    const data = {
        labels: metricLabels,
        datasets: [
            {
                label: 'Score',
                data: metricKeys.map(k => (metrics[k] || 0) * 100),
                backgroundColor: 'rgba(59, 130, 246, 0.7)',
                borderColor: '#3b82f6',
                borderWidth: 2,
                borderRadius: 8,
            }
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#1f2937',
                callbacks: {
                    label: (context) => `${context.label}: ${context.raw.toFixed(1)}%`
                }
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: '#9ca3af' }
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: '#6b7280' },
                min: 0,
                max: 100,
            }
        }
    };

    return (
        <div className="chart-container" style={{ height: '250px' }}>
            <Bar data={data} options={options} />
        </div>
    );
}

export default {
    PredictionChart,
    FeatureImportanceChart,
    MetricsChart
};
