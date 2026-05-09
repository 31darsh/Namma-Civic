import { useState, useEffect, useRef } from 'react';
import { askGemini } from './gemini';

export default function ChatScreen({ user, startCategory }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [langDetected, setLangDetected] = useState(null);
  
  const messagesEndRef = useRef(null);

  // Initialize from startCategory or history
  useEffect(() => {
    const loaded = loadSession(startCategory);
    if (loaded && loaded.length > 0) {
      setMessages(loaded);
    } else {
      const initialMsg = startCategory 
        ? `I see you need help with ${startCategory}. What specifically are you looking for?`
        : "Namaskara! I am CivicBot. How can I help you today?";
      setMessages([{ id: 1, text: initialMsg, sender: 'bot', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }]);
    }
  }, [startCategory]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    saveSession(startCategory, messages);
  }, [messages]);

  const loadSession = (cat) => {
    try {
      const allChats = JSON.parse(localStorage.getItem(`nc_chats_${user?.id}`) || '[]');
      // For demo, just find the first chat matching category or return empty
      const chat = allChats.find(c => c.category === cat);
      return chat ? chat.messages : null;
    } catch(e) { return null; }
  };

  const saveSession = (cat, msgs) => {
    if (msgs.length < 2) return;
    try {
      let allChats = JSON.parse(localStorage.getItem(`nc_chats_${user?.id}`) || '[]');
      let existing = allChats.findIndex(c => c.category === cat);
      if (existing >= 0) {
        allChats[existing].messages = msgs;
        allChats[existing].lastUpdated = new Date().toISOString();
      } else {
        allChats.push({ id: Date.now(), category: cat || 'general', title: msgs[1]?.text.substring(0, 30) || 'New Chat', messages: msgs, lastUpdated: new Date().toISOString() });
      }
      localStorage.setItem(`nc_chats_${user?.id}`, JSON.stringify(allChats));
    } catch(e) {}
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { id: Date.now(), text: input, sender: 'user', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    // Simple language detection for UI
    if (/[ಅ-ೞ]/.test(input)) setLangDetected('ಕನ್ನಡ');
    else if (/[अ-ह]/.test(input)) setLangDetected('हिंदी');
    else setLangDetected(null);

    const reply = await askGemini(newMessages, user?.lang || 'English', startCategory);
    
    setIsTyping(false);
    setMessages([...newMessages, { id: Date.now()+1, text: reply, sender: 'bot', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }]);
  };

  const handleMic = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Voice input not supported in this browser.");
      return;
    }
    
    setIsRecording(true);
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    // Set language based on user prefs
    const langMap = {'English': 'en-IN', 'ಕನ್ನಡ Kannada': 'kn-IN', 'हिंदी Hindi': 'hi-IN'};
    recognition.lang = langMap[user?.lang] || 'en-IN';
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        setInput(prev => prev + (prev ? ' ' : '') + finalTranscript);
      }
    };

    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);
    recognition.start();
  };

  const clearChat = () => {
    if(confirm("Clear this conversation?")) {
      setMessages([{ id: 1, text: "Conversation cleared. How can I help?", sender: 'bot', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }]);
      let allChats = JSON.parse(localStorage.getItem(`nc_chats_${user?.id}`) || '[]');
      allChats = allChats.filter(c => c.category !== startCategory);
      localStorage.setItem(`nc_chats_${user?.id}`, JSON.stringify(allChats));
    }
  };

  const formatText = (text) => {
    // Basic markdown replacement
    let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // Highlight next step
    if (formatted.includes('**Next Step:**') || formatted.includes('Next Step:')) {
      formatted = formatted.replace(/\*?\*?Next Step:\*?\*?\s*(.*)/g, '<div class="next-step-box"><strong>Next Step:</strong> $1</div>');
    }
    return <div dangerouslySetInnerHTML={{ __html: formatted }} />;
  };

  return (
    <div className="chat-screen animate-fade-in">
      
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-info">
          <div className="bot-avatar">
            <span className="online-dot"></span>
            🏛️
          </div>
          <div>
            <h3>CivicBot</h3>
            <p>Powered by Gemini AI</p>
          </div>
        </div>
        <button className="clear-btn" onClick={clearChat}>🗑️</button>
      </div>

      {/* Context Chips */}
      {!startCategory && messages.length < 3 && (
        <div className="context-chips">
          {['🏠 Housing', '💼 Jobs', '💰 Funding', '🎓 Education'].map(c => (
            <button key={c} className="context-chip" onClick={() => setInput(`I need help with ${c}`)}>{c}</button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="chat-messages scroll-area">
        <div className="date-separator">Today</div>
        
        {messages.map((msg) => (
          <div key={msg.id} className={`message-row ${msg.sender}`}>
            {msg.sender === 'bot' && <div className="msg-avatar">🏛️</div>}
            <div className={`message-bubble ${msg.sender}`}>
              {formatText(msg.text)}
              <div className="message-time">
                {msg.time} {msg.sender === 'user' && <span className="read-ticks">✓✓</span>}
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="message-row bot">
            <div className="msg-avatar">🏛️</div>
            <div className="message-bubble bot typing-indicator-bubble">
              <span className="dot"></span><span className="dot"></span><span className="dot"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="chat-input-area">
        {langDetected && <div className="lang-detected">Responding in: {langDetected} 🇮🇳</div>}
        <div className="input-wrapper">
          <button className="icon-btn" onClick={() => alert("PDF/Image upload coming soon")}>📎</button>
          <textarea 
            placeholder={isRecording ? "Listening..." : "Ask anything... (ಕನ್ನಡ, हिंदी, Eng)"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            rows="1"
          />
          <button className={`icon-btn mic-btn ${isRecording ? 'recording' : ''}`} onClick={handleMic}>🎤</button>
          <button className={`send-btn ${input.trim() ? 'active' : ''}`} onClick={handleSend}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="white"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
          </button>
        </div>
      </div>

      <style>{`
        .chat-screen {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #F0F2F5; /* WhatsApp Web BG */
        }
        .chat-header {
          background: white;
          padding: 0.8rem 1rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--nc-border);
          box-shadow: var(--shadow-sm);
          z-index: 2;
        }
        .chat-header-info { display: flex; align-items: center; gap: 10px; }
        .bot-avatar {
          width: 36px; height: 36px; background: var(--nc-surface-2); border-radius: 50%;
          display: flex; align-items: center; justify-content: center; font-size: 1.2rem;
          position: relative;
        }
        .online-dot { position: absolute; bottom: 0; right: 0; width: 10px; height: 10px; background: #25D366; border-radius: 50%; border: 2px solid white; }
        .chat-header h3 { margin: 0; font-size: 1rem; color: var(--nc-text-primary); }
        .chat-header p { margin: 0; font-size: 0.7rem; color: var(--nc-text-secondary); }
        .clear-btn { font-size: 1.2rem; opacity: 0.5; }

        .context-chips {
          display: flex; gap: 8px; padding: 1rem; overflow-x: auto; background: #F0F2F5; -webkit-overflow-scrolling: touch;
        }
        .context-chips::-webkit-scrollbar { display: none; }
        .context-chip {
          background: white; border: 1px solid var(--nc-border); padding: 0.4rem 0.8rem;
          border-radius: 16px; font-size: 0.8rem; white-space: nowrap; box-shadow: var(--shadow-sm);
        }

        .chat-messages {
          flex: 1;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          overflow-y: auto;
        }
        .date-separator {
          align-self: center; background: rgba(0,0,0,0.05); color: var(--nc-text-secondary);
          padding: 0.3rem 0.8rem; border-radius: 12px; font-size: 0.75rem; margin-bottom: 0.5rem;
        }
        
        .message-row { display: flex; align-items: flex-end; gap: 8px; margin-bottom: 0.5rem; }
        .message-row.user { justify-content: flex-end; }
        .msg-avatar { width: 28px; height: 28px; background: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.9rem; box-shadow: var(--shadow-sm); }
        
        .message-bubble {
          padding: 0.6rem 1rem;
          max-width: 80%;
          box-shadow: var(--shadow-sm);
          font-size: 0.95rem;
          line-height: 1.4;
          position: relative;
        }
        .message-bubble.user {
          background: var(--nc-gradient); color: white;
          border-radius: 18px 18px 4px 18px;
        }
        .message-bubble.bot {
          background: white; color: var(--nc-text-primary);
          border-radius: 18px 18px 18px 4px;
        }
        .message-time {
          font-size: 0.65rem; text-align: right; margin-top: 4px;
          color: inherit; opacity: 0.7;
        }
        .read-ticks { color: #34B7F1; margin-left: 4px; font-weight: bold; }

        .next-step-box {
          background: rgba(22, 163, 74, 0.1);
          border-left: 3px solid #16A34A;
          padding: 0.5rem;
          margin-top: 0.5rem;
          border-radius: 4px;
          font-size: 0.85rem;
        }

        .typing-indicator-bubble { display: flex; align-items: center; gap: 4px; padding: 1rem !important; }
        .typing-indicator-bubble .dot {
          width: 6px; height: 6px; background: var(--nc-text-light); border-radius: 50%;
          animation: typingBounce 1.4s infinite ease-in-out both;
        }
        .typing-indicator-bubble .dot:nth-child(1) { animation-delay: -0.32s; }
        .typing-indicator-bubble .dot:nth-child(2) { animation-delay: -0.16s; }
        @keyframes typingBounce { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1); } }

        .chat-input-area {
          background: white; padding: 0.8rem 1rem; border-top: 1px solid var(--nc-border);
          position: sticky; bottom: 0; z-index: 10;
        }
        .lang-detected { font-size: 0.7rem; color: var(--nc-blue); text-align: center; margin-bottom: 0.5rem; font-weight: 500; }
        .input-wrapper { display: flex; align-items: flex-end; gap: 8px; background: var(--nc-surface-2); border-radius: 24px; padding: 0.4rem; }
        .icon-btn { font-size: 1.2rem; padding: 0.5rem; color: var(--nc-text-secondary); }
        .mic-btn.recording { color: var(--nc-error); animation: pulseRed 1.5s infinite; }
        @keyframes pulseRed { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
        
        textarea {
          flex: 1; border: none; background: transparent; padding: 0.6rem 0;
          font-size: 0.95rem; resize: none; max-height: 100px; outline: none;
        }
        .send-btn {
          width: 40px; height: 40px; border-radius: 50%; background: #ccc;
          display: flex; align-items: center; justify-content: center; transition: all 0.3s;
        }
        .send-btn.active { background: var(--nc-gradient); }
      `}</style>
    </div>
  );
}
