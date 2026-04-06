import React, { useState } from 'react';

export default function WhatIfPanel() {
    const [rainfall, setRainfall] = useState(120);
    const [temperature, setTemperature] = useState(28);
    const [cases, setCases] = useState(10);

    // Simple risk computation for demo
    const computeRisk = () => {
        let score = 0;
        if (rainfall > 200) score += 35;
        else if (rainfall > 100) score += 20;
        else score += 5;

        if (temperature > 30) score += 30;
        else if (temperature > 25) score += 15;
        else score += 5;

        if (cases > 25) score += 30;
        else if (cases > 10) score += 15;
        else score += 5;

        return Math.min(score, 100);
    };

    const risk = computeRisk();
    const riskLabel = risk > 70 ? 'HIGH' : risk > 40 ? 'MEDIUM' : 'LOW';
    const riskColor = risk > 70 ? '#ef4444' : risk > 40 ? '#f59e0b' : '#22c55e';

    return (
        <div className="card" style={{ border: '1px solid var(--primary-light)', background: '#faf5ff' }}>
            <div className="card-header">
                <span className="card-title">⚡ What-If Scenario</span>
                <span className={`badge ${risk > 70 ? 'badge-high' : risk > 40 ? 'badge-medium' : 'badge-low'}`}>
                    {riskLabel} — {risk}%
                </span>
            </div>

            <div className="whatif-slider">
                <label>Rainfall (mm) <span>{rainfall} mm</span></label>
                <input
                    type="range" min="0" max="500" value={rainfall}
                    onChange={(e) => setRainfall(Number(e.target.value))}
                />
            </div>

            <div className="whatif-slider">
                <label>Temperature (°C) <span>{temperature}°C</span></label>
                <input
                    type="range" min="15" max="45" value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                />
            </div>

            <div className="whatif-slider">
                <label>Prior Cases <span>{cases} cases</span></label>
                <input
                    type="range" min="0" max="100" value={cases}
                    onChange={(e) => setCases(Number(e.target.value))}
                />
            </div>

            <div style={{
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                padding: '12px', borderRadius: '10px', marginTop: '8px',
                background: `${riskColor}15`, border: `1px solid ${riskColor}40`
            }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: riskColor }}>
                    Simulated Risk: {riskLabel} ({risk}%)
                </span>
            </div>
        </div>
    );
}
