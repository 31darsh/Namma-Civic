export const SCHEMES = {

  // ── HOUSING ─────────────────────────────────────────────────────
  pmay_urban: {
    id: 'pmay_urban',
    name: 'PMAY Urban — Credit Linked Subsidy',
    category: 'housing',
    emoji: '🏠',
    benefit: '₹2,67,280 interest subsidy on home loan',
    eligibility: 'Annual income below ₹18 Lakh, no pucca house',
    deadline: 'Rolling applications',
    portalUrl: 'https://pmaymis.gov.in',
    applyUrl: 'https://pmaymis.gov.in/open/find_by_city.aspx',
    helplineUrl: 'tel:18001116163',
    helpline: '1800-11-6163',
    steps: [
      'Visit pmaymis.gov.in → Click "Citizen Assessment"',
      'Select your category (EWS/LIG/MIG)',
      'Enter Aadhaar number for OTP verification',
      'Fill in income and property details',
      'Submit and note down your Application Number',
      'Apply for home loan at empanelled bank with PMAY certificate'
    ],
    documents: ['Aadhaar Card', 'PAN Card', 'Income Certificate',
                 'Bank Statement (6 months)', 'Property documents/Agreement',
                 'Passport photo (2 copies)'],
    digiLockerDocs: ['Aadhaar Card', 'PAN Card'],
    apiSetuAvailable: true,
    fillableFields: { name:'Full Name', aadhaar:'Aadhaar Number',
                      pan:'PAN Number', income:'Annual Income',
                      mobile:'Mobile Number', city:'City', state:'Karnataka' }
  },

  pmay_gramin: {
    id: 'pmay_gramin',
    name: 'PMAY Gramin — Free Rural Housing',
    category: 'housing',
    emoji: '🏘️',
    benefit: '₹1,20,000 construction grant (Plains) / ₹1,30,000 (Hills)',
    eligibility: 'Rural BPL families, no pucca house, name in SECC list',
    deadline: 'Apply at Gram Panchayat anytime',
    portalUrl: 'https://pmayg.gov.in',
    applyUrl: 'https://pmayg.gov.in/netiay/home.aspx',
    helplineUrl: 'tel:18001116446',
    helpline: '1800-11-6446',
    steps: [
      'Check if your name is in SECC-2011 list at pmayg.gov.in',
      'Visit your Gram Panchayat office with documents',
      'Get Form filled by Panchayat Secretary',
      'Aadhaar OTP verification done on spot',
      'Bank account linked for direct transfer',
      'Construction begins after approval (3-6 weeks)'
    ],
    documents: ['Aadhaar Card', 'BPL Ration Card', 'Bank Passbook',
                 'Land documents (if applicable)', 'SECC registration proof'],
    digiLockerDocs: ['Aadhaar Card', 'BPL Ration Card'],
    fillableFields: { name:'Full Name', aadhaar:'Aadhaar Number',
                      village:'Village', block:'Block/Taluk', district:'District' }
  },

  karnataka_ashraya: {
    id: 'karnataka_ashraya',
    name: 'Karnataka Ashraya Scheme',
    category: 'housing',
    emoji: '🏡',
    benefit: 'Free site (30x40 ft) + ₹5,00,000 construction grant',
    eligibility: 'BPL families, no house/site in Karnataka, income below ₹32,000/year',
    deadline: 'Applications open — check district office',
    portalUrl: 'https://sevasindhu.karnataka.gov.in',
    applyUrl: 'https://sevasindhu.karnataka.gov.in/Sevasindhu/English',
    helplineUrl: 'tel:08022259146',
    helpline: '080-22259146',
    steps: [
      'Visit nearest Ashraya Help Centre or Seva Sindhu Kendra',
      'Get application form (Form-1) from Social Welfare Dept',
      'Fill form and attach all documents',
      'Submit to Assistant Director, Social Welfare',
      'Field survey conducted by govt officer',
      'Approval and site allotment within 90 days'
    ],
    documents: ['Aadhaar Card', 'BPL Ration Card', 'Income Certificate',
                 'Caste Certificate (SC/ST priority)',
                 'Declaration of no house/land', 'Passport photos (4)'],
    digiLockerDocs: ['Aadhaar Card', 'Income Certificate', 'Caste Certificate'],
    fillableFields: { name:'Full Name', aadhaar:'Aadhaar Number',
                      income:'Annual Income', caste:'Caste Category',
                      district:'District', taluk:'Taluk' }
  },

  // ── BUSINESS & FUNDING ──────────────────────────────────────────
  mudra_shishu: {
    id: 'mudra_shishu',
    name: 'PM Mudra Loan — Shishu',
    category: 'funding',
    emoji: '💰',
    benefit: 'Loan up to ₹50,000 — No collateral required',
    eligibility: 'Any Indian citizen starting/running micro business',
    deadline: 'Rolling — apply anytime at any bank',
    portalUrl: 'https://www.mudra.org.in',
    applyUrl: 'https://www.jansamarth.in/home',
    helplineUrl: 'tel:18001801111',
    helpline: '1800-180-1111',
    steps: [
      'Register business on udyamregistration.gov.in (FREE, 10 mins)',
      'Apply online at jansamarth.in — unified loan portal',
      'Approach nearest PSU bank / MFI / NBFC',
      'Submit form + documents + Udyam certificate',
      'Bank verifies and processes in 7-15 working days',
      'Amount credited to your bank account'
    ],
    documents: ['Aadhaar Card', 'PAN Card', 'Udyam Registration Certificate',
                 'Bank Account Passbook', 'Business address proof',
                 'Passport photos (2)', 'Quotation of equipment (if buying)'],
    digiLockerDocs: ['Aadhaar Card', 'PAN Card'],
    fillableFields: { name:'Full Name', pan:'PAN Number',
                      business:'Business Name', purpose:'Loan Purpose',
                      amount:'Loan Amount Required', mobile:'Mobile Number' }
  },

  pmegp: {
    id: 'pmegp',
    name: 'PMEGP — Govt Subsidy on Business Loan',
    category: 'funding',
    emoji: '🏭',
    benefit: '15-35% subsidy on project cost (Non-repayable grant!)',
    eligibility: 'Age 18+, min 8th pass for > ₹10L projects. First-time entrepreneur.',
    deadline: 'Applications open on kviconline.gov.in',
    portalUrl: 'https://www.kviconline.gov.in',
    applyUrl: 'https://www.kviconline.gov.in/pmegpeportal/jsp/pmegpindex.jsp',
    helplineUrl: 'tel:18001806763',
    helpline: '1800-180-6763',
    steps: [
      'Register on kviconline.gov.in → PMEGP e-Portal',
      'Fill online application with business plan details',
      'Select implementing agency (KVIC/KVIB/DIC)',
      'Submit Detailed Project Report (DPR)',
      'Interview at implementing agency office',
      'Bank sanctions loan → subsidy deposited in TPA account'
    ],
    documents: ['Aadhaar', 'PAN', '8th/10th Pass certificate',
                 'Special category certificate if applicable',
                 'Detailed Project Report', 'Bank account details',
                 'Site plan / rent agreement'],
    digiLockerDocs: ['Aadhaar Card', 'PAN Card'],
    fillableFields: { name:'Full Name', age:'Age', education:'Education',
                      business:'Business/Project Name',
                      amount:'Project Cost', category:'Special Category' }
  },

  pm_svanidhi: {
    id: 'pm_svanidhi',
    name: 'PM SVANidhi — Street Vendor Loan',
    category: 'funding',
    emoji: '🛒',
    benefit: '₹10,000 → ₹20,000 → ₹50,000 (tiered working capital)',
    eligibility: 'Urban street vendors with vending certificate/letter of recommendation',
    deadline: 'Rolling — apply at pmsvanidhi.mohua.gov.in',
    portalUrl: 'https://pmsvanidhi.mohua.gov.in',
    applyUrl: 'https://pmsvanidhi.mohua.gov.in/Schemes',
    helplineUrl: 'tel:18001800888',
    helpline: '1800-1800-888',
    steps: [
      'Check eligibility at pmsvanidhi.mohua.gov.in',
      'Apply online or through nearest CSC (Common Service Centre)',
      'Upload vending certificate / ULB recommendation letter',
      'Link Aadhaar with bank account',
      'Loan approved in 30 days',
      'Repay on time → automatically eligible for next tier'
    ],
    documents: ['Aadhaar Card', 'Bank Passbook',
                 'Vending Certificate or Letter of Recommendation from ULB',
                 'Passport photo'],
    digiLockerDocs: ['Aadhaar Card'],
    fillableFields: { name:'Full Name', aadhaar:'Aadhaar Number',
                      location:'Vending Location', business:'Type of Business' }
  },

  // ── JOBS ────────────────────────────────────────────────────────
  ncs_job_seeker: {
    id: 'ncs_job_seeker',
    name: 'NCS — National Career Service Registration',
    category: 'jobs',
    emoji: '💼',
    benefit: 'Access to 1 Crore+ job listings, government vacancies, skill programs',
    eligibility: 'Any Indian job seeker',
    deadline: 'Always open',
    portalUrl: 'https://www.ncs.gov.in',
    applyUrl: 'https://www.ncs.gov.in/Jobseeker/Registration',
    helplineUrl: 'tel:18001215526',
    helpline: '1800-121-5526',
    steps: [
      'Go to ncs.gov.in → Register as Job Seeker',
      'Fill profile: education, skills, work experience',
      'Upload resume or use resume builder on portal',
      'Search and apply for jobs matching your profile',
      'Appear for employer interviews',
      'Access free skill training recommendations'
    ],
    documents: ['Aadhaar Card', 'Educational Certificates',
                 'Experience letters (if any)', 'Passport photo'],
    digiLockerDocs: ['Aadhaar Card', 'Educational Certificates'],
    fillableFields: { name:'Full Name', education:'Highest Qualification',
                      skills:'Skills', experience:'Work Experience',
                      location:'Preferred Job Location', mobile:'Mobile' }
  },

  pmkvy: {
    id: 'pmkvy',
    name: 'PMKVY — Free Skill Training + Certificate',
    category: 'jobs',
    emoji: '🎓',
    benefit: 'FREE 3-month skill training + ₹8,000 reward on completion',
    eligibility: 'Indian citizen, Class 5+ pass, age 15-45 years',
    deadline: 'Rolling enrollments at local training centres',
    portalUrl: 'https://www.skillindiadigital.gov.in',
    applyUrl: 'https://www.skillindiadigital.gov.in/courses',
    helplineUrl: 'tel:18001239626',
    helpline: '1800-123-9626',
    steps: [
      'Find nearest training centre at skillindiadigital.gov.in',
      'Register with Aadhaar and mobile OTP',
      'Choose from 300+ skill courses',
      'Enroll — completely FREE including training kit',
      'Complete course and appear for assessment',
      'Get NSQF-certified certificate + placement support'
    ],
    documents: ['Aadhaar Card', 'Educational Certificate',
                 'Passport photo (2)', 'Bank Account details'],
    digiLockerDocs: ['Aadhaar Card'],
    fillableFields: { name:'Full Name', age:'Age', education:'Education Level',
                      course:'Preferred Course/Skill', district:'District' }
  },

  // ── EDUCATION ───────────────────────────────────────────────────
  nsp_prematric: {
    id: 'nsp_prematric',
    name: 'NSP Pre-Matric Scholarship (SC/ST)',
    category: 'education',
    emoji: '📚',
    benefit: '₹150-750/month + Annual grant ₹750-1000',
    eligibility: 'SC/ST students Class 1-10, income below ₹2.5 Lakh/year',
    deadline: '⚠️ Apply by October 31 every year',
    portalUrl: 'https://scholarships.gov.in',
    applyUrl: 'https://scholarships.gov.in/fresh/newstudentregistration',
    helplineUrl: 'tel:01123381303',
    helpline: '011-23381303',
    steps: [
      'Register at scholarships.gov.in → New Registration',
      'Select State: Karnataka, Scholarship type: Pre-Matric',
      'Enter Aadhaar for verification',
      'Fill student and parent details',
      'Upload documents',
      'Submit before October 31 deadline'
    ],
    documents: ['Aadhaar (student)', 'Aadhaar (parent/guardian)',
                 'Caste Certificate', 'Income Certificate (below ₹2.5L)',
                 'Previous year marksheet',
                 'Bank account in student/parent name',
                 'School bonafide certificate'],
    digiLockerDocs: ['Aadhaar Card', 'Caste Certificate', 'Income Certificate'],
    fillableFields: { studentName:'Student Full Name', dob:'Date of Birth',
                      parentName:"Parent's Name", income:'Family Income',
                      school:'School Name', class:'Current Class',
                      caste:'Caste Category', aadhaar:'Student Aadhaar' }
  },

  // ── FAMILY ──────────────────────────────────────────────────────
  sandhya_suraksha: {
    id: 'sandhya_suraksha',
    name: 'Karnataka Sandhya Suraksha — Widow Pension',
    category: 'family',
    emoji: '💛',
    benefit: '₹800/month direct to bank account',
    eligibility: 'Widows, 18+ years, Karnataka resident, income below ₹20,000/year',
    deadline: 'Apply at Taluk Social Welfare Office anytime',
    portalUrl: 'https://sevasindhu.karnataka.gov.in',
    applyUrl: 'https://sevasindhu.karnataka.gov.in/Sevasindhu/English',
    helplineUrl: 'tel:08022032800',
    helpline: '080-22032800',
    steps: [
      'Visit nearest Taluk Social Welfare Office',
      'Get Form No. 1 for Sandhya Suraksha',
      'Fill form with help of officer if needed',
      'Attach all documents and submit',
      'Officer makes home visit for verification',
      'Pension starts within 30-60 days of approval'
    ],
    documents: ['Aadhaar Card', 'Husband Death Certificate',
                 'Income Certificate (Taluk office)',
                 'Karnataka Domicile Certificate',
                 'Bank Passbook', 'Passport photos (2)',
                 'Ration Card'],
    digiLockerDocs: ['Aadhaar Card', 'Death Certificate'],
    fillableFields: { name:'Your Full Name', aadhaar:'Aadhaar Number',
                      husbandName:'Late Husband Name', dod:"Husband's Death Date",
                      income:'Annual Income', district:'District', taluk:'Taluk' }
  }
}

export const SCHEME_CATEGORIES = {
  housing: Object.values(SCHEMES).filter(s => s.category === 'housing'),
  funding: Object.values(SCHEMES).filter(s => s.category === 'funding'),
  jobs: Object.values(SCHEMES).filter(s => s.category === 'jobs'),
  education: Object.values(SCHEMES).filter(s => s.category === 'education'),
  family: Object.values(SCHEMES).filter(s => s.category === 'family')
}
