/**
 * Audit Logger Utility
 * 
 * Centralized logging for all sensitive system actions
 */

const AuditLog = require('../models/AuditLog');

/**
 * Log an action to the audit trail
 */
async function logAction(actionData, req = null) {
    try {
        const logEntry = {
            ...actionData,
            ipAddress: req ? req.ip : null,
            userAgent: req ? req.get('user-agent') : null
        };

        await AuditLog.log(logEntry);
    } catch (error) {
        console.error('Failed to create audit log:', error);
    }
}

/**
 * Log consent change
 */
async function logConsentChange(userId, action, changes, req = null) {
    return logAction({
        userId,
        action,
        resourceType: 'consent',
        resourceId: userId,
        changes
    }, req);
}

/**
 * Log alert trigger
 */
async function logAlertTrigger(userId, alertData, req = null) {
    return logAction({
        userId,
        action: 'alert_triggered',
        resourceType: 'alert',
        changes: alertData
    }, req);
}

/**
 * Log alert sent
 */
async function logAlertSent(userId, alertData, req = null) {
    return logAction({
        userId,
        action: 'alert_sent',
        resourceType: 'alert',
        changes: alertData
    }, req);
}

/**
 * Log data access
 */
async function logDataAccess(userId, resourceType, resourceId, performedBy, req = null) {
    return logAction({
        userId,
        action: 'data_accessed',
        resourceType,
        resourceId,
        performedBy
    }, req);
}

/**
 * Log user creation
 */
async function logUserCreated(userId, req = null) {
    return logAction({
        userId,
        action: 'user_created',
        resourceType: 'user',
        resourceId: userId
    }, req);
}

/**
 * Log user update
 */
async function logUserUpdated(userId, changes, req = null) {
    return logAction({
        userId,
        action: 'user_updated',
        resourceType: 'user',
        resourceId: userId,
        changes
    }, req);
}

/**
 * Log role change
 */
async function logRoleChange(userId, oldRole, newRole, performedBy, req = null) {
    return logAction({
        userId,
        action: 'role_changed',
        resourceType: 'user',
        resourceId: userId,
        changes: { oldRole, newRole },
        performedBy
    }, req);
}

/**
 * Log screening completion
 */
async function logScreeningCompleted(userId, screeningData, req = null) {
    return logAction({
        userId,
        action: 'screening_completed',
        resourceType: 'screening',
        changes: {
            riskLevel: screeningData.riskLevel,
            totalScore: screeningData.totalScore,
            hasSelfHarmThoughts: screeningData.hasSelfHarmThoughts
        }
    }, req);
}

/**
 * Log incident creation
 */
async function logIncidentCreated(userId, incidentData, req = null) {
    return logAction({
        userId,
        action: 'incident_created',
        resourceType: 'incident',
        changes: {
            incidentType: incidentData.incidentType,
            severity: incidentData.severity
        }
    }, req);
}

/**
 * Log incident resolution
 */
async function logIncidentResolved(userId, incidentId, req = null) {
    return logAction({
        userId,
        action: 'incident_resolved',
        resourceType: 'incident',
        resourceId: incidentId
    }, req);
}

/**
 * Log admin action
 */
async function logAdminAction(performedBy, action, targetUserId, changes, req = null) {
    return logAction({
        userId: targetUserId,
        action: 'admin_action',
        resourceType: 'system',
        changes: { adminAction: action, ...changes },
        performedBy
    }, req);
}

module.exports = {
    logAction,
    logConsentChange,
    logAlertTrigger,
    logAlertSent,
    logDataAccess,
    logUserCreated,
    logUserUpdated,
    logRoleChange,
    logScreeningCompleted,
    logIncidentCreated,
    logIncidentResolved,
    logAdminAction
};
