import { useState, useRef, useEffect } from 'react';
import './Chatbot.css';

/**
 * AI Chatbot Component using Google Gemini API
 * 
 * Provides supportive mental health conversations.
 * Uses context-aware responses based on user's behavioral patterns.
 */
function Chatbot({ behaviorData, riskLevel }) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
    const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

    // Scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Initial greeting when chatbot opens
    useEffect(() => {
        if (isOpen && messages.length === 0) {
            const greeting = {
                role: 'assistant',
                content: "Hi there! 👋 I'm here to listen and support you. How are you feeling today?",
                timestamp: new Date()
            };
            setMessages([greeting]);
        }
    }, [isOpen]);

    /**
     * Generate system context based on behavioral data
     */
    const getSystemContext = () => {
        let context = `You are a supportive digital well-being assistant.

Rules you MUST follow:
- Do NOT diagnose mental health conditions.
- Do NOT predict suicide or self-harm.
- Do NOT label the user as depressed or at risk.
- Do NOT calculate metrics or percentages.

Your role:
- Interpret already-calculated behavioral changes.
- Explain them in calm, simple language.
- Suggest gentle, non-alarming actions.
- Focus on well-being and routine balance.

Guidelines:
1. Explain behavioral changes in simple, supportive language.
2. Avoid medical or mental health labels.
3. Suggest 2–3 gentle actions the user can take now.
4. Use calm, reassuring tone.
5. Do NOT mention suicide or diagnosis.
6. Keep responses concise (2-3 sentences).
7. Focus on listening and validation.
8. Encourage healthy habits and self-care.

`;

        // Add behavioral context if available
        if (behaviorData && riskLevel) {
            const sessionDuration = behaviorData.sessionDuration || 0;
            const typingSpeed = behaviorData.avgTypingSpeed || 150;
            const clickCount = behaviorData.clickCount || 50;
            const idlePercentage = behaviorData.idlePercentage || 30;

            context += `Here are the user's behavioral metrics compared with their personal baseline:

Typing Speed:
- Current: ${Math.round(typingSpeed)} ms/key
- Baseline: 150 ms/key
- Change: ${typingSpeed > 150 ? '+' : ''}${Math.round(((typingSpeed - 150) / 150) * 100)}%

Click Frequency:
- Current: ${clickCount} clicks
- Baseline: 50 clicks
- Change: ${clickCount < 50 ? '' : '+'}${Math.round(((clickCount - 50) / 50) * 100)}%

Idle Time:
- Current: ${Math.round(idlePercentage)}%
- Baseline: 30%
- Change: ${idlePercentage > 30 ? '+' : ''}${Math.round(((idlePercentage - 30) / 30) * 100)}%

Session Duration:
- Current: ${sessionDuration.toFixed(1)} minutes
- Baseline: 15 minutes
- Change: ${sessionDuration < 15 ? '' : '+'}${Math.round(((sessionDuration - 15) / 15) * 100)}%

You will receive questions from the user. Respond with empathy and support, interpreting these metrics when relevant.
`;
        }

        return context;
    };

    /**
     * Send message to Gemini API
     */
    const sendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = {
            role: 'user',
            content: input.trim(),
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            // Prepare conversation history
            const conversationHistory = messages.map(msg => ({
                role: msg.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: msg.content }]
            }));

            // Add system context as first message
            const systemMessage = {
                role: 'user',
                parts: [{ text: getSystemContext() }]
            };

            const modelResponse = {
                role: 'model',
                parts: [{ text: 'I understand. I\'m here to support you with empathy and care.' }]
            };

            // Add current user message
            const currentMessage = {
                role: 'user',
                parts: [{ text: input.trim() }]
            };

            const response = await fetch(`${API_URL}?key=${API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [
                        systemMessage,
                        modelResponse,
                        ...conversationHistory,
                        currentMessage
                    ],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 200,
                        topP: 0.8,
                        topK: 40
                    }
                })
            });

            if (!response.ok) {
                throw new Error('Failed to get response from AI');
            }

            const data = await response.json();
            const aiResponse = data.candidates[0].content.parts[0].text;

            const assistantMessage = {
                role: 'assistant',
                content: aiResponse,
                timestamp: new Date()
            };

            setMessages(prev => [...prev, assistantMessage]);

        } catch (error) {
            console.error('Chatbot error:', error);
            const errorMessage = {
                role: 'assistant',
                content: "I'm having trouble connecting right now. But I'm here for you. Would you like to try again?",
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    /**
     * Handle Enter key press
     */
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    /**
     * Quick response buttons
     */
    const quickResponses = [
        "I'm feeling stressed",
        "I need someone to talk to",
        "I'm feeling anxious",
        "I need coping strategies"
    ];

    const handleQuickResponse = (response) => {
        setInput(response);
    };

    return (
        <>
            {/* Chatbot Toggle Button */}
            <button
                className={`chatbot-toggle ${isOpen ? 'open' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle chatbot"
            >
                {isOpen ? '✕' : '💬'}
            </button>

            {/* Chatbot Window */}
            {isOpen && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        <div className="chatbot-title">
                            <span className="chatbot-icon">🤖</span>
                            <div>
                                <h3>Support Chat</h3>
                                <p className="chatbot-status">Always here to listen</p>
                            </div>
                        </div>
                        <button
                            className="chatbot-close"
                            onClick={() => setIsOpen(false)}
                            aria-label="Close chatbot"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="chatbot-messages">
                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={`message ${message.role}`}
                            >
                                <div className="message-content">
                                    {message.content}
                                </div>
                                <div className="message-time">
                                    {message.timestamp.toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="message assistant">
                                <div className="message-content typing-indicator">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Responses */}
                    {messages.length === 1 && (
                        <div className="quick-responses">
                            {quickResponses.map((response, index) => (
                                <button
                                    key={index}
                                    className="quick-response-btn"
                                    onClick={() => handleQuickResponse(response)}
                                >
                                    {response}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="chatbot-input">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Type your message..."
                            rows="1"
                            disabled={isLoading}
                        />
                        <button
                            onClick={sendMessage}
                            disabled={!input.trim() || isLoading}
                            className="send-btn"
                            aria-label="Send message"
                        >
                            ➤
                        </button>
                    </div>

                    <div className="chatbot-disclaimer">
                        <small>This is a supportive chatbot, not a replacement for professional help.</small>
                    </div>
                </div>
            )}
        </>
    );
}

export default Chatbot;
