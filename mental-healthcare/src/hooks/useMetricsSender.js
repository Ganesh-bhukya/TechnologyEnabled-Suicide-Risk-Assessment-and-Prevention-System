import { useEffect, useRef } from 'react';
import { sendMetrics } from '../services/api';

/**
 * Custom Hook: Auto-send Behavioral Metrics to Backend
 * 
 * Automatically sends behavioral metrics to the backend API
 * at a fixed interval (default: 30 seconds).
 * 
 * Features:
 * - Prevents duplicate requests
 * - Handles errors gracefully
 * - Cleans up on unmount
 * - Only sends when userId is available
 * 
 * @param {string} userId - User identifier
 * @param {Object} behaviorData - Current behavioral metrics
 * @param {number} intervalMs - Send interval in milliseconds (default: 30000)
 */
export function useMetricsSender(userId, behaviorData, intervalMs = 30000) {
    // Track if a request is in progress to avoid duplicates
    const isSubmittingRef = useRef(false);

    // Track last sent timestamp to avoid excessive requests
    const lastSentRef = useRef(0);

    useEffect(() => {
        // Don't set up interval if no userId
        if (!userId || !behaviorData) {
            return;
        }

        /**
         * Send metrics to backend
         * Includes duplicate prevention and error handling
         */
        const sendMetricsToBackend = async () => {
            // Prevent duplicate requests
            if (isSubmittingRef.current) {
                console.log('⏭️  Skipping - request already in progress');
                return;
            }

            // Check if enough time has passed since last send
            const now = Date.now();
            const timeSinceLastSend = now - lastSentRef.current;

            if (timeSinceLastSend < intervalMs - 1000) {
                console.log('⏭️  Skipping - too soon since last send');
                return;
            }

            // Mark as submitting
            isSubmittingRef.current = true;

            try {
                // Calculate session duration
                const sessionStart = localStorage.getItem('loginTime');
                const sessionDuration = sessionStart
                    ? (now - new Date(sessionStart).getTime()) / 1000 / 60
                    : 0;

                // Prepare metrics payload
                const metricsPayload = {
                    avgTypingSpeed: behaviorData.avgTypingSpeed || 0,
                    clickCount: behaviorData.clickCount || 0,
                    totalIdleTime: behaviorData.totalIdleTime || 0,
                    totalActiveTime: behaviorData.totalActiveTime || 0,
                    sessionDuration: sessionDuration,
                    currentHour: behaviorData.currentHour || new Date().getHours()
                };

                // Send to backend
                const result = await sendMetrics(userId, metricsPayload);

                if (result.success) {
                    console.log('✅ Metrics sent successfully at', new Date().toLocaleTimeString());
                    lastSentRef.current = now;
                } else {
                    console.error('❌ Failed to send metrics:', result.error);
                }

            } catch (error) {
                console.error('❌ Error in sendMetricsToBackend:', error);
            } finally {
                // Always reset submitting flag
                isSubmittingRef.current = false;
            }
        };

        // Send immediately on mount (first time)
        console.log('📤 Starting automatic metrics sender...');
        sendMetricsToBackend();

        // Set up interval to send metrics periodically
        const intervalId = setInterval(() => {
            console.log(`⏰ ${intervalMs / 1000}s interval - sending metrics...`);
            sendMetricsToBackend();
        }, intervalMs);

        // Cleanup on unmount
        return () => {
            console.log('🛑 Stopping automatic metrics sender');
            clearInterval(intervalId);
            isSubmittingRef.current = false;
        };

    }, [userId, behaviorData, intervalMs]);

    // Return current submission status
    return {
        isSubmitting: isSubmittingRef.current,
        lastSent: lastSentRef.current
    };
}
