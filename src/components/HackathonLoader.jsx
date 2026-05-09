import { useState, useEffect } from 'react';
import '../index.css';

export default function HackathonLoader({ onComplete }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const sequence = [
      { delay: 500, phase: 1 }, // Show DeepStation & Google
      { delay: 1500, phase: 2 }, // Show Ramaiah & NDLI
      { delay: 2800, phase: 3 }, // Show Nexus initialization
      { delay: 4500, phase: 4 } // Trigger completion
    ];

    let timeouts = [];
    sequence.forEach((step) => {
      timeouts.push(setTimeout(() => {
        if (step.phase === 4) {
          onComplete();
        } else {
          setPhase(step.phase);
        }
      }, step.delay));
    });

    return () => timeouts.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="loader-container">
      <div className="loader-content">
        {phase >= 1 && (
          <div className="animate-slide-up sponsor-group">
            <h2 className="hackathon-title">HACKATHON 2026</h2>
            <div className="sponsor-logos">
              <span className="google-dev">Google for Developers</span>
              <span className="divider">×</span>
              <span className="deepstation">DeepStation</span>
            </div>
          </div>
        )}

        {phase >= 2 && (
          <div className="animate-slide-up partner-group" style={{ animationDelay: '0.2s' }}>
            <p className="presented-by">Presented in partnership with</p>
            <div className="partner-logos">
              <span className="ramaiah">Ramaiah Institute of Technology</span>
              <span className="ndli">National Digital Library of India</span>
            </div>
            <div className="tech-stack">
              <span>Google ADK</span>
              <span>Gemini API</span>
              <span>Google Antigravity</span>
            </div>
          </div>
        )}

        {phase >= 3 && (
          <div className="animate-fade-in initialization-group">
            <div className="loading-bar-container">
              <div className="loading-bar"></div>
            </div>
            <p className="system-status">Initializing CivicMesh Agents...</p>
          </div>
        )}
      </div>

      <style>{`
        .loader-container {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: #040508;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          color: white;
          font-family: 'Inter', sans-serif;
        }
        .loader-content {
          text-align: center;
          max-width: 600px;
          width: 100%;
          padding: 2rem;
        }
        .sponsor-group { margin-bottom: 3rem; }
        .hackathon-title {
          font-size: 1.5rem;
          letter-spacing: 4px;
          color: var(--text-muted);
          margin-bottom: 1rem;
        }
        .sponsor-logos {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          font-size: 2.5rem;
          font-weight: 700;
        }
        .google-dev {
          background: linear-gradient(90deg, #4285F4, #DB4437, #F4B400, #0F9D58);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .deepstation { color: #fff; }
        .divider { color: var(--text-muted); font-weight: 300; }
        
        .partner-group { margin-bottom: 4rem; }
        .presented-by {
          font-size: 0.9rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 1rem;
        }
        .partner-logos {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          font-size: 1.2rem;
          color: #e0e0e0;
          margin-bottom: 2rem;
        }
        .tech-stack {
          display: flex;
          justify-content: center;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .tech-stack span {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          padding: 0.4rem 1rem;
          border-radius: 20px;
          font-size: 0.8rem;
          color: var(--accent-neon);
        }

        .initialization-group { margin-top: 2rem; }
        .loading-bar-container {
          width: 100%;
          height: 4px;
          background: rgba(255,255,255,0.1);
          border-radius: 2px;
          overflow: hidden;
          margin-bottom: 1rem;
        }
        .loading-bar {
          height: 100%;
          background: var(--accent-google);
          width: 0%;
          animation: loadProgress 1.5s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        .system-status {
          font-family: monospace;
          color: var(--accent-success);
          font-size: 0.9rem;
        }

        @keyframes loadProgress {
          0% { width: 0%; }
          50% { width: 70%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
}
