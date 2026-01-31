// Baseline management for user behavior patterns

export function getBaseline(userId) {
    const key = `baseline_${userId}`;
    const stored = localStorage.getItem(key);

    if (stored) {
        return JSON.parse(stored);
    }

    // Return default baseline for new users
    return {
        avgTypingSpeed: 150,
        clickCount: 50,
        idlePercentage: 30,
        sessionDuration: 15,
        sessionCount: 0,
        lastUpdated: new Date().toISOString()
    };
}

export function updateBaseline(userId, currentMetrics) {
    const baseline = getBaseline(userId);

    // Use exponential moving average to update baseline
    // This gives more weight to recent behavior while maintaining history
    const alpha = 0.2; // Smoothing factor

    const updatedBaseline = {
        avgTypingSpeed: Math.round(
            alpha * currentMetrics.avgTypingSpeed + (1 - alpha) * baseline.avgTypingSpeed
        ),
        clickCount: Math.round(
            alpha * currentMetrics.clickCount + (1 - alpha) * baseline.clickCount
        ),
        idlePercentage: Math.round(
            alpha * currentMetrics.idlePercentage + (1 - alpha) * baseline.idlePercentage
        ),
        sessionDuration: currentMetrics.sessionDuration
            ? Math.round(alpha * currentMetrics.sessionDuration + (1 - alpha) * baseline.sessionDuration)
            : baseline.sessionDuration,
        sessionCount: baseline.sessionCount + 1,
        lastUpdated: new Date().toISOString()
    };

    const key = `baseline_${userId}`;
    localStorage.setItem(key, JSON.stringify(updatedBaseline));

    return updatedBaseline;
}

export function compareWithBaseline(userId, currentMetrics) {
    const baseline = getBaseline(userId);

    // Calculate percentage deviations
    const deviations = {
        typingSpeed: calculateDeviation(currentMetrics.avgTypingSpeed, baseline.avgTypingSpeed),
        clickCount: calculateDeviation(currentMetrics.clickCount, baseline.clickCount),
        idlePercentage: calculateDeviation(currentMetrics.idlePercentage, baseline.idlePercentage),
        sessionDuration: currentMetrics.sessionDuration
            ? calculateDeviation(currentMetrics.sessionDuration, baseline.sessionDuration)
            : 0
    };

    return deviations;
}

function calculateDeviation(current, baseline) {
    if (baseline === 0) return 0;
    return ((current - baseline) / baseline) * 100;
}

export function resetBaseline(userId) {
    const key = `baseline_${userId}`;
    localStorage.removeItem(key);
}
