import { useState, useRef } from 'react';
import HomeScreen from './HomeScreen';
import AgentChatScreen from './AgentChatScreen';
import ApplicationsScreen from './ApplicationsScreen';
import ProfileScreen from './ProfileScreen';
import SettingsScreen from './SettingsScreen';
import NotificationPanel from './NotificationPanel';
import ApplySchemeModal from './ApplySchemeModal';

export default function CitizenShell({ user }) {
  const [activeTab, setActiveTab] = useState('home');
  const [activeAgent, setActiveAgent] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [globalScheme, setGlobalScheme] = useState(null);
  const mainRef = useRef(null);

  function onOpenAgentChat(categoryKey) {
    setActiveAgent(categoryKey || 'housing');
    setActiveTab('chat');
  }

  function onApplyScheme(schemeId) {
    setGlobalScheme(schemeId);
  }

  const renderScreen = () => {
    switch(activeTab) {
      case 'home': return <HomeScreen user={user} onOpenAgentChat={onOpenAgentChat} />;
      case 'chat': 
        return <AgentChatScreen 
                  user={user} 
                  agentKey={activeAgent} 
                  onClose={() => { setActiveAgent(null); setActiveTab('home'); }} 
                  onOpenAgentChat={onOpenAgentChat} 
               />;
      case 'applications': return <ApplicationsScreen user={user} />;
      case 'profile': return <ProfileScreen user={user} />;
      case 'settings': return <SettingsScreen user={user} />;
      default: return <HomeScreen user={user} onOpenAgentChat={onOpenAgentChat} />;
    }
  };

  const NAV_TABS = [
    { id: 'home', icon: '🏠', label: 'Home' },
    { id: 'chat', icon: '💬', label: 'Chat' },
    { id: 'applications', icon: '📋', label: 'My Apps' },
    { id: 'profile', icon: '👤', label: 'Profile' },
    { id: 'settings', icon: '⚙️', label: 'Settings' },
  ];

  return (
    <div className="citizen-app-root">
      <div className="citizen-container">
        
        {/* ── FROZEN TOP HEADER ─────────────────────── */}
        <header className="shell-header">
          <div className="shell-header-left">
            <div className="shell-logo">
              <svg viewBox="0 0 100 100" width="22" height="22">
                <circle cx="50" cy="50" r="45" fill="#003087" />
                <path d="M30,65 L50,30 L70,65 Z" fill="#FF9933" opacity="0.9"/>
                <circle cx="50" cy="52" r="8" fill="white"/>
              </svg>
            </div>
            <span className="shell-title">Namma Civic</span>
          </div>
          <div className="shell-header-center">
            {activeTab === 'chat' && activeAgent
              ? '💬 AI Chat'
              : NAV_TABS.find(t => t.id === activeTab)?.label || 'Home'}
          </div>
          <div className="shell-header-right">
            {/* 🔔 Bell Button */}
            <button 
              className={`bell-btn ${showNotifications ? 'bell-active' : ''}`}
              onClick={() => setShowNotifications(s => !s)}
              title="Smart Notifications"
            >
              🔔
              <span className="red-dot" />
            </button>
            <div className="user-avatar-mini" onClick={() => setActiveTab('profile')}>
              {user?.name ? user.name.charAt(0).toUpperCase() : 'C'}
            </div>
          </div>
        </header>

        {/* ── MAIN CONTENT ──────────────────────────── */}
        <main className={`shell-main ${activeTab === 'chat' ? 'chat-mode' : ''}`} ref={mainRef}>
          {renderScreen()}
        </main>

        {/* ── FROZEN BOTTOM NAV ─────────────────────── */}
        <nav className="shell-bottom-nav">
          {NAV_TABS.map(tab => (
            <button 
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id !== 'chat') setActiveAgent(null);
                // Scroll to top of main on every tab switch
                setTimeout(() => mainRef.current?.scrollTo({ top: 0, behavior: 'instant' }), 10);
              }}
            >
              <span className="nav-icon">{tab.icon}</span>
              {activeTab === tab.id && <span className="nav-label">{tab.label}</span>}
              {activeTab === tab.id && <div className="nav-indicator" />}
            </button>
          ))}
        </nav>

        {/* ── NOTIFICATION PANEL (z:8000+) ─────────── */}
        {showNotifications && (
          <NotificationPanel
            user={user}
            onClose={() => setShowNotifications(false)}
            onOpenAgentChat={onOpenAgentChat}
            onApplyScheme={onApplyScheme}
          />
        )}

        {/* ── GLOBAL APPLY MODAL (from notifications) ── */}
        {globalScheme && (
          <ApplySchemeModal
            schemeId={globalScheme}
            agentColor="#003087"
            user={user}
            onClose={() => setGlobalScheme(null)}
          />
        )}

      </div>

      <style>{`
        .citizen-app-root {
          display: flex;
          justify-content: center;
          align-items: flex-start;
          min-height: 100vh;
          background: #000;
        }
        .citizen-container {
          width: 100%;
          max-width: 430px;
          height: 100vh;
          position: relative;
          background: #F1F5F9;
          overflow: hidden;
          box-shadow: 0 0 100px rgba(0,0,0,0.5);
        }
        .shell-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.65rem 1rem;
          background: rgba(255,255,255,0.96);
          border-bottom: 1px solid #E2E8F0;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          max-width: 430px;
          margin: 0 auto;
          z-index: 100;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 1px 16px rgba(0,0,0,0.08);
          height: 56px;
          box-sizing: border-box;
        }
        .shell-header-left  { display: flex; align-items: center; gap: 8px; flex: 1; }
        .shell-logo { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
        .shell-title { font-weight: 800; font-size: 1rem; background: linear-gradient(135deg,#003087,#FF9933); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; letter-spacing:-0.3px; }
        .shell-header-center { flex: 1; text-align: center; font-weight: 700; font-size: 1rem; color: #1A1A2E; }
        .shell-header-right  { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex: 1; }
        
        .bell-btn {
          position: relative; font-size: 1.3rem; padding: 4px;
          background: none; border: none; cursor: pointer;
          border-radius: 50%; transition: background 0.2s;
        }
        .bell-btn:hover, .bell-btn.bell-active { background: #FEF3C7; }
        .bell-btn.bell-active { animation: bell-ring 0.4s ease; }
        @keyframes bell-ring {
          0%,100% { transform: rotate(0); }
          20%      { transform: rotate(-15deg); }
          40%      { transform: rotate(15deg); }
          60%      { transform: rotate(-10deg); }
          80%      { transform: rotate(10deg); }
        }
        .red-dot {
          position: absolute; top: 2px; right: 2px;
          width: 9px; height: 9px;
          background: #EF4444; border-radius: 50%;
          border: 2px solid white;
          animation: pulse-dot 2s ease-in-out infinite;
        }
        @keyframes pulse-dot {
          0%,100% { transform: scale(1); }
          50%     { transform: scale(1.3); }
        }
        
        .user-avatar-mini {
          width: 32px; height: 32px; border-radius: 50%;
          background: linear-gradient(135deg,#003087,#2563EB);
          color: white; display: flex; align-items: center; justify-content: center;
          font-weight: 800; font-size: 0.9rem; cursor: pointer;
          box-shadow: 0 2px 8px rgba(0,48,135,0.3);
        }

        .shell-main {
          flex: 1;
          background: #F1F5F9;
          padding-top: 56px;   /* exact header height */
          padding-bottom: 68px; /* exact nav height */
          height: 100vh;
          overflow-y: auto;
          overflow-x: hidden;
          box-sizing: border-box;
          /* Visible thin scrollbar */
          scrollbar-width: thin;
          scrollbar-color: rgba(0,48,135,0.2) transparent;
        }
        .shell-main::-webkit-scrollbar { width: 4px; }
        .shell-main::-webkit-scrollbar-track { background: transparent; }
        .shell-main::-webkit-scrollbar-thumb {
          background: rgba(0,48,135,0.2);
          border-radius: 4px;
        }
        /* In chat mode, no scrollbar (AgentChatScreen handles its own scroll) */
        .shell-main.chat-mode {
          overflow: hidden;
          padding: 0;
          padding-top: 56px;
          padding-bottom: 68px;
        }

        .shell-bottom-nav {
          position: fixed;
          bottom: 0; left: 0; right: 0;
          width: 100%; max-width: 430px;
          margin: 0 auto;
          background: rgba(255,255,255,0.97);
          display: flex; justify-content: space-around;
          padding: 0.4rem 0;
          border-top: 1px solid #E2E8F0;
          padding-bottom: env(safe-area-inset-bottom, 0.4rem);
          z-index: 100;
          box-shadow: 0 -2px 16px rgba(0,0,0,0.07);
          backdrop-filter: blur(16px);
          height: 60px; box-sizing: border-box;
        }

        .nav-tab {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; padding: 0.3rem 0.5rem;
          min-width: 56px; position: relative;
          color: #94A3B8; background: none; border: none; cursor: pointer;
          transition: color 0.2s;
        }
        .nav-tab.active { color: #003087; }
        .nav-icon {
          font-size: 1.2rem; margin-bottom: 1px;
          filter: grayscale(1); opacity: 0.55;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .nav-tab.active .nav-icon {
          filter: none; opacity: 1;
          transform: translateY(-3px) scale(1.15);
        }
        .nav-label { font-size: 0.65rem; font-weight: 700; animation: fadeIn 0.2s; }
        .nav-indicator {
          position: absolute; bottom: 0;
          width: 18px; height: 3px;
          background: #FF9933; border-radius: 3px;
          animation: slideUp 0.2s;
        }
        @keyframes fadeIn  { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { transform: translateY(4px) } to { transform: translateY(0) } }
      `}</style>
    </div>
  );
}
