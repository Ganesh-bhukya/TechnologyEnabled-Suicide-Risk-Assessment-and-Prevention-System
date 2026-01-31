import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import Activity from './pages/Activity';
import Safety from './pages/Safety';
import Profile from './pages/Profile';
import RiskScreening from './pages/RiskScreening';
import CrisisResources from './pages/CrisisResources';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/activity" element={<Activity />} />
        <Route path="/safety" element={<Safety />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/screening" element={<RiskScreening />} />
        <Route path="/crisis" element={<CrisisResources />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
