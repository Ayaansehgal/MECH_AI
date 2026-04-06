import React from 'react';

/**
 * Risk Gauge component - displays outbreak risk as a semi-circular gauge
 */
export function RiskGauge({ score = 0, alertLevel = 'LOW' }) {
    const getGradientColors = () => {
        if (score < 30) return ['#10b981', '#34d399'];
        if (score < 60) return ['#f59e0b', '#fbbf24'];
        return ['#ef4444', '#f87171'];
    };

    const [color1, color2] = getGradientColors();
    const strokeDasharray = 251.2; // Circumference of semi-circle (2 * PI * 40)
    const strokeDashoffset = strokeDasharray - (strokeDasharray * score) / 100;

    return (
        <div className="risk-gauge">
            <svg viewBox="0 0 100 60" width="200" height="120">
                <defs>
                    <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={color1} />
                        <stop offset="100%" stopColor={color2} />
                    </linearGradient>
                </defs>

                {/* Background arc */}
                <path
                    d="M 10 55 A 40 40 0 0 1 90 55"
                    fill="none"
                    stroke="#1f2937"
                    strokeWidth="8"
                    strokeLinecap="round"
                />

                {/* Foreground arc */}
                <path
                    d="M 10 55 A 40 40 0 0 1 90 55"
                    fill="none"
                    stroke="url(#gaugeGradient)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={125.6}
                    strokeDashoffset={125.6 - (125.6 * score) / 100}
                    style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                />
            </svg>

            <div className="risk-value" style={{ position: 'relative', top: '-40px', textAlign: 'center' }}>
                <div className="risk-score" style={{
                    fontSize: '2.5rem',
                    fontWeight: '700',
                    color: color1
                }}>
                    {Math.round(score)}%
                </div>
                <div className="risk-label" style={{
                    fontSize: '0.75rem',
                    color: '#9ca3af',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                }}>
                    Risk Score
                </div>
            </div>
        </div>
    );
}

/**
 * Alert Badge component
 */
export function AlertBadge({ level = 'LOW' }) {
    const className = `alert-badge alert-${level.toLowerCase()}`;

    const labels = {
        LOW: '✓ Low Risk',
        MEDIUM: '⚠ Medium Risk',
        HIGH: '⚠ High Risk'
    };

    return (
        <span className={className}>
            {labels[level] || level}
        </span>
    );
}

/**
 * Stat Card component
 */
export function StatCard({ title, value, change, changeText, icon }) {
    const isPositive = change >= 0;

    return (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <div className="stat-label">{title}</div>
                    <div className="stat-value">{value}</div>
                    {changeText && (
                        <div className={`stat-change ${isPositive ? 'positive' : 'negative'}`}>
                            {isPositive ? '↑' : '↓'} {changeText}
                        </div>
                    )}
                </div>
                {icon && (
                    <span style={{ fontSize: '2rem', opacity: 0.6 }}>{icon}</span>
                )}
            </div>
        </div>
    );
}

/**
 * Loading Skeleton component
 */
export function Skeleton({ height = 20, width = '100%', style = {} }) {
    return (
        <div
            className="skeleton"
            style={{
                height,
                width,
                ...style
            }}
        />
    );
}

/**
 * Loading Spinner component
 */
export function Spinner() {
    return <div className="loading-spinner" />;
}

export default {
    RiskGauge,
    AlertBadge,
    StatCard,
    Skeleton,
    Spinner
};
