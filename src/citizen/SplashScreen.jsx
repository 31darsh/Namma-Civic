import { useState, useEffect } from 'react';
import './citizen.css';

export default function SplashScreen({ onComplete }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    // 0.3s: Lotus petals bloom
    const t1 = setTimeout(() => setPhase(1), 300);
    // 1.0s: "NC" letters fade in
    const t2 = setTimeout(() => setPhase(2), 1000);
    // 1.5s: "NAMMA CIVIC" slides up
    const t3 = setTimeout(() => setPhase(3), 1500);
    // 2.0s: Tagline fades in
    const t4 = setTimeout(() => setPhase(4), 2000);
    // 2.3s: Partner badges appear
    const t5 = setTimeout(() => setPhase(5), 2300);
    // 2.8s: Zoom out
    const t6 = setTimeout(() => setPhase(6), 2800);
    // 3.2s: Complete
    const t7 = setTimeout(() => onComplete(), 3200);

    return () => {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); 
      clearTimeout(t4); clearTimeout(t5); clearTimeout(t6); clearTimeout(t7);
    };
  }, [onComplete]);

  return (
    <div className={`citizen-app-root splash-screen ${phase === 6 ? 'zoom-out' : ''}`}>
      <div className="splash-content">
        <div className="lotus-container">
          <svg viewBox="0 0 100 100" className="lotus-svg">
            <defs>
              <linearGradient id="petal-grad" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#003087" />
                <stop offset="100%" stopColor="#FF9933" />
              </linearGradient>
            </defs>
            {/* 8 Petals with stagger animation */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
              <path 
                key={i}
                d="M50,50 C40,20 60,20 50,50" 
                fill="url(#petal-grad)"
                className={`petal ${phase >= 1 ? 'bloom' : ''}`}
                style={{ 
                  transformOrigin: '50% 50%',
                  transform: `rotate(${angle}deg)`,
                  transitionDelay: `${i * 0.1}s`
                }}
              />
            ))}
            {/* Inner NC Text */}
            <text x="50" y="55" textAnchor="middle" className={`nc-text ${phase >= 2 ? 'show' : ''}`}>
              NC
            </text>
          </svg>
        </div>

        <div className={`brand-text ${phase >= 3 ? 'show' : ''}`}>
          <h1 className="namma-civic-title">NAMMA <span className="kannada-text">ನಮ್ಮ</span> CIVIC</h1>
        </div>

        <div className={`tagline ${phase >= 4 ? 'show' : ''}`}>
          <p>Your City. Your Rights. Your Voice.</p>
        </div>

        <div className={`partners ${phase >= 5 ? 'show' : ''}`}>
          <span className="badge badge-google">🔵 Google</span>
          <span className="badge badge-deepstation">🟠 DeepStation</span>
          <span className="badge badge-ndli">🟣 NDLI</span>
          <span className="badge badge-rit">🟤 RIT</span>
        </div>
      </div>

      <style>{`
        .splash-screen {
          width: 100%;
          height: 100vh;
          background: linear-gradient(135deg, #0A0A1A, #0D1B2A, #1A0A2E);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          transition: transform 0.4s ease, opacity 0.4s ease;
        }
        .zoom-out {
          transform: scale(1.1);
          opacity: 0;
        }
        .splash-content {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .lotus-container {
          width: 150px;
          height: 150px;
          margin-bottom: 2rem;
        }
        .petal {
          opacity: 0;
          transform: scale(0.5);
          transition: all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .petal.bloom {
          opacity: 1;
        }
        .nc-text {
          font-family: var(--font-main);
          font-weight: 800;
          font-size: 24px;
          fill: white;
          opacity: 0;
          transition: opacity 0.5s ease;
          text-shadow: 0 0 10px rgba(255,255,255,0.5);
        }
        .nc-text.show {
          opacity: 1;
          animation: pulse 2s infinite;
        }
        .brand-text {
          opacity: 0;
          transform: translateY(20px);
          transition: all 0.5s ease;
        }
        .brand-text.show {
          opacity: 1;
          transform: translateY(0);
        }
        .namma-civic-title {
          font-size: 2.2rem;
          font-weight: 800;
          letter-spacing: 2px;
          margin: 0;
        }
        .kannada-text {
          color: var(--nc-saffron);
          font-weight: 400;
          font-size: 1.5rem;
        }
        .tagline {
          opacity: 0;
          transition: opacity 0.5s ease;
          margin-top: 0.5rem;
          color: var(--nc-text-light);
          font-size: 1.1rem;
        }
        .tagline.show {
          opacity: 1;
        }
        .partners {
          opacity: 0;
          transition: opacity 0.5s ease;
          margin-top: 3rem;
          display: flex;
          gap: 0.8rem;
          flex-wrap: wrap;
          justify-content: center;
        }
        .partners.show {
          opacity: 1;
        }
        .badge {
          background: rgba(255,255,255,0.1);
          padding: 0.3rem 0.6rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        @keyframes pulse {
          0%, 100% { text-shadow: 0 0 10px rgba(255,255,255,0.5); }
          50% { text-shadow: 0 0 20px rgba(255,255,255,0.9); }
        }
      `}</style>
    </div>
  );
}
