import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import './CrisisResources.css';

/**
 * Crisis Resources & Referral Platform
 * 
 * Provides immediate access to:
 * - National/local crisis helplines
 * - Emergency services
 * - Online counseling resources
 * - Chat-based crisis support
 */

function CrisisResources() {
    const navigate = useNavigate();
    const [userId, setUserId] = useState('');

    useEffect(() => {
        const storedUserId = localStorage.getItem('userId');
        if (storedUserId) {
            setUserId(storedUserId);
        }
    }, []);

    const crisisHotlines = [
        {
            name: '988 Suicide & Crisis Lifeline',
            number: '988',
            description: '24/7, free and confidential support for people in distress',
            available: '24/7',
            icon: '📞',
            type: 'call'
        },
        {
            name: 'Crisis Text Line',
            number: '741741',
            description: 'Text HOME to 741741 for free, 24/7 crisis counseling',
            available: '24/7',
            icon: '💬',
            type: 'text'
        },
        {
            name: 'Emergency Services',
            number: '911',
            description: 'For immediate life-threatening emergencies',
            available: '24/7',
            icon: '🚨',
            type: 'emergency'
        },
        {
            name: 'SAMHSA National Helpline',
            number: '1-800-662-4357',
            description: 'Treatment referral and information service',
            available: '24/7',
            icon: '🏥',
            type: 'call'
        }
    ];

    const onlineResources = [
        {
            name: 'BetterHelp',
            url: 'https://www.betterhelp.com',
            description: 'Online therapy and counseling services',
            icon: '💻'
        },
        {
            name: 'Talkspace',
            url: 'https://www.talkspace.com',
            description: 'Text, audio, and video therapy',
            icon: '📱'
        },
        {
            name: 'NAMI (National Alliance on Mental Illness)',
            url: 'https://www.nami.org',
            description: 'Mental health education and support',
            icon: '🤝'
        },
        {
            name: 'Mental Health America',
            url: 'https://www.mhanational.org',
            description: 'Screening tools and resources',
            icon: '🧠'
        }
    ];

    const localResources = [
        {
            name: 'Campus Counseling Center',
            description: 'Free counseling services for students',
            contact: 'Visit Student Health Services',
            icon: '🎓'
        },
        {
            name: 'Community Mental Health Center',
            description: 'Local mental health services and support groups',
            contact: 'Check your local directory',
            icon: '🏘️'
        },
        {
            name: 'Employee Assistance Program (EAP)',
            description: 'Workplace mental health support',
            contact: 'Contact your HR department',
            icon: '💼'
        }
    ];

    const handleCall = (number) => {
        window.location.href = `tel:${number}`;
    };

    const handleText = (number) => {
        window.location.href = `sms:${number}`;
    };

    const handleVisitWebsite = (url) => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    return (
        <div className="crisis-page">
            <Navigation />

            <div className="crisis-container">
                <header className="crisis-header">
                    <div className="crisis-icon-large">🆘</div>
                    <h1>Crisis Resources & Support</h1>
                    <p className="crisis-subtitle">
                        You are not alone. Help is available 24/7.
                    </p>
                </header>

                {/* Immediate Crisis Alert */}
                <div className="immediate-crisis-alert">
                    <h2>⚠️ In Immediate Danger?</h2>
                    <p>If you or someone you know is in immediate danger, please call:</p>
                    <div className="emergency-buttons">
                        <button onClick={() => handleCall('988')} className="emergency-btn crisis">
                            <span className="btn-icon">📞</span>
                            <div className="btn-content">
                                <span className="btn-label">988</span>
                                <span className="btn-desc">Suicide & Crisis Lifeline</span>
                            </div>
                        </button>
                        <button onClick={() => handleCall('911')} className="emergency-btn danger">
                            <span className="btn-icon">🚨</span>
                            <div className="btn-content">
                                <span className="btn-label">911</span>
                                <span className="btn-desc">Emergency Services</span>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Crisis Hotlines */}
                <section className="resources-section">
                    <h2>📞 Crisis Hotlines</h2>
                    <p className="section-description">
                        Free, confidential support available 24/7
                    </p>
                    <div className="resources-grid">
                        {crisisHotlines.map((hotline, index) => (
                            <div key={index} className={`resource-card hotline-${hotline.type}`}>
                                <div className="resource-icon">{hotline.icon}</div>
                                <h3>{hotline.name}</h3>
                                <p className="resource-description">{hotline.description}</p>
                                <div className="resource-details">
                                    <span className="resource-number">{hotline.number}</span>
                                    <span className="resource-availability">{hotline.available}</span>
                                </div>
                                <div className="resource-actions">
                                    {hotline.type === 'call' || hotline.type === 'emergency' ? (
                                        <button
                                            onClick={() => handleCall(hotline.number)}
                                            className="resource-btn call"
                                        >
                                            📞 Call Now
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleText(hotline.number)}
                                            className="resource-btn text"
                                        >
                                            💬 Text Now
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Online Resources */}
                <section className="resources-section">
                    <h2>💻 Online Counseling & Resources</h2>
                    <p className="section-description">
                        Professional therapy and mental health support online
                    </p>
                    <div className="resources-grid">
                        {onlineResources.map((resource, index) => (
                            <div key={index} className="resource-card online">
                                <div className="resource-icon">{resource.icon}</div>
                                <h3>{resource.name}</h3>
                                <p className="resource-description">{resource.description}</p>
                                <button
                                    onClick={() => handleVisitWebsite(resource.url)}
                                    className="resource-btn visit"
                                >
                                    🌐 Visit Website
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Local Resources */}
                <section className="resources-section">
                    <h2>🏘️ Local & Community Resources</h2>
                    <p className="section-description">
                        Support services in your community
                    </p>
                    <div className="resources-grid">
                        {localResources.map((resource, index) => (
                            <div key={index} className="resource-card local">
                                <div className="resource-icon">{resource.icon}</div>
                                <h3>{resource.name}</h3>
                                <p className="resource-description">{resource.description}</p>
                                <p className="resource-contact">{resource.contact}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Safety Tips */}
                <section className="safety-tips">
                    <h2>🛡️ If You're Worried About Someone</h2>
                    <div className="tips-grid">
                        <div className="tip-card">
                            <div className="tip-icon">👂</div>
                            <h3>Listen</h3>
                            <p>Give them your full attention without judgment</p>
                        </div>
                        <div className="tip-card">
                            <div className="tip-icon">💬</div>
                            <h3>Ask Directly</h3>
                            <p>It's okay to ask if they're thinking about suicide</p>
                        </div>
                        <div className="tip-card">
                            <div className="tip-icon">🤝</div>
                            <h3>Stay Connected</h3>
                            <p>Don't leave them alone if they're in crisis</p>
                        </div>
                        <div className="tip-card">
                            <div className="tip-icon">📞</div>
                            <h3>Get Help</h3>
                            <p>Call a crisis line or seek professional support</p>
                        </div>
                    </div>
                </section>

                {/* Disclaimer */}
                <div className="crisis-disclaimer">
                    <p>
                        <strong>Important:</strong> This page provides resources for crisis support.
                        If you are experiencing a medical emergency, please call 911 immediately.
                        These resources are not a substitute for professional medical care.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default CrisisResources;
