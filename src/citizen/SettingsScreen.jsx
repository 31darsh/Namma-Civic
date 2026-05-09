import { useState } from 'react';

export default function SettingsScreen() {
  const [lang, setLang] = useState('English');
  const [notif, setNotif] = useState(true);

  const langs = ['English', 'ಕನ್ನಡ', 'हिंदी', 'தமிழ்', 'తెలుగు'];

  const cycleLang = () => {
    const idx = langs.indexOf(lang);
    setLang(langs[(idx + 1) % langs.length]);
  };

  return (
    <div className="settings-screen animate-fade-in">
      <div className="content-pad">
        
        <div className="settings-group">
          <h3>PREFERENCES</h3>
          <div className="settings-card">
            <div className="setting-item" onClick={cycleLang}>
              <div className="setting-info">
                <span className="icon">🌐</span>
                <div>
                  <h4>App Language</h4>
                  <p>Change interface language</p>
                </div>
              </div>
              <div className="setting-action text-value">{lang}</div>
            </div>
            
            <div className="setting-item">
              <div className="setting-info">
                <span className="icon">🔔</span>
                <div>
                  <h4>Notifications</h4>
                  <p>Get alerts for new schemes</p>
                </div>
              </div>
              <div className="setting-action">
                <div className={`toggle ${notif ? 'active' : ''}`} onClick={() => setNotif(!notif)}>
                  <div className="toggle-knob"></div>
                </div>
              </div>
            </div>
            
            <div className="setting-item">
              <div className="setting-info">
                <span className="icon">Aa</span>
                <div>
                  <h4>Text Size</h4>
                  <p>Adjust readable text size</p>
                </div>
              </div>
              <div className="setting-action text-value">Medium</div>
            </div>
          </div>
        </div>

        <div className="settings-group">
          <h3>ACCOUNT</h3>
          <div className="settings-card">
            <div className="setting-item">
              <div className="setting-info">
                <span className="icon">🔑</span>
                <h4>Change Password</h4>
              </div>
              <div className="setting-action arrow">→</div>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span className="icon">🛡️</span>
                <h4>Privacy Settings</h4>
              </div>
              <div className="setting-action arrow">→</div>
            </div>
            <div className="setting-item delete">
              <div className="setting-info">
                <span className="icon text-red">🗑️</span>
                <h4 className="text-red">Delete Account</h4>
              </div>
            </div>
          </div>
        </div>

        <div className="settings-group">
          <h3>ABOUT NAMMA CIVIC</h3>
          <div className="settings-card">
            <div className="about-content">
              <div className="app-logo">NC</div>
              <h4>Version 1.0.0 (Hackathon Edition)</h4>
              <p>Built with Google Gemini AI & ADK</p>
              <div className="partners-small">
                <span>Google</span> • <span>DeepStation</span> • <span>NDLI</span> • <span>RIT</span>
              </div>
            </div>
            
            <a href="#/admin" className="btn-admin">
              <span>🌐</span> Open Admin Dashboard
            </a>
          </div>
        </div>

        <div className="settings-group helpline-group">
          <h3>IMPORTANT HELPLINES</h3>
          <div className="settings-card helpline-card">
            <div className="helpline"><span className="icon">📞</span> <strong>Emergency:</strong> 112</div>
            <div className="helpline"><span className="icon">🏥</span> <strong>Ambulance:</strong> 108</div>
            <div className="helpline"><span className="icon">👮</span> <strong>Police:</strong> 100</div>
            <div className="helpline"><span className="icon">🔥</span> <strong>Fire:</strong> 101</div>
            <div className="helpline"><span className="icon">🆘</span> <strong>Women Helpline:</strong> 181</div>
            <div className="helpline"><span className="icon">📋</span> <strong>NDLI Support:</strong> 1800-XXX-XXXX</div>
          </div>
        </div>

      </div>

      <style>{`
        .settings-screen { padding: 1.5rem 0 2rem; }
        .content-pad { padding: 0 1.25rem; }
        
        .settings-group { margin-bottom: 2rem; }
        .settings-group h3 { font-size: 0.8rem; color: var(--nc-text-secondary); margin: 0 0 0.8rem 1rem; letter-spacing: 1px; }
        
        .settings-card { background: white; border-radius: 16px; box-shadow: var(--shadow-sm); overflow: hidden; }
        
        .setting-item { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.25rem; border-bottom: 1px solid var(--nc-border); cursor: pointer; }
        .setting-item:last-child { border-bottom: none; }
        
        .setting-info { display: flex; align-items: center; gap: 12px; }
        .setting-info .icon { font-size: 1.2rem; width: 24px; text-align: center; }
        .setting-info h4 { margin: 0; font-size: 0.95rem; color: var(--nc-text-primary); }
        .setting-info p { margin: 0; font-size: 0.75rem; color: var(--nc-text-secondary); }
        
        .text-value { color: var(--nc-blue); font-weight: 600; font-size: 0.9rem; }
        .arrow { color: var(--nc-text-light); font-weight: bold; }
        
        .toggle { width: 44px; height: 24px; background: var(--nc-border); border-radius: 12px; position: relative; transition: all 0.3s; }
        .toggle.active { background: var(--nc-green); }
        .toggle-knob { width: 20px; height: 20px; background: white; border-radius: 50%; position: absolute; top: 2px; left: 2px; transition: all 0.3s; box-shadow: 0 2px 4px rgba(0,0,0,0.2); }
        .toggle.active .toggle-knob { left: 22px; }

        .text-red { color: var(--nc-error) !important; }

        .about-content { padding: 2rem 1.25rem; text-align: center; display: flex; flex-direction: column; align-items: center; }
        .app-logo { width: 48px; height: 48px; background: var(--nc-gradient); color: white; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.2rem; margin-bottom: 1rem; }
        .about-content h4 { margin: 0 0 0.5rem 0; font-size: 1rem; }
        .about-content p { margin: 0 0 1rem 0; font-size: 0.85rem; color: var(--nc-text-secondary); }
        .partners-small { font-size: 0.75rem; color: var(--nc-text-light); word-spacing: 2px; }
        
        .btn-admin { display: flex; align-items: center; justify-content: center; gap: 8px; background: var(--nc-surface-2); padding: 1rem; border-top: 1px solid var(--nc-border); color: var(--nc-text-primary); font-weight: 600; text-decoration: none; }

        .helpline-card { padding: 1.25rem; display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .helpline { font-size: 0.85rem; display: flex; align-items: center; gap: 6px; }
      `}</style>
    </div>
  );
}
