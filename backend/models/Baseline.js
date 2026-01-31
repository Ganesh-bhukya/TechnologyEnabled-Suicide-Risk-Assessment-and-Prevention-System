/**
 * MongoDB Schema for User Behavioral Baseline
 * 
 * Stores the "normal" behavior pattern for each user.
 * This baseline is calculated from the first 5-7 sessions.
 * Used to detect behavioral drift (deviations from normal).
 * 
 * Privacy-first: Only stores aggregated metrics, no personal data.
 */

const mongoose = require('mongoose');

/**
 * Baseline Schema
 * 
 * Represents a user's normal behavioral pattern.
 * Calculated from initial sessions and updated periodically.
 */
const baselineSchema = new mongoose.Schema({
    // User identifier (links to User model)
    userId: {
        type: String,
        required: true,
        unique: true,
        index: true,
        trim: true
    },

    // === TYPING BEHAVIOR ===

    /**
     * Average typing speed in milliseconds between keystrokes
     * Lower = faster typing, Higher = slower typing
     * Example: 150ms = ~400 characters per minute
     */
    avgTypingSpeed: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    /**
     * Standard deviation of typing speed
     * Measures consistency of typing
     * Higher = more variable typing speed
     */
    typingSpeedStdDev: {
        type: Number,
        min: 0,
        default: 0
    },

    // === SESSION BEHAVIOR ===

    /**
     * Average session duration in minutes
     * How long user typically stays on the platform
     * Example: 15.5 minutes
     */
    avgSessionDuration: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    /**
     * Standard deviation of session duration
     * Measures consistency of session length
     */
    sessionDurationStdDev: {
        type: Number,
        min: 0,
        default: 0
    },

    // === ACTIVITY PATTERNS ===

    /**
     * Average idle time in milliseconds
     * How much time user is inactive during sessions
     * Example: 120000ms = 2 minutes
     */
    avgIdleTime: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    /**
     * Average active time in milliseconds
     * How much time user is actively interacting
     */
    avgActiveTime: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    /**
     * Average idle percentage (0-100)
     * What percentage of session is idle
     * Example: 25 = 25% idle, 75% active
     */
    avgIdlePercentage: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },

    // === CLICK BEHAVIOR ===

    /**
     * Average click count per session
     * How many clicks user typically makes
     */
    avgClickCount: {
        type: Number,
        min: 0,
        default: 0
    },

    // === TIME-OF-DAY PATTERNS ===

    /**
     * Typical active hours (array of hours 0-23)
     * Hours when user is most active
     * Example: [9, 10, 14, 15, 20] = active at 9am, 10am, 2pm, 3pm, 8pm
     */
    typicalActiveHours: {
        type: [Number],
        default: [],
        validate: {
            validator: function (hours) {
                return hours.every(h => h >= 0 && h <= 23);
            },
            message: 'Hours must be between 0 and 23'
        }
    },

    /**
     * Hour distribution (count of sessions per hour)
     * Object mapping hour -> session count
     * Example: { "9": 5, "14": 3 } = 5 sessions at 9am, 3 at 2pm
     */
    hourDistribution: {
        type: Map,
        of: Number,
        default: new Map()
    },

    // === BASELINE METADATA ===

    /**
     * Number of sessions used to calculate baseline
     * Should be 5-7 for initial baseline
     */
    sessionsUsed: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    /**
     * Is baseline established?
     * True if we have enough data (5+ sessions)
     * False if still collecting initial data
     */
    isEstablished: {
        type: Boolean,
        default: false
    },

    /**
     * When baseline was last calculated
     */
    lastCalculated: {
        type: Date,
        default: Date.now
    },

    /**
     * When baseline was first created
     */
    createdAt: {
        type: Date,
        default: Date.now,
        immutable: true
    },

    /**
     * When baseline was last updated
     */
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    collection: 'baselines'
});

/**
 * Indexes for Optimized Queries
 */
baselineSchema.index({ userId: 1 }, { unique: true });
baselineSchema.index({ isEstablished: 1 });
baselineSchema.index({ lastCalculated: -1 });

/**
 * Instance Methods
 */

/**
 * Check if baseline needs recalculation
 * Recalculate if:
 * - Not established yet (< 5 sessions)
 * - More than 30 days since last calculation
 */
baselineSchema.methods.needsRecalculation = function () {
    if (!this.isEstablished) {
        return true;
    }

    const daysSinceCalculation = (Date.now() - this.lastCalculated) / (1000 * 60 * 60 * 24);
    return daysSinceCalculation > 30;
};

/**
 * Get typical active hours as a readable string
 */
baselineSchema.methods.getTypicalActiveHoursString = function () {
    if (this.typicalActiveHours.length === 0) {
        return 'No pattern established';
    }

    const hours = this.typicalActiveHours.sort((a, b) => a - b);
    return hours.map(h => `${h}:00`).join(', ');
};

/**
 * Static Methods
 */

/**
 * Get baseline for a user
 */
baselineSchema.statics.getBaseline = function (userId) {
    return this.findOne({ userId }).lean();
};

/**
 * Check if user has established baseline
 */
baselineSchema.statics.hasEstablishedBaseline = async function (userId) {
    const baseline = await this.findOne({ userId, isEstablished: true }).lean();
    return !!baseline;
};

/**
 * Create or update baseline for a user
 */
baselineSchema.statics.upsertBaseline = async function (userId, baselineData) {
    return await this.findOneAndUpdate(
        { userId },
        {
            ...baselineData,
            updatedAt: new Date(),
            lastCalculated: new Date()
        },
        {
            upsert: true,
            new: true,
            setDefaultsOnInsert: true
        }
    );
};

/**
 * Virtual Properties
 */

/**
 * Get activity ratio (active time / total time)
 */
baselineSchema.virtual('activityRatio').get(function () {
    const totalTime = this.avgActiveTime + this.avgIdleTime;
    return totalTime > 0 ? this.avgActiveTime / totalTime : 0;
});

/**
 * Get baseline quality score (0-100)
 * Based on number of sessions used
 */
baselineSchema.virtual('qualityScore').get(function () {
    if (this.sessionsUsed < 5) return 0;
    if (this.sessionsUsed >= 7) return 100;
    // Linear interpolation between 5 and 7 sessions
    return ((this.sessionsUsed - 5) / 2) * 100;
});

// Enable virtuals in JSON output
baselineSchema.set('toJSON', { virtuals: true });
baselineSchema.set('toObject', { virtuals: true });

/**
 * Create and export the model
 */
const Baseline = mongoose.model('Baseline', baselineSchema);

module.exports = Baseline;
