/**
 * Express Backend with MongoDB Support
 * 
 * Automatically connects to MongoDB if available, otherwise uses in-memory storage.
 * No configuration needed - it just works!
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { assessRisk } = require('./utils/riskAssessment');
const { calculateBaseline, shouldRecalculateBaseline } = require('./utils/baselineCalculator');
const { detectBehavioralDrift } = require('./utils/driftDetection');
const { detectBehavioralDriftWithContext } = require('./utils/contextAwareDrift');
const { generateRiskAssessment } = require('./utils/riskClassification');
const { generateBurnoutPassport } = require('./utils/burnoutCalculator');
const { detectDigitalWithdrawal } = require('./utils/withdrawalDetection');
const { evaluateAndTriggerAlert } = require('./utils/trustedContactAlerts');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Storage configuration
let storageMode = 'memory';
let metricsStore = []; // In-memory fallback
let usersStore = []; // In-memory user storage
let baselinesStore = []; // In-memory baseline storage
let BehavioralMetrics = null;
let User = null;
let Baseline = null;
let SafetyRules = null;
let Consent = null;
let IncidentLog = null;
let AuditLog = null;
let RiskScreening = null;

// Try to connect to MongoDB
const initializeDatabase = async () => {
    try {
        const mongoose = require('mongoose');
        const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/behavioral_metrics';

        await mongoose.connect(MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 3000 // Quick timeout for demo
        });

        BehavioralMetrics = require('./models/BehavioralMetrics');
        User = require('./models/User');
        Baseline = require('./models/Baseline');
        SafetyRules = require('./models/SafetyRules');
        Consent = require('./models/Consent');
        IncidentLog = require('./models/IncidentLog');
        AuditLog = require('./models/AuditLog');
        RiskScreening = require('./models/RiskScreening');
        storageMode = 'mongodb';

        console.log('✅ MongoDB Connected Successfully!');
        console.log(`📊 Database: ${mongoose.connection.name}`);

    } catch (error) {
        console.log('⚠️  MongoDB not available, using in-memory storage');
        console.log('   (This is fine for demos!)');
    }
};

// Initialize database connection
initializeDatabase();

/**
 * ========================================
 * ONBOARDING API ENDPOINTS
 * ========================================
 */

/**
 * Create new user with trusted contacts
 * POST /api/onboarding
 */
app.post('/api/onboarding', async (req, res) => {
    try {
        const { userId, trustedContacts } = req.body;

        // Validation
        if (!userId) {
            return res.status(400).json({
                success: false,
                error: 'userId is required'
            });
        }

        if (!trustedContacts || !trustedContacts.friend || !trustedContacts.family) {
            return res.status(400).json({
                success: false,
                error: 'Both friend and family contacts are required'
            });
        }

        let newUser;

        if (storageMode === 'mongodb' && User) {
            // MongoDB storage
            try {
                newUser = await User.createUser({ userId, trustedContacts });
                console.log(`✅ [MongoDB] Created user: ${userId}`);
            } catch (error) {
                if (error.message.includes('already exists')) {
                    return res.status(409).json({
                        success: false,
                        error: 'User with this userId already exists'
                    });
                }
                throw error;
            }
        } else {
            // In-memory storage
            const exists = usersStore.find(u => u.userId === userId);
            if (exists) {
                return res.status(409).json({
                    success: false,
                    error: 'User with this userId already exists'
                });
            }

            newUser = {
                userId,
                trustedContacts: {
                    friend: {
                        name: trustedContacts.friend.name,
                        role: 'friend'
                    },
                    family: {
                        name: trustedContacts.family.name,
                        role: 'family'
                    },
                    mentor: trustedContacts.mentor && trustedContacts.mentor.name ? {
                        name: trustedContacts.mentor.name,
                        role: 'mentor'
                    } : null
                },
                onboardingCompleted: true,
                createdAt: new Date(),
                updatedAt: new Date()
            };
            usersStore.push(newUser);
            console.log(`✅ [Memory] Created user: ${userId}`);
        }

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            storageMode,
            data: newUser
        });

    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create user',
            message: error.message
        });
    }
});

/**
 * Check if user exists and get user data
 * GET /api/onboarding/:userId
 */
app.get('/api/onboarding/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        let user;

        if (storageMode === 'mongodb' && User) {
            user = await User.getUserByUserId(userId);
        } else {
            user = usersStore.find(u => u.userId === userId);
        }

        if (!user) {
            return res.status(404).json({
                success: false,
                exists: false,
                message: 'User not found'
            });
        }

        console.log(`📊 Retrieved user: ${userId}`);

        res.json({
            success: true,
            exists: true,
            storageMode,
            data: user
        });

    } catch (error) {
        console.error('Error retrieving user:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve user',
            message: error.message
        });
    }
});

