import { useState } from 'react';
import { FirebaseService } from '../firebase';

export default function ProfileScreen({ user }) {
  const [editing, setEditing] = useState(null); // which field is being edited
  const [values, setValues] = useState({
    name:     user?.name     || '',
    lang:     user?.lang     || 'English',
    area:     user?.area     || '',
    district: user?.district || user?.dist || '',
    income:   user?.income   || '',
    caste:    user?.caste    || user?.category || '',
    occupation: user?.occupation || '',
    aadhaar:  user?.aadhaar  || '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  const handleLogout = () => {
    if (confirm('Are you sure you want to sign out?')) {
      localStorage.removeItem('nc_session');
      window.location.reload();
    }
  };

  const getChatCount = () => {
    try {
      let total = 0;
      ['housing','jobs','funding','education','family','library','business','emergency'].forEach(k => {
        const msgs = JSON.parse(localStorage.getItem(`nc_agent_chat_${user?.id}_${k}`) || '[]');
        total += msgs.filter(m => m.sender === 'user').length;
      });
      return total;
    } catch { return 0; }
  };

  const getAppsCount = () => {
    try {
      return JSON.parse(localStorage.getItem(`nc_applications_${user?.id}`) || '[]').length;
    } catch { return 0; }
  };

  async function saveField(field) {
    setSaving(true);
    const updated = { ...user, ...values };
    // Save to localStorage session
    const session = JSON.parse(localStorage.getItem('nc_session') || '{}');
    const newSession = { ...session, ...values };
    localStorage.setItem('nc_session', JSON.stringify(newSession));
    // Save to Firebase
    await FirebaseService.saveUserProfile(user?.id || 'guest', updated);
    setSaving(false);
    setSaved(true);
    setEditing(null);
    setTimeout(() => setSaved(false), 2000);
  }

  const FIELDS = [
    { key: 'name',       label: 'Full Name',    icon: '👤', type: 'text',   placeholder: 'Your full name' },
    { key: 'mobile',     label: 'Mobile',       icon: '📱', type: 'tel',    readonly: true, note: '🔒 Contact support to update mobile' },
    { key: 'lang',       label: 'Language',     icon: '🌐', type: 'select', options: ['English','Kannada','Hindi','Tamil','Telugu','Urdu'] },
    { key: 'district',   label: 'District',     icon: '📍', type: 'text',   placeholder: 'e.g. Bengaluru Urban' },
    { key: 'area',       label: 'Area/Taluk',   icon: '🏘️', type: 'text',   placeholder: 'e.g. Whitefield' },
    { key: 'income',     label: 'Annual Income',icon: '💰', type: 'text',   placeholder: 'e.g. 120000' },
    { key: 'caste',      label: 'Category',     icon: '📋', type: 'select', options: ['General','OBC','SC','ST','Minority'] },
    { key: 'occupation', label: 'Occupation',   icon: '💼', type: 'text',   placeholder: 'e.g. Farmer, Student' },
    { key: 'aadhaar',    label: 'Aadhaar',      icon: '🪪', type: 'text',   placeholder: 'XXXX XXXX XXXX', masked: true },
  ];

  const displayValue = (f) => {
    if (f.key === 'mobile') return `+91 ${user?.phone || ''}`;
    if (f.key === 'aadhaar') {
      const v = values[f.key] || '';
      if (!v) return 'Not provided';
      return 'XXXX XXXX ' + (v.slice(-4) || '1234');
    }
    return values[f.key] || 'Not provided';
  };

  return (
    <div className="profile-screen animate-fade-in">

      {/* ── Hero Banner ─────────────────────────── */}
      <div className="profile-top">
        <div className="avatar-wrapper">
          <div className="avatar-large">
            {values.name ? values.name.charAt(0).toUpperCase() : 'C'}
          </div>
          <div className="avatar-ring" />
        </div>
        <h2>{values.name || 'Citizen'}</h2>
        <p className="location-text">📍 {values.district || 'Karnataka'}, India</p>
        <p className="member-text">
          Member since {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
        </p>

        <div className="stats-row">
          <div className="stat-box"><strong>{getChatCount()}</strong><span>Chats</span></div>
          <div className="stat-box"><strong>{getAppsCount()}</strong><span>Applied</span></div>
          <div className="stat-box"><strong>{user?.cats?.length || 0}</strong><span>Interests</span></div>
        </div>
      </div>

      {/* ── Saved Toast ─────────────────────────── */}
      {saved && (
        <div style={{
          position: 'fixed', top: 66, left: '50%', transform: 'translateX(-50%)',
          background: '#22C55E', color: 'white', padding: '8px 20px',
          borderRadius: 20, fontSize: 13, fontWeight: 700, zIndex: 999,
          boxShadow: '0 4px 16px rgba(34,197,94,0.4)',
          animation: 'fadeIn 0.3s',
        }}>
          ✅ Profile updated!
        </div>
      )}

      <div className="profile-content">

        {/* ── Personal Information Card ────────── */}
        <div className="profile-card">
          <div className="card-header-row">
            <span style={{ fontWeight: 700, fontSize: 15, color: '#0F172A' }}>Personal Information</span>
            <span style={{ fontSize: 11, color: '#94A3B8' }}>Tap ✏️ to edit</span>
          </div>

          {FIELDS.map(f => (
            <div key={f.key} className="info-row">
              <div className="info-label-col">
                <span className="field-icon">{f.icon}</span>
                <span className="info-label">{f.label}</span>
              </div>

              {editing === f.key && !f.readonly ? (
                <div className="edit-inline">
                  {f.type === 'select' ? (
                    <select
                      value={values[f.key] || ''}
                      onChange={e => setValues(p => ({ ...p, [f.key]: e.target.value }))}
                      className="edit-input"
                      autoFocus
                    >
                      {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type={f.type}
                      value={values[f.key] || ''}
                      onChange={e => setValues(p => ({ ...p, [f.key]: e.target.value }))}
                      placeholder={f.placeholder}
                      className="edit-input"
                      autoFocus
                    />
                  )}
                  <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                    <button className="save-btn" onClick={() => saveField(f.key)} disabled={saving}>
                      {saving ? '…' : '✓ Save'}
                    </button>
                    <button className="cancel-btn" onClick={() => setEditing(null)}>✕</button>
                  </div>
                </div>
              ) : (
                <div className="info-value-row">
                  <span className="info-value">{displayValue(f)}</span>
                  {f.readonly ? (
                    <span className="lock-icon" title={f.note}>🔒</span>
                  ) : (
                    <button className="edit-pencil" onClick={() => setEditing(f.key)}>✏️</button>
                  )}
                </div>
              )}

              {f.readonly && editing === null && (
                <div style={{ width: '100%', marginTop: 2, paddingLeft: 28 }}>
                  <span style={{ fontSize: 10, color: '#94A3B8' }}>{f.note}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* ── Interests Card ───────────────────── */}
        {user?.cats?.length > 0 && (
          <div className="profile-card">
            <div className="card-header-row">
              <span style={{ fontWeight: 700, fontSize: 15, color: '#0F172A' }}>My Interests</span>
            </div>
            <div className="interests-grid">
              {user.cats.map(c => (
                <span key={c} className="interest-chip"># {c.toUpperCase()}</span>
              ))}
            </div>
          </div>
        )}

        {/* ── WhatsApp Banner ──────────────────── */}
        <div className="whatsapp-banner"
          onClick={() => window.open('https://wa.me/919876543210?text=Hi%20Namma%20Civic!', '_blank')}>
          <div className="wa-icon">💬</div>
          <div className="wa-text">
            <h4>Chat on WhatsApp</h4>
            <p>Connect with Namma Civic on WhatsApp for offline support.</p>
          </div>
          <div className="wa-arrow">→</div>
        </div>

        <button className="btn-logout" onClick={handleLogout}>Sign Out</button>
      </div>

      <style>{`
        .profile-top {
          background: linear-gradient(160deg, #003087 0%, #2563EB 60%, #1e40af 100%);
          color: white; padding: 2.5rem 1.5rem 1.5rem;
          display: flex; flex-direction: column; align-items: center; text-align: center;
        }
        .avatar-wrapper { position: relative; margin-bottom: 0.75rem; }
        .avatar-large {
          width: 76px; height: 76px; background: rgba(255,255,255,0.95);
          color: #003087; border-radius: 50%; display: flex; align-items: center;
          justify-content: center; font-size: 2.2rem; font-weight: 800;
          box-shadow: 0 4px 20px rgba(0,0,0,0.25);
        }
        .avatar-ring {
          position: absolute; inset: -4px; border-radius: 50%;
          border: 2px solid rgba(255,153,51,0.6); pointer-events: none;
        }
        .profile-top h2 { margin: 0 0 0.2rem; font-size: 1.4rem; font-weight: 800; }
        .location-text { margin: 0 0 0.15rem; font-size: 0.85rem; opacity: 0.85; }
        .member-text   { margin: 0; font-size: 0.75rem; opacity: 0.65; }
        .stats-row {
          display: flex; gap: 1.5rem; margin-top: 1.25rem;
          background: rgba(255,255,255,0.12); padding: 0.8rem 1.5rem;
          border-radius: 16px; backdrop-filter: blur(10px);
        }
        .stat-box { display: flex; flex-direction: column; align-items: center; }
        .stat-box strong { font-size: 1.3rem; font-weight: 800; }
        .stat-box span   { font-size: 0.7rem; opacity: 0.75; margin-top: 1px; }

        .profile-content { padding: 1rem; display: flex; flex-direction: column; gap: 0.9rem; }
        .profile-card {
          background: white; border-radius: 16px; padding: 1rem 1.1rem;
          box-shadow: 0 1px 6px rgba(0,0,0,0.06); border: 1px solid #F1F5F9;
        }
        .card-header-row {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 0.8rem; padding-bottom: 0.6rem;
          border-bottom: 1px solid #F1F5F9;
        }
        .info-row {
          display: flex; flex-wrap: wrap; align-items: center;
          padding: 7px 0; border-bottom: 1px solid #F8FAFC;
          gap: 4px;
        }
        .info-row:last-child { border-bottom: none; }
        .info-label-col { display: flex; align-items: center; gap: 6px; flex: 0 0 42%; }
        .field-icon { font-size: 0.9rem; }
        .info-label { font-size: 12px; color: #64748B; font-weight: 600; }
        .info-value-row {
          flex: 1; display: flex; justify-content: flex-end; align-items: center; gap: 8px;
        }
        .info-value { font-size: 13px; color: #1A1A2E; font-weight: 500; text-align: right; }
        .edit-pencil {
          background: none; border: none; cursor: pointer;
          font-size: 12px; opacity: 0.5; padding: 2px 4px;
          border-radius: 4px; transition: opacity 0.2s;
        }
        .edit-pencil:hover { opacity: 1; background: #F1F5F9; }
        .lock-icon { font-size: 11px; opacity: 0.4; }

        .edit-inline { width: 100%; padding-top: 4px; }
        .edit-input {
          width: 100%; padding: 7px 10px; border: 1.5px solid #2563EB;
          border-radius: 8px; font-size: 13px; outline: none;
          font-family: inherit; box-sizing: border-box;
          background: #EFF6FF;
        }
        .save-btn {
          background: #2563EB; color: white; border: none;
          border-radius: 6px; padding: 4px 12px; font-size: 12px;
          font-weight: 700; cursor: pointer;
        }
        .cancel-btn {
          background: #F1F5F9; color: #64748B; border: none;
          border-radius: 6px; padding: 4px 8px; font-size: 12px;
          cursor: pointer;
        }

        .interests-grid { display: flex; flex-wrap: wrap; gap: 8px; }
        .interest-chip {
          background: #EFF6FF; padding: 0.3rem 0.7rem; border-radius: 8px;
          font-size: 0.75rem; font-weight: 600; color: #2563EB;
          border: 1px solid #BFDBFE;
        }
        .whatsapp-banner {
          background: linear-gradient(135deg, #25D366, #128C7E); color: white;
          padding: 1rem; border-radius: 16px;
          display: flex; align-items: center; gap: 1rem;
          box-shadow: 0 4px 15px rgba(37,211,102,0.3); cursor: pointer;
        }
        .wa-icon { font-size: 2rem; }
        .wa-text h4 { margin: 0 0 0.2rem; font-size: 0.95rem; }
        .wa-text p  { margin: 0; font-size: 0.75rem; opacity: 0.9; line-height: 1.4; }
        .wa-arrow   { font-size: 1.5rem; font-weight: bold; margin-left: auto; }
        .btn-logout {
          padding: 0.9rem; border: 1.5px solid #EF4444; color: #EF4444;
          border-radius: 12px; font-weight: 700; background: transparent;
          width: 100%; cursor: pointer; font-size: 14px;
        }
        @keyframes fadeIn { from { opacity:0; transform:translateX(-50%) translateY(-8px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
      `}</style>
    </div>
  );
}
