import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Send, Volume2, VolumeX, Navigation, Phone, PackageCheck, Sparkles } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

const QUICK_COMMANDS = [
  'Next delivery please',
  'Navigate to customer',
  'Call the customer',
  'Order delivered',
  'How many deliveries left?',
];

export default function VoiceAssistant() {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Delivery Copilot is ready. Tap the microphone or type a command.',
      actionType: 'INFO',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [speechError, setSpeechError] = useState('');

  const recognitionRef = useRef(null);
  const SpeechRecognition =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakReply = (text) => {
    if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const sendCommand = async (rawText) => {
    const command = rawText.trim();
    if (!command || isSending) return;

    setSpeechError('');
    setInputText('');
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-user`, sender: 'user', text: command },
    ]);
    setIsSending(true);

    try {
      const res = await fetch(`${API_BASE}/voice/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcription: command,
          driver_id: 'driver_001',
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data = await res.json();
      const replyText = data.reply_text || 'I did not understand that.';
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-assistant`,
          sender: 'assistant',
          text: replyText,
          actionType: data.action_type,
          intent: data.data?.intent,
          orderId: data.data?.order_id,
        },
      ]);
      speakReply(replyText);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          sender: 'assistant',
          text: `Could not reach voice backend (${err.message}).`,
          actionType: 'ERROR',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const toggleListening = () => {
    if (!SpeechRecognition) {
      setSpeechError('Browser voice recognition is unavailable here. Use the text box or quick commands below.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    setSpeechError('');
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;

    let finalTranscript = '';

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += piece;
        } else {
          interim += piece;
        }
      }
      setInputText((finalTranscript || interim).trim());
    };

    recognition.onerror = (event) => {
      setSpeechError(`Microphone error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (finalTranscript.trim()) {
        sendCommand(finalTranscript);
      }
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendCommand(inputText);
  };

  const renderActionBadge = (actionType) => {
    if (!actionType || actionType === 'INFO') return null;
    const iconMap = {
      START_NAV: <Navigation size={14} />,
      PROMPT_NAVIGATE: <Navigation size={14} />,
      CALL: <Phone size={14} />,
      UPDATE_SUCCESS: <PackageCheck size={14} />,
    };
    return (
      <span
        className="label-md"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: '100px',
          backgroundColor: 'var(--md-sys-color-secondary-container)',
          color: 'var(--md-sys-color-on-secondary-container)',
          marginTop: '8px',
          width: 'fit-content',
        }}
      >
        {iconMap[actionType] || <Sparkles size={14} />}
        {actionType}
      </span>
    );
  };

  return (
    <div className="main-content animate-enter">
      <div className="top-bar">
        <div>
          <h1 className="headline-md">Voice Assistant</h1>
          <p className="body-lg" style={{ marginTop: '8px' }}>
            Hands-free copilot for deliveries, navigation, and customer calls.
          </p>
        </div>
        <button
          type="button"
          className="m3-btn"
          onClick={() => setTtsEnabled((prev) => !prev)}
          style={{
            backgroundColor: 'var(--md-sys-color-secondary-container)',
            color: 'var(--md-sys-color-on-secondary-container)',
          }}
        >
          {ttsEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          <span>{ttsEnabled ? 'Voice Reply On' : 'Voice Reply Muted'}</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 340px) 1fr', gap: '24px', flex: 1, minHeight: 0 }}>
        <div className="m3-card m3-card-filled" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '20px' }}>
          <button
            type="button"
            onClick={toggleListening}
            aria-label={isListening ? 'Stop listening' : 'Start listening'}
            style={{
              width: '104px',
              height: '104px',
              borderRadius: '50%',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isListening ? '#dc2626' : 'var(--md-sys-color-primary)',
              color: 'var(--md-sys-color-on-primary)',
              boxShadow: isListening
                ? '0 0 0 12px rgba(220, 38, 38, 0.2)'
                : 'var(--md-elevation-2)',
              transition: 'var(--transition-smooth)',
            }}
          >
            {isListening ? <MicOff size={40} /> : <Mic size={40} />}
          </button>
          <div>
            <h2 className="title-lg">{isListening ? 'Listening...' : 'Tap to Speak'}</h2>
            <p className="body-lg" style={{ color: 'inherit', opacity: 0.85, marginTop: '6px' }}>
              {isListening
                ? 'Speak your command clearly, then pause or tap again.'
                : SpeechRecognition
                  ? 'Uses browser speech recognition with instant copilot replies.'
                  : 'Speech recognition unavailable in this browser; use text input.'}
            </p>
          </div>

          <div style={{ width: '100%', textAlign: 'left', marginTop: '8px' }}>
            <div className="label-md" style={{ color: 'inherit', opacity: 0.75, marginBottom: '10px' }}>
              Quick Commands
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  disabled={isSending}
                  onClick={() => sendCommand(cmd)}
                  className="m3-btn"
                  style={{
                    padding: '8px 14px',
                    fontSize: '13px',
                    backgroundColor: 'var(--md-sys-color-surface)',
                    color: 'var(--md-sys-color-on-surface)',
                  }}
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '420px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto', maxHeight: '420px', paddingRight: '4px' }}>
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  style={{
                    alignSelf: isUser ? 'flex-end' : 'flex-start',
                    maxWidth: '80%',
                    padding: '14px 18px',
                    borderRadius: '16px',
                    backgroundColor: isUser
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-surface-variant)',
                    color: isUser
                      ? 'var(--md-sys-color-on-primary)'
                      : 'var(--md-sys-color-on-surface)',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <span style={{ fontSize: '15px', lineHeight: '22px' }}>{msg.text}</span>
                  {!isUser && renderActionBadge(msg.actionType)}
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {speechError && (
              <div style={{ fontSize: '13px', color: '#dc2626' }}>{speechError}</div>
            )}
            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '12px' }}>
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type a voice command (e.g. Next delivery please)..."
                disabled={isSending}
                style={{
                  flex: 1,
                  padding: '12px 18px',
                  borderRadius: '100px',
                  border: '1px solid var(--md-sys-color-surface-variant)',
                  backgroundColor: 'var(--md-sys-color-background)',
                  color: 'var(--md-sys-color-on-background)',
                  fontFamily: 'inherit',
                  fontSize: '15px',
                  outline: 'none',
                }}
              />
              <button type="submit" className="m3-btn m3-btn-primary" disabled={isSending || !inputText.trim()}>
                <Send size={18} />
                <span>{isSending ? 'Sending...' : 'Send'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
