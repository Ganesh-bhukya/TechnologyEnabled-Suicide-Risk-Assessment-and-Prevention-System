/**
 * Digital Withdrawal Detection
 * 
 * Detects patterns of sudden disengagement from digital activity.
 * 
 * ETHICAL GUIDELINES:
 * - NO mental health diagnosis
 * - NO medical classification
 * - ONLY behavioral pattern observation
 * - Flag as "Digital Withdrawal Risk" (descriptive, not diagnostic)
 * 
 * RULE-BASED DETECTION (Non-AI):
 * - Simple pattern matching
 * - Threshold-based logic
 * - Fully transparent and explainable
 */

/**
 * WITHDRAWAL DETECTION RULES
 * 
 * 1. SUDDEN STOP
 *    - User was active, then suddenly stopped
 *    - No sessions for 2+ consecutive days
 *    - Previous pattern showed regular activity
 * 
 * 2. CONSECUTIVE INACTIVITY
 *    - No interaction for 3+ consecutive days
 *    - Baseline shows user typically active
 * 
 * 3. SHARP USAGE DROP
 *    - Session frequency drops by >80%
 *    - Compared to recent 7-day average
 */

/**
 * Calculate days since last activity
 * 
 * @param {Date} lastActivityDate - Last activity timestamp
 * @returns {number} Days since last activity
 */
function calculateDaysSinceLastActivity(lastActivityDate) {
    if (!lastActivityDate) return Infinity;

    const now = new Date();
    const last = new Date(lastActivityDate);
    const diffMs = now - last;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    return Math.floor(diffDays);
}

/**
 * Detect sudden stop in activity
 * 
 * RULE: User was active, then no sessions for 2+ days
 * 
 * @param {number} daysSinceLastActivity - Days since last session
 * @param {number} typicalFrequency - Typical sessions per week from baseline
 * @returns {object} Detection result
 */
function detectSuddenStop(daysSinceLastActivity, typicalFrequency) {
    // If user typically active (3+ sessions/week) but hasn't logged in for 2+ days
    const isTypicallyActive = typicalFrequency >= 3;
    const hasStoppedSuddenly = daysSinceLastActivity >= 2;

    const isDetected = isTypicallyActive && hasStoppedSuddenly;

    return {
        isDetected,
        daysSinceLastActivity,
        typicalFrequency,
        severity: isDetected ? Math.min(100, (daysSinceLastActivity / 7) * 100) : 0,
        explanation: isDetected
            ? `No activity for ${daysSinceLastActivity} days (typically active ${typicalFrequency}x/week)`
            : 'Activity pattern normal'
    };
}

/**
 * Detect consecutive inactivity
 * 
 * RULE: No interaction for 3+ consecutive days
 * 
 * @param {number} consecutiveInactiveDays - Consecutive days without activity
 * @param {boolean} hasEstablishedBaseline - Whether baseline exists
 * @returns {object} Detection result
 */
function detectConsecutiveInactivity(consecutiveInactiveDays, hasEstablishedBaseline) {
    if (!hasEstablishedBaseline) {
        return {
            isDetected: false,
            severity: 0,
            explanation: 'Baseline not established yet'
        };
    }

    const threshold = 3; // 3 days
    const isDetected = consecutiveInactiveDays >= threshold;

    return {
        isDetected,
        consecutiveInactiveDays,
        threshold,
        severity: isDetected ? Math.min(100, ((consecutiveInactiveDays - threshold) / 4) * 100) : 0,
        explanation: isDetected
            ? `${consecutiveInactiveDays} consecutive days without activity`
            : `Activity within normal range (${consecutiveInactiveDays} days)`
    };
}

/**
 * Detect sharp usage drop
 * 
 * RULE: Session frequency drops by >80% from recent average
 * 
 * @param {number} recentSessionCount - Sessions in last 7 days
 * @param {number} previousSessionCount - Sessions in previous 7 days
 * @returns {object} Detection result
 */
function detectSharpUsageDrop(recentSessionCount, previousSessionCount) {
    if (previousSessionCount === 0) {
        return {
            isDetected: false,
            severity: 0,
            explanation: 'Insufficient historical data'
        };
    }

    const percentDrop = ((previousSessionCount - recentSessionCount) / previousSessionCount) * 100;
    const threshold = 80; // 80% drop

    const isDetected = percentDrop >= threshold;

    return {
        isDetected,
        percentDrop: Math.round(percentDrop),
        threshold,
        recentSessionCount,
        previousSessionCount,
        severity: isDetected ? Math.min(100, ((percentDrop - threshold) / 20) * 100) : 0,
        explanation: isDetected
            ? `Session frequency dropped ${Math.round(percentDrop)}% (${previousSessionCount} → ${recentSessionCount} sessions/week)`
            : `Session frequency stable (${Math.round(percentDrop)}% change)`
    };
}

