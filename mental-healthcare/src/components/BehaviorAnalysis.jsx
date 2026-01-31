import './BehaviorAnalysis.css';

/**
 * Behavior Analysis Component
 * 
 * Provides personalized insights based on behavioral metrics and deviations.
 * Uses friendly, supportive language to help users understand their patterns.
 */
function BehaviorAnalysis({ behaviorData, comparison, riskData }) {
    if (!behaviorData || !comparison) return null;

    /**
     * Generate personalized insights based on metrics
     */
    const generateInsights = () => {
        const insights = [];
        const { deviations } = comparison;

        // Typing Speed Analysis
        if (deviations.avgTypingSpeed > 100) {
            insights.push({
                icon: '⌨️',
                title: 'Slower Typing Detected',
                message: `You're typing much slower than usual (${Math.round(deviations.avgTypingSpeed)}% slower). This might indicate you're feeling tired or taking your time to think things through.`,
                suggestion: 'Consider taking a short break to recharge.'
            });
        } else if (deviations.avgTypingSpeed > 30) {
            insights.push({
                icon: '⌨️',
                title: 'Typing Pace Changed',
                message: `Your typing speed is a bit slower than your baseline. You might be more thoughtful or deliberate today.`,
                suggestion: 'This is perfectly normal - everyone has different energy levels.'
            });
        } else if (deviations.avgTypingSpeed < -30) {
            insights.push({
                icon: '⚡',
                title: 'Faster Typing Today',
                message: `You're typing faster than usual! You might be feeling energized or in a productive flow.`,
                suggestion: 'Great energy! Just remember to take breaks to avoid burnout.'
            });
        }

        // Click Frequency Analysis
        if (deviations.clickCount < -50) {
            insights.push({
                icon: '🖱️',
                title: 'Less Active Interaction',
                message: `You're clicking much less than usual (${Math.abs(Math.round(deviations.clickCount))}% fewer clicks). You might be more focused on reading or thinking.`,
                suggestion: 'If you\'re feeling withdrawn, consider reaching out to someone you trust.'
            });
        } else if (deviations.clickCount > 50) {
            insights.push({
                icon: '🖱️',
                title: 'More Active Today',
                message: `You're much more active than usual! This could mean you're engaged and exploring.`,
                suggestion: 'Keep up the engagement, but don\'t forget to rest your eyes.'
            });
        }

        // Idle Time Analysis
        if (deviations.idlePercentage > 100) {
            insights.push({
                icon: '⏸️',
                title: 'High Idle Time',
                message: `You're spending significantly more time idle (${Math.round(deviations.idlePercentage)}% more). You might be distracted, taking breaks, or feeling less engaged.`,
                suggestion: 'If you\'re feeling stuck, try changing your environment or activity.'
            });
        } else if (deviations.idlePercentage < -50) {
            insights.push({
                icon: '🎯',
                title: 'Very Focused',
                message: `You're staying very active with minimal idle time. You're in a productive zone!`,
                suggestion: 'Remember to take regular breaks to maintain this energy.'
            });
        }

        // Session Duration Analysis
        if (behaviorData.sessionDuration < 5) {
            insights.push({
                icon: '⏱️',
                title: 'Short Session',
                message: `You've been here for ${behaviorData.sessionDuration.toFixed(1)} minutes. Just getting started!`,
                suggestion: 'Take your time - there\'s no rush.'
            });
        } else if (behaviorData.sessionDuration > 30) {
            insights.push({
                icon: '⏱️',
                title: 'Long Session',
                message: `You've been active for ${behaviorData.sessionDuration.toFixed(1)} minutes. That's great focus!`,
                suggestion: 'Consider taking a break to rest your eyes and stretch.'
            });
        }

        // Time of Day Analysis
        const currentHour = new Date().getHours();
        if (currentHour >= 0 && currentHour < 6) {
            insights.push({
                icon: '🌙',
                title: 'Late Night Activity',
                message: `You're active very late at night. Your sleep schedule might be affected.`,
                suggestion: 'Try to wind down and get some rest when you can.'
            });
        } else if (currentHour >= 6 && currentHour < 12) {
            insights.push({
                icon: '🌅',
                title: 'Morning Activity',
                message: `Good morning! You're starting your day early.`,
                suggestion: 'Great time to be productive - make the most of your morning energy!'
            });
        }

        // Overall Pattern Analysis
        const concerningPatterns = [
            deviations.avgTypingSpeed > 50,
            deviations.clickCount < -40,
            deviations.idlePercentage > 50
        ].filter(Boolean).length;

        if (concerningPatterns >= 2) {
            insights.push({
                icon: '💭',
                title: 'Multiple Changes Noticed',
                message: `We've detected several changes in your behavior patterns today. This might just be a different kind of day, or it could mean you're not feeling your usual self.`,
                suggestion: 'Check in with yourself - how are you really feeling?'
            });
        } else if (concerningPatterns === 0 && insights.length === 0) {
            insights.push({
                icon: '✨',
                title: 'Steady as You Go',
                message: `Your behavior patterns are very consistent with your baseline. You seem to be in your normal rhythm!`,
                suggestion: 'Keep doing what you\'re doing - you\'re on track!'
            });
        }

        return insights;
    };

    const insights = generateInsights();

    if (insights.length === 0) return null;

    return (
        <div className="behavior-analysis">
            <div className="analysis-header">
                <h2>📊 Your Behavioral Insights</h2>
                <p>Based on your current patterns compared to your baseline</p>
            </div>

            <div className="insights-grid">
                {insights.map((insight, index) => (
                    <div key={index} className="insight-card">
                        <div className="insight-icon">{insight.icon}</div>
                        <div className="insight-content">
                            <h3>{insight.title}</h3>
                            <p className="insight-message">{insight.message}</p>
                            <p className="insight-suggestion">💡 {insight.suggestion}</p>
                        </div>
                    </div>
                ))}
            </div>

            {riskData && riskData.level !== 'low' && (
                <div className="analysis-footer">
                    <p>
                        <strong>Remember:</strong> These insights are based on behavioral patterns,
                        not emotions or thoughts. They're meant to help you understand your habits,
                        not diagnose how you're feeling.
                    </p>
                </div>
            )}
        </div>
    );
}

export default BehaviorAnalysis;
