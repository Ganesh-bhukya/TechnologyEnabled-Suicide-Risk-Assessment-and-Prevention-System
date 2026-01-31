/**
 * MongoDB Database Configuration
 * 
 * This file handles the MongoDB connection setup.
 */

const mongoose = require('mongoose');

/**
 * Connect to MongoDB
 * 
 * @param {string} uri - MongoDB connection URI
 * @returns {Promise} - Mongoose connection promise
 */
const connectDB = async (uri) => {
    try {
        // MongoDB connection options
        const options = {
            // Use new URL parser
            useNewUrlParser: true,
            useUnifiedTopology: true,

            // Connection pool settings
            maxPoolSize: 10,
            minPoolSize: 2,

            // Timeout settings
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        };

        // Connect to MongoDB
        const conn = await mongoose.connect(uri, options);

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        console.log(`📊 Database: ${conn.connection.name}`);

        // Handle connection events
        mongoose.connection.on('error', (err) => {
            console.error('❌ MongoDB connection error:', err);
        });

        mongoose.connection.on('disconnected', () => {
            console.warn('⚠️  MongoDB disconnected');
        });

        mongoose.connection.on('reconnected', () => {
            console.log('🔄 MongoDB reconnected');
        });

        return conn;

    } catch (error) {
        console.error('❌ MongoDB connection failed:', error.message);
        // For hackathon: continue with in-memory storage
        console.log('⚠️  Falling back to in-memory storage');
        return null;
    }
};

/**
 * Close MongoDB connection gracefully
 */
const closeDB = async () => {
    try {
        await mongoose.connection.close();
        console.log('👋 MongoDB connection closed');
    } catch (error) {
        console.error('Error closing MongoDB connection:', error);
    }
};

module.exports = { connectDB, closeDB };
