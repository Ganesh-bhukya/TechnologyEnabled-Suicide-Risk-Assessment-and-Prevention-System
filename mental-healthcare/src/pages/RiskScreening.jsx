import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import './RiskScreening.css';

/**
 * Risk Screening Questionnaire
 * 
 * PHQ-9 inspired, rule-based assessment (NO AI/ML)
 * Assesses mood, sleep, social patterns, and hopelessness
 * Provides risk classification based on transparent scoring
 */

function RiskScreening() {
    const navigate = useNavigate();
    const [userId, setUserId] = useState('');
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    // Rule-based questionnaire (PHQ-9 inspired)
    const questions = [
        {
            id: 'mood',
            category: 'Mood Changes',
            question: 'Over the past 2 weeks, how often have you felt down, depressed, or hopeless?',
            options: [
                { value: 0, label: 'Not at all' },
                { value: 1, label: 'Several days' },
                { value: 2, label: 'More than half the days' },
                { value: 3, label: 'Nearly every day' }
            ]
        },
        {
            id: 'interest',
            category: 'Engagement',
            question: 'How often have you had little interest or pleasure in doing things?',
            options: [
                { value: 0, label: 'Not at all' },
                { value: 1, label: 'Several days' },
                { value: 2, label: 'More than half the days' },
                { value: 3, label: 'Nearly every day' }
            ]
        },
        {
            id: 'sleep',
            category: 'Sleep Patterns',
            question: 'How often have you had trouble falling asleep, staying asleep, or sleeping too much?',
            options: [
                { value: 0, label: 'Not at all' },
                { value: 1, label: 'Several days' },
                { value: 2, label: 'More than half the days' },
                { value: 3, label: 'Nearly every day' }
            ]
        },
        {
            id: 'energy',
            category: 'Energy Levels',
            question: 'How often have you felt tired or had little energy?',
            options: [
                { value: 0, label: 'Not at all' },
                { value: 1, label: 'Several days' },
                { value: 2, label: 'More than half the days' },
                { value: 3, label: 'Nearly every day' }
            ]
        },
        {
            id: 'appetite',
            category: 'Appetite',
            question: 'How often have you had poor appetite or been overeating?',
            options: [
                { value: 0, label: 'Not at all' },
                { value: 1, label: 'Several days' },
                { value: 2, label: 'More than half the days' },
                { value: 3, label: 'Nearly every day' }
            ]
        },
        {
            id: 'selfWorth',
            category: 'Self-Worth',
            question: 'How often have you felt bad about yourself or that you are a failure?',
            options: [
                { value: 0, label: 'Not at all' },
                { value: 1, label: 'Several days' },
                { value: 2, label: 'More than half the days' },
                { value: 3, label: 'Nearly every day' }
            ]
        },
        {
            id: 'concentration',
            category: 'Concentration',
            question: 'How often have you had trouble concentrating on things?',
            options: [
                { value: 0, label: 'Not at all' },
                { value: 1, label: 'Several days' },
                { value: 2, label: 'More than half the days' },
                { value: 3, label: 'Nearly every day' }
            ]
        },
        {
            id: 'social',
            category: 'Social Withdrawal',
            question: 'How often have you avoided social interactions or felt isolated?',
            options: [
                { value: 0, label: 'Not at all' },
                { value: 1, label: 'Several days' },
                { value: 2, label: 'More than half the days' },
                { value: 3, label: 'Nearly every day' }
            ]
        },
        {
            id: 'hopelessness',
            category: 'Hopelessness',
            question: 'How often have you felt that things will never get better?',
            options: [
                { value: 0, label: 'Not at all' },
                { value: 1, label: 'Several days' },
                { value: 2, label: 'More than half the days' },
                { value: 3, label: 'Nearly every day' }
            ]
        },
        {
            id: 'selfHarm',
            category: 'Safety Check',
            question: 'Have you had thoughts of harming yourself or that you would be better off dead?',
            options: [
                { value: 0, label: 'No, not at all' },
                { value: 3, label: 'Yes, I have had such thoughts' }
            ],
            critical: true
        }
    ];

    useState(() => {
        const storedUserId = localStorage.getItem('userId');
        if (storedUserId) {
            setUserId(storedUserId);
        }
    }, []);

    const handleAnswer = (questionId, value) => {
        setAnswers(prev => ({ ...prev, [questionId]: value }));
    };

    const handleNext = () => {
        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(prev => prev + 1);
        } else {
            calculateRisk();
        }
    };

    const handleBack = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(prev => prev - 1);
        }
    };

    const calculateRisk = async () => {
        setLoading(true);

        // Rule-based scoring (NO AI/ML)
        const totalScore = Object.values(answers).reduce((sum, val) => sum + val, 0);
        const maxScore = questions.length * 3;
        const percentageScore = (totalScore / maxScore) * 100;

        // Critical flag if self-harm thoughts present
        const hasSelfHarmThoughts = answers.selfHarm === 3;

        // Rule-based risk classification
        let riskLevel, riskDescription, recommendations;

        if (hasSelfHarmThoughts || totalScore >= 20) {
            riskLevel = 'high';
            riskDescription = 'Your responses indicate you may be experiencing significant distress. Immediate support is recommended.';
            recommendations = [
                'Contact a crisis helpline immediately (988 Suicide & Crisis Lifeline)',
                'Reach out to your trusted contacts',
                'Speak with a mental health professional as soon as possible',
                'Visit the emergency room if you feel unsafe'
            ];
        } else if (totalScore >= 10) {
            riskLevel = 'moderate';
            riskDescription = 'Your responses suggest you may be experiencing some challenges. Support and guidance are recommended.';
            recommendations = [
                'Consider talking to a counselor or therapist',
                'Connect with your trusted contacts',
                'Practice self-care and stress management',
                'Monitor your well-being regularly'
            ];
        } else {
            riskLevel = 'low';
            riskDescription = 'Your responses suggest you are managing well. Continue maintaining healthy habits.';
            recommendations = [
                'Keep up your current self-care practices',
                'Stay connected with friends and family',
                'Maintain healthy sleep and eating habits',
                'Reach out if things change'
            ];
        }

        const screeningResult = {
            userId,
            totalScore,
            maxScore,
            percentageScore: Math.round(percentageScore),
            riskLevel,
            riskDescription,
            recommendations,
            hasSelfHarmThoughts,
            answers,
            timestamp: new Date().toISOString(),
            disclaimer: 'This is NOT a medical diagnosis. This screening is for informational purposes only. Please consult a healthcare professional for proper assessment.'
        };

        // Save to backend
        try {
            const response = await fetch('http://localhost:5000/api/screening', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(screeningResult)
            });

            if (response.ok) {
                console.log('Screening result saved');
            }
        } catch (error) {
            console.error('Error saving screening:', error);
        }

        setResult(screeningResult);
        setLoading(false);
    };

    const handleRestart = () => {
        setCurrentQuestion(0);
        setAnswers({});
        setResult(null);
    };

    const handleGoToDashboard = () => {
        navigate('/dashboard');
    };

    const currentQ = questions[currentQuestion];
    const isAnswered = answers[currentQ?.id] !== undefined;
    const progress = ((currentQuestion + 1) / questions.length) * 100;

    if (result) {
        return (
            <div className="screening-page">
                <Navigation />
                <div className="screening-container">
                    <div className="result-card">
                        <div className={`result-header risk-${result.riskLevel}`}>
                            <div className="result-icon">
                                {result.riskLevel === 'high' && '🚨'}
                                {result.riskLevel === 'moderate' && '⚠️'}
                                {result.riskLevel === 'low' && '✅'}
                            </div>
                            <h2>Screening Complete</h2>
                            <div className="risk-badge">{result.riskLevel.toUpperCase()} RISK</div>
                        </div>

                        <div className="result-body">
                            <div className="score-display">
                                <div className="score-circle">
                                    <span className="score-value">{result.totalScore}</span>
                                    <span className="score-max">/ {result.maxScore}</span>
                                </div>
                                <p className="score-label">Total Score</p>
                            </div>

                            <p className="risk-description">{result.riskDescription}</p>

                            {result.hasSelfHarmThoughts && (
                                <div className="critical-alert">
                                    <h3>⚠️ Immediate Support Available</h3>
                                    <p>If you're having thoughts of self-harm, please reach out for help immediately:</p>
                                    <div className="crisis-numbers">
                                        <a href="tel:988" className="crisis-link">📞 988 - Suicide & Crisis Lifeline</a>
                                        <a href="tel:911" className="crisis-link">🚨 911 - Emergency Services</a>
                                    </div>
                                </div>
                            )}

                            <div className="recommendations-section">
                                <h3>Recommended Next Steps</h3>
                                <ul className="recommendations-list">
                                    {result.recommendations.map((rec, index) => (
                                        <li key={index}>{rec}</li>
                                    ))}
                                </ul>
                            </div>

                            <div className="disclaimer-box">
                                <p><strong>Important:</strong> {result.disclaimer}</p>
                            </div>

                            <div className="result-actions">
                                <button onClick={handleGoToDashboard} className="btn-primary">
                                    Go to Dashboard
                                </button>
                                <button onClick={handleRestart} className="btn-secondary">
                                    Take Again
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="screening-page">
            <Navigation />
            <div className="screening-container">
                <div className="screening-card">
                    <div className="screening-header">
                        <h1>Mental Health Screening</h1>
                        <p>This brief questionnaire helps assess your current well-being</p>
                    </div>

                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="progress-text">Question {currentQuestion + 1} of {questions.length}</p>

                    <div className="question-card">
                        <div className="question-category">{currentQ.category}</div>
                        <h2 className="question-text">{currentQ.question}</h2>

                        <div className="options-container">
                            {currentQ.options.map((option) => (
                                <button
                                    key={option.value}
                                    className={`option-button ${answers[currentQ.id] === option.value ? 'selected' : ''}`}
                                    onClick={() => handleAnswer(currentQ.id, option.value)}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="navigation-buttons">
                        {currentQuestion > 0 && (
                            <button onClick={handleBack} className="btn-secondary">
                                ← Back
                            </button>
                        )}
                        <button
                            onClick={handleNext}
                            className="btn-primary"
                            disabled={!isAnswered || loading}
                        >
                            {loading ? 'Calculating...' : currentQuestion === questions.length - 1 ? 'See Results' : 'Next →'}
                        </button>
                    </div>

                    <div className="screening-footer">
                        <p>✅ Confidential • ✅ Rule-based (No AI) • ✅ Not a diagnosis</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RiskScreening;
