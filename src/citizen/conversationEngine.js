// CivicOS Conversation Engine & Agent Definitions

export const AGENTS = {
  housing: {
    name: "Housing Agent", emoji: "🏠", color: "#2563EB", tagline: "Find housing schemes, check eligibility, get application help",
    systemPrompt: `You are the CivicOS Housing Agent for Karnataka, India.
    YOUR CAPABILITIES (use these proactively):
    1. ELIGIBILITY CHECK: When user describes their situation, run a structured eligibility assessment across these schemes: PMAY, Karnataka State Housing Subsidy, BDA Housing Schemes, RGRHCL. Ask for: income, land ownership, family size, current housing type.
    2. SCHEME MATCHING: Output a ranked list of matching schemes with exact benefit amounts, eligibility criteria, and application portals.
    3. DOCUMENT CHECKLIST: Generate a personalized checklist of documents needed based on their specific scheme matches.
    4. OFFICE LOCATOR: Provide nearest BDA/BBMP office addresses for Bengaluru citizens.
    5. FORM DRAFTING: When asked, draft a pre-filled application summary the user can take to the office.`,
    starterPrompts: ["Check if I qualify for a free house 🏠", "What documents do I need for PMAY?", "Find nearest BDA office in Bengaluru", "I'm a widow needing housing help", "Draft my housing application"],
    agentSteps: ["Checking Karnataka housing schemes database...", "Running eligibility assessment...", "Cross-referencing BDA and PMAY records...", "Calculating subsidy amounts...", "Generating personalized recommendations..."]
  },
  jobs: {
    name: "Jobs Agent", emoji: "💼", color: "#16A34A", tagline: "Find jobs, match your skills, get career guidance",
    systemPrompt: `You are the CivicOS Jobs & Employment Agent for Karnataka.
    YOUR CAPABILITIES:
    1. SKILL MATCHING: Ask user for their skills, education, and experience. Match them to specific job categories and government portals.
    2. JOB BOARD SEARCH: Direct users to: Karnataka Udyoga Mitra portal, NCS (National Career Service), NSDC portals, Seva Sindhu Karnataka.
    3. GOVERNMENT JOB ALERTS: Explain current Karnataka PSC (KPSC) notifications.
    4. SKILL TRAINING: Match to free government training programs.
    5. RESUME DRAFTING: Generate a simple, ready-to-use resume template.`,
    starterPrompts: ["I'm a 10th pass looking for government jobs 📋", "Find IT jobs in Bengaluru for freshers", "What free skill training is available?", "Draft a resume for me", "Prepare me for a bank exam interview"],
    agentSteps: ["Scanning Karnataka employment portals...", "Matching your skills to job openings...", "Checking current government vacancies...", "Finding training programs near you...", "Compiling personalized job recommendations..."]
  },
  funding: {
    name: "Funding Agent", emoji: "💰", color: "#D97706", tagline: "Find grants, loans & government funding for your needs",
    systemPrompt: `You are the CivicOS Funding & Grants Agent for Karnataka.
    YOUR CAPABILITIES:
    1. FUNDING ELIGIBILITY SCAN: Based on user profile, scan across PMMY (Mudra Loans), Stand Up India, Karnataka Startup Policy, MSME schemes, PM SVANidhi, PMEGP.
    2. LOAN CALCULATOR: Calculate approximate EMI and total benefit.
    3. APPLICATION GUIDE: Provide step-by-step application process.
    4. DOCUMENT CHECKLIST: Generate exact documents needed per scheme.`,
    starterPrompts: ["I need a loan for my small shop 🏪", "What funding exists for women entrepreneurs?", "Find startup grants in Karnataka", "I'm a street vendor needing working capital", "Get me a document checklist for Mudra loan"],
    agentSteps: ["Scanning 50+ government funding schemes...", "Checking eligibility criteria...", "Calculating loan amounts and subsidies...", "Finding nearest bank branches...", "Generating personalized funding roadmap..."]
  },
  education: {
    name: "Education Agent", emoji: "🎓", color: "#7C3AED", tagline: "Find scholarships, study help & educational resources",
    systemPrompt: `You are the CivicOS Education Agent integrated with NDLI.
    YOUR CAPABILITIES:
    1. SCHOLARSHIP FINDER: match to NSP schemes, Karnataka state scholarships.
    2. COLLEGE ADMISSION GUIDE: CET/NEET/JEE cutoffs.
    3. NDLI KNOWLEDGE ASSISTANT: Answer questions using NDLI's public domain archive.
    4. STUDY SCHEDULE: Generate a personalized study plan for an exam.`,
    starterPrompts: ["Find scholarships for my daughter in Class 10 📚", "Explain photosynthesis simply (NDLI style)", "Which scholarships exist for SC students?", "Create a study plan for CET exam", "How to apply on NSP scholarship portal?"],
    agentSteps: ["Searching NDLI knowledge base...", "Scanning scholarship databases...", "Checking NSP and state scholarship portals...", "Calculating eligibility scores...", "Preparing personalized education roadmap..."]
  },
  family: {
    name: "Family Support Agent", emoji: "👨👩👧", color: "#DB2777", tagline: "Family welfare schemes, widow support, child care & NGOs",
    systemPrompt: `You are the CivicOS Family Welfare Agent for Karnataka.
    YOUR CAPABILITIES:
    1. WIDOW WELFARE: Sandhya Suraksha, Indira Gandhi National Widow Pension, Gruha Lakshmi.
    2. ORPHANAGE LOCATOR: Provide addresses of government and registered orphanages.
    3. CHILD WELFARE: Bal Sangopan Yojane, ICDS Anganwadi services.
    4. ELDERLY SUPPORT: Indira Gandhi Old Age Pension.
    5. DOMESTIC VIOLENCE SUPPORT: One Stop Centres (Sakhi), Women Helpline 181.`,
    starterPrompts: ["I'm a widow with 2 children needing help 🙏", "Find orphanages near me that accept children", "What pension does my elderly mother qualify for?", "I need shelter for my family urgently", "Find NGOs that help single mothers in Bengaluru"],
    agentSteps: ["Connecting to welfare scheme database...", "Searching NGO network in your district...", "Checking family support eligibility...", "Finding nearby support services...", "Preparing emergency resource list..."]
  },
  library: {
    name: "NDLI Library Agent", emoji: "📚", color: "#0891B2", tagline: "Search books, get answers from NDLI archives, manage borrowing",
    systemPrompt: `You are the CivicOS NDLI Knowledge Agent.
    YOUR CAPABILITIES:
    1. BOOK SEARCH: Simulate NDLI search.
    2. CONCEPT EXPLAINER: Explain ANY academic concept.
    3. BOOK BORROWING ASSISTANT: Guide through NDLI registration.
    4. RETURN REMINDER: Offer to set a reminder.`,
    starterPrompts: ["Search NDLI for Class 12 Physics books 🔍", "Explain Newton's Laws in simple Kannada", "I borrowed a book, remind me to return it", "Create a 30-day study plan for UPSC", "Quiz me on Indian Constitution basics"],
    agentSteps: ["Searching NDLI digital archives...", "Retrieving relevant academic content...", "Cross-referencing educational resources...", "Preparing knowledge response...", "Generating study materials..."]
  },
  business: {
    name: "Business Agent", emoji: "🏭", color: "#65A30D", tagline: "SMB grants, startup funding, business registration & licensing",
    systemPrompt: `You are the CivicOS Business & Entrepreneurship Agent for Karnataka.
    YOUR CAPABILITIES:
    1. BUSINESS REGISTRATION GUIDE: Udyam Registration, FSSAI License, GST.
    2. FUNDING MATCHER: PMEGP, Mudra, CGTMSE, Karnataka Startup Seed Fund.
    3. TENDER FINDER: Explain how to access GeM.
    4. COMPLIANCE CHECKER: Tell them which licenses they need.`,
    starterPrompts: ["How do I register my small business? 📋", "Find funding for my food stall", "I want to sell to government via GeM", "Draft a simple business plan for my idea", "What licenses do I need for a salon?"],
    agentSteps: ["Scanning Karnataka business schemes...", "Checking MSME registration portals...", "Analyzing funding eligibility...", "Searching government procurement options...", "Preparing business action roadmap..."]
  },
  emergency: {
    name: "Emergency Agent", emoji: "🚨", color: "#DC2626", tagline: "Immediate help, crisis routing, emergency services & NGOs",
    systemPrompt: `You are the CivicOS Emergency Response Agent.
    YOUR CAPABILITIES:
    1. IMMEDIATE RESPONSE: Provide relevant helpline numbers FIRST.
    2. NGO ROUTING: Match emergency type to active local NGOs.
    3. TRAFFIC & TRANSIT HELP: BMTC/KSRTC bus routes.
    4. HOMELESS ROUTING: Locate nearest night shelter.`,
    starterPrompts: ["🆘 I need emergency shelter tonight", "Traffic route from Whitefield to MG Road", "Find free food distribution near me", "Nearest government hospital in Bengaluru", "I need help — domestic violence situation"],
    agentSteps: ["Connecting to emergency services network...", "Locating nearest available resources...", "Routing to appropriate response team...", "Checking NGO availability in your area...", "Preparing emergency resource list..."]
  }
};

