import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Send, 
  Volume2, 
  VolumeX, 
  Sparkles,
  ShieldAlert,
  Globe,
  Navigation
} from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

// Supported Indic Languages
const LANGUAGES = [
  { code: 'en-IN', label: 'English (India)', flag: '🇮🇳' },
  { code: 'ta-IN', label: 'தமிழ் (Tamil)', flag: '🇮🇳' },
  { code: 'hi-IN', label: 'हिन्दी (Hindi)', flag: '🇮🇳' },
  { code: 'te-IN', label: 'తెలుగు (Telugu)', flag: '🇮🇳' },
  { code: 'ml-IN', label: 'മലയാളം (Malayalam)', flag: '🇮🇳' }
];

const MULTILINGUAL_COMMANDS = {
  'en-IN': [
    "How many deliveries am I going to do today?",
    "What product is in this parcel and how much amount?",
    "Is this order cash on delivery or prepaid?",
    "What are all the products in my vehicle?",
    "Show route navigation",
    "Where is my next customer?",
    "Call the customer.",
    "The customer is not answering.",
    "Order delivered successfully.",
    "Scan this parcel.",
    "What is my total earnings today in rupees?"
  ],
  'ta-IN': [
    "இன்னைக்கு எத்தனை டெலிவரி பண்ணனும்?",
    "அடுத்த பார்சல்ல என்ன பொருள் இருக்கு விலை எவ்வளவு?",
    "கஸ்டமர்கிட்ட பணம் வாங்கணுமா (COD)?",
    "வண்டியில என்னென்ன பொருட்கள் இருக்கு?",
    "உடையக்கூடிய பொருள் எதாவது இருக்கா?",
    "ரூட் நேவிகேஷன் காட்டு",
    "அடுத்த டெலிவரி காட்டு",
    "கஸ்டமருக்கு கால் பண்ணு",
    "டெலிவரி முடிஞ்சுது",
    "இன்றைய வருமானம் எவ்வளவு ரூபாய்?",
    "பார்சல் ஸ்கேன் பண்ணு"
  ],
  'hi-IN': [
    "आज मुझे कितनी डिलीवरी करनी है?",
    "पार्सल में क्या सामान है और कीमत कितनी है?",
    "क्या यह कैश ऑन डिलीवरी (COD) है या प्रीपेड?",
    "गाड़ी में कुल कितना सामान है?",
    "रूट नेविगेशन दिखाओ",
    "अगली डिलीवरी दिखाओ",
    "कस्टमर को कॉल करो",
    "डिलीवरी पूरी हो गई",
    "आज की कुल कमाई कितने रुपये है?"
  ],
  'te-IN': [
    "తదుపరి డెలివరీ చూపించు",
    "కస్టమర్‌కు కాల్ చేయి",
    "డెలివరీ పూర్తయింది",
    "ఈరోజు సంపాదన ఎన్ని రూపాయలు?",
    "ట్రాఫిక్ ఎక్కువగా ఉంది, వేరే దారి చూడు",
    "పార్సిల్ స్కాన్ చేయి",
    "కస్టమర్ ఫోన్ ఎత్తడం లేదు"
  ],
  'ml-IN': [
    "അടുത്ത ഡെലിവറി കാണിക്കൂ",
    "കസ്റ്റമറെ വിളിക്കൂ",
    "ഡെലിവറി കഴിഞ്ഞു",
    "ഇന്നത്തെ വരുമാനം എത്ര രൂപയാണ്?",
    "വലിയ ട്രാഫിക് ആണ്, മറ്റൊരു വഴി കാണിക്കൂ",
    "പാഴ്സൽ സ്കാൻ ചെയ്യൂ",
    "കസ്റ്റമർ ഫോൺ എടുക്കുന്നില്ല"
  ]
};