/**
 * Update trusted contacts
 * PUT /api/onboarding/:userId
 */
app.put('/api/onboarding/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { trustedContacts } = req.body;

        if (!trustedContacts) {
            return res.status(400).json({
                success: false,
                error: 'trustedContacts is required'
            });
        }

        let updatedUser;

        if (storageMode === 'mongodb' && User) {
            updatedUser = await User.updateContacts(userId, trustedContacts);

            if (!updatedUser) {
                return res.status(404).json({
                    success: false,
                    error: 'User not found'
                });
            }

            console.log(`✅ [MongoDB] Updated contacts for user: ${userId}`);
        } else {
            const userIndex = usersStore.findIndex(u => u.userId === userId);

            if (userIndex === -1) {
                return res.status(404).json({
                    success: false,
                    error: 'User not found'
                });
            }

            // Update contacts
            if (trustedContacts.friend && trustedContacts.friend.name) {
                usersStore[userIndex].trustedContacts.friend = {
                    name: trustedContacts.friend.name,
                    role: 'friend'
                };
            }

            if (trustedContacts.family && trustedContacts.family.name) {
                usersStore[userIndex].trustedContacts.family = {
                    name: trustedContacts.family.name,
                    role: 'family'
                };
            }

            if (trustedContacts.mentor) {
                if (trustedContacts.mentor.name) {
                    usersStore[userIndex].trustedContacts.mentor = {
                        name: trustedContacts.mentor.name,
                        role: 'mentor'
                    };
                } else {
                    usersStore[userIndex].trustedContacts.mentor = null;
                }
            }

            usersStore[userIndex].updatedAt = new Date();
            updatedUser = usersStore[userIndex];

            console.log(`✅ [Memory] Updated contacts for user: ${userId}`);
        }

        res.json({
            success: true,
            message: 'Contacts updated successfully',
            storageMode,
            data: updatedUser
        });

    } catch (error) {
        console.error('Error updating contacts:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update contacts',
            message: error.message
        });
    }
});

/**
 * ========================================
 * BASELINE API ENDPOINTS
 * ========================================
 */

/**
 * Calculate or get baseline for a user
 * POST /api/baseline/:userId/calculate
 * 
 * Calculates baseline from first 5-7 sessions
 * Automatically determines if recalculation is needed
 */
app.post('/api/baseline/:userId/calculate', async (req, res) => {
    try {
        const { userId } = req.params;
        const { forceRecalculate } = req.body;

        // Get existing baseline
        let existingBaseline = null;
        if (storageMode === 'mongodb' && Baseline) {
            existingBaseline = await Baseline.getBaseline(userId);
        } else {
            existingBaseline = baselinesStore.find(b => b.userId === userId);
        }

        // Check if recalculation is needed
        if (!forceRecalculate && existingBaseline && !shouldRecalculateBaseline(existingBaseline)) {
            return res.json({
                success: true,
                message: 'Baseline already established and up-to-date',
                baseline: existingBaseline,
                recalculated: false
            });
        }

        // Get user's sessions (sorted by timestamp, oldest first)
        let sessions;
        if (storageMode === 'mongodb' && BehavioralMetrics) {
            sessions = await BehavioralMetrics.find({ userId })
                .sort({ timestamp: 1 })
                .limit(7)
                .lean();
        } else {
            sessions = metricsStore
                .filter(m => m.userId === userId)
                .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
                .slice(0, 7);
        }

        // Check if we have enough data
        if (sessions.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'No sessions found for this user',
                message: 'User needs to complete at least one session before baseline can be calculated'
            });
        }

        // Calculate baseline
        const baselineData = calculateBaseline(sessions);
        baselineData.userId = userId;

        // Save baseline
        let savedBaseline;
        if (storageMode === 'mongodb' && Baseline) {
            savedBaseline = await Baseline.upsertBaseline(userId, baselineData);
            console.log(`✅ [MongoDB] Baseline ${existingBaseline ? 'updated' : 'created'} for user: ${userId}`);
        } else {
            const index = baselinesStore.findIndex(b => b.userId === userId);
            if (index >= 0) {
                baselinesStore[index] = { ...baselinesStore[index], ...baselineData, updatedAt: new Date() };
                savedBaseline = baselinesStore[index];
            } else {
                savedBaseline = { ...baselineData, createdAt: new Date(), updatedAt: new Date() };
                baselinesStore.push(savedBaseline);
            }
            console.log(`✅ [Memory] Baseline ${existingBaseline ? 'updated' : 'created'} for user: ${userId}`);
        }

        res.json({
            success: true,
            message: `Baseline ${existingBaseline ? 'recalculated' : 'calculated'} successfully`,
            baseline: savedBaseline,
            recalculated: true
        });

    } catch (error) {
        console.error('Error calculating baseline:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to calculate baseline',
            message: error.message
        });
    }
});

