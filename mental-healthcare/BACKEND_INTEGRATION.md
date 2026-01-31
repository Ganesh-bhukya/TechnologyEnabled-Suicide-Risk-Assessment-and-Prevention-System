# Backend Integration - Complete Guide

## ✅ What's Been Implemented

Your React app now **automatically sends behavioral metrics to the backend every 30 seconds**!

---

## 📁 Files Created

### 1. **API Service** (`src/services/api.js`)
Handles all communication with the backend:
- `sendMetrics()` - Send metrics to backend
- `getUserMetrics()` - Fetch user history
- `getUserBaseline()` - Get calculated baseline
- `checkHealth()` - API health check

### 2. **Auto-Sender Hook** (`src/hooks/useMetricsSender.js`)
Custom React hook that:
- ✅ Sends metrics every 30 seconds automatically
- ✅ Prevents duplicate requests
- ✅ Handles errors gracefully
- ✅ Cleans up on unmount
- ✅ Only sends when user is logged in

### 3. **Updated Dashboard** (`src/pages/Dashboard.jsx`)
Now includes automatic metrics sending:
```javascript
useMetricsSender(userId, behaviorData, 30000); // 30 seconds
```

---

## 🚀 How It Works

### Automatic Flow:

1. **User logs in** → Dashboard loads
2. **Behavioral tracking starts** → Captures typing, clicks, idle time
3. **Every 30 seconds** → Metrics automatically sent to backend
4. **Backend stores data** → MongoDB or in-memory
5. **No user action needed** → Completely automatic!

### What Gets Sent:

```javascript
{
  userId: "user123",
  typingSpeed: 150,           // ms between keystrokes
  clickCount: 25,             // total clicks
  idleTime: 45000,            // ms idle
  activeTime: 180000,         // ms active
  sessionDuration: 5.2,       // minutes
  currentHour: 14             // hour of day (0-23)
}
```

---

## 🔍 Features

### ✅ Duplicate Prevention
- Tracks if request is in progress
- Won't send if previous request hasn't completed
- Checks time since last send

### ✅ Error Handling
```javascript
// Success
✅ Metrics sent successfully at 12:05:30 PM

// Error (backend down)
❌ Failed to send metrics: Network error

// Skipped (too soon)
⏭️ Skipping - too soon since last send
```

### ✅ Console Logging
See exactly what's happening:
```
📤 Starting automatic metrics sender...
✅ Metrics sent successfully at 12:05:00 PM
⏰ 30s interval - sending metrics...
✅ Metrics sent successfully at 12:05:30 PM
```

---

## 🧪 Testing

### 1. Start Both Servers

**Frontend:**
```bash
cd mental-healthcare
npm run dev
# Runs on http://localhost:5173
```

**Backend:**
```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

### 2. Test the Flow

1. Open `http://localhost:5173`
2. Login with any userId (e.g., "testUser")
3. Open browser console (F12)
4. Watch for logs:
   ```
   📤 Starting automatic metrics sender...
   ✅ Metrics sent successfully at 12:05:00 PM
   ```
5. Wait 30 seconds, see another send:
   ```
   ⏰ 30s interval - sending metrics...
   ✅ Metrics sent successfully at 12:05:30 PM
   ```

### 3. Verify Backend Received Data

Check backend terminal:
```
✅ [Memory] Stored metrics for user: testUser
```

Or call the API:
```bash
GET http://localhost:5000/metrics/testUser
```

---

## 🎛️ Configuration

### Change Send Interval

In `Dashboard.jsx`:
```javascript
// Send every 30 seconds (default)
useMetricsSender(userId, behaviorData, 30000);

// Send every 10 seconds (faster)
useMetricsSender(userId, behaviorData, 10000);

// Send every 60 seconds (slower)
useMetricsSender(userId, behaviorData, 60000);
```

### Change Backend URL

In `src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000';

// For production:
// const API_BASE_URL = 'https://your-api.com';
```

---

## 📊 API Endpoints Used

### POST /metrics
Stores behavioral metrics
```javascript
await sendMetrics(userId, metrics);
```

### GET /metrics/:userId
Retrieves user history
```javascript
await getUserMetrics(userId, 50);
```

### GET /metrics/:userId/baseline
Calculates baseline
```javascript
await getUserBaseline(userId, 20);
```

---

## 🐛 Troubleshooting

### "Failed to send metrics: Network error"
- ✅ Check backend is running on port 5000
- ✅ Check CORS is enabled (it is by default)
- ✅ Check browser console for details

### Metrics not sending
- ✅ Check userId is set (user must be logged in)
- ✅ Check behaviorData is not null
- ✅ Look for console logs

### Duplicate requests
- ✅ Hook automatically prevents this
- ✅ Check console for "Skipping" messages

---

## 🎯 For Your Hackathon Demo

**Perfect demo flow:**

1. **Show the login** → Enter userId
2. **Show the dashboard** → Metrics updating in real-time
3. **Open browser console** → Show automatic sending
4. **Wait 30 seconds** → Show another automatic send
5. **Open backend terminal** → Show data being received
6. **Call GET API** → Show stored metrics history

**Talking points:**
- ✅ "Metrics are automatically sent every 30 seconds"
- ✅ "No user action required - completely passive"
- ✅ "Handles errors gracefully - won't crash if backend is down"
- ✅ "Prevents duplicate requests for efficiency"
- ✅ "Privacy-first - only timing data, no content"

---

## 📝 Summary

**Frontend → Backend Integration: COMPLETE! ✅**

- ✅ Automatic sending every 30 seconds
- ✅ Error handling
- ✅ Duplicate prevention
- ✅ Clean console logging
- ✅ Works with MongoDB or in-memory storage
- ✅ Zero configuration needed

**Your hackathon project is fully integrated and demo-ready!** 🚀