/**
 * Calculate withdrawal risk score (0-100)
 * 
 * @param {object} detectionResults - Results from all detection rules
 * @returns {number} Withdrawal risk score
 */
function calculateWithdrawalScore(detectionResults) {
    const weights = {
        suddenStop: 0.40,        // Highest weight - most critical
        consecutiveInactivity: 0.35,
        sharpUsageDrop: 0.25
    };

    const score =
        (detectionResults.suddenStop.severity * weights.suddenStop) +
        (detectionResults.consecutiveInactivity.severity * weights.consecutiveInactivity) +
        (detectionResults.sharpUsageDrop.severity * weights.sharpUsageDrop);

    return Math.round(score);
}

/**
 * Get withdrawal risk level
 * 
 * @param {number} score - Withdrawal score (0-100)
 * @returns {string} Risk level
 */
function getWithdrawalRiskLevel(score) {
    if (score < 30) return 'low';
    if (score < 60) return 'moderate';
    return 'high';
}

/**
 * Detect digital withdrawal patterns
 * 
 * Main function that runs all withdrawal detection rules
 * 
 * @param {object} activityData - User activity data
 * @returns {object} Complete withdrawal detection results
 */
function detectDigitalWithdrawal(activityData) {
    const {
        lastActivityDate,
        consecutiveInactiveDays = 0,
        recentSessionCount = 0,      // Last 7 days
        previousSessionCount = 0,    // Previous 7 days
        typicalFrequency = 0,        // From baseline
        hasEstablishedBaseline = false
    } = activityData;

    // Calculate days since last activity
    const daysSinceLastActivity = calculateDaysSinceLastActivity(lastActivityDate);

    // Run all detection rules
    const detectionResults = {
        suddenStop: detectSuddenStop(daysSinceLastActivity, typicalFrequency),
        consecutiveInactivity: detectConsecutiveInactivity(consecutiveInactiveDays, hasEstablishedBaseline),
        sharpUsageDrop: detectSharpUsageDrop(recentSessionCount, previousSessionCount)
    };

    // Calculate overall withdrawal score
    const withdrawalScore = calculateWithdrawalScore(detectionResults);
    const riskLevel = getWithdrawalRiskLevel(withdrawalScore);
    const isWithdrawalDetected = withdrawalScore >= 30; // Threshold for flagging

    // Count triggered rules
    const triggeredRules = Object.values(detectionResults).filter(r => r.isDetected).length;

    return {
        isWithdrawalDetected,
        withdrawalScore,
        riskLevel,
        triggeredRules,
        totalRules: 3,
        flag: isWithdrawalDetected ? 'Digital Withdrawal Risk' : 'Normal Activity',
        message: isWithdrawalDetected
            ? `Detected ${triggeredRules} withdrawal pattern(s) - User may be disengaging`
            : 'User activity patterns are normal',
        details: detectionResults,
        recommendations: isWithdrawalDetected ? [
            'Reach out to user with gentle check-in message',
            'Consider notifying trusted contacts if pattern continues',
            'Offer supportive resources and encouragement'
        ] : [
            'Continue monitoring activity patterns',
            'No immediate action needed'
        ],
        timestamp: new Date().toISOString(),

        // Ethical disclaimer
        disclaimer: 'This is NOT a diagnosis. This system only detects activity pattern changes. Professional help should be sought for mental health concerns.'
    };
}

/**
 * Get activity summary for UI
 * 
 * @param {object} withdrawalResult - Withdrawal detection result
 * @returns {object} User-friendly summary
 */
function getActivitySummary(withdrawalResult) {
    const { isWithdrawalDetected, withdrawalScore, riskLevel, details } = withdrawalResult;

    let summary = {
        status: isWithdrawalDetected ? 'warning' : 'normal',
        icon: isWithdrawalDetected ? '⚠️' : '✅',
        color: isWithdrawalDetected ? '#f59e0b' : '#10b981',
        title: isWithdrawalDetected ? 'Activity Pattern Change Detected' : 'Activity Normal',
        score: withdrawalScore,
        level: riskLevel
    };

    // Add specific details
    if (details.suddenStop.isDetected) {
        summary.primaryConcern = `No activity for ${details.suddenStop.daysSinceLastActivity} days`;
    } else if (details.consecutiveInactivity.isDetected) {
        summary.primaryConcern = `${details.consecutiveInactivity.consecutiveInactiveDays} consecutive inactive days`;
    } else if (details.sharpUsageDrop.isDetected) {
        summary.primaryConcern = `${details.sharpUsageDrop.percentDrop}% drop in activity`;
    }

    return summary;
}

module.exports = {
    detectDigitalWithdrawal,
    detectSuddenStop,
    detectConsecutiveInactivity,
    detectSharpUsageDrop,
    calculateWithdrawalScore,
    getWithdrawalRiskLevel,
    getActivitySummary,
    calculateDaysSinceLastActivity
};
