import { useState, useEffect } from 'react'
import { SCHEMES } from './schemesData'

// ── AI-powered scheme eligibility checker ────────────────────────
async function getAINotifications(user) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  if (!apiKey || !user) return []

  const prompt = `You are a Government Scheme Eligibility AI for Karnataka, India.

Citizen Profile:
- Name: ${user.name || 'Unknown'}
- Income: ${user.income || 'Not specified'}
- Category: ${user.category || user.caste || 'General'}
- Location: ${user.city || user.district || 'Karnataka'}
- Occupation: ${user.occupation || 'Not specified'}
- Family status: ${user.familyStatus || 'Not specified'}

Available schemes: PMAY Urban (home loan subsidy), PMAY Gramin (rural housing grant), Karnataka Ashraya (free site + grant), PM Mudra Loan (business loan), PMEGP (business subsidy), PM SVANidhi (street vendor loan), PMKVY (free skill training), NSP Pre-Matric Scholarship, Sandhya Suraksha (widow pension).

Return EXACTLY 3 notifications as JSON array, no other text:
[
  {"schemeId": "pmay_urban", "title": "You may be eligible!", "message": "Short reason why", "urgency": "high/medium/low", "action": "apply/check/explore"},
  ...
]

Pick schemes most likely relevant to this citizen profile. Use urgency: "high" for deadlines soon or strong match.`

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
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    const jsonMatch = text.match(/\[[\s\S]*\]/)
    if (jsonMatch) return JSON.parse(jsonMatch[0])
    return []
  } catch {
    return []
  }
}

// Static fallback notifications (always works offline)
const STATIC_NOTIFICATIONS = [
  {
    schemeId: 'pmay_urban',
    title: '🏠 Home Loan Subsidy Available',
    message: 'PMAY Urban offers up to ₹2.67 Lakh interest subsidy. Thousands of Karnataka families have already applied.',
    urgency: 'high',
    action: 'apply',
    isNew: true,
  },
  {
    schemeId: 'mudra_shishu',
    title: '💰 Free Business Loan — No Collateral',
    message: 'PM Mudra Shishu gives up to ₹50,000 instantly for starting or growing any small business.',
    urgency: 'medium',
    action: 'check',
    isNew: true,
  },
  {
    schemeId: 'pmkvy',
    title: '🎓 Free Skill Training + ₹8,000 Reward',
    message: 'PMKVY 4.0 is open in your district. Enroll FREE in 300+ courses and get certified by NSQF.',
    urgency: 'medium',
    action: 'explore',
    isNew: false,
  },
  {
    schemeId: 'pm_svanidhi',
    title: '🛒 Street Vendors: ₹10,000 Working Capital',
    message: 'PM SVANidhi working capital loan — no guarantor needed. Apply via CSC centre today.',
    urgency: 'low',
    action: 'apply',
    isNew: false,
  },
]

const URGENCY_COLORS = {
  high: { bg: '#FEF2F2', border: '#FCA5A5', badge: '#DC2626', text: '#991B1B' },
  medium: { bg: '#FFFBEB', border: '#FCD34D', badge: '#D97706', text: '#92400E' },
  low: { bg: '#F0FDF4', border: '#86EFAC', badge: '#16A34A', text: '#166534' },
}

