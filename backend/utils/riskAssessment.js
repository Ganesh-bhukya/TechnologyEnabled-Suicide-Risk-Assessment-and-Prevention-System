/**
 * Backend Risk Assessment Utility
 * 
 * Compares current session metrics with user baseline and calculates
 * a risk score (0-100) based on behavioral deviations.
 * 
 * IMPORTANT: This does NOT diagnose mental health conditions.
 * It only detects behavioral pattern changes.
 */

/**
 * Calculate percentage deviation between current and baseline values
 * 
 * @param {number} current - Current metric value
 * @param {number} baseline - Baseline metric value
 * @returns {number} - Percentage deviation
 */
function calculateDeviation(current, baseline) {
    if (baseline === 0) return 0;
    return ((current - baseline) / baseline) * 100;
}

/**
 * Compare current metrics with baseline
 * 
 * @param {Object} currentMetrics - Current session metrics
 * @param {Object} baseline - User's baseline metrics
 * @returns {Object} - Deviations for each metric
 */
function compareWithBaseline(currentMetrics, baseline) {
    return {
        typingSpeed: calculateDeviation(
            currentMetrics.typingSpeed || 0,
            baseline.typingSpeed || 150
        ),
        clickCount: calculateDeviation(
            currentMetrics.clickCount || 0,
            baseline.clickCount || 50
        ),
        idleTime: calculateDeviation(
            currentMetrics.idleTime || 0,
            baseline.idleTime || 30000
        ),
        activeTime: calculateDeviation(
            currentMetrics.activeTime || 0,
            baseline.activeTime || 120000
        ),
        sessionDuration: calculateDeviation(
            currentMetrics.sessionDuration || 0,
            baseline.sessionDuration || 15
        )
    };
}

/**
 * Calculate risk score based on behavioral deviations
 * 
 * Uses rule-based logic to assign risk points.
 * NO mental health diagnosis - only behavioral pattern analysis.
 * 
 * @param {Object} deviations - Percentage deviations from baseline
 * @param {Object} currentMetrics - Current session metrics
 * @returns {Object} - Risk assessment result
 */
function calculateRiskScore(deviations, currentMetrics) {
    let riskScore = 0;
    const reasons = [];

    // Rule 1: Significant slowdown in typing (may indicate fatigue)
    if (deviations.typingSpeed > 50) {
        riskScore += 25;
        reasons.push('Typing speed significantly slower than usual');
    } else if (deviations.typingSpeed > 30) {
        riskScore += 15;
        reasons.push('Typing speed moderately slower');
    }

    // Rule 2: Dramatic increase in typing speed (may indicate agitation)
    if (deviations.typingSpeed < -40) {
        riskScore += 20;
        reasons.push('Typing speed unusually fast');
    }

    // Rule 3: Reduced interaction (fewer clicks)
    if (deviations.clickCount < -40) {
        riskScore += 20;
        reasons.push('Significantly reduced interaction activity');
    } else if (deviations.clickCount < -25) {
        riskScore += 10;
        reasons.push('Reduced interaction activity');
    }

    // Rule 4: Increased idle time (withdrawal behavior)
    if (deviations.idleTime > 50) {
        riskScore += 25;
        reasons.push('Much higher idle time than usual');
    } else if (deviations.idleTime > 30) {
        riskScore += 15;
        reasons.push('Increased idle time');
    }

    // Rule 5: Very low idle time (possible restlessness)
    const idlePercentage = currentMetrics.idleTime /
        (currentMetrics.activeTime + currentMetrics.idleTime) * 100;

    if (idlePercentage < 10 && deviations.idleTime < -30) {
        riskScore += 15;
        reasons.push('Unusually low idle time');
    }

    // Rule 6: Unusual session timing (late night usage)
    const currentHour = currentMetrics.currentHour || new Date().getHours();
    if (currentHour >= 0 && currentHour < 5) {
        riskScore += 15;
        reasons.push('Late night activity detected');
    }

    // Rule 7: Multiple concerning patterns (compound effect)
    const concerningPatterns = [
        deviations.typingSpeed > 30,
        deviations.clickCount < -25,
        deviations.idleTime > 30
    ].filter(Boolean).length;

    if (concerningPatterns >= 2) {
        riskScore += 10;
        reasons.push('Multiple behavioral changes detected');
    }

    // Cap risk score at 100
    riskScore = Math.min(riskScore, 100);

    // Determine risk level (NOT a diagnosis)
    let level = 'low';
    if (riskScore >= 60) {
        level = 'high';
    } else if (riskScore >= 35) {
        level = 'medium';
    }

    // Generate explanation
    const explanation = reasons.length > 0
        ? reasons.join('. ') + '.'
        : 'Behavior patterns are within normal range.';

    return {
        score: riskScore,
        level,
        explanation,
        reasons,
        deviations,
        timestamp: new Date().toISOString()
    };
}

/**
 * Assess risk for a user based on current metrics and baseline
 * 
 * Main function to be called by API endpoint
 * 
 * @param {Object} currentMetrics - Current session metrics
 * @param {Object} baseline - User's baseline (or null for default)
 * @returns {Object} - Complete risk assessment
 */
function assessRisk(currentMetrics, baseline = null) {
    // Use default baseline if none provided
    const defaultBaseline = {
        typingSpeed: 150,
        clickCount: 50,
        idleTime: 30000,
        activeTime: 120000,
        sessionDuration: 15
    };

    const userBaseline = baseline || defaultBaseline;

    // Calculate deviations
    const deviations = compareWithBaseline(currentMetrics, userBaseline);

    // Calculate risk score
    const riskAssessment = calculateRiskScore(deviations, currentMetrics);

    return {
        ...riskAssessment,
        baseline: userBaseline,
        currentMetrics,
        disclaimer: 'This is behavioral pattern analysis, not a medical diagnosis.'
    };
}

module.exports = {
    calculateDeviation,
    compareWithBaseline,
    calculateRiskScore,
    assessRisk
};
