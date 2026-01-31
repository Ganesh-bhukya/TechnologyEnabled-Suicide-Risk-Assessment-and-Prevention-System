import { NavLink } from 'react-router-dom';
import './Navigation.css';

function Navigation() {
    return (
        <nav className="main-navigation">
            <div className="nav-container">
                <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                    <span className="nav-icon">📊</span>
                    <span className="nav-text">Dashboard</span>
                </NavLink>

                <NavLink to="/screening" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                    <span className="nav-icon">📋</span>
                    <span className="nav-text">Screening</span>
                </NavLink>

                <NavLink to="/analytics" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                    <span className="nav-icon">📈</span>
                    <span className="nav-text">Analytics</span>
                </NavLink>

                <NavLink to="/activity" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                    <span className="nav-icon">🎯</span>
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
        </nav>
    );
}

export default Navigation;
