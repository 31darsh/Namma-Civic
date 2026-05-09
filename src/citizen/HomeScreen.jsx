import { useEffect, useRef } from 'react';

export default function HomeScreen({ user, onOpenAgentChat }) {
  const topRef = useRef(null);

  useEffect(() => {
    // Always start from top when home loads
    topRef.current?.scrollIntoView({ behavior: 'instant' });
  }, []);
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const categories = [
    { id: 'housing', label: 'Housing Support', icon: '🏠', color: 'var(--cat-housing)' },
    { id: 'jobs', label: 'Find Jobs', icon: '💼', color: 'var(--cat-jobs)' },
    { id: 'funding', label: 'Get Funding', icon: '💰', color: 'var(--cat-funding)' },
    { id: 'education', label: 'Education', icon: '🎓', color: 'var(--cat-education)' },
    { id: 'family', label: 'Family Schemes', icon: '👨‍👩‍👧', color: 'var(--cat-family)' },
    { id: 'library', label: 'NDLI Library', icon: '📚', color: 'var(--cat-library)' },
    { id: 'business', label: 'Business Help', icon: '🏭', color: 'var(--cat-business)' },
    { id: 'emergency', label: 'Emergency', icon: '🚨', color: 'var(--cat-emergency)' }
  ];

  return (
    <div className="home-screen animate-fade-in">
      {/* Invisible anchor at very top — scroll target */}
      <div ref={topRef} style={{ position: 'absolute', top: 0 }} />
      
      {/* Personalized Greeting */}
      <div className="greeting-banner">
        <h2>{getGreeting()}, {user?.name?.split(' ')[0] || 'Citizen'}! 🙏</h2>
        <p>How can Namma Civic help you today?</p>
        <div className="watermark-map"></div>
      </div>

      {/* Quick Action Grid */}
      <div className="content-pad">
        <div className="action-grid">
          {categories.map(cat => (
            <div 
              key={cat.id} 
              className="action-card" 
              style={{ borderLeftColor: cat.color }}
              onClick={() => onOpenAgentChat(cat.id)}
            >
              <div className="card-icon">{cat.icon}</div>
              <h3>{cat.label}</h3>
              <p>Tap to explore →</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="content-pad recent-section">
        <h3 className="section-title">Your Recent Queries</h3>
        <div className="recent-scroll">
          <div className="recent-chip" onClick={() => onOpenAgentChat('housing')}>🏠 Housing · 2h ago</div>
          <div className="recent-chip" onClick={() => onOpenAgentChat('jobs')}>💼 Jobs · Yesterday</div>
          <div className="recent-chip" onClick={() => onOpenAgentChat('funding')}>💰 Funding · Mon</div>
        </div>
      </div>

      {/* Scheme of the Day */}
      <div className="content-pad">
        <div className="scheme-card">
          <div className="scheme-badge">✨ Scheme of the Day</div>
          <h3>Karnataka Udyoga Mitra</h3>
          <p>Single window clearance for industrial projects and MSME funding support.</p>
          <button className="btn-scheme" onClick={() => onOpenAgentChat('business')}>Learn More →</button>
        </div>
      </div>

      <style>{`
        .home-screen { padding-bottom: 2rem; }
        .greeting-banner {
          background: var(--nc-gradient);
          color: white;
          padding: 2rem 1.5rem;
          border-bottom-left-radius: 24px;
          border-bottom-right-radius: 24px;
          position: relative;
          overflow: hidden;
          box-shadow: var(--shadow-md);
        }
        .greeting-banner h2 { margin: 0 0 0.5rem 0; font-size: 1.6rem; z-index: 2; position: relative; }
        .greeting-banner p { margin: 0; opacity: 0.9; z-index: 2; position: relative; }
        .watermark-map {
          position: absolute; right: -20px; top: -20px;
          width: 150px; height: 150px;
          background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
          z-index: 1;
        }

        .content-pad { padding: 0 1.25rem; margin-top: 1.5rem; }

        .action-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }
        .action-card {
          background: var(--nc-surface);
          border-radius: 16px;
          padding: 1.25rem 1rem;
          box-shadow: var(--shadow-sm);
          border-left: 4px solid #ccc;
          cursor: pointer;
          transition: all 0.2s;
        }
        .action-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
        .card-icon { font-size: 2.5rem; margin-bottom: 0.5rem; }
        .action-card h3 { font-size: 0.9rem; margin: 0 0 0.25rem 0; color: var(--nc-text-primary); }
        .action-card p { font-size: 0.75rem; color: var(--nc-text-light); margin: 0; }

        .section-title { font-size: 1rem; color: var(--nc-text-secondary); margin: 0 0 1rem 0; }
        .recent-scroll { display: flex; gap: 0.8rem; overflow-x: auto; padding-bottom: 0.5rem; -webkit-overflow-scrolling: touch; }
        .recent-scroll::-webkit-scrollbar { display: none; }
        .recent-chip {
          background: var(--nc-surface);
          border: 1px solid var(--nc-border);
          padding: 0.6rem 1rem;
          border-radius: 20px;
          font-size: 0.85rem;
          white-space: nowrap;
          cursor: pointer;
        }

        .scheme-card {
          background: linear-gradient(135deg, #16A34A, #059669);
          border-radius: 20px;
          padding: 1.5rem;
          color: white;
          box-shadow: 0 10px 25px rgba(22, 163, 74, 0.3);
          position: relative;
        }
        .scheme-badge {
          display: inline-block;
          background: rgba(255,255,255,0.2);
          padding: 0.3rem 0.8rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }
        .scheme-card h3 { margin: 0 0 0.5rem 0; font-size: 1.2rem; }
        .scheme-card p { margin: 0 0 1.25rem 0; font-size: 0.9rem; opacity: 0.9; line-height: 1.4; }
        .btn-scheme {
          background: white;
          color: #059669;
          border: none;
          padding: 0.8rem 1.25rem;
          border-radius: 12px;
          font-weight: 700;
          width: 100%;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
