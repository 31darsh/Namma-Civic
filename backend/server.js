require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const admin = require('firebase-admin');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Initialize Firebase Admin (if service account exists)
let db = null;
try {
  if (fs.existsSync(process.env.FIREBASE_SERVICE_ACCOUNT)) {
    const serviceAccount = require(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    db = admin.firestore();
    console.log("Firebase Admin initialized successfully.");
  } else {
    console.warn("⚠️ Firebase serviceAccountKey.json not found. Firestore logging disabled.");
  }
} catch(e) {
  console.error("Firebase init error:", e.message);
}

// 2. Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.VITE_GEMINI_API_KEY);

const generateCivicResponse = async (userMessage) => {
  if (!process.env.VITE_GEMINI_API_KEY) return "AI is currently offline. Please configure Gemini API Key.";
  
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const prompt = `You are CivicBot, the official AI assistant for Karnataka citizens. 
    A citizen just messaged you on WhatsApp. 
    Message: "${userMessage}"
    Keep response under 50 words, use bold for scheme names, and provide a clear next step.`;
    
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch(e) {
    console.error("Gemini Error:", e.message);
    return "I'm having trouble processing that right now. Please try again.";
  }
};

// 3. WhatsApp API Webhook Setup

// Endpoint to VERIFY webhook with Meta
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
      console.log('WEBHOOK_VERIFIED');
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  }
});

// Endpoint to RECEIVE WhatsApp messages
app.post('/webhook', async (req, res) => {
  // Return 200 OK immediately so Meta doesn't retry
  res.sendStatus(200);

  try {
    const body = req.body;
    if (body.object === 'whatsapp_business_account') {
      const entry = body.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;
      const message = value?.messages?.[0];
      
      if (message?.type === 'text') {
        const fromNumber = message.from; // Sender's phone number
        const msgText = message.text.body; // What they texted
        const msgId = message.id;
        const timestamp = message.timestamp;

        console.log(`Received msg from ${fromNumber}: ${msgText}`);

        // 1. Ask Gemini for an answer
        const aiResponse = await generateCivicResponse(msgText);

        // 2. Reply back to citizen via WhatsApp API
        await sendWhatsAppMessage(fromNumber, aiResponse);

        // 3. Save to Firebase Firestore so the Admin Dashboard sees it!
        if (db) {
          await saveChatToFirestore(fromNumber, msgText, aiResponse);
        }
      }
    }
  } catch (err) {
    console.error("Error processing webhook:", err.message);
  }
});

// Helper to send message via Meta API
async function sendWhatsAppMessage(toPhone, textStr) {
  if (!process.env.WHATSAPP_TOKEN || !process.env.PHONE_NUMBER_ID) {
    console.warn("⚠️ WhatsApp token/ID missing. Mocking send:");
    console.log(`-> To ${toPhone}: ${textStr}`);
    return;
  }

  const url = `https://graph.facebook.com/v19.0/${process.env.PHONE_NUMBER_ID}/messages`;
  try {
    await axios.post(url, {
      messaging_product: 'whatsapp',
      to: toPhone,
      text: { body: textStr }
    }, {
      headers: { 'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}` }
    });
  } catch(e) {
    console.error("WhatsApp Send API Error:", e.response?.data || e.message);
  }
}

// Helper to save to Firestore
async function saveChatToFirestore(phone, userText, botText) {
  const docRef = db.collection('whatsapp_chats').doc(phone);
  
  // We append to an array of messages
  const newMessages = [
    { text: userText, sender: 'user', time: new Date().toLocaleTimeString() },
    { text: botText, sender: 'bot', time: new Date().toLocaleTimeString() }
  ];

  try {
    const doc = await docRef.get();
    if (doc.exists) {
      const data = doc.data();
      const updatedMessages = [...(data.messages || []), ...newMessages];
      await docRef.update({ messages: updatedMessages, lastUpdated: new Date() });
    } else {
      await docRef.set({ 
        phone: phone, 
        messages: newMessages,
        category: 'whatsapp',
        lastUpdated: new Date()
      });
    }
    console.log(`Chat saved to Firebase for ${phone}`);
  } catch (e) {
    console.error("Firestore Save Error:", e.message);
  }
}

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`🚀 Namma Civic Webhook Backend running on port ${port}`);
  console.log(`Webhook URL (for Meta): https://<your-ngrok-url>/webhook`);
  console.log(`Verify Token: ${process.env.VERIFY_TOKEN}`);
});
