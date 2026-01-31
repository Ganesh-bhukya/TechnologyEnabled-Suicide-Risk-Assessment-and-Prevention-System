const mongoose = require('mongoose');

/**
 * Incident Log Model
 * 
 * Tracks incidents such as:
 * - High-risk alerts triggered
 * - Trusted contact notifications sent
 * - Crisis interventions
 * - Follow-up actions required
 */

const incidentLogSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true
    },

    // Incident classification
    incidentType: {
        type: String,
        required: true,
        enum: [
            'high-risk-alert',
            'moderate-risk-alert',
            'trusted-contact-notification',
            'crisis-resource-access',
            'screening-high-risk',
            'behavioral-drift-detected',
            'digital-withdrawal',
            'consent-revoked',
            'manual-intervention'
        ]
    },

    severity: {
        type: String,
        required: true,
        enum: ['low', 'moderate', 'high', 'critical'],
        default: 'moderate'
    },

    // Incident details
    triggerData: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },

    actionsTaken: [{
        action: String,
        timestamp: {
            type: Date,
            default: Date.now
        },
        performedBy: String,
        notes: String
    }],

    // Follow-up tracking
    followUpRequired: {
        type: Boolean,
        default: false
    },

    followUpNotes: {
        type: String
    },

    resolvedAt: {
        type: Date,
        default: null
    },

    isResolved: {
        type: Boolean,
        default: false
    },

    // Additional notes
    notes: {
        type: String
    },

    // Contacts notified
    contactsNotified: [{
        contactType: String,
        contactName: String,
        notificationMethod: String,
        timestamp: Date
    }]
}, {
    timestamps: true
});

// Indexes for efficient queries
incidentLogSchema.index({ userId: 1, createdAt: -1 });
incidentLogSchema.index({ userId: 1, isResolved: 1 });
incidentLogSchema.index({ severity: 1, isResolved: 1 });

// Instance Methods

/**
 * Mark incident as resolved
 */
incidentLogSchema.methods.resolve = function (notes) {
    this.isResolved = true;
    this.resolvedAt = new Date();
    if (notes) {
        this.notes = notes;
    }
    return this.save();
};

/**
 * Add action to incident
 */
incidentLogSchema.methods.addAction = function (action, performedBy, notes) {
    this.actionsTaken.push({
        action,
        performedBy,
        notes,
        timestamp: new Date()
    });
    return this.save();
};

/**
 * Add follow-up note
 */
incidentLogSchema.methods.addFollowUp = function (notes) {
    this.followUpRequired = true;
    this.followUpNotes = notes;
    return this.save();
};

// Static Methods

/**
 * Get user's incident history
 */
incidentLogSchema.statics.getUserIncidents = async function (userId, limit = 50) {
    return this.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
};

/**
 * Get unresolved incidents for a user
 */
incidentLogSchema.statics.getUnresolvedIncidents = async function (userId) {
    return this.find({ userId, isResolved: false })
        .sort({ createdAt: -1 })
        .lean();
};

/**
 * Create incident log
 */
incidentLogSchema.statics.logIncident = async function (incidentData) {
    return this.create(incidentData);
};

/**
 * Get high-severity unresolved incidents
 */
incidentLogSchema.statics.getHighSeverityIncidents = async function () {
    return this.find({
        severity: { $in: ['high', 'critical'] },
        isResolved: false
    })
        .sort({ createdAt: -1 })
        .lean();
};

/**
 * Get incident statistics for a user
 */
incidentLogSchema.statics.getUserStats = async function (userId) {
    const incidents = await this.find({ userId }).lean();

    return {
        total: incidents.length,
        resolved: incidents.filter(i => i.isResolved).length,
        unresolved: incidents.filter(i => !i.isResolved).length,
        bySeverity: {
            low: incidents.filter(i => i.severity === 'low').length,
            moderate: incidents.filter(i => i.severity === 'moderate').length,
            high: incidents.filter(i => i.severity === 'high').length,
            critical: incidents.filter(i => i.severity === 'critical').length
        },
        byType: incidents.reduce((acc, i) => {
            acc[i.incidentType] = (acc[i.incidentType] || 0) + 1;
            return acc;
        }, {})
    };
};

module.exports = mongoose.model('IncidentLog', incidentLogSchema);
