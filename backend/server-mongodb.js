/**
 * Express Backend with MongoDB Support
 * 
 * This server can work with either:
 * 1. MongoDB (if available) - for persistent storage
 * 2. In-memory storage (fallback) - for quick demos
 * 
 * Features:
 * - POST /metrics - Store behavioral metrics
 * - GET /metrics/:userId - Retrieve user metrics
 * - GET /metrics/:userId/baseline - Calculate user baseline
 * - GET /health - Health check
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Storage mode: 'mongodb' or 'memory'
let storageMode = 'memory';
let metricsStore = []; // In-memory fallback

// Try to connect to MongoDB
let BehavioralMetrics = null;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/behavioral_metrics';

(async () => {
    try {
        const { connectDB } = require('./config/database');
        const conn = await connectDB(MONGODB_URI);

        if (conn) {
            BehavioralMetrics = require('./models/BehavioralMetrics');
            storageMode = 'mongodb';
            console.log('💾 Storage mode: MongoDB');
        } else {
            console.log('💾 Storage mode: In-Memory');
        }
    } catch (error) {
        console.log('💾 Storage mode: In-Memory (MongoDB not available)');
    }
})();

/**
 * Health check endpoint
 */
app.get('/health', async (req, res) => {
    let totalMetrics = 0;

    if (storageMode === 'mongodb' && BehavioralMetrics) {
        totalMetrics = await BehavioralMetrics.countDocuments();
    } else {
        totalMetrics = metricsStore.length;
    }

    res.json({
        status: 'ok',
        message: 'Behavioral Metrics API is running',
        timestamp: new Date().toISOString(),
        storageMode,
        totalMetrics
    });
});

/**
 * Store behavioral metrics
 * POST /metrics
 */
app.post('/metrics', async (req, res) => {
    try {
        const {
            userId,
            typingSpeed,
            clickCount,
            idleTime,
            activeTime,
            sessionDuration
        } = req.body;

        if (!userId) {
            return res.status(400).json({ error: 'userId is required' });
        }

        const metricsData = {
            userId,
            typingSpeed: typingSpeed || 0,
            clickCount: clickCount || 0,
            idleTime: idleTime || 0,
            activeTime: activeTime || 0,
            sessionDuration: sessionDuration || 0,
            timestamp: new Date()
        };

        let savedMetrics;

        if (storageMode === 'mongodb' && BehavioralMetrics) {
            // Save to MongoDB
            const metrics = new BehavioralMetrics(metricsData);
            savedMetrics = await metrics.save();
            console.log(`✅ [MongoDB] Stored metrics for user: ${userId}`);
        } else {
            // Save to memory
            savedMetrics = {
                id: Date.now().toString(),
                ...metricsData,
                createdAt: new Date()
            };
            metricsStore.push(savedMetrics);
            console.log(`✅ [Memory] Stored metrics for user: ${userId}`);
        }

        res.status(201).json({
            success: true,
            message: 'Metrics stored successfully',
            storageMode,
            data: savedMetrics
        });

    } catch (error) {
        console.error('Error storing metrics:', error);
        res.status(500).json({
            error: 'Failed to store metrics',
            message: error.message
        });
    }
});

/**
 * Retrieve user metrics
 * GET /metrics/:userId
 */
app.get('/metrics/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const limit = parseInt(req.query.limit) || 100;
        const sort = req.query.sort || 'desc';

        let userMetrics;

        if (storageMode === 'mongodb' && BehavioralMetrics) {
            // Get from MongoDB
            userMetrics = await BehavioralMetrics.find({ userId })
                .sort({ timestamp: sort === 'asc' ? 1 : -1 })
                .limit(limit)
                .lean();
        } else {
            // Get from memory
            userMetrics = metricsStore.filter(m => m.userId === userId);
            userMetrics.sort((a, b) => {
                const timeA = new Date(a.timestamp).getTime();
                const timeB = new Date(b.timestamp).getTime();
                return sort === 'asc' ? timeA - timeB : timeB - timeA;
            });
            userMetrics = userMetrics.slice(0, limit);
        }

        console.log(`📊 Retrieved ${userMetrics.length} metrics for user: ${userId}`);

        res.json({
            success: true,
            userId,
            count: userMetrics.length,
            storageMode,
            data: userMetrics
        });

    } catch (error) {
        console.error('Error retrieving metrics:', error);
        res.status(500).json({
            error: 'Failed to retrieve metrics',
            message: error.message
        });
    }
});

/**
 * Calculate user baseline
 * GET /metrics/:userId/baseline
 */
