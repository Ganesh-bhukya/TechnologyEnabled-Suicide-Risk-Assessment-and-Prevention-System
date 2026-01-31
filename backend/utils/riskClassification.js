/**
 * Risk Level Classification
 * 
 * Classifies behavioral drift into risk levels for preventive support.
 * 
 * IMPORTANT ETHICAL GUIDELINES:
 * - NO mental health labels (e.g., "depressed", "anxious")
 * - NO medical diagnosis or clinical terms
 * - NO prediction of self-harm or suicide
 * - ONLY behavioral pattern descriptions
 * - FOCUS on preventive support and well-being
 * 
 * RULE-BASED CLASSIFICATION (Non-AI):
 * - Simple threshold-based categorization
 * - Fully transparent and explainable
 * - No machine learning or prediction models
 */

/**
 * RISK LEVEL DEFINITIONS
 * 
 * STABLE (0-30)
 * - Behavior within normal range
 * - Minor variations from baseline
 * - No intervention needed
 * 
 * MODERATE RISK (31-60)
 * - Noticeable behavioral changes
 * - Some drift from baseline patterns
 * - Gentle check-in recommended
 * 
 * HIGH RISK (61-100)
 * - Significant behavioral drift
 * - Multiple patterns changed
 * - Supportive intervention recommended
 */

/**
 * Risk level thresholds
 */
const RISK_THRESHOLDS = {
    stable: { min: 0, max: 30 },
    moderate: { min: 31, max: 60 },
    high: { min: 61, max: 100 }
};

/**
 * Classify risk level based on drift score
 * 
 * @param {number} driftScore - Drift score (0-100)
 * @returns {string} Risk level ('stable', 'moderate', 'high')
 */
function classifyRiskLevel(driftScore) {
    if (driftScore <= RISK_THRESHOLDS.stable.max) {
        return 'stable';
    } else if (driftScore <= RISK_THRESHOLDS.moderate.max) {
        return 'moderate';
    } else {
        return 'high';
    }
}

/**
 * Get risk level description (non-clinical)
 * 
 * @param {string} level - Risk level
 * @returns {string} User-friendly description
 */
function getRiskLevelDescription(level) {
    const descriptions = {
        stable: 'Your behavior patterns are within your normal range. Keep up the good work!',
        moderate: 'We noticed some changes in your usual patterns. Consider taking a break or reaching out to someone.',
        high: 'Your patterns have shifted significantly from your baseline. We encourage you to connect with your support network.'
    };

    return descriptions[level] || descriptions.stable;
}

/**
 * Get recommended actions based on risk level
 * 
 * @param {string} level - Risk level
 * @param {object} driftDetails - Detailed drift detection results
 * @returns {string[]} Array of recommended actions
 */
function getRecommendedActions(level, driftDetails) {
    const actions = [];

    if (level === 'stable') {
        actions.push('Continue your current routine');
        actions.push('Maintain healthy habits');
        return actions;
    }

    // Analyze which patterns triggered
    if (driftDetails) {
        if (driftDetails.typingSpeed?.isDrifting) {
            actions.push('Take regular breaks to avoid fatigue');
        }
        if (driftDetails.idleTime?.isDrifting) {
            actions.push('Try engaging in activities you enjoy');
        }
        if (driftDetails.sessionTiming?.isDrifting) {
            actions.push('Consider maintaining a consistent daily routine');
        }
        if (driftDetails.sessionDuration?.isDrifting) {
            if (driftDetails.sessionDuration.percentChange < 0) {
                actions.push('Spend quality time on activities that matter to you');
            } else {
                actions.push('Balance screen time with offline activities');
            }
        }
        if (driftDetails.activityLevel?.isDrifting) {
            actions.push('Engage in light physical activity or movement');
        }
    }

    // Add general recommendations based on level
    if (level === 'moderate') {
        actions.push('Reach out to a friend or family member');
        actions.push('Practice self-care activities');
    } else if (level === 'high') {
        actions.push('Connect with your trusted contacts');
        actions.push('Consider talking to a counselor or mentor');
        actions.push('Prioritize rest and self-care');
    }

    return actions;
}

/**
 * Get support message based on risk level
 * 
 * @param {string} level - Risk level
 * @returns {string} Supportive message
 */
function getSupportMessage(level) {
    const messages = {
        stable: '✅ You\'re doing great! Your patterns are healthy and consistent.',
        moderate: '💛 We\'re here for you. Small changes in routine are normal, but we want to check in.',
        high: '🤝 Your well-being matters. We encourage you to reach out to your support network.'
    };

    return messages[level] || messages.stable;
}

/**
 * Generate explainable risk assessment
 * 
 * @param {number} driftScore - Drift score (0-100)
 * @param {object} driftDetails - Detailed drift detection results
 * @param {string} context - User context
 * @returns {object} Complete risk assessment
 */
function generateRiskAssessment(driftScore, driftDetails, context = 'normal') {
    const level = classifyRiskLevel(driftScore);
    const description = getRiskLevelDescription(level);
    const actions = getRecommendedActions(level, driftDetails);
    const supportMessage = getSupportMessage(level);

    // Build explanation of what changed
    const changedPatterns = [];
    if (driftDetails) {
        Object.entries(driftDetails).forEach(([pattern, result]) => {
            if (result.isDrifting) {
                changedPatterns.push({
                    pattern,
                    explanation: result.explanation,
                    severity: result.severity
                });
            }
        });
    }

    return {
        riskLevel: level,
        driftScore,
        description,
        supportMessage,
        recommendedActions: actions,
        changedPatterns,
        context,
        explanation: {
            score: `Drift score: ${driftScore}/100`,
            classification: `Risk level: ${level.toUpperCase()} (${RISK_THRESHOLDS[level].min}-${RISK_THRESHOLDS[level].max})`,
            triggeredPatterns: `${changedPatterns.length} pattern(s) changed from baseline`,
            contextApplied: context !== 'normal' ? `${context} context adjustments applied` : 'Standard thresholds applied'
        },
        timestamp: new Date().toISOString(),

        // Ethical disclaimer
        disclaimer: 'This is NOT a medical diagnosis. This system detects behavioral pattern changes only. Please consult healthcare professionals for medical concerns.'
    };
}

/**
 * Get risk level color for UI
 * 
 * @param {string} level - Risk level
 * @returns {string} Color code
 */
function getRiskLevelColor(level) {
    const colors = {
        stable: '#10b981',    // Green
        moderate: '#f59e0b',  // Amber
        high: '#ef4444'       // Red
    };

    return colors[level] || colors.stable;
}

/**
 * Get risk level icon for UI
 * 
 * @param {string} level - Risk level
 * @returns {string} Icon emoji
 */
function getRiskLevelIcon(level) {
    const icons = {
        stable: '✅',
        moderate: '⚠️',
        high: '🚨'
    };

    return icons[level] || icons.stable;
}

/**
 * Check if trusted contacts should be notified
 * 
 * @param {string} level - Risk level
 * @param {number} consecutiveHighRiskDays - Number of consecutive days at high risk
 * @returns {boolean} True if contacts should be notified
 */
function shouldNotifyContacts(level, consecutiveHighRiskDays = 0) {
    // Only notify if high risk for 3+ consecutive days
    return level === 'high' && consecutiveHighRiskDays >= 3;
}

module.exports = {
    classifyRiskLevel,
    getRiskLevelDescription,
    getRecommendedActions,
    getSupportMessage,
    generateRiskAssessment,
    getRiskLevelColor,
    getRiskLevelIcon,
    shouldNotifyContacts,
    RISK_THRESHOLDS
};
