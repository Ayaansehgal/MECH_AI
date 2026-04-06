import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const api = axios.create({
    baseURL: API_BASE,
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' },
});

// Add request interceptor to include auth token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});


// ─── Prediction ───
export async function fetchPrediction(params) {
    const { data } = await api.post('/predict', params);
    return data;
}

// ─── Explanation ───
export async function fetchExplanation(params) {
    const { data } = await api.post('/explain', params);
    return data;
}

// ─── Supply Forecast ───
export async function fetchSupplyForecast(riskCategory, capacity = 200) {
    const { data } = await api.get('/supply-forecast', {
        params: { risk_category: riskCategory, hospital_capacity: capacity },
    });
    return data;
}

// ─── Trends ───
export async function fetchTrends() {
    const { data } = await api.get('/trends');
    return data;
}

// ─── Alerts ───
export async function fetchAlerts() {
    const { data } = await api.get('/alerts');
    return data;
}

// ─── Regional Risk ───
export async function fetchRegionalRisk() {
    const { data } = await api.get('/regional-risk');
    return data;
}

// ─── Reports ───
export async function fetchReports() {
    const { data } = await api.get('/reports');
    return data;
}

// ─── Hospital Readiness ───
export async function fetchHospitalReadiness() {
    const { data } = await api.get('/hospital-readiness');
    return data;
}

// ─── Helper ───
export function getRiskColor(category) {
    switch (category?.toLowerCase()) {
        case 'high': return '#dc2626';
        case 'medium': return '#d97706';
        case 'low': return '#16a34a';
        default: return '#64748b';
    }
}

export function getRiskBg(category) {
    switch (category?.toLowerCase()) {
        case 'high': return '#fee2e2';
        case 'medium': return '#fef3c7';
        case 'low': return '#dcfce7';
        default: return '#f1f5f9';
    }
}
