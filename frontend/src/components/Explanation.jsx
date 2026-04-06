import React from 'react';

/**
 * Explanation panel showing model insights and factors
 */
export function ExplanationPanel({ explanation, isLoading }) {
    if (isLoading) {
        return (
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">🔍 Understanding the Prediction</h3>
                </div>
                <div className="loading-spinner" />
            </div>
        );
    }

    if (!explanation) {
        return (
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">🔍 Understanding the Prediction</h3>
                </div>
                <p style={{ color: 'var(--text-muted)' }}>
                    Make a prediction to see what factors are driving the risk assessment.
                </p>
            </div>
        );
    }

    return (
        <div className="card">
            <div className="card-header">
                <h3 className="card-title">🔍 Understanding the Prediction</h3>
            </div>

            {/* Natural language explanation */}
            <div style={{
                padding: '16px',
                background: 'var(--bg-tertiary)',
                borderRadius: '12px',
                marginBottom: '20px',
                borderLeft: '4px solid var(--accent-primary)'
            }}>
                <p style={{ color: 'var(--text-primary)', lineHeight: '1.7' }}>
                    💡 {explanation.natural_language_explanation}
                </p>
            </div>

            {/* Top contributing factors */}
            <h4 style={{
                fontSize: '0.95rem',
                color: 'var(--text-secondary)',
                marginBottom: '12px'
            }}>
                Top Contributing Factors
            </h4>

            <ul className="factor-list">
                {explanation.top_factors?.slice(0, 5).map((factor, index) => (
                    <li key={factor} className="factor-item">
                        <span className="factor-name">
                            <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '24px',
                                height: '24px',
                                background: 'var(--accent-gradient)',
                                borderRadius: '50%',
                                marginRight: '12px',
                                fontSize: '0.75rem',
                                fontWeight: '600'
                            }}>
                                {index + 1}
                            </span>
                            {formatFactorName(factor)}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/**
 * Alert history panel
 */
export function AlertHistory({ predictions = [] }) {
    const alerts = predictions
        .filter(p => p.alert_level !== 'LOW')
        .slice(0, 5);

    if (alerts.length === 0) {
        return (
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">🔔 Recent Alerts</h3>
                </div>
                <p style={{ color: 'var(--text-muted)' }}>
                    No alerts in the current prediction period.
                </p>
            </div>
        );
    }

    return (
        <div className="card">
            <div className="card-header">
                <h3 className="card-title">🔔 Recent Alerts</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {alerts.map((alert, index) => (
                    <div
                        key={index}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '12px',
                            background: alert.alert_level === 'HIGH'
                                ? 'rgba(239, 68, 68, 0.1)'
                                : 'rgba(245, 158, 11, 0.1)',
                            border: `1px solid ${alert.alert_level === 'HIGH'
                                ? 'rgba(239, 68, 68, 0.3)'
                                : 'rgba(245, 158, 11, 0.3)'}`,
                            borderRadius: '8px'
                        }}
                    >
                        <div>
                            <div style={{
                                fontSize: '0.95rem',
                                color: 'var(--text-primary)',
                                marginBottom: '4px'
                            }}>
                                {formatDate(alert.date)}
                            </div>
                            <div style={{
                                fontSize: '0.85rem',
                                color: 'var(--text-secondary)'
                            }}>
                                Risk: {Math.round(alert.risk_score)}%
                            </div>
                        </div>
                        <span className={`alert-badge alert-${alert.alert_level.toLowerCase()}`}>
                            {alert.alert_level}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/**
 * Model info panel
 */
export function ModelInfo({ modelId, metrics = {} }) {
    if (!modelId) {
        return (
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">📊 Model Performance</h3>
                </div>
                <p style={{ color: 'var(--text-muted)' }}>
                    Train a model to see performance metrics.
                </p>
            </div>
        );
    }

    const metricsList = [
        { key: 'accuracy', label: 'Accuracy', icon: '🎯' },
        { key: 'precision', label: 'Precision', icon: '🔬' },
        { key: 'recall', label: 'Recall', icon: '📈' },
        { key: 'f1', label: 'F1 Score', icon: '⚖️' },
        { key: 'roc_auc', label: 'ROC-AUC', icon: '📉' },
    ];

    return (
        <div className="card">
            <div className="card-header">
                <h3 className="card-title">📊 Model Performance</h3>
                <span className="card-subtitle" style={{ fontSize: '0.75rem' }}>
                    {modelId}
                </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '16px' }}>
                {metricsList.map(({ key, label, icon }) => (
                    <div key={key} style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{icon}</div>
                        <div style={{
                            fontSize: '1.25rem',
                            fontWeight: '600',
                            color: 'var(--text-primary)'
                        }}>
                            {metrics[key] ? `${(metrics[key] * 100).toFixed(0)}%` : '-'}
                        </div>
                        <div style={{
                            fontSize: '0.75rem',
                            color: 'var(--text-muted)'
                        }}>
                            {label}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Helper functions
function formatFactorName(name) {
    return name
        .replace(/_/g, ' ')
        .replace(/lag (\d+)/g, 'from $1 week(s) ago')
        .replace(/roll mean (\d+)w/g, '$1-week average')
        .replace(/temp c/g, 'temperature')
        .replace(/rainfall mm/g, 'rainfall')
        .replace(/humidity pct/g, 'humidity')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

export default {
    ExplanationPanel,
    AlertHistory,
    ModelInfo
};
