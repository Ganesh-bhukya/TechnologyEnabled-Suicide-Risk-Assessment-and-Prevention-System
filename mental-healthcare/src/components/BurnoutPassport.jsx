import { useState, useEffect } from 'react';
import './BurnoutPassport.css';

function BurnoutPassport({ userId }) {
    const [burnoutData, setBurnoutData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (userId) {
            fetchBurnoutPassport();
        }
    }, [userId]);

    const fetchBurnoutPassport = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5000/api/burnout/${userId}`);
            const data = await response.json();
            if (data.success) {
                setBurnoutData(data.burnoutPassport);
            }
        } catch (error) {
            console.error('Error fetching burnout passport:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="burnout-passport loading">Loading burnout profile...</div>;
    }

    if (!burnoutData) {
        return (
            <div className="burnout-passport empty">
                <p>Keep using the app to build your Digital Burnout Passport!</p>
            </div>
        );
    }

    const { overallScore, overallLevel, overallMessage, focusStability, sleepDisruption, engagementTrend } = burnoutData;

    return (
        <div className="burnout-passport">
            <h2>🔥 Digital Burnout Passport</h2>
            <p className="disclaimer">{burnoutData.disclaimer}</p>

            <div className="overall-score">
                <div className="score-circle">
                    <svg viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" className="score-bg" />
                        <circle
                            cx="50"
                            cy="50"
                            r="45"
                            className={`score-fill score-${overallLevel}`}
                            style={{
                                strokeDasharray: `${(overallScore / 100) * 283} 283`
                            }}
                        />
                    </svg>
                    <div className="score-text">
                        <span className="score-number">{overallScore}</span>
                        <span className="score-label">Wellness</span>
                    </div>
                </div>
                <p className="overall-message">{overallMessage}</p>
            </div>

            <div className="burnout-metrics">
                {/* Focus Stability */}
                {focusStability.score !== null && (
                    <div className="burnout-metric">
                        <div className="metric-header">
                            <span className="metric-icon">🎯</span>
                            <h3>Focus Stability</h3>
                        </div>
                        <div className="metric-bar">
                            <div
                                className={`metric-fill level-${focusStability.level}`}
                                style={{ width: `${focusStability.score}%` }}
                            ></div>
                        </div>
                        <p className="metric-explanation">{focusStability.explanation}</p>
                        <div className="metric-details">
                            <span>Consistency: {focusStability.consistency}%</span>
                        </div>
                    </div>
                )}

                {/* Sleep Disruption */}
                {sleepDisruption.score !== null && (
                    <div className="burnout-metric">
                        <div className="metric-header">
                            <span className="metric-icon">😴</span>
                            <h3>Sleep Health</h3>
                        </div>
                        <div className="metric-bar">
                            <div
                                className={`metric-fill level-${sleepDisruption.level}`}
                                style={{ width: `${sleepDisruption.score}%` }}
                            ></div>
                        </div>
                        <p className="metric-explanation">{sleepDisruption.explanation}</p>
                        <div className="metric-details">
                            <span>Late-night sessions: {sleepDisruption.lateNightPercentage}%</span>
                        </div>
                        {sleepDisruption.recommendation && (
                            <p className="metric-recommendation">💡 {sleepDisruption.recommendation}</p>
                        )}
                    </div>
                )}

                {/* Engagement Trend */}
                {engagementTrend.score !== null && (
                    <div className="burnout-metric">
                        <div className="metric-header">
                            <span className="metric-icon">📈</span>
                            <h3>Engagement Trend</h3>
                        </div>
                        <div className="metric-bar">
                            <div
                                className={`metric-fill trend-${engagementTrend.trend}`}
                                style={{ width: `${engagementTrend.score}%` }}
                            ></div>
                        </div>
                        <p className="metric-explanation">{engagementTrend.explanation}</p>
                        <div className="metric-details">
                            <span>Change: {engagementTrend.changePercentage > 0 ? '+' : ''}{engagementTrend.changePercentage}%</span>
                        </div>
                    </div>
                )}
            </div>

            <button className="refresh-btn" onClick={fetchBurnoutPassport}>
                🔄 Refresh Passport
            </button>
        </div>
    );
}

export default BurnoutPassport;
