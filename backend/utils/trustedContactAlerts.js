/**
 * Trusted Contact Alert System
 * 
 * Activates human safety net when risk is detected.
 * 
 * ETHICAL GUIDELINES:
 * - NO private data sharing
 * - NO alarming language
 * - Gentle, supportive messaging only
 * - Respect user privacy
 * - Empower trusted contacts to help
 * 
 * RULE-BASED TRIGGERS (Non-AI):
 * - Simple condition checking
 * - Threshold-based activation
 * - Fully transparent logic
 */

/**
 * ALERT TRIGGER CONDITIONS
 * 
 * Alert sent when ALL of these are true:
 * 1. Previous risk level was medium or high
 * 2. Sudden complete inactivity detected
 * 3. No alert sent in last 24 hours (prevent spam)
 */

/**
 * Check if alert should be triggered
 * 
 * @param {object} riskData - Risk assessment data
 * @param {object} withdrawalData - Withdrawal detection data
 * @param {Date} lastAlertSent - When last alert was sent
 * @returns {object} Alert trigger decision
 */
function shouldTriggerAlert(riskData, withdrawalData, lastAlertSent = null) {
    // Condition 1: Previous risk level was medium or high
    const hasPreviousRisk = riskData && (
        riskData.riskLevel === 'moderate' ||
        riskData.riskLevel === 'high'
    );

    // Condition 2: Sudden complete inactivity
    const hasSuddenInactivity = withdrawalData &&
        withdrawalData.isWithdrawalDetected &&
        withdrawalData.withdrawalScore >= 50; // Moderate to high withdrawal

    // Condition 3: No alert sent in last 24 hours
    const canSendAlert = !lastAlertSent ||
        (Date.now() - new Date(lastAlertSent).getTime()) > (24 * 60 * 60 * 1000);

    const shouldTrigger = hasPreviousRisk && hasSuddenInactivity && canSendAlert;

    return {
        shouldTrigger,
        reasons: {
            hasPreviousRisk,
            hasSuddenInactivity,
            canSendAlert
        },
        explanation: shouldTrigger
            ? 'Alert triggered: Previous risk detected + sudden inactivity'
            : `Alert not triggered: ${!hasPreviousRisk ? 'No previous risk' : !hasSuddenInactivity ? 'No sudden inactivity' : 'Alert sent recently'}`
    };
}

/**
 * Determine which contacts to alert
 * 
 * Priority order:
 * 1. Friend (always first)
 * 2. Family (always second)
 * 3. Mentor (if available)
 * 
 * @param {object} trustedContacts - User's trusted contacts
 * @param {string} riskLevel - Current risk level
 * @returns {string[]} Array of contact types to alert
 */
function determineContactsToAlert(trustedContacts, riskLevel) {
    const contactsToAlert = [];

    if (!trustedContacts) {
        return contactsToAlert;
    }

    // Always alert friend first
    if (trustedContacts.friend) {
        contactsToAlert.push('friend');
    }

    // For moderate risk, also alert family
    if (riskLevel === 'moderate' || riskLevel === 'high') {
        if (trustedContacts.family) {
            contactsToAlert.push('family');
        }
    }

    // For high risk, also alert mentor if available
    if (riskLevel === 'high') {
        if (trustedContacts.mentor) {
            contactsToAlert.push('mentor');
        }
    }

    return contactsToAlert;
}

/**
 * Generate gentle alert message
 * 
 * NO private data, NO alarming language
 * 
 * @param {string} contactType - Type of contact ('friend', 'family', 'mentor')
 * @param {string} userName - User's ID (not personal info)
 * @returns {object} Alert message
 */
function generateAlertMessage(contactType, userName) {
    const messages = {
        friend: {
            subject: 'Gentle Check-In Reminder',
            body: `Hi there,\n\nYour friend may be going through a tough time. Please check in when you have a moment.\n\nA simple message or call can make a big difference. Let them know you're thinking of them.\n\nWith care,\nBehavioral Well-Being Support System`,
            tone: 'friendly'
        },
        family: {
            subject: 'Family Check-In Reminder',
            body: `Hello,\n\nWe noticed some changes in activity patterns that suggest your family member might appreciate some extra support right now.\n\nPlease reach out when you can. Sometimes just knowing someone cares can help.\n\nWith warmth,\nBehavioral Well-Being Support System`,
            tone: 'caring'
        },
        mentor: {
            subject: 'Mentorship Check-In Reminder',
            body: `Dear Mentor,\n\nYour mentee may benefit from your guidance and support at this time. We've noticed some changes in their routine that suggest they might be facing challenges.\n\nA check-in conversation could be valuable. Your support makes a difference.\n\nRespectfully,\nBehavioral Well-Being Support System`,
            tone: 'professional'
        }
    };

    return messages[contactType] || messages.friend;
}

