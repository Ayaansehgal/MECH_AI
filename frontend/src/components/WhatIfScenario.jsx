
import React, { useState } from 'react';

export default function WhatIfScenario({ currentParams, onUpdate }) {
    const [params, setParams] = useState(currentParams);

    const handleChange = (e) => {
        const { name, value } = e.target;
        const newParams = { ...params, [name]: parseFloat(value) };
        setParams(newParams);
        onUpdate(newParams);
    };

    return (
        <div className="card col-12" style={{ border: '1px solid var(--primary)', background: '#f0f9ff' }}>
            <div className="header">
                <h2 className="title" style={{ fontSize: '1.25rem', color: 'var(--primary-dark)' }}>⚡ What-If Scenario Planner</h2>
            </div>

            <div className="grid">
                <div className="col-4">
                    <label className="metric-label">Rainfall (mm)</label>
                    <input
                        type="range"
                        name="rainfall_mm"
                        min="0"
                        max="500"
                        value={params.rainfall_mm}
                        onChange={handleChange}
                    />
                    <div style={{ textAlign: 'right', fontWeight: 'bold' }}>{params.rainfall_mm} mm</div>
                </div>

                <div className="col-4">
                    <label className="metric-label">Temperature (°C)</label>
                    <input
                        type="range"
                        name="temperature_c"
                        min="15"
                        max="45"
                        value={params.temperature_c}
                        onChange={handleChange}
                    />
                    <div style={{ textAlign: 'right', fontWeight: 'bold' }}>{params.temperature_c}°C</div>
                </div>

                <div className="col-4">
                    <label className="metric-label">Prior Cases</label>
                    <input
                        type="range"
                        name="prior_cases"
                        min="0"
                        max="100"
                        value={params.prior_cases}
                        onChange={handleChange}
                    />
                    <div style={{ textAlign: 'right', fontWeight: 'bold' }}>{params.prior_cases} cases</div>
                </div>
            </div>
        </div>
    );
}
