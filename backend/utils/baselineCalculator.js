/**
 * Baseline Calculation Utility
 * 
 * Calculates a user's personal behavioral baseline from their first 5-7 sessions.
 * This baseline represents their "normal" behavior pattern.
 * 
 * RULE-BASED LOGIC (Non-AI):
 * - Uses simple statistical aggregation (mean, standard deviation)
 * - No machine learning or prediction models
 * - Transparent and explainable calculations
 */

/**
 * Calculate standard deviation
 * Measures how spread out values are from the mean
 * 
 * @param {number[]} values - Array of numbers
 * @param {number} mean - Mean of the values
 * @returns {number} Standard deviation
 */
function calculateStdDev(values, mean) {
    if (values.length === 0) return 0;

    const squaredDiffs = values.map(value => Math.pow(value - mean, 2));
    const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
    return Math.sqrt(variance);
}

/**
 * Find most common hours from session data
 * Returns hours where user is most active
 * 
 * @param {object[]} sessions - Array of session metrics
 * @returns {number[]} Array of typical active hours (0-23)
 */
function findTypicalActiveHours(sessions) {
    // Count sessions per hour
    const hourCounts = {};

    sessions.forEach(session => {
        const hour = session.hourOfDay || new Date(session.timestamp).getHours();
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });

    // Find hours with at least 2 sessions (or 1 if we have < 5 sessions)
    const threshold = sessions.length >= 5 ? 2 : 1;
    const typicalHours = Object.entries(hourCounts)
        .filter(([hour, count]) => count >= threshold)
        .map(([hour]) => parseInt(hour))
        .sort((a, b) => a - b);

    return typicalHours;
}

/**
 * Calculate Personal Behavioral Baseline
 * 
 * BASELINE RULES:
 * 1. Use first 5-7 sessions for initial baseline
 * 2. Calculate averages for all key metrics
 * 3. Calculate standard deviations for variability
 * 4. Identify typical active hours
 * 5. Mark as "established" once we have 5+ sessions
 * 
 * @param {object[]} sessions - Array of session metrics (sorted by timestamp, oldest first)
 * @param {number} maxSessions - Maximum sessions to use (default: 7)
 * @returns {object} Calculated baseline data
 */
