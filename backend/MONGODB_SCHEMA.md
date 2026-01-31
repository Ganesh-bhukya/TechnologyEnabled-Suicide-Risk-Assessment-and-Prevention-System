# MongoDB Schema Documentation

## Overview

This document describes the MongoDB schema for storing anonymized behavioral metrics. The schema is **privacy-first** and optimized for time-series data.

---

## Schema Design

### Collection: `behavioral_metrics`

```javascript
{
  userId: String,           // Anonymized user identifier (no PII)
  typingSpeed: Number,      // Avg milliseconds between keystrokes
  idleTime: Number,         // Milliseconds of inactivity
  activeTime: Number,       // Milliseconds of activity
  sessionDuration: Number,  // Session length in minutes
  clickCount: Number,       // Number of mouse clicks
  timestamp: Date,          // When metric was recorded
  hourOfDay: Number,        // Hour (0-23) - auto-calculated
  dayOfWeek: Number,        // Day (0-6) - auto-calculated
  createdAt: Date          // Record creation time
}
```

---

## Privacy Guarantees

✅ **NO personal data stored**
- Only anonymized userId (e.g., "user123")
- No names, emails, or identifying information

✅ **NO content captured**
- We do NOT store what was typed
- We do NOT store what was clicked
- We do NOT store any text or messages

✅ **Only timing metadata**
- Time between keystrokes (not the keys themselves)
- Click counts (not locations or targets)
- Activity patterns (not activities)

---

## Indexes (Optimized for Time-Series Queries)

### 1. Single Field Indexes
```javascript
{ userId: 1 }      // Fast user lookups
{ timestamp: 1 }   // Time-based queries
```

### 2. Compound Indexes
```javascript
{ userId: 1, timestamp: -1 }   // Get recent metrics for a user
{ timestamp: -1, userId: 1 }   // Get all recent metrics
```

These indexes optimize common queries like:
- "Get last 50 metrics for user X"
- "Get all metrics from the last 24 hours"
- "Find metrics in a date range for user Y"

---

## Example Documents

### Sample Metric Entry
```json
{
  "_id": "65b8f3a2c4d5e6f7a8b9c0d1",
  "userId": "user123",
  "typingSpeed": 150,
  "idleTime": 45000,
  "activeTime": 180000,
  "sessionDuration": 5.2,
  "clickCount": 25,
  "timestamp": "2026-01-30T06:30:00.000Z",
  "hourOfDay": 6,
  "dayOfWeek": 4,
  "createdAt": "2026-01-30T06:30:00.000Z"
}
```

---

## Setup Instructions

### Option 1: Local MongoDB

1. **Install MongoDB** (if not already installed)
   ```bash
   # Download from: https://www.mongodb.com/try/download/community
   ```

2. **Start MongoDB**
   ```bash
   mongod
   ```

3. **Create `.env` file** in backend folder
   ```bash
   MONGODB_URI=mongodb://localhost:27017/behavioral_metrics
   PORT=5000
   ```

4. **Install dependencies**
   ```bash
   npm install mongoose dotenv
   ```

5. **Use MongoDB-enabled server**
   ```bash
   # Update package.json to use server-mongodb.js
   node server-mongodb.js
   ```

### Option 2: MongoDB Atlas (Cloud - Recommended for Hackathon)

1. **Create free account** at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

2. **Create a cluster** (free tier available)

3. **Get connection string**
   - Click "Connect" → "Connect your application"
   - Copy the connection string

4. **Create `.env` file**
   ```bash
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/behavioral_metrics?retryWrites=true&w=majority
   PORT=5000
   ```

5. **Run server**
   ```bash
   npm install mongoose dotenv
   node server-mongodb.js
   ```

### Option 3: Continue with In-Memory (Current Setup)

Your current `server.js` uses **in-memory storage** which is perfect for:
- Quick demos
- Testing
- Hackathon presentations
- No setup required

**No MongoDB needed!** Data is temporary but works great for demos.

---

## API Usage with MongoDB

Once MongoDB is connected, all endpoints work the same:

### Store Metrics
```bash
POST http://localhost:5000/metrics
Content-Type: application/json

{
  "userId": "user123",
  "typingSpeed": 150,
  "clickCount": 25,
  "idleTime": 45000,
  "activeTime": 180000,
  "sessionDuration": 5.2
}
```

### Get User Metrics
```bash
GET http://localhost:5000/metrics/user123?limit=50&sort=desc
```

### Calculate Baseline
```bash
GET http://localhost:5000/metrics/user123/baseline?sampleSize=20
```

---

## Helper Methods (Available in Schema)

### Instance Methods
```javascript
// Calculate idle percentage
metric.getIdlePercentage()

// Check if late night activity
metric.isLateNight()
```

### Static Methods
```javascript
// Get user metrics in date range
BehavioralMetrics.getUserMetrics(userId, startDate, endDate, limit)

// Get recent metrics
BehavioralMetrics.getRecentMetrics(userId, limit)

// Calculate baseline
BehavioralMetrics.calculateBaseline(userId, sampleSize)

// Get hourly patterns
BehavioralMetrics.getHourlyPattern(userId)
```

---

## Time-Series Optimizations

### 1. Automatic Field Population
- `hourOfDay` and `dayOfWeek` are auto-calculated from `timestamp`
- No need to send these fields in POST requests

### 2. Virtual Properties
```javascript
// Idle percentage calculated on-the-fly
const idlePercentage = metric.idlePercentage;
```

### 3. Efficient Aggregations
```javascript
// Get average metrics by hour
const hourlyData = await BehavioralMetrics.getHourlyPattern('user123');
```

---

## Current Status

✅ **Schema Created**: `models/BehavioralMetrics.js`
✅ **Database Config**: `config/database.js`
✅ **MongoDB Server**: `server-mongodb.js`
✅ **In-Memory Server**: `server.js` (currently running)

**Your current server is using in-memory storage** - perfect for hackathon demos!

To switch to MongoDB, just:
1. Set up MongoDB (local or Atlas)
2. Create `.env` file with connection string
3. Run `node server-mongodb.js` instead

---

## For Your Hackathon

**Recommendation**: Keep using the in-memory version (`server.js`) for your demo!

**Why?**
- ✅ No setup required
- ✅ Works immediately
- ✅ No database dependencies
- ✅ Perfect for presentations
- ✅ Easy to reset between demos

**When to use MongoDB?**
- If you need persistent data
- If you want to show data across server restarts
- If judges want to see database integration
- For production deployment

---

## Questions?

The schema is ready to use whenever you want to add MongoDB. For now, your in-memory server works perfectly for the hackathon! 🚀
