import { useState, useEffect, useCallback } from 'react';
import { FirebaseService } from '../firebase';
import { SCHEMES } from './schemesData';
import ApplySchemeModal from './ApplySchemeModal';

const STATUS_CONFIG = {
  applied:        { label: 'Applied ✅',      bg: '#DCFCE7', color: '#166534', dot: '#22C55E' },
  ready_to_apply: { label: 'Ready to Apply',  bg: '#DBEAFE', color: '#1D4ED8', dot: '#3B82F6' },
  draft:          { label: 'Draft',           bg: '#FEF3C7', color: '#92400E', dot: '#F59E0B' },
};

export default function ApplicationsScreen({ user }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [activeApp, setActiveApp]       = useState(null); // full app object
  const [expandedId, setExpandedId]     = useState(null);

  const loadApps = useCallback(async () => {
    setLoading(true);
    const uid = user?.id || 'guest';

    // Always load from localStorage first (instant)
    const local = JSON.parse(localStorage.getItem(`nc_applications_${uid}`) || '[]');
    if (local.length > 0) {
      local.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      setApplications(local);
      setLoading(false); // show immediately, merge Firebase in background
    }

    // Merge Firebase with 3-second timeout (non-blocking if localStorage had data)
    try {
      const remote = await Promise.race([
        FirebaseService.getUserApplications(uid),
        new Promise(res => setTimeout(() => res(null), 3000)),
      ]);
      if (remote && remote.length > 0) {
        const remoteIds = new Set(remote.map(r => r.id));
        const localOnly = local.filter(l => !remoteIds.has(l.id));
        const merged = [...remote, ...localOnly];
        merged.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        localStorage.setItem(`nc_applications_${uid}`, JSON.stringify(merged));
        setApplications(merged);
      }
    } catch { /* Firebase unavailable — local is fine */ }

    setLoading(false);
  }, [user]);

  useEffect(() => { loadApps(); }, [loadApps]);

  const statusCfg = (status) => STATUS_CONFIG[status] || STATUS_CONFIG.draft;

  if (loading) return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <div style={{ fontSize: 32, marginBottom: 12, animation: 'spin 1s linear infinite', display: 'inline-block' }}>⚙️</div>
      <div style={{ color: '#64748B', fontSize: 14 }}>Loading your applications...</div>
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ background: '#F1F5F9', minHeight: '100%' }}>

      {/* ── Header Banner ───────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #003087, #2563EB)',
        color: 'white', padding: '1.25rem 1.25rem 2.5rem',
      }}>
        <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>My Applications</h2>
        <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.8 }}>
          {applications.length === 0
            ? 'No applications yet — chat with an AI Agent to start!'
            : `${applications.filter(a => a.status === 'applied').length} applied · ${applications.length} total saved`}
        </p>
      </div>

      {/* ── Cards ───────────────────────────────── */}
      <div style={{ padding: '0 1rem 6rem', marginTop: -20 }}>

        {applications.length === 0 ? (
          <div style={{
            background: 'white', borderRadius: 20, padding: '2.5rem 1.5rem',
            textAlign: 'center', boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            <h3 style={{ margin: '0 0 8px', color: '#1A1A2E' }}>No applications yet</h3>
            <p style={{ color: '#64748B', fontSize: 13, margin: 0, lineHeight: 1.6 }}>
              Talk to an AI Agent, find a scheme you're eligible for, and tap
              <strong> Apply Now</strong> to start your application.
            </p>
          </div>
        ) : (
          applications.map(app => {
            const scheme  = SCHEMES[app.schemeId] || {};
            const cfg     = statusCfg(app.status);
            const isOpen  = expandedId === app.id;
            const docsOk  = app.documentsReady || 0;
            const docsAll = app.totalDocuments  || 1;
            const pct     = Math.round((docsOk / docsAll) * 100);
            const dateStr = app.appliedAt
              ? new Date(app.appliedAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
              : app.createdAt
              ? new Date(app.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
              : '—';

            return (
              <div key={app.id} style={{
                background: 'white', borderRadius: 18,
                marginBottom: 14,
                boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
                border: `1px solid ${app.agentColor || '#003087'}22`,
                overflow: 'hidden',
              }}>
                {/* Card Top */}
                <div
                  style={{
                    padding: '14px 16px',
                    borderLeft: `4px solid ${app.agentColor || '#003087'}`,
                    cursor: 'pointer',
                  }}
                  onClick={() => setExpandedId(isOpen ? null : app.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', marginBottom: 3 }}>
                        {app.schemeEmoji || scheme.emoji || '📋'} {app.schemeName}
                      </div>
                      <div style={{ fontSize: 11, color: '#94A3B8' }}>
                        {app.status === 'applied' ? `Applied: ${dateStr}` : `Saved: ${dateStr}`}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
                      <div style={{
                        background: cfg.bg, color: cfg.color,
                        padding: '3px 10px', borderRadius: 20,
                        fontSize: 11, fontWeight: 700,
                        display: 'flex', alignItems: 'center', gap: 4,
                      }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.dot }} />
                        {cfg.label}
                      </div>
                      <div style={{ fontSize: 11, color: '#94A3B8' }}>
                        {isOpen ? '▲ collapse' : '▼ details'}
                      </div>
                    </div>
                  </div>

                  {/* Benefit */}
                  {(app.benefit || scheme.benefit) && (
                    <div style={{
                      fontSize: 12, fontWeight: 600, color: app.agentColor || '#2563EB',
                      marginTop: 6,
                    }}>
                      💰 {app.benefit || scheme.benefit}
                    </div>
                  )}

                  {/* Document progress */}
                  <div style={{ marginTop: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748B', marginBottom: 3 }}>
                      <span>Documents</span>
                      <span style={{ fontWeight: 600 }}>{docsOk}/{docsAll} ready</span>
                    </div>
                    <div style={{ height: 5, background: '#F1F5F9', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${pct}%`,
                        background: pct === 100 ? '#22C55E' : (app.agentColor || '#2563EB'),
                        borderRadius: 3, transition: 'width 0.5s',
                      }} />
                    </div>
                  </div>
                </div>

                {/* Expanded Detail */}
                {isOpen && (
                  <div style={{ padding: '0 16px 14px', borderTop: '1px solid #F1F5F9' }}>

                    {/* Pre-filled fields summary */}
                    {app.formData && Object.keys(app.formData).length > 0 && (
                      <div style={{ marginTop: 12, marginBottom: 12 }}>
                        <div style={{
                          fontSize: 11, fontWeight: 700, color: '#475569',
                          textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8,
                        }}>
                          📝 Submitted Details
                        </div>
                        {Object.entries(scheme.fillableFields || app.formData)
                          .slice(0, 6)
                          .map(([k, label]) => app.formData[k] ? (
                            <div key={k} style={{
                              display: 'flex', justifyContent: 'space-between',
                              padding: '4px 0', borderBottom: '1px solid #F8FAFC',
                              fontSize: 12,
                            }}>
                              <span style={{ color: '#64748B' }}>
                                {typeof label === 'string' && label.length < 20 ? label : k}
                              </span>
                              <span style={{ fontWeight: 600, color: '#0F172A', maxWidth: '55%', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {app.formData[k]}
                              </span>
                            </div>
                          ) : null)
                        }
                      </div>
                    )}

                    {/* AI Analysis (if saved) */}
                    {app.aiAnalysis && (
                      <div style={{
                        background: `${app.agentColor || '#2563EB'}08`,
                        border: `1px solid ${app.agentColor || '#2563EB'}30`,
                        borderRadius: 10, padding: '10px 12px', marginBottom: 12,
                      }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: app.agentColor || '#2563EB', marginBottom: 6 }}>
                          🤖 AI Eligibility Analysis
                        </div>
                        <div style={{ fontSize: 11, color: '#374151', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                          {app.aiAnalysis}
                        </div>
                      </div>
                    )}

                    {/* Checklist summary */}
                    {app.checklist && app.checklist.length > 0 && (
                      <div style={{ marginBottom: 12 }}>
                        <div style={{
                          fontSize: 11, fontWeight: 700, color: '#475569',
                          textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6,
                        }}>
                          📎 Document Checklist
                        </div>
                        {app.checklist.map((doc, i) => (
                          <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                            <span>{doc.checked ? '✅' : '⬜'}</span>
                            <span style={{ fontSize: 12, color: doc.checked ? '#16A34A' : '#64748B' }}>{doc.label}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Action buttons */}
                    <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                      {app.status !== 'applied' && (
                        <button
                          onClick={() => setActiveApp(app)}
                          style={{
                            flex: 2, background: app.agentColor || '#003087', color: 'white',
                            border: 'none', padding: '10px', borderRadius: 10,
                            fontWeight: 700, fontSize: 13, cursor: 'pointer',
                            boxShadow: `0 4px 12px ${app.agentColor || '#003087'}40`,
                          }}
                        >
                          🚀 Continue & Apply →
                        </button>
                      )}
                      {app.status === 'applied' && (
                        <a
                          href={app.applyUrl || scheme.applyUrl}
                          target="_blank" rel="noopener"
                          style={{
                            flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center',
                            gap: 6, background: '#16A34A', color: 'white',
                            textDecoration: 'none', padding: '10px', borderRadius: 10,
                            fontWeight: 700, fontSize: 13,
                          }}
                        >
                          🌐 Track on Portal ↗
                        </a>
                      )}
                      <a
                        href={`tel:${(app.helpline || scheme.helpline || '').replace(/[^0-9]/g, '')}`}
                        style={{
                          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                          textDecoration: 'none', background: '#F1F5F9', color: '#334155',
                          padding: '10px', borderRadius: 10, fontWeight: 600, fontSize: 13,
                        }}
                      >
                        📞
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ── ReApply Modal ─────────────────── */}
      {activeApp && (
        <ApplySchemeModal
          schemeId={activeApp.schemeId}
          existingApp={activeApp}
          onClose={() => { setActiveApp(null); loadApps(); }}
          agentColor={activeApp.agentColor || '#003087'}
          user={user}
        />
      )}
    </div>
  );
}