function calculateBaseline(sessions, maxSessions = 7) {
    // STEP 1: Validate input
    if (!sessions || sessions.length === 0) {
        throw new Error('No sessions provided for baseline calculation');
    }

    // STEP 2: Select sessions for baseline
    // Use first 5-7 sessions (or all if less than maxSessions)
    const baselineSessions = sessions.slice(0, Math.min(sessions.length, maxSessions));
    const sessionCount = baselineSessions.length;

    console.log(`📊 Calculating baseline from ${sessionCount} sessions`);

    // STEP 3: Extract values for each metric
    const typingSpeeds = baselineSessions.map(s => s.typingSpeed || 0);
    const sessionDurations = baselineSessions.map(s => s.sessionDuration || 0);
    const idleTimes = baselineSessions.map(s => s.idleTime || 0);
    const activeTimes = baselineSessions.map(s => s.activeTime || 0);
    const clickCounts = baselineSessions.map(s => s.clickCount || 0);

    // STEP 4: Calculate averages (mean)
    const avgTypingSpeed = typingSpeeds.reduce((sum, val) => sum + val, 0) / sessionCount;
    const avgSessionDuration = sessionDurations.reduce((sum, val) => sum + val, 0) / sessionCount;
    const avgIdleTime = idleTimes.reduce((sum, val) => sum + val, 0) / sessionCount;
    const avgActiveTime = activeTimes.reduce((sum, val) => sum + val, 0) / sessionCount;
    const avgClickCount = clickCounts.reduce((sum, val) => sum + val, 0) / sessionCount;

    // STEP 5: Calculate standard deviations (variability)
    const typingSpeedStdDev = calculateStdDev(typingSpeeds, avgTypingSpeed);
    const sessionDurationStdDev = calculateStdDev(sessionDurations, avgSessionDuration);

    // STEP 6: Calculate idle percentage
    const totalTime = avgActiveTime + avgIdleTime;
    const avgIdlePercentage = totalTime > 0 ? (avgIdleTime / totalTime) * 100 : 0;

    // STEP 7: Find typical active hours
    const typicalActiveHours = findTypicalActiveHours(baselineSessions);

    // STEP 8: Create hour distribution map
    const hourDistribution = {};
    baselineSessions.forEach(session => {
        const hour = session.hourOfDay || new Date(session.timestamp).getHours();
        hourDistribution[hour] = (hourDistribution[hour] || 0) + 1;
    });

    // STEP 9: Determine if baseline is established
    // Need at least 5 sessions for a reliable baseline
    const isEstablished = sessionCount >= 5;

    // STEP 10: Build baseline object
    const baseline = {
        // Typing behavior
        avgTypingSpeed: Math.round(avgTypingSpeed),
        typingSpeedStdDev: Math.round(typingSpeedStdDev),

        // Session behavior
        avgSessionDuration: parseFloat(avgSessionDuration.toFixed(2)),
        sessionDurationStdDev: parseFloat(sessionDurationStdDev.toFixed(2)),

        // Activity patterns
        avgIdleTime: Math.round(avgIdleTime),
        avgActiveTime: Math.round(avgActiveTime),
        avgIdlePercentage: parseFloat(avgIdlePercentage.toFixed(2)),

        // Click behavior
        avgClickCount: Math.round(avgClickCount),

        // Time-of-day patterns
        typicalActiveHours,
        hourDistribution,

        // Metadata
        sessionsUsed: sessionCount,
        isEstablished,
        lastCalculated: new Date()
    };

    // STEP 11: Log baseline summary
    console.log('✅ Baseline calculated:');
    console.log(`   - Typing speed: ${baseline.avgTypingSpeed}ms (±${baseline.typingSpeedStdDev}ms)`);
    console.log(`   - Session duration: ${baseline.avgSessionDuration} min`);
    console.log(`   - Idle percentage: ${baseline.avgIdlePercentage}%`);
    console.log(`   - Typical hours: ${typicalActiveHours.join(', ')}`);
    console.log(`   - Established: ${isEstablished ? 'Yes' : 'No (need ' + (5 - sessionCount) + ' more sessions)'}`);

    return baseline;
}

/**
 * Check if baseline should be recalculated
 * 
 * Recalculate if:
 * 1. No baseline exists yet
 * 2. Baseline not established (< 5 sessions)
 * 3. More than 30 days since last calculation
 * 
 * @param {object|null} existingBaseline - Current baseline or null
 * @returns {boolean} True if should recalculate
 */
function shouldRecalculateBaseline(existingBaseline) {
    // No baseline exists
    if (!existingBaseline) {
        return true;
    }

    // Baseline not established yet
    if (!existingBaseline.isEstablished) {
        return true;
    }

    // Check if baseline is stale (> 30 days old)
    const lastCalculated = new Date(existingBaseline.lastCalculated);
    const daysSinceCalculation = (Date.now() - lastCalculated) / (1000 * 60 * 60 * 24);

    if (daysSinceCalculation > 30) {
        console.log(`⚠️  Baseline is ${Math.round(daysSinceCalculation)} days old, recalculating...`);
        return true;
    }

    return false;
}

/**
 * Get baseline quality description
 * 
 * @param {number} sessionsUsed - Number of sessions used for baseline
 * @returns {string} Quality description
 */
function getBaselineQuality(sessionsUsed) {
    if (sessionsUsed < 3) return 'Insufficient data';
    if (sessionsUsed < 5) return 'Preliminary';
    if (sessionsUsed < 7) return 'Good';
    return 'Excellent';
}

module.exports = {
    calculateBaseline,
    shouldRecalculateBaseline,
    getBaselineQuality,
    calculateStdDev,
    findTypicalActiveHours
};