const WELCOME_MESSAGES = {
  'en-IN': 'Delivery Copilot is online. Speak your command naturally in English, Tamil, Hindi, Telugu, or Malayalam.',
  'ta-IN': 'வணக்கம்! டெலிவரி கோபைலட் தயார். உங்கள் கட்டளையை தமிழில் பேசுங்கள் (எ.கா: அடுத்த டெலிவரி காட்டு, கால் பண்ணு, வருமானம் எவ்வளவு).',
  'hi-IN': 'नमस्ते! डिलीवरी कोपायलट तैयार है. हिंदी में बोलें (जैसे: अगली डिलीवरी दिखाओ, कॉल करो, आज की कमाई कितनी है).',
  'te-IN': 'నమస్కారం! డెలివరీ కోపైలట్ సిద్ధంగా ఉంది. తెలుగులో మాట్లాడండి (ఉదా: తదుపరి డెలివరీ, కాల్ చేయి, ఈరోజు సంపాదన).',
  'ml-IN': 'നമസ്കാരം! ഡെലിവറി കോപൈലറ്റ് റെഡിയാണ്. മലയാളത്തിൽ സംസാരിക്കൂ (ഉദാ: അടുത്ത ഡെലിവറി, കസ്റ്റമറെ വിളിക്കൂ, ഇന്നത്തെ വരുമാനം).'
};