/**
 * Get baseline for a user
 * GET /api/baseline/:userId
 */
app.get('/api/baseline/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        let baseline;

        if (storageMode === 'mongodb' && Baseline) {
            baseline = await Baseline.getBaseline(userId);
        } else {
            baseline = baselinesStore.find(b => b.userId === userId);
        }

        if (!baseline) {
            return res.status(404).json({
                success: false,
                exists: false,
                message: 'No baseline found for this user',
                hint: 'User needs to complete at least 5 sessions to establish a baseline'
            });
        }

        console.log(`📊 Retrieved baseline for user: ${userId}`);

        res.json({
            success: true,
            exists: true,
            storageMode,
            baseline
        });

    } catch (error) {
        console.error('Error retrieving baseline:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve baseline',
            message: error.message
        });
    }
});

/**
 * Check if user has established baseline
 * GET /api/baseline/:userId/status
 */
app.get('/api/baseline/:userId/status', async (req, res) => {
    try {
        const { userId } = req.params;
        let baseline;
        let sessionCount = 0;

        // Get baseline
        if (storageMode === 'mongodb' && Baseline) {
            baseline = await Baseline.getBaseline(userId);
            sessionCount = await BehavioralMetrics.countDocuments({ userId });
        } else {
            baseline = baselinesStore.find(b => b.userId === userId);
            sessionCount = metricsStore.filter(m => m.userId === userId).length;
        }

        const isEstablished = baseline && baseline.isEstablished;
        const sessionsNeeded = Math.max(0, 5 - sessionCount);

        res.json({
            success: true,
            userId,
            isEstablished,
            sessionCount,
            sessionsNeeded,
            baseline: baseline || null,
            message: isEstablished
                ? 'Baseline established'
                : `Need ${sessionsNeeded} more session(s) to establish baseline`
        });

    } catch (error) {
        console.error('Error checking baseline status:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to check baseline status',
            message: error.message
        });
    }
});

/**
 * Delete baseline for a user
 * DELETE /api/baseline/:userId
 */
app.delete('/api/baseline/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        let deletedCount = 0;

        if (storageMode === 'mongodb' && Baseline) {
            const result = await Baseline.deleteOne({ userId });
            deletedCount = result.deletedCount;
        } else {
            const initialCount = baselinesStore.length;
            baselinesStore = baselinesStore.filter(b => b.userId !== userId);
            deletedCount = initialCount - baselinesStore.length;
        }

        console.log(`🗑️  Deleted baseline for user: ${userId}`);

        res.json({
            success: true,
            message: deletedCount > 0
                ? `Baseline deleted for user ${userId}`
                : `No baseline found for user ${userId}`,
            deletedCount
        });

    } catch (error) {
        console.error('Error deleting baseline:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete baseline',
            message: error.message
        });
    }
});

/**
 * Detect behavioral drift
 * POST /api/drift/:userId/detect
 * 
 * Compares current metrics with baseline to detect behavioral drift
 * Supports context-aware detection and risk classification
 * Returns drift score (0-100), risk level, and detailed analysis
 */
app.post('/api/drift/:userId/detect', async (req, res) => {
    try {
        const { userId } = req.params;
        const { currentMetrics, context } = req.body;

        if (!currentMetrics) {
            return res.status(400).json({
                success: false,
                error: 'currentMetrics is required'
            });
        }

        // Validate context if provided
        const validContexts = ['normal', 'examWeek', 'nightShift', 'projectDeadline'];
        const userContext = context && validContexts.includes(context) ? context : 'normal';

        // Get user's baseline
        let baseline;
        if (storageMode === 'mongodb' && Baseline) {
            baseline = await Baseline.getBaseline(userId);
        } else {
            baseline = baselinesStore.find(b => b.userId === userId);
        }

        // Detect drift with context awareness
        const driftResult = userContext !== 'normal'
            ? detectBehavioralDriftWithContext(currentMetrics, baseline, userContext)
            : detectBehavioralDrift(currentMetrics, baseline);

        // Generate risk assessment
        const riskAssessment = generateRiskAssessment(
            driftResult.driftScore,
            driftResult.details,
            userContext
        );

        console.log(`🎯 Drift detection for user ${userId}: Score ${driftResult.driftScore} (${riskAssessment.riskLevel}) - Context: ${userContext}`);

        res.json({
            success: true,
            userId,
            drift: driftResult,
            risk: riskAssessment
        });

    } catch (error) {
        console.error('Error detecting drift:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to detect drift',
            message: error.message
        });
    }
});

