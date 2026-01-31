# Mental Health Early Warning System

> **Privacy-First, Non-AI Behavioral Drift Detection for Suicide Prevention**

A comprehensive mental health support system that detects behavioral changes through anonymized interaction patterns, activates human support networks, and provides crisis resources—all without AI/ML, ensuring complete transparency and user control.

---

## 🌟 Overview

This system is designed for hackathon demonstration and educational purposes. It monitors **behavioral patterns** (not content) to detect early warning signs of mental health distress, enabling timely human intervention while maintaining strict privacy and ethical standards.

### Key Principles

✅ **Privacy-First**: Only anonymized behavioral metrics (typing speed, activity patterns)  
✅ **No AI/ML**: Transparent, rule-based algorithms with clear thresholds  
✅ **Human-Centered**: Activates trusted contacts, not automated responses  
✅ **Explicit Consent**: User control over all data collection and alerts  
✅ **Explainable**: Every alert shows exactly why it was triggered  

---

## 📋 Table of Contents

1. [Features](#-features)
2. [System Architecture](#-system-architecture)
3. [Technology Stack](#-technology-stack)
4. [Installation](#-installation)
5. [Usage Guide](#-usage-guide)
6. [API Documentation](#-api-documentation)
7. [Privacy & Ethics](#-privacy--ethics)
8. [Development](#-development)
9. [License](#-license)

---

## 🎯 Features

### **Priority 1: Critical Features (Implemented)**

#### 1. **Structured Risk Screening Questionnaire**
- ✅ PHQ-9 inspired mental health assessment
- ✅ Rule-based scoring system (0-30 points)
- ✅ Risk classification: Low, Moderate, High
- ✅ Automatic recommendations based on score
- ✅ Critical flag for self-harm thoughts
- ✅ Backend API for storing screening results
- ✅ Screening history tracking
- **Route**: `/screening`

#### 2. **Crisis Response & Referral Platform**
- ✅ 24/7 National crisis hotlines (988, 911)
- ✅ Crisis Text Line integration
- ✅ Online counseling resources (BetterHelp, Talkspace)
- ✅ Local community resources
- ✅ Emergency button accessible from all pages
- ✅ One-click call/text functionality
- ✅ Safety tips for helping others
- **Route**: `/crisis`

#### 3. **Incident Logging & Follow-Up System**
- ✅ Comprehensive incident tracking
- ✅ Automatic logging of high-risk alerts
- ✅ Trusted contact notification logging
- ✅ Follow-up action tracking
- ✅ Incident resolution workflow
- ✅ Severity classification (Low, Moderate, High, Critical)
- ✅ Timeline-based incident history
- **API Endpoints**: 
  - `POST /api/incidents` - Create incident
  - `GET /api/incidents/:userId` - Get user incidents
  - `PUT /api/incidents/:incidentId` - Update incident

#### 4. **Explicit Consent Management**
- ✅ Consent checkboxes in onboarding
- ✅ Three consent types:
  - Data collection consent
  - Alert notification consent
  - Trusted contact sharing consent
- ✅ Consent storage with timestamps
- ✅ Consent revocation capability
- ✅ Consent enforcement before alerts
- ✅ Audit trail for consent changes
- **API Endpoints**:
  - `POST /api/consent/:userId` - Save consent
  - `GET /api/consent/:userId` - Get consent status
  - `DELETE /api/consent/:userId` - Revoke consent

---

### **Priority 2: Important Features (Implemented)**

#### 5. **SMS/Email Notification System**
- ✅ Mock notification architecture
- ✅ Notification service with Twilio/SendGrid structure
- ✅ Notification preferences (SMS, Email, Push)
- ✅ Notification logging to incidents
- ✅ Ready for production integration
- **API Endpoints**:
  - `PUT /api/users/:userId/notifications` - Update preferences
  - `GET /api/users/:userId/notifications` - Get preferences

#### 6. **Role-Based Access Control (RBAC)**
- ✅ Three user roles: Student, Counselor, Admin
- ✅ Role field in User model
- ✅ Role-based middleware for API protection
- ✅ Permission checking utilities
- ✅ Access control for sensitive data
- **Roles**:
  - **Student**: Basic access, own data only
  - **Counselor**: View student data, manage incidents
  - **Admin**: Full system access, audit logs

#### 7. **Audit Logging System**
- ✅ Comprehensive audit trail
- ✅ Logs all sensitive actions:
  - Consent changes
  - Alert triggers
  - Data access
  - User modifications
  - Admin actions
- ✅ IP address and user agent tracking
- ✅ Audit log viewer (admin only)
- **API Endpoints**:
  - `POST /api/audit` - Create audit log
  - `GET /api/audit/:userId` - Get user logs
  - `GET /api/audit` - Get all logs (admin)

#### 8. **AI Chatbot Replacement**
- ✅ Removed Gemini AI chatbot
- ✅ Created rule-based FAQ system
- ✅ 10 comprehensive FAQ categories
- ✅ Emergency button for crisis access
- ✅ Supportive resources instead of AI
- **Component**: `FAQ.jsx`

---

### **Core Features (Pre-Existing)**

#### 9. **Behavioral Drift Detection**
- ✅ Baseline establishment (first 5-7 sessions)
- ✅ Real-time drift calculation
- ✅ Context-aware detection (exam week, night shift, etc.)
- ✅ Drift score (0-100)
- ✅ Multi-metric analysis:
  - Typing speed deviation
  - Idle time changes
  - Session duration shifts
  - Activity pattern changes
- **API Endpoint**: `POST /api/drift/:userId/detect`

#### 10. **Digital Withdrawal Detection**
- ✅ Sudden inactivity detection
- ✅ Engagement drop monitoring
- ✅ Late-night usage pattern analysis
- ✅ Withdrawal severity scoring
- **API Endpoint**: `POST /api/withdrawal/:userId/detect`

#### 11. **Trusted Contact Alert System**
- ✅ Gentle alert escalation
- ✅ Multi-contact notification
- ✅ Alert cooldown period (24 hours)
- ✅ Risk-based triggering
- ✅ Consent-enforced alerts
- **API Endpoint**: `POST /api/alerts/:userId/evaluate`

#### 12. **Burnout Passport**
- ✅ Focus stability analysis
- ✅ Sleep disruption detection
- ✅ Engagement trend tracking
- ✅ Visual burnout indicators
- **API Endpoint**: `GET /api/burnout/:userId`

#### 13. **User Onboarding**
- ✅ Step-by-step onboarding flow
- ✅ User ID creation
- ✅ Trusted contact setup (Friend, Family, Mentor)
- ✅ Consent collection
- ✅ Progress tracking
- **Route**: `/onboarding`

#### 14. **Dashboard & Analytics**
- ✅ Real-time behavioral metrics
- ✅ Baseline comparison
- ✅ Drift visualization
- ✅ Risk indicator
- ✅ Burnout passport display
- ✅ Emergency access button
- **Route**: `/dashboard`

#### 15. **User Profile Management**
- ✅ View user information
- ✅ Update trusted contacts
- ✅ Notification preferences
- ✅ Consent management
- **Route**: `/profile`

---

## 🏗️ System Architecture

### Frontend (React + Vite)

```
mental-healthcare/
├── src/
│   ├── components/
│   │   ├── Navigation.jsx          # Main navigation
│   │   ├── EmergencyButton.jsx     # Crisis access button
│   │   ├── FAQ.jsx                 # Rule-based FAQ
│   │   ├── MetricCard.jsx          # Metric display
│   │   ├── BehaviorAnalysis.jsx    # Drift analysis
│   │   ├── BurnoutPassport.jsx     # Burnout display
│   │   └── InterventionPanel.jsx   # Alert panel
│   ├── pages/
│   │   ├── Login.jsx               # Entry point
│   │   ├── Onboarding.jsx          # User setup + consent
│   │   ├── Dashboard.jsx           # Main dashboard
│   │   ├── Analytics.jsx           # Detailed analytics
│   │   ├── Activity.jsx            # Activity tracking
│   │   ├── Safety.jsx              # Safety plan
│   │   ├── Profile.jsx             # User profile
│   │   ├── RiskScreening.jsx       # PHQ-9 screening
│   │   └── CrisisResources.jsx     # Crisis support
│   ├── services/
│   │   ├── api.js                  # API client
│   │   └── onboardingService.js    # Onboarding API
│   ├── hooks/
│   │   └── useMetricsSender.js     # Metrics tracking
│   └── utils/
│       └── behaviorTracker.js      # Behavior monitoring
```

### Backend (Node.js + Express)

```
backend/
├── models/
│   ├── User.js                     # User + RBAC
│   ├── BehavioralMetrics.js        # Metrics storage
│   ├── Baseline.js                 # Baseline data
│   ├── Consent.js                  # Consent tracking
│   ├── IncidentLog.js              # Incident records
│   ├── AuditLog.js                 # Audit trail
│   ├── RiskScreening.js            # Screening results
│   └── SafetyRules.js              # Safety rules
├── utils/
│   ├── riskAssessment.js           # Risk scoring
│   ├── baselineCalculator.js       # Baseline calc
│   ├── driftDetection.js           # Drift detection
│   ├── contextAwareDrift.js        # Context detection
│   ├── riskClassification.js       # Risk classification
│   ├── burnoutCalculator.js        # Burnout analysis
│   ├── withdrawalDetection.js      # Withdrawal detection
│   ├── trustedContactAlerts.js     # Alert system
│   ├── consentChecker.js           # Consent middleware
│   ├── auditLogger.js              # Audit logging
│   ├── roleMiddleware.js           # RBAC middleware
│   └── notificationService.js      # Notifications
├── config/
│   └── database.js                 # MongoDB config
└── server.js                       # Main server
```

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18 with Vite
- **Routing**: React Router v6
- **Styling**: Vanilla CSS with modern features
- **State Management**: React Hooks (useState, useEffect)
- **HTTP Client**: Fetch API

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (with in-memory fallback)
- **ODM**: Mongoose
- **Environment**: dotenv
- **CORS**: cors middleware

### Development Tools
- **Package Manager**: npm
- **Version Control**: Git
- **Code Quality**: ESLint (optional)

---

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB (optional - system works with in-memory storage)

### Setup Instructions

#### 1. Clone the Repository
```bash
git clone <repository-url>
cd Hackathon
```

#### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file (optional for MongoDB):
```env
MONGODB_URI=mongodb://localhost:27017/behavioral_metrics
PORT=5000
```

Start the backend:
```bash
node server.js
```

Backend will run on `http://localhost:5000`

#### 3. Frontend Setup
```bash
cd mental-healthcare
npm install
```

Start the frontend:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

---

## 📖 Usage Guide

### For Students

1. **Initial Setup**
   - Visit `http://localhost:5173`
   - Create a user ID
   - Add trusted contacts (friend, family, optional mentor)
   - Provide consent for data collection and alerts

2. **Daily Use**
   - System automatically tracks behavioral patterns
   - View your dashboard for insights
   - Take risk screening when needed
   - Access crisis resources anytime via emergency button

3. **Risk Screening**
   - Navigate to `/screening`
   - Answer 10 PHQ-9 inspired questions
   - Receive risk assessment and recommendations
   - Results are saved for tracking

4. **Crisis Support**
   - Click emergency button (bottom right)
   - Access 24/7 hotlines (988, 911)
   - View online counseling resources
   - Get local support information

### For Counselors

1. **Access**
   - User role must be set to "counselor"
   - Access student incident logs
   - View screening results
   - Monitor high-risk alerts

2. **Incident Management**
   - Review unresolved incidents
   - Add follow-up notes
   - Mark incidents as resolved
   - Track intervention outcomes

### For Administrators

1. **System Management**
   - View all audit logs
   - Monitor system-wide incidents
   - Manage user roles
   - Access analytics

---

## 🔌 API Documentation

### Base URL
```
http://localhost:5000
```

### Authentication
Currently no authentication (demo purposes). In production, implement JWT or session-based auth.

### Endpoints

#### **User & Onboarding**
```http
POST   /api/onboarding              # Create new user
GET    /api/onboarding/:userId      # Get user data
PUT    /api/onboarding/:userId      # Update contacts
```

#### **Consent Management**
```http
POST   /api/consent/:userId         # Save consent
GET    /api/consent/:userId         # Get consent status
DELETE /api/consent/:userId         # Revoke consent
```

#### **Risk Screening**
```http
POST   /api/screening               # Save screening result
GET    /api/screening/:userId       # Get screening history
GET    /api/screening/:userId/latest # Get latest screening
```

#### **Incident Logging**
```http
POST   /api/incidents               # Create incident
GET    /api/incidents/:userId       # Get user incidents
GET    /api/incidents/:userId/unresolved # Get unresolved
PUT    /api/incidents/:incidentId   # Update incident
```

#### **Audit Logs**
```http
POST   /api/audit                   # Create audit log
GET    /api/audit/:userId           # Get user logs
GET    /api/audit                   # Get all logs (admin)
```

#### **Behavioral Metrics**
```http
POST   /metrics                     # Store metrics
GET    /metrics/:userId             # Get user metrics
GET    /metrics/:userId/baseline    # Calculate baseline
```

#### **Baseline Management**
```http
POST   /api/baseline/:userId/calculate # Calculate baseline
GET    /api/baseline/:userId        # Get baseline
GET    /api/baseline/:userId/status # Check status
DELETE /api/baseline/:userId        # Delete baseline
```

#### **Drift & Risk Detection**
```http
POST   /api/drift/:userId/detect    # Detect drift
POST   /api/withdrawal/:userId/detect # Detect withdrawal
POST   /api/alerts/:userId/evaluate # Evaluate alerts
GET    /api/burnout/:userId         # Get burnout passport
```

#### **Notifications**
```http
PUT    /api/users/:userId/notifications # Update preferences
GET    /api/users/:userId/notifications # Get preferences
```

---

## 🔒 Privacy & Ethics

### Privacy Guarantees

✅ **No Content Collection**
- We NEVER store what you type
- We NEVER read your messages
- We NEVER track websites visited

✅ **Only Behavioral Patterns**
- Typing speed (milliseconds between keystrokes)
- Click counts (not locations)
- Session duration
- Activity/idle time ratios

✅ **Anonymized Data**
- User ID is self-chosen (no email/phone required)
- Trusted contacts: names only (no contact info stored)
- No personally identifiable information

✅ **Explicit Consent**
- All data collection requires consent
- Consent can be revoked anytime
- Alerts blocked without consent

### Ethical Principles

1. **Transparency**: All algorithms are rule-based and explainable
2. **User Control**: Users can revoke consent and delete data
3. **Human-Centered**: Alerts activate human support, not AI
4. **Non-Diagnostic**: System provides support, not medical diagnosis
5. **Safety-First**: Crisis resources always accessible

### Data Retention

- **Behavioral Metrics**: Stored for baseline calculation
- **Screening Results**: Stored for tracking progress
- **Incident Logs**: Stored for follow-up and accountability
- **Audit Logs**: Stored for compliance and security
- **Consent Records**: Stored with timestamps for legal compliance

---

## 👨‍💻 Development

### Project Structure
```
Hackathon/
├── backend/                 # Express backend
├── mental-healthcare/       # React frontend
├── OFFLINE_AWARENESS_STRATEGY.md
└── README.md               # This file
```

### Running in Development

**Backend (Terminal 1)**:
```bash
cd backend
npm install
node server.js
```

**Frontend (Terminal 2)**:
```bash
cd mental-healthcare
npm install
npm run dev
```

### Building for Production

**Frontend**:
```bash
cd mental-healthcare
npm run build
```

**Backend**:
- Set up MongoDB Atlas or local MongoDB
- Configure environment variables
- Deploy to cloud platform (Heroku, AWS, etc.)

### Adding New Features

1. **Backend**: Add model → Add API endpoint → Add utility function
2. **Frontend**: Add component → Add page → Add route → Connect to API
3. **Testing**: Test API with curl/Postman → Test UI manually
4. **Documentation**: Update README and API docs

---

## 🚀 Future Enhancements

### Planned Features
- [ ] Incident Log frontend page
- [ ] Counselor dashboard
- [ ] Admin dashboard
- [ ] Profile page consent management UI
- [ ] Real SMS/Email integration (Twilio/SendGrid)
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Accessibility improvements (WCAG 2.1 AA)

### Production Readiness
- [ ] Authentication & authorization
- [ ] Rate limiting
- [ ] Input validation & sanitization
- [ ] Error handling & logging
- [ ] Performance optimization
- [ ] Security audit
- [ ] HIPAA compliance review
- [ ] Load testing

---

## 📄 License

This project is created for educational and hackathon purposes. 

**Important Disclaimers**:
- This is NOT a medical device
- This is NOT a substitute for professional mental health care
- Always seek professional help for mental health concerns
- In crisis, call 988 (Suicide & Crisis Lifeline) or 911

---

## 🙏 Acknowledgments

- **PHQ-9**: Patient Health Questionnaire for depression screening
- **988 Lifeline**: National Suicide Prevention Lifeline
- **Crisis Text Line**: Text-based crisis support
- **NAMI**: National Alliance on Mental Illness

---

## 📞 Support & Resources

### Crisis Hotlines
- **988**: Suicide & Crisis Lifeline (24/7)
- **911**: Emergency Services
- **Crisis Text Line**: Text HOME to 741741

### Mental Health Resources
- **NAMI**: https://www.nami.org
- **Mental Health America**: https://www.mhanational.org
- **BetterHelp**: https://www.betterhelp.com
- **Talkspace**: https://www.talkspace.com

---

## 📊 System Statistics

- **Total Features**: 15+ major features
- **API Endpoints**: 30+ REST endpoints
- **Frontend Pages**: 9 pages
- **Components**: 15+ reusable components
- **Backend Models**: 8 MongoDB models
- **Utility Functions**: 12+ helper modules
- **Lines of Code**: ~10,000+ (estimated)

---

**Built with ❤️ for mental health awareness and suicide prevention**

*Remember: You are not alone. Help is always available.*
