// Rule-based risk assessment (non-AI)

export function calculateRiskScore(deviations, currentMetrics) {
    let riskScore = 0;
    const reasons = [];

    // Rule 1: Significant slowdown in typing (may indicate fatigue or distress)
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
    if (deviations.idlePercentage > 50) {
        riskScore += 25;
        reasons.push('Much higher idle time than usual');
    } else if (deviations.idlePercentage > 30) {
        riskScore += 15;
        reasons.push('Increased idle time');
    }

    // Rule 5: Very low idle time (possible restlessness)
    if (currentMetrics.idlePercentage < 10 && deviations.idlePercentage < -30) {
        riskScore += 15;
        reasons.push('Unusually low idle time');
    }

    // Rule 6: Unusual session timing (late night usage)
    const currentHour = new Date().getHours();
    if (currentHour >= 0 && currentHour < 5) {
        riskScore += 15;
        reasons.push('Late night activity detected');
    }

    // Rule 7: Multiple concerning patterns (compound effect)
    const concerningPatterns = [
        deviations.typingSpeed > 30,
        deviations.clickCount < -25,
        deviations.idlePercentage > 30
    ].filter(Boolean).length;

    if (concerningPatterns >= 2) {
        riskScore += 10;
        reasons.push('Multiple behavioral changes detected');
    }

    // Cap risk score at 100
    riskScore = Math.min(riskScore, 100);

    // Determine risk level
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
        deviations
    };
}

export function getRiskLevelColor(level) {
    switch (level) {
        case 'high':
            return '#e53e3e';
        case 'medium':
            return '#ed8936';
        case 'low':
        default:
            return '#48bb78';
    }
}

export function getRiskLevelLabel(level) {
    switch (level) {
        case 'high':
            return 'High Risk';
        case 'medium':
            return 'Medium Risk';
        case 'low':
        default:
            return 'Low Risk';
    }
}