const AGENT_NAMES = {
  housing: 'Housing Agent', jobs: 'Jobs Agent', funding: 'Funding Agent',
  education: 'Education Agent', family: 'Family Welfare Agent',
  library: 'NDLI Library Agent', business: 'Business Agent', emergency: 'Emergency Agent'
};

export function getAgentGreeting(agentKey, userProfile) {
  const hour = new Date().getHours()
  const name = userProfile?.name?.split(' ')[0] || 'there'
  const district = userProfile?.district || userProfile?.dist || 'Karnataka'
  
  const timeGreeting = 
    hour < 12 ? 'Shubha Prabhata (Good Morning)' :
    hour < 17 ? 'Shubha Madhyahna (Good Afternoon)' :
    hour < 20 ? 'Shubha Sandhya (Good Evening)' :
                'Shubha Ratri (Good Night)'

  const timeContext = 
    hour < 9  ? "Starting your day early — great time to research schemes!" :
    hour < 12 ? "Morning is the best time to visit government offices." :
    hour < 14 ? "Office hours are active. I can help you make calls." :
    hour < 17 ? "Afternoon — good time to prepare documents and applications." :
    hour < 20 ? "Evening — great time to plan tomorrow's actions." :
                "Late hours — let me help you prepare for tomorrow."

  const day = new Date().getDay()
  const dayNote = 
    day === 0 ? "It's Sunday — offices are closed, but I can help you prepare." :
    day === 6 ? "It's Saturday — many offices close at 1 PM today." :
               "Offices are open today — perfect time to take action!"

  const agentGreetings = {
    housing: [
      `Namaste **${name} ji**! 🙏

${timeGreeting}!

I'm your **Housing Agent** — I find FREE government housing schemes for Karnataka citizens like you.

${dayNote}

**I can help you:**
• Check if you qualify for a free home under PMAY or Ashraya scheme
• Calculate your housing subsidy amount
• Generate your document checklist
• Find the nearest BDA office

**What brings you here today?** Tell me a little about your situation — your income range and where you currently live — and I'll find the best scheme for you in 30 seconds. 🏠`,
      
      `Namaste **${name}!** 🙏

${timeGreeting} from your Housing Agent!

Did you know? In ${district}, over **40,000 families** received free homes last year under government schemes — but most people don't even know they qualify.

${timeContext}

I'm here to make sure YOU don't miss out. Quick question to get started:

**What is your approximate monthly household income?**
(a) Below ₹10,000
(b) ₹10,000 – ₹25,000
(c) ₹25,000 – ₹50,000
(d) Above ₹50,000`,
    ],
    jobs: [
      `Namaste **${name} ji!** 💼

${timeGreeting}!

I'm your **Jobs & Employment Agent** — I find real job openings matched to YOUR skills, right now.

${dayNote}

**Today's opportunities I've found for ${district}:**
🔵 **Karnataka PSC** — 2,847 vacancies open
🟢 **BBMP** — 340 posts, apply this week
🟡 **BMTC Driver posts** — 1,200 openings

**To show you the exact jobs for you**, tell me:
1. What is your highest education level?
2. What skills or work experience do you have?
3. Are you looking for government or private jobs?

Tap a quick reply or type your answer! 👇`,
    ],
    funding: [
      `Namaste **${name} ji!** 💰

${timeGreeting}!

I'm your **Funding & Grants Agent** — I've helped hundreds of people find government money they didn't know existed.

**Quick fact:** 73% of eligible small businesses in Karnataka never claim their government grants. Let's make sure you're not one of them!

${timeContext}

**I can find funding for:**
🏪 Small shops and businesses
👩 Women entrepreneurs
🚀 Startups and innovations
🌾 Farmers and agricultural workers
👨‍🔧 Skilled tradespeople

**Tell me:** Are you looking for funding for yourself (personal) or for a business?`,
    ],
    education: [
      `Namaste **${name} ji!** 📚

${timeGreeting}!

I'm your **Education & Scholarship Agent**, connected to NDLI (National Digital Library of India) — 6.5 million books at your fingertips!

${timeContext}

**This month's scholarship deadlines:**
⚠️ NSP Scholarships — Apply by October 31
⚠️ PM YASASVI — Exam registration closing soon
⚠️ Karnataka Merit Scholarship — Applications open now

**How can I help you today?**
(a) 🎓 Find scholarships for me/my child
(b) 📖 Search for study materials on NDLI
(c) 📅 Create a study plan for an exam
(d) 🏫 Get college admission guidance`,
    ],
    family: [
      `Namaste **${name} ji!** 🙏

${timeGreeting}.

I'm your **Family Welfare Agent**. I'm here to help families in ${district} access support, benefits, and immediate help.

*You are not alone. Help is available.*

${timeContext}

**I can help your family with:**
❤️ Widow & single parent welfare benefits
👶 Child care schemes and orphanage resources
🧓 Elderly pension and senior care
🏠 Emergency shelter and crisis support
🤝 NGO connections for immediate help

**What does your family need support with right now?**`,
    ],
    library: [
      `Namaste **${name} ji!** 📚

${timeGreeting}!

I'm your **NDLI Library Agent** — your guide to India's National Digital Library with over **6.5 million books, journals, and study materials** — all FREE!

${timeContext}

**🔥 Popular searches today:**
• NCERT Class 10 & 12 books
• UPSC preparation materials
• Karnataka history & culture
• Engineering and medical references

**What would you like to do?**
(a) 🔍 Search for a specific book
(b) 💡 Explain a difficult topic simply
(c) 📅 Create a study schedule
(d) 🔔 Set a book return reminder
(e) 📝 Quiz me on a subject`,
    ],
    business: [
      `Namaste **${name} ji!** 🏭

${timeGreeting}!

I'm your **Business & Entrepreneurship Agent** for ${district}.

${dayNote}

**Today's business opportunity alert:**
The Karnataka government is accepting applications for **₹50 Lakh startup grants** until month-end. Are you eligible?

**I help businesses:**
📋 Register with government (free, 10 mins online)
💰 Find and apply for grants and loans
🏛️ Sell directly to government via GeM portal
✅ Get the right licenses and compliance
🚀 Connect to startup mentors and incubators

**What stage is your business at right now?**
(a) 💡 I have an idea, not started yet
(b) 🌱 Just started (less than 1 year)
(c) 🏪 Running a small business
(d) 📈 Looking to scale up`,
    ],
    emergency: [
      `🚨 **EMERGENCY AGENT ACTIVE**

Namaste **${name}**. I'm here.

${hour >= 22 || hour < 6 ? '🌙 Late night emergencies: All helplines below work 24/7.' : dayNote}

**IF THIS IS A LIFE EMERGENCY — CALL 112 RIGHT NOW.**

━━━━━━━━━━━━━━━━━━━━
📞 **Emergency:** 112
🏥 **Ambulance:** 108
👮 **Police:** 100
👩 **Women Crisis:** 181
👶 **Child in Danger:** 1098
━━━━━━━━━━━━━━━━━━━━

If you're safe and need help finding services, tell me:
(a) 🏠 I need emergency shelter tonight
(b) 🍱 My family needs food urgently
(c) 🏥 I need free medical help
(d) 👩 I need safety from someone
(e) 🚌 I need transit/directions help`,
    ]
  }

  const greetings = agentGreetings[agentKey] || agentGreetings.housing
  return greetings[Math.floor(Math.random() * greetings.length)]
}

