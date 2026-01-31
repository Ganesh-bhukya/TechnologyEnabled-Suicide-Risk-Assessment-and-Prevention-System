/**
 * Context-Aware Threshold Adjustments
 * 
 * Adjusts drift detection thresholds based on user context
 * to reduce false positives during expected behavioral changes.
 * 
 * RULE-BASED LOGIC (Non-AI):
 * - Predefined threshold multipliers for each context
 * - Transparent and explainable adjustments
 * - No machine learning or prediction
 */

/**
 * CONTEXT DEFINITIONS
 * 
 * 1. EXAM WEEK
 *    - Expected: Longer sessions, more late-night activity, higher idle time
 *    - Adjustments: Relax session timing and idle time thresholds
 * 
 * 2. NIGHT SHIFT
 *    - Expected: Shifted active hours, different session patterns
 *    - Adjustments: Relax session timing thresholds significantly
 * 
 * 3. PROJECT DEADLINE
 *    - Expected: Longer sessions, increased activity, irregular timing
 *    - Adjustments: Relax session duration and timing thresholds
 * 
 * 4. NORMAL (default)
 *    - Standard thresholds apply
 */

/**
 * Context threshold multipliers
 * Higher multiplier = more lenient threshold (less sensitive)
 */
const CONTEXT_MULTIPLIERS = {
    normal: {
        typingSpeed: 1.0,
        idleTime: 1.0,
        sessionTiming: 1.0,
        sessionDuration: 1.0,
        activityLevel: 1.0
    },
    examWeek: {
        typingSpeed: 1.2,      // 20% more lenient
        idleTime: 1.5,         // 50% more lenient (expected during study breaks)
        sessionTiming: 1.8,    // 80% more lenient (late-night studying)
        sessionDuration: 1.4,  // 40% more lenient (longer study sessions)
        activityLevel: 1.1     // 10% more lenient
    },
    nightShift: {
        typingSpeed: 1.1,      // 10% more lenient
        idleTime: 1.2,         // 20% more lenient
        sessionTiming: 2.0,    // 100% more lenient (completely different hours)
        sessionDuration: 1.3,  // 30% more lenient
        activityLevel: 1.0     // No change
    },
    projectDeadline: {
        typingSpeed: 1.3,      // 30% more lenient (stress affects typing)
        idleTime: 1.3,         // 30% more lenient (thinking time)
        sessionTiming: 1.5,    // 50% more lenient (irregular hours)
        sessionDuration: 1.6,  // 60% more lenient (marathon sessions)
        activityLevel: 1.2     // 20% more lenient
    }
};

/**
 * Apply context-aware threshold adjustment
 * 
 * @param {number} threshold - Original threshold value
 * @param {number} multiplier - Context multiplier
 * @returns {number} Adjusted threshold
 */
function applyContextMultiplier(threshold, multiplier) {
    return threshold * multiplier;
}

/**
 * Detect typing speed drift with context awareness
 * 
 * @param {number} currentSpeed - Current typing speed (ms)
 * @param {number} baselineSpeed - Baseline typing speed (ms)
 * @param {string} context - User context ('normal', 'examWeek', 'nightShift', 'projectDeadline')
 * @returns {object} Drift detection result
 */
function detectTypingSpeedDriftWithContext(currentSpeed, baselineSpeed, context = 'normal') {
    const percentChange = ((currentSpeed - baselineSpeed) / baselineSpeed) * 100;
    const baseThreshold = -30; // -30% = 70% of baseline
    const multiplier = CONTEXT_MULTIPLIERS[context]?.typingSpeed || 1.0;
    const adjustedThreshold = applyContextMultiplier(baseThreshold, multiplier);

    const isDrifting = percentChange > Math.abs(adjustedThreshold);

    let severity = 0;
    if (isDrifting) {
        severity = Math.min(100, ((percentChange - Math.abs(adjustedThreshold)) / 70) * 100);
    }

    return {
        isDrifting,
        severity: Math.round(severity),
        percentChange: Math.round(percentChange),
        threshold: adjustedThreshold,
        baseThreshold,
        context,
        contextAdjustment: multiplier,
        explanation: isDrifting
            ? `Typing speed slowed by ${Math.round(Math.abs(percentChange))}% (${context} threshold: ${Math.abs(Math.round(adjustedThreshold))}%)`
            : `Typing speed within normal range for ${context} context`
    };
}

/**
 * Detect idle time drift with context awareness
 * 
 * @param {number} currentIdle - Current idle time (ms)
 * @param {number} baselineIdle - Baseline idle time (ms)
 * @param {string} context - User context
 * @returns {object} Drift detection result
 */
