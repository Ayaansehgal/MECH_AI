
import React from 'react';

export default function ExplanationPanel({ explanationData }) {
    if (!explanationData) return null;

    const { explanation, key_drivers } = explanationData;

    return (
        <div className="card col-4">
            <div className="header">
                <h2 className="title" style={{ fontSize: '1.25rem' }}>Risk Analysis</h2>
            </div>

            <div style={{ marginBottom: '1.5rem', lineHeight: '1.6', color: 'var(--text-muted)' }}>
                {explanation}
            </div>

            <h3 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Key Drivers
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {key_drivers.map((driver, idx) => (
                    <div key={idx} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.75rem',
                        background: 'var(--background)',
                        borderRadius: '6px',
                        fontSize: '0.9rem',
                        fontWeight: '500'
                    }}>
                        <span style={{ color: 'var(--accent)' }}>⚠️</span>
                        {driver}
                    </div>
                ))}
            </div>
        </div>
    );
}