/**
 * ========================================
 * BEHAVIORAL METRICS API ENDPOINTS
 * ========================================
 */

/**
 * Health check
 */
app.get('/health', async (req, res) => {
    let totalMetrics = 0;

    try {
        if (storageMode === 'mongodb' && BehavioralMetrics) {
            totalMetrics = await BehavioralMetrics.countDocuments();
        } else {
            totalMetrics = metricsStore.length;
        }
    } catch (error) {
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
 * Store metrics
 * POST /metrics
 */
app.post('/metrics', async (req, res) => {
    try {
        const {
            userId,
            typingSpeed,
            avgTypingSpeed,
            clickCount,
            idleTime,
            idlePercentage,
            activeTime,
            sessionDuration,
            currentHour
        } = req.body;

        if (!userId) {
            return res.status(400).json({ error: 'userId is required' });
        }

        // Support both field names for compatibility
        const finalTypingSpeed = typingSpeed || avgTypingSpeed || 0;
        const finalIdleTime = idleTime || (idlePercentage ? (idlePercentage / 100) * (activeTime || 0) : 0);

        const metricsData = {
            userId,
            typingSpeed: finalTypingSpeed,
            clickCount: clickCount || 0,
            idleTime: finalIdleTime,
            activeTime: activeTime || 0,
            sessionDuration: sessionDuration || 0,
            timestamp: new Date()
        };

        let savedMetrics;

        if (storageMode === 'mongodb' && BehavioralMetrics) {
            const metrics = new BehavioralMetrics(metricsData);
            savedMetrics = await metrics.save();
            console.log(`✅ [MongoDB] Stored metrics for user: ${userId}`);
        } else {
            savedMetrics = {
                id: Date.now().toString(),
                ...metricsData,
                currentHour: currentHour || new Date().getHours(),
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
 * Evaluate and trigger trusted contact alerts
 * POST /api/alerts/:userId/evaluate
 * 
 * Evaluates if trusted contacts should be notified
 * Triggers gentle alerts when medium/high risk + sudden inactivity
 */
app.post('/api/alerts/:userId/evaluate', async (req, res) => {
    try {
        const { userId } = req.params;
        const { riskData, withdrawalData, lastAlertSent } = req.body;

        if (!riskData || !withdrawalData) {
            return res.status(400).json({
                success: false,
                error: 'riskData and withdrawalData are required'
            });
        }

        // Get user data with trusted contacts
        let user;
        if (storageMode === 'mongodb' && User) {
            user = await User.getUserByUserId(userId);
        } else {
            user = usersStore.find(u => u.userId === userId);
        }

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        // Evaluate and trigger alert
        const alertResult = evaluateAndTriggerAlert(
            user,
            riskData,
            withdrawalData,
            lastAlertSent ? new Date(lastAlertSent) : null
        );

        if (alertResult.alertTriggered) {
            console.log(`🤝 Alert sent for user ${userId}: ${alertResult.contactsAlerted.length} contact(s) notified`);
        }

        res.json({
            success: true,
            userId,
            ...alertResult
        });

    } catch (error) {
        console.error('Error evaluating alerts:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to evaluate alerts',
            message: error.message
        });
    }
});

/**
 * Generate Digital Burnout Passport
 * GET /api/burnout/:userId
 * 
 * Creates a non-AI burnout profile showing:
 * - Focus stability (typing consistency)
 * - Sleep disruption (late-night usage)
 * - Engagement trend (session frequency)
 */
app.get('/api/burnout/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        // Get user's metrics
        let metrics;
        if (storageMode === 'mongodb' && BehavioralMetrics) {
            metrics = await BehavioralMetrics.find({ userId })
                .sort({ timestamp: 1 })
                .limit(30); // Last 30 sessions
        } else {
            metrics = metricsStore
                .filter(m => m.userId === userId)
                .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
                .slice(-30);
        }

        if (!metrics || metrics.length === 0) {
            return res.json({
                success: true,
                burnoutPassport: null,
                message: 'No metrics available yet. Keep using the app to build your burnout profile.'
            });
        }

        // Generate burnout passport
        const burnoutPassport = generateBurnoutPassport(metrics);

        res.json({
            success: true,
            userId,
            burnoutPassport
        });

    } catch (error) {
        console.error('Error generating burnout passport:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate burnout passport',
            message: error.message
        });
    }
});

/**
 * Get user metrics
 * GET /metrics/:userId
 */
app.get('/metrics/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const limit = parseInt(req.query.limit) || 100;
        const sort = req.query.sort || 'desc';

        let userMetrics;

        if (storageMode === 'mongodb' && BehavioralMetrics) {
            userMetrics = await BehavioralMetrics.find({ userId })
                .sort({ timestamp: sort === 'asc' ? 1 : -1 })
                .limit(limit)
                .lean();
        } else {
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
 * Calculate baseline
 * GET /metrics/:userId/baseline
 */
app.get('/metrics/:userId/baseline', async (req, res) => {
    try {
        const { userId } = req.params;
        const sampleSize = parseInt(req.query.sampleSize) || 20;

        let baseline;

        if (storageMode === 'mongodb' && BehavioralMetrics) {
            baseline = await BehavioralMetrics.calculateBaseline(userId, sampleSize);
        } else {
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
 * Get all metrics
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
 * Assess risk for a user
 * POST /assess-risk
 * 
 * Compares current metrics with baseline and calculates risk score.
 * Does NOT diagnose mental health conditions.
 */
app.post('/assess-risk', async (req, res) => {
    try {
        const { userId, currentMetrics } = req.body;

        if (!userId || !currentMetrics) {
            return res.status(400).json({
                error: 'userId and currentMetrics are required'
            });
        }

        // Get user's baseline
        let baseline = null;

        if (storageMode === 'mongodb' && BehavioralMetrics) {
            baseline = await BehavioralMetrics.calculateBaseline(userId, 20);
        } else {
            // Calculate from in-memory store
            const userMetrics = metricsStore
                .filter(m => m.userId === userId)
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .slice(0, 20);

            if (userMetrics.length > 0) {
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

        // Assess risk
        const riskAssessment = assessRisk(currentMetrics, baseline);

        console.log(`🎯 Risk assessed for user ${userId}: ${riskAssessment.level} (${riskAssessment.score})`);

        res.json({
            success: true,
            userId,
            storageMode,
            ...riskAssessment
        });

    } catch (error) {
        console.error('Error assessing risk:', error);
        res.status(500).json({
            error: 'Failed to assess risk',
            message: error.message
        });
    }
});

/**
 * Delete user metrics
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

/**
 * Store risk screening results
 * POST /api/screening
 */
let screeningsStore = []; // In-memory screening storage

app.post('/api/screening', async (req, res) => {
    try {
        const screeningData = req.body;

        if (!screeningData.userId) {
            return res.status(400).json({
                success: false,
                error: 'userId is required'
            });
        }

        const screening = {
            id: Date.now().toString(),
            ...screeningData,
            createdAt: new Date()
        };

        screeningsStore.push(screening);

        console.log(`✅ Screening result saved for user: ${screeningData.userId} - Risk: ${screeningData.riskLevel}`);

        res.status(201).json({
            success: true,
            message: 'Screening result saved',
            data: screening
        });

    } catch (error) {
        console.error('Error saving screening:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to save screening',
            message: error.message
        });
    }
});

/**
 * Get screening history for a user
 * GET /api/screening/:userId
 */
app.get('/api/screening/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const limit = parseInt(req.query.limit) || 10;

        const userScreenings = screeningsStore
            .filter(s => s.userId === userId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, limit);

        res.json({
            success: true,
            userId,
            count: userScreenings.length,
            screenings: userScreenings
        });

    } catch (error) {
        console.error('Error retrieving screenings:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve screenings',
            message: error.message
        });
    }
});

/**
 * ========================================
 * CONSENT MANAGEMENT API ENDPOINTS
 * ========================================
 */

// Consent, IncidentLog, AuditLog already declared at top of file
let consentStore = []; // In-memory fallback

/**
 * Create or update user consent
 * POST /api/consent/:userId
 */
app.post('/api/consent/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { dataCollection, alertNotifications, trustedContactSharing } = req.body;

        if (typeof dataCollection !== 'boolean' ||
            typeof alertNotifications !== 'boolean' ||
            typeof trustedContactSharing !== 'boolean') {
            return res.status(400).json({
                success: false,
                error: 'All consent fields (dataCollection, alertNotifications, trustedContactSharing) must be boolean values'
            });
        }

        const consentData = {
            userId,
            dataCollection,
            alertNotifications,
            trustedContactSharing,
            consentDate: new Date(),
            isRevoked: false,
            ipAddress: req.ip
        };

        let savedConsent;

        if (storageMode === 'mongodb' && Consent) {
            savedConsent = await Consent.upsertConsent(userId, consentData, req.ip);
            console.log(`✅ [MongoDB] Consent saved for user: ${userId}`);
        } else {
            const existingIndex = consentStore.findIndex(c => c.userId === userId);
            if (existingIndex >= 0) {
                consentStore[existingIndex] = { ...consentStore[existingIndex], ...consentData, updatedAt: new Date() };
                savedConsent = consentStore[existingIndex];
            } else {
                savedConsent = { ...consentData, createdAt: new Date(), updatedAt: new Date() };
                consentStore.push(savedConsent);
            }
            console.log(`✅ [Memory] Consent saved for user: ${userId}`);
        }

        res.status(201).json({
            success: true,
            message: 'Consent saved successfully',
            consent: savedConsent
        });

    } catch (error) {
        console.error('Error saving consent:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to save consent',
            message: error.message
        });
    }
});

/**
 * Get user consent status
 * GET /api/consent/:userId
 */
app.get('/api/consent/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        let consent;

        if (storageMode === 'mongodb' && Consent) {
            consent = await Consent.getActiveConsent(userId);
        } else {
            consent = consentStore.find(c => c.userId === userId && !c.isRevoked);
        }

        if (!consent) {
            return res.status(404).json({
                success: false,
                hasConsent: false,
                message: 'No consent found for this user'
            });
        }

        res.json({
            success: true,
            hasConsent: true,
            consent
        });

    } catch (error) {
        console.error('Error retrieving consent:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve consent',
            message: error.message
        });
    }
});

/**
 * Revoke user consent
 * DELETE /api/consent/:userId
 */
app.delete('/api/consent/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        if (storageMode === 'mongodb' && Consent) {
            const consent = await Consent.getActiveConsent(userId);
            if (consent) {
                await consent.revokeConsent();
                console.log(`🚫 [MongoDB] Consent revoked for user: ${userId}`);
            }
        } else {
            const consent = consentStore.find(c => c.userId === userId && !c.isRevoked);
            if (consent) {
                consent.isRevoked = true;
                consent.revokedDate = new Date();
                console.log(`🚫 [Memory] Consent revoked for user: ${userId}`);
            }
        }

        res.json({
            success: true,
            message: 'Consent revoked successfully'
        });

    } catch (error) {
        console.error('Error revoking consent:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to revoke consent',
            message: error.message
        });
    }
});

