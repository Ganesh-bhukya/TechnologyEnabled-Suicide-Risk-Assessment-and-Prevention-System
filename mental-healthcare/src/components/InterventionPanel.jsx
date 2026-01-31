import './InterventionPanel.css';

function InterventionPanel({ level }) {
    const getInterventionContent = () => {
        switch (level) {
            case 'high':
                return {
                    title: '🆘 We\'re Here to Help',
                    message: 'We\'ve noticed some significant changes in your behavior patterns. You\'re not alone, and support is available.',
                    resources: [
                        {
                            name: 'National Suicide Prevention Lifeline',
                            contact: '988',
                            description: '24/7 free and confidential support'
                        },
                        {
                            name: 'Crisis Text Line',
                            contact: 'Text HOME to 741741',
                            description: 'Free 24/7 crisis support via text'
                        },
                        {
                            name: 'International Association for Suicide Prevention',
                            contact: 'https://www.iasp.info/resources/Crisis_Centres/',
                            description: 'Find help in your country'
                        }
                    ],
                    tips: [
                        'Reach out to someone you trust',
                        'Consider speaking with a mental health professional',
                        'Take care of your basic needs (sleep, food, water)',
                        'Avoid being alone if possible'
                    ]
                };

            case 'medium':
                return {
                    title: '💙 Take a Moment for Yourself',
                    message: 'Your behavior patterns show some changes. It might be helpful to check in with yourself.',
                    resources: [
                        {
                            name: 'Mental Health America',
                            contact: 'https://www.mhanational.org/finding-help',
                            description: 'Resources for mental health support'
                        },
                        {
                            name: 'SAMHSA National Helpline',
                            contact: '1-800-662-4357',
                            description: 'Free, confidential, 24/7 treatment referral'
                        }
                    ],
                    tips: [
                        'Take a short break and do something you enjoy',
                        'Connect with a friend or family member',
                        'Practice deep breathing or meditation',
                        'Get some fresh air or light exercise',
                        'Ensure you\'re getting enough sleep'
                    ]
                };

            default:
                return null;
        }
    };

    const content = getInterventionContent();

    if (!content) return null;

    return (
        <div className={`intervention-panel ${level}`}>
            <div className="intervention-header">
                <h2>{content.title}</h2>
                <p>{content.message}</p>
            </div>

            <div className="intervention-content">
                <div className="resources-section">
                    <h3>📞 Immediate Support</h3>
                    <div className="resources-list">
                        {content.resources.map((resource, index) => (
                            <div key={index} className="resource-item">
                                <div className="resource-name">{resource.name}</div>
                                <div className="resource-contact">{resource.contact}</div>
                                <div className="resource-description">{resource.description}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="tips-section">
                    <h3>💡 Self-Care Suggestions</h3>
                    <ul className="tips-list">
                        {content.tips.map((tip, index) => (
                            <li key={index}>{tip}</li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="intervention-footer">
                <p>Remember: This system detects behavioral patterns, not emotions or thoughts. Professional help is always the best resource for mental health concerns.</p>
            </div>
        </div>
    );
}

export default InterventionPanel;