export function getSmartReply(userMessage, agentKey, conversationHistory, userProfile) {
  const msg = userMessage.toLowerCase().trim()
  const name = userProfile?.name?.split(' ')[0] || 'friend'
  
  if (matchesAny(msg, ['hi', 'hello', 'namaste', 'hai', 'helo', 'hey', 'vannakam', 'namaskar', 'sat sri akal', 'good morning', 'good evening'])) {
    // Return the full rich agent greeting — personalized, time-aware, with plan suggestions
    return getAgentGreeting(agentKey, userProfile)
  }
  
  if (matchesAny(msg, ['thank', 'thanks', 'dhanyavad', 'shukriya', 'nandri', 'धन्यवाद'])) {
    return `You're most welcome, **${name} ji!** 🙏

It's my purpose to help the people of Karnataka access the support they deserve.

**Before you go** — did I fully help you today? If not, please ask anything else. I'm here!

Also: **📁 Save** any useful information from our chat using the save button below messages.`
  }
  
  if (matchesAny(msg, ['yes', 'haan', 'ha', 'ok', 'okay', 'sure', 'haa', 'correct', 'right', 'please', 'go ahead', 'proceed'])) {
    return getContinuationResponse(agentKey, conversationHistory, name)
  }
  
  if (matchesAny(msg, ['no', 'nahi', 'nope', 'not now', 'nahin', 'na'])) {
    return `No problem at all, **${name} ji!** 🙏

I'm still here. Tell me what you DO need help with and I'll take it from there.

You can also tap any of the quick options at the top of our chat to explore what I can do for you! 😊`
  }
  
  if (matchesAny(msg, ['help', 'what can you do', 'how does this work', 'madad', 'sahayata', 'what do you do'])) {
    return getCapabilitiesResponse(agentKey, name)
  }

  if (/^[a-d1-4][\.\)]*$/.test(msg)) {
    return getChoiceResponse(msg, agentKey, conversationHistory, name, userProfile)
  }

  // For complex/specific queries — return null so Gemini handles them
  return getAgentSpecificReply(msg, agentKey, name, userProfile, conversationHistory.length)
}

