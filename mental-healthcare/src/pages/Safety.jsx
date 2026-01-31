import { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import './Safety.css';

function Safety() {
    const [userId, setUserId] = useState('');
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const storedUserId = localStorage.getItem('userId');
        if (storedUserId) {
            setUserId(storedUserId);
            fetchUserData(storedUserId);
        }
    }, []);

    const fetchUserData = async (id) => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5000/api/onboarding/${id}`);
            const data = await response.json();
            if (data.success) {
                setUser(data.user);
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="safety-page">
            <Navigation />

            <div className="safety-container">
                <header className="page-header">
                    <h1>🛡️ Safety & Support</h1>
                    <p>Your trusted contacts and safety network</p>
                </header>

                {loading ? (
                    <div className="loading">Loading safety information...</div>
                ) : !user ? (
                    <div className="empty-state">
                        <p>No user data found. Please complete onboarding first.</p>
                    </div>
                ) : (
                    <>
                        <div className="safety-section">
                            <h2>Trusted Contacts</h2>
                            <p className="section-description">
                                These people will be gently notified if we detect concerning patterns in your behavior.
                            </p>

                            <div className="contacts-grid">
                                {user.trustedContacts?.friend && (
                                    <div className="contact-card">
                                        <div className="contact-icon">👥</div>
                                        <h3>Friend</h3>
                                        <p className="contact-name">{user.trustedContacts.friend.name}</p>
                                        <span className="contact-badge">Primary Contact</span>
                                    </div>
                                )}

                                {user.trustedContacts?.family && (
                                    <div className="contact-card">
                                        <div className="contact-icon">👨‍👩‍👧‍👦</div>
                                        <h3>Family</h3>
                                        <p className="contact-name">{user.trustedContacts.family.name}</p>
                                        <span className="contact-badge">Secondary Contact</span>
                                    </div>
                                )}

                                {user.trustedContacts?.mentor && (
                                    <div className="contact-card">
                                        <div className="contact-icon">🎓</div>
                                        <h3>Mentor</h3>
                                        <p className="contact-name">{user.trustedContacts.mentor.name}</p>
                                        <span className="contact-badge">Optional Contact</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="safety-section">
                            <h2>How It Works</h2>
                            <div className="info-grid">
                                <div className="info-card">
                                    <div className="info-icon">🔍</div>
                                    <h3>We Monitor Patterns</h3>
                                    <p>We track your activity patterns (not content) to detect behavioral changes.</p>
                                </div>

                                <div className="info-card">
                                    <div className="info-icon">⚠️</div>
                                    <h3>Detect Changes</h3>
                                    <p>If we notice concerning patterns like sudden inactivity or drift, we take note.</p>
                                </div>

                                <div className="info-card">
                                    <div className="info-icon">🤝</div>
                                    <h3>Gentle Alerts</h3>
                                    <p>Your trusted contacts receive a gentle message suggesting they check in with you.</p>
                                </div>

                                <div className="info-card">
                                    <div className="info-icon">🔒</div>
                                    <h3>Privacy Protected</h3>
                                    <p>No personal data or activity details are ever shared with your contacts.</p>
                                </div>
                            </div>
                        </div>

                        <div className="safety-section">
                            <h2>Alert Triggers</h2>
                            <div className="triggers-list">
                                <div className="trigger-item">
                                    <span className="trigger-icon">📉</span>
                                    <div className="trigger-info">
                                        <h4>Medium or High Risk Detected</h4>
                                        <p>When behavioral drift indicates moderate to high risk levels</p>
                                    </div>
                                </div>

                                <div className="trigger-item">
                                    <span className="trigger-icon">🚫</span>
                                    <div className="trigger-info">
                                        <h4>Sudden Complete Inactivity</h4>
                                        <p>When you suddenly stop using the platform after regular activity</p>
                                    </div>
                                </div>

                                <div className="trigger-item">
                                    <span className="trigger-icon">⏰</span>
                                    <div className="trigger-info">
                                        <h4>24-Hour Cooldown</h4>
                                        <p>Alerts are limited to once per 24 hours to prevent spam</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="safety-section privacy-notice">
                            <h2>🔐 Privacy Guarantee</h2>
                            <p>
                                <strong>What we NEVER share:</strong> Your messages, activity details, personal information,
                                or specific behaviors. Your contacts only receive a gentle suggestion to check in.
                            </p>
                            <p>
                                <strong>What contacts receive:</strong> "Your friend may be going through a tough time.
                                Please check in when you have a moment."
                            </p>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default Safety;
