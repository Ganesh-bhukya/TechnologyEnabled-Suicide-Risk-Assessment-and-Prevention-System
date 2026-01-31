import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { checkUserExists } from '../services/onboardingService';
import './Login.css';

function Login() {
    const [userId, setUserId] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!userId.trim()) {
            setError('Please enter a user ID');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Check if user exists
            const { exists } = await checkUserExists(userId);

            // Store userId in localStorage
            localStorage.setItem('userId', userId);
            localStorage.setItem('loginTime', new Date().toISOString());

            if (exists) {
                // Existing user - go to dashboard
                navigate('/dashboard');
            } else {
                // New user - go to onboarding
                navigate('/onboarding');
            }
        } catch (err) {
            console.error('Error checking user:', err);
            setError('Unable to connect to server. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <h1>Behavioral Wellness Monitor</h1>
                    <p>Non-AI Risk Assessment System</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label htmlFor="userId">User ID</label>
                        <input
                            type="text"
                            id="userId"
                            value={userId}
                            onChange={(e) => {
                                setUserId(e.target.value);
                                setError('');
                            }}
                            placeholder="Enter your user ID"
                            required
                            autoFocus
                            disabled={loading}
                        />
                    </div>

                    {error && (
                        <div className="error-message">
                            <span className="error-icon">⚠️</span>
                            {error}
                        </div>
                    )}

                    <button type="submit" className="login-button" disabled={loading}>
                        {loading ? 'Checking...' : 'Enter Dashboard'}
                    </button>
                </form>

                <div className="login-footer">
                    <p>🔒 Privacy-first • No content analysis • Behavioral patterns only</p>
                </div>
            </div>
        </div>
    );
}

export default Login;