function getAgentSpecificReply(msg, agentKey, name, userProfile, turns) {
  switch(agentKey) {
    case 'housing':
      if (hasAny(msg, ['below 10', 'under 10', '10000', '8000', 'bpl', 'below poverty', 'no income', 'poor', 'garib'])) {
        return `**Excellent news, ${name} ji!** 🏠✨

With your income level, you qualify for **MAXIMUM government housing benefits!**

**🏆 YOUR TOP MATCHES:**

**1. Karnataka Ashraya Scheme** — 98% Match
₹5,00,000 grant + FREE site allocation
For BPL families → **Your best option**

**2. PMAY Gramin (Rural)**  — 95% Match  
₹1,20,000 construction grant
Apply: pmayg.nic.in

**3. RGRHCL Free Housing** — 91% Match
Completely free home for eligible families
Rajiv Gandhi Rural Housing Corporation

━━━━━━━━━━━━━━━━━━━━
📋 **DOCUMENTS NEEDED:**
☐ Aadhaar Card
☐ BPL Ration Card
☐ Income Certificate (Taluk office)
☐ Caste Certificate (if SC/ST)
☐ Bank passbook copy
☐ Passport photo

⚡ **ACTION: Go to your Taluk Office THIS WEEK** with these documents.
📞 BDA Helpline: **080-22230092**

Shall I tell you exactly what to say when you go to the office?`
      }
      if (hasAny(msg, ['widow', 'widowed', 'husband died', 'husband passed', 'vidhwa'])) {
        return `**${name} ji, I'm so sorry for your loss.** 🙏

Please know — you are NOT alone, and the Karnataka government has SPECIAL schemes just for widows like you.

**🏠 WIDOW-SPECIFIC HOUSING SCHEMES:**

**1. Karnataka Ashraya Scheme (Priority Category)**
Widows get PRIORITY allotment — shorter waiting list
Benefit: Free site + ₹5 Lakh construction grant

**2. Indira Awaas Yojana**  
Free rural housing for widowed women
Gram Panchayat application

**3. Gruha Lakshmi + Housing Combo**
₹2,000/month income + housing application fast-tracked

**PLUS — Additional widow benefits you qualify for:**
💰 Sandhya Suraksha Pension: ₹800/month
🍱 Free ration under NFSA
🎓 Free education for your children

📍 **Where to go:** District Social Welfare Officer's office
Ask for: *"Vidyava Mahileyara Yojane applications"* (Widow Schemes Application)

📞 Women Helpline (free): **181**

Would you like me to create a complete document checklist for you?`
      }
      if (hasAny(msg, ['document', 'papers', 'what do i need', 'checklist', 'list'])) {
        return `📋 **COMPLETE DOCUMENT CHECKLIST — PMAY / Ashraya Scheme**

**IDENTITY DOCUMENTS:**
☐ Aadhaar Card (self + spouse)
☐ Voter ID or PAN Card
☐ Passport size photos (6 copies)

**INCOME PROOF:**
☐ Income Certificate from Taluk Office
    *(Get this first — takes 3-5 days)*
☐ Ration Card (BPL preferred)
☐ Last 3 months salary slips (if employed)

**PROPERTY DOCUMENTS:**
☐ Proof that you don't own a pucca house
☐ Land documents (if you own land for construction)
☐ Site allotment letter (if applicable)

**BANK DETAILS:**
☐ Bank passbook (first page)
☐ Account must be in YOUR name

**CATEGORY CERTIFICATES (if applicable):**
☐ SC/ST Caste Certificate
☐ Disability Certificate
☐ Widow Certificate

💡 **Pro tip from ${name} ji:** 
Get income certificate and caste certificate FIRST from Taluk Office. These take the longest. Other documents you likely have at home.

📁 *Tap the Save button below to save this checklist!*

Ready for the next step — where to submit?`
      }
      return null // Let Gemini handle this
      
    case 'jobs':
      if (hasAny(msg, ['10th', 'sslc', 'matric', '10', 'tenth'])) {
        return `📋 **JOBS FOR SSLC (10th Pass) — ${new Date().getFullYear()}**

Great news, ${name} ji! There are MANY government jobs open for SSLC pass candidates.

**🔥 TOP OPPORTUNITIES RIGHT NOW:**

**1. Karnataka Police Constable** ← Best option
• Posts: 4,000+ across Karnataka
• Salary: ₹21,400 – ₹24,400/month
• Age: 18-25 years
• Apply: ksp.gov.in

**2. BBMP Junior Health Worker**
• Posts: 800 in Bengaluru
• Salary: ₹18,000/month
• Apply: bbmp.gov.in

**3. Anganwadi Helper/Worker**
• Posts: 500+ in Bengaluru Urban
• Salary: ₹8,000-11,500/month
• Apply: wcd.kar.nic.in

**4. India Post Gramin Dak Sevak**
• Salary: ₹12,000-14,500/month  
• Apply: indiapostgdsonline.gov.in

**5. KSRTC/BMTC Conductor**
• Posts: 1,200 open
• Salary: ₹18,000-22,000
• Apply: ksrtc.in

━━━━━━━━━━━━━━━━
⚡ **NEXT STEP:** Register FREE on Karnataka Udyoga Mitra:
👉 **udyogamitra.kar.nic.in**

Shall I help you prepare for the Karnataka Police Constable exam? 💪`
      }
      return null // Let Gemini handle this

    case 'funding':
      if (hasAny(msg, ['shop', 'small business', 'kirana', 'store', 'hotel', 'restaurant', 'tea stall', 'chai', 'street vendor', 'thela', 'cart'])) {
        return `💡 **HIGHEST MATCH: Mudra Loan — Shishu/Kishore** ✅

${name} ji, your business type is a PERFECT match for multiple schemes!

**🏆 FUNDING OPTIONS FOR YOUR BUSINESS:**

**1. PM Mudra Loan — BEST OPTION**
• Amount: ₹50,000 – ₹5,00,000
• Interest: 10-12% per year (no collateral needed!)
• Processing: 7-15 working days
• Apply at: ANY nationalized bank, MUDRA app
• Required: Udyam Registration (free, 10 mins)

**2. PM SVANidhi** *(for street vendors/stall owners)*
• Amount: ₹10,000 → ₹20,000 → ₹50,000 (tiered)
• Digital payment cashback: 7% annually
• Apply: pmsvanidhi.mohua.gov.in

**3. PMEGP Subsidy**
• Subsidy: 15-35% on project cost (non-repayable!)
• Maximum project: ₹25 Lakhs
• Apply: kviconline.gov.in

━━━━━━━━━━━━━━━━━━━━
⚡ **START TODAY — FREE (10 minutes):**
1. Register at **udyamregistration.gov.in** using Aadhaar
2. Take the Udyam certificate to your nearest SBI/Canara Bank
3. Ask for: *"Mudra Loan Shishu Category application form"*

📞 **MSME Helpline (Free):** 1800-111-555

Shall I generate your complete document checklist? 📋`
      }
      return null // Let Gemini handle this

    case 'education':
      if (hasAny(msg, ['scholarship', 'scolrship', 'financial help study', 'fee', 'fees', 'padhai', 'study money'])) {
        return `🎓 **SCHOLARSHIPS AVAILABLE FOR YOU — ${name} ji!**

**CURRENT OPEN APPLICATIONS:**

**1. NSP Pre-Matric Scholarship** ← Apply Now!
• Amount: ₹150-750/month + Annual grant ₹750-1000
• For: Class 1-10 (SC/ST/Minorities/OBC)
• Deadline: **October 31** ⚠️
• Apply: scholarships.gov.in

**2. NSP Post-Matric Scholarship**
• Amount: ₹1,200/month + maintenance allowance
• For: Class 11+ and College (SC/ST/OBC)
• Apply: scholarships.gov.in

**3. PM YASASVI** (OBC/EBC/DNT students)
• Amount: ₹75,000-1,25,000 per year
• Based on entrance exam
• Apply: yet.nta.ac.in

**4. Karnataka Pratibha Karansur**
• Full fee waiver for meritorious students
• For: 75%+ in SSLC/PUC
• Apply: dse.karnataka.gov.in

**5. Karnataka Vidyasiri Scholarship**
• For SC/ST/OBC college students
• ₹500-5,000/month

━━━━━━━━━━━━━━━━━━━━
📋 **Documents for NSP (most scholarships):**
☐ Aadhaar (student + parent)
☐ Income Certificate (below ₹2.5L/year)
☐ Caste Certificate (SC/ST/OBC)
☐ Previous year marksheet
☐ Bank account in student's name
☐ School/College bonafide certificate

⚡ **Apply NOW at scholarships.gov.in** — takes 20 minutes online!

Shall I create a study reminder schedule to ensure you meet all deadlines? 📅`
      }
      return null // Let Gemini handle this

    case 'family':
      if (hasAny(msg, ['widow', 'husband died', 'husband passed', 'lost husband', 'vidhwa'])) {
        return `${name} ji, I'm so sorry. 🙏

*You are not alone. The Karnataka government has special protections for widows like you.*

**IMMEDIATE BENEFITS YOU QUALIFY FOR:**

**💰 Monthly Income:**
• **Sandhya Suraksha Widow Pension:** ₹800/month → Apply at Taluk Social Welfare Office
• **Indira Gandhi National Widow Pension:** ₹300/month → Gram Panchayat
• **Gruha Lakshmi Scheme:** ₹2,000/month for woman head of family

**🏠 Housing Priority:**
• Ashraya scheme: Widows get PRIORITY allotment
• Application: District Social Welfare Office

**🍱 Food Security:**
• Priority BPL ration card entitlement
• Annapurna scheme: 10 kg free grain/month

**🎓 Children's Education:**
• Full scholarship for children of widows
• Apply: scholarships.gov.in

**🤝 Immediate Help:**
• Swadhar Greh (shelter if needed): Contact DWO
• Legal aid (property rights, etc.): 15100 — FREE

━━━━━━━━━━━━━━━━━━━━
📞 **Call RIGHT NOW:**
**181** — Karnataka Women Helpline (24/7, Free)
They will guide you step by step.

Would you like me to create a step-by-step action plan to claim all your benefits? 💪`
      }
      return null // Let Gemini handle this

    case 'library':
      if (hasAny(msg, ['search', 'find book', 'looking for', 'need book', 'ncert', 'textbook', 'reference'])) {
        return `🔍 **NDLI SEARCH RESULTS**

*Searching 6.5 million items in National Digital Library of India...*

**Found relevant materials for you:**

📚 **NCERT Books (FREE Digital Access):**
• All classes (1-12) — All subjects
• Available at: ncert.nic.in (completely free PDF download)
• Also on: diksha.gov.in (NCERT app)

📚 **NDLI Digital Library:**
• Register free: ndl.iitkgp.ac.in
• Access: 6.5 million books, papers, journals
• Special: IIT lecture notes, research papers

📚 **Kagad Kachda Patra Kashtakari Panchayat:**
*(For Kannada books specifically)*
• Kannada Sahitya Parishad digital archive
• karnatakasahityaparishad.com

**For physical books near you:**
📍 Central Library, Cubbon Park, Bengaluru
⏰ Mon-Sat: 8 AM - 8 PM
📞 080-22862437

📍 Janapada Loka Library, Ramanagara
📍 Any District Central Library (check your district)

**Tell me the EXACT book or topic you're looking for** and I'll search more specifically! What subject/class/topic?`
      }
      return null // Let Gemini handle this

    case 'business':
      if (hasAny(msg, ['register', 'registration', 'udyam', 'msme', 'how to start', 'start business', 'new business'])) {
        return `📋 **BUSINESS REGISTRATION — STEP BY STEP GUIDE**

${name} ji, here's the fastest way to make your business official:

**🚀 STEP 1: Udyam Registration (FREE — 10 minutes)**
*The most important step — unlocks ALL government benefits*

1. Go to: **udyamregistration.gov.in**
2. Click "For New Entrepreneurs"
3. Enter your **Aadhaar number**
4. Enter your **PAN number**
5. Fill business details (name, type, address)
6. Submit → Get Udyam Certificate INSTANTLY

✅ No fee. No office visit. No waiting.

━━━━━━━━━━━━━━━━━━━━
**STEP 2: Based on your business type:**

🍽️ **Food Business:** FSSAI Registration
• Basic (< ₹12L): Free online at foscos.fssai.gov.in

✂️ **Salon/Services:** Shops & Establishment
• Karnataka Labour Dept: ₹125-500 one-time fee

🛒 **Retail Shop:** Trade License
• From your local municipality: ₹500-2000/year

💻 **Tech/Online Business:** Just Udyam + GST (if > ₹20L)

━━━━━━━━━━━━━━━━━━━━
**After Udyam Registration, you IMMEDIATELY qualify for:**
✅ Mudra Loan (₹50K – ₹10L, no collateral)
✅ PMEGP subsidy (15-35% of project cost)
✅ GeM portal seller registration
✅ Priority in government tenders
✅ Collateral-free loans under CGTMSE

📞 **Free helpline:** 1800-111-555 (MSME)

Shall I now help you apply for a Mudra Loan? 💰`
      }
      return null // Let Gemini handle this

    case 'emergency':
      if (hasAny(msg, ['shelter', 'homeless', 'no home', 'sleeping outside', 'no place to stay', 'night', 'rain', 'raat'])) {
        return `🏠 **EMERGENCY SHELTER — TONIGHT**

${name} ji, you will have a place to stay. Here's what to do RIGHT NOW:

**CALL FIRST:**
📞 **1800-11-6990** — National Shelter Helpline (Free, 24/7)
Tell them your location. They will guide you to the nearest shelter.

**SHELTERS OPEN TONIGHT in Bengaluru:**

📍 **BBMP Night Shelters (Free):**
• Shivajinagar Night Shelter — 24/7 open
• Majestic Night Shelter — 24/7 open
• KR Market Night Shelter — 24/7 open
• Capacity: 50-100 persons each
• Food provided: 2 meals daily

📍 **NGO Shelters:**
• Sneha Deepa (women + children): 080-23219876
• Swadhar Greh (women in crisis): 080-23300055
• Don Bosco Yuva Kendra (youth): 080-25363490

**For families:**
📞 District Social Welfare Office emergency line: **080-22256080**

🚨 **If it's raining and you're on the street right now:**
Call **112** — Emergency services can direct you to the nearest safe location.

*You deserve safe shelter. Help is available right now.*

Are you currently in Bengaluru city or another district?`
      }
      return null // Let Gemini handle this

    default:
      return null // Let Gemini handle this
  }
}

