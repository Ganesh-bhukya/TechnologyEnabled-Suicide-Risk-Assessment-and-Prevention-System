import { getRiskLevelColor } from '../utils/riskAssessment';
import './RiskIndicator.css';

function RiskIndicator({ score, level, explanation }) {
    const color = getRiskLevelColor(level);
    const percentage = score;

    return (
        <div className="risk-indicator-container">
            <div className="risk-header">
                <h2>Risk Assessment</h2>
                <div className="risk-badge" style={{ backgroundColor: color }}>
                    {level.toUpperCase()}
                </div>
            </div>

            <div className="risk-score-display">
                <div className="score-circle" style={{ borderColor: color }}>
                    <span className="score-number" style={{ color }}>{score}</span>
                    <span className="score-label">/ 100</span>
                </div>

                <div className="risk-bar-container">
                    <div
                        className="risk-bar-fill"
                        style={{
                            width: `${percentage}%`,
                            backgroundColor: color
                        }}
                    />
                </div>
            </div>

            <div className="risk-explanation">
                <h3>Analysis</h3>
                <p>{explanation}</p>
            </div>

            <div className="risk-disclaimer">
                <p>⚠️ This is a behavioral pattern analysis, not a medical diagnosis. If you're experiencing distress, please reach out to a mental health professional.</p>
            </div>
        </div>
    );
}

export default RiskIndicator;
