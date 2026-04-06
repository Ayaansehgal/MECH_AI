
import React from 'react';

export default function HospitalReadinessPanel({ supplyData }) {
    if (!supplyData) return null;

    const { beds_needed, iv_fluids_units, test_kits, staff_alert_level, recommendation } = supplyData;

    return (
        <div className="card col-12">
            <div className="header">
                <div>
                    <h2 className="title" style={{ fontSize: '1.25rem' }}>Hospital Readiness Plan</h2>
                    <p className="subtitle">Suggested resource allocation</p>
                </div>
                <div className="badge" style={{ background: '#e2e8f0', color: '#475569' }}>
                    Updated Today
                </div>
            </div>

            <div className="grid">
                <div className="col-4" style={{ textAlign: 'center', padding: '1rem', background: 'var(--background)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{beds_needed}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Isolation Beds</div>
                </div>
                <div className="col-4" style={{ textAlign: 'center', padding: '1rem', background: 'var(--background)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--secondary)' }}>{iv_fluids_units}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>IV Fluid Units</div>
                </div>
                <div className="col-4" style={{ textAlign: 'center', padding: '1rem', background: 'var(--background)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent)' }}>{test_kits}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Diagnostic Kits</div>
                </div>
            </div>

            <div style={{ marginTop: '2rem', padding: '1rem', borderLeft: '4px solid var(--accent)', background: '#fffbeb' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: '#92400e' }}>Action Required</h4>
                <p style={{ margin: 0, color: '#b45309' }}>{recommendation}</p>
            </div>

            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>Staffing Level:</span>
                <span style={{ fontWeight: 'bold', color: staff_alert_level.includes('MAXIMUM') ? 'var(--danger)' : 'var(--success)' }}>
                    {staff_alert_level}
                </span>
            </div>
        </div>
    );
}
