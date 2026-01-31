/**
 * Digital Burnout Passport Calculator
 * 
 * Creates a non-AI burnout profile showing:
 * - Focus stability (typing speed consistency)
 * - Sleep disruption indicator (late-night usage)
 * - Engagement trend (session frequency over time)
 * 
 * RULE-BASED LOGIC (Non-AI):
 * - Statistical calculations only
 * - Threshold-based indicators
 * - Fully explainable
 */

/**
 * Calculate focus stability based on typing speed consistency
 * @param {Array} metrics - Recent behavioral metrics
 * @returns {Object} Focus stability assessment
 */
function calculateFocusStability(metrics) {
    if (!metrics || metrics.length < 3) {
        return {
            score: null,
            level: 'insufficient_data',
            explanation: 'Not enough data to assess focus stability'
        };
    }

    // Get typing speeds
    const typingSpeeds = metrics.map(m => m.typingSpeed).filter(s => s > 0);

    if (typingSpeeds.length < 3) {
        return {
            score: null,
            level: 'insufficient_data',
            explanation: 'Not enough typing data'
        };
    }

    // Calculate standard deviation (measure of consistency)
    const mean = typingSpeeds.reduce((a, b) => a + b, 0) / typingSpeeds.length;
    const variance = typingSpeeds.reduce((sum, speed) => sum + Math.pow(speed - mean, 2), 0) / typingSpeeds.length;
    const stdDev = Math.sqrt(variance);

    // Calculate coefficient of variation (CV) - normalized measure of variability
    const cv = (stdDev / mean) * 100;

    // Lower CV = more stable focus
    // CV < 15% = Very Stable
    // CV 15-30% = Stable
    // CV 30-50% = Moderate
    // CV > 50% = Unstable

    let level, score, explanation;

    if (cv < 15) {
        level = 'very_stable';
        score = 90;
        explanation = 'Your typing patterns are very consistent, indicating stable focus';
    } else if (cv < 30) {
        level = 'stable';
        score = 70;
        explanation = 'Your typing patterns are fairly consistent';
    } else if (cv < 50) {
        level = 'moderate';
        score = 50;
        explanation = 'Your typing patterns show some variation, which is normal';
    } else {
        level = 'unstable';
        score = 30;
        explanation = 'Your typing patterns vary significantly - this may indicate fluctuating focus';
    }

    return {
        score,
        level,
        explanation,
        coefficientOfVariation: Math.round(cv),
        avgTypingSpeed: Math.round(mean),
        consistency: 100 - Math.min(cv, 100)
    };
}

/**
 * Calculate sleep disruption based on late-night usage
 * @param {Array} metrics - Recent behavioral metrics
 * @returns {Object} Sleep disruption assessment
 */
function calculateSleepDisruption(metrics) {
    if (!metrics || metrics.length < 3) {
        return {
            score: null,
            level: 'insufficient_data',
            explanation: 'Not enough data to assess sleep patterns'
        };
    }

    // Count sessions in unhealthy hours
    const lateNightSessions = metrics.filter(m => {
        const hour = m.currentHour;
        // Late night: 11 PM - 5 AM (23-5)
        return hour >= 23 || hour <= 5;
    }).length;

    const earlyMorningSessions = metrics.filter(m => {
        const hour = m.currentHour;
        // Very early: 12 AM - 4 AM (0-4)
        return hour >= 0 && hour <= 4;
    }).length;

    const totalSessions = metrics.length;
    const lateNightPercentage = (lateNightSessions / totalSessions) * 100;
    const earlyMorningPercentage = (earlyMorningSessions / totalSessions) * 100;

    // Calculate disruption score
    // 0% late night = score 100 (no disruption)
    // 100% late night = score 0 (severe disruption)
    const disruptionScore = 100 - lateNightPercentage;

    let level, explanation;

    if (lateNightPercentage < 10) {
        level = 'healthy';
        explanation = 'Your usage patterns suggest healthy sleep habits';
    } else if (lateNightPercentage < 30) {
        level = 'mild';
        explanation = 'Some late-night activity detected - consider earlier sleep';
    } else if (lateNightPercentage < 50) {
        level = 'moderate';
        explanation = 'Frequent late-night activity may be affecting your sleep';
    } else {
        level = 'severe';
        explanation = 'Significant late-night activity - sleep may be disrupted';
    }

    return {
        score: Math.round(disruptionScore),
        level,
        explanation,
        lateNightSessions,
        lateNightPercentage: Math.round(lateNightPercentage),
        earlyMorningSessions,
        recommendation: lateNightPercentage > 20 ? 'Try to reduce late-night screen time for better sleep' : null
    };
}

