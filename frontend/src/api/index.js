/**
 * API service for communicating with the backend
 */

const API_BASE_URL = '/api';

/**
 * Generic fetch wrapper with error handling
 */
async function fetchAPI(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;

    const defaultHeaders = {
        'Content-Type': 'application/json',
    };

    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `HTTP error: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error(`API Error (${endpoint}):`, error);
        throw error;
    }
}

/**
 * Health check endpoint
 */
export async function getHealth() {
    return fetchAPI('/health');
}

/**
 * Train a new model
 * @param {Object} params - Training parameters
 * @param {string[]} params.datasets - Dataset names to use
 * @param {string} params.model_type - Model type (xgboost, rf, lstm)
 * @param {number} params.prediction_horizon - Weeks ahead to predict
 * @param {number} params.outbreak_threshold_percentile - Threshold percentile
 */
export async function trainModel(params = {}) {
    return fetchAPI('/train', {
        method: 'POST',
        body: JSON.stringify({
            datasets: params.datasets || ['synthetic'],
            model_type: params.model_type || 'xgboost',
            prediction_horizon: params.prediction_horizon || 4,
            outbreak_threshold_percentile: params.outbreak_threshold_percentile || 75.0,
        }),
    });
}

/**
 * Get training status
 */
export async function getTrainingStatus() {
    return fetchAPI('/train/status');
}

/**
 * Make outbreak prediction
 * @param {Object} params - Prediction parameters
 * @param {string} params.region - Region name
 * @param {string} params.date_start - Start date (YYYY-MM-DD)
 * @param {string} params.date_end - End date (YYYY-MM-DD)
 * @param {string} params.model_id - Optional model ID
 * @param {boolean} params.include_climate - Include climate data
 */
export async function predict(params) {
    return fetchAPI('/predict', {
        method: 'POST',
        body: JSON.stringify({
            region: params.region,
            date_start: params.date_start,
            date_end: params.date_end,
            model_id: params.model_id || null,
            include_climate: params.include_climate ?? true,
        }),
    });
}

/**
 * Get available regions
 */
export async function getRegions() {
    return fetchAPI('/predict/regions');
}

/**
 * Get model explanation
 * @param {string} modelId - Model ID
 * @param {number} topK - Number of top factors to return
 */
export async function getExplanation(modelId = null, topK = 5) {
    const params = new URLSearchParams();
    if (modelId) params.append('model_id', modelId);
    params.append('top_k', topK);

    return fetchAPI(`/explain?${params.toString()}`);
}

/**
 * Get feature descriptions
 */
export async function getFeatureDescriptions() {
    return fetchAPI('/explain/features');
}

export default {
    getHealth,
    trainModel,
    getTrainingStatus,
    predict,
    getRegions,
    getExplanation,
    getFeatureDescriptions,
};
