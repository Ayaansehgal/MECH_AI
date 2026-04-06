import React, { useState } from 'react';

/**
 * Region and date selector panel
 */
export function RegionSelector({
    regions = [],
    selectedRegion,
    onRegionChange,
    dateRange,
    onDateRangeChange
}) {
    return (
        <div className="card">
            <div className="card-header">
                <h3 className="card-title">📍 Region & Time Period</h3>
            </div>

            <div className="form-group">
                <label className="form-label">Select Region</label>
                <select
                    className="form-select"
                    value={selectedRegion}
                    onChange={(e) => onRegionChange(e.target.value)}
                >
                    <option value="">-- Select a region --</option>
                    {regions.map(region => (
                        <option key={region} value={region}>{region}</option>
                    ))}
                </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={dateRange.start}
                        onChange={(e) => onDateRangeChange({ ...dateRange, start: e.target.value })}
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={dateRange.end}
                        onChange={(e) => onDateRangeChange({ ...dateRange, end: e.target.value })}
                    />
                </div>
            </div>
        </div>
    );
}

/**
 * Threshold tuning panel
 */
export function ThresholdTuner({ threshold, onThresholdChange }) {
    return (
        <div className="card">
            <div className="card-header">
                <h3 className="card-title">🎚️ Alert Sensitivity</h3>
                <span className="card-subtitle">{threshold}th percentile</span>
            </div>

            <div className="slider-container">
                <input
                    type="range"
                    className="slider"
                    min="50"
                    max="95"
                    step="5"
                    value={threshold}
                    onChange={(e) => onThresholdChange(Number(e.target.value))}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        More Alerts (50th)
                    </span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Fewer Alerts (95th)
                    </span>
                </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '12px' }}>
                Lower thresholds trigger more alerts but may include false positives.
                Higher thresholds are more conservative but may miss early warnings.
            </p>
        </div>
    );
}

/**
 * Model training panel
 */
export function TrainingPanel({
    onTrain,
    isTraining,
    trainingResult,
    modelType,
    onModelTypeChange
}) {
    return (
        <div className="card">
            <div className="card-header">
                <h3 className="card-title">🧠 Model Training</h3>
            </div>

            <div className="form-group">
                <label className="form-label">Model Type</label>
                <select
                    className="form-select"
                    value={modelType}
                    onChange={(e) => onModelTypeChange(e.target.value)}
                    disabled={isTraining}
                >
                    <option value="xgboost">XGBoost (Recommended)</option>
                    <option value="rf">Random Forest</option>
                    <option value="lstm">LSTM (Neural Network)</option>
                </select>
            </div>

            <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={onTrain}
                disabled={isTraining}
            >
                {isTraining ? (
                    <>
                        <span className="loading-spinner" style={{ width: '16px', height: '16px', margin: 0 }} />
                        Training...
                    </>
                ) : (
                    <>🚀 Train Model</>
                )}
            </button>

            {trainingResult && (
                <div style={{ marginTop: '16px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--success)', marginBottom: '8px' }}>
                        ✓ Model trained successfully
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        <div>Model ID: {trainingResult.model_id}</div>
                        <div>F1 Score: {(trainingResult.metrics.f1 * 100).toFixed(1)}%</div>
                        <div>ROC-AUC: {(trainingResult.metrics.roc_auc * 100).toFixed(1)}%</div>
                    </div>
                </div>
            )}
        </div>
    );
}

/**
 * CSV Upload component
 */
export function CSVUpload({ onUpload }) {
    const [isDragging, setIsDragging] = useState(false);
    const [fileName, setFileName] = useState(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setIsDragging(true);
        } else if (e.type === 'dragleave') {
            setIsDragging(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const file = e.dataTransfer.files[0];
        if (file && file.name.endsWith('.csv')) {
            setFileName(file.name);
            onUpload?.(file);
        }
    };

    const handleFileInput = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFileName(file.name);
            onUpload?.(file);
        }
    };

    return (
        <div className="card">
            <div className="card-header">
                <h3 className="card-title">📁 Upload Dataset</h3>
            </div>

            <div
                className={`upload-zone ${isDragging ? 'dragging' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById('csv-input').click()}
            >
                <div className="upload-icon">📄</div>
                {fileName ? (
                    <p style={{ color: 'var(--success)' }}>✓ {fileName}</p>
                ) : (
                    <>
                        <p style={{ color: 'var(--text-primary)', marginBottom: '4px' }}>
                            Drop your CSV file here
                        </p>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            or click to browse
                        </p>
                    </>
                )}
            </div>

            <input
                type="file"
                id="csv-input"
                accept=".csv"
                style={{ display: 'none' }}
                onChange={handleFileInput}
            />

            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '12px' }}>
                Supported formats: OpenDengue, DengAI, or custom CSV with columns for
                region, date, cases, and optional climate data.
            </p>
        </div>
    );
}

export default {
    RegionSelector,
    ThresholdTuner,
    TrainingPanel,
    CSVUpload
};
