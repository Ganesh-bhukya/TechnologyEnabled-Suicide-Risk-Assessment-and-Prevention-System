/**
 * Consent Checker Utility
 * 
 * Middleware and helper functions to check user consent before actions
 */

const Consent = require('../models/Consent');
const AuditLog = require('../models/AuditLog');

/**
 * Check if user has given consent for a specific action
 */
async function checkConsent(userId, consentType) {
    try {
        const consent = await Consent.getActiveConsent(userId);

        if (!consent) {
            return {
                hasConsent: false,
                reason: 'No consent record found'
            };
        }

        switch (consentType) {
            case 'dataCollection':
                return {
                    hasConsent: consent.canCollectData(),
                    reason: consent.canCollectData() ? null : 'Data collection consent not granted'
                };

            case 'alerts':
                return {
                    hasConsent: consent.canSendAlerts(),
                    reason: consent.canSendAlerts() ? null : 'Alert notification consent not granted'
                };

            case 'trustedContact':
                return {
                    hasConsent: consent.trustedContactSharing && !consent.isRevoked,
                    reason: (consent.trustedContactSharing && !consent.isRevoked) ? null : 'Trusted contact sharing consent not granted'
                };

            default:
                return {
                    hasConsent: false,
                    reason: 'Invalid consent type'
                };
        }
    } catch (error) {
        console.error('Error checking consent:', error);
        return {
            hasConsent: false,
            reason: 'Error checking consent',
            error: error.message
        };
    }
}

/**
 * Middleware to require consent before action
 */
function requireConsent(consentType) {
    return async (req, res, next) => {
        try {
            const userId = req.params.userId || req.body.userId;

            if (!userId) {
                return res.status(400).json({
                    success: false,
                    error: 'userId is required'
                });
            }

            const consentCheck = await checkConsent(userId, consentType);

            if (!consentCheck.hasConsent) {
                // Log denied action
                await AuditLog.log({
                    userId,
                    action: 'consent_check_failed',
                    resourceType: 'consent',
                    success: false,
                    errorMessage: consentCheck.reason,
                    metadata: { consentType },
                    ipAddress: req.ip
                });

                return res.status(403).json({
                    success: false,
                    error: 'Consent required',
                    reason: consentCheck.reason,
                    consentType
                });
            }

            // Attach consent info to request
            req.userConsent = consentCheck;
            next();
        } catch (error) {
            console.error('Consent middleware error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to check consent',
                message: error.message
            });
        }
    };
}

/**
 * Check if user can receive alerts
 */
async function canSendAlert(userId) {
    const consentCheck = await checkConsent(userId, 'alerts');
    return consentCheck.hasConsent;
}

/**
 * Check if user data can be collected
 */
async function canCollectData(userId) {
    const consentCheck = await checkConsent(userId, 'dataCollection');
    return consentCheck.hasConsent;
}

/**
 * Check if trusted contacts can be notified
 */
async function canNotifyTrustedContacts(userId) {
    const consentCheck = await checkConsent(userId, 'trustedContact');
    return consentCheck.hasConsent;
}

module.exports = {
    checkConsent,
    requireConsent,
    canSendAlert,
    canCollectData,
    canNotifyTrustedContacts
};