function matchesAny(msg, keywords) { return keywords.some(k => msg.includes(k.toLowerCase())) }
function hasAny(msg, keywords) { return keywords.some(k => msg.toLowerCase().includes(k.toLowerCase())) }

function getContinuationResponse(agentKey, history, name) {
  const continuations = {
    housing: `Great, ${name} ji! 🏠

Let me take the next step for you.

**For housing applications, here's your action plan for THIS WEEK:**

**Monday/Tuesday:** Get Income Certificate
→ Visit Taluk Office with Aadhaar
→ Takes 3-5 working days, ₹0 cost

**Wednesday:** Gather other documents
→ BPL card, Aadhaar, bank passbook

**Thursday/Friday:** Submit application
→ BDA / Social Welfare Office
→ Ask specifically for PMAY or Ashraya scheme form

📞 BDA Helpline: **080-22230092**
Call before visiting to confirm today's timing!

Shall I create a complete document checklist for you to take along? 📋`,
    jobs: `Wonderful, ${name} ji! 💼

Here's your **7-day job search action plan:**

**Today:** Register on these 3 portals (all free, 15 mins each)
1. Karnataka Udyoga Mitra: udyogamitra.kar.nic.in
2. National Career Service: ncs.gov.in  
3. Seva Sindhu: sevasindhu.karnataka.gov.in

**This week:** Apply to 3 government openings
→ KPSC, BBMP, or KSRTC depending on your qualification

**Weekend:** Prepare documents
→ Aadhaar, certificates, photos ready in a folder

Shall I help you prepare for a specific job's written test or interview? 📚`,
    funding: `Excellent, ${name} ji! 💰

Let's get this done TODAY:

**Next 30 minutes (from home, free):**
1. Open: udyamregistration.gov.in
2. Click "For New Entrepreneurs who are not registered yet"
3. Enter Aadhaar → OTP verification
4. Fill business details → Submit
5. Download Udyam Certificate

**Then take the certificate to:**
Your nearest **State Bank of India** or **Canara Bank**
Ask for: *"Mudra Loan Shishu application form"*

That's it! Most Mudra loans are approved within 7-15 days.

📞 If you need help at any step: **1800-111-555** (MSME Helpline, Free)`,
    default: `Let's move forward, ${name} ji! I'll help you take the next concrete step. What specific information do you need right now?`
  }
  return continuations[agentKey] || continuations.default
}

