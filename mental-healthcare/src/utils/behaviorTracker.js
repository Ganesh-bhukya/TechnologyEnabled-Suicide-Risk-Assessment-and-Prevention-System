import { useState, useEffect } from 'react';

/**
 * Custom React hook to track user behavioral patterns in the browser.
 * 
 * IMPORTANT: This hook does NOT capture or store any text content, messages,
 * or user input. It only tracks interaction timing patterns.
 * 
 * Metrics tracked:
 * - Typing speed: Time intervals between keydown events (in milliseconds)
 * - Click count: Total number of mouse clicks
 * - Idle vs Active time: Percentage of time user is inactive
 * - Session duration: Tracked externally by component
 * - Timestamp: Current time for each metric update
 * 
 * @returns {Object} Behavioral metrics object
 */
export function useBehaviorTracker() {
    const [behaviorData, setBehaviorData] = useState({
        avgTypingSpeed: 0,        // Average milliseconds between keystrokes
        clickCount: 0,             // Total mouse clicks in session
        idlePercentage: 0,         // Percentage of time user is idle
        lastActivityTime: Date.now(), // Timestamp of last user activity
        keypressTimestamps: [],    // Array of intervals between keystrokes
        totalActiveTime: 0,        // Total active time in milliseconds
        totalIdleTime: 0,          // Total idle time in milliseconds
        currentTimestamp: Date.now() // Current timestamp
    });

    useEffect(() => {
        // Tracking variables (not stored in state to avoid re-renders)
        let lastKeydownTime = null;
        let keypressIntervals = [];
        let clickCount = 0;
        let lastActivityTime = Date.now();
        let activeTime = 0;
        let idleTime = 0;
        let lastCheckTime = Date.now();

        /**
         * Handle keydown events to measure typing speed.
         * NOTE: We do NOT capture what key was pressed or any text content.
         * We only measure the TIME between key presses.
         */
        const handleKeydown = (event) => {
            const now = Date.now();

            // Calculate interval since last keydown
            if (lastKeydownTime !== null) {
                const interval = now - lastKeydownTime;
                keypressIntervals.push(interval);

                // Keep only the last 50 intervals to avoid memory bloat
                // This gives us a rolling average of recent typing behavior
                if (keypressIntervals.length > 50) {
                    keypressIntervals.shift();
                }
            }

            lastKeydownTime = now;
            lastActivityTime = now;
        };

        /**
         * Handle mouse click events to count user interactions.
         * We don't capture WHERE the user clicked or WHAT they clicked on.
         */
        const handleClick = () => {
            clickCount++;
            lastActivityTime = Date.now();
        };

        /**
         * Track idle vs active time.
         * This function runs every second to determine if the user is actively
         * interacting or idle (no activity for 3+ seconds).
         */
        const trackIdleTime = () => {
            const now = Date.now();
            const timeSinceLastCheck = now - lastCheckTime;
            const timeSinceLastActivity = now - lastActivityTime;

            // If no activity for more than 3 seconds, count as idle
            // This threshold can be adjusted based on requirements
            const IDLE_THRESHOLD_MS = 3000;

            if (timeSinceLastActivity > IDLE_THRESHOLD_MS) {
                idleTime += timeSinceLastCheck;
            } else {
                activeTime += timeSinceLastCheck;
            }

            lastCheckTime = now;

            // Calculate average typing speed (mean of all intervals)
            const avgTypingSpeed = keypressIntervals.length > 0
                ? keypressIntervals.reduce((sum, interval) => sum + interval, 0) / keypressIntervals.length
                : 0;

            // Calculate idle percentage
            const totalTime = activeTime + idleTime;
            const idlePercentage = totalTime > 0 ? (idleTime / totalTime) * 100 : 0;

            // Get current hour for time-of-day tracking
            const currentHour = new Date().getHours();

            // Update state with all metrics
            setBehaviorData({
                avgTypingSpeed: Math.round(avgTypingSpeed),
                clickCount,
                idlePercentage: Math.round(idlePercentage),
                lastActivityTime,
                keypressTimestamps: [...keypressIntervals], // Copy array
                totalActiveTime: activeTime,
                totalIdleTime: idleTime,
                currentTimestamp: now,
                currentHour // Time of day (0-23)
            });
        };

        // Register event listeners
        // Using 'keydown' instead of 'keypress' for better browser compatibility
        window.addEventListener('keydown', handleKeydown);
        window.addEventListener('click', handleClick);

        // Update metrics every second
        const metricsInterval = setInterval(trackIdleTime, 1000);

        // Cleanup function to remove listeners and clear interval
        return () => {
            window.removeEventListener('keydown', handleKeydown);
            window.removeEventListener('click', handleClick);
            clearInterval(metricsInterval);
        };
    }, []); // Empty dependency array - only run once on mount

    return behaviorData;
}

/**
 * Helper function to get metrics as a plain JavaScript object
 * (useful for logging or sending to backend)
 */
export function getMetricsSnapshot(behaviorData) {
    return {
        typingSpeed: behaviorData.avgTypingSpeed,
        clicks: behaviorData.clickCount,
        idlePercentage: behaviorData.idlePercentage,
        activeTime: behaviorData.totalActiveTime,
        idleTime: behaviorData.totalIdleTime,
        timestamp: behaviorData.currentTimestamp,
        hour: behaviorData.currentHour
    };
}
