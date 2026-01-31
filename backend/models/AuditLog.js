const mongoose = require('mongoose');

/**
 * Audit Log Model
 * 
 * Tracks all sensitive system actions for compliance and security:
 * - Consent changes
 * - Alert triggers
 * - Data access
 * - User modifications
 * - Admin actions
 */

const auditLogSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true
    },

    // Action details
    action: {
        type: String,
        required: true,
        enum: [
            'consent_granted',
            'consent_revoked',
            'consent_updated',
            'alert_triggered',
            'alert_sent',
            'data_accessed',
            'data_modified',
            'data_deleted',
            'user_created',
            'user_updated',
            'user_deleted',
            'role_changed',
            'screening_completed',
            'incident_created',
            'incident_resolved',
            'login',
            'logout',
            'admin_action'
        ]
    },

    // Resource affected
    resourceType: {
        type: String,
        enum: ['user', 'consent', 'incident', 'screening', 'metrics', 'baseline', 'alert', 'system']
    },

    resourceId: {
        type: String
    },

    // Change details
    changes: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },

    // Request metadata
    ipAddress: {
        type: String
    },

    userAgent: {
        type: String
    },

    // Additional context
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },

    // Performed by (for admin actions)
    performedBy: {
        type: String
    },

    // Success/failure
    success: {
        type: Boolean,
        default: true
    },

    errorMessage: {
        type: String
    }
}, {
    timestamps: true
});

// Indexes for efficient queries
auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ resourceType: 1, resourceId: 1 });
auditLogSchema.index({ createdAt: -1 });

// Static Methods

/**
 * Create audit log entry
 */
auditLogSchema.statics.log = async function (logData) {
    try {
        return await this.create({
            ...logData,
            success: true
        });
    } catch (error) {
        console.error('Failed to create audit log:', error);
        return null;
    }
};

/**
 * Get audit logs for a user
 */
auditLogSchema.statics.getUserLogs = async function (userId, limit = 100) {
    return this.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
};

/**
 * Get audit logs by action type
 */
auditLogSchema.statics.getLogsByAction = async function (action, limit = 100) {
    return this.find({ action })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
};

/**
 * Get all audit logs (admin only)
 */
auditLogSchema.statics.getAllLogs = async function (filters = {}, limit = 100) {
    return this.find(filters)
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
};

/**
 * Get logs for a specific resource
 */
auditLogSchema.statics.getResourceLogs = async function (resourceType, resourceId) {
    return this.find({ resourceType, resourceId })
        .sort({ createdAt: -1 })
        .lean();
};

/**
 * Get consent-related logs
 */
auditLogSchema.statics.getConsentLogs = async function (userId) {
    return this.find({
        userId,
        action: { $in: ['consent_granted', 'consent_revoked', 'consent_updated'] }
    })
        .sort({ createdAt: -1 })
        .lean();
};

/**
 * Get alert-related logs
 */
auditLogSchema.statics.getAlertLogs = async function (userId) {
    return this.find({
        userId,
        action: { $in: ['alert_triggered', 'alert_sent'] }
    })
        .sort({ createdAt: -1 })
        .lean();
};

/**
 * Helper function to log consent changes
 */
auditLogSchema.statics.logConsentChange = async function (userId, action, changes, ipAddress) {
    return this.log({
        userId,
        action,
        resourceType: 'consent',
        resourceId: userId,
        changes,
        ipAddress
    });
};

/**
 * Helper function to log alert triggers
 */
auditLogSchema.statics.logAlert = async function (userId, alertData, ipAddress) {
    return this.log({
        userId,
        action: 'alert_triggered',
        resourceType: 'alert',
        changes: alertData,
        ipAddress
    });
};

/**
 * Helper function to log data access
 */
auditLogSchema.statics.logDataAccess = async function (userId, resourceType, resourceId, performedBy, ipAddress) {
    return this.log({
        userId,
        action: 'data_accessed',
        resourceType,
        resourceId,
        performedBy,
        ipAddress
    });
};

module.exports = mongoose.model('AuditLog', auditLogSchema);