export default function VoiceAssistant({ currentSpeed = 0, onNavigate, onScan }) {
  const [selectedLanguage, setSelectedLanguage] = useState('ta-IN'); // Default to Tamil as requested
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: WELCOME_MESSAGES['ta-IN'],
      actionType: 'INFO',
      timestamp: '09:30'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [simulatedSpeed, setSimulatedSpeed] = useState(currentSpeed);
  const [errorNotice, setErrorNotice] = useState('');

  const recognitionRef = useRef(null);
  const SpeechRecognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

  // Update welcome message on language switch
  const handleLanguageChange = (langCode) => {
    setSelectedLanguage(langCode);
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-lang`,
        sender: 'assistant',
        text: WELCOME_MESSAGES[langCode] || WELCOME_MESSAGES['en-IN'],
        actionType: 'INFO',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text, langCode) => {
    if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode || selectedLanguage;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Attempt to pick a matching Indic voice if available
    const voices = window.speechSynthesis.getVoices();
    const targetLang = (langCode || selectedLanguage).split('-')[0];
    const matchedVoice = voices.find(v => v.lang.startsWith(targetLang) || v.lang.includes(targetLang));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const sendVoiceCommand = async (commandText) => {
    const query = commandText.trim();
    if (!query || isProcessing) return;

    setErrorNotice('');
    setInputText('');
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-user`, sender: 'user', text: query, timestamp: nowTime }
    ]);
    setIsProcessing(true);

    try {
      const res = await fetch(`${API_BASE}/voice/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcription: query,
          driver_id: 'DRV-001',
          driver_speed: simulatedSpeed,
          language: selectedLanguage
        })
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const reply = data.reply_text || 'சரிங்க.';
      const resLang = data.language || selectedLanguage;

      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-assistant`,
          sender: 'assistant',
          text: reply,
          actionType: data.action_type,
          intent: data.data?.intent,
          payload: data.data?.payload,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);

      speakText(reply, resLang);

      if ((data.action_type === 'START_NAV' || data.action_type === 'PROMPT_NAVIGATE') && onNavigate) {
        setTimeout(() => onNavigate(), 1200);
      } else if (data.action_type === 'SCAN_READY' && onScan) {
        setTimeout(() => onScan(), 1200);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          sender: 'assistant',
          text: `Backend connection error: ${err.message}`,
          actionType: 'ERROR',
          timestamp: nowTime
        }
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleListening = () => {
    if (!SpeechRecognition) {
      setErrorNotice('Web speech recognition is not supported in this browser. Please use text input or quick prompt chips.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    setErrorNotice('');
    const recognition = new SpeechRecognition();
    recognition.lang = selectedLanguage; // Set to ta-IN, hi-IN, te-IN, ml-IN, or en-IN
    recognition.interimResults = true;
    recognition.continuous = false;

    let recognizedResult = '';

    recognition.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const str = e.results[i][0].transcript;
        if (e.results[i].isFinal) recognizedResult += str;
        else interim += str;
      }
      setInputText((recognizedResult || interim).trim());
    };

    recognition.onerror = (e) => {
      setErrorNotice(`Microphone error: ${e.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (recognizedResult.trim()) {
        sendVoiceCommand(recognizedResult);
      }
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const isSpeedLocked = simulatedSpeed > 20.0;
  const currentCommands = MULTILINGUAL_COMMANDS[selectedLanguage] || MULTILINGUAL_COMMANDS['en-IN'];

  return (
    <div className="main-content animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Top Controls & Language Selector */}
      <div className="top-bar">
        <div>
          <h1 className="headline-lg">AI Voice Copilot (பலமொழி ஆதரவு)</h1>
          <p className="body-lg">
            Hands-Free Indian Multilingual Delivery Assistant · தமிழ் · हिन्दी · తెలుగు · മലയാളം · English
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          {/* Speed Simulation Controller for Testing Safety Lock */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'var(--bg-card)',
            padding: '8px 16px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-subtle)'
          }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Driving Speed:</span>
            <input 
              type="range" 
              min="0" 
              max="60" 
              value={simulatedSpeed} 
              onChange={(e) => setSimulatedSpeed(parseFloat(e.target.value))}
              style={{ width: '80px', accentColor: isSpeedLocked ? 'var(--status-failed)' : 'var(--accent-cyan)' }}
            />
            <span style={{ fontSize: '13px', fontWeight: 700, color: isSpeedLocked ? 'var(--status-failed)' : 'var(--accent-cyan)' }}>
              {simulatedSpeed.toFixed(0)} km/h
            </span>
          </div>

          <button
            onClick={() => setTtsEnabled(!ttsEnabled)}
            className="copilot-btn copilot-btn-outline"
            style={{ padding: '8px 16px' }}
          >
            {ttsEnabled ? <Volume2 size={18} color="var(--accent-cyan)" /> : <VolumeX size={18} color="var(--text-muted)" />}
            <span style={{ fontSize: '13px' }}>{ttsEnabled ? 'Voice Reply On' : 'Muted'}</span>
          </button>
        </div>
      </div>

      {/* Language Selector Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        background: 'var(--bg-card)',
        padding: '10px 18px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-subtle)',
        flexWrap: 'wrap'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-cyan)', fontSize: '13px', fontWeight: 700, marginRight: '8px' }}>
          <Globe size={18} />
          <span>Speech Language (மொழி):</span>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {LANGUAGES.map((lang) => {
            const isSelected = selectedLanguage === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  border: isSelected ? '1px solid var(--accent-cyan)' : '1px solid var(--border-subtle)',
                  background: isSelected ? 'rgba(0, 240, 255, 0.15)' : 'var(--bg-surface)',
                  color: isSelected ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                  fontSize: '12px',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'var(--transition-smooth)'
                }}
              >
                <span>{lang.flag}</span>
                <span>{lang.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Safety Alert if speed > 20 km/h */}
      {isSpeedLocked && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          padding: '14px 20px',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          color: '#FECACA'
        }}>
          <ShieldAlert size={24} color="var(--status-failed)" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '14px' }}>SAFETY LOCKOUT ACTIVE (Speed &gt; 20 km/h)</div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>
              Manual mobile screen interaction is disabled while vehicle is moving. Speak hands-free in your chosen language!
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Visualizer & Chat */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 420px) 1fr', gap: '24px', flex: 1, minHeight: 0 }}>
        
        {/* Left Side: Animated Voice Orb & States */}
        <div className="copilot-card copilot-card-highlight" style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: '20px'
        }}>
          {/* Animated Central Orb */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={toggleListening}
              style={{
                width: '126px',
                height: '126px',
                borderRadius: '50%',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isListening 
                  ? 'radial-gradient(circle, #EF4444 0%, #B91C1C 100%)' 
                  : isSpeaking
                    ? 'radial-gradient(circle, var(--accent-cyan) 0%, var(--accent-blue) 100%)'
                    : isProcessing
                      ? 'radial-gradient(circle, #F59E0B 0%, #D97706 100%)'
                      : 'linear-gradient(135deg, var(--accent-blue) 0%, #0044BB 100%)',
                color: '#FFFFFF',
                boxShadow: isListening 
                  ? '0 0 40px rgba(239, 68, 68, 0.6)' 
                  : isSpeaking 
                    ? '0 0 40px var(--accent-cyan-glow)' 
                    : '0 8px 30px rgba(0, 102, 255, 0.4)',
                transition: 'var(--transition-smooth)'
              }}
            >
              {isListening ? <MicOff size={50} /> : <Mic size={50} />}
            </button>
          </div>

          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#FFF' }}>
              {isListening ? 'Listening (கேட்கிறது)...' : isProcessing ? 'AI Agent Processing...' : isSpeaking ? 'Copilot Speaking...' : 'Tap Mic & Speak'}
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--accent-cyan)', marginTop: '4px' }}>
              Active Locale: {LANGUAGES.find(l => l.code === selectedLanguage)?.label} · INR (₹)
            </p>
          </div>

          {/* Audio Visualizer Waves */}
          {isListening && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '36px' }}>
              <div className="wave-bar" style={{ animationDelay: '0.1s' }} />
              <div className="wave-bar" style={{ animationDelay: '0.3s' }} />
              <div className="wave-bar" style={{ animationDelay: '0.5s' }} />
              <div className="wave-bar" style={{ animationDelay: '0.2s' }} />
              <div className="wave-bar" style={{ animationDelay: '0.4s' }} />
            </div>
          )}

          {/* Quick Command Prompt Chips in Selected Indic Language */}
          <div style={{ width: '100%', textAlign: 'left' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Sample Voice Queries ({LANGUAGES.find(l => l.code === selectedLanguage)?.label})
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
              {currentCommands.slice(0, 6).map((cmd) => (
                <button
                  key={cmd}
                  onClick={() => sendVoiceCommand(cmd)}
                  disabled={isProcessing}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-full)',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'var(--transition-smooth)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-cyan)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
                >
                  "{cmd}"
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Conversation Transcript & Text Input Fallback */}
        <div className="copilot-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          
          {/* Transcript List */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            overflowY: 'auto',
            maxHeight: '440px',
            paddingRight: '6px'
          }}>
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div
                  key={m.id}
                  style={{
                    alignSelf: isUser ? 'flex-end' : 'flex-start',
                    maxWidth: '82%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div style={{
                    padding: '14px 18px',
                    borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    backgroundColor: isUser ? 'var(--accent-blue)' : 'var(--bg-surface)',
                    border: isUser ? 'none' : '1px solid var(--border-subtle)',
                    color: '#FFFFFF',
                    fontSize: '14px',
                    lineHeight: '22px'
                  }}>
                    {m.text}

                    {/* Action pill inside AI bubbles */}
                    {!isUser && m.actionType && m.actionType !== 'INFO' && (
                      <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                        <span className="status-pill pill-delivered" style={{ fontSize: '11px', textTransform: 'none' }}>
                          <Sparkles size={12} /> Action: {m.actionType} · ₹ INR
                        </span>
                        {(m.actionType === 'START_NAV' || m.actionType === 'PROMPT_NAVIGATE' || m.text?.includes('நேவிகேஷன்') || m.text?.includes('navigation')) && (
                          <button
                            onClick={() => onNavigate && onNavigate()}
                            className="copilot-btn copilot-btn-cyan"
                            style={{ padding: '6px 12px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                          >
                            <Navigation size={14} /> Open Route Navigation (நேவிகேஷன் திரை)
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', alignSelf: isUser ? 'flex-end' : 'flex-start' }}>
                    {m.timestamp}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Bottom Text Input (Fallback for stationary use) */}
          <div style={{ marginTop: '20px' }}>
            {errorNotice && (
              <div style={{ fontSize: '12px', color: 'var(--status-failed)', marginBottom: '8px' }}>
                {errorNotice}
              </div>
            )}
            <form 
              onSubmit={(e) => { e.preventDefault(); sendVoiceCommand(inputText); }}
              style={{ display: 'flex', gap: '12px' }}
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  selectedLanguage === 'ta-IN' ? "தமிழில் தட்டச்சு செய்யவும் (எ.கா: அடுத்த டெலிவரி, இன்றைய வருமானம்)..." :
                  selectedLanguage === 'hi-IN' ? "हिंदी में लिखें (जैसे: अगली डिलीवरी, आज की कमाई)..." :
                  selectedLanguage === 'te-IN' ? "తెలుగులో రాయండి (ఉదా: తదుపరి డెలివరీ, ఈరోజు సంపాదన)..." :
                  selectedLanguage === 'ml-IN' ? "മലയാളത്തിൽ ടൈപ്പ് ചെയ്യുക (ഉദാ: അടുത്ത ഡെലിവറി, ഇന്നത്തെ വരുമാനം)..." :
                  "Type a delivery voice command (e.g. Next delivery, today's earnings)..."
                }
                disabled={isSpeedLocked || isProcessing}
                style={{
                  flex: 1,
                  padding: '14px 20px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-surface)',
                  color: '#FFFFFF',
                  fontFamily: 'inherit',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
              <button
                type="submit"
                disabled={isSpeedLocked || isProcessing || !inputText.trim()}
                className="copilot-btn copilot-btn-cyan"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
