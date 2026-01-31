import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import MetricCard from '../components/MetricCard';
import RiskIndicator from '../components/RiskIndicator';
import InterventionPanel from '../components/InterventionPanel';
import BehaviorAnalysis from '../components/BehaviorAnalysis';
import Chatbot from '../components/Chatbot';
import { useBehaviorTracker } from '../utils/behaviorTracker';
import { getBaseline, updateBaseline, compareWithBaseline } from '../utils/baselineManager';
import { calculateRiskScore } from '../utils/riskAssessment';
import { useMetricsSender } from '../hooks/useMetricsSender';
import './Dashboard.css';

function Dashboard() {
    const navigate = useNavigate();
    const [userId, setUserId] = useState('');
    const [sessionStart] = useState(new Date());
    const [riskData, setRiskData] = useState(null);
    const [baseline, setBaseline] = useState(null);

    const behaviorData = useBehaviorTracker();

    // Automatically send metrics to backend every 30 seconds
    useMetricsSender(userId, behaviorData, 30000);

    useEffect(() => {
        const storedUserId = localStorage.getItem('userId');
        if (!storedUserId) {
            navigate('/');
            return;
        }
        setUserId(storedUserId);

        // Load baseline
        const userBaseline = getBaseline(storedUserId);
        setBaseline(userBaseline);
    }, [navigate]);

    useEffect(() => {
        if (!userId || !behaviorData) return;

        // Calculate session duration
        const sessionDuration = (new Date() - sessionStart) / 1000 / 60; // minutes

        const currentMetrics = {
            ...behaviorData,
            sessionDuration
        };

        // Compare with baseline
        const deviations = compareWithBaseline(userId, currentMetrics);

        // Calculate risk
        const risk = calculateRiskScore(deviations, currentMetrics);
        setRiskData(risk);

        // Update baseline periodically (every 30 seconds)
        const interval = setInterval(() => {
            updateBaseline(userId, currentMetrics);
        }, 30000);

        return () => clearInterval(interval);
    }, [userId, behaviorData, sessionStart]);

    const handleLogout = () => {
        localStorage.removeItem('userId');
        navigate('/');
    };

    if (!userId) return null;

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="header-content">
                    <div>
                        <h1>Behavioral Wellness Dashboard</h1>
                        <p>User: {userId}</p>
                    </div>
                    <button onClick={handleLogout} className="logout-button">
                        Logout
                    </button>
                </div>
            </header>

            <Navigation />

            <main className="dashboard-main">
                {riskData && (
                    <RiskIndicator
                        score={riskData.score}
                        level={riskData.level}
                        explanation={riskData.explanation}
                    />
                )}

                {riskData && riskData.level !== 'low' && (
                    <InterventionPanel level={riskData.level} />
                )}

                <div className="metrics-grid">
                    <MetricCard
                        title="Typing Speed"
                        current={behaviorData.avgTypingSpeed}
                        baseline={baseline?.avgTypingSpeed}
                        unit="ms/key"
                        description="Average time between keystrokes"
                    />

                    <MetricCard
                        title="Click Frequency"
                        current={behaviorData.clickCount}
                        baseline={baseline?.clickCount}
                        unit="clicks"
                        description="Number of mouse clicks"
                    />

                    <MetricCard
                        title="Idle Time"
                        current={behaviorData.idlePercentage}
                        baseline={baseline?.idlePercentage}
                        unit="%"
                        description="Percentage of inactive time"
                    />

                    <MetricCard
                        title="Session Duration"
                        current={((new Date() - sessionStart) / 1000 / 60).toFixed(1)}
                        baseline={baseline?.sessionDuration}
                        unit="min"
                        description="Current session length"
                    />
                </div>

                {/* Behavior Analysis Section */}
                {riskData && (
                    <BehaviorAnalysis
                        behaviorData={{
                            ...behaviorData,
                            sessionDuration: (new Date() - sessionStart) / 1000 / 60
                        }}
                        comparison={riskData.comparison}
                        riskData={riskData}
                    />
                )}

                <div className="info-panel">
                    <h3>How It Works</h3>
                    <ul>
                        <li>📊 We track your interaction patterns (typing, clicks, activity)</li>
                        <li>📈 We learn your personal baseline over time</li>
                        <li>🔍 We detect deviations from your normal behavior</li>
                        <li>⚠️ We provide early warnings based on behavioral drift</li>
                        <li>🔒 We never analyze your content or messages</li>
                    </ul>
                </div>
            </main>

            {/* AI Chatbot */}
            <Chatbot
                behaviorData={behaviorData}
                riskLevel={riskData?.level}
            />
        </div>
    );
}

export default Dashboard;
