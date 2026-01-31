import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUser } from '../services/onboardingService';
import './Onboarding.css';

function Onboarding() {
    // Fixed: Step 4 is mentor (optional), Step 5 is consent (required)
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        userId: localStorage.getItem('userId') || '',
        friend: '',
        family: '',
        mentor: '',
        dataCollection: false,
        alertNotifications: false,
        trustedContactSharing: false
    });

    const totalSteps = 5;

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setError('');
    };

    const validateStep = () => {
        switch (currentStep) {
            case 1:
                if (!formData.userId.trim()) {
                    setError('Please enter a user ID');
                    return false;
                }
                if (formData.userId.length < 3) {
                    setError('User ID must be at least 3 characters');
                    return false;
                }
                if (!/^[a-zA-Z0-9_-]+$/.test(formData.userId)) {
                    setError('User ID can only contain letters, numbers, underscores, and hyphens');
                    return false;
                }
                break;
            case 2:
                if (!formData.friend.trim()) {
                    setError('Please enter your friend\'s name');
                    return false;
                }
                break;
            case 3:
                if (!formData.family.trim()) {
                    setError('Please enter your family member\'s name');
                    return false;
                }
                break;
            case 4:
                // Mentor is optional, no validation needed
                break;
            case 5:
                // Consent step - all must be checked
                if (!formData.dataCollection || !formData.alertNotifications || !formData.trustedContactSharing) {
                    setError('Please provide consent for all items to continue');
                    return false;
                }
                break;
            default:
                break;
        }
        return true;
    };

    const handleNext = () => {
        if (!validateStep()) return;

        if (currentStep < totalSteps) {
            setCurrentStep(prev => prev + 1);
        } else {
            handleSubmit();
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(prev => prev - 1);
            setError('');
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            const userData = {
                userId: formData.userId,
                trustedContacts: {
                    friend: { name: formData.friend },
                    family: { name: formData.family },
                    mentor: formData.mentor ? { name: formData.mentor } : null
                }
            };

            await createUser(userData);

            // Save consent
            try {
                await fetch(`http://localhost:5000/api/consent/${formData.userId}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        dataCollection: formData.dataCollection,
                        alertNotifications: formData.alertNotifications,
                        trustedContactSharing: formData.trustedContactSharing
                    })
                });
                console.log('Consent saved successfully');
            } catch (consentError) {
                console.error('Error saving consent:', consentError);
                // Continue anyway - consent can be added later
            }

            // Store userId in localStorage
            localStorage.setItem('userId', formData.userId);

            // Navigate to dashboard
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Failed to complete onboarding. Please try again.');
            setLoading(false);
        }
    };

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return (
                    <div className="step-content">
                        <div className="step-icon">👤</div>
                        <h2>Choose Your User ID</h2>
                        <p className="step-description">
                            This will be your unique identifier. Choose something you'll remember.
                        </p>
                        <input
                            type="text"
                            className="onboarding-input"
                            placeholder="Enter your user ID"
                            value={formData.userId}
                            onChange={(e) => handleInputChange('userId', e.target.value)}
                            autoFocus
                            disabled={loading}
                        />
                        <p className="input-hint">
                            Use letters, numbers, underscores, or hyphens (minimum 3 characters)
                        </p>
                    </div>
                );

            case 2:
                return (
                    <div className="step-content">
                        <div className="step-icon">🤝</div>
                        <h2>Add a Trusted Friend</h2>
                        <p className="step-description">
                            Someone you trust who we can notify if we detect concerning changes in your behavior.
                        </p>
                        <input
                            type="text"
                            className="onboarding-input"
                            placeholder="Friend's name"
                            value={formData.friend}
                            onChange={(e) => handleInputChange('friend', e.target.value)}
                            autoFocus
                            disabled={loading}
                        />
                        <p className="input-hint">
                            This information is kept private and used only for preventive support
                        </p>
                    </div>
                );

            case 3:
                return (
                    <div className="step-content">
                        <div className="step-icon">👨‍👩‍👧‍👦</div>
                        <h2>Add a Family Member</h2>
                        <p className="step-description">
                            A family member who cares about your well-being.
                        </p>
                        <input
                            type="text"
                            className="onboarding-input"
                            placeholder="Family member's name"
                            value={formData.family}
                            onChange={(e) => handleInputChange('family', e.target.value)}
                            autoFocus
                            disabled={loading}
                        />
                        <p className="input-hint">
                            Only their name is stored - no contact details required
                        </p>
                    </div>
                );

            case 4:
                return (
                    <div className="step-content">
                        <div className="step-icon">🎓</div>
                        <h2>Add a Mentor or Counselor (Optional)</h2>
                        <p className="step-description">
                            A mentor, counselor, or therapist you trust. This step is optional.
                        </p>
                        <input
                            type="text"
                            className="onboarding-input"
                            placeholder="Mentor's name (optional)"
                            value={formData.mentor}
                            onChange={(e) => handleInputChange('mentor', e.target.value)}
                            autoFocus
                            disabled={loading}
                        />
                        <p className="input-hint">
                            You can skip this step or add it later
                        </p>
                    </div>
                );

            case 5:
                return (
                    <div className="step-content">
                        <div className="step-icon">📋</div>
                        <h2>Privacy & Consent</h2>
                        <p className="step-description">
                            Please review and accept the following to continue:
                        </p>
                        <div className="consent-container">
                            <label className="consent-item">
                                <input
                                    type="checkbox"
                                    checked={formData.dataCollection}
                                    onChange={(e) => handleInputChange('dataCollection', e.target.checked)}
                                    disabled={loading}
                                />
                                <span>I consent to anonymous behavioral data collection for early warning detection</span>
                            </label>
                            <label className="consent-item">
                                <input
                                    type="checkbox"
                                    checked={formData.alertNotifications}
                                    onChange={(e) => handleInputChange('alertNotifications', e.target.checked)}
                                    disabled={loading}
                                />
                                <span>I consent to receive alerts if concerning behavioral changes are detected</span>
                            </label>
                            <label className="consent-item">
                                <input
                                    type="checkbox"
                                    checked={formData.trustedContactSharing}
                                    onChange={(e) => handleInputChange('trustedContactSharing', e.target.checked)}
                                    disabled={loading}
                                />
                                <span>I consent to my trusted contacts being notified in case of high-risk situations</span>
                            </label>
                        </div>
                        <p className="input-hint">
                            All consents are required to use this service
                        </p>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="onboarding-container">
            <div className="onboarding-card">
                {/* Progress Bar */}
                <div className="progress-container">
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
                        />
                    </div>
                    <p className="progress-text">Step {currentStep} of {totalSteps}</p>
                </div>

                {/* Step Content */}
                {renderStepContent()}

                {/* Error Message */}
                {error && (
                    <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {error}
                    </div>
                )}

                {/* Navigation Buttons */}
                <div className="button-container">
                    {currentStep > 1 && (
                        <button
                            className="btn-secondary"
                            onClick={handleBack}
                            disabled={loading}
                        >
                            ← Back
                        </button>
                    )}

                    <button
                        className="btn-primary"
                        onClick={handleNext}
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="loading-spinner">⏳</span>
                        ) : currentStep === totalSteps ? (
                            'Complete Setup'
                        ) : (
                            'Next →'
                        )}
                    </button>
                </div>

                {/* Skip Option for Mentor Step */}
                {currentStep === 4 && !loading && (
                    <button
                        className="btn-skip"
                        onClick={() => {
                            handleInputChange('mentor', '');
                            setCurrentStep(5);
                        }}
                    >
                        Skip this step
                    </button>
                )}
            </div>

            {/* Background Decoration */}
            <div className="onboarding-background">
                <div className="bg-circle circle-1"></div>
                <div className="bg-circle circle-2"></div>
                <div className="bg-circle circle-3"></div>
            </div>
        </div>
    );
}

export default Onboarding;

