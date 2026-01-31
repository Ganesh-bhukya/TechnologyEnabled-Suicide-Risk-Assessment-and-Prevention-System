/**
 * Behavioral Drift Detection Utility
 * 
 * RULE-BASED DRIFT DETECTION (Non-AI)
 * Detects deviations from a user's personal behavioral baseline.
 * Uses simple mathematical comparisons and thresholds.
 * 
 * NO MACHINE LEARNING - Fully transparent and explainable.
 */

/**
 * DRIFT DETECTION RULES
 * 
 * Each rule checks for a specific type of behavioral change:
 * 
 * 1. TYPING SPEED DRIFT
 *    - Trigger: Current typing speed < 70% of baseline
 *    - Indicates: Possible fatigue, low energy, or cognitive slowdown
 * 
 * 2. IDLE TIME DRIFT
 *    - Trigger: Current idle time > 140% of baseline (40% increase)
 *    - Indicates: Possible disengagement, distraction, or low motivation
 * 
 * 3. SESSION TIMING SHIFT
 *    - Trigger: Active hours shift significantly from typical pattern
 *    - Indicates: Possible sleep disruption or routine changes
 * 
 * 4. SESSION DURATION DRIFT
 *    - Trigger: Session duration < 60% or > 150% of baseline
 *    - Indicates: Possible avoidance or excessive usage
 * 
 * 5. ACTIVITY LEVEL DRIFT
 *    - Trigger: Click count < 50% of baseline
 *    - Indicates: Possible low engagement or energy
 */

/**
 * Calculate percentage change from baseline
 * 
 * @param {number} current - Current value
 * @param {number} baseline - Baseline value
 * @returns {number} Percentage change (positive = increase, negative = decrease)
 */
function calculatePercentageChange(current, baseline) {
    if (baseline === 0) return 0;
    return ((current - baseline) / baseline) * 100;
}

/**
 * Detect typing speed drift
 * 
 * RULE: Typing speed drops below 70% of baseline
 * 
 * @param {number} currentSpeed - Current typing speed (ms)
 * @param {number} baselineSpeed - Baseline typing speed (ms)
 * @returns {object} Drift detection result
 */
function detectTypingSpeedDrift(currentSpeed, baselineSpeed) {
    const percentChange = calculatePercentageChange(currentSpeed, baselineSpeed);
    const threshold = -30; // -30% = 70% of baseline

    // Higher typing speed (lower ms) is better, so we check if it increased (slowed down)
    const isDrifting = percentChange > Math.abs(threshold);

    // Calculate drift severity (0-100)
    let severity = 0;
    if (isDrifting) {
        // Map 30% to 100% change to 0-100 severity
        severity = Math.min(100, ((percentChange - Math.abs(threshold)) / 70) * 100);
    }

    return {
        isDrifting,
        severity: Math.round(severity),
        percentChange: Math.round(percentChange),
        threshold,
        explanation: isDrifting
            ? `Typing speed slowed by ${Math.round(Math.abs(percentChange))}% (threshold: ${Math.abs(threshold)}%)`
            : 'Typing speed within normal range'
    };
}

/**
 * Detect idle time drift
 * 
 * RULE: Idle time increases by more than 40%
 * 
 * @param {number} currentIdle - Current idle time (ms)
 * @param {number} baselineIdle - Baseline idle time (ms)
 * @returns {object} Drift detection result
 */
function detectIdleTimeDrift(currentIdle, baselineIdle) {
    const percentChange = calculatePercentageChange(currentIdle, baselineIdle);
    const threshold = 40; // 40% increase

    const isDrifting = percentChange > threshold;

    // Calculate drift severity (0-100)
    let severity = 0;
    if (isDrifting) {
        // Map 40% to 140% change to 0-100 severity
        severity = Math.min(100, ((percentChange - threshold) / 100) * 100);
    }

    return {
        isDrifting,
        severity: Math.round(severity),
        percentChange: Math.round(percentChange),
        threshold,
        explanation: isDrifting
            ? `Idle time increased by ${Math.round(percentChange)}% (threshold: ${threshold}%)`
            : 'Idle time within normal range'
    };
}

