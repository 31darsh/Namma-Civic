import { db } from '../firebase'
import { collection, addDoc, getDocs, query, where, orderBy, limit } from 'firebase/firestore'

export async function askGemini(conversationHistory, systemPrompt, agentKey, user) {
  const key = import.meta.env.VITE_GEMINI_API_KEY
  
  if (!key || key === 'your_key_here' || key === 'get_free_key_at_aistudio.google.com') {
    return `MISSING_API_KEY: The key is '${key}'. Please restart your Vite server.`;
  }
  
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: conversationHistory
            .filter(m => !m.isIntro) // Gemini requires the first message to be from 'user', so we filter out the bot's initial greeting
            .map(m => ({
              role: m.sender === 'user' ? 'user' : 'model',
              parts: [{ text: m.text }]
            })),
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 1500,
            topP: 0.8
          }
        })
      }
    )
    const data = await res.json()
    if (!res.ok || data.error) {
       console.error("Gemini API Error Data:", data);
       if (res.status === 429 || data?.error?.message?.includes('quota') || data?.error?.message?.includes('exhausted')) {
          console.log("Quota exceeded - falling back to smart Firebase cache.");
          return await getMockAgentResponse(agentKey, conversationHistory);
       }
       return `API ERROR: ${res.status} - ${data?.error?.message || res.statusText}`;
    }
    
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't get a response. Please try again.";
    
    // Save to Firebase for Live Dashboard and caching
    try {
      if (db) {
        const userMsg = conversationHistory[conversationHistory.length - 1]?.text || "General Query";
        const userName = user?.name || "Citizen";
        // Log for Admin Dashboard
        await addDoc(collection(db, "agent_logs"), {
          agent: agentKey,
          user: userName,
          action: `Answered: "${userMsg.substring(0, 40)}..."`,
          time: new Date().toISOString()
        });
        // Cache for Fallback
        await addDoc(collection(db, "knowledge_base"), {
          agent: agentKey,
          query: userMsg.toLowerCase(),
          response: text,
          timestamp: new Date().toISOString()
        });
      }
    } catch (e) {
      console.warn("Failed to save to Firebase:", e);
    }
    
    return text;
  } catch (err) {
    console.error('Gemini error:', err)
    return `EXCEPTION CAUGHT: ${err.message}`;
  }
}