function detectIdleTimeDriftWithContext(currentIdle, baselineIdle, context = 'normal') {
    const percentChange = ((currentIdle - baselineIdle) / baselineIdle) * 100;
    const baseThreshold = 40; // 40% increase
    const multiplier = CONTEXT_MULTIPLIERS[context]?.idleTime || 1.0;
    const adjustedThreshold = applyContextMultiplier(baseThreshold, multiplier);

    const isDrifting = percentChange > adjustedThreshold;

    let severity = 0;
    if (isDrifting) {
        severity = Math.min(100, ((percentChange - adjustedThreshold) / 100) * 100);
    }

    return {
        isDrifting,
        severity: Math.round(severity),
        percentChange: Math.round(percentChange),
        threshold: adjustedThreshold,
        baseThreshold,
        context,
        contextAdjustment: multiplier,
        explanation: isDrifting
            ? `Idle time increased by ${Math.round(percentChange)}% (${context} threshold: ${Math.round(adjustedThreshold)}%)`
            : `Idle time within normal range for ${context} context`
    };
}

/**
 * Detect session timing shift with context awareness
 * 
 * @param {number} currentHour - Current hour (0-23)
 * @param {number[]} typicalHours - Typical active hours array
 * @param {string} context - User context
 * @returns {object} Drift detection result
 */
function detectSessionTimingShiftWithContext(currentHour, typicalHours, context = 'normal') {
    if (!typicalHours || typicalHours.length === 0) {
        return {
            isDrifting: false,
            severity: 0,
            context,
            explanation: 'No typical hours established yet'
        };
    }

    const isTypicalHour = typicalHours.includes(currentHour);

    let minDistance = 24;
    for (const hour of typicalHours) {
        const distance = Math.min(
            Math.abs(currentHour - hour),
            24 - Math.abs(currentHour - hour)
        );
        minDistance = Math.min(minDistance, distance);
    }

    // Apply context multiplier to distance threshold
    const multiplier = CONTEXT_MULTIPLIERS[context]?.sessionTiming || 1.0;
    const adjustedDistance = minDistance / multiplier;

    const isDrifting = !isTypicalHour && adjustedDistance > 2; // 2 hours threshold after adjustment

    const severity = isDrifting ? Math.min(100, (adjustedDistance / 12) * 100) : 0;

    return {
        isDrifting,
        severity: Math.round(severity),
        currentHour,
        typicalHours,
        hoursAway: minDistance,
        adjustedDistance: Math.round(adjustedDistance),
        context,
        contextAdjustment: multiplier,
        explanation: isDrifting
            ? `Active at ${currentHour}:00, ${minDistance}h from typical hours (${context} adjusted: ${Math.round(adjustedDistance)}h)`
            : `Active during acceptable hours for ${context} context`
    };
}

/**
 * Detect session duration drift with context awareness
 * 
 * @param {number} currentDuration - Current session duration (minutes)
 * @param {number} baselineDuration - Baseline session duration (minutes)
 * @param {string} context - User context
 * @returns {object} Drift detection result
 */
function detectSessionDurationDriftWithContext(currentDuration, baselineDuration, context = 'normal') {
    const percentChange = ((currentDuration - baselineDuration) / baselineDuration) * 100;
    const baseLowerThreshold = -40; // 60% of baseline
    const baseUpperThreshold = 50;  // 150% of baseline
    const multiplier = CONTEXT_MULTIPLIERS[context]?.sessionDuration || 1.0;

    const adjustedLowerThreshold = applyContextMultiplier(baseLowerThreshold, multiplier);
    const adjustedUpperThreshold = applyContextMultiplier(baseUpperThreshold, multiplier);

    const isDrifting = percentChange < adjustedLowerThreshold || percentChange > adjustedUpperThreshold;

    let severity = 0;
    if (percentChange < adjustedLowerThreshold) {
        severity = Math.min(100, ((Math.abs(adjustedLowerThreshold) - Math.abs(percentChange)) / 60) * 100);
    } else if (percentChange > adjustedUpperThreshold) {
        severity = Math.min(100, ((percentChange - adjustedUpperThreshold) / 100) * 100);
    }

    return {
        isDrifting,
        severity: Math.round(severity),
        percentChange: Math.round(percentChange),
        lowerThreshold: adjustedLowerThreshold,
        upperThreshold: adjustedUpperThreshold,
        baseLowerThreshold,
        baseUpperThreshold,
        context,
        contextAdjustment: multiplier,
        explanation: isDrifting
            ? percentChange < adjustedLowerThreshold
                ? `Session ${Math.round(Math.abs(percentChange))}% shorter (${context} threshold: ${Math.abs(Math.round(adjustedLowerThreshold))}%)`
                : `Session ${Math.round(percentChange)}% longer (${context} threshold: ${Math.round(adjustedUpperThreshold)}%)`
            : `Session duration acceptable for ${context} context`
    };
}

