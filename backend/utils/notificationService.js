/**
 * Notification Service
 * 
 * Mock notification service for SMS/Email
 * Provides structure for future integration with Twilio/SendGrid
 * Logs all notification attempts to incident logs
 */

const IncidentLog = require('../models/IncidentLog');

/**
 * Mock SMS notification
 * In production, integrate with Twilio
 */
async function sendSMS(phoneNumber, message, userId) {
    console.log(`📱 [MOCK SMS] To: ${phoneNumber}`);
    console.log(`   Message: ${message}`);

    // In production:
    // const twilio = require('twilio');
    // const client = twilio(accountSid, authToken);
    // await client.messages.create({
    //     body: message,
    //     from: twilioPhoneNumber,
    //     to: phoneNumber
    // });

    return {
        success: true,
        method: 'sms',
        recipient: phoneNumber,
        message,
        timestamp: new Date(),
        mock: true
    };
}

/**
 * Mock Email notification
 * In production, integrate with SendGrid
 */
async function sendEmail(email, subject, body, userId) {
    console.log(`📧 [MOCK EMAIL] To: ${email}`);
    console.log(`   Subject: ${subject}`);
    console.log(`   Body: ${body}`);

    // In production:
    // const sgMail = require('@sendgrid/mail');
    // sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    // await sgMail.send({
    //     to: email,
    //     from: 'noreply@mentalhealthsystem.com',
    //     subject: subject,
    //     text: body,
    //     html: `<p>${body}</p>`
    // });

    return {
        success: true,
        method: 'email',
        recipient: email,
        subject,
        message: body,
        timestamp: new Date(),
        mock: true
    };
}

/**
 * Send alert to trusted contact
 */
async function notifyTrustedContact(userId, contactInfo, alertData) {
    const { name, role, phone, email } = contactInfo;
    const { riskLevel, message } = alertData;

    const notifications = [];

    // Send SMS if phone provided
    if (phone) {
        const smsResult = await sendSMS(
            phone,
            `[Mental Health Alert] ${name}, your ${role} may need support. Risk level: ${riskLevel}. ${message}`,
            userId
        );
        notifications.push(smsResult);
    }

    // Send Email if email provided
    if (email) {
        const emailResult = await sendEmail(
            email,
            `Mental Health Alert - Support Needed`,
            `Dear ${name},\n\nThis is an automated alert from the Mental Health Early Warning System.\n\nYour ${role} may need support. Risk level: ${riskLevel}.\n\n${message}\n\nPlease reach out to them when possible.\n\nIf this is an emergency, please call 911 or 988 (Suicide & Crisis Lifeline).`,
            userId
        );
        notifications.push(emailResult);
    }

    // Log notification to incident
    await IncidentLog.logIncident({
        userId,
        incidentType: 'trusted-contact-notification',
        severity: riskLevel === 'high' ? 'high' : 'moderate',
        triggerData: alertData,
        actionsTaken: [{
            action: 'notification_sent',
            timestamp: new Date(),
            performedBy: 'system',
            notes: `Notified ${role}: ${name}`
        }],
        contactsNotified: notifications.map(n => ({
            contactType: role,
            contactName: name,
            notificationMethod: n.method,
            timestamp: n.timestamp
        }))
    });

    return {
        success: true,
        contactName: name,
        contactRole: role,
        notifications
    };
}

/**
 * Send crisis alert
 */
async function sendCrisisAlert(userId, userInfo, crisisData) {
    console.log(`🚨 [CRISIS ALERT] User: ${userId}`);
    console.log(`   Severity: ${crisisData.severity}`);
    console.log(`   Details: ${crisisData.details}`);

    // Log crisis incident
    await IncidentLog.logIncident({
        userId,
        incidentType: 'crisis-resource-access',
        severity: 'critical',
        triggerData: crisisData,
        actionsTaken: [{
            action: 'crisis_alert_triggered',
            timestamp: new Date(),
            performedBy: 'system',
            notes: 'User accessed crisis resources'
        }],
        followUpRequired: true
    });

    return {
        success: true,
        timestamp: new Date(),
        mock: true
    };
}

/**
 * Get notification preferences for user
 */
async function getNotificationPreferences(userId) {
    // In production, fetch from User model
    return {
        smsEnabled: true,
        emailEnabled: true,
        pushEnabled: false
    };
}

/**
 * Update notification preferences
 */
async function updateNotificationPreferences(userId, preferences) {
    console.log(`⚙️ [NOTIFICATION PREFS] User: ${userId}`);
    console.log(`   SMS: ${preferences.smsEnabled}`);
    console.log(`   Email: ${preferences.emailEnabled}`);

    // In production, save to User model
    return {
        success: true,
        preferences,
        mock: true
    };
}

module.exports = {
    sendSMS,
    sendEmail,
    notifyTrustedContact,
    sendCrisisAlert,
    getNotificationPreferences,
    updateNotificationPreferences
};
