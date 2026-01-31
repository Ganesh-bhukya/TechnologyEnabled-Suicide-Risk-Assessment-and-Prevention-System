import { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import './Profile.css';

function Profile() {
    const [userId, setUserId] = useState('');
    const [baseline, setBaseline] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const storedUserId = localStorage.getItem('userId');
        if (storedUserId) {
            setUserId(storedUserId);
            fetchBaseline(storedUserId);
        }
    }, []);

    const fetchBaseline = async (id) => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5000/api/baseline/${id}`);
            const data = await response.json();
            if (data.success) {
                setBaseline(data.baseline);
            }
        } catch (error) {
            console.error('Error fetching baseline:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="profile-page">
            <Navigation />

            <div className="profile-container">
                <header className="page-header">
                    <h1>👤 Profile & Settings</h1>
                    <p>Your account information and baseline status</p>
                </header>

                <div className="profile-section">
                    <h2>User Information</h2>
                    <div className="info-row">
                        <span className="info-label">User ID:</span>
                        <span className="info-value">{userId || 'Not logged in'}</span>
                    </div>
                </div>

                {loading ? (
                    <div className="loading">Loading baseline data...</div>
                ) : baseline ? (
                    <div className="profile-section">
                        <h2>Behavioral Baseline</h2>

                        <div className="baseline-status">
                            <div className={`status-badge ${baseline.isEstablished ? 'established' : 'pending'}`}>
                                {baseline.isEstablished ? '✅ Established' : '⏳ In Progress'}
                            </div>
                            <p className="status-description">
                                {baseline.isEstablished
                                    ? 'Your baseline has been established and is being used for drift detection.'
                                    : `${baseline.sessionsUsed || 0} of 5-7 sessions collected. Keep using the app!`
                                }
                            </p>
                        </div>

                        {baseline.isEstablished && (
                            <div className="baseline-metrics">
                                <div className="baseline-metric">
                                    <span className="metric-icon">⌨️</span>
                                    <div className="metric-details">
                                        <span className="metric-label">Avg Typing Speed</span>
                                        <span className="metric-value">{Math.round(baseline.avgTypingSpeed || 0)}ms</span>
                                    </div>
                                </div>

                                <div className="baseline-metric">
                                    <span className="metric-icon">💤</span>
                                    <div className="metric-details">
                                        <span className="metric-label">Avg Idle Time</span>
                                        <span className="metric-value">{Math.round((baseline.avgIdleTime || 0) / 60000)}m</span>
                                    </div>
                                </div>

                                <div className="baseline-metric">
                                    <span className="metric-icon">⏱️</span>
                                    <div className="metric-details">
                                        <span className="metric-label">Avg Session Duration</span>
                                        <span className="metric-value">{Math.round(baseline.avgSessionDuration || 0)}m</span>
                                    </div>
                                </div>

                                <div className="baseline-metric">
                                    <span className="metric-icon">🖱️</span>
                                    <div className="metric-details">
                                        <span className="metric-label">Avg Click Count</span>
                                        <span className="metric-value">{Math.round(baseline.avgClickCount || 0)}</span>
                                    </div>
                                </div>

                                <div className="baseline-metric full-width">
                                    <span className="metric-icon">🕐</span>
                                    <div className="metric-details">
                                        <span className="metric-label">Typical Active Hours</span>
                                        <span className="metric-value">
                                            {baseline.typicalActiveHours?.join(', ') || 'Not available'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="profile-section">
                        <h2>Behavioral Baseline</h2>
                        <p className="empty-message">No baseline data yet. Start using the app to establish your baseline!</p>
                    </div>
                )}

                <div className="profile-section">
                    <h2>About MindGuard</h2>
                    <p className="about-text">
                        MindGuard is a behavioral well-being early-warning system that detects patterns in your digital activity
                        to provide preventive support. We use rule-based analysis (no AI/ML) to detect behavioral drift and
                        activate your trusted human safety net when needed.
                    </p>
                    <div className="features-list">
                        <div className="feature-item">
                            <span className="feature-icon">🔒</span>
                            <span>Privacy-first: No content tracking</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">📊</span>
                            <span>Rule-based drift detection</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">🤝</span>
                            <span>Trusted contact alerts</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">⚖️</span>
                            <span>Ethical & transparent</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;
