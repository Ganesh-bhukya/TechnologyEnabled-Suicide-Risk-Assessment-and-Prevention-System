const mongoose = require('mongoose');

/**
 * Consent Model
 * 
 * Tracks explicit user consent for:
 * - Data collection and behavioral monitoring
 * - Alert notifications to trusted contacts
 * - Sharing information with trusted contacts
 */

const consentSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },

    // Consent types
    dataCollection: {
        type: Boolean,
        required: true,
        default: false
    },

    alertNotifications: {
        type: Boolean,
        required: true,
        default: false
    },

    trustedContactSharing: {
        type: Boolean,
        required: true,
        default: false
    },

    // Consent metadata
    consentDate: {
        type: Date,
        required: true,
        default: Date.now
    },

    revokedDate: {
        type: Date,
        default: null
    },

    isRevoked: {
        type: Boolean,
        default: false
    },

    // Version tracking for consent terms
    version: {
        type: String,
        default: '1.0'
    },

    // IP address for audit trail
    ipAddress: {
        type: String
    }
}, {
    timestamps: true
});

// Indexes for efficient queries
consentSchema.index({ userId: 1, isRevoked: 1 });

// Instance Methods

/**
 * Check if user has given all required consents
 */
consentSchema.methods.hasFullConsent = function () {
    return this.dataCollection &&
        this.alertNotifications &&
        this.trustedContactSharing &&
        !this.isRevoked;
};

/**
 * Check if user has consented to alerts
 */
consentSchema.methods.canSendAlerts = function () {
    return this.alertNotifications && !this.isRevoked;
};

/**
 * Check if user has consented to data collection
 */
consentSchema.methods.canCollectData = function () {
    return this.dataCollection && !this.isRevoked;
};

/**
 * Revoke all consents
 */
consentSchema.methods.revokeConsent = function () {
    this.isRevoked = true;
    this.revokedDate = new Date();
    return this.save();
};

// Static Methods

/**
 * Get active consent for a user
 */
consentSchema.statics.getActiveConsent = async function (userId) {
    return this.findOne({ userId, isRevoked: false });
};

/**
 * Create or update consent
 */
consentSchema.statics.upsertConsent = async function (userId, consentData, ipAddress) {
    const existing = await this.findOne({ userId });

    if (existing) {
        // Update existing consent
        existing.dataCollection = consentData.dataCollection;
        existing.alertNotifications = consentData.alertNotifications;
        existing.trustedContactSharing = consentData.trustedContactSharing;
        existing.isRevoked = false;
        existing.revokedDate = null;
        existing.consentDate = new Date();
        existing.ipAddress = ipAddress;
        return existing.save();
    } else {
        // Create new consent
        return this.create({
            userId,
            ...consentData,
            ipAddress
        });
    }
};

/**
 * Check if user has specific consent
 */
consentSchema.statics.hasConsent = async function (userId, consentType) {
    const consent = await this.getActiveConsent(userId);

    if (!consent) return false;

    switch (consentType) {
        case 'dataCollection':
            return consent.canCollectData();
        case 'alerts':
            return consent.canSendAlerts();
        case 'trustedContact':
            return consent.trustedContactSharing && !consent.isRevoked;
        default:
            return false;
    }
};

module.exports = mongoose.model('Consent', consentSchema);
