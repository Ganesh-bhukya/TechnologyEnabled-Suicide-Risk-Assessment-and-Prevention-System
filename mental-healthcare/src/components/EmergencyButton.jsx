import { useNavigate } from 'react-router-dom';
import './EmergencyButton.css';

/**
 * Emergency Button Component
 * 
 * Floating button accessible from all pages
 * Provides quick access to crisis resources
 */

function EmergencyButton() {
    const navigate = useNavigate();

    const handleEmergencyClick = () => {
        navigate('/crisis');
    };

    return (
        <button
            className="emergency-button"
            onClick={handleEmergencyClick}
            aria-label="Emergency Crisis Resources"
            title="Need help now? Click for crisis resources"
        >
            <span className="emergency-icon">🆘</span>
            <span className="emergency-text">Crisis Help</span>
        </button>
    );
}

export default EmergencyButton;