/**
 * Detect session timing shift
 * 
 * RULE: Current hour is outside typical active hours
 * 
 * @param {number} currentHour - Current hour (0-23)
 * @param {number[]} typicalHours - Typical active hours array
 * @returns {object} Drift detection result
 */
function detectSessionTimingShift(currentHour, typicalHours) {
    if (!typicalHours || typicalHours.length === 0) {
        return {
            isDrifting: false,
            severity: 0,
            explanation: 'No typical hours established yet'
        };
    }

    // Check if current hour is in typical hours
    const isTypicalHour = typicalHours.includes(currentHour);

    // Calculate how far from typical hours
    let minDistance = 24;
    for (const hour of typicalHours) {
        const distance = Math.min(
            Math.abs(currentHour - hour),
            24 - Math.abs(currentHour - hour) // Circular distance
        );
        minDistance = Math.min(minDistance, distance);
    }

    const isDrifting = !isTypicalHour;

    // Calculate severity based on distance from typical hours
    // 0 hours away = 0 severity
    // 12 hours away = 100 severity
    const severity = isDrifting ? Math.min(100, (minDistance / 12) * 100) : 0;

    return {
        isDrifting,
        severity: Math.round(severity),
        currentHour,
        typicalHours,
        hoursAway: minDistance,
        explanation: isDrifting
            ? `Active at ${currentHour}:00, ${minDistance}h from typical hours (${typicalHours.join(', ')})`
            : `Active during typical hours (${typicalHours.join(', ')})`
    };
}

/**
 * Detect session duration drift
 * 
 * RULE: Session duration < 60% or > 150% of baseline
 * 
 * @param {number} currentDuration - Current session duration (minutes)
 * @param {number} baselineDuration - Baseline session duration (minutes)
 * @returns {object} Drift detection result
 */
function detectSessionDurationDrift(currentDuration, baselineDuration) {
    const percentChange = calculatePercentageChange(currentDuration, baselineDuration);
    const lowerThreshold = -40; // 60% of baseline
    const upperThreshold = 50;  // 150% of baseline

    const isDrifting = percentChange < lowerThreshold || percentChange > upperThreshold;

    // Calculate drift severity (0-100)
    let severity = 0;
    if (percentChange < lowerThreshold) {
        // Too short
        severity = Math.min(100, ((Math.abs(lowerThreshold) - Math.abs(percentChange)) / 60) * 100);
    } else if (percentChange > upperThreshold) {
        // Too long
        severity = Math.min(100, ((percentChange - upperThreshold) / 100) * 100);
    }

    return {
        isDrifting,
        severity: Math.round(severity),
        percentChange: Math.round(percentChange),
        lowerThreshold,
        upperThreshold,
        explanation: isDrifting
            ? percentChange < lowerThreshold
                ? `Session ${Math.round(Math.abs(percentChange))}% shorter than baseline`
                : `Session ${Math.round(percentChange)}% longer than baseline`
            : 'Session duration within normal range'
    };
}

/**
 * Detect activity level drift
 * 
 * RULE: Click count < 50% of baseline
 * 
 * @param {number} currentClicks - Current click count
 * @param {number} baselineClicks - Baseline click count
 * @returns {object} Drift detection result
 */
function detectActivityLevelDrift(currentClicks, baselineClicks) {
    const percentChange = calculatePercentageChange(currentClicks, baselineClicks);
    const threshold = -50; // 50% of baseline

    const isDrifting = percentChange < threshold;

    // Calculate drift severity (0-100)
    let severity = 0;
    if (isDrifting) {
        // Map -50% to -100% change to 0-100 severity
        severity = Math.min(100, ((Math.abs(percentChange) - Math.abs(threshold)) / 50) * 100);
    }

    return {
        isDrifting,
        severity: Math.round(severity),
        percentChange: Math.round(percentChange),
        threshold,
        explanation: isDrifting
            ? `Activity level ${Math.round(Math.abs(percentChange))}% below baseline (threshold: ${Math.abs(threshold)}%)`
            : 'Activity level within normal range'
    };
}