export default function NotificationPanel({ user, onClose, onOpenAgentChat, onApplyScheme }) {
  const [notifications, setNotifications] = useState(STATIC_NOTIFICATIONS)
  const [loading, setLoading] = useState(true)
  const [dismissed, setDismissed] = useState(() =>
    JSON.parse(localStorage.getItem('nc_dismissed_notifs') || '[]')
  )

  useEffect(() => {
    async function loadAINotifications() {
      const aiNotifs = await getAINotifications(user)
      if (aiNotifs.length > 0) {
        const enriched = aiNotifs.map(n => ({
          ...n,
          isNew: true,
          // Map title/message to scheme data if missing
          schemeName: SCHEMES[n.schemeId]?.name || n.schemeId,
          schemeEmoji: SCHEMES[n.schemeId]?.emoji || '📋',
        }))
        setNotifications(enriched)
      }
      setLoading(false)
    }
    loadAINotifications()
    setTimeout(() => setLoading(false), 5000) // Max wait
  }, [user])

  function dismiss(idx) {
    const newDismissed = [...dismissed, idx]
    setDismissed(newDismissed)
    localStorage.setItem('nc_dismissed_notifs', JSON.stringify(newDismissed))
  }

  const visible = notifications.filter((_, i) => !dismissed.includes(i))

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)',
          zIndex: 8000, backdropFilter: 'blur(2px)',
        }}
      />

      {/* Panel */}
      <div style={{
        position: 'absolute',
        top: 56,
        right: 0,
        width: 'min(340px, calc(100vw - 16px))',
        maxHeight: 'calc(100vh - 130px)',
        background: 'white',
        borderRadius: '0 0 0 20px',
        zIndex: 8500,
        display: 'flex', flexDirection: 'column',
        boxShadow: '-4px 8px 40px rgba(0,0,0,0.2)',
        overflow: 'hidden',
        animation: 'slideDownPanel 0.25s cubic-bezier(0.16,1,0.3,1)',
      }}>
        <style>{`
          @keyframes slideDownPanel {
            from { opacity: 0; transform: translateY(-12px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        {/* Header */}
        <div style={{
          padding: '14px 16px 10px',
          background: 'linear-gradient(135deg, #1e3a5f, #003087)',
          color: 'white', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800 }}>🔔 Smart Alerts</div>
              <div style={{ fontSize: 11, opacity: 0.8, marginTop: 2 }}>
                AI-matched schemes for you · {visible.length} new
              </div>
            </div>
            <button onClick={onClose} style={{
              background: 'rgba(255,255,255,0.15)', border: 'none',
              borderRadius: '50%', width: 28, height: 28, color: 'white',
              fontSize: 14, cursor: 'pointer',
            }}>✕</button>
          </div>
        </div>

        {/* Scrollable notifications */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px' }}>
          {loading && (
            <div style={{
              padding: '16px', textAlign: 'center', color: '#94A3B8', fontSize: 13,
            }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>🤖</div>
              AI is checking your eligibility...
            </div>
          )}

          {!loading && visible.length === 0 && (
            <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>✅</div>
              All caught up! Check back tomorrow.
            </div>
          )}

          {visible.map((notif, i) => {
            const scheme = SCHEMES[notif.schemeId]
            const colors = URGENCY_COLORS[notif.urgency] || URGENCY_COLORS.low
            return (
              <div key={i} style={{
                background: colors.bg,
                border: `1px solid ${colors.border}`,
                borderRadius: 14, padding: '12px', marginBottom: 10,
                position: 'relative',
              }}>
                {/* Urgency badge */}
                <div style={{
                  position: 'absolute', top: 10, right: 10,
                  background: colors.badge, color: 'white',
                  fontSize: 9, fontWeight: 700, padding: '2px 7px',
                  borderRadius: 10, textTransform: 'uppercase',
                }}>
                  {notif.urgency === 'high' ? '🔥 Hot' : notif.urgency === 'medium' ? '⚡ New' : '✓ Info'}
                </div>

                <div style={{ paddingRight: 50 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', marginBottom: 4 }}>
                    {notif.title || `${scheme?.emoji || '📋'} ${scheme?.name || notif.schemeId}`}
                  </div>
                  <div style={{ fontSize: 12, color: colors.text, lineHeight: 1.5, marginBottom: 10 }}>
                    {notif.message}
                  </div>

                  {scheme && (
                    <div style={{
                      background: 'rgba(255,255,255,0.7)', borderRadius: 8,
                      padding: '6px 10px', marginBottom: 10, fontSize: 11,
                      color: '#374151', fontWeight: 600,
                    }}>
                      💰 {scheme.benefit}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    onClick={() => { onApplyScheme(notif.schemeId); onClose(); }}
                    style={{
                      flex: 1, padding: '7px 0',
                      background: colors.badge, color: 'white',
                      border: 'none', borderRadius: 8,
                      fontSize: 11, fontWeight: 700, cursor: 'pointer',
                    }}
                  >
                    🚀 Apply Now
                  </button>
                  <button
                    onClick={() => { onOpenAgentChat('housing'); onClose(); }}
                    style={{
                      flex: 1, padding: '7px 0',
                      background: 'white', color: colors.badge,
                      border: `1.5px solid ${colors.badge}`,
                      borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: 'pointer',
                    }}
                  >
                    🤖 Ask AI Agent
                  </button>
                  <button
                    onClick={() => dismiss(notifications.indexOf(notif))}
                    style={{
                      padding: '7px 8px',
                      background: 'rgba(0,0,0,0.05)', color: '#94A3B8',
                      border: 'none', borderRadius: 8,
                      fontSize: 11, cursor: 'pointer',
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            )
          })}

          {/* Latest Schemes to explore */}
          <div style={{
            marginTop: 6, paddingTop: 12,
            borderTop: '1px solid #F1F5F9',
          }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
              Browse All Schemes
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {Object.values(SCHEMES).map(scheme => (
                <button key={scheme.id}
                  onClick={() => { onApplyScheme(scheme.id); onClose(); }}
                  style={{
                    background: '#F8FAFC', border: '1px solid #E2E8F0',
                    borderRadius: 8, padding: '5px 8px',
                    fontSize: 11, cursor: 'pointer', color: '#475569',
                    fontWeight: 600,
                  }}>
                  {scheme.emoji} {scheme.name.split('—')[0].trim()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
