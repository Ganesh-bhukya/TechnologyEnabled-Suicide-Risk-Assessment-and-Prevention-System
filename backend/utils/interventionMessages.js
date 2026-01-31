/**
 * Preventive Intervention Message Generator
 * 
 * Generates calm, supportive messages based on risk level.
 * NO alarming language, NO medical diagnosis.
 * 
 * RULE-BASED LOGIC (Non-AI):
 * - Pre-defined message templates
 * - Risk-level based selection
 * - Supportive tone only
 */

/**
 * Generate intervention message based on risk level
 * @param {string} riskLevel - 'stable', 'moderate', or 'high'
 * @param {Object} details - Additional context
 * @returns {Object} Intervention message
 */
function generateInterventionMessage(riskLevel, details = {}) {
    const messages = {
        stable: {
            title: '✨ You're Doing Great',
            message: 'Your patterns look healthy and stable. Keep up the good work!',
            suggestions: [
                'Continue your current routine',
                'Stay connected with friends and family',
                'Keep taking breaks when needed'
            ],
            tone: 'positive',
            urgency: 'none'
        },

        moderate: {
            title: '💛 Time for a Break?',
            message: 'We\'ve noticed some changes in your patterns. This might be a good time to pause and recharge.',
            suggestions: [
                'Take a 10-minute break to stretch or walk',
                'Try a breathing exercise (4-7-8: breathe in for 4, hold for 7, out for 8)',
                'Reach out to a friend for a quick chat',
                'Step away from screens for a bit',
                'Get some fresh air if possible'
            ],
            tone: 'gentle',
            urgency: 'low'
        },

        high: {
            title: '🤝 We're Here to Support You',
            message: 'Your patterns suggest you might be going through a challenging time. You don\'t have to face this alone.',
            suggestions: [
                'Consider reaching out to a trusted friend or family member',
                'Take a longer break from work or studies',
                'Contact a counselor or support service if you need to talk',
                'Focus on basic self-care: sleep, food, hydration',
                'Remember: it\'s okay to ask for help'
            ],
            resources: [
                {
                    name: 'Campus Counseling Center',
                    description: 'Free, confidential support',
                    action: 'Visit counseling center'
                },
                {
                    name: 'Crisis Helpline',
                    description: '24/7 support available',
                    action: 'Call helpline'
                },
                {
                    name: 'Trusted Contact',
                    description: 'Someone who cares about you',
                    action: 'Reach out to your trusted contact'
                }
            ],
            tone: 'supportive',
            urgency: 'medium'
        }
    };

    const baseMessage = messages[riskLevel] || messages.stable;

    // Add personalized context if available
    if (details.triggeredRules && details.triggeredRules.length > 0) {
        baseMessage.context = `We noticed: ${details.triggeredRules.join(', ')}`;
    }

    return {
        ...baseMessage,
        riskLevel,
        timestamp: new Date().toISOString(),
        disclaimer: 'This is a supportive suggestion, not medical advice'
    };
}

/**
 * Generate self-awareness message for stable users
 * @param {Object} metrics - Current metrics
 * @returns {Object} Self-awareness message
 */
function generateSelfAwarenessMessage(metrics) {
    const insights = [];

    if (metrics.focusStability && metrics.focusStability.level === 'very_stable') {
        insights.push('Your focus has been very consistent');
    }

    if (metrics.sleepHealth && metrics.sleepHealth.level === 'healthy') {
        insights.push('Your sleep patterns look healthy');
    }

    if (metrics.engagementTrend && metrics.engagementTrend.trend === 'increasing') {
        insights.push('Your engagement is growing');
    }

    return {
        title: '🌟 Pattern Insight',
        message: insights.length > 0
            ? `Great news! ${insights.join(', ')}.`
            : 'Your patterns are looking good. Keep it up!',
        type: 'positive_reinforcement'
    };
}

/**
 * Generate reminder based on user-defined safety rules
 * @param {Array} triggeredRules - Rules that were triggered
 * @returns {Object} Reminder message
 */
function generateSafetyRuleReminder(triggeredRules) {
    if (!triggeredRules || triggeredRules.length === 0) {
        return null;
    }

    const rule = triggeredRules[0]; // Focus on first triggered rule

    return {
        title: '⚡ Your Safety Rule Triggered',
        message: rule.message,
        action: rule.action === 'alert_contacts'
            ? 'We\'ve notified your trusted contacts'
            : 'This is a gentle reminder you set for yourself',
        ruleName: rule.rule,
        type: 'user_defined_reminder'
    };
}

module.exports = {
    generateInterventionMessage,
    generateSelfAwarenessMessage,
    generateSafetyRuleReminder
};
