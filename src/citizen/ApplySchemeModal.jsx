import { useState } from 'react'
import { FirebaseService } from '../firebase'
import { SCHEMES } from './schemesData'

// Wraps any async fn with a max timeout — prevents UI from ever getting stuck
function withTimeout(promise, ms = 5000) {
  return Promise.race([
    promise,
    new Promise(resolve => setTimeout(() => resolve(null), ms))
  ])
}

// ── AI Document Analysis via Gemini ─────────────────────────────
async function analyzeApplicationWithAI(scheme, formData, checklist) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  if (!apiKey) return null

  const docsReady = checklist.filter(c => c.checked).map(c => c.label)
  const docsMissing = checklist.filter(c => !c.checked).map(c => c.label)
  const filledFields = Object.entries(formData).filter(([,v]) => v).map(([k,v]) => `${k}: ${v}`).join(', ')

  const prompt = `You are a Government Scheme Application Advisor for Karnataka, India.
A citizen has started an application for: "${scheme.name}"
Scheme benefit: ${scheme.benefit}
Eligibility: ${scheme.eligibility}

Citizen's details provided: ${filledFields || 'Not filled yet'}
Documents marked as ready: ${docsReady.join(', ') || 'None yet'}
Documents still needed: ${docsMissing.join(', ') || 'All ready!'}

Give a SHORT (4-5 lines) analysis:
1. Likelihood of approval based on details provided (High/Medium/Low)
2. Most critical missing document (if any)
3. One specific action they should take TODAY to move this forward
4. One common rejection reason to avoid for this scheme

Be direct, practical, and encouraging. Use bullet points.`

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      }
    )
    const data = await res.json()
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || null
  } catch {
    return null
  }
}