/**
 * Calculate overall drift score (0-100)
 * 
 * SCORING LOGIC:
 * - Weighted average of all drift severities
 * - Higher weights for more critical indicators
 * - 0 = No drift, 100 = Maximum drift
 * 
 * WEIGHTS:
 * - Typing speed: 25% (critical indicator)
 * - Idle time: 25% (critical indicator)
 * - Session timing: 20% (important indicator)
 * - Session duration: 15% (moderate indicator)
 * - Activity level: 15% (moderate indicator)
 * 
 * @param {object} driftResults - Object containing all drift detection results
 * @returns {number} Overall drift score (0-100)
 */
function calculateDriftScore(driftResults) {
    const weights = {
        typingSpeed: 0.25,
        idleTime: 0.25,
        sessionTiming: 0.20,
        sessionDuration: 0.15,
        activityLevel: 0.15
    };

    const score =
        (driftResults.typingSpeed.severity * weights.typingSpeed) +
        (driftResults.idleTime.severity * weights.idleTime) +
        (driftResults.sessionTiming.severity * weights.sessionTiming) +
        (driftResults.sessionDuration.severity * weights.sessionDuration) +
        (driftResults.activityLevel.severity * weights.activityLevel);

    return Math.round(score);
}

/**
 * Get drift level description
 * 
 * @param {number} score - Drift score (0-100)
 * @returns {string} Drift level description
 */
function getDriftLevel(score) {
    if (score < 20) return 'minimal';
    if (score < 40) return 'low';
    if (score < 60) return 'moderate';
    if (score < 80) return 'high';
    return 'severe';
}

/**
 * Detect behavioral drift
 * 
 * Main function that runs all drift detection rules
 * 
 * @param {object} currentMetrics - Current session metrics
 * @param {object} baseline - User's behavioral baseline
 * @returns {object} Complete drift detection results
 */
function detectBehavioralDrift(currentMetrics, baseline) {
    // Validate inputs
    if (!currentMetrics) {
        throw new Error('Current metrics are required');
    }

    if (!baseline || !baseline.isEstablished) {
        return {
            hasDrift: false,
            driftScore: 0,
            level: 'minimal',
            message: 'Baseline not established yet - need more sessions',
            details: null
        };
    }

    // Run all drift detection rules
    const driftResults = {
        typingSpeed: detectTypingSpeedDrift(
            currentMetrics.typingSpeed || 0,
            baseline.avgTypingSpeed
        ),
        idleTime: detectIdleTimeDrift(
            currentMetrics.idleTime || 0,
            baseline.avgIdleTime
        ),
        sessionTiming: detectSessionTimingShift(
            currentMetrics.currentHour || new Date().getHours(),
            baseline.typicalActiveHours
        ),
        sessionDuration: detectSessionDurationDrift(
            currentMetrics.sessionDuration || 0,
            baseline.avgSessionDuration
        ),
        activityLevel: detectActivityLevelDrift(
            currentMetrics.clickCount || 0,
            baseline.avgClickCount
        )
    };

    // Calculate overall drift score
    const driftScore = calculateDriftScore(driftResults);
    const level = getDriftLevel(driftScore);
    const hasDrift = driftScore >= 20; // Threshold for significant drift

    // Count how many rules triggered
    const triggeredRules = Object.values(driftResults).filter(r => r.isDrifting).length;

    return {
        hasDrift,
        driftScore,
        level,
        triggeredRules,
        totalRules: 5,
        message: hasDrift
            ? `Behavioral drift detected (${triggeredRules}/${5} rules triggered)`
            : 'Behavior within normal range',
        details: driftResults,
        timestamp: new Date().toISOString()
    };
}

module.exports = {
    detectBehavioralDrift,
    detectTypingSpeedDrift,
    detectIdleTimeDrift,
    detectSessionTimingShift,
    detectSessionDurationDrift,
    detectActivityLevelDrift,
    calculateDriftScore,
    getDriftLevel
};