/**
 * ========================================
 * INCIDENT LOGGING API ENDPOINTS
 * ========================================
 */

// IncidentLog already declared at top of file
let incidentStore = []; // In-memory fallback

/**
 * Create incident log
 * POST /api/incidents
 */
app.post('/api/incidents', async (req, res) => {
    try {
        const { userId, incidentType, severity, triggerData, actionsTaken, followUpRequired, notes, contactsNotified } = req.body;

        if (!userId || !incidentType || !severity) {
            return res.status(400).json({
                success: false,
                error: 'userId, incidentType, and severity are required'
            });
        }

        const incidentData = {
            userId,
            incidentType,
            severity,
            triggerData: triggerData || {},
            actionsTaken: actionsTaken || [],
            followUpRequired: followUpRequired || false,
            notes,
            contactsNotified: contactsNotified || [],
            isResolved: false,
            createdAt: new Date()
        };

        let savedIncident;

        if (storageMode === 'mongodb' && IncidentLog) {
            savedIncident = await IncidentLog.logIncident(incidentData);
            console.log(`📝 [MongoDB] Incident logged for user: ${userId} (${incidentType})`);
        } else {
            savedIncident = { ...incidentData, id: Date.now().toString() };
            incidentStore.push(savedIncident);
            console.log(`📝 [Memory] Incident logged for user: ${userId} (${incidentType})`);
        }

        res.status(201).json({
            success: true,
            message: 'Incident logged successfully',
            incident: savedIncident
        });

    } catch (error) {
        console.error('Error logging incident:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to log incident',
            message: error.message
        });
    }
});

