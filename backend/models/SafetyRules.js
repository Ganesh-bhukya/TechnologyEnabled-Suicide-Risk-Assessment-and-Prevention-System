/**
 * Safety Rules Model
 * 
 * Allows users to define custom safety rules that override defaults.
 * Examples:
 * - "If I stop logging in for X days → remind me"
 * - "If my routine breaks → alert me"
 * 
 * NON-AI: All rules are user-defined thresholds
 */

const mongoose = require('mongoose');

const safetyRuleSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true
    },
    rules: {
        // Inactivity alert
        inactivityDays: {
            enabled: { type: Boolean, default: false },
            threshold: { type: Number, default: 3 }, // Days
            action: { type: String, default: 'remind_me' } // 'remind_me' or 'alert_contacts'
        },

        // Typing speed drop
        typingSpeedDrop: {
            enabled: { type: Boolean, default: false },
            threshold: { type: Number, default: 30 }, // Percentage drop
            action: { type: String, default: 'remind_me' }
        },

        // Late night usage
        lateNightUsage: {
            enabled: { type: Boolean, default: false },
            threshold: { type: Number, default: 30 }, // Percentage of sessions
            action: { type: String, default: 'remind_me' }
        },

        // Session duration change
        sessionDurationChange: {
            enabled: { type: Boolean, default: false },
            threshold: { type: Number, default: 50 }, // Percentage change
            action: { type: String, default: 'remind_me' }
        },

        // Routine break (time-of-day shift)
        routineBreak: {
            enabled: { type: Boolean, default: false },
            threshold: { type: Number, default: 3 }, // Hours shift
            action: { type: String, default: 'remind_me' }
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update timestamp on save
safetyRuleSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

// Static method to get or create safety rules for a user
safetyRuleSchema.statics.getOrCreateRules = async function (userId) {
    let rules = await this.findOne({ userId });

    if (!rules) {
        rules = await this.create({ userId });
    }

    return rules;
};

// Static method to update specific rule
safetyRuleSchema.statics.updateRule = async function (userId, ruleName, ruleConfig) {
    const rules = await this.getOrCreateRules(userId);

    if (rules.rules[ruleName]) {
        rules.rules[ruleName] = { ...rules.rules[ruleName], ...ruleConfig };
        await rules.save();
    }

    return rules;
};

// Static method to check if any user-defined rules are triggered
safetyRuleSchema.statics.checkUserRules = async function (userId, currentMetrics, baseline) {
    const rules = await this.getOrCreateRules(userId);
    const triggeredRules = [];

    // Check inactivity
    if (rules.rules.inactivityDays.enabled) {
        const daysSinceLastActivity = currentMetrics.daysSinceLastActivity || 0;
        if (daysSinceLastActivity >= rules.rules.inactivityDays.threshold) {
            triggeredRules.push({
                rule: 'inactivityDays',
                message: `You haven't been active for ${daysSinceLastActivity} days`,
                action: rules.rules.inactivityDays.action
            });
        }
    }

    // Check typing speed drop
    if (rules.rules.typingSpeedDrop.enabled && baseline) {
        const currentSpeed = currentMetrics.typingSpeed;
        const baselineSpeed = baseline.avgTypingSpeed;
        const dropPercentage = ((baselineSpeed - currentSpeed) / baselineSpeed) * 100;

        if (dropPercentage >= rules.rules.typingSpeedDrop.threshold) {
            triggeredRules.push({
                rule: 'typingSpeedDrop',
                message: `Your typing speed has dropped ${Math.round(dropPercentage)}%`,
                action: rules.rules.typingSpeedDrop.action
            });
        }
    }

    // Check late night usage
    if (rules.rules.lateNightUsage.enabled) {
        const lateNightPercentage = currentMetrics.lateNightPercentage || 0;
        if (lateNightPercentage >= rules.rules.lateNightUsage.threshold) {
            triggeredRules.push({
                rule: 'lateNightUsage',
                message: `${Math.round(lateNightPercentage)}% of your sessions are late at night`,
                action: rules.rules.lateNightUsage.action
            });
        }
    }

    // Check session duration change
    if (rules.rules.sessionDurationChange.enabled && baseline) {
        const currentDuration = currentMetrics.sessionDuration;
        const baselineDuration = baseline.avgSessionDuration;
        const changePercentage = Math.abs(((currentDuration - baselineDuration) / baselineDuration) * 100);

        if (changePercentage >= rules.rules.sessionDurationChange.threshold) {
            triggeredRules.push({
                rule: 'sessionDurationChange',
                message: `Your session duration has changed ${Math.round(changePercentage)}%`,
                action: rules.rules.sessionDurationChange.action
            });
        }
    }

    // Check routine break
    if (rules.rules.routineBreak.enabled && baseline) {
        const currentHour = currentMetrics.currentHour;
        const typicalHours = baseline.typicalActiveHours || [];
        const hourDifference = Math.min(...typicalHours.map(h => Math.abs(h - currentHour)));

        if (hourDifference >= rules.rules.routineBreak.threshold) {
            triggeredRules.push({
                rule: 'routineBreak',
                message: `You're active ${hourDifference} hours outside your typical routine`,
                action: rules.rules.routineBreak.action
            });
        }
    }

    return triggeredRules;
};

const SafetyRules = mongoose.model('SafetyRules', safetyRuleSchema);

module.exports = SafetyRules;
