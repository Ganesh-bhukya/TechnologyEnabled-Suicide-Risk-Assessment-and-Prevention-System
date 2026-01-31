import { useState } from 'react';
import './FAQ.css';

/**
 * FAQ Component
 * 
 * Rule-based FAQ system to replace AI chatbot
 * Provides helpful information about mental health and the system
 */

function FAQ() {
    const [openIndex, setOpenIndex] = useState(null);

    const faqs = [
        {
            category: 'About This System',
            question: 'What is this mental health early warning system?',
            answer: 'This is a privacy-first system that monitors behavioral patterns (like typing speed and activity levels) to detect changes that might indicate you need support. It does NOT analyze what you type or read your messages - only timing patterns.'
        },
        {
            category: 'Privacy',
            question: 'What data do you collect about me?',
            answer: 'We only collect anonymized behavioral metrics like typing speed, click counts, and session duration. We NEVER collect the content of what you type, your messages, or any personally identifiable information beyond your chosen user ID.'
        },
        {
            category: 'How It Works',
            question: 'How does the system detect if I need support?',
            answer: 'The system learns your normal behavioral baseline over your first 5-7 sessions. Then it uses rule-based algorithms (NO AI) to detect significant changes from your baseline. If it detects sustained changes, it may suggest you check in with your trusted contacts.'
        },
        {
            category: 'Trusted Contacts',
            question: 'Who are trusted contacts and how are they used?',
            answer: 'Trusted contacts are people you designate (friend, family, mentor) who can be notified if the system detects concerning behavioral changes. They will only be contacted if you consent AND the system detects medium-to-high risk patterns combined with sudden inactivity.'
        },
        {
            category: 'Crisis Support',
            question: 'What should I do if I\'m in crisis?',
            answer: 'If you\'re experiencing a mental health crisis, please call 988 (Suicide & Crisis Lifeline) or 911 for immediate help. You can also access our Crisis Resources page for additional support options including text lines and online counseling.'
        },
        {
            category: 'Mental Health',
            question: 'What are signs I might need professional help?',
            answer: 'Consider seeking help if you experience: persistent sadness or hopelessness, loss of interest in activities, significant changes in sleep or appetite, difficulty concentrating, withdrawal from social connections, or thoughts of self-harm. Remember, seeking help is a sign of strength.'
        },
        {
            category: 'System Features',
            question: 'What is the risk screening questionnaire?',
            answer: 'The risk screening is a PHQ-9 inspired questionnaire that helps assess your current mental health. It\'s completely voluntary, confidential, and uses rule-based scoring (NO AI). The results provide recommendations but are NOT a medical diagnosis.'
        },
        {
            category: 'Consent',
            question: 'Can I revoke my consent?',
            answer: 'Yes! You can revoke your consent at any time from your Profile page. Revoking consent will stop data collection and prevent the system from sending alerts to your trusted contacts.'
        },
        {
            category: 'Support',
            question: 'Where can I find more mental health resources?',
            answer: 'Visit our Crisis Resources page for comprehensive lists of hotlines, online counseling services, and local support options. We provide 24/7 crisis lines, text support, and links to professional therapy services.'
        },
        {
            category: 'Technical',
            question: 'Is this system AI-powered?',
            answer: 'No. This system uses transparent, rule-based algorithms. All risk assessments are based on clear thresholds and statistical deviations from your baseline. There is NO machine learning or AI making predictions about you.'
        }
    ];

    const toggleFAQ = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <div className="faq-container">
            <div className="faq-header">
                <h2>💡 Frequently Asked Questions</h2>
                <p>Find answers to common questions about the system</p>
            </div>

            <div className="faq-list">
                {faqs.map((faq, index) => (
                    <div
                        key={index}
                        className={`faq-item ${openIndex === index ? 'open' : ''}`}
                    >
                        <button
                            className="faq-question"
                            onClick={() => toggleFAQ(index)}
                        >
                            <span className="faq-category">{faq.category}</span>
                            <span className="faq-question-text">{faq.question}</span>
                            <span className="faq-icon">{openIndex === index ? '−' : '+'}</span>
                        </button>
                        <div className="faq-answer">
                            <p>{faq.answer}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="faq-footer">
                <p>
                    <strong>Still have questions?</strong> This system is designed to support you, not replace professional help.
                    If you need immediate assistance, please visit our <a href="/crisis">Crisis Resources</a> page.
                </p>
            </div>
        </div>
    );
}

export default FAQ;
