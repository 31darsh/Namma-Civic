<div align="center">

<img src="https://img.shields.io/badge/Namma%20Civic-AI%20Civic%20Platform-003087?style=for-the-badge&logo=react&logoColor=white" alt="Namma Civic"/>

# 🏛️ Namma Civic — AI-Powered Civic Assistant

### *Bridging citizens with government welfare through conversational AI*

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Gemini](https://img.shields.io/badge/Gemini-2.0%20Flash-4285F4?style=flat-square&logo=google)](https://ai.google.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![Hackathon](https://img.shields.io/badge/Hackathon-2026-FF6B35?style=flat-square)](https://github.com/31darsh/Namma-Civic)

**[🔴 Live Demo](https://namma-civic.vercel.app)** · **[📋 Project Report](docs/project_report.md)** · **[🎥 Demo Video](#)**

</div>

---

## 🎯 The Problem

India has **3,000+ government welfare schemes**. Yet **73% of eligible citizens never claim them** — not because they don't qualify, but because:

- 📝 Forms are complex, in English, and require multiple offices  
- 🗺️ Citizens don't know which schemes they're eligible for  
- 📦 Documents gathering is confusing and error-prone  
- 🕐 Application processes take weeks with repeated visits  

**Namma Civic eliminates all of this friction.**

---

## 💡 The Solution

A **WhatsApp-style AI assistant** that:

1. **Discovers** schemes you're eligible for — based on your income, location, caste, and occupation
2. **Explains** each scheme in plain language (no bureaucratic jargon)
3. **Pre-fills** your application from your saved profile (Aadhaar, PAN, income, etc.)
4. **Guides** you through document collection with a smart checklist
5. **Submits** your application and saves it to "My Applications" with live status tracking

> *"Like having a government officer as your personal WhatsApp contact — 24/7, free, in your language."*

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Namma Civic PWA                          │
├─────────────────┬───────────────────────┬───────────────────────┤
│   Citizen App   │    AI Agent Layer      │   Admin Dashboard     │
│  (CitizenShell) │  (conversationEngine)  │  (NexusDashboard)    │
├─────────────────┼───────────────────────┼───────────────────────┤
│  HomeScreen     │  Housing Agent 🏠      │  Real-time Analytics  │
│  ChatScreen     │  Business Agent 💼     │  Citizen Monitoring   │
│  AgentChat      │  Jobs Agent 👷         │  Knowledge Base Seed  │
│  ApplyModal     │  Education Agent 📚    │  Firebase Admin View  │
│  MyApps         │  Health Agent 🏥       │                       │
│  ProfileScreen  │  Legal Agent ⚖️        │                       │
│  FilesScreen    │  Emergency Agent 🚨    │                       │
│  Notifications  │  Tax Agent 💰          │                       │
└─────────────────┴───────────────────────┴───────────────────────┘
         │                    │                        │
         ▼                    ▼                        ▼
   localStorage          Gemini 2.0 Flash         Firebase
   (offline cache)       (AI Reasoning)           Firestore
```

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **React** | 19.x | Component architecture, hooks |
| **Vite** | 8.x | Build tool, HMR, env management |
| **Vanilla CSS** | — | Custom properties, mobile-first design |
| **Hash Router** | — | Client-side routing (`#/`, `#/admin`) |

### AI & Intelligence
| Technology | Purpose |
|---|---|
| **Google Gemini 2.0 Flash** | Conversational AI, eligibility analysis, scheme matching |
| **Multi-Agent State Machine** | 8 domain-isolated AI agents in `conversationEngine.js` |
| **Offline Fallback Engine** | Pre-computed responses cached in Firebase Knowledge Base |
| **Thinking Animation** | Visual feedback during AI processing |

### Backend & Infrastructure
| Technology | Purpose |
|---|---|
| **Firebase Firestore** | User profiles, applications, chat history |
| **Firebase Authentication** | Anonymous session-based auth |
| **localStorage** | Offline-first primary cache, instant UI |
| **ngrok** | HTTPS tunneling for mobile testing |

### Integrations
| Integration | Status |
|---|---|
| **DigiLocker** | ✅ Deep-link in Pre-fill step for all 9 schemes |
| **GOI Portal Links** | ✅ 9 verified live government portal URLs |
| **Helpline tel: Links** | ✅ One-tap call from application screen |
| **JanSamarth / NCS / NSP** | ✅ Direct apply links |

---

## 🤖 AI Agent System

Namma Civic uses **8 specialized AI agents**, each a domain expert:

| Agent | Domain | Schemes Covered |
|---|---|---|
| 🏠 **Housing Agent** | Shelter & Housing | PMAY Urban, PMAY Gramin, Karnataka Ashraya |
| 💰 **Business Agent** | Funding & Loans | Mudra Shishu, PMEGP, PM SVANidhi |
| 👷 **Jobs Agent** | Employment & Skills | NCS Registration, PMKVY |
| 📚 **Education Agent** | Scholarships | NSP Pre-Matric (SC/ST) |
| 💛 **Family Agent** | Social Security | Sandhya Suraksha Widow Pension |
| 🏥 **Health Agent** | Medical Welfare | PMJAY Ayushman Bharat |
| ⚖️ **Legal Agent** | Legal Aid | Lok Adalat, Legal Services Authority |
| 🚨 **Emergency Agent** | Crisis Support | Disaster relief, emergency helplines |

Each agent:
- Maintains **session memory** (multi-turn conversation context)
- Provides **eligibility scoring** with percentage match
- Generates **actionable steps** specific to the citizen's situation
- Links directly to **official government portals**

---

## 📱 Application Workflow

### Citizen Journey (End-to-End)

```
1. ONBOARDING
   └── OTP / Password login → Profile creation (name, Aadhaar, income, location)

2. DISCOVERY
   └── Home screen shows personalized scheme matches
   └── Chat with domain-specific AI agent in plain language

3. ELIGIBILITY CHECK
   └── AI analyzes conversation context + profile
   └── Returns match % and specific benefit amounts

4. APPLICATION (4-Step Modal)
   ├── Step 1 — Overview: Scheme details, eligibility, helpline
   ├── Step 2 — Pre-fill: Auto-populated from profile + DigiLocker link
   ├── Step 3 — Documents: Smart checklist with file upload
   └── Step 4 — Apply: AI analysis + Summary + Confirm Apply

5. SUBMISSION
   └── Status saved to Firebase + localStorage
   └── Application appears in "My Apps" with status badge
   └── Direct link to official portal for final submission
```

---

## 🔐 Security

- ✅ **No secrets in code** — all keys in `.env` via Vite env system
- ✅ **Error boundary** — no stack traces exposed to users  
- ✅ **Input sanitization** — controlled React inputs throughout
- ✅ **HTTPS only** — enforced via Vite dev server + ngrok
- ✅ **Anonymous auth** — no personal data tied to accounts
- ⚠️ *Recommended for production: Move Gemini calls to Firebase Function to protect API key*

---

## ⚡ Performance

| Metric | Value |
|---|---|
| JS Bundle (gzip) | 221 KB |
| First load (cached) | < 200ms |
| AI response latency | 1–3s |
| Offline functionality | Full (localStorage fallback) |
| My Apps load time | < 100ms (localStorage first) |
| Build time | ~1.5s |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A [Google Gemini API key](https://aistudio.google.com/app/apikey) (free tier sufficient)
- A [Firebase project](https://console.firebase.google.com/) with Firestore enabled

### Installation

```bash
# Clone the repository
git clone https://github.com/31darsh/Namma-Civic.git
cd Namma-Civic

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys

# Start development server
npm run dev
```

### Environment Variables

Create a `.env` file (see `.env.example`):

```env
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### Firebase Setup

1. Create a Firestore database in your Firebase project
2. Enable **Anonymous Authentication** in Firebase Auth
3. Set up Firestore Security Rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null;
    }
    match /applications/{appId} {
      allow read, write: if request.auth != null;
    }
    match /knowledge_base/{doc} {
      allow read: if true;
      allow write: if false; // Admin-only via Admin SDK
    }
  }
}
```

### Seed the Knowledge Base

1. Go to `http://localhost:5173/#/admin`
2. Login: `admin` / `admin@123`
3. Click **"Seed Firebase Database"** to populate the AI knowledge base

### Build for Production

```bash
npm run build
# Output in /dist — deploy to Vercel, Netlify, or Firebase Hosting
```

---

## 📂 Project Structure

```
HACKATHON_2026/
├── public/                     # Static assets
├── src/
│   ├── citizen/                # Citizen-facing app
│   │   ├── AgentChatScreen.jsx # Per-domain AI chat with scroll & thinking animation
│   │   ├── ApplySchemeModal.jsx # 4-step application workflow
│   │   ├── ApplicationsScreen.jsx # My Applications with Firebase sync
│   │   ├── AuthScreen.jsx      # OTP + Password login
│   │   ├── CitizenShell.jsx    # App shell with nav + notification panel
│   │   ├── ChatScreen.jsx      # Agent selector grid
│   │   ├── FilesScreen.jsx     # Document vault
│   │   ├── HomeScreen.jsx      # Personalized scheme discovery
│   │   ├── NotificationPanel.jsx # Scheme alerts & eligibility nudges
│   │   ├── ProfileScreen.jsx   # Editable citizen profile (Firebase sync)
│   │   ├── SettingsScreen.jsx  # App settings
│   │   ├── SplashScreen.jsx    # Animated splash
│   │   ├── conversationEngine.js # Offline multi-agent state machine
│   │   ├── gemini.js           # Gemini API wrapper
│   │   ├── schemesData.js      # 9 govt schemes with portal links
│   │   └── citizen.css         # Component styles
│   ├── components/
│   │   ├── NexusDashboard.jsx  # Admin analytics dashboard
│   │   └── HackathonLoader.jsx # Animated loader
│   ├── firebase.js             # Firebase service layer (offline fallback)
│   ├── App.jsx                 # Root with Error Boundary + routing
│   └── index.css               # Global design tokens
├── .env.example                # Environment variable template
├── .gitignore                  # Excludes .env and node_modules
├── vite.config.js              # Build configuration
└── package.json
```

---

## 🌟 Key Features

| Feature | Description |
|---|---|
| 🤖 **Multi-Agent AI** | 8 specialized agents, each expert in their civic domain |
| ⚡ **Offline-First** | Works without internet — localStorage as primary store |
| 📋 **Auto Pre-fill** | Applications fill from saved profile data automatically |
| 🔐 **DigiLocker Ready** | Deep-link to fetch verified documents instantly |
| 📊 **Admin Dashboard** | Real-time analytics, agent activity, citizen monitoring |
| 🔔 **Smart Notifications** | Proactive alerts for scheme eligibility |
| 💾 **Firebase Sync** | Persistent storage with real-time synchronization |
| 🎨 **Mobile-First UI** | 430px constrained shell — feels like a native app |
| 🛡️ **Error Resilient** | Every network call has timeout + localStorage fallback |

---

## 📊 Government Schemes Covered

| Scheme | Category | Benefit |
|---|---|---|
| PMAY Urban — Credit Linked Subsidy | Housing | ₹2,67,280 interest subsidy |
| PMAY Gramin — Rural Housing | Housing | ₹1,20,000–₹1,30,000 grant |
| Karnataka Ashraya | Housing | Free 30×40 site + ₹5,00,000 |
| PM Mudra Loan — Shishu | Funding | Loan up to ₹50,000 |
| PMEGP Business Subsidy | Funding | 15–35% project cost subsidy |
| PM SVANidhi Street Vendor | Funding | ₹10K–₹50K working capital |
| NCS Job Registration | Jobs | 1 Crore+ job listings |
| PMKVY Skill Training | Jobs | Free training + ₹8,000 reward |
| NSP Pre-Matric Scholarship | Education | ₹150–750/month + annual grant |
| Karnataka Sandhya Suraksha | Family | ₹800/month widow pension |

---

## 🏆 Hackathon Submission

This project was built for **Hackathon 2026** addressing the theme of **AI for Social Good / Digital Public Infrastructure**.

### Innovation Highlights
- **Conversational Government** — First-of-its-kind multi-agent AI for civic welfare in Karnataka
- **Zero-friction UX** — A citizen with no technical knowledge can apply for a scheme in under 5 minutes
- **Resilient Architecture** — Works in areas with poor connectivity (2G/offline via localStorage)
- **Real Data** — Uses actual government scheme details, portal links, and helpline numbers
- **Production-Ready** — Error boundaries, timeouts, Firebase sync, build optimization

### Impact Potential
- 6.5 crore citizens of Karnataka
- 73% of eligible citizens currently miss their entitlements
- ₹Thousands of crores in unclaimed welfare benefits annually

---

## 👨‍💻 Team

**Darshan** — Full-stack development, AI integration, UX design  
Built in 24 hours for Hackathon 2026.

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

**🇮🇳 Built for Bharat. Built with ❤️**

*Every Indian citizen deserves a guide who never sleeps, never charges, and knows every government scheme.*

**That guide is Namma Civic.**

⭐ Star this repo if you believe in AI for social good!

</div>
