const mongoose = require('mongoose');

/**
 * Risk Screening Model
 * 
 * Stores PHQ-9 inspired screening results
 * Tracks user's mental health screening history
 */

const riskScreeningSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true
    },

    // Screening responses
    answers: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },

    // Scoring
    totalScore: {
        type: Number,
        required: true,
        min: 0,
        max: 30
    },

    maxScore: {
        type: Number,
        default: 30
    },

    percentageScore: {
        type: Number,
        min: 0,
        max: 100
    },

    // Risk classification
    riskLevel: {
        type: String,
        required: true,
        enum: ['low', 'moderate', 'high'],
        index: true
    },

    riskDescription: {
        type: String
    },

    // Recommendations
    recommendations: [{
        type: String
    }],

    // Critical flags
    hasSelfHarmThoughts: {
        type: Boolean,
        default: false
    },

    // Follow-up
    followUpRequired: {
        type: Boolean,
        default: false
    },

    followUpCompleted: {
        type: Boolean,
        default: false
    },

    followUpDate: {
        type: Date
    },

    // Incident tracking
    incidentLogged: {
        type: Boolean,
        default: false
    },

    incidentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'IncidentLog'
    },

    // Metadata
    disclaimer: {
        type: String,
        default: 'This is NOT a medical diagnosis. This screening is for informational purposes only. Please consult a healthcare professional for proper assessment.'
    }
}, {
    timestamps: true
});

// Indexes for efficient queries
riskScreeningSchema.index({ userId: 1, createdAt: -1 });
riskScreeningSchema.index({ riskLevel: 1, createdAt: -1 });
riskScreeningSchema.index({ hasSelfHarmThoughts: 1, createdAt: -1 });

// Instance Methods

/**
 * Check if screening requires immediate intervention
 */
riskScreeningSchema.methods.requiresImmediateIntervention = function () {
    return this.hasSelfHarmThoughts || this.riskLevel === 'high';
};

/**
 * Mark follow-up as completed
 */
riskScreeningSchema.methods.completeFollowUp = function () {
    this.followUpCompleted = true;
    this.followUpDate = new Date();
    return this.save();
};

// Static Methods

/**
 * Get user's screening history
 */
riskScreeningSchema.statics.getUserScreenings = async function (userId, limit = 10) {
    return this.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
};

/**
 * Get latest screening for a user
 */
riskScreeningSchema.statics.getLatestScreening = async function (userId) {
    return this.findOne({ userId })
        .sort({ createdAt: -1 })
        .lean();
};

/**
 * Get high-risk screenings
 */
riskScreeningSchema.statics.getHighRiskScreenings = async function (limit = 50) {
    return this.find({
        $or: [
            { riskLevel: 'high' },
            { hasSelfHarmThoughts: true }
        ]
    })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
};

/**
 * Get screenings requiring follow-up
 */
riskScreeningSchema.statics.getScreeningsNeedingFollowUp = async function () {
    return this.find({
        followUpRequired: true,
        followUpCompleted: false
    })
        .sort({ createdAt: -1 })
        .lean();
};

/**
 * Create screening result
 */
riskScreeningSchema.statics.createScreening = async function (screeningData) {
    const screening = await this.create(screeningData);

    // Auto-set follow-up requirement for high-risk
    if (screening.requiresImmediateIntervention()) {
        screening.followUpRequired = true;
        await screening.save();
    }

    return screening;
};

/**
 * Get screening statistics for a user
 */
riskScreeningSchema.statics.getUserStats = async function (userId) {
    const screenings = await this.find({ userId }).lean();

    if (screenings.length === 0) {
        return null;
    }

    const latest = screenings[0];
    const avgScore = screenings.reduce((sum, s) => sum + s.totalScore, 0) / screenings.length;

    return {
        totalScreenings: screenings.length,
        latestRiskLevel: latest.riskLevel,
        latestScore: latest.totalScore,
        averageScore: Math.round(avgScore),
        highRiskCount: screenings.filter(s => s.riskLevel === 'high').length,
        moderateRiskCount: screenings.filter(s => s.riskLevel === 'moderate').length,
        lowRiskCount: screenings.filter(s => s.riskLevel === 'low').length,
        selfHarmThoughtsCount: screenings.filter(s => s.hasSelfHarmThoughts).length
    };
};

module.exports = mongoose.model('RiskScreening', riskScreeningSchema);
