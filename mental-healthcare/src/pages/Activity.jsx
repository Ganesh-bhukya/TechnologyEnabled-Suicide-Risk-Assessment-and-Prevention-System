import { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import './Activity.css';

function Activity() {
    const [userId, setUserId] = useState('');
    const [metrics, setMetrics] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const storedUserId = localStorage.getItem('userId');
        if (storedUserId) {
            setUserId(storedUserId);
            fetchMetrics(storedUserId);
        }
    }, []);

    const fetchMetrics = async (id) => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5000/metrics/${id}?limit=10`);
            const data = await response.json();
            if (data.success) {
                setMetrics(data.metrics || []);
            }
        } catch (error) {
            console.error('Error fetching metrics:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (timestamp) => {
        return new Date(timestamp).toLocaleString();
    };

    const formatDuration = (minutes) => {
        if (minutes < 60) return `${Math.round(minutes)}m`;
        const hours = Math.floor(minutes / 60);
        const mins = Math.round(minutes % 60);
        return `${hours}h ${mins}m`;
    };

    return (
        <div className="activity-page">
            <Navigation />

            <div className="activity-container">
                <header className="page-header">
                    <h1>📈 Activity History</h1>
                    <p>Your session metrics and usage patterns</p>
                </header>

                {loading ? (
                    <div className="loading">Loading activity data...</div>
                ) : metrics.length === 0 ? (
                    <div className="empty-state">
                        <p>No activity data yet. Start using the app to see your metrics!</p>
                    </div>
                ) : (
                    <div className="metrics-grid">
                        {metrics.map((metric, index) => (
                            <div key={index} className="metric-session">
                                <div className="session-header">
                                    <h3>Session {metrics.length - index}</h3>
                                    <span className="session-time">{formatDate(metric.timestamp)}</span>
                                </div>

                                <div className="session-metrics">
                                    <div className="session-metric">
                                        <span className="metric-icon">⌨️</span>
                                        <div className="metric-info">
                                            <span className="metric-label">Typing Speed</span>
                                            <span className="metric-value">{metric.typingSpeed || 0}ms</span>
                                        </div>
                                    </div>

                                    <div className="session-metric">
                                        <span className="metric-icon">💤</span>
                                        <div className="metric-info">
                                            <span className="metric-label">Idle Time</span>
                                            <span className="metric-value">{formatDuration((metric.idleTime || 0) / 60000)}</span>
                                        </div>
                                    </div>

                                    <div className="session-metric">
                                        <span className="metric-icon">⏱️</span>
                                        <div className="metric-info">
                                            <span className="metric-label">Session Duration</span>
                                            <span className="metric-value">{formatDuration(metric.sessionDuration || 0)}</span>
                                        </div>
                                    </div>

                                    <div className="session-metric">
                                        <span className="metric-icon">🖱️</span>
                                        <div className="metric-info">
                                            <span className="metric-label">Click Count</span>
                                            <span className="metric-value">{metric.clickCount || 0}</span>
                                        </div>
                                    </div>

                                    <div className="session-metric">
                                        <span className="metric-icon">🕐</span>
                                        <div className="metric-info">
                                            <span className="metric-label">Active Hour</span>
                                            <span className="metric-value">{metric.currentHour || 0}:00</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Activity;
