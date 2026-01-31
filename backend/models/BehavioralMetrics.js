/**
 * MongoDB Schema for Behavioral Metrics
 * 
 * This schema stores anonymized behavioral interaction patterns.
 * NO personal data, text content, or messages are stored.
 * 
 * Optimized for:
 * - Time-series queries
 * - Fast userId lookups
 * - Efficient aggregations
 */

const mongoose = require('mongoose');

/**
 * Behavioral Metrics Schema
 * 
 * Stores anonymized interaction timing patterns only.
 * Privacy-first: No content, no text, no personal information.
 */
const behavioralMetricsSchema = new mongoose.Schema({
    // User identifier (anonymized, no PII)
    userId: {
        type: String,
        required: true,
        index: true, // Index for fast user queries
        trim: true,
        maxlength: 100
    },

    // Typing speed: Average milliseconds between keystrokes
    // NOTE: We do NOT store what was typed, only timing
    typingSpeed: {
        type: Number,
        required: true,
        min: 0,
        max: 10000, // Reasonable upper limit
        default: 0
    },

    // Idle time: Milliseconds of inactivity
    idleTime: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    // Active time: Milliseconds of activity
    activeTime: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    // Session duration: Total session length in minutes
    sessionDuration: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    // Click count: Number of mouse clicks
    // NOTE: We do NOT store click locations or targets
    clickCount: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    // Timestamp: When this metric was recorded
    timestamp: {
        type: Date,
        required: true,
        default: Date.now,
        index: true // Index for time-series queries
    },

    // Optional: Hour of day (0-23) for time-of-day analysis
    hourOfDay: {
        type: Number,
        min: 0,
        max: 23
    },

    // Optional: Day of week (0-6, Sunday=0)
    dayOfWeek: {
        type: Number,
        min: 0,
        max: 6
    },

    // Metadata
    createdAt: {
        type: Date,
        default: Date.now,
        immutable: true // Cannot be changed after creation
    }
}, {
    // Schema options
    timestamps: false, // We manage timestamps manually
    collection: 'behavioral_metrics' // Explicit collection name
});

/**
 * Compound Indexes for Optimized Queries
 * 
 * These indexes optimize common query patterns:
 * 1. Get all metrics for a user, sorted by time
 * 2. Get recent metrics across all users
 * 3. Time-range queries per user
 */

// Compound index: userId + timestamp (descending)
// Optimizes: "Get recent metrics for user X"
behavioralMetricsSchema.index({ userId: 1, timestamp: -1 });

// Compound index: timestamp + userId
// Optimizes: "Get all recent metrics" and time-range queries
behavioralMetricsSchema.index({ timestamp: -1, userId: 1 });

/**
 * Instance Methods
 */

// Calculate idle percentage
behavioralMetricsSchema.methods.getIdlePercentage = function () {
    const totalTime = this.activeTime + this.idleTime;
    return totalTime > 0 ? (this.idleTime / totalTime) * 100 : 0;
};

// Check if metric is from late night hours (potential risk indicator)
behavioralMetricsSchema.methods.isLateNight = function () {
    return this.hourOfDay >= 0 && this.hourOfDay < 5;
};

/**
 * Static Methods
 */

// Get metrics for a user within a time range
behavioralMetricsSchema.statics.getUserMetrics = function (userId, startDate, endDate, limit = 100) {
    return this.find({
        userId,
        timestamp: {
            $gte: startDate || new Date(0),
            $lte: endDate || new Date()
        }
    })
        .sort({ timestamp: -1 })
        .limit(limit)
        .lean();
};

// Get recent metrics for a user
behavioralMetricsSchema.statics.getRecentMetrics = function (userId, limit = 50) {
    return this.find({ userId })
        .sort({ timestamp: -1 })
        .limit(limit)
        .lean();
};

// Calculate baseline for a user (average of last N metrics)
behavioralMetricsSchema.statics.calculateBaseline = async function (userId, sampleSize = 20) {
    const metrics = await this.find({ userId })
        .sort({ timestamp: -1 })
        .limit(sampleSize)
        .lean();

    if (metrics.length === 0) {
        return null;
    }

    const sum = metrics.reduce((acc, m) => ({
        typingSpeed: acc.typingSpeed + m.typingSpeed,
        idleTime: acc.idleTime + m.idleTime,
        activeTime: acc.activeTime + m.activeTime,
        sessionDuration: acc.sessionDuration + m.sessionDuration,
        clickCount: acc.clickCount + m.clickCount
    }), {
        typingSpeed: 0,
        idleTime: 0,
        activeTime: 0,
        sessionDuration: 0,
        clickCount: 0
    });

    const count = metrics.length;

    return {
        typingSpeed: Math.round(sum.typingSpeed / count),
        idleTime: Math.round(sum.idleTime / count),
        activeTime: Math.round(sum.activeTime / count),
        sessionDuration: parseFloat((sum.sessionDuration / count).toFixed(2)),
        clickCount: Math.round(sum.clickCount / count),
        sampleSize: count
    };
};

// Get metrics aggregated by hour of day
behavioralMetricsSchema.statics.getHourlyPattern = function (userId) {
    return this.aggregate([
        { $match: { userId } },
        {
            $group: {
                _id: '$hourOfDay',
                avgTypingSpeed: { $avg: '$typingSpeed' },
                avgClickCount: { $avg: '$clickCount' },
                avgIdleTime: { $avg: '$idleTime' },
                count: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } }
    ]);
};

/**
 * Pre-save Hook
 * Automatically set hourOfDay and dayOfWeek from timestamp
 */
behavioralMetricsSchema.pre('save', function (next) {
    if (this.timestamp) {
        const date = new Date(this.timestamp);
        this.hourOfDay = date.getHours();
        this.dayOfWeek = date.getDay();
    }
    next();
});

/**
 * Virtual Properties
 */

// Get idle percentage as a virtual property
behavioralMetricsSchema.virtual('idlePercentage').get(function () {
    const totalTime = this.activeTime + this.idleTime;
    return totalTime > 0 ? Math.round((this.idleTime / totalTime) * 100) : 0;
});

// Enable virtuals in JSON output
behavioralMetricsSchema.set('toJSON', { virtuals: true });
behavioralMetricsSchema.set('toObject', { virtuals: true });

/**
 * Create and export the model
 */
const BehavioralMetrics = mongoose.model('BehavioralMetrics', behavioralMetricsSchema);

module.exports = BehavioralMetrics;
