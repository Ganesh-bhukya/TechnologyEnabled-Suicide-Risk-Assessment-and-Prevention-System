import { NavLink, useNavigate } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        // Clear any stored user data
        localStorage.removeItem('userId');
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <h2>🧠 MindGuard</h2>
            </div>

            <div className="navbar-links">
                <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                    <span className="nav-icon">🏠</span>
                    <span className="nav-text">Dashboard</span>
                </NavLink>

                <NavLink to="/analytics" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                    <span className="nav-icon">📊</span>
                    <span className="nav-text">Analytics</span>
                </NavLink>

                <NavLink to="/activity" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                    <span className="nav-icon">📈</span>
                    <span className="nav-text">Activity</span>
                </NavLink>

                <NavLink to="/safety" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                    <span className="nav-icon">🛡️</span>
                    <span className="nav-text">Safety</span>
                </NavLink>

                <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                    <span className="nav-icon">👤</span>
                    <span className="nav-text">Profile</span>
                </NavLink>
            </div>

            <button className="logout-btn" onClick={handleLogout}>
                <span className="nav-icon">🚪</span>
                <span className="nav-text">Logout</span>
            </button>
        </nav>
    );
}

export default Navbar;