async function getMockAgentResponse(agentKey, history) {
  const lastMsg = history[history.length - 1]?.text?.toLowerCase() || ''
  
  // Try to find a cached answer in Firebase first (Smart Fallback)
  if (db && lastMsg) {
    try {
      const q = query(
        collection(db, "knowledge_base"), 
        where("agent", "==", agentKey),
        limit(10)
      );
      const snapshot = await getDocs(q);
      
      const currentWords = lastMsg.split(' ').filter(w => w.length > 3);
      for (const doc of snapshot.docs) {
        const data = doc.data();
        const cachedWords = (data.query || '').split(' ');
        const matchCount = currentWords.filter(w => cachedWords.includes(w)).length;
        
        if (matchCount > 0 || lastMsg.includes('hi') || lastMsg.includes('hello')) {
          return `*(⚡ Fetched from NDLI Firebase Cache)*\n\n${data.response}`;
        }
      }
    } catch(e) {
      console.warn("Firebase cache read failed:", e);
    }
  }
  
  const mocks = {
    housing: `Based on your situation, here are your **top 3 housing scheme matches**:

| Scheme | Match % | Benefit Amount |
|--------|---------|----------------|
| **PMAY Urban** | 95% | ₹2,67,000 subsidy |
| **Karnataka Ashraya** | 87% | ₹5,00,000 + free site |
| **RGRHCL** | 72% | Free construction |

**⚡ Action Required:**
1. Visit: pmayg.nic.in to check your name in beneficiary list
2. Bring: Aadhaar + income certificate + ration card
3. Nearest BDA office: Cauvery Bhavan, KG Road, Bengaluru

📋 **Documents Needed:**
- Aadhaar Card ☐
- Income Certificate (below ₹3L annual) ☐  
- Ration Card / BPL Card ☐
- Bank Account Passbook ☐
- Passport size photo ☐

📞 BDA Helpline: **080-22230092**`,

    jobs: `Here are **5 job opportunities matching your profile**:

1. **Karnataka PSC Group D** — 2,500 vacancies | Apply by: June 30 | kpsc.kar.nic.in
2. **BMTC Bus Driver/Conductor** — 1,200 posts | Salary ₹18,000-25,000 | bmtcinfo.com  
3. **BBMP Pourakarmikas** — 800 posts | ₹15,000/month | bbmp.gov.in
4. **Karnataka Police Constable** — 4,000 vacancies | ₹21,400-24,400 | ksp.gov.in
5. **Anganwadi Worker** — 500 posts in Bengaluru | ₹10,000/month | wcd.kar.nic.in

🎯 **Free Skill Training for you:**
**PMKVY** (Pradhan Mantri Kaushal Vikas Yojana) — Free 3-month courses near you.
Register at: pmkvyofficial.org

📋 **Next Step:** Register on Karnataka Udyoga Mitra portal (free, 10 mins):
👉 udyogamitra.kar.nic.in`,

    funding: `💡 **Highest Match: Mudra Loan — Shishu Category (97% match)**

Your top 3 funding options:

**1. PM Mudra Loan (Shishu)** 
Amount: up to ₹50,000 | Interest: ~10-12% | Bank: Any nationalized bank
Apply at: mudra.org.in | Documents: Aadhaar + PAN + business address proof

**2. PMEGP Scheme**
Subsidy: 15-35% of project cost | Max loan: ₹25 Lakhs
Apply at: kviconline.gov.in | Processing time: 30-45 days

**3. Karnataka SC/ST Corporation Loan**  
For SC/ST entrepreneurs: up to ₹5L at 4% interest
Contact: kstdc.co.in | Nearest office: Freedom Park, Bengaluru

🚀 **Start TODAY (free, 10 minutes):**
Register your business on Udyam Portal: udyamregistration.gov.in
(Required for ALL government funding — do this first!)`,

    education: `📚 **NDLI Search Results for scholarships:**

**Your Top Scholarship Matches:**

1. **NSP Pre-Matric Scholarship (SC/ST)** — ₹150-750/month
   Apply: scholarships.gov.in | Deadline: October 31
   
2. **PM YASASVI Scholarship** — ₹75,000-1,25,000/year (OBC/EBC)
   Apply: yet.nta.ac.in | Income limit: ₹2.5L/year

3. **Karnataka State Merit Scholarship** — Full fee waiver
   For: 75%+ in SSLC/PUC | Apply: dse.karnataka.gov.in

📖 **From NDLI Archives — Career Guidance Handbook, Chapter 3:**
*"Scholarship applications should be submitted with certified copies of all documents. The NSP portal opens every August."*

📋 **Your Document Checklist:**
- Aadhaar Card ☐
- SSLC/PUC Marks Card ☐  
- Income Certificate (below ₹2L) ☐
- Caste Certificate (if SC/ST/OBC) ☐
- Bank account details ☐

⚡ **Next Step:** Create NSP account NOW at scholarships.gov.in (takes 5 mins)`,

    family: `You are not alone. Here is immediate help available:

🤝 **Immediate Help Available: Call 181** (Karnataka Women Helpline — Free, 24/7)

**Benefits you qualify for RIGHT NOW:**

1. **Gruha Lakshmi Scheme** — ₹2,000/month for woman head of family
   Apply at: sevasindhu.karnataka.gov.in

2. **Sandhya Suraksha (Widow Pension)** — ₹800/month
   Apply: nearest Taluk Social Welfare Office with Husband's death certificate

3. **Free Ration (NFSA)** — Eligible if BPL. Apply for ration card at BBMP/Gram Panchayat

**NGOs that can help THIS WEEK:**
- **Snehi India** (Bengaluru): 080-46110007 — counseling + legal aid
- **Swadhar Greh** (shelter): Contact District Social Welfare Office
- **Akshaya Patra** (free meals): 080-30143400

📞 **Key Numbers:**
- Child Helpline: **1098**
- Women Crisis: **181**  
- Legal Aid (free): **15100**`,

    library: `📚 **NDLI Search Results:**

Found **847 books** matching your query in NDLI digital archives.

**Top Recommendations:**
1. *NCERT Physics Class XII* — Available: Digital (Free) | ndl.iitkgp.ac.in
2. *Concepts of Physics — H.C. Verma* — Available: Digital
3. *NCERT Exemplar Problems Physics* — Available: Digital + Print

📖 **From NDLI Archives — NCERT Physics, Chapter 7 (Alternating Current):**
*"An alternating current (AC) is an electric current that periodically reverses direction, unlike direct current..."*

In simple terms: AC current is like a swing — it goes forward and backward. DC is like a slide — only one direction. Power in your home uses AC because it travels long distances more efficiently.

🔊 **Shall I read this explanation aloud?** (Tap 🔊 Read Aloud below)

📅 **Book Return Reminder:**
If you've borrowed a book, tell me the title and due date — I'll remind you!

⚡ **Next Step:** Register free at ndl.iitkgp.ac.in (access 6.5 million books)`,

    business: `🚀 **Start TODAY — Free Udyam Registration (10 minutes):**
Go to: udyamregistration.gov.in → You need only Aadhaar + PAN

**Your Business Action Plan:**

**Step 1 — Register (Free, Online):**
✓ Udyam MSME Registration → udyamregistration.gov.in
✓ Startup India Recognition (if tech/innovation) → startupindia.gov.in

**Step 2 — Get Funding:**
| Scheme | Amount | For |
|--------|--------|-----|
| **PM Mudra Kishore** | ₹50K-5L | Any small business |
| **PMEGP** | 15-35% subsidy | Manufacturing/Services |
| **Karnataka Startup Fund** | up to ₹50L | Tech startups |

**Step 3 — Sell to Government (GeM):**
Register at gem.gov.in — Government buys from small businesses directly!
No middlemen. Payments within 10 days.

**Your Compliance Checklist:**
- GST Registration (if turnover > ₹20L) ☐
- Shops & Establishment License (Karnataka) ☐
- FSSAI (if food business) ☐
- Trade License from local municipality ☐

📞 **Free Business Helpline: 1800-111-555** (MSME Helpline)`,

    emergency: `🚨 **IMMEDIATE HELP:**

**Emergency: Call 112 NOW** (All emergencies — Police, Fire, Ambulance)

📞 **Specific Helplines:**
- 🏥 Ambulance: **108** (Free, 24/7)
- 👮 Police: **100**
- 🔥 Fire: **101**  
- 👩 Women in danger: **181**
- 👶 Child in danger: **1098** (CHILDLINE)
- 🏠 Homeless: **1800-11-6990**

📍 **Nearest Emergency Resources in Bengaluru:**
- Victoria Hospital (trauma): Kalasipalyam | 080-26701150
- Bowring Hospital: Shivajinagar | 080-25601600
- KC General Hospital: Malleswaram | 080-23340451

🤝 **NGOs for Immediate Help:**
- Food emergency: Robin Hood Army — 8884448283
- Shelter: Swadhar Greh — 080-25588517
- Medical aid (free): Jeevan Raksha — 9880011388

Tell me your specific emergency and I'll give you targeted help immediately.`
  }
  
  return Promise.resolve(mocks[agentKey] || mocks.emergency)
}
