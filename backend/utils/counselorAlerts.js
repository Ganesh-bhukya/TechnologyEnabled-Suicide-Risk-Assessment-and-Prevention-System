/**
 * Counselor Alert System
 * 
 * Generates anonymized alerts for counselors when users show:
 * - Risk history + extended inactivity
 * 
 * NO personal data exposed - only anonymized user IDs
 * 
 * RULE-BASED LOGIC (Non-AI):
 * - Threshold-based alert generation
 * - Privacy-preserving anonymization
 */

/**
 * Generate counselor alert for a user
 * @param {string} userId - User ID (will be anonymized)
 * @param {Object} riskHistory - User's risk history
 * @param {Object} withdrawalData - Withdrawal detection data
 * @returns {Object} Anonymized alert or null
 */
function generateCounselorAlert(userId, riskHistory, withdrawalData) {
    // Only generate alert if:
    // 1. User has previous moderate/high risk
    // 2. Extended inactivity detected (5+ days)

    const hasPreviousRisk = riskHistory && (
        riskHistory.riskLevel === 'moderate' ||
        riskHistory.riskLevel === 'high'
    );

    const hasExtendedInactivity = withdrawalData &&
        withdrawalData.isWithdrawalDetected &&
        withdrawalData.consecutiveInactiveDays >= 5;

    if (!hasPreviousRisk || !hasExtendedInactivity) {
        return null;
    }

    // Generate anonymized user ID
    const anonymizedId = anonymizeUserId(userId);

    return {
        anonymizedUserId: anonymizedId,
        alertLevel: riskHistory.riskLevel,
        inactiveDays: withdrawalData.consecutiveInactiveDays,
        lastRiskScore: riskHistory.driftScore,
        timestamp: new Date().toISOString(),
        message: 'User with risk history has been inactive for extended period',
        recommendedAction: 'Consider wellness check',
        privacyNote: 'No personal data included - contact user directly for details'
    };
}

/**
 * Anonymize user ID for counselor dashboard
 * @param {string} userId - Original user ID
 * @returns {string} Anonymized ID
 */
function anonymizeUserId(userId) {
    // Create a consistent hash for the user ID
    // This allows tracking the same user across alerts without exposing identity
    const crypto = require('crypto');
    const hash = crypto.createHash('sha256').update(userId).digest('hex');
    return `USER-${hash.substring(0, 8).toUpperCase()}`;
}

/**
 * Get all active counselor alerts
 * @param {Array} users - All users
 * @param {Object} riskData - Risk data by userId
 * @param {Object} withdrawalData - Withdrawal data by userId
 * @returns {Array} Array of active alerts
 */
function getActiveCounselorAlerts(users, riskData, withdrawalData) {
    const alerts = [];

    for (const user of users) {
        const userId = user.userId;
        const risk = riskData[userId];
        const withdrawal = withdrawalData[userId];

        const alert = generateCounselorAlert(userId, risk, withdrawal);
        if (alert) {
            alerts.push(alert);
        }
    }

    // Sort by alert level (high first) and inactivity days (most first)
    alerts.sort((a, b) => {
        if (a.alertLevel === 'high' && b.alertLevel !== 'high') return -1;
        if (a.alertLevel !== 'high' && b.alertLevel === 'high') return 1;
        return b.inactiveDays - a.inactiveDays;
    });

    return alerts;
}

module.exports = {
    generateCounselorAlert,
    anonymizeUserId,
    getActiveCounselorAlerts
};
