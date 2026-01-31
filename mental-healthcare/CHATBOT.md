# AI Chatbot Feature - Complete Guide

## ✅ What's Been Added

An **AI-powered chatbot** using Google Gemini API that provides supportive mental health conversations!

---

## 🤖 Features

### **Digital Well-Being Assistant**
- ✅ Supportive, empathetic conversations
- ✅ Context-aware (knows your behavioral metrics)
- ✅ Strict safety rules (no diagnosis, no predictions)
- ✅ Calm, reassuring tone
- ✅ Gentle action suggestions

### **Safety-First Approach**

**Rules the AI MUST follow:**
- ❌ Do NOT diagnose mental health conditions
- ❌ Do NOT predict suicide or self-harm
- ❌ Do NOT label users as depressed or at risk
- ❌ Do NOT calculate metrics (already provided)

**What it DOES:**
- ✅ Interprets behavioral changes
- ✅ Explains in simple language
- ✅ Suggests gentle actions
- ✅ Focuses on well-being

---

## 🎨 User Interface

### **Floating Chat Button**
- Fixed bottom-right corner
- Purple gradient design
- 💬 icon when closed
- ✕ icon when open

### **Chat Window**
- Modern, clean design
- 380px × 550px
- Slide-up animation
- Message bubbles (user = purple, AI = white)
- Typing indicator
- Quick response buttons

### **Quick Responses**
When you first open the chat:
- "I'm feeling stressed"
- "I need someone to talk to"
- "I'm feeling anxious"
- "I need coping strategies"

---

## 💬 How It Works

### 1. **Context-Aware Responses**

The chatbot receives your behavioral metrics:

```
Typing Speed:
- Current: 1666 ms/key
- Baseline: 150 ms/key
- Change: +1011%

Click Frequency:
- Current: 24 clicks
- Baseline: 50 clicks
- Change: -52%

Idle Time:
- Current: 94%
- Baseline: 30%
- Change: +213%
```

### 2. **Interprets Changes**

Instead of saying:
> ❌ "You're showing signs of depression"

It says:
> ✅ "I notice you're typing much slower than usual and spending more time idle. This might mean you're feeling tired or taking time to think things through."

### 3. **Suggests Actions**

> "Here are a few gentle things you might try:
> 1. Take a short break and stretch
> 2. Get some fresh air or change your environment
> 3. Reach out to someone you trust"

---

## 🔧 Technical Details

### **API Integration**
- **Service:** Google Gemini 2.0 Flash
- **Endpoint:** `generativelanguage.googleapis.com`
- **API Key:** Stored in `.env` file
- **Model Config:**
  - Temperature: 0.7 (balanced creativity)
  - Max tokens: 200 (concise responses)
  - Top P: 0.8, Top K: 40

### **System Prompt**

The chatbot uses a carefully crafted system prompt that:
1. Defines its role as a well-being assistant
2. Lists strict safety rules
3. Provides current behavioral metrics
4. Guides response style

### **Conversation Flow**
```
User opens chat
  ↓
Greeting message appears
  ↓
Quick response buttons shown
  ↓
User types/clicks message
  ↓
System context + metrics sent to API
  ↓
AI generates supportive response
  ↓
Response displayed in chat
```

---

## 🧪 Testing

### **Open the Chatbot**
1. Go to `http://localhost:5173`
2. Login with any userId
3. Look for 💬 button in bottom-right
4. Click to open chat

### **Try These Messages**

**Test 1: General Support**
```
User: "I'm feeling stressed"
AI: "I hear you. Stress is tough. Based on your activity, 
     I notice you're typing slower and spending more time 
     idle. Would a short break help?"
```

**Test 2: Ask About Metrics**
```
User: "What do my metrics mean?"
AI: "Your typing is much slower than usual, and you're 
     spending a lot more time idle. This might mean you're 
     feeling tired or distracted. Try changing your 
     environment or taking a quick walk."
```

**Test 3: Coping Strategies**
```
User: "I need coping strategies"
AI: "Here are some gentle things to try:
     1. Take 5 deep breaths
     2. Step outside for fresh air
     3. Listen to calming music"
```

---

## 🎯 Example Conversation

```
🤖: Hi there! 👋 I'm here to listen and support you. 
    How are you feeling today?

👤: I'm feeling really tired and unfocused

🤖: I understand. Looking at your activity, I notice 
    you're typing much slower than usual and spending 
    more time idle. Your body might be telling you it 
    needs rest. Have you been able to take breaks today?

👤: Not really, I've been working non-stop

🤖: That makes sense why you're feeling tired. Here are 
    some gentle suggestions: 1) Take a 10-minute break 
    to stretch, 2) Step away from the screen and get 
    some water, 3) Consider wrapping up soon to recharge. 
    Your well-being matters!
```

---

## 🔒 Privacy & Safety

### **What's Sent to API:**
- ✅ System prompt (safety rules)
- ✅ Behavioral metrics (numbers only)
- ✅ User's chat messages
- ✅ Conversation history

### **What's NOT Sent:**
- ❌ Personal identifying information
- ❌ Content you type elsewhere
- ❌ Browsing history
- ❌ Any other app data

### **Safety Measures:**
- API key stored securely in `.env`
- Strict system prompt prevents harmful responses
- Disclaimer shown in chat window
- No medical advice given

---

## 📋 Configuration

### **API Key Setup**

Already configured in `.env`:
```
VITE_GEMINI_API_KEY=AIzaSyATXwYJYYvgqEIEiJwGFuQGZNGagp1fNfs
```

### **Customize Responses**

Edit `Chatbot.jsx` to adjust:
- System prompt rules
- Response length (maxOutputTokens)
- Temperature (creativity level)
- Quick response buttons

---

## 🐛 Troubleshooting

### **Chatbot not appearing**
- Check `.env` file exists
- Verify API key is correct
- Restart dev server (`npm run dev`)

### **"Failed to get response"**
- Check internet connection
- Verify API key is valid
- Check browser console for errors

### **Responses seem off**
- Review system prompt in `getSystemContext()`
- Adjust temperature (lower = more focused)
- Check behavioral metrics are being passed

---

## 📊 Summary

**AI Chatbot: COMPLETE!** ✅

- ✅ Google Gemini API integration
- ✅ Context-aware responses
- ✅ Strict safety rules
- ✅ Beautiful UI with animations
- ✅ Quick response buttons
- ✅ Typing indicators
- ✅ Message history
- ✅ Mobile responsive
- ✅ Privacy-first approach

**Your hackathon project now has an AI chatbot that provides supportive, safe mental health conversations!** 🚀

---

## 🎯 For Demo

**Show judges:**
1. Click the 💬 button
2. Try a quick response
3. Show how it interprets metrics
4. Highlight safety features
5. Demonstrate supportive tone

**Talking points:**
- "AI-powered but safety-first"
- "Interprets behavior, doesn't diagnose"
- "Context-aware based on metrics"
- "Gentle, supportive guidance"
