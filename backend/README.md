# Behavioral Metrics Backend

Express.js backend for storing and retrieving behavioral metrics.

## Setup

```bash
cd backend
npm install
npm run dev
```

Server will run on `http://localhost:5000`

## API Endpoints

### POST /metrics
Store behavioral metrics for a user.

**Request:**
```json
{
  "userId": "user123",
  "avgTypingSpeed": 150,
  "clickCount": 25,
  "idlePercentage": 30,
  "sessionDuration": 5.2,
  "currentHour": 14
}
```

**Response:**
```json
{
  "success": true,
  "message": "Metrics stored successfully",
  "data": {
    "id": "1738223413000",
    "userId": "user123",
    "avgTypingSpeed": 150,
    "clickCount": 25,
    "idlePercentage": 30,
    "sessionDuration": 5.2,
    "currentHour": 14,
    "timestamp": "2026-01-30T06:30:13.000Z",
    "createdAt": 1738223413000
  }
}
```

### GET /metrics/:userId
Retrieve metrics history for a specific user.

**Query Parameters:**
- `limit` (optional): Number of records to return (default: 100)
- `sort` (optional): 'asc' or 'desc' (default: 'desc')

**Example:**
```
GET /metrics/user123?limit=10&sort=desc
```

**Response:**
```json
{
  "success": true,
  "userId": "user123",
  "count": 10,
  "data": [...]
}
```

### GET /health
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "message": "Behavioral Metrics API is running",
  "timestamp": "2026-01-30T06:30:13.000Z",
  "totalMetrics": 42
}
```

## Testing with curl

```bash
# Store metrics
curl -X POST http://localhost:5000/metrics \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "avgTypingSpeed": 150,
    "clickCount": 25,
    "idlePercentage": 30,
    "sessionDuration": 5.2,
    "currentHour": 14
  }'

# Retrieve metrics
curl http://localhost:5000/metrics/user123

# Health check
curl http://localhost:5000/health
```

## Features

- ✅ CORS enabled for React frontend
- ✅ JSON request/response
- ✅ In-memory storage (hackathon-friendly)
- ✅ No authentication required
- ✅ Simple and clean code
- ✅ Auto-restart with nodemon

## Notes

- Data is stored in memory and will be lost when server restarts
- For production, replace in-memory storage with a real database
- No authentication/authorization (hackathon demo only)
