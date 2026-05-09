import { useState } from 'react';

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [loginMethod, setLoginMethod] = useState('password');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  
  // Reg state
  const [regData, setRegData] = useState({ name: '', phone: '', lang: 'English', dist: '', area: '', cats: [], pwd: '' });
  const [confetti, setConfetti] = useState(false);

  const districts = ["Bengaluru Urban", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi", "Kalaburagi"];
  const categories = [
    {id: 'housing', label: '🏠 Housing'}, {id: 'jobs', label: '💼 Jobs'}, 
    {id: 'funding', label: '💰 Funding'}, {id: 'education', label: '🎓 Education'},
    {id: 'family', label: '👨👩👧 Family'}, {id: 'emergency', label: '🚨 Emergency'},
    {id: 'library', label: '📚 Library'}, {id: 'business', label: '🏭 Business'}
  ];

  const handleLogin = (e) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('nc_users') || '[]');
    const user = users.find(u => u.phone === phone && u.pwd === password);
    if (user) {
      localStorage.setItem('nc_session', JSON.stringify(user));
      window.location.reload();
    } else {
      setError(true);
      setTimeout(() => setError(false), 500);
    }
  };

  const handleSendOtp = (e) => {
    e.preventDefault();
    if(phone.length >= 10) {
      setOtpSent(true);
      alert("Mock OTP sent! Use 1234 to verify.");
    } else {
      setError(true);
      setTimeout(() => setError(false), 500);
    }
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otpInput === '1234') {
      const users = JSON.parse(localStorage.getItem('nc_users') || '[]');
      let user = users.find(u => u.phone === phone);
      if (!user) {
        user = { id: Date.now(), phone, name: 'Citizen', lang: 'English', cats: [] };
        users.push(user);
        localStorage.setItem('nc_users', JSON.stringify(users));
      }
      localStorage.setItem('nc_session', JSON.stringify(user));
      window.location.reload();
    } else {
      setError(true);
      setTimeout(() => setError(false), 500);
    }
  };

  const handleGuest = () => {
    localStorage.setItem('nc_session', JSON.stringify({ name: 'Guest', phone: '0000000000', lang: 'English', cats: [] }));
    window.location.reload();
  };

  const handleRegSubmit = (e) => {
    e.preventDefault();
    setConfetti(true);
    const users = JSON.parse(localStorage.getItem('nc_users') || '[]');
    const newUser = { ...regData, id: Date.now() };
    users.push(newUser);
    localStorage.setItem('nc_users', JSON.stringify(users));
    localStorage.setItem('nc_session', JSON.stringify(newUser));
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  };

  return (
    <div className="citizen-app-root auth-bg">
      {confetti && (
        <div className="confetti-container">
          {[...Array(50)].map((_, i) => (
            <div key={i} className="confetti" style={{ 
              left: `${Math.random() * 100}%`, 
              backgroundColor: ['#FF9933', '#138808', '#003087', '#fff'][Math.floor(Math.random() * 4)],
              animationDelay: `${Math.random() * 2}s`
            }} />
          ))}
        </div>
      )}

      <div className="citizen-container auth-wrapper">
        <div className={`glass-card ${error ? 'animate-shake' : ''}`}>
          
          <div className="auth-header">
            <svg viewBox="0 0 100 100" width="40" height="40">
              <path d="M50,50 C40,20 60,20 50,50" fill="#FF9933" transform="rotate(45 50 50)"/>
              <path d="M50,50 C40,20 60,20 50,50" fill="#003087" transform="rotate(315 50 50)"/>
              <circle cx="50" cy="50" r="10" fill="#fff" />
            </svg>
            <h2>NAMMA CIVIC</h2>
          </div>

          {isLogin ? (
            <div className="animate-fade-in">
              <h3 className="auth-title">Welcome Back</h3>
              <p className="auth-sub">Sign in to access your civic assistant</p>
              
              <div className="login-tabs">
                <button className={loginMethod === 'password' ? 'active' : ''} onClick={() => {setLoginMethod('password'); setOtpSent(false);}}>Password</button>
                <button className={loginMethod === 'otp' ? 'active' : ''} onClick={() => {setLoginMethod('otp');}}>OTP (Email/Mobile)</button>
              </div>

              {loginMethod === 'password' ? (
                <form onSubmit={handleLogin} className="auth-form">
                  <div className="input-group">
                    <span className="prefix">🇮🇳 +91</span>
                    <input type="tel" required placeholder="Mobile Number" value={phone} onChange={e => setPhone(e.target.value)} className={error ? 'input-error' : ''} />
                  </div>
                  <div className="input-group">
                    <input type="password" required placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className={error ? 'input-error' : ''} />
                  </div>
                  <a href="#" className="forgot-link" onClick={() => setLoginMethod('otp')}>Forgot Password?</a>
                  
                  <button type="submit" className="btn-gradient">Sign In →</button>
                </form>
              ) : (
                <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="auth-form">
                  <div className="input-group">
                    <input type="text" required placeholder="Email or Mobile Number" value={phone} onChange={e => setPhone(e.target.value)} className={error ? 'input-error' : ''} disabled={otpSent} style={{paddingLeft: '1rem'}} />
                  </div>
                  
                  {otpSent && (
                    <div className="input-group animate-slide-up">
                      <input type="text" required placeholder="Enter 4-digit OTP" value={otpInput} onChange={e => setOtpInput(e.target.value)} className={error ? 'input-error' : ''} maxLength="4" style={{paddingLeft: '1rem', letterSpacing: '4px', textAlign: 'center', fontSize: '1.2rem'}} />
                    </div>
                  )}
                  
                  <button type="submit" className="btn-gradient">{otpSent ? 'Verify OTP →' : 'Send OTP'}</button>
                  {otpSent && <a href="#" className="forgot-link" onClick={() => setOtpSent(false)} style={{textAlign: 'center', marginTop: '10px'}}>Change number/email</a>}
                </form>
              )}

              <div className="divider"><span>or</span></div>
              <button className="btn-outline" onClick={handleGuest}>Continue as Guest</button>
              
              <p className="switch-auth">New here? <button onClick={() => setIsLogin(false)}>Create Account →</button></p>
            </div>
          ) : (
            <div className="animate-fade-in">
              <div className="progress-dots">
                <span className={step >= 1 ? 'active' : ''}></span>
                <span className={step >= 2 ? 'active' : ''}></span>
                <span className={step >= 3 ? 'active' : ''}></span>
              </div>

              {step === 1 && (
                <form onSubmit={(e) => { e.preventDefault(); setStep(2); }} className="auth-form animate-slide-up">
                  <h3 className="auth-title">Personal Info</h3>
                  <input type="text" required placeholder="Full Name" value={regData.name} onChange={e => setRegData({...regData, name: e.target.value})} />
                  <div className="input-group">
                    <span className="prefix">🇮🇳 +91</span>
                    <input type="tel" required pattern="[0-9]{10}" placeholder="10-digit Mobile" value={regData.phone} onChange={e => setRegData({...regData, phone: e.target.value})} />
                  </div>
                  <select value={regData.lang} onChange={e => setRegData({...regData, lang: e.target.value})}>
                    <option>English</option><option>ಕನ್ನಡ Kannada</option><option>हिंदी Hindi</option>
                  </select>
                  <button type="submit" className="btn-gradient">Next →</button>
                </form>
              )}

              {step === 2 && (
                <form onSubmit={(e) => { e.preventDefault(); setStep(3); }} className="auth-form animate-slide-up">
                  <h3 className="auth-title">Location & Interests</h3>
                  <select required value={regData.dist} onChange={e => setRegData({...regData, dist: e.target.value})}>
                    <option value="">Select District</option>
                    {districts.map(d => <option key={d}>{d}</option>)}
                  </select>
                  <input type="text" placeholder="Taluk / Area" value={regData.area} onChange={e => setRegData({...regData, area: e.target.value})} />
                  <p className="label-sm">For which help are you here?</p>
                  <div className="chip-group">
                    {categories.map(c => (
                      <div 
                        key={c.id} 
                        className={`cat-chip ${regData.cats.includes(c.id) ? 'selected' : ''}`}
                        onClick={() => {
                          const newCats = regData.cats.includes(c.id) 
                            ? regData.cats.filter(x => x !== c.id) 
                            : [...regData.cats, c.id];
                          setRegData({...regData, cats: newCats});
                        }}
                      >
                        {c.label}
                      </div>
                    ))}
                  </div>
                  <div style={{display:'flex', gap:'10px'}}>
                    <button type="button" className="btn-outline" onClick={() => setStep(1)}>Back</button>
                    <button type="submit" className="btn-gradient" style={{flex: 2}}>Next →</button>
                  </div>
                </form>
              )}

              {step === 3 && (
                <form onSubmit={handleRegSubmit} className="auth-form animate-slide-up">
                  <h3 className="auth-title">Secure Account</h3>
                  <input type="password" required minLength="6" placeholder="Set Password" value={regData.pwd} onChange={e => setRegData({...regData, pwd: e.target.value})} />
                  <label className="checkbox-label">
                    <input type="checkbox" required />
                    <span>I agree to terms & conditions</span>
                  </label>
                  <div style={{display:'flex', gap:'10px'}}>
                    <button type="button" className="btn-outline" onClick={() => setStep(2)}>Back</button>
                    <button type="submit" className="btn-gradient" style={{flex: 2}}>Create Account 🎉</button>
                  </div>
                </form>
              )}

              <p className="switch-auth">Already have an account? <button onClick={() => setIsLogin(true)}>Sign In →</button></p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .auth-bg {
          background: linear-gradient(135deg, #0A0A1A, #0D1B2A, #1A0A2E);
          position: relative;
        }
        .auth-wrapper {
          background: transparent;
          box-shadow: none;
          justify-content: center;
          padding: 1.5rem;
        }
        .glass-card {
          background: rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 24px;
          padding: 2rem;
          color: white;
          box-shadow: 0 25px 50px rgba(0,0,0,0.5);
        }
        .auth-header { display: flex; align-items: center; gap: 10px; margin-bottom: 2rem; }
        .auth-header h2 { font-size: 1.2rem; margin: 0; letter-spacing: 1px; }
        .auth-title { font-size: 1.8rem; margin: 0 0 0.5rem 0; }
        .auth-sub { color: var(--nc-text-light); font-size: 0.9rem; margin-bottom: 1.5rem; }
        .auth-form { display: flex; flex-direction: column; gap: 1rem; }
        
        .auth-form input, .auth-form select {
          width: 100%;
          padding: 1rem;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.2);
          background: rgba(0,0,0,0.2);
          color: white;
          font-size: 1rem;
        }
        .auth-form input::placeholder { color: rgba(255,255,255,0.5); }
        .auth-form select option { background: #0A0A1A; }
        
        .input-group { display: flex; align-items: center; background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.2); border-radius: 12px; overflow: hidden; }
        .input-group .prefix { padding: 1rem; background: rgba(0,0,0,0.3); font-weight: 500; }
        .input-group input { border: none; background: transparent; }
        .input-error { border-color: #EF4444 !important; }
        
        .btn-gradient {
          background: var(--nc-gradient);
          color: white;
          padding: 1rem;
          border-radius: 12px;
          font-weight: 700;
          font-size: 1.1rem;
          margin-top: 0.5rem;
        }
        .btn-outline {
          background: transparent;
          color: white;
          border: 1px solid rgba(255,255,255,0.3);
          padding: 1rem;
          border-radius: 12px;
          font-weight: 600;
          font-size: 1rem;
          width: 100%;
        }
        
        .forgot-link { color: var(--nc-saffron); font-size: 0.85rem; text-align: right; text-decoration: none; }
        .divider { display: flex; align-items: center; text-align: center; margin: 1.5rem 0; color: rgba(255,255,255,0.3); font-size: 0.85rem; }
        .divider::before, .divider::after { content: ''; flex: 1; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .divider span { padding: 0 10px; }
        .switch-auth { text-align: center; font-size: 0.9rem; margin-top: 1.5rem; color: rgba(255,255,255,0.7); }
        .switch-auth button { color: var(--nc-saffron); font-weight: 600; padding: 0; }
        
        .login-tabs { display: flex; margin-bottom: 1.5rem; background: rgba(0,0,0,0.2); border-radius: 12px; padding: 4px; }
        .login-tabs button { flex: 1; padding: 0.8rem; background: transparent; border: none; color: rgba(255,255,255,0.6); font-weight: 600; border-radius: 8px; transition: all 0.2s; cursor: pointer; }
        .login-tabs button.active { background: rgba(255,255,255,0.15); color: white; box-shadow: var(--shadow-sm); }
        
        .progress-dots { display: flex; justify-content: center; gap: 8px; margin-bottom: 1.5rem; }
        .progress-dots span { width: 8px; height: 8px; background: rgba(255,255,255,0.2); border-radius: 50%; transition: all 0.3s; }
        .progress-dots span.active { background: var(--nc-saffron); transform: scale(1.2); }
        
        .label-sm { font-size: 0.85rem; color: rgba(255,255,255,0.8); margin: 0.5rem 0 0 0; }
        .chip-group { display: flex; flex-wrap: wrap; gap: 8px; }
        .cat-chip { padding: 0.5rem 0.8rem; border-radius: 20px; background: rgba(255,255,255,0.1); font-size: 0.85rem; cursor: pointer; transition: all 0.2s; border: 1px solid transparent; }
        .cat-chip.selected { background: rgba(255,153,51,0.2); border-color: var(--nc-saffron); color: white; }
        
        .checkbox-label { display: flex; align-items: center; gap: 10px; font-size: 0.9rem; cursor: pointer; }
        .confetti-container { position: absolute; top: 0; left: 0; right: 0; bottom: 0; overflow: hidden; pointer-events: none; }
      `}</style>
    </div>
  );
}
