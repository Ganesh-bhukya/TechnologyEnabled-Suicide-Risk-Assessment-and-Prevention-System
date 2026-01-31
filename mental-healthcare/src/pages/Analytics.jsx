import { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import './Analytics.css';

function Analytics() {
    const [userId, setUserId] = useState('');
    const [driftData, setDriftData] = useState(null);
    const [withdrawalData, setWithdrawalData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const storedUserId = localStorage.getItem('userId');
        if (storedUserId) {
            setUserId(storedUserId);
        }
    }, []);

    const analyzeBehavior = async () => {
        if (!userId) return;

        setLoading(true);
        try {
            // Detect drift
            const driftResponse = await fetch(`http://localhost:5000/api/drift/${userId}/detect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    currentMetrics: {
                        typingSpeed: 200,
                        idleTime: 45000,
                        sessionDuration: 2.0,
                        clickCount: 20,
                        currentHour: new Date().getHours()
                    },
                    context: 'normal'
                })
            });
            const drift = await driftResponse.json();
            setDriftData(drift);

            // Detect withdrawal
            const withdrawalResponse = await fetch(`http://localhost:5000/api/withdrawal/${userId}/detect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            const withdrawal = await withdrawalResponse.json();
            setWithdrawalData(withdrawal);

        } catch (error) {
            console.error('Error analyzing behavior:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="analytics-page">
            <Navigation />

            <div className="analytics-container">
                <header className="page-header">
                    <h1>📊 Behavioral Analytics</h1>
                    <p>Drift detection and risk assessment insights</p>
                </header>

                <button className="analyze-btn" onClick={analyzeBehavior} disabled={loading}>
                    {loading ? '🔄 Analyzing...' : '🔍 Run Analysis'}
                </button>

                {driftData && (
                    <div className="analytics-section">
                        <h2>Drift Detection Results</h2>

                        <div className="drift-summary">
                            <div className="metric-card">
                                <h3>Drift Score</h3>
                                <div className="score-display">{driftData.drift?.driftScore || 0}</div>
                                <p className="score-label">out of 100</p>
                            </div>

                            <div className="metric-card">
                                <h3>Risk Level</h3>
                                <div className={`risk-badge risk-${driftData.risk?.riskLevel}`}>
                                    {driftData.risk?.riskLevel?.toUpperCase() || 'UNKNOWN'}
                                </div>
                            </div>

                            <div className="metric-card">
                                <h3>Patterns Changed</h3>
                                <div className="score-display">
                                    {driftData.drift?.triggeredRules || 0}/{driftData.drift?.totalRules || 5}
                                </div>
                                <p className="score-label">rules triggered</p>
                            </div>
                        </div>

                        <div className="drift-details">
                            <h3>Pattern Analysis</h3>
                            {driftData.drift?.details && Object.entries(driftData.drift.details).map(([key, value]) => (
                                <div key={key} className={`pattern-item ${value.isDrifting ? 'drifting' : 'normal'}`}>
                                    <div className="pattern-header">
                                        <span className="pattern-name">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                        <span className={`pattern-status ${value.isDrifting ? 'alert' : 'ok'}`}>
                                            {value.isDrifting ? '⚠️ Drifting' : '✅ Normal'}
                                        </span>
                                    </div>
                                    <p className="pattern-explanation">{value.explanation}</p>
                                    {value.isDrifting && (
                                        <div className="severity-bar">
                                            <div className="severity-fill" style={{ width: `${value.severity}%` }}></div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {driftData.risk?.recommendedActions && (
                            <div className="recommendations">
                                <h3>💡 Recommendations</h3>
                                <ul>
                                    {driftData.risk.recommendedActions.map((action, index) => (
                                        <li key={index}>{action}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                {withdrawalData && (
                    <div className="analytics-section">
                        <h2>Withdrawal Detection</h2>

                        <div className="withdrawal-summary">
                            <div className={`withdrawal-flag ${withdrawalData.isWithdrawalDetected ? 'detected' : 'normal'}`}>
                                {withdrawalData.flag}
                            </div>
                            <p className="withdrawal-message">{withdrawalData.message}</p>
                        </div>

                        {withdrawalData.isWithdrawalDetected && withdrawalData.recommendations && (
                            <div className="recommendations">
                                <h3>🤝 Support Actions</h3>
                                <ul>
                                    {withdrawalData.recommendations.map((rec, index) => (
                                        <li key={index}>{rec}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Analytics;
