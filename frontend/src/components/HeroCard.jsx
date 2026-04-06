import React from 'react';

export default function HeroCard({ onGenerateRisk }) {
    return (
        <div className="hero-card">
            <div className="hero-label">
                <span>⚕</span> Climate Intelligence
            </div>
            <h2 className="hero-title">
                Early Outbreak<br />
                <span style={{ color: 'var(--primary)' }}>Risk Assessment</span>
            </h2>
            <p className="hero-subtitle">
                Climate-driven prediction for dengue and climate-sensitive diseases.
                Powered by pre-trained ML inference.
            </p>
            <div className="hero-actions">
                <button className="btn-primary" onClick={onGenerateRisk}>
                    Generate Latest Risk
                </button>
                <button className="btn-outline">
                    Download Risk Report
                </button>
            </div>
        </div>
    );
}