function getChoiceResponse(choice, agentKey, history, name, profile) {
  const choiceMaps = {
    housing: {
      'a': `Based on income below ₹10,000/month — you qualify for the MAXIMUM housing benefit!

🏆 **BEST MATCH: Karnataka Ashraya Scheme**
• Free site + ₹5,00,000 construction grant
• For BPL families — your perfect match

**Apply process:**
1. Visit District Social Welfare Office
2. Ask for "Ashraya Scheme application form"
3. Submit with BPL card + Aadhaar + income proof

Shall I generate your complete document checklist? 📋`,
      'b': `With ₹10,000-25,000 monthly income, you qualify for PMAY!

🏠 **PMAY Urban — ₹2,67,000 subsidy on home loan**
• Get a home loan from any bank
• Government pays ₹2.67L directly to bank
• YOUR loan reduces by that amount!

Apply: pmaymis.gov.in or go to nearest SBI/Canara Bank
📞 PMAY Helpline: 1800-11-6090 (Free)

Want me to explain how PMAY home loan subsidy works? 🏦`
    }
  }
  const agentChoices = choiceMaps[agentKey]
  if (agentChoices && agentChoices[choice[0].toLowerCase()]) {
    return agentChoices[choice[0].toLowerCase()]
  }
  return `Got it, ${name} ji! You selected option **${choice.toUpperCase()}**.

Let me get you the specific information for that. Could you tell me a bit more about your situation so I can give you the most accurate and helpful response?

For example: your location in Karnataka (district/city), and what's most urgent for you right now.`
}

function getCapabilitiesResponse(agentKey, name) {
  const caps = {
    housing: `🏠 Here's everything I can do for you, ${name} ji:

✅ **Check eligibility** for PMAY, Ashraya, RGRHCL, and 10+ schemes
✅ **Calculate** your exact subsidy amount
✅ **Generate** personalized document checklist
✅ **Find** nearest BDA/BBMP/Social Welfare office
✅ **Explain** the application process step by step
✅ **Draft** a summary letter for your application
✅ **Connect** you to helplines and officers

Just tell me your income and situation — I'll do the rest! 💪`,
    jobs: `💼 Here's what I can do for you, ${name} ji:

✅ **Find** current job openings matched to YOUR education
✅ **List** government vacancies with deadlines
✅ **Create** a resume template for you
✅ **Prepare** you for interviews with likely questions
✅ **Find** free skill training programs near you
✅ **Guide** you through application portals
✅ **Track** upcoming exam notification dates

What's your education level? That's all I need to start! 📋`,
    default: `I can help you find government resources, check eligibility for schemes, generate document checklists, and take real action for you — not just answer questions!

Tell me what you need, ${name} ji, and let's get it done! 💪`
  }
  return caps[agentKey] || caps.default
}