/**
 * Get user incidents
 * GET /api/incidents/:userId
 */
app.get('/api/incidents/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const limit = parseInt(req.query.limit) || 50;
        let incidents;

        if (storageMode === 'mongodb' && IncidentLog) {
            incidents = await IncidentLog.getUserIncidents(userId, limit);
        } else {
            incidents = incidentStore
                .filter(i => i.userId === userId)
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, limit);
        }

        res.json({
            success: true,
            userId,
            count: incidents.length,
            incidents
        });

    } catch (error) {
        console.error('Error retrieving incidents:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve incidents',
            message: error.message
        });
    }
});

/**
 * Get unresolved incidents for a user
 * GET /api/incidents/:userId/unresolved
 */
app.get('/api/incidents/:userId/unresolved', async (req, res) => {
    try {
        const { userId } = req.params;
        let incidents;

        if (storageMode === 'mongodb' && IncidentLog) {
            incidents = await IncidentLog.getUnresolvedIncidents(userId);
        } else {
            incidents = incidentStore
                .filter(i => i.userId === userId && !i.isResolved)
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        res.json({
            success: true,
            userId,
            count: incidents.length,
            incidents
        });

    } catch (error) {
        console.error('Error retrieving unresolved incidents:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve unresolved incidents',
            message: error.message
        });
    }
});