/**
 * Detect activity level drift with context awareness
 * 
 * @param {number} currentClicks - Current click count
 * @param {number} baselineClicks - Baseline click count
 * @param {string} context - User context
 * @returns {object} Drift detection result
 */
function detectActivityLevelDriftWithContext(currentClicks, baselineClicks, context = 'normal') {
    const percentChange = ((currentClicks - baselineClicks) / baselineClicks) * 100;
    const baseThreshold = -50; // 50% of baseline
    const multiplier = CONTEXT_MULTIPLIERS[context]?.activityLevel || 1.0;
    const adjustedThreshold = applyContextMultiplier(baseThreshold, multiplier);

    const isDrifting = percentChange < adjustedThreshold;

    let severity = 0;
    if (isDrifting) {
        severity = Math.min(100, ((Math.abs(percentChange) - Math.abs(adjustedThreshold)) / 50) * 100);
    }

    return {
        isDrifting,
        severity: Math.round(severity),
        percentChange: Math.round(percentChange),
        threshold: adjustedThreshold,
        baseThreshold,
        context,
        contextAdjustment: multiplier,
        explanation: isDrifting
            ? `Activity level ${Math.round(Math.abs(percentChange))}% below baseline (${context} threshold: ${Math.abs(Math.round(adjustedThreshold))}%)`
            : `Activity level acceptable for ${context} context`
    };
}

/**
 * Detect behavioral drift with context awareness
 * 
 * @param {object} currentMetrics - Current session metrics
 * @param {object} baseline - User's behavioral baseline
 * @param {string} context - User context ('normal', 'examWeek', 'nightShift', 'projectDeadline')
 * @returns {object} Complete drift detection results with context adjustments
 */
function detectBehavioralDriftWithContext(currentMetrics, baseline, context = 'normal') {
    if (!currentMetrics) {
        throw new Error('Current metrics are required');
    }

    if (!baseline || !baseline.isEstablished) {
        return {
            hasDrift: false,
            driftScore: 0,
            level: 'minimal',
            context,
            message: 'Baseline not established yet - need more sessions',
            details: null
        };
    }

    // Run all drift detection rules with context
    const driftResults = {
        typingSpeed: detectTypingSpeedDriftWithContext(
            currentMetrics.typingSpeed || 0,
            baseline.avgTypingSpeed,
            context
        ),
        idleTime: detectIdleTimeDriftWithContext(
            currentMetrics.idleTime || 0,
            baseline.avgIdleTime,
            context
        ),
        sessionTiming: detectSessionTimingShiftWithContext(
            currentMetrics.currentHour || new Date().getHours(),
            baseline.typicalActiveHours,
            context
        ),
        sessionDuration: detectSessionDurationDriftWithContext(
            currentMetrics.sessionDuration || 0,
            baseline.avgSessionDuration,
            context
        ),
        activityLevel: detectActivityLevelDriftWithContext(
            currentMetrics.clickCount || 0,
            baseline.avgClickCount,
            context
        )
    };

    // Calculate overall drift score (same weights as before)
    const weights = {
        typingSpeed: 0.25,
        idleTime: 0.25,
        sessionTiming: 0.20,
        sessionDuration: 0.15,
        activityLevel: 0.15
    };

    const driftScore = Math.round(
        (driftResults.typingSpeed.severity * weights.typingSpeed) +
        (driftResults.idleTime.severity * weights.idleTime) +
        (driftResults.sessionTiming.severity * weights.sessionTiming) +
        (driftResults.sessionDuration.severity * weights.sessionDuration) +
        (driftResults.activityLevel.severity * weights.activityLevel)
    );

    const level = driftScore < 20 ? 'minimal' : driftScore < 40 ? 'low' : driftScore < 60 ? 'moderate' : driftScore < 80 ? 'high' : 'severe';
    const hasDrift = driftScore >= 20;
    const triggeredRules = Object.values(driftResults).filter(r => r.isDrifting).length;

    return {
        hasDrift,
        driftScore,
        level,
        context,
        contextApplied: context !== 'normal',
        triggeredRules,
        totalRules: 5,
        message: hasDrift
            ? `Behavioral drift detected (${triggeredRules}/${5} rules triggered) - ${context} context applied`
            : `Behavior within normal range for ${context} context`,
        details: driftResults,
        timestamp: new Date().toISOString()
    };
}

module.exports = {
    detectBehavioralDriftWithContext,
    detectTypingSpeedDriftWithContext,
    detectIdleTimeDriftWithContext,
    detectSessionTimingShiftWithContext,
    detectSessionDurationDriftWithContext,
    detectActivityLevelDriftWithContext,
    CONTEXT_MULTIPLIERS
};