export default function ApplySchemeModal({ schemeId, onClose, agentColor, user, existingApp }) {
  const scheme = SCHEMES[schemeId]

  // ── Determine initial state from existingApp ("Continue & Apply") ─────────
  const getInitialStep = () => {
    if (!existingApp) return 1
    // If they've already saved, go straight to step 4 (Apply summary)
    if (existingApp.status === 'ready_to_apply') return 4
    // Otherwise resume at documents step (they've filled the form)
    if (existingApp.formData && Object.values(existingApp.formData).some(v => v)) return 3
    return 2
  }

  const getInitialFormData = () => {
    // Build base from user profile
    const profile = {
      name:        user?.name        || '',
      mobile:      user?.phone       || user?.mobile  || '',
      district:    user?.district    || user?.dist    || '',
      taluk:       user?.taluk       || user?.area    || '',
      village:     user?.village     || '',
      block:       user?.block       || user?.taluk   || user?.area || '',
      income:      user?.income      || '',
      aadhaar:     user?.aadhaar     || '',
      pan:         user?.pan         || '',
      caste:       user?.caste       || user?.category || '',
      occupation:  user?.occupation  || '',
      city:        user?.city        || user?.district || user?.dist || '',
      state:       'Karnataka',
      bankAccount: user?.bankAccount || '',
      ifsc:        user?.ifsc        || '',
    }
    const schemeFields = Object.fromEntries(
      Object.keys(scheme?.fillableFields || {}).map(k => [k, profile[k] || ''])
    )
    const base = { ...profile, ...schemeFields }
    // Overlay saved formData on top (saved data wins over profile defaults)
    if (existingApp?.formData) return { ...base, ...existingApp.formData }
    return base
  }

  const getInitialChecklist = () => {
    if (existingApp?.checklist?.length > 0) return existingApp.checklist
    return (scheme?.documents || []).map(d => ({ label: d, checked: false }))
  }

  const [step, setStep] = useState(getInitialStep)
  const [formData, setFormData] = useState(getInitialFormData)
  const [checklist, setChecklist] = useState(getInitialChecklist)
  const [applicationId, setApplicationId] = useState(existingApp?.id || null)
  const [saving, setSaving] = useState(false)
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(existingApp?.status === 'applied' || false)
  const [aiAnalysis, setAiAnalysis] = useState(existingApp?.aiAnalysis || null)
  const [analyzingAI, setAnalyzingAI] = useState(false)
  const [uploadedDocs, setUploadedDocs] = useState({}) // { docLabel: [File, ...] }

  if (!scheme) return null
  const color = agentColor || '#2563EB'
  const docsReady = checklist.filter(c => c.checked).length

  async function saveApplication() {
    setSaving(true)
    const uid = user?.id || 'guest'
    const lsKey = `nc_applications_${uid}`
    const appData = {
      schemeId,
      schemeName: scheme.name,
      schemeEmoji: scheme.emoji,
      schemeCategory: scheme.category,
      agentColor: color,
      formData,
      checklist,
      documentsReady: docsReady,
      totalDocuments: checklist.length,
      status: 'ready_to_apply',
      portalUrl: scheme.portalUrl,
      applyUrl: scheme.applyUrl,
      helpline: scheme.helpline,
      benefit: scheme.benefit,
      createdAt: new Date().toISOString(),
    }

    // Save to localStorage immediately (never blocks)
    let savedId = applicationId
    if (!savedId) {
      savedId = `local_${Date.now()}`
      const existing = JSON.parse(localStorage.getItem(lsKey) || '[]')
      existing.unshift({ id: savedId, userId: uid, ...appData,
        uploadedDocNames: Object.fromEntries(
          Object.entries(uploadedDocs).map(([label, files]) => [label, files.map(f => f.name)])
        )
      })
      localStorage.setItem(lsKey, JSON.stringify(existing))
      setApplicationId(savedId)
    } else {
      // Update existing record in localStorage
      const existing = JSON.parse(localStorage.getItem(lsKey) || '[]')
      const idx = existing.findIndex(a => a.id === savedId)
      if (idx >= 0) existing[idx] = { ...existing[idx], ...appData }
      else existing.unshift({ id: savedId, userId: uid, ...appData })
      localStorage.setItem(lsKey, JSON.stringify(existing))
    }

    setSaving(false)

    // ✅ Navigate to step 4 IMMEDIATELY — don't wait for AI
    setStep(4)

    // Run AI analysis in background (5s timeout so it never blocks)
    setAnalyzingAI(true)
    withTimeout(analyzeApplicationWithAI(scheme, formData, checklist), 5000).then(analysis => {
      if (analysis) setAiAnalysis(analysis)
      setAnalyzingAI(false)
    })

    // Also try Firebase in background (don't block on it)
    withTimeout(
      FirebaseService.saveApplication(uid, {
        ...appData,
        uploadedDocNames: Object.fromEntries(
          Object.entries(uploadedDocs).map(([label, files]) => [label, files.map(f => f.name)])
        ),
      }),
      4000
    ).then(fbId => {
      if (fbId && fbId !== savedId) {
        // Update localStorage with real Firebase ID
        const existing = JSON.parse(localStorage.getItem(lsKey) || '[]')
        const idx = existing.findIndex(a => a.id === savedId)
        if (idx >= 0) existing[idx].id = fbId
        localStorage.setItem(lsKey, JSON.stringify(existing))
        setApplicationId(fbId)
      }
    })
  }

  async function markAsApplied() {
    setApplying(true)
    const uid   = user?.id || 'guest'
    const appId = applicationId
    const lsKey = `nc_applications_${uid}`

    // ── Step 1: Write to localStorage IMMEDIATELY (synchronous, never blocks) ──
    const existing = JSON.parse(localStorage.getItem(lsKey) || '[]')
    const idx = existing.findIndex(a => a.id === appId)
    const record = {
      id: appId || `local_${Date.now()}`,
      userId: uid,
      schemeId,
      schemeName: scheme.name,
      schemeEmoji: scheme.emoji,
      schemeCategory: scheme.category,
      agentColor: color,
      formData,
      checklist,
      documentsReady: docsReady,
      totalDocuments: checklist.length,
      status: 'applied',
      benefit: scheme.benefit,
      portalUrl: scheme.portalUrl,
      applyUrl: scheme.applyUrl,
      helpline: scheme.helpline,
      aiAnalysis,
      appliedAt: new Date().toISOString(),
      createdAt: existing[idx]?.createdAt || new Date().toISOString(),
    }
    if (idx >= 0) {
      existing[idx] = { ...existing[idx], ...record }
    } else {
      existing.unshift(record)
    }
    localStorage.setItem(lsKey, JSON.stringify(existing))

    // ── Step 2: Update UI immediately (don't wait for network) ──
    setApplying(false)
    setApplied(true)

    // ── Step 3: Sync to Firebase in background (4s timeout, never blocks) ──
    if (appId) {
      withTimeout(
        FirebaseService.updateApplicationStatus(appId, 'applied', 'Submitted via Namma Civic'),
        4000
      ).catch(() => { /* Firebase unavailable — localStorage is the source of truth */ })
    }
  }

  const STEPS = ['Overview', 'Pre-fill', 'Documents', 'Apply']

  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: 'rgba(0,0,0,0.65)',
      display: 'flex', alignItems: 'flex-end',
      zIndex: 9000,
      backdropFilter: 'blur(6px)',
    }} onClick={e => e.target === e.currentTarget && onClose()}>

      <div style={{
        background: 'white',
        borderRadius: '24px 24px 0 0',
        width: '100%',
        maxWidth: 430,
        margin: '0 auto',
        maxHeight: '88vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 -20px 80px rgba(0,0,0,0.4)',
        overflow: 'hidden',
      }}>

        {/* ── DRAG HANDLE ─────────────────────────────── */}
        <div style={{ width: 40, height: 4, background: '#CBD5E1', borderRadius: 2, margin: '10px auto 0', flexShrink: 0 }} />

        {/* ── STICKY MODAL HEADER ─────────────────────── */}
        <div style={{
          padding: '12px 16px 10px',
          borderBottom: `3px solid ${color}`,
          background: `${color}08`,
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 10, color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3 }}>
                Apply for Scheme
              </div>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', lineHeight: 1.2, marginBottom: 3 }}>
                {scheme.emoji} {scheme.name}
              </div>
              <div style={{ fontSize: 12, color: color, fontWeight: 600 }}>
                💰 {scheme.benefit}
              </div>
            </div>
            <button onClick={onClose} style={{
              background: '#F1F5F9', border: 'none', borderRadius: '50%',
              width: 30, height: 30, fontSize: 14, cursor: 'pointer', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>✕</button>
          </div>

          {/* Step Progress */}
          <div style={{ display: 'flex', gap: 3, marginTop: 10 }}>
            {STEPS.map((s, i) => (
              <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                <div style={{
                  height: 3, borderRadius: 2, marginBottom: 3,
                  background: i < step ? color : i === step - 1 ? color : '#E2E8F0',
                  opacity: i === step - 1 ? 1 : i < step ? 0.4 : 1,
                  transition: 'all 0.3s',
                }} />
                <div style={{
                  fontSize: 9, fontWeight: i === step - 1 ? 700 : 400,
                  color: i === step - 1 ? color : '#94A3B8',
                }}>{s}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SCROLLABLE CONTENT ──────────────────────── */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px 0', WebkitOverflowScrolling: 'touch' }}>

          {/* STEP 1: OVERVIEW */}
          {step === 1 && (
            <div>
              <InfoRow label="Eligibility" value={scheme.eligibility} color={color} />
              <InfoRow label="Deadline" value={scheme.deadline} color={color} />
              <InfoRow label="Helpline" value={scheme.helpline} color={color} isPhone />

              <div style={{ marginTop: 14, marginBottom: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: '#1A1A2E' }}>
                  📋 How to Apply — Step by Step:
                </div>
                {scheme.steps.map((s, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                    <div style={{
                      minWidth: 22, height: 22, borderRadius: '50%',
                      background: `${color}18`, color, fontSize: 10,
                      fontWeight: 700, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', flexShrink: 0,
                    }}>{i + 1}</div>
                    <div style={{ fontSize: 12.5, lineHeight: 1.5, color: '#374151', paddingTop: 2 }}>{s}</div>
                  </div>
                ))}
              </div>

              <a href={scheme.portalUrl} target="_blank" rel="noopener"
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  background: `${color}08`, border: `1px solid ${color}30`,
                  borderRadius: 10, padding: '10px 12px', marginBottom: 14,
                  textDecoration: 'none', color,
                }}>
                <span style={{ fontSize: 20 }}>🌐</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>Official Portal</div>
                  <div style={{ fontSize: 10, opacity: 0.8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {scheme.portalUrl}
                  </div>
                </div>
                <span style={{ fontSize: 16 }}>↗</span>
              </a>
            </div>
          )}

          {/* STEP 2: PRE-FILL FORM */}
          {step === 2 && (
            <div>
              <div style={{
                background: `${color}08`, borderRadius: 10, padding: '8px 12px',
                marginBottom: 14, fontSize: 12, color: '#374151',
              }}>
                💡 Your details are pre-filled where possible. Fill any gaps — saved for future use.
              </div>

              {Object.entries(scheme.fillableFields).map(([key, label]) => (
                <div key={key} style={{ marginBottom: 12 }}>
                  <label style={{
                    fontSize: 11, fontWeight: 700, color: '#64748B',
                    display: 'block', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5,
                  }}>{label} *</label>
                  <input
                    value={formData[key] || ''}
                    onChange={e => setFormData(p => ({ ...p, [key]: e.target.value }))}
                    placeholder={`Enter ${label.toLowerCase()}`}
                    style={{
                      width: '100%', padding: '10px 12px',
                      border: `1.5px solid ${formData[key] ? color : '#E2E8F0'}`,
                      borderRadius: 10, fontSize: 14, outline: 'none',
                      boxSizing: 'border-box', transition: 'border-color 0.2s',
                      fontFamily: 'inherit', background: formData[key] ? `${color}04` : 'white',
                    }}
                  />
                </div>
              ))}

              {scheme.digiLockerDocs && (
                <a href="https://www.digilocker.gov.in" target="_blank" rel="noopener"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    background: '#EFF6FF', border: '1px solid #BFDBFE',
                    borderRadius: 10, padding: '10px 12px', marginBottom: 14,
                    textDecoration: 'none', color: '#1D4ED8',
                  }}>
                  <span style={{ fontSize: 20 }}>🔐</span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700 }}>DigiLocker</div>
                    <div style={{ fontSize: 11 }}>Get verified {scheme.digiLockerDocs.join(', ')} instantly</div>
                  </div>
                  <span style={{ marginLeft: 'auto' }}>↗</span>
                </a>
              )}

              {/* ── DOCUMENT UPLOAD SECTION ── */}
              <div style={{
                background: '#F8FAFC', borderRadius: 12,
                padding: '12px', marginBottom: 14,
                border: '1.5px dashed #CBD5E1',
              }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 10 }}>
                  📎 Attach Documents (Optional — saves to your profile)
                </div>
                {(scheme.documents || []).map((docLabel) => {
                  const docFiles = uploadedDocs[docLabel] || []
                  return (
                    <div key={docLabel} style={{ marginBottom: 10 }}>
                      <div style={{ fontSize: 11, color: '#64748B', marginBottom: 4, fontWeight: 600 }}>
                        {docLabel}
                      </div>
                      <label style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        background: docFiles.length > 0 ? `${color}10` : 'white',
                        border: `1.5px ${docFiles.length > 0 ? 'solid' : 'dashed'} ${docFiles.length > 0 ? color : '#CBD5E1'}`,
                        borderRadius: 8, padding: '7px 10px', cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}>
                        <input
                          type="file"
                          multiple
                          accept="image/*,.pdf,.jpg,.png"
                          style={{ display: 'none' }}
                          onChange={e => {
                            const files = Array.from(e.target.files)
                            setUploadedDocs(prev => ({ ...prev, [docLabel]: [...(prev[docLabel] || []), ...files] }))
                          }}
                        />
                        <span style={{ fontSize: 16 }}>{docFiles.length > 0 ? '✅' : '📷'}</span>
                        <span style={{ fontSize: 11, color: docFiles.length > 0 ? color : '#94A3B8', fontWeight: 600 }}>
                          {docFiles.length > 0 ? `${docFiles.length} file(s) attached` : 'Tap to attach photo or PDF'}
                        </span>
                        {docFiles.length === 0 && (
                          <span style={{ marginLeft: 'auto', fontSize: 10, color: '#94A3B8' }}>Camera / Files</span>
                        )}
                      </label>
                      {docFiles.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                          {docFiles.map((f, fi) => (
                            <div key={fi} style={{
                              background: `${color}15`, color, fontSize: 10,
                              padding: '3px 8px', borderRadius: 12, fontWeight: 600,
                              display: 'flex', alignItems: 'center', gap: 4,
                            }}>
                              📄 {f.name.length > 18 ? f.name.slice(0, 15) + '...' : f.name}
                              <button onClick={() => setUploadedDocs(prev => ({
                                ...prev,
                                [docLabel]: prev[docLabel].filter((_, i) => i !== fi)
                              }))} style={{
                                background: 'none', border: 'none', cursor: 'pointer',
                                color, fontSize: 11, padding: 0, lineHeight: 1,
                              }}>×</button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 3: DOCUMENT CHECKLIST */}
          {step === 3 && (
            <div>
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10,
              }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>Documents Needed</div>
                <div style={{
                  background: docsReady === checklist.length ? '#22C55E' : color,
                  color: 'white', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700,
                }}>
                  {docsReady}/{checklist.length} Ready
                </div>
              </div>

              <div style={{ background: '#F1F5F9', borderRadius: 10, height: 7, marginBottom: 14 }}>
                <div style={{
                  height: 7, borderRadius: 10, transition: 'width 0.4s',
                  background: `linear-gradient(90deg, ${color}, ${color}BB)`,
                  width: `${checklist.length ? (docsReady / checklist.length) * 100 : 0}%`,
                }} />
              </div>

              {checklist.map((doc, i) => (
                <button key={i} onClick={() => setChecklist(p => p.map(
                  (d, j) => j === i ? { ...d, checked: !d.checked } : d
                ))} style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                  padding: '11px 12px', marginBottom: 7,
                  background: doc.checked ? `${color}10` : '#F8FAFC',
                  border: `1.5px solid ${doc.checked ? color : '#E2E8F0'}`,
                  borderRadius: 10, cursor: 'pointer', textAlign: 'left',
                  transition: 'all 0.2s',
                }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                    background: doc.checked ? color : 'white',
                    border: `2px solid ${doc.checked ? color : '#CBD5E1'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontSize: 13, transition: 'all 0.2s',
                  }}>{doc.checked ? '✓' : ''}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A2E' }}>{doc.label}</div>
                    <div style={{ fontSize: 11, color: doc.checked ? '#22C55E' : '#94A3B8', marginTop: 1 }}>
                      {doc.checked ? '✓ Marked as ready' : 'Tap to mark collected'}
                    </div>
                  </div>
                </button>
              ))}

              <div style={{
                background: `${color}06`, borderRadius: 10, padding: '8px 12px',
                marginTop: 4, fontSize: 11.5, color: '#64748B', lineHeight: 1.5,
              }}>
                💡 <strong>Tip:</strong> Get Income Certificate & Caste Certificate from your Taluk Office first — these take 3-5 days. Other documents you likely already have.
              </div>
            </div>
          )}

          {/* STEP 4: SUMMARY + APPLY */}
          {step === 4 && (
            <div style={{ paddingBottom: 8 }}>

              {/* Header */}
              <div style={{
                textAlign: 'center', padding: '8px 0 14px',
                borderBottom: '1px solid #F1F5F9', marginBottom: 14,
              }}>
                <div style={{ fontSize: 36, marginBottom: 4 }}>
                  {applied ? '🎉' : '📋'}
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, color: '#0F172A' }}>
                  {applied ? 'Application Submitted!' : 'Application Summary'}
                </div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 3 }}>
                  {applied
                    ? 'Saved to My Applications. Visit the portal to complete submission.'
                    : 'Review your details, then tap Apply to submit.'}
                </div>
              </div>

              {/* Application ID */}
              {applicationId && (
                <div style={{
                  background: '#F0FDF4', border: '1px solid #86EFAC',
                  borderRadius: 10, padding: '8px 12px', marginBottom: 12,
                  fontSize: 12, color: '#16A34A', fontWeight: 600,
                  display: 'flex', justifyContent: 'space-between',
                }}>
                  <span>✅ Saved to My Applications</span>
                  <span style={{ fontFamily: 'monospace', letterSpacing: 1 }}>
                    #{applicationId.slice(-8).toUpperCase()}
                  </span>
                </div>
              )}

              {/* AI Eligibility Analysis */}
              {analyzingAI && (
                <div style={{
                  background: `${color}08`, border: `1px solid ${color}30`,
                  borderRadius: 12, padding: '12px 14px', marginBottom: 14,
                }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color, marginBottom: 8 }}>
                    🤖 AI is analyzing your eligibility...
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[0, 1, 2].map(i => (
                      <div key={i} style={{
                        width: 8, height: 8, borderRadius: '50%', background: color,
                        animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                      }} />
                    ))}
                  </div>
                  <style>{`@keyframes bounce { 0%,80%,100%{transform:scale(0)} 40%{transform:scale(1)} }`}</style>
                </div>
              )}

              {aiAnalysis && (
                <div style={{
                  background: `linear-gradient(135deg, ${color}08, ${color}15)`,
                  border: `1.5px solid ${color}40`,
                  borderRadius: 12, padding: '12px 14px', marginBottom: 14,
                }}>
                  <div style={{
                    fontSize: 12, fontWeight: 800, color, marginBottom: 8,
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    🤖 AI Eligibility Analysis
                    <span style={{
                      background: color, color: 'white', fontSize: 9,
                      padding: '2px 6px', borderRadius: 8, fontWeight: 700,
                    }}>GEMINI AI</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#374151', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                    {aiAnalysis}
                  </div>
                </div>
              )}

              {/* Pre-filled Details Summary */}
              <div style={{
                background: '#FAFAFA', border: '1px solid #E2E8F0',
                borderRadius: 12, padding: '12px 14px', marginBottom: 14,
              }}>
                <div style={{
                  fontSize: 11, fontWeight: 700, color: '#475569',
                  marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1,
                  display: 'flex', justifyContent: 'space-between',
                }}>
                  <span>📝 Your Details</span>
                  <span style={{ color: '#94A3B8', textTransform: 'none', fontWeight: 500 }}>
                    Pre-filled from profile
                  </span>
                </div>
                {Object.entries(scheme.fillableFields || {})
                  .map(([k, label]) => (
                    <div key={k} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '6px 0', borderBottom: '1px solid #F1F5F9', gap: 8,
                    }}>
                      <span style={{ fontSize: 12, color: '#64748B', flexShrink: 0 }}>{label}</span>
                      <span style={{
                        fontSize: 12, fontWeight: 600, color: formData[k] ? '#0F172A' : '#CBD5E1',
                        maxWidth: '55%', textAlign: 'right',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {formData[k] || '—'}
                      </span>
                    </div>
                  ))}
              </div>

              {/* Documents Checklist Summary */}
              <div style={{
                background: '#FAFAFA', border: '1px solid #E2E8F0',
                borderRadius: 12, padding: '12px 14px', marginBottom: 14,
              }}>
                <div style={{
                  fontSize: 11, fontWeight: 700, color: '#475569',
                  marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1,
                  display: 'flex', justifyContent: 'space-between',
                }}>
                  <span>📎 Documents</span>
                  <span style={{
                    background: docsReady === checklist.length ? '#22C55E' : color,
                    color: 'white', borderRadius: 20, padding: '2px 8px',
                    fontSize: 10, fontWeight: 700, textTransform: 'none',
                  }}>
                    {docsReady}/{checklist.length} Ready
                  </span>
                </div>
                {checklist.map((doc, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '5px 0', borderBottom: '1px solid #F1F5F9',
                  }}>
                    <span style={{ fontSize: 14 }}>{doc.checked ? '✅' : '⬜'}</span>
                    <span style={{
                      fontSize: 12, color: doc.checked ? '#16A34A' : '#64748B',
                      fontWeight: doc.checked ? 600 : 400,
                      textDecoration: doc.checked ? 'none' : 'none',
                    }}>{doc.label}</span>
                  </div>
                ))}
              </div>

              {/* Scheme Benefit Highlight */}
              <div style={{
                background: `linear-gradient(135deg, ${color}, ${color}CC)`,
                borderRadius: 12, padding: '12px 14px', marginBottom: 14, color: 'white',
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <div style={{ fontSize: 28 }}>{scheme.emoji}</div>
                <div>
                  <div style={{ fontSize: 11, opacity: 0.85, marginBottom: 2 }}>Potential Benefit</div>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>{scheme.benefit}</div>
                </div>
              </div>

              {/* Apply success message */}
              {applied && (
                <div style={{
                  background: '#F0FDF4', border: '2px solid #22C55E',
                  borderRadius: 12, padding: '14px', marginBottom: 14, textAlign: 'center',
                }}>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>✅</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#16A34A', marginBottom: 4 }}>
                    Application Marked as Applied!
                  </div>
                  <div style={{ fontSize: 12, color: '#166534', lineHeight: 1.5 }}>
                    Visit the official portal to complete the online submission.<br />
                    Your application is saved in "My Apps" tab.
                  </div>
                </div>
              )}

              {/* Portal Link */}
              <a href={scheme.applyUrl} target="_blank" rel="noopener" style={{
                display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none',
                background: '#F8FAFC', border: '1px solid #E2E8F0',
                borderRadius: 12, padding: '10px 12px', marginBottom: 8,
              }}>
                <span style={{ fontSize: 20 }}>🌐</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#1A1A2E' }}>Official Portal</div>
                  <div style={{ fontSize: 10, color: '#94A3B8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {scheme.applyUrl}
                  </div>
                </div>
                <span style={{ fontSize: 16, color: color }}>↗</span>
              </a>

              <a href={`tel:${scheme.helpline.replace(/[^0-9]/g, '')}`} style={{
                display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none',
                background: '#F8FAFC', border: '1px solid #E2E8F0',
                borderRadius: 12, padding: '10px 12px', marginBottom: 8,
              }}>
                <span style={{ fontSize: 20 }}>📞</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#1A1A2E' }}>Helpline</div>
                  <div style={{ fontSize: 11, color: '#94A3B8' }}>{scheme.helpline}</div>
                </div>
              </a>

            </div>
          )}
        </div>

        {/* ── FIXED BOTTOM BUTTONS ────────────────────── */}
        <div style={{
          padding: '10px 16px',
          background: 'white',
          borderTop: '1px solid #F1F5F9',
          flexShrink: 0,
        }}>
          {step === 1 && (
            <ActionButton color={color} onClick={() => setStep(2)}>
              Continue — Pre-fill My Details →
            </ActionButton>
          )}
          {step === 2 && (
            <div style={{ display: 'flex', gap: 8 }}>
              <BackButton color={color} onClick={() => setStep(1)} />
              <ActionButton color={color} flex={2} onClick={() => setStep(3)}>
                Next — Check Documents →
              </ActionButton>
            </div>
          )}
          {step === 3 && (
            <div style={{ display: 'flex', gap: 8 }}>
              <BackButton color={color} onClick={() => setStep(2)} />
              <ActionButton color={color} flex={2} onClick={saveApplication} disabled={saving}>
                {saving ? '⏳ Saving...' : '✅ Save & Get AI Analysis →'}
              </ActionButton>
            </div>
          )}
          {step === 4 && !applied && (
            <div style={{ display: 'flex', gap: 8 }}>
              <BackButton color={color} onClick={() => setStep(3)} />
              <ActionButton color={color} flex={2} onClick={markAsApplied} disabled={applying}>
                {applying ? '⏳ Submitting...' : '🚀 Confirm Apply'}
              </ActionButton>
            </div>
          )}
          {step === 4 && applied && (
            <button onClick={onClose} style={{
              width: '100%', background: color, border: 'none', borderRadius: 12,
              padding: '12px', fontSize: 14, color: 'white', cursor: 'pointer',
              fontWeight: 700, boxShadow: `0 4px 14px ${color}40`,
            }}>
              ✅ Done — View in My Apps
            </button>
          )}
        </div>

      </div>
    </div>
  )
}

function InfoRow({ label, value, color, isPhone }) {
  return (
    <div style={{ marginBottom: 10, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
      <span style={{
        fontSize: 10, fontWeight: 700, color, minWidth: 74,
        textTransform: 'uppercase', letterSpacing: 0.5, paddingTop: 2, flexShrink: 0,
      }}>{label}</span>
      {isPhone ? (
        <a href={`tel:${value.replace(/[^0-9]/g, '')}`} style={{
          color, fontWeight: 600, fontSize: 13, textDecoration: 'none',
          borderBottom: `1px dashed ${color}`,
        }}>{value} 📞</a>
      ) : (
        <span style={{ fontSize: 12.5, color: '#374151', lineHeight: 1.4 }}>{value}</span>
      )}
    </div>
  )
}

function ActionButton({ children, color, onClick, flex = 1, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      flex, padding: '12px', border: 'none',
      borderRadius: 12,
      background: disabled ? '#E2E8F0' : `linear-gradient(135deg, ${color}, ${color}CC)`,
      color: 'white', fontWeight: 700, fontSize: 13,
      cursor: disabled ? 'not-allowed' : 'pointer',
      boxShadow: disabled ? 'none' : `0 4px 14px ${color}35`,
      transition: 'all 0.2s',
    }}>{children}</button>
  )
}

function BackButton({ color, onClick }) {
  return (
    <button onClick={onClick} style={{
      flex: 1, padding: '12px', border: `1.5px solid ${color}`,
      borderRadius: 12, background: 'white', color,
      fontWeight: 700, fontSize: 13, cursor: 'pointer',
    }}>← Back</button>
  )
}
