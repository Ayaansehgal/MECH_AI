import React from 'react';

export default function ReadinessCard() {
    return (
        <div className="readiness-card" style={{ marginBottom: '24px' }}>
            <h3>Hospital Preparedness</h3>
            <p className="subtitle">Real-time readiness status</p>

            <div className="readiness-item">
                <span className="label">🛏️ Beds Readiness</span>
                <span className="status" style={{ color: '#fbbf24' }}>⚠️ Medium</span>
            </div>
            <div className="readiness-item">
                <span className="label">💧 IV Fluids Stock</span>
                <span className="status" style={{ color: '#f87171' }}>⚠️ Low</span>
            </div>
            <div className="readiness-item">
                <span className="label">🧪 Diagnostic Kits</span>
                <span className="status" style={{ color: '#4ade80' }}>✅ Adequate</span>
            </div>
            <div className="readiness-item">
                <span className="label">👩‍⚕️ Staff On-Call</span>
                <span className="status" style={{ color: '#fbbf24' }}>⚠️ Elevated</span>
            </div>

            <button className="btn-readiness">
                Generate Supply Checklist
            </button>
        </div>
    );
}
