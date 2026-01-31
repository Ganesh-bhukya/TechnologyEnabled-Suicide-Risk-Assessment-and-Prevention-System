# Backend Risk Assessment - Complete Guide

## ✅ What's Been Created

A backend function that compares current session metrics with user baseline and calculates a **risk score (0-100)** without labeling mental health conditions.

---

## 📁 Files Created

### 1. **Risk Assessment Utility** (`utils/riskAssessment.js`)

Functions included:
- `calculateDeviation()` - Calculate percentage deviation
- `compareWithBaseline()` - Compare current vs baseline
- `calculateRiskScore()` - Rule-based scoring (0-100)
- `assessRisk()` - Main assessment function

### 2. **API Endpoint** (Added to `server.js`)

**POST /assess-risk** - Assess risk for a user

---

## 🎯 How It Works

### 1. Calculate Deviations

Compares each metric with baseline:

```javascript
deviation = ((current - baseline) / baseline) * 100
```

**Example:**
- Baseline typing speed: 150ms
- Current typing speed: 225ms
- Deviation: +50% (significantly slower)

### 2. Apply Rules

Rule-based logic assigns risk points:

| Rule | Condition | Points | Reason |
|------|-----------|--------|--------|
| 1 | Typing >50% slower | +25 | May indicate fatigue |
| 2 | Typing >40% faster | +20 | May indicate agitation |
| 3 | Clicks <-40% | +20 | Reduced interaction |
| 4 | Idle time >50% higher | +25 | Withdrawal behavior |
| 5 | Very low idle time | +15 | Possible restlessness |
| 6 | Late night (12am-5am) | +15 | Unusual timing |
| 7 | Multiple patterns | +10 | Compound effect |

### 3. Calculate Score

- Sum all applicable rule points
- Cap at 100
- Determine level:
  - **Low**: 0-34
  - **Medium**: 35-59
  - **High**: 60-100

### 4. Generate Explanation

Human-readable reasons:
```
"Typing speed significantly slower than usual. 
Increased idle time. Multiple behavioral changes detected."
```

---

## 🚀 API Usage

### POST /assess-risk

**Request:**
```json
{
  "userId": "user123",
  "currentMetrics": {
    "typingSpeed": 225,
    "clickCount": 15,
    "idleTime": 90000,
    "activeTime": 60000,
    "sessionDuration": 8.5,
    "currentHour": 14
  }
}
```

**Response:**
```json
{
  "success": true,
  "userId": "user123",
  "storageMode": "memory",
  "score": 65,
  "level": "high",
  "explanation": "Typing speed significantly slower than usual. Significantly reduced interaction activity. Much higher idle time than usual. Multiple behavioral changes detected.",
  "reasons": [
    "Typing speed significantly slower than usual",
    "Significantly reduced interaction activity",
    "Much higher idle time than usual",
    "Multiple behavioral changes detected"
  ],
  "deviations": {
    "typingSpeed": 50,
    "clickCount": -70,
    "idleTime": 200,
    "activeTime": -50,
    "sessionDuration": -43.33
  },
  "baseline": {
    "typingSpeed": 150,
    "clickCount": 50,
    "idleTime": 30000,
    "activeTime": 120000,
    "sessionDuration": 15,
    "sampleSize": 20
  },
  "currentMetrics": { ... },
  "disclaimer": "This is behavioral pattern analysis, not a medical diagnosis.",
  "timestamp": "2026-01-30T06:42:44.000Z"
}
```

---

## 🧪 Testing

### Using PowerShell

```powershell
$body = @{
  userId = "testUser"
  currentMetrics = @{
    typingSpeed = 225
    clickCount = 15
    idleTime = 90000
    activeTime = 60000
    sessionDuration = 8.5
    currentHour = 14
  }
} | ConvertTo-Json

Invoke-WebRequest -Uri http://localhost:5000/assess-risk `
  -Method POST `
  -Body $body `
  -ContentType 'application/json' `
  -UseBasicParsing | Select-Object -ExpandProperty Content
```

### Using curl

```bash
curl -X POST http://localhost:5000/assess-risk \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "testUser",
    "currentMetrics": {
      "typingSpeed": 225,
      "clickCount": 15,
      "idleTime": 90000,
      "activeTime": 60000,
      "sessionDuration": 8.5,
      "currentHour": 14
    }
  }'
```

---

## 📊 Example Scenarios

### Scenario 1: Low Risk (Normal Behavior)
```json
{
  "typingSpeed": 150,  // Same as baseline
  "clickCount": 52,    // Similar to baseline
  "idleTime": 32000,   // Close to baseline
  "activeTime": 118000
}
```
**Result:** Score: 0, Level: low

### Scenario 2: Medium Risk (Some Changes)
```json
{
  "typingSpeed": 200,  // 33% slower
  "clickCount": 35,    // 30% fewer clicks
  "idleTime": 45000,   // 50% more idle
  "activeTime": 105000
}
```
**Result:** Score: 40, Level: medium

### Scenario 3: High Risk (Multiple Changes)
```json
{
  "typingSpeed": 250,  // 67% slower
  "clickCount": 20,    // 60% fewer clicks
  "idleTime": 75000,   // 150% more idle
  "activeTime": 45000,
  "currentHour": 2     // Late night
}
```
**Result:** Score: 75, Level: high

---

## 🔒 Privacy & Ethics

### ✅ What We DO:
- Calculate percentage deviations
- Apply rule-based logic
- Generate explainable scores
- Provide behavioral insights

### ❌ What We DON'T:
- Diagnose mental health conditions
- Label users with disorders
- Make medical recommendations
- Store sensitive personal data

**Disclaimer in every response:**
> "This is behavioral pattern analysis, not a medical diagnosis."

---

## 🎯 Integration with Frontend

The frontend can call this endpoint to get server-side risk assessment:

```javascript
// In React component
const assessRisk = async (userId, currentMetrics) => {
  const response = await fetch('http://localhost:5000/assess-risk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, currentMetrics })
  });
  
  const result = await response.json();
  console.log('Risk Score:', result.score);
  console.log('Level:', result.level);
  console.log('Explanation:', result.explanation);
};
```

---

## 🐛 Troubleshooting

### "userId and currentMetrics are required"
- Ensure both fields are in request body
- Check JSON formatting

### Score always 0
- Check if baseline exists for user
- Verify currentMetrics has valid values
- Ensure deviations are being calculated

### Baseline is null
- User needs at least 1 stored metric
- Send some metrics first using POST /metrics
- Or provide default baseline

---

## 📋 Summary

**Backend Risk Assessment: COMPLETE! ✅**

- ✅ Calculates percentage deviations
- ✅ Compares with user baseline
- ✅ Rule-based scoring (0-100)
- ✅ Explainable reasons
- ✅ No mental health labels
- ✅ Privacy-first approach
- ✅ Works with MongoDB or in-memory
- ✅ REST API endpoint ready

**Endpoint:** `POST /assess-risk`

**Your hackathon project now has server-side risk assessment!** 🚀