app.get('/metrics/:userId/baseline', async (req, res) => {
    try {
        const { userId } = req.params;
        const sampleSize = parseInt(req.query.sampleSize) || 20;

        let baseline;

        if (storageMode === 'mongodb' && BehavioralMetrics) {
            // Calculate from MongoDB
            baseline = await BehavioralMetrics.calculateBaseline(userId, sampleSize);
        } else {
            // Calculate from memory
            const userMetrics = metricsStore
                .filter(m => m.userId === userId)
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .slice(0, sampleSize);

            if (userMetrics.length === 0) {
                baseline = null;
            } else {
                const sum = userMetrics.reduce((acc, m) => ({
                    typingSpeed: acc.typingSpeed + (m.typingSpeed || 0),
                    idleTime: acc.idleTime + (m.idleTime || 0),
                    activeTime: acc.activeTime + (m.activeTime || 0),
                    sessionDuration: acc.sessionDuration + (m.sessionDuration || 0),
                    clickCount: acc.clickCount + (m.clickCount || 0)
                }), { typingSpeed: 0, idleTime: 0, activeTime: 0, sessionDuration: 0, clickCount: 0 });

                const count = userMetrics.length;
                baseline = {
                    typingSpeed: Math.round(sum.typingSpeed / count),
                    idleTime: Math.round(sum.idleTime / count),
                    activeTime: Math.round(sum.activeTime / count),
                    sessionDuration: parseFloat((sum.sessionDuration / count).toFixed(2)),
                    clickCount: Math.round(sum.clickCount / count),
                    sampleSize: count
                };
            }
        }

        if (!baseline) {
            return res.status(404).json({
                success: false,
                message: 'No metrics found for this user'
            });
        }

        res.json({
            success: true,
            userId,
            storageMode,
            baseline
        });

    } catch (error) {
        console.error('Error calculating baseline:', error);
        res.status(500).json({
            error: 'Failed to calculate baseline',
            message: error.message
        });
    }
});

/**
 * Get all metrics (admin/demo)
 * GET /metrics
 */
app.get('/metrics', async (req, res) => {
    try {
        let totalMetrics, uniqueUsers, recentMetrics;

        if (storageMode === 'mongodb' && BehavioralMetrics) {
            totalMetrics = await BehavioralMetrics.countDocuments();
            const users = await BehavioralMetrics.distinct('userId');
            uniqueUsers = users.length;
            recentMetrics = await BehavioralMetrics.find()
                .sort({ timestamp: -1 })
                .limit(10)
                .lean();
        } else {
            totalMetrics = metricsStore.length;
            uniqueUsers = [...new Set(metricsStore.map(m => m.userId))].length;
            recentMetrics = metricsStore.slice(-10).reverse();
        }

        res.json({
            success: true,
            storageMode,
            totalMetrics,
            totalUsers: uniqueUsers,
            recentMetrics
        });

    } catch (error) {
        console.error('Error retrieving all metrics:', error);
        res.status(500).json({
            error: 'Failed to retrieve metrics',
            message: error.message
        });
    }
});

/**
 * Delete user metrics (testing)
 * DELETE /metrics/:userId
 */
app.delete('/metrics/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        let deletedCount;

        if (storageMode === 'mongodb' && BehavioralMetrics) {
            const result = await BehavioralMetrics.deleteMany({ userId });
            deletedCount = result.deletedCount;
        } else {
            const initialCount = metricsStore.length;
            metricsStore = metricsStore.filter(m => m.userId !== userId);
            deletedCount = initialCount - metricsStore.length;
        }

        console.log(`🗑️  Deleted ${deletedCount} metrics for user: ${userId}`);

        res.json({
            success: true,
            message: `Deleted ${deletedCount} metrics for user ${userId}`,
            deletedCount
        });

    } catch (error) {
        console.error('Error deleting metrics:', error);
        res.status(500).json({
            error: 'Failed to delete metrics',
            message: error.message
        });
    }
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Route ${req.method} ${req.path} not found`
    });
});

// Start server
app.listen(PORT, () => {
    console.log('');
    console.log('🚀 Behavioral Metrics API Server');
    console.log('================================');
    console.log(`📡 Server: http://localhost:${PORT}`);
    console.log(`🏥 Health: http://localhost:${PORT}/health`);
    console.log('');
    console.log('📋 Endpoints:');
    console.log(`   POST   /metrics              - Store metrics`);
    console.log(`   GET    /metrics/:userId      - Get user metrics`);
    console.log(`   GET    /metrics/:userId/baseline - Calculate baseline`);
    console.log(`   GET    /metrics              - Get all metrics`);
    console.log(`   DELETE /metrics/:userId      - Delete user metrics`);
    console.log(`   GET    /health               - Health check`);
    console.log('');
    console.log(`💾 Storage: ${storageMode === 'mongodb' ? 'MongoDB (persistent)' : 'In-Memory (temporary)'}`);
    console.log('🔓 CORS: Enabled');
    console.log('');
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n👋 Shutting down gracefully...');
    if (storageMode === 'mongodb') {
        const { closeDB } = require('./config/database');
        await closeDB();
    }
    process.exit(0);
});