/**
 * Calculate engagement trend over time
 * @param {Array} metrics - All behavioral metrics (chronological)
 * @returns {Object} Engagement trend assessment
 */
function calculateEngagementTrend(metrics) {
    if (!metrics || metrics.length < 7) {
        return {
            score: null,
            trend: 'insufficient_data',
            explanation: 'Not enough data to assess engagement trend (need 7+ sessions)'
        };
    }

    // Split into two halves: recent vs older
    const midpoint = Math.floor(metrics.length / 2);
    const olderHalf = metrics.slice(0, midpoint);
    const recentHalf = metrics.slice(midpoint);

    // Calculate average session duration for each half
    const olderAvgDuration = olderHalf.reduce((sum, m) => sum + (m.sessionDuration || 0), 0) / olderHalf.length;
    const recentAvgDuration = recentHalf.reduce((sum, m) => sum + (m.sessionDuration || 0), 0) / recentHalf.length;

    // Calculate average click count for each half
    const olderAvgClicks = olderHalf.reduce((sum, m) => sum + (m.clickCount || 0), 0) / olderHalf.length;
    const recentAvgClicks = recentHalf.reduce((sum, m) => sum + (m.clickCount || 0), 0) / recentHalf.length;

    // Calculate percentage change
    const durationChange = ((recentAvgDuration - olderAvgDuration) / olderAvgDuration) * 100;
    const clickChange = ((recentAvgClicks - olderAvgClicks) / olderAvgClicks) * 100;

    // Average the two metrics for overall engagement change
    const overallChange = (durationChange + clickChange) / 2;

    // Determine trend
    let trend, score, explanation;

    if (overallChange > 20) {
        trend = 'increasing';
        score = 80;
        explanation = 'Your engagement is increasing - you\'re more active recently';
    } else if (overallChange > 5) {
        trend = 'slightly_increasing';
        score = 70;
        explanation = 'Your engagement is slightly increasing';
    } else if (overallChange > -5) {
        trend = 'stable';
        score = 60;
        explanation = 'Your engagement is stable';
    } else if (overallChange > -20) {
        trend = 'slightly_decreasing';
        score = 40;
        explanation = 'Your engagement is slightly decreasing';
    } else {
        trend = 'decreasing';
        score = 20;
        explanation = 'Your engagement is decreasing - you\'re less active recently';
    }

    return {
        score,
        trend,
        explanation,
        changePercentage: Math.round(overallChange),
        recentAvgDuration: Math.round(recentAvgDuration),
        olderAvgDuration: Math.round(olderAvgDuration),
        recentAvgClicks: Math.round(recentAvgClicks),
        olderAvgClicks: Math.round(olderAvgClicks)
    };
}

/**
 * Generate complete Digital Burnout Passport
 * @param {Array} metrics - User's behavioral metrics
 * @returns {Object} Complete burnout passport
 */
function generateBurnoutPassport(metrics) {
    const focusStability = calculateFocusStability(metrics);
    const sleepDisruption = calculateSleepDisruption(metrics);
    const engagementTrend = calculateEngagementTrend(metrics);

    // Calculate overall burnout risk score
    // Higher score = lower burnout risk
    const scores = [
        focusStability.score,
        sleepDisruption.score,
        engagementTrend.score
    ].filter(s => s !== null);

    const overallScore = scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : null;

    let overallLevel, overallMessage;

    if (overallScore === null) {
        overallLevel = 'insufficient_data';
        overallMessage = 'Keep using the app to build your burnout profile';
    } else if (overallScore >= 70) {
        overallLevel = 'low_risk';
        overallMessage = 'Your patterns suggest low burnout risk - keep it up!';
    } else if (overallScore >= 50) {
        overallLevel = 'moderate_risk';
        overallMessage = 'Some signs of stress - consider taking breaks';
    } else {
        overallLevel = 'high_risk';
        overallMessage = 'Multiple burnout indicators detected - prioritize self-care';
    }

    return {
        overallScore,
        overallLevel,
        overallMessage,
        focusStability,
        sleepDisruption,
        engagementTrend,
        timestamp: new Date().toISOString(),
        sessionsAnalyzed: metrics.length,
        disclaimer: 'This is a behavioral pattern analysis, not a medical diagnosis'
    };
}

module.exports = {
    calculateFocusStability,
    calculateSleepDisruption,
    calculateEngagementTrend,
    generateBurnoutPassport
};
