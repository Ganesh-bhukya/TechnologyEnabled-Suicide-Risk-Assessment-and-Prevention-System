/**
 * API Service for Behavioral Metrics
 * 
 * Handles communication with the backend API.
 * Sends metrics every 30 seconds automatically.
 */

const API_BASE_URL = 'http://localhost:5000';

/**
 * Send behavioral metrics to backend
 * 
 * @param {string} userId - User identifier
 * @param {Object} metrics - Behavioral metrics object
 * @returns {Promise} - API response
 */
export async function sendMetrics(userId, metrics) {
    try {
        const response = await fetch(`${API_BASE_URL}/metrics`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId,
                typingSpeed: metrics.avgTypingSpeed || 0,
                clickCount: metrics.clickCount || 0,
                idleTime: metrics.totalIdleTime || 0,
                activeTime: metrics.totalActiveTime || 0,
                sessionDuration: metrics.sessionDuration || 0,
                currentHour: new Date().getHours()
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('✅ Metrics sent successfully:', data);
        return { success: true, data };

    } catch (error) {
        console.error('❌ Error sending metrics:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Fetch user metrics history from backend
 * 
 * @param {string} userId - User identifier
 * @param {number} limit - Number of records to fetch
 * @returns {Promise} - User metrics data
 */
export async function getUserMetrics(userId, limit = 50) {
    try {
        const response = await fetch(
            `${API_BASE_URL}/metrics/${userId}?limit=${limit}&sort=desc`
        );

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return { success: true, data: data.data };

    } catch (error) {
        console.error('❌ Error fetching metrics:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get user baseline from backend
 * 
 * @param {string} userId - User identifier
 * @param {number} sampleSize - Number of samples for baseline
 * @returns {Promise} - Baseline data
 */
export async function getUserBaseline(userId, sampleSize = 20) {
    try {
        const response = await fetch(
            `${API_BASE_URL}/metrics/${userId}/baseline?sampleSize=${sampleSize}`
        );

        if (!response.ok) {
            if (response.status === 404) {
                return { success: false, error: 'No metrics found' };
            }
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return { success: true, baseline: data.baseline };

    } catch (error) {
        console.error('❌ Error fetching baseline:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Check API health
 * 
 * @returns {Promise} - Health status
 */
export async function checkHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return { success: true, data };

    } catch (error) {
        console.error('❌ API health check failed:', error);
        return { success: false, error: error.message };
    }
}
