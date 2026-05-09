import { useState, useEffect, useRef } from 'react';
import { askGemini } from './gemini';
import { AGENTS, getAgentGreeting, getSmartReply } from './conversationEngine';
import ApplySchemeModal from './ApplySchemeModal';
import { SCHEMES } from './schemesData';
// Interactive Components
const ChecklistCard = ({ content, onSave }) => {
  const items = content.split('\n').filter(l => l.trim().startsWith('-'));
  const [checked, setChecked] = useState(new Set());
  
  return (
    <div className="action-card checklist-card">
      <div className="card-header">📋 Documents Needed</div>
      <div className="card-body">
        {items.map((item, i) => {
          const text = item.replace(/^-\s*/, '').replace(/☐/g, '').trim();
          const isChecked = checked.has(i);
          return (
            <div key={i} className="check-item" onClick={() => {
              const newC = new Set(checked);
              isChecked ? newC.delete(i) : newC.add(i);
              setChecked(newC);
            }}>
              <div className={`checkbox ${isChecked ? 'checked' : ''}`}>{isChecked ? '✓' : ''}</div>
              <span className={isChecked ? 'struck' : ''}>{text}</span>
            </div>
          );
        })}
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${(checked.size / items.length) * 100}%` }}></div>
        </div>
        <div className="progress-text">{checked.size} of {items.length} documents collected</div>
        <button className="btn-save" onClick={onSave}>📁 Save Checklist</button>
      </div>
    </div>
  );
};

const EligibilityCard = ({ content }) => {
  // Try to parse basic markdown table row for top match
  const lines = content.split('\n');
  const tableLine = lines.find(l => l.includes('|') && !l.includes('---') && !l.includes('Scheme'));
  let scheme = "Recommended Scheme";
  let match = "85%";
  let benefit = "Benefits available";
  
  if (tableLine) {
    const parts = tableLine.split('|').map(p => p.trim()).filter(Boolean);
    if (parts.length >= 3) {
      scheme = parts[0].replace(/\*\*/g, '');
      match = parts[1];
      benefit = parts[2];
    }
  }

  return (
    <div className="action-card eligibility-card">
      <div className="card-header">✨ Eligibility Match</div>
      <div className="card-body">
        <h3>{scheme}</h3>
        <div className="match-bar-container">
          <div className="match-bar-fill" style={{ width: parseInt(match) + '%' }}></div>
        </div>
        <div className="match-text">{match} Match</div>
        <div className="benefit-text"><strong>Benefit:</strong> {benefit}</div>
        <button className="btn-action" onClick={() => alert("Redirecting to portal...")}>Apply Now →</button>
      </div>
    </div>
  );
};

const CallCard = ({ number }) => {
  return (
    <div className="action-card call-card">
      <div className="card-body">
        <h2 className="number-text">{number}</h2>
        <div className="call-actions">
          <button className="btn-call" onClick={() => window.location.href = 'tel:' + number.replace(/[^0-9+]/g, '')}>📞 Call Now</button>
          <button className="btn-wa" onClick={() => window.open('https://wa.me/91' + number.replace(/[^0-9]/g, ''))}>💬 WhatsApp</button>
        </div>
      </div>
    </div>
  );
};

const LocationCard = ({ address }) => {
  return (
    <div className="action-card location-card">
      <div className="card-header">📍 Nearest Office</div>
      <div className="card-body">
        <p>{address.replace(/Nearest|office:|BDA|BBMP/gi, '').trim()}</p>
        <button className="btn-map" onClick={() => window.open('https://maps.google.com/?q=' + encodeURIComponent(address))}>🗺️ Open in Maps</button>
      </div>
    </div>
  );
};

export default function AgentChatScreen({ user, agentKey, onClose, onOpenAgentChat }) {
  if (!agentKey) {
    return (
      <div className="choose-agent-screen animate-fade-in">
        <div className="choose-header">
          <h2>Choose an AI Agent to Start</h2>
          <p>Each agent takes real action for you</p>
        </div>
        <div className="agent-grid">
          {Object.keys(AGENTS).map(key => {
            const agent = AGENTS[key];
            return (
              <div 
                key={key} 
                className="agent-card" 
                style={{ borderLeftColor: agent.color }}
                onClick={() => onOpenAgentChat(key)}
              >
                <div className="agent-icon">{agent.emoji}</div>
                <h3>{agent.name}</h3>
                <p>{agent.tagline}</p>
              </div>
            );
          })}
        </div>
        <style>{`
          .choose-agent-screen { padding: 1.5rem; padding-bottom: 5rem; overflow-y: auto; height: 100%; background: var(--nc-surface-2); }
          .choose-header h2 { margin: 0 0 0.5rem 0; font-size: 1.4rem; color: var(--nc-text-primary); }
          .choose-header p { margin: 0 0 1.5rem 0; color: var(--nc-text-secondary); font-size: 0.9rem; }
          .agent-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
          .agent-card { background: white; padding: 1.25rem 1rem; border-radius: 16px; box-shadow: var(--shadow-sm); border-left: 4px solid #ccc; cursor: pointer; transition: all 0.2s; }
          .agent-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
          .agent-icon { font-size: 2.5rem; margin-bottom: 0.5rem; }
          .agent-card h3 { font-size: 0.95rem; margin: 0 0 0.25rem 0; color: var(--nc-text-primary); }
          .agent-card p { font-size: 0.75rem; color: var(--nc-text-light); margin: 0; line-height: 1.3; }
        `}</style>
      </div>
    );
  }

  const agent = AGENTS[agentKey];
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [thinkingStep, setThinkingStep] = useState(0);
  const [readingText, setReadingText] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [activeScheme, setActiveScheme] = useState(null);
  const [showScrollBtns, setShowScrollBtns] = useState({ top: false, bottom: false });
  const [atBottom, setAtBottom] = useState(true);
  
  const messagesEndRef = useRef(null);
  const messagesTopRef = useRef(null);
  const chatAreaRef    = useRef(null);
  const thinkingInterval = useRef(null);
  const lastMsgCount   = useRef(0);
  const userJustSent   = useRef(false);
  const atBottomRef    = useRef(true); // tracks if user is near bottom

  useEffect(() => {
    // Load history
    const saved = localStorage.getItem(`nc_agent_chat_${user?.id}_${agentKey}`);
    if (saved) {
      setMessages(JSON.parse(saved));
    } else {
      const greeting = getAgentGreeting(agentKey, user);
      
      setMessages([{ 
        id: 1, 
        text: greeting, 
        sender: 'bot', 
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        isIntro: true
      }]);
    }
  }, [agentKey]);

  // Save to localStorage
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(`nc_agent_chat_${user?.id}_${agentKey}`, JSON.stringify(messages));
    }
  }, [messages]);

  // Scroll logic:
  // 1. User sends message → always scroll to bottom
  // 2. Bot replies + user is near bottom → scroll to bottom  
  // 3. Bot replies + user scrolled up reading → DON'T move them
  // 4. isTyping → only scroll if near bottom
  useEffect(() => {
    const newMsgArrived = messages.length !== lastMsgCount.current;
    if (newMsgArrived) {
      if (userJustSent.current || atBottomRef.current) {
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }, 80);
        userJustSent.current = false;
      }
      lastMsgCount.current = messages.length;
    } else if (isTyping && atBottomRef.current) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 80);
    }
  }, [messages, isTyping]);

  function handleChatScroll(e) {
    const el = e.target;
    const nearBottom = el.scrollTop >= el.scrollHeight - el.clientHeight - 100;
    atBottomRef.current = nearBottom;
    setAtBottom(nearBottom);
    setShowScrollBtns({
      top:    el.scrollTop > 120,
      bottom: !nearBottom,
    });
  }

  function scrollToTop() {
    chatAreaRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }

  const handleSend = async (textToSend = input) => {
    if (!textToSend.trim()) return;
    userJustSent.current = true; // Flag: next scroll is user-triggered
    
    const userMsg = { id: Date.now(), text: textToSend, sender: 'user', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');

    // --- Try local smart reply first (instant, no API call) ---
    const localReply = getSmartReply(textToSend, agentKey, newMessages, user);
    if (localReply !== null) {
      setMessages([...newMessages, {
        id: Date.now() + 1,
        text: localReply,
        sender: 'bot',
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      }]);
      return;
    }

    // --- Complex query: call Gemini AI ---
    setIsTyping(true);
    setThinkingStep(0);
    thinkingInterval.current = setInterval(() => {
      setThinkingStep(prev => (prev + 1) % agent.agentSteps.length);
    }, 600);

    const reply = await askGemini(newMessages, agent.systemPrompt, agentKey, user);
    
    clearInterval(thinkingInterval.current);
    setIsTyping(false);
    
    setMessages([...newMessages, { 
      id: Date.now()+1, 
      text: reply, 
      sender: 'bot', 
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
    }]);
  };

  const handleSaveToFiles = (msgText, titlePrefix) => {
    const files = JSON.parse(localStorage.getItem(`nc_files_${user?.id}`) || '[]');
    files.unshift({
      id: Date.now(),
      agentKey,
      title: `${titlePrefix} - ${new Date().toLocaleDateString()}`,
      content: msgText,
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString(),
      icon: agent.emoji,
      type: 'document'
    });
    localStorage.setItem(`nc_files_${user?.id}`, JSON.stringify(files));
    alert("✅ Saved to My Files");
  };

  const handleShare = async (text) => {
    if (navigator.share) {
      navigator.share({ title: 'NammaCivic Info', text }).catch(console.error);
    } else {
      navigator.clipboard.writeText(text);
      alert("✅ Copied to clipboard");
    }
  };

  const handleReadAloud = (text, msgId) => {
    if (readingText === msgId) {
      window.speechSynthesis.cancel();
      setReadingText(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.replace(/[*_#]/g, ''));
    
    // Add Fallbacks for TTS Language
    const voices = window.speechSynthesis.getVoices();
    const knVoice = voices.find(v => v.lang.includes('kn') || v.name.toLowerCase().includes('kannada'));
    
    if (user?.lang?.includes('ಕನ್ನಡ') && knVoice) {
      utterance.voice = knVoice;
      utterance.lang = 'kn-IN';
    } else {
      utterance.lang = 'en-IN'; // Fallback to English India
    }
    
    utterance.onend = () => setReadingText(null);
    utterance.onerror = (e) => {
       console.error("TTS Error:", e);
       setReadingText(null);
    };
    
    window.speechSynthesis.speak(utterance);
    setReadingText(msgId);
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser doesn't support Voice Input.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = user?.lang?.includes('ಕನ್ನಡ') ? 'kn-IN' : 'en-IN';
    recognition.interimResults = false;
    
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(prev => (prev + ' ' + transcript).trim());
      setIsListening(false);
    };
    recognition.onerror = (e) => {
      console.error("Speech Rec Error:", e);
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);
    
    recognition.start();
  };

  const clearChat = () => {
    if(confirm("Clear this chat history?")) {
      localStorage.removeItem(`nc_agent_chat_${user?.id}_${agentKey}`);
      window.location.reload();
    }
  };

  function renderText(text) {
    if (!text) return null;
    // Step 1: Normalize — replace literal \n with actual newline
    const normalized = text
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '  ');
    
    // Step 2: Split into lines and render each
    return normalized.split('\n').map((line, i) => {
      if (line.trim() === '') return <div key={i} style={{height:6}}/>;
      
      // Horizontal rule
      if (/^[━─=]{3,}/.test(line)) 
        return <hr key={i} style={{border:`1px solid ${agent.color}25`, margin:'8px 0'}}/>;
      
      // Bold sections like "**ACTION:**" — render as highlighted box
      if (line.includes('⚡') || line.includes('Action Required') || 
          line.includes('Next Step') || line.includes('START TODAY')) {
        return (
          <div key={i} style={{
            background:`${agent.color}12`, border:`1px solid ${agent.color}30`,
            borderRadius:8, padding:'8px 12px', margin:'8px 0',
            fontSize:13, fontWeight:600, color:agent.color
          }} dangerouslySetInnerHTML={{__html: parseBold(line, agent.color)}}/>
        )
      }

      // Table rows — detect pipe-separated content
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        if (line.includes('---')) return null; // skip separator rows
        const cells = line.split('|').filter(c => c.trim());
        const isHeader = cells.some(c => 
          c.includes('Scheme') || c.includes('Match') || c.includes('Amount'));
        return (
          <div key={i} style={{
            display:'grid', 
            gridTemplateColumns:`repeat(${cells.length}, 1fr)`,
            gap:2, marginBottom:2
          }}>
            {cells.map((cell, ci) => (
              <div key={ci} style={{
                background: isHeader ? `${agent.color}20` : ci===0 ? `${agent.color}10` : 'white',
                padding:'5px 8px', borderRadius:4, fontSize:12,
                fontWeight: isHeader || ci===0 ? 700 : 400,
                color: ci===0 ? agent.color : '#1A1A2E',
                border:`1px solid ${agent.color}20`,
                textAlign: ci>0 ? 'center' : 'left'
              }} dangerouslySetInnerHTML={{__html: parseBold(cell.trim(), agent.color)}}/>
            ))}
          </div>
        )
      }

      // Numbered list
      if (/^\d+\./.test(line.trim())) {
        return (
          <div key={i} style={{
            display:'flex', gap:8, padding:'3px 0', fontSize:13
          }}>
            <span style={{
              minWidth:22, height:22, borderRadius:'50%',
              background:`${agent.color}20`, color:agent.color,
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:11, fontWeight:700, flexShrink:0
            }}>{line.trim().match(/^\d+/)[0]}</span>
            <span dangerouslySetInnerHTML={{
              __html: parseBold(line.replace(/^\d+\./, '').trim(), agent.color)
            }}/>
          </div>
        )
      }

      // Bullet points
      if (line.trim().startsWith('•') || line.trim().startsWith('-') || 
          line.trim().startsWith('*') || line.trim().startsWith('✅') ||
          line.trim().startsWith('☐') || line.trim().startsWith('📞')) {
        return (
          <div key={i} style={{
            display:'flex', gap:8, padding:'2px 0', fontSize:13,
            alignItems:'flex-start'
          }}>
            <span style={{flexShrink:0, marginTop:1}}>
              {line.trim().startsWith('•') || line.trim().startsWith('-') || 
               line.trim().startsWith('*') ? '›' : ''}
            </span>
            <span dangerouslySetInnerHTML={{
              __html: parseBold(line.replace(/^[•\-*]/, '').trim(), agent.color)
            }}/>
          </div>
        )
      }

      // Phone numbers — make tappable
      if (/\b\d{10,12}\b/.test(line) || line.includes('Helpline') || 
          line.includes('Call') || line.includes('📞')) {
        const withLinks = line.replace(
          /(\b[0-9]{5,12}\b)/g,
          `<a href="tel:$1" style="color:${agent.color};font-weight:700;
           text-decoration:none;border-bottom:1px dashed ${agent.color}">$1</a>`
        );
        return <div key={i} style={{fontSize:13, padding:'2px 0'}}
          dangerouslySetInnerHTML={{__html: parseBold(withLinks, agent.color)}}/>
      }

      // URLs — make clickable
      if (line.includes('.gov.in') || line.includes('.nic.in') || 
          line.includes('http') || line.includes('www.')) {
        const withLinks = line.replace(
          /(https?:\/\/[^\s]+|www\.[^\s]+|[a-z0-9]+\.(gov|nic|org|in)\.[a-z.]*[^\s]*)/gi,
          (url) => {
            const href = url.startsWith('http') ? url : 'https://' + url;
            return `<a href="${href}" target="_blank" rel="noopener" 
              style="color:${agent.color};font-weight:600;
              text-decoration:none;border-bottom:2px solid ${agent.color}40;
              padding-bottom:1px">${url} ↗</a>`
          }
        );
        return <div key={i} style={{fontSize:13, padding:'2px 0'}}
          dangerouslySetInnerHTML={{__html: parseBold(withLinks, agent.color)}}/>
      }

      // Default line
      return (
        <div key={i} style={{fontSize:13.5, padding:'1px 0', lineHeight:1.6}}
          dangerouslySetInnerHTML={{__html: parseBold(line, agent.color)}}/>
      )
    })
  }

  function parseBold(text, color) {
    return text
      .replace(/\*\*(.*?)\*\*/g, `<strong style="color:${color}">$1</strong>`)
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, 
        `<code style="background:#F1F5F9;padding:2px 6px;border-radius:4px;
         font-size:12px;color:#1A1A2E">$1</code>`)
  }

  const formatBotText = (msg) => {
    // Check for interactive cards
    const raw = msg.text;
    const hasChecklist = raw.toLowerCase().includes('document checklist') || raw.toLowerCase().includes('documents needed:');
    const hasEligibility = raw.toLowerCase().includes('| match % |') || raw.toLowerCase().includes('top 3 housing scheme matches');
    const phoneMatch = raw.match(/\b\d{3,5}[-\s]?\d{6,8}\b/);
    const locationMatch = raw.match(/Nearest[^:]*:\s*([^\\n]+)/i);

    // Multi-agent simulation
    const isMultiAgent = raw.includes("Consulting") || raw.includes("Agent Active");

    const SCHEME_TRIGGERS = {
      'PMAY Urban': 'pmay_urban', 'PMAY Gramin': 'pmay_gramin',
      'Karnataka Ashraya': 'karnataka_ashraya', 'Ashraya Scheme': 'karnataka_ashraya',
      'Mudra Loan': 'mudra_shishu', 'Mudra Shishu': 'mudra_shishu',
      'PMEGP': 'pmegp', 'PM SVANidhi': 'pm_svanidhi', 'SVANidhi': 'pm_svanidhi',
      'NCS': 'ncs_job_seeker', 'PMKVY': 'pmkvy',
      'NSP': 'nsp_prematric', 'Pre-Matric Scholarship': 'nsp_prematric',
      'Sandhya Suraksha': 'sandhya_suraksha'
    }

    return (
      <div className="bot-response-content">
        {isMultiAgent && <div className="multi-agent-badge" style={{backgroundColor: agent.color}}>🤝 Collaborative AI Answer</div>}
        
        {renderText(msg.text)}
        
        {(() => {
          const foundSchemes = []
          Object.entries(SCHEME_TRIGGERS).forEach(([name, id]) => {
            if (msg.text.includes(name) && !foundSchemes.find(s => s.id === id)) {
              foundSchemes.push({ name, id })
            }
          })
          if (foundSchemes.length === 0) return null
          return (
            <div style={{ marginTop:10, display:'flex', flexDirection:'column', gap:6 }}>
              {foundSchemes.slice(0,3).map(scheme => (
                <button key={scheme.id} onClick={() => setActiveScheme(scheme.id)} style={{
                  background:`linear-gradient(135deg, ${agent.color}, ${agent.color}BB)`,
                  color:'white', border:'none', borderRadius:10, padding:'10px 16px',
                  fontSize:13, fontWeight:700, cursor:'pointer', textAlign:'left',
                  display:'flex', justifyContent:'space-between', alignItems:'center',
                  boxShadow:`0 4px 12px ${agent.color}30`
                }}>
                  <span>🚀 Apply: {scheme.name}</span>
                  <span style={{ fontSize:18 }}>›</span>
                </button>
              ))}
            </div>
          )
        })()}

        {/* Render Interactive Cards at bottom of message */}
        <div className="interactive-cards-container">
          {hasChecklist && <ChecklistCard content={raw} onSave={() => handleSaveToFiles(raw, 'Checklist')} />}
          {hasEligibility && <EligibilityCard content={raw} />}
          {phoneMatch && <CallCard number={phoneMatch[0]} />}
          {locationMatch && <LocationCard address={locationMatch[1]} />}
        </div>
      </div>
    );
  };

  return (
    <div className="agent-chat-screen animate-fade-in">
      {/* Frozen Agent Header */}
      <div className="agent-header" style={{ borderBottom: `3px solid ${agent.color}`, background: `${agent.color}15` }}>
        <button className="back-btn" onClick={onClose}>←</button>
        <div className="header-info">
          <div className="agent-title">
            <span className="emoji">{agent.emoji}</span>
            <h3>{agent.name}</h3>
            <span className="ai-badge">🤖 AI-Powered</span>
          </div>
          <p>{agent.tagline}</p>
        </div>
        <button className="menu-btn" onClick={clearChat}>🗑️</button>
      </div>

      {/* Scrollable chat area */}
      <div className="chat-messages scroll-area" ref={chatAreaRef} onScroll={handleChatScroll}>
        <div ref={messagesTopRef} />
        {messages.map((msg, i) => (
          <div key={msg.id}>
            <div className={`message-row ${msg.sender}`}>
              {msg.sender === 'bot' && <div className="msg-avatar" style={{background: agent.color}}>{agent.emoji}</div>}
              <div className={`message-bubble ${msg.sender}`}>
                {msg.sender === 'bot' ? formatBotText(msg) : msg.text}
                <div className="message-time">{msg.time} {msg.sender === 'user' && '✓✓'}</div>
              </div>
            </div>
            
            {/* Actions for bot messages */}
            {msg.sender === 'bot' && !msg.isIntro && (
              <div className="msg-actions">
                <button onClick={() => handleSaveToFiles(msg.text, 'Agent Output')}>📁 Save</button>
                <button onClick={() => handleShare(msg.text)}>📤 Share</button>
                <button onClick={() => handleReadAloud(msg.text, msg.id)}>
                  {readingText === msg.id ? '⏹️ Stop' : '🔊 Read Aloud'}
                </button>
              </div>
            )}
            
            {/* Starter Prompts below Intro */}
            {msg.isIntro && i === 0 && (
              <div className="starter-prompts-scroll">
                {agent.starterPrompts.map((p, idx) => (
                  <button key={idx} className="starter-chip" onClick={() => handleSend(p)}>{p}</button>
                ))}
              </div>
            )}
          </div>
        ))}
        
        {isTyping && (
          <div className="message-row bot">
            <div className="msg-avatar" style={{background: agent.color}}>{agent.emoji}</div>
            <div className="message-bubble bot thinking-bubble">
              <span className="gear-icon">⚙️</span>
              <span className="thinking-text">{agent.agentSteps[thinkingStep]}</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Floating Scroll Buttons */}
      {(showScrollBtns.top || showScrollBtns.bottom) && (
        <div style={{
          position: 'absolute', right: 12, bottom: 80, display: 'flex',
          flexDirection: 'column', gap: 6, zIndex: 30,
        }}>
          {showScrollBtns.top && (
            <button onClick={scrollToTop} style={{
              width: 36, height: 36, borderRadius: '50%',
              background: `${agent.color}E0`, color: 'white', border: 'none',
              fontSize: 16, cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 4px 12px ${agent.color}50`,
            }} title="Scroll to top">↑</button>
          )}
          {showScrollBtns.bottom && (
            <button onClick={scrollToBottom} style={{
              width: 36, height: 36, borderRadius: '50%',
              background: agent.color, color: 'white', border: 'none',
              fontSize: 16, cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 4px 12px ${agent.color}60`,
              animation: 'pulse-scroll 2s ease-in-out infinite',
            }} title="Scroll to latest">↓</button>
          )}
        </div>
      )}

      {activeScheme && (
        <ApplySchemeModal 
          schemeId={activeScheme} 
          agentColor={agent.color}
          user={user}
          onClose={() => setActiveScheme(null)}
        />
      )}

      {/* Frozen Input Bar — outside scroll container, always visible */}
      <div className="chat-input-area">
        <div className="input-wrapper">
          <button 
            className={`mic-btn ${isListening ? 'listening pulse' : ''}`} 
            onClick={startListening}
            title="Voice Input"
          >
            {isListening ? '🔴' : '🎤'}
          </button>
          <input 
            type="text" 
            placeholder="Type your situation..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if(e.key === 'Enter') handleSend(); }}
          />
          <button className={`send-btn ${input.trim() ? 'active' : ''}`} onClick={() => handleSend()} style={{ background: input.trim() ? agent.color : '#ccc' }}>
            ↑
          </button>
        </div>
      </div>

      <style>{`
        .agent-chat-screen {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #F8FAFC;
          position: relative;
          overflow: hidden;  /* Critical: prevents whole page from scrolling */
        }
        .agent-header {
          display: flex;
          align-items: center;
          padding: 0.75rem 1rem;
          position: sticky;
          top: 0;
          z-index: 50;
          backdrop-filter: blur(16px);
          flex-shrink: 0;  /* Never shrinks — stays frozen */
        }
        .back-btn { font-size: 1.5rem; background: none; border: none; padding: 0 10px 0 0; cursor: pointer; color: var(--nc-text-primary); }
        .header-info { flex: 1; }
        .agent-title { display: flex; align-items: center; gap: 8px; margin-bottom: 2px; }
        .agent-title h3 { margin: 0; font-size: 1.1rem; color: var(--nc-text-primary); }
        .ai-badge { background: #16A34A; color: white; font-size: 0.6rem; padding: 2px 6px; border-radius: 10px; font-weight: 700; margin-left: auto; }
        .header-info p { margin: 0; font-size: 0.75rem; color: var(--nc-text-secondary); line-height: 1.2; }
        .menu-btn { background: none; border: none; font-size: 1.2rem; opacity: 0.5; padding-left: 10px; }
        
        .chat-messages {
          flex: 1;
          padding: 1rem;
          overflow-y: auto;
          overflow-x: hidden;
          padding-bottom: 1rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          scroll-behavior: smooth;
          min-height: 0;
          /* Custom scrollbar — thin visible strip on right */
          scrollbar-width: thin;
          scrollbar-color: rgba(0,0,0,0.18) transparent;
        }
        .chat-messages::-webkit-scrollbar { width: 4px; }
        .chat-messages::-webkit-scrollbar-track { background: transparent; }
        .chat-messages::-webkit-scrollbar-thumb {
          background: rgba(0,48,135,0.22);
          border-radius: 4px;
        }
        .chat-messages::-webkit-scrollbar-thumb:hover {
          background: rgba(0,48,135,0.4);
        }
        
        .message-row { display: flex; gap: 10px; align-items: flex-end; }
        .message-row.user { justify-content: flex-end; }
        .msg-avatar { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; color: white; flex-shrink: 0; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
        
        .message-bubble { padding: 0.8rem 1rem; max-width: 85%; font-size: 0.95rem; line-height: 1.5; border-radius: 16px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
        .message-bubble.user { background: var(--nc-gradient); color: white; border-bottom-right-radius: 4px; }
        .message-bubble.bot { background: white; color: var(--nc-text-primary); border-bottom-left-radius: 4px; border: 1px solid var(--nc-border); }
        
        .message-time { font-size: 0.65rem; text-align: right; margin-top: 6px; opacity: 0.7; }
        
        .bot-response-content { display: flex; flex-direction: column; gap: 10px; }
        .multi-agent-badge { color: white; font-size: 0.75rem; padding: 4px 8px; border-radius: 6px; font-weight: 600; align-self: flex-start; margin-bottom: 8px; }
        
        .alert-box { padding: 10px 12px; border-radius: 8px; margin: 10px 0; font-size: 0.9rem; }
        .alert-action { background: rgba(37, 99, 235, 0.1); border-left: 4px solid #2563EB; }
        .alert-match { background: rgba(22, 163, 74, 0.1); border-left: 4px solid #16A34A; }
        .alert-emergency { background: rgba(220, 38, 38, 0.1); border-left: 4px solid #DC2626; color: #991B1B; }
        .alert-step { background: rgba(217, 119, 6, 0.1); border-left: 4px solid #D97706; }
        
        .interactive-cards-container { display: flex; flex-direction: column; gap: 10px; margin-top: 10px; }
        .action-card { border: 1px solid var(--nc-border); border-radius: 12px; overflow: hidden; background: #FAFAFA; }
        .card-header { padding: 8px 12px; font-size: 0.85rem; font-weight: 700; background: rgba(0,0,0,0.03); border-bottom: 1px solid var(--nc-border); }
        .card-body { padding: 12px; }
        
        /* Checklist */
        .check-item { display: flex; gap: 10px; align-items: flex-start; margin-bottom: 8px; cursor: pointer; font-size: 0.9rem; }
        .checkbox { width: 18px; height: 18px; border: 2px solid #ccc; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; color: white; flex-shrink: 0; margin-top: 2px; }
        .checkbox.checked { background: #16A34A; border-color: #16A34A; }
        .struck { text-decoration: line-through; opacity: 0.6; }
        .progress-bar { height: 6px; background: #E2E8F0; border-radius: 3px; margin: 15px 0 5px; overflow: hidden; }
        .progress-fill { height: 100%; background: #16A34A; transition: width 0.3s; }
        .progress-text { font-size: 0.75rem; color: var(--nc-text-secondary); text-align: right; margin-bottom: 10px; }
        .btn-save { width: 100%; padding: 8px; background: white; border: 1px solid var(--nc-border); border-radius: 6px; font-weight: 600; cursor: pointer; }
        
        /* Eligibility */
        .eligibility-card h3 { margin: 0 0 10px 0; font-size: 1rem; color: var(--nc-blue); }
        .match-bar-container { height: 8px; background: #E2E8F0; border-radius: 4px; overflow: hidden; }
        .match-bar-fill { height: 100%; background: var(--nc-gradient); }
        .match-text { font-size: 0.75rem; font-weight: 700; color: var(--nc-blue); margin-top: 4px; text-align: right; }
        .benefit-text { margin: 10px 0; font-size: 0.9rem; }
        .btn-action { background: var(--nc-blue); color: white; padding: 8px 16px; border: none; border-radius: 6px; font-weight: 600; width: 100%; cursor: pointer; }
        
        /* Call & Map */
        .number-text { margin: 0 0 15px 0; font-size: 1.5rem; text-align: center; letter-spacing: 1px; color: var(--nc-text-primary); }
        .call-actions { display: flex; gap: 10px; }
        .btn-call, .btn-wa, .btn-map { flex: 1; padding: 10px; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; color: white; }
        .btn-call { background: #2563EB; }
        .btn-wa { background: #16A34A; }
        .btn-map { background: #475569; width: 100%; }
        
        /* Actions Row */
        .msg-actions { display: flex; gap: 8px; margin-left: 42px; margin-top: 4px; }
        .msg-actions button { background: white; border: 1px solid var(--nc-border); padding: 4px 10px; border-radius: 12px; font-size: 0.7rem; font-weight: 600; color: var(--nc-text-secondary); cursor: pointer; }
        
        /* Starter Prompts */
        .starter-prompts-scroll { display: flex; gap: 10px; overflow-x: auto; padding: 10px 0 10px 42px; scrollbar-width: none; }
        .starter-prompts-scroll::-webkit-scrollbar { display: none; }
        .starter-chip { background: white; border: 1px solid var(--nc-blue); color: var(--nc-blue); padding: 8px 12px; border-radius: 16px; font-size: 0.85rem; white-space: nowrap; cursor: pointer; box-shadow: 0 2px 4px rgba(37,99,235,0.1); }
        
        /* Thinking Indicator */
        .thinking-bubble { display: flex; align-items: center; gap: 10px; background: rgba(0,0,0,0.03) !important; color: var(--nc-text-secondary) !important; font-style: italic; }
        .gear-icon { display: inline-block; animation: spin 2s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        
        .chat-input-area {
          background: white;
          padding: 10px 15px;
          border-top: 1px solid var(--nc-border);
          flex-shrink: 0;  /* Never scrolls away — always frozen at bottom */
          z-index: 10;
          padding-bottom: calc(10px + env(safe-area-inset-bottom, 0px));
          box-shadow: 0 -2px 10px rgba(0,0,0,0.05);
        }
        .input-wrapper { display: flex; gap: 10px; align-items: center; background: #F1F5F9; border-radius: 24px; padding: 6px 6px 6px 10px; }
        .input-wrapper input { flex: 1; border: none; background: transparent; font-size: 0.95rem; outline: none; }
        .send-btn { width: 36px; height: 36px; border-radius: 50%; border: none; color: white; font-size: 1.2rem; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.3s; }
        .mic-btn { background: none; border: none; font-size: 1.2rem; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 4px; border-radius: 50%; }
        .mic-btn.listening { background: rgba(220, 38, 38, 0.1); animation: pulse-red 1.5s infinite; }
        @keyframes pulse-red { 0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.4); } 70% { box-shadow: 0 0 0 6px rgba(220, 38, 38, 0); } 100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); } }
        @keyframes pulse-scroll { 0%,100% { transform: scale(1); box-shadow: 0 4px 12px rgba(0,0,0,0.25); } 50% { transform: scale(1.08); box-shadow: 0 6px 20px rgba(0,0,0,0.35); } }
      `}</style>
    </div>
  );
}
