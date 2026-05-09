import { useState, useEffect } from 'react';
import '../index.css';
import { db } from '../firebase';
import { collection, onSnapshot, query, orderBy, limit, addDoc } from 'firebase/firestore';
import { getSmartReply } from '../citizen/conversationEngine';

export default function NexusDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('orchestration');
  
  const [agentLogs, setAgentLogs] = useState([]);
  const [knowledgeBase, setKnowledgeBase] = useState([]);
  const [citizenProfiles, setCitizenProfiles] = useState([]);
  
  const [metrics, setMetrics] = useState({ citizens: 0, chats: 0, schemes: 0 });
  const [recentCitizenMsgs, setRecentCitizenMsgs] = useState([]);

  useEffect(() => {
    if (!isAuthenticated) return;

    // Load Citizen Profiles
    try {
      const users = JSON.parse(localStorage.getItem('nc_users') || '[]');
      setCitizenProfiles(users);
      setMetrics(prev => ({ ...prev, citizens: users.length }));
    } catch(e) {}

    let unsubChats = () => {};
    let unsubLogs = () => {};
    let unsubKB = () => {};

    if (db) {
      unsubChats = onSnapshot(collection(db, "whatsapp_chats"), (snapshot) => {
        let allMsgs = [];
        snapshot.docs.forEach(doc => {
          const data = doc.data();
          if (data.messages) allMsgs.push(...data.messages.filter(m => m.sender === 'user'));
        });
        setMetrics(prev => ({ ...prev, chats: snapshot.docs.length }));
        allMsgs.sort((a,b) => new Date(a.time) - new Date(b.time));
        setRecentCitizenMsgs(allMsgs.slice(-5));
      });

      unsubLogs = onSnapshot(query(collection(db, "agent_logs"), orderBy("time", "desc"), limit(10)), (snapshot) => {
        const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAgentLogs(logs);
      });

      unsubKB = onSnapshot(query(collection(db, "knowledge_base"), orderBy("timestamp", "desc"), limit(20)), (snapshot) => {
        const kb = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setKnowledgeBase(kb);
        setMetrics(prev => ({ ...prev, schemes: kb.length }));
      });
    }

    return () => { 
      unsubChats(); unsubLogs(); unsubKB();
    };
  }, [isAuthenticated]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginForm.username === 'admin' && loginForm.password === 'admin@123') {
      setIsAuthenticated(true);
    } else {
      alert("Invalid credentials. Try admin / admin@123");
    }
  };

  const seedFirebaseDatabase = async () => {
    if (!confirm("This will upload the smart offline intelligence to Firebase. Proceed?")) return;
    try {
      const mockQueries = [
        { a: 'housing', q: 'below 10000', p: {name: 'Admin'} },
        { a: 'housing', q: 'widow', p: {name: 'Admin'} },
        { a: 'jobs', q: '10th', p: {name: 'Admin'} },
        { a: 'funding', q: 'shop', p: {name: 'Admin'} },
        { a: 'education', q: 'scholarship', p: {name: 'Admin'} },
        { a: 'family', q: 'widow', p: {name: 'Admin'} },
        { a: 'library', q: 'search', p: {name: 'Admin'} },
        { a: 'business', q: 'register', p: {name: 'Admin'} },
        { a: 'emergency', q: 'shelter', p: {name: 'Admin'} },
      ];
      
      let count = 0;
      for (const item of mockQueries) {
        const response = getSmartReply(item.q, item.a, [], item.p);
        await addDoc(collection(db, "knowledge_base"), {
          userQuery: item.q,
          response: response,
          agent: item.a,
          timestamp: new Date().toISOString()
        });
        count++;
      }
      alert(`✅ Successfully seeded ${count} smart records into Firebase!`);
    } catch(e) {
      console.error(e);
      alert("Failed to seed database. Check console.");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-login-screen">
        <div className="login-card">
          <div className="brand-logo animate-pulse"></div>
          <h2>NEXUS Administrator</h2>

          <form onSubmit={handleLogin} autoComplete="off">
            <input
              type="text"
              placeholder="Username"
              value={loginForm.username}
              autoComplete="off"
              spellCheck={false}
              onChange={e => { setLoginError(''); setLoginForm({...loginForm, username: e.target.value}); }}
            />
            <div style={{ position: 'relative', marginBottom: '1rem' }}>
              <input
                type={showPwd ? 'text' : 'password'}
                placeholder="Password"
                value={loginForm.password}
                autoComplete="new-password"
                style={{ width: '100%', paddingRight: 44, marginBottom: 0, boxSizing: 'border-box' }}
                onChange={e => { setLoginError(''); setLoginForm({...loginForm, password: e.target.value}); }}
              />
              <button
                type="button"
                onClick={() => setShowPwd(v => !v)}
                style={{
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#00F0FF', fontSize: 16, padding: 4,
                }}
                title={showPwd ? 'Hide password' : 'Show password'}
              >
                {showPwd ? '🙈' : '👁️'}
              </button>
            </div>

            {loginError && (
              <div style={{
                background: 'rgba(255,60,60,0.15)', border: '1px solid rgba(255,80,80,0.4)',
                borderRadius: 8, padding: '10px 12px', marginBottom: '1rem',
                color: '#FF6B6B', fontSize: 12, textAlign: 'left', lineHeight: 1.5,
              }}>
                ⚠️ {loginError}
              </div>
            )}

            <div style={{
              background: 'rgba(0,240,255,0.08)', border: '1px solid rgba(0,240,255,0.2)',
              borderRadius: 8, padding: '8px 12px', marginBottom: '1rem',
              color: '#94A3B8', fontSize: 11, textAlign: 'left',
            }}>
              🔑 <strong style={{color:'#00F0FF'}}>Demo credentials:</strong><br/>
              Username: <code style={{color:'white'}}>admin</code> &nbsp;|&nbsp;
              Password: <code style={{color:'white'}}>admin@123</code>
            </div>

            <button
              type="button"
              onClick={() => { setLoginForm({ username: 'admin', password: 'admin@123' }); setLoginError(''); }}
              style={{
                width: '100%', padding: '10px', marginBottom: '0.75rem',
                background: 'rgba(0,240,255,0.12)', color: '#00F0FF',
                border: '1px solid rgba(0,240,255,0.3)', borderRadius: 8,
                fontWeight: 600, cursor: 'pointer', fontSize: 13,
              }}
            >
              ⚡ Auto-fill Demo Credentials
            </button>

            <button type="submit">Access Secure Terminal</button>
          </form>
        </div>
        <style>{`
          .admin-login-screen { display: flex; align-items: center; justify-content: center; height: 100vh; background: #0B0E14; font-family: 'Inter', sans-serif; }
          .login-card { background: rgba(20, 22, 30, 0.8); border: 1px solid rgba(0, 240, 255, 0.2); padding: 3rem; border-radius: 16px; text-align: center; width: 370px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
          .login-card .brand-logo { width: 48px; height: 48px; background: #00F0FF; border-radius: 50%; margin: 0 auto 1.5rem; box-shadow: 0 0 20px rgba(0, 240, 255, 0.4); }
          .login-card h2 { color: white; margin-bottom: 2rem; font-weight: 500; font-size: 1.2rem; letter-spacing: 2px; }
          .login-card input { width: 100%; padding: 12px; margin-bottom: 1rem; background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: white; outline: none; transition: border-color 0.3s; box-sizing: border-box; }
          .login-card input:focus { border-color: #00F0FF; }
          .login-card button[type="submit"] { width: 100%; padding: 12px; background: #00F0FF; color: black; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s; }
          .login-card button[type="submit"]:hover { background: white; box-shadow: 0 0 15px rgba(0, 240, 255, 0.5); }
        `}</style>
      </div>
    );
  }

  return (
    <div className="nexus-layout">
      {/* Sidebar */}
      <aside className="glass-panel sidebar">
        <div className="brand">
          <div className="brand-logo animate-pulse"></div>
          <h1>NEXUS</h1>
        </div>
        
        <nav className="nav-menu">
          <div className={`nav-item ${activeTab === 'orchestration' ? 'active' : ''}`} onClick={() => setActiveTab('orchestration')}>🌐 Civic Orchestration</div>
          <div className={`nav-item ${activeTab === 'profiles' ? 'active' : ''}`} onClick={() => setActiveTab('profiles')}>👥 Citizen Profiles</div>
          <div className={`nav-item ${activeTab === 'ndli' ? 'active' : ''}`} onClick={() => setActiveTab('ndli')}>📚 NDLI Knowledge Base</div>
          <div className={`nav-item ${activeTab === 'emergency' ? 'active' : ''}`} onClick={() => setActiveTab('emergency')}>🚑 Emergency Routing</div>
        </nav>

        <div className="system-health">
          <div className="health-indicator">
            <span className="dot pulse-green"></span>
            <span>All Agents Online</span>
          </div>
          <div className="api-status">Live Firebase Sync Active</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content scroll-area">
        <header className="glass-panel topbar">
          <h2>Admin Dashboard</h2>
          <div className="topbar-actions">
            <button className="btn-primary" onClick={seedFirebaseDatabase} style={{marginRight: '1rem', background: '#DB2777'}}>🌱 Seed DB</button>
            <a href="#/" className="btn-primary" style={{textDecoration:'none'}}>👤 Citizen View →</a>
          </div>
        </header>

        {/* METRICS ROW */}
        <div className="metrics-row">
          <div className="metric-card">
            <span className="metric-label">Total Citizens</span>
            <span className="metric-value">{metrics.citizens}</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Active Chats</span>
            <span className="metric-value">{metrics.chats}</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Schemes Cached</span>
            <span className="metric-value">{metrics.schemes}</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Agents Online</span>
            <span className="metric-value text-green">5</span>
          </div>
        </div>

        {activeTab === 'orchestration' && (
          <div className="dashboard-grid">
            <div className="glass-panel section-agents">
              <h3>Agent Network Topology</h3>
              <div className="network-diagram">
                <div className="node accessibility">Accessibility Agent</div>
                <div className="flow-arrow">↓</div>
                <div className="node memory">Civic Memory Agent</div>
                <div className="flow-arrows-split">
                  <span>↙</span>
                  <span>↘</span>
                </div>
                <div className="nodes-row">
                  <div className="node eligibility">Eligibility Agent</div>
                  <div className="node ndli">NDLI Knowledge Agent</div>
                </div>
                <div className="flow-arrow">↓</div>
                <div className="node bureaucracy">Bureaucracy Agent</div>
              </div>
            </div>

            <div className="glass-panel section-whatsapp">
              <div className="wa-header">
                <h3>WhatsApp Bridge Simulation</h3>
                <span className="status-live"><span className="dot pulse-green"></span> Live</span>
              </div>
              <p className="wa-sub">Active Citizens on WA: <strong>{metrics.citizens}</strong></p>
              <div className="wa-phone-mockup scroll-area">
                {recentCitizenMsgs.length === 0 ? (
                  <div className="wa-msg sent">No recent citizen messages from Namma Civic.</div>
                ) : (
                  recentCitizenMsgs.map((msg, i) => (
                    <div key={i} className="wa-msg received">
                      <div className="wa-text">{msg.text}</div>
                      <div className="wa-time">{msg.time}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="glass-panel section-logs">
              <h3>Live Orchestration Logs (Firebase)</h3>
              <div className="log-container scroll-area">
                {agentLogs.length === 0 && <div style={{color: '#999', fontSize: '0.8rem'}}>No active agent queries yet. Waiting for Citizens...</div>}
                {agentLogs.map(log => {
                   const d = new Date(log.time);
                   const timeStr = isNaN(d) ? log.time : d.toLocaleTimeString();
                   return (
                  <div key={log.id} className="log-entry animate-slide-up highlight-log">
                    <span className="log-time">{timeStr}</span>
                    <span className="log-agent badge-civic">
                      {log.agent}
                    </span>
                    <span className="log-user" style={{fontWeight: 'bold', marginLeft: '8px', color: '#00F0FF'}}>
                      {log.user ? `@${log.user.split(' ')[0]}` : '@Citizen'}
                    </span>
                    <span className="log-action" style={{marginLeft: '8px'}}>{log.action}</span>
                  </div>
                )})}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profiles' && (
          <div className="glass-panel section-full">
            <h3>Registered Citizen Profiles</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Language</th>
                  <th>Joined Date</th>
                </tr>
              </thead>
              <tbody>
                {citizenProfiles.map(p => (
                  <tr key={p.id}>
                    <td>#{p.id}</td>
                    <td>{p.name || 'Anonymous'}</td>
                    <td>{p.phone}</td>
                    <td>{p.lang}</td>
                    <td>{new Date(p.joinedAt || Date.now()).toLocaleDateString()}</td>
                  </tr>
                ))}
                {citizenProfiles.length === 0 && <tr><td colSpan="5" style={{textAlign:'center', padding: '2rem'}}>No citizens registered yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'ndli' && (
          <div className="glass-panel section-full">
            <h3>NDLI Knowledge Base (Firebase Cache)</h3>
            <p style={{color: '#999', fontSize: '0.85rem', marginBottom: '1rem'}}>
              This table shows the smart cache of real AI responses. When the API quota is hit, the agents automatically query this database for similar previous answers to serve the citizen without interruption.
            </p>
            <div className="kb-grid">
              {knowledgeBase.map(kb => (
                <div key={kb.id} className="kb-card">
                  <div className="kb-header">
                    <span className="badge-eligibility">{kb.agent}</span>
                    <span className="kb-time">{new Date(kb.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="kb-query"><strong>Query:</strong> {kb.query}</div>
                  <div className="kb-response scroll-area">
                    {kb.response}
                  </div>
                </div>
              ))}
              {knowledgeBase.length === 0 && <div style={{color: '#999', padding: '2rem'}}>No knowledge cached yet. Have a citizen ask a question to populate this database.</div>}
            </div>
          </div>
        )}

        {activeTab === 'emergency' && (
          <div className="glass-panel section-full" style={{textAlign: 'center', padding: '4rem'}}>
            <h3>🚨 Emergency Routing Subsystem</h3>
            <p style={{color: '#999'}}>No active 112 emergency calls routed from WhatsApp bridge.</p>
          </div>
        )}

      </main>

      <style>{`
        .nexus-layout { display: flex; height: 100vh; padding: 1rem; gap: 1rem; background: var(--bg-dark); color: white; }
        
        .sidebar { width: 260px; display: flex; flex-direction: column; padding: 1.5rem; }
        .brand { display: flex; align-items: center; gap: 1rem; margin-bottom: 2.5rem; }
        .brand-logo { width: 24px; height: 24px; background: var(--accent-neon); border-radius: 50%; }
        .brand h1 { font-size: 1.5rem; font-weight: 700; letter-spacing: 2px; }
        .nav-menu { display: flex; flex-direction: column; gap: 0.5rem; flex: 1; }
        .nav-item { padding: 0.75rem 1rem; border-radius: 8px; cursor: pointer; color: var(--text-muted); transition: all 0.2s; }
        .nav-item:hover, .nav-item.active { background: rgba(255,255,255,0.05); color: var(--text-main); }
        .nav-item.active { border-left: 3px solid var(--accent-neon); background: rgba(0, 240, 255, 0.05); }
        .system-health { padding-top: 1rem; border-top: 1px solid var(--border-color); font-size: 0.85rem; }
        .health-indicator { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem; color: var(--accent-success); }
        .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent-success); }
        .pulse-green { box-shadow: 0 0 0 0 rgba(0, 230, 118, 0.4); animation: pulseGreen 2s infinite; }
        @keyframes pulseGreen { 0% { box-shadow: 0 0 0 0 rgba(0, 230, 118, 0.4); } 70% { box-shadow: 0 0 0 6px rgba(0, 230, 118, 0); } 100% { box-shadow: 0 0 0 0 rgba(0, 230, 118, 0); } }
        .api-status { color: var(--text-muted); }

        .main-content { flex: 1; display: flex; flex-direction: column; gap: 1rem; }
        .topbar { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 2rem; }
        .topbar h2 { font-size: 1.1rem; font-weight: 500; }
        .btn-primary { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: white; padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; }
        .btn-primary:hover { background: rgba(255,255,255,0.15); }

        .metrics-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; flex-shrink: 0; }
        .metric-card { background: rgba(20, 22, 30, 0.6); border: 1px solid var(--border-color); border-radius: 12px; padding: 1.25rem; display: flex; flex-direction: column; }
        .metric-label { font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.5rem; }
        .metric-value { font-size: 2rem; font-weight: 700; color: white; }
        .text-green { color: var(--accent-success); }

        .dashboard-grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: auto 1fr; gap: 1rem; overflow: hidden; }
        
        .section-agents { grid-column: 1; grid-row: 1 / 3; padding: 1.5rem; overflow-y: auto; }
        .section-whatsapp { grid-column: 2; grid-row: 1; padding: 1.5rem; }
        .section-logs { grid-column: 2; grid-row: 2; padding: 1.5rem; display: flex; flex-direction: column; overflow: hidden; }
        
        .section-full { flex: 1; padding: 1.5rem; overflow-y: auto; }

        h3 { font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px; color: var(--text-muted); margin: 0 0 1.5rem 0; }

        /* Network Diagram */
        .network-diagram { display: flex; flex-direction: column; align-items: center; gap: 1rem; margin-top: 2rem; }
        .node { background: rgba(20, 22, 30, 0.8); border: 1px solid var(--border-color); padding: 1rem 1.5rem; border-radius: 8px; font-size: 0.9rem; width: 220px; text-align: center; }
        .node.accessibility { border-color: #00F0FF; box-shadow: 0 0 10px rgba(0,240,255,0.1); }
        .node.memory { border-color: #4285F4; }
        .node.eligibility { border-color: #00E676; }
        .node.ndli { border-color: #8E24AA; }
        .node.bureaucracy { border-color: #FFD600; }
        .nodes-row { display: flex; gap: 1rem; }
        .flow-arrow, .flow-arrows-split { color: var(--text-muted); font-size: 1.5rem; }
        .flow-arrows-split { display: flex; gap: 4rem; }

        /* WhatsApp Panel */
        .wa-header { display: flex; justify-content: space-between; align-items: center; }
        .status-live { display: flex; align-items: center; gap: 6px; font-size: 0.8rem; color: var(--accent-success); font-weight: 600; background: rgba(0, 230, 118, 0.1); padding: 4px 10px; border-radius: 12px; }
        .wa-sub { font-size: 0.8rem; color: var(--text-muted); margin-bottom: 1rem; }
        .wa-phone-mockup {
          background: #E5DDD5; width: 280px; height: 300px; border-radius: 16px; padding: 1rem;
          display: flex; flex-direction: column; gap: 10px; border: 4px solid #111; margin: 0 auto;
        }
        .wa-msg { max-width: 85%; padding: 8px 12px; border-radius: 8px; font-size: 0.85rem; position: relative; color: #111; box-shadow: 0 1px 2px rgba(0,0,0,0.1); }
        .wa-msg.received { background: #FFFFFF; align-self: flex-start; border-top-left-radius: 0; }
        .wa-msg.sent { background: #DCF8C6; align-self: flex-end; border-top-right-radius: 0; }
        .wa-time { font-size: 0.65rem; color: #999; text-align: right; margin-top: 4px; }

        /* Logs */
        .log-container { display: flex; flex-direction: column; gap: 0.75rem; flex: 1; }
        .log-entry { display: flex; align-items: flex-start; gap: 0.75rem; padding: 0.75rem; background: rgba(0,0,0,0.2); border-radius: 6px; font-size: 0.85rem; }
        .highlight-log { border-left: 3px solid var(--accent-success); }
        .log-time { color: var(--text-muted); min-width: 75px; }
        .log-agent { padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
        .badge-accessibility { background: rgba(0, 240, 255, 0.1); color: #00F0FF; }
        .badge-civic { background: rgba(66, 133, 244, 0.1); color: #4285F4; }
        .badge-eligibility { background: rgba(0, 230, 118, 0.1); color: #00E676; }
        .badge-bureaucracy { background: rgba(255, 214, 0, 0.1); color: #FFD600; }
        .log-action { color: #e0e0e0; line-height: 1.4; }

        /* Tables & KB */
        .data-table { width: 100%; border-collapse: collapse; background: rgba(0,0,0,0.2); border-radius: 8px; overflow: hidden; }
        .data-table th, .data-table td { padding: 1rem; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.05); }
        .data-table th { background: rgba(255,255,255,0.05); font-weight: 600; color: var(--text-muted); text-transform: uppercase; font-size: 0.8rem; }
        
        .kb-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem; }
        .kb-card { background: rgba(0,0,0,0.2); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; display: flex; flex-direction: column; gap: 0.75rem; max-height: 300px; }
        .kb-header { display: flex; justify-content: space-between; align-items: center; }
        .kb-time { font-size: 0.75rem; color: var(--text-muted); }
        .kb-query { font-size: 0.9rem; color: #fff; }
        .kb-response { font-size: 0.8rem; color: var(--text-muted); line-height: 1.4; flex: 1; overflow-y: auto; background: rgba(0,0,0,0.1); padding: 0.5rem; border-radius: 4px; border-left: 2px solid var(--accent-neon); white-space: pre-wrap; }
      `}</style>
    </div>
  );
}