/**
 * Update incident (mark resolved, add notes)
 * PUT /api/incidents/:incidentId
 */
app.put('/api/incidents/:incidentId', async (req, res) => {
    try {
        const { incidentId } = req.params;
        const { isResolved, notes, followUpNotes } = req.body;

        let updatedIncident;

        if (storageMode === 'mongodb' && IncidentLog) {
            const incident = await IncidentLog.findById(incidentId);
            if (!incident) {
                return res.status(404).json({
                    success: false,
                    error: 'Incident not found'
                });
            }

            if (isResolved !== undefined) {
                if (isResolved) {
                    await incident.resolve(notes);
                } else {
                    incident.isResolved = false;
                    incident.resolvedAt = null;
                }
            }

            if (followUpNotes) {
                await incident.addFollowUp(followUpNotes);
            }

            updatedIncident = incident;
            console.log(`✅ [MongoDB] Incident updated: ${incidentId}`);
        } else {
            const incident = incidentStore.find(i => i.id === incidentId);
            if (!incident) {
                return res.status(404).json({
                    success: false,
                    error: 'Incident not found'
                });
            }

            if (isResolved !== undefined) {
                incident.isResolved = isResolved;
                incident.resolvedAt = isResolved ? new Date() : null;
                if (notes) incident.notes = notes;
            }

            if (followUpNotes) {
                incident.followUpRequired = true;
                incident.followUpNotes = followUpNotes;
            }

            updatedIncident = incident;
            console.log(`✅ [Memory] Incident updated: ${incidentId}`);
        }

        res.json({
            success: true,
            message: 'Incident updated successfully',
            incident: updatedIncident
        });

    } catch (error) {
        console.error('Error updating incident:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update incident',
            message: error.message
        });
    }
});

/**
 * ========================================
 * AUDIT LOG API ENDPOINTS
 * ========================================
 */

// AuditLog already declared at top of file
let auditStore = []; // In-memory fallback

/**
 * Create audit log entry
 * POST /api/audit
 */
app.post('/api/audit', async (req, res) => {
    try {
        const { userId, action, resourceType, resourceId, changes, performedBy } = req.body;

        if (!userId || !action) {
            return res.status(400).json({
                success: false,
                error: 'userId and action are required'
            });
        }

        const auditData = {
            userId,
            action,
            resourceType,
            resourceId,
            changes: changes || {},
            performedBy,
            ipAddress: req.ip,
            userAgent: req.get('user-agent'),
            createdAt: new Date()
        };

        let savedAudit;

        if (storageMode === 'mongodb' && AuditLog) {
            savedAudit = await AuditLog.log(auditData);
            console.log(`📋 [MongoDB] Audit log created: ${action} for ${userId}`);
        } else {
            savedAudit = { ...auditData, id: Date.now().toString() };
            auditStore.push(savedAudit);
            console.log(`📋 [Memory] Audit log created: ${action} for ${userId}`);
        }

        res.status(201).json({
            success: true,
            message: 'Audit log created',
            audit: savedAudit
        });

    } catch (error) {
        console.error('Error creating audit log:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create audit log',
            message: error.message
        });
    }
});

/**
 * Get audit logs for a user
 * GET /api/audit/:userId
 */
app.get('/api/audit/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const limit = parseInt(req.query.limit) || 100;
        let logs;

        if (storageMode === 'mongodb' && AuditLog) {
            logs = await AuditLog.getUserLogs(userId, limit);
        } else {
            logs = auditStore
                .filter(a => a.userId === userId)
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, limit);
        }

        res.json({
            success: true,
            userId,
            count: logs.length,
            logs
        });

    } catch (error) {
        console.error('Error retrieving audit logs:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve audit logs',
            message: error.message
        });
    }
});

/**
 * Get all audit logs (admin only)
 * GET /api/audit
 */
