import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Send, 
  Volume2, 
  VolumeX, 
  Sparkles,
  ShieldAlert
} from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

const QUICK_COMMANDS = [
  "Hey Copilot, start my deliveries.",
  "Show my next delivery.",
  "Where is my next customer?",
  "Navigate to this location.",
  "There is heavy traffic. Change my route.",
  "Call the customer.",
  "The customer is not answering.",
  "I have reached the destination.",
  "Order delivered successfully.",
  "Scan this parcel.",
  "What is the gate code?",
  "How many deliveries left?"
];

export default function VoiceAssistant({ currentSpeed = 0, onNavigate, onScan }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Delivery Copilot is online. Speak your command naturally, or select a prompt below.',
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

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text) => {
    if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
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
          driver_speed: simulatedSpeed
        })
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const reply = data.reply_text || 'Acknowledged.';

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

      speakText(reply);

      // Trigger automatic UI switches if requested
      if (data.action_type === 'START_NAV' && onNavigate) {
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
          text: `Service unreachable (${err.message}). Check backend connectivity.`,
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
      setErrorNotice('SpeechRecognition is unsupported in this browser environment. Use text or quick commands.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    setErrorNotice('');
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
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

  return (
    <div className="main-content animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Controls */}
      <div className="top-bar">
        <div>
          <h1 className="headline-lg">AI Voice Copilot</h1>
          <p className="body-lg">Hands-Free Conversational Delivery Assistant</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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
            <span style={{ fontSize: '13px' }}>{ttsEnabled ? 'Speech Out' : 'Muted'}</span>
          </button>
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
              Manual mobile screen interaction is disabled while vehicle is moving. Use voice commands only!
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Visualizer & Chat */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 400px) 1fr', gap: '24px', flex: 1, minHeight: 0 }}>
        
        {/* Left Side: Animated Voice Orb & States */}
        <div className="copilot-card copilot-card-highlight" style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: '24px'
        }}>
          {/* Animated Central Orb */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={toggleListening}
              style={{
                width: '130px',
                height: '130px',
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
              {isListening ? <MicOff size={52} /> : <Mic size={52} />}
            </button>
          </div>

          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#FFF' }}>
              {isListening ? 'Listening to Driver...' : isProcessing ? 'AI Agent Reasoning...' : isSpeaking ? 'Copilot Speaking...' : 'Tap Mic & Speak'}
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              LangGraph Multi-Agent Orchestration · RAG Policy Search
            </p>
          </div>

          {/* Audio Visualizer Waves */}
          {isListening && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '40px' }}>
              <div className="wave-bar" style={{ animationDelay: '0.1s' }} />
              <div className="wave-bar" style={{ animationDelay: '0.3s' }} />
              <div className="wave-bar" style={{ animationDelay: '0.5s' }} />
              <div className="wave-bar" style={{ animationDelay: '0.2s' }} />
              <div className="wave-bar" style={{ animationDelay: '0.4s' }} />
            </div>
          )}

          {/* Quick Command Prompt Chips */}
          <div style={{ width: '100%', textAlign: 'left' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Sample Voice Queries
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
              {QUICK_COMMANDS.slice(0, 6).map((cmd) => (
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
                      <div style={{ marginTop: '10px' }}>
                        <span className="status-pill pill-delivered" style={{ fontSize: '11px', textTransform: 'none' }}>
                          <Sparkles size={12} /> Action: {m.actionType}
                        </span>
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
                placeholder={isSpeedLocked ? "Screen locked while driving - Use voice mic!" : "Type a delivery voice command (e.g. Next delivery)..."}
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
