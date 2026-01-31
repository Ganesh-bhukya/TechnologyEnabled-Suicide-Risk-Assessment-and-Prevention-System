# Emergency Location Feature (Future Scope)

**Status:** 🔮 Future Enhancement - Not Implemented

## Overview

A consent-based emergency location sharing feature that activates only during extreme risk situations.

## Core Principles

### 1. Explicit Consent Required
- **Opt-in only** - User must explicitly enable this feature
- Clear explanation of when and how location is shared
- Can be disabled at any time
- Separate from other safety features

### 2. Privacy-First Design
- Share **only last known safe location** (not real-time tracking)
- Location stored locally, encrypted
- Automatically deleted after 30 days
- No location history maintained

### 3. Extreme Trigger Conditions

Location shared **ONLY** when **ALL** conditions met:

```javascript
Trigger Conditions:
1. User has opted in to emergency location
2. Risk level = "HIGH" (drift score 61-100)
3. Withdrawal score ≥ 70 (severe withdrawal)
4. No activity for 5+ consecutive days
5. Trusted contacts already alerted (24h+ ago)
6. No response from user after contact alerts
```

## Implementation Design

### Data Model

```javascript
{
  userId: String,
  emergencyLocationConsent: {
    enabled: Boolean,
    consentDate: Date,
    lastUpdated: Date
  },
  lastSafeLocation: {
    latitude: Number,
    longitude: Number,
    timestamp: Date,
    accuracy: Number,
    // Encrypted before storage
  }
}
```

### Location Update Logic

```javascript
// Update location only when:
- User is actively using app
- Risk level is "stable" or "moderate"
- User has given consent
- Location accuracy is good (< 100m)

// Store as "last safe location"
```

### Emergency Sharing Logic

```javascript
function shouldShareLocation(user, risk, withdrawal) {
  return (
    user.emergencyLocationConsent.enabled &&
    risk.riskLevel === 'high' &&
    withdrawal.withdrawalScore >= 70 &&
    withdrawal.consecutiveInactiveDays >= 5 &&
    lastContactAlertSent > 24_HOURS_AGO &&
    noUserResponseToAlerts
  );
}
```

### What Gets Shared

**Message to Trusted Contacts:**
```
EMERGENCY CHECK-IN NEEDED

Your [friend/family member] has shown concerning 
patterns and has been unreachable. Their last known 
safe location was:

[General area only - e.g., "Near Central Park, NYC"]
Recorded: [timestamp]

This is NOT real-time tracking. Please check on them 
in person or contact local wellness check services.

For emergencies, call [local emergency number].
```

## Ethical Safeguards

### ✅ Must Have:
- Clear, informed consent with explanation
- Opt-in only (never default enabled)
- Easy to disable
- Location encrypted at rest
- Only "last safe" location (not current)
- Automatic data deletion (30 days)
- Extreme trigger conditions only

### ❌ Never:
- Real-time location tracking
- Location history
- Share location without consent
- Enable by default
- Share with anyone except trusted contacts
- Use for any purpose except emergency

## UI/UX Design

### Consent Flow

1. **Opt-in Screen:**
   ```
   🚨 Emergency Location (Optional)
   
   In extreme situations, we can share your last 
   known safe location with your trusted contacts.
   
   This is ONLY used when:
   • High risk detected
   • You've been unreachable for 5+ days
   • Trusted contacts already alerted
   
   ✓ Last safe location only (not real-time)
   ✓ Encrypted and auto-deleted
   ✓ You can disable anytime
   
   [Enable] [Not Now]
   ```

2. **Settings Toggle:**
   ```
   Emergency Location Sharing
   [ON/OFF Toggle]
   
   Status: Enabled since [date]
   Last safe location: [timestamp]
   
   [Learn More] [Disable]
   ```

## Legal & Compliance

- **GDPR Compliance:** Explicit consent, right to erasure
- **HIPAA Considerations:** Not medical data, but treat with care
- **Local Laws:** Check jurisdiction-specific privacy laws
- **Liability:** Clear disclaimers about emergency services

## Implementation Priority

**Phase:** Future Enhancement (Post-MVP)

**Rationale:**
- Requires careful legal review
- Complex privacy implications
- Need user testing for consent flow
- Requires location permission handling
- Should validate core features first

**Prerequisites:**
1. Core drift detection working
2. Trusted contact alerts validated
3. Legal review completed
4. Privacy policy updated
5. User testing on consent flow

## Technical Requirements

### Frontend:
- Location permission request
- Encrypted local storage
- Consent management UI
- Settings toggle

### Backend:
- Encrypted location storage
- Trigger condition evaluation
- Location sharing logic
- Automatic data deletion

### Security:
- End-to-end encryption
- Secure key management
- Audit logging
- Data retention policies

## Success Metrics

If implemented, measure:
- Opt-in rate (expect low, 5-10%)
- False positive rate (should be near 0%)
- User feedback on consent clarity
- Actual emergency activations
- User retention after activation

## Alternative Approaches

**Instead of location sharing, consider:**
1. **Wellness check request** - Ask contacts to check in
2. **Local services integration** - Partner with wellness check services
3. **User-defined check-in** - User sets expected check-in times
4. **Escalation protocol** - Clear steps for contacts to follow

---

**Note:** This feature should only be implemented after thorough legal review, user research, and validation that the core behavioral monitoring system is working effectively and ethically.