app.get('/api/audit', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const action = req.query.action;
        let logs;

        if (storageMode === 'mongodb' && AuditLog) {
            const filters = action ? { action } : {};
            logs = await AuditLog.getAllLogs(filters, limit);
        } else {
            logs = auditStore
                .filter(a => !action || a.action === action)
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, limit);
        }

        res.json({
            success: true,
            count: logs.length,
            logs
        });

    } catch (error) {
        console.error('Error retrieving audit logs:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve audit logs',
            message: error.message
        });
    }
});

/**
 * ========================================
 * NOTIFICATION PREFERENCES API ENDPOINTS
 * ========================================
 */

/**
 * Update notification preferences
 * PUT /api/users/:userId/notifications
 */
app.put('/api/users/:userId/notifications', async (req, res) => {
    try {
        const { userId } = req.params;
        const { smsEnabled, emailEnabled, pushEnabled } = req.body;

        if (typeof smsEnabled !== 'boolean' &&
            typeof emailEnabled !== 'boolean' &&
            typeof pushEnabled !== 'boolean') {
            return res.status(400).json({
                success: false,
                error: 'At least one notification preference must be provided'
            });
        }

        const preferences = {};
        if (typeof smsEnabled === 'boolean') preferences.smsEnabled = smsEnabled;
        if (typeof emailEnabled === 'boolean') preferences.emailEnabled = emailEnabled;
        if (typeof pushEnabled === 'boolean') preferences.pushEnabled = pushEnabled;

        if (storageMode === 'mongodb' && User) {
            const updateData = {};
            Object.keys(preferences).forEach(key => {
                updateData[`notificationPreferences.${key}`] = preferences[key];
            });

            await User.findOneAndUpdate(
                { userId },
                updateData,
                { new: true }
            );
            console.log(`🔔 [MongoDB] Notification preferences updated for user: ${userId}`);
        } else {
            const user = usersStore.find(u => u.userId === userId);
            if (user) {
                user.notificationPreferences = { ...user.notificationPreferences, ...preferences };
                console.log(`🔔 [Memory] Notification preferences updated for user: ${userId}`);
            }
        }

        res.json({
            success: true,
            message: 'Notification preferences updated',
            preferences
        });

    } catch (error) {
        console.error('Error updating notification preferences:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update notification preferences',
            message: error.message
        });
    }
});

/**
 * Get notification preferences
 * GET /api/users/:userId/notifications
 */
app.get('/api/users/:userId/notifications', async (req, res) => {
    try {
        const { userId } = req.params;
        let preferences;

        if (storageMode === 'mongodb' && User) {
            const user = await User.getUserByUserId(userId);
            preferences = user?.notificationPreferences || { smsEnabled: true, emailEnabled: true, pushEnabled: false };
        } else {
            const user = usersStore.find(u => u.userId === userId);
            preferences = user?.notificationPreferences || { smsEnabled: true, emailEnabled: true, pushEnabled: false };
        }

        res.json({
            success: true,
            preferences
        });

    } catch (error) {
        console.error('Error retrieving notification preferences:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve notification preferences',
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
    console.log('   Onboarding:');
    console.log(`   POST   /api/onboarding       - Create new user`);
    console.log(`   GET    /api/onboarding/:userId - Check user exists`);
    console.log(`   PUT    /api/onboarding/:userId - Update contacts`);
    console.log('   Baseline:');
    console.log(`   POST   /api/baseline/:userId/calculate - Calculate baseline`);
    console.log(`   GET    /api/baseline/:userId - Get baseline`);
    console.log(`   GET    /api/baseline/:userId/status - Check baseline status`);
    console.log(`   DELETE /api/baseline/:userId - Delete baseline`);
    console.log('   Drift Detection & Risk Assessment:');
    console.log(`   POST   /api/drift/:userId/detect - Detect drift & assess risk`);
    console.log('   Withdrawal Detection:');
    console.log(`   POST   /api/withdrawal/:userId/detect - Detect digital withdrawal`);
    console.log('   Trusted Contact Alerts:');
    console.log(`   POST   /api/alerts/:userId/evaluate - Evaluate & trigger alerts`);
    console.log('   Metrics:');
    console.log(`   POST   /metrics              - Store metrics`);
    console.log(`   GET    /metrics/:userId      - Get user metrics`);
    console.log(`   GET    /metrics/:userId/baseline - Calculate baseline (deprecated)`);
    console.log(`   POST   /assess-risk          - Assess risk score`);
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
        const mongoose = require('mongoose');
        await mongoose.connection.close();
        console.log('MongoDB connection closed');
    }
    process.exit(0);
});