/**
 * Create alert notification
 * 
 * @param {object} user - User data
 * @param {object} riskData - Risk assessment
 * @param {object} withdrawalData - Withdrawal detection
 * @returns {object} Alert notification details
 */
function createAlertNotification(user, riskData, withdrawalData) {
    const contactsToAlert = determineContactsToAlert(
        user.trustedContacts,
        riskData.riskLevel
    );

    const notifications = contactsToAlert.map(contactType => {
        const contact = user.trustedContacts[contactType];
        const message = generateAlertMessage(contactType, user.userId);

        return {
            contactType,
            contactName: contact.name,
            message,
            priority: contactType === 'friend' ? 'high' : contactType === 'family' ? 'medium' : 'normal',
            timestamp: new Date().toISOString()
        };
    });

    return {
        userId: user.userId,
        alertTriggered: true,
        riskLevel: riskData.riskLevel,
        withdrawalScore: withdrawalData.withdrawalScore,
        contactsAlerted: contactsToAlert,
        notifications,
        privacyNote: 'No personal data or private information shared with contacts',
        timestamp: new Date().toISOString()
    };
}

/**
 * Log alert for tracking (privacy-safe)
 * 
 * @param {string} userId - User ID
 * @param {object} alertData - Alert details
 * @returns {object} Alert log entry
 */
function logAlert(userId, alertData) {
    return {
        userId,
        alertType: 'trusted_contact',
        contactsAlerted: alertData.contactsAlerted,
        riskLevel: alertData.riskLevel,
        timestamp: new Date().toISOString(),
        // NO personal data logged
        privacyCompliant: true
    };
}

/**
 * Main function: Evaluate and trigger alerts
 * 
 * @param {object} user - User data with trusted contacts
 * @param {object} riskData - Risk assessment results
 * @param {object} withdrawalData - Withdrawal detection results
 * @param {Date} lastAlertSent - When last alert was sent
 * @returns {object} Alert evaluation and action
 */
function evaluateAndTriggerAlert(user, riskData, withdrawalData, lastAlertSent = null) {
    // Check if alert should be triggered
    const triggerDecision = shouldTriggerAlert(riskData, withdrawalData, lastAlertSent);

    if (!triggerDecision.shouldTrigger) {
        return {
            alertTriggered: false,
            reason: triggerDecision.explanation,
            timestamp: new Date().toISOString()
        };
    }

    // Create alert notification
    const alertNotification = createAlertNotification(user, riskData, withdrawalData);

    // Log alert (privacy-safe)
    const alertLog = logAlert(user.userId, alertNotification);

    console.log(`🚨 Alert triggered for user ${user.userId}: ${alertNotification.contactsAlerted.length} contact(s) notified`);

    return {
        ...alertNotification,
        log: alertLog,
        disclaimer: 'This is a supportive check-in reminder, not an emergency alert. For emergencies, contact local emergency services.'
    };
}

/**
 * Get alert summary for UI
 * 
 * @param {object} alertResult - Alert evaluation result
 * @returns {object} User-friendly summary
 */
function getAlertSummary(alertResult) {
    if (!alertResult.alertTriggered) {
        return {
            status: 'no_alert',
            icon: '✅',
            message: 'No alerts triggered',
            color: '#10b981'
        };
    }

    return {
        status: 'alert_sent',
        icon: '🤝',
        message: `Gentle check-in sent to ${alertResult.contactsAlerted.length} trusted contact(s)`,
        color: '#f59e0b',
        contacts: alertResult.contactsAlerted,
        privacyNote: alertResult.privacyNote
    };
}

module.exports = {
    evaluateAndTriggerAlert,
    shouldTriggerAlert,
    determineContactsToAlert,
    generateAlertMessage,
    createAlertNotification,
    logAlert,
    getAlertSummary
};
