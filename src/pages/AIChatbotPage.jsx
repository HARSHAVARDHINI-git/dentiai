import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { ToothMascot } from '../components/common/ToothMascot';
import { ChatQuizModal } from '../components/common/ChatQuizModal';
import { SymptomSummaryModal } from '../components/common/SymptomSummaryModal';
import { mockChatKnowledgeBase } from '../data/mockData';
import { trustedSources } from '../data/groundedKnowledge';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Trash2,
  Download,
  Sparkles,
  HelpCircle,
  BookOpen,
  Calendar,
  AlertTriangle,
  Info,
  Shield,
  Layers,
  GraduationCap,
  HeartPulse,
  ExternalLink,
  Sliders,
  UserCheck
} from 'lucide-react';

function parseInlineFormatting(str) {
  if (!str) return '';
  const parts = [];
  const regex = /(\*\*.*?\*\*|\*.*?\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(str)) !== null) {
    if (match.index > lastIndex) {
      parts.push(str.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(<strong key={match.index} style={{ fontWeight: 700 }}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(<em key={match.index}>{token.slice(1, -1)}</em>);
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < str.length) {
    parts.push(str.slice(lastIndex));
  }
  return parts.length > 0 ? parts : str;
}

function renderFormattedMessage(text) {
  if (!text) return null;
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      return (
        <div
          key={idx}
          style={{
            fontWeight: 800,
            fontSize: level === 1 ? '1.18rem' : level === 2 ? '1.05rem' : '0.98rem',
            margin: '8px 0 4px',
            color: 'inherit'
          }}
        >
          {parseInlineFormatting(headingMatch[2])}
        </div>
      );
    }

    const bulletMatch = line.match(/^[-*]\s+(.*)$/);
    if (bulletMatch) {
      return (
        <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', margin: '3px 0' }}>
          <span style={{ color: 'var(--teal-primary)', fontWeight: 'bold' }}>•</span>
          <span style={{ flex: 1 }}>{parseInlineFormatting(bulletMatch[1])}</span>
        </div>
      );
    }

    const numMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (numMatch) {
      return (
        <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', margin: '3px 0' }}>
          <span style={{ fontWeight: 700, color: 'var(--teal-primary)', minWidth: 18 }}>{numMatch[1]}.</span>
          <span style={{ flex: 1 }}>{parseInlineFormatting(numMatch[2])}</span>
        </div>
      );
    }

    if (!line.trim()) {
      return <div key={idx} style={{ height: 6 }} />;
    }

    return (
      <div key={idx} style={{ margin: '2px 0' }}>
        {parseInlineFormatting(line)}
      </div>
    );
  });
}

export const AIChatbotPage = () => {
  const { user, isGuest, switchRole } = useAuth();
  const { language, setLanguage, t, addToast } = useApp();

  const activeRole = user?.role || 'learner';

  // Explanation Depth Mode: 'simple' | 'detailed' | 'stepByStep'
  const [explanationMode, setExplanationMode] = useState('detailed');

  // Backend API Status: Local Ollama availability
  const [apiStatus, setApiStatus] = useState({ configured: false, provider: 'Grounded Clinical Knowledge Base (Demo Mode)' });

  // Interactive Modals
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [quizTopic, setQuizTopic] = useState('Dental Concepts');
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [summaryTopic, setSummaryTopic] = useState('Bleeding Gums & Sensitivity');

  // Audio Speech state
  const [isSpeakingId, setIsSpeakingId] = useState(null);
  const [isListening, setIsListening] = useState(false);

  // Copy feedback state
  const [copiedId, setCopiedId] = useState(null);

  // Chat History persistence key
  const storageKey = isGuest ? null : `denti_chat_history_${user?.email || 'user'}_${activeRole}_${language}`;

  const getInitialGreeting = () => {
    if (language === 'ta') {
      return activeRole === 'learner'
        ? `வணக்கம்! நான் **டென்டிபாட் (DentiBot)**, உங்கள் பல் மருத்துவ கல்வி வழிகாட்டி. 🎓📖\n\nபல் உடற்கூறியல், எனாமல் பாதுகாப்பு, ஈறு நோய்கள் மற்றும் அமில அரிப்பு தடுப்பு முறைகளை தமிழில் எளிய அல்லது விரிவான முறையில் விளக்க முடியும். எதைப் பற்றி கற்க விரும்புகிறீர்கள்?`
        : `வணக்கம்! நான் **டென்டிபாட் (DentiBot)**, உங்கள் வாய்வழி சுகாதார பராமரிப்பு உதவியாளர். 🦷✨\n\nபல் வலி, ஈறுகளில் ரத்தம், பற்கூச்சம், அல்லது வாய் புண்கள் குறித்து ஏதேனும் சந்தேகங்கள் உள்ளதா? உங்கள் அறிகுறிகளைப் பகிர்ந்து கொள்ளுங்கள்.`;
    }
    if (language === 'hi') {
      return activeRole === 'learner'
        ? `नमस्ते! मैं **डेंटीबॉट (DentiBot)** हूँ, आपका दंत शिक्षा ट्यूटर। 🎓📖\n\nमैं आपको दांतों की शारीरिक रचना, इनेमल सुरक्षा, मसूड़ों की सेहत और फ्लोराइड के बारे में सरल या विस्तृत रूप से समझा सकता हूँ। आज आप क्या सीखना चाहते हैं?`
        : `नमस्ते! मैं **डेंटीबॉट (DentiBot)** हूँ, आपका ओरल केयर और लक्षण ट्राइएज सहायक। 🦷✨\n\nक्या आपको दांत दर्द, मसूड़ों से खून आना, संवेदनशीलता या मुंह में छालों की समस्या है? अपने लक्षणों के बारे में बताएं।`;
    }
    return activeRole === 'learner'
      ? `Hello! I'm **DentiBot**, your AI Dental Education Concept Tutor. 🎓📖\n\nI specialize in explaining clinical dental anatomy, caries pathophysiology, board examination prep questions, and preventive pediatric concepts. You can toggle between **Simple**, **Detailed**, and **Step-by-Step** explanation modes anytime. What shall we master today?`
      : `Hello! I'm **DentiBot**, your AI Patient Care & Symptom Assistant. 🦷✨\n\nI can help you evaluate acute symptoms (like bleeding gums, throbbing toothaches, sensitivity, or oral ulcers), guide you on immediate next steps, and help you prepare an organized question summary for your dentist. How can I help you feel better today?`;
  };

  const [messages, setMessages] = useState(() => {
    if (storageKey) {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) return JSON.parse(saved);
      } catch (e) { /* ignore */ }
    }
    return [
      {
        id: 'msg-start',
        sender: 'bot',
        text: getInitialGreeting(),
        time: 'Just now',
        sources: [trustedSources[0]]
      }
    ];
  });

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const chatBottomRef = useRef(null);
  const typingIntervalRef = useRef(null);

  // Clean up streaming typing interval on unmount
  useEffect(() => {
    return () => {
      if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
    };
  }, []);

  // Sync initial greeting when language or role changes and chat is fresh
  useEffect(() => {
    if (messages.length <= 1) {
      setMessages([
        {
          id: 'msg-start',
          sender: 'bot',
          text: getInitialGreeting(),
          time: 'Just now',
          sources: [trustedSources[0]]
        }
      ]);
    }
  }, [language, activeRole]);

  // Check backend API status
  useEffect(() => {
    fetch('/api/status/')
      .then(res => res.json())
      .then(data => setApiStatus(data))
      .catch(() => setApiStatus({ configured: false, provider: 'Grounded Clinical Knowledge Base (Demo Mode)' }));
  }, []);

  // Save chat history for authenticated users
  useEffect(() => {
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    }
  }, [messages, storageKey]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Curated Suggested Questions by Role & Language
  const suggestedQuestions = {
    learner: {
      en: [
        'Explain critical pH 5.5 enamel demineralization',
        'How does fluoride transform hydroxyapatite into fluorapatite?',
        'Difference between gingivitis and periodontitis',
        'Anatomy of the dental pulp and nerve tubules'
      ],
      ta: [
        'எனாமல் பாதுகாப்பு மற்றும் அமில தாக்குதல் பற்றி விளக்குக',
        'ஈறு அழற்சி (Gingivitis) மற்றும் தீவிர ஈறு நோய் வேறுபாடு என்ன?',
        'புளூரைடு பற்களை எவ்வாறு வலுப்படுத்துகிறது?',
        'பல் கூழ் அறை (Pulp) மற்றும் நரம்புகளின் அமைப்பு'
      ],
      hi: [
        'इनेमल का क्षरण (Demineralization) क्यों होता है?',
        'मसूड़ों की सूजन (Gingivitis) और पायरिया में क्या अंतर है?',
        'फ्लोराइड दांतों को एसिड से कैसे बचाता है?',
        'दांत की नसों (Dental Pulp) की संरचना समझाइए'
      ]
    },
    patient: {
      en: [
        'Why do my gums bleed during gentle brushing?',
        'Immediate relief steps for a throbbing toothache',
        'Sharp sensitivity when drinking cold water or ice',
        'Causes of bad breath and persistent oral ulcers'
      ],
      ta: [
        'பல் துலக்கும்போது ஈறுகளில் ரத்தம் வர என்ன காரணம்?',
        'கடுமையான பல் வலிக்கு உடனடி முதலுதவி என்ன?',
        'குளிர்ந்த நீர் குடிக்கும் போது பற்கூச்சம் ஏற்படுவது ஏன்?',
        'வாய் துர்நாற்றம் மற்றும் வாய் புண்களை குணப்படுத்துவது எப்படி?'
      ],
      hi: [
        'ब्रश करते समय मसूड़ों से खून आने का क्या कारण है?',
        'अचानक तेज दांत दर्द में तुरंत राहत के उपाय क्या हैं?',
        'ठंडा पानी पीने पर दांतों में झनझनाहट क्यों होती है?',
        'मुंह की दुर्गंध और छालों से बचाव के उपाय बताएं'
      ]
    }
  };

  const currentSuggested = (suggestedQuestions[activeRole] && suggestedQuestions[activeRole][language]) || suggestedQuestions[activeRole].en;

  // Speech Recognition (Voice Input)
  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      addToast({
        title: 'Voice Input Unavailable',
        message: 'Your current browser does not support Web Speech Recognition. You can still type using the keyboard.',
        type: 'warning'
      });
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        addToast({ title: t('chatbot.listening'), message: `Listening in ${language === 'ta' ? 'Tamil' : language === 'hi' ? 'Hindi' : 'English'}...`, type: 'info' });
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputValue(transcript);
        setIsListening(false);
        addToast({ title: 'Voice Captured! 🎙️', message: `"${transcript}"`, type: 'success' });
      };

      recognition.onerror = () => {
        setIsListening(false);
        addToast({ title: 'Voice Input Cancelled', message: 'Could not capture microphone audio.', type: 'warning' });
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      setIsListening(false);
      addToast({ title: 'Microphone Error', message: 'Could not access speech recognition service.', type: 'error' });
    }
  };

  // Text to Speech (Audio playback of bot response)
  const handleSpeakResponse = (messageId, text) => {
    if (!('speechSynthesis' in window)) {
      addToast({ title: 'Spoken Output Unavailable', message: 'Your browser does not support Web Speech Synthesis audio.', type: 'warning' });
      return;
    }

    if (isSpeakingId === messageId) {
      window.speechSynthesis.cancel();
      setIsSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    setIsSpeakingId(messageId);

    // Strip markdown formatting for cleaner speech
    const cleanText = text.replace(/[*#_`]/g, '').replace(/https?:\/\/\S+/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95;
    utterance.lang = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-US';

    utterance.onend = () => setIsSpeakingId(null);
    utterance.onerror = () => setIsSpeakingId(null);

    window.speechSynthesis.speak(utterance);
    addToast({ title: 'Playing Audio Narration 🔊', message: 'Listening to clinical response...', type: 'info', duration: 2500 });
  };

  // Copy Answer
  const handleCopyAnswer = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    addToast({ title: t('chatbot.copied'), type: 'success', duration: 2000 });
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Feedback on answer
  const handleFeedback = (messageId, isHelpful) => {
    addToast({
      title: isHelpful ? 'Marked as Helpful 👍' : 'Feedback Recorded 👎',
      message: t('chatbot.helpfulThanks'),
      type: 'info'
    });
  };

  // Send message
  const handleSendMessage = async (textToSend) => {
    if (isTyping) return; // Prevent duplicate requests and multiple unnecessary API calls
    const query = (textToSend || inputValue).trim();
    if (!query) return;

    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
      typingIntervalRef.current = null;
    }

    const userMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      // Call secure backend proxy endpoint — API key never exposed to frontend
      const response = await fetch('/api/chat/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,          // primary field
          query,                   // alias for compatibility
          mode: activeRole,        // 'learner' | 'patient'
          role: activeRole,        // alias
          depth: explanationMode,  // 'simple' | 'detailed' | 'stepByStep'
          explanationMode,         // alias
          language,
          session_id: sessionId    // null on first message; then use returned session_id
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.error || `Server error ${response.status}`);
      }

      const data = await response.json();

      // Persist session_id for conversation history continuity
      if (data?.session_id && !sessionId) {
        setSessionId(data.session_id);
      }

      const botText = data?.text || data?.reply || '';
      const isLiveAI = data?.isLiveAI || data?.configured || false;

      // Build sources list
      let botSources = [];
      if (data?.sources && data.sources.length > 0) {
        botSources = data.sources;
      } else if (data?.citations && data.citations.length > 0) {
        botSources = data.citations.map(c =>
          typeof c === 'string'
            ? { name: c, url: c.includes('ADA') || c.includes('American') ? 'https://www.ada.org' : 'https://www.who.int' }
            : { name: c?.name || c?.title || 'Dental Reference', url: c?.url || 'https://www.ada.org' }
        );
      }

      if (!botText) {
        throw new Error('Empty response from AI service.');
      }

      const botMsgId = (Date.now() + 1).toString();
      const botMessage = {
        id: botMsgId,
        sender: 'bot',
        text: '', // Start empty for typing/streaming effect
        fullText: botText,
        sources: botSources,
        isLiveAI,
        isDemoMode: data?.isDemoMode || false,
        suggested_action: data?.suggested_action || '',
        action_link: data?.action_link || '',
        topic: query,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);

      // Progressive streaming / typing effect
      let charIdx = 0;
      const step = Math.max(2, Math.floor(botText.length / 45));
      typingIntervalRef.current = setInterval(() => {
        charIdx += step;
        if (charIdx >= botText.length) {
          clearInterval(typingIntervalRef.current);
          typingIntervalRef.current = null;
          setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, text: botText } : m));
        } else {
          setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, text: botText.slice(0, charIdx) } : m));
        }
      }, 20);

      // Update status indicator based on response
      if (data?.configured !== undefined) {
        setApiStatus({
          configured: data.configured,
          provider: data.provider || (data.configured ? 'AI Connected' : 'Grounded Clinical Base')
        });
      }

    } catch (err) {
      console.error('[DentiBot] Chat error:', err);
      setIsTyping(false);

      // Show a meaningful error message
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: language === 'ta'
          ? `⚠️ **இணைப்பு பிழை:**\n\n${err.message || 'சேவையகத்தை அணுக முடியவில்லை.'}\n\nதொடரவும் முயற்சிக்கவும் அல்லது இணைய இணைப்பை சரிபார்க்கவும்.`
          : language === 'hi'
          ? `⚠️ **कनेक्शन त्रुटि:**\n\n${err.message || 'सर्वर से कनेक्ट नहीं हो सका।'}\n\nकृपया पुनः प्रयास करें या अपना इंटरनेट कनेक्शन जांचें।`
          : `⚠️ **Connection Notice:**\n\n${err.message || 'Could not reach the AI service.'}\n\nPlease check that the backend server is running on port 8000 and try again.`,
        sources: [],
        isLiveAI: false,
        isError: true,
        topic: query,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, errorMessage]);
      addToast({
        title: language === 'ta' ? 'இணைப்பு தோல்வி' : language === 'hi' ? 'कनेक्शन विफल' : 'Connection Failed',
        message: err.message || 'AI service temporarily unavailable.',
        type: 'error'
      });
    }
  };

  const handleClearChat = () => {
    if (window.confirm(t('chatbot.clearConfirm'))) {
      const resetMsg = [
        {
          id: 'msg-start',
          sender: 'bot',
          text: getInitialGreeting(),
          time: 'Just now',
          sources: [trustedSources[0]]
        }
      ];
      setMessages(resetMsg);
      if (storageKey) localStorage.removeItem(storageKey);
      addToast({ title: 'Chat Cleared', type: 'info' });
    }
  };

  const handleRetryLast = () => {
    const userMsgs = messages.filter(m => m.sender === 'user');
    if (userMsgs.length > 0) {
      const lastUserMsg = userMsgs[userMsgs.length - 1];
      handleSendMessage(lastUserMsg.text);
    }
  };

  const handleExportChat = () => {
    const chatText = messages
      .map(m => `[${m.time}] ${m.sender.toUpperCase()}:\n${m.text}\n`)
      .join('\n---\n\n');
    const blob = new Blob([chatText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DentiAI_${activeRole}_Chat_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ title: 'Chat Exported! 📥', message: 'Transcript downloaded.', type: 'success' });
  };

  return (
    <div className="container" style={{ padding: '2rem 1rem', maxWidth: 1000 }}>
      {/* Top AI Status Notice: Explicit Demo Mode vs Live AI */}
      <div
        style={{
          padding: '8px 16px',
          borderRadius: '12px',
          background: apiStatus.configured ? '#ecfdf5' : '#f0fdfa',
          border: apiStatus.configured ? '1px solid #a7f3d0' : '1px solid #ccfbf1',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          marginBottom: '1rem',
          fontSize: '0.8rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: apiStatus.configured ? '#065f46' : 'var(--teal-dark)' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: apiStatus.configured ? '#10b981' : '#f59e0b', animation: apiStatus.configured ? 'pulse 2s infinite' : 'none' }} />
          <span>
            <strong>{apiStatus.configured ? '🟢 AI Assistant Connected' : '🟡 Grounded Base Active'}</strong>
            {' — '}
            {apiStatus.provider}
          </span>
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          AI-generated educational guidance
        </div>
      </div>

      {/* Guest Mode Persistence Disclaimer if applicable */}
      {isGuest && (
        <div
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            background: '#fffbeb',
            border: '1px solid #fde68a',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            marginBottom: '1rem',
            fontSize: '0.78rem',
            color: '#92400e'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <UserCheck size={14} />
            <span>{t('chatbot.guestNotice')}</span>
          </div>
          <Link to="/auth?mode=register" style={{ fontWeight: 700, color: 'var(--teal-primary)', textDecoration: 'underline' }}>
            Create Account to Save History
          </Link>
        </div>
      )}

      {/* Main Chatbot Header */}
      <div
        className="glass-panel"
        style={{
          padding: '1.25rem 1.75rem',
          borderRadius: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '1.25rem',
          background: activeRole === 'learner'
            ? 'linear-gradient(135deg, rgba(240, 253, 250, 0.95) 0%, rgba(224, 242, 254, 0.9) 100%)'
            : 'linear-gradient(135deg, rgba(245, 243, 255, 0.95) 0%, rgba(240, 253, 250, 0.9) 100%)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <ToothMascot mood={isTyping ? 'thinking' : activeRole === 'learner' ? 'celebrating' : 'brushing'} size={52} animated={false} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                {t('chatbot.title')}
              </h2>
              <span className={`badge ${activeRole === 'learner' ? 'badge-teal' : 'badge-purple'}`}>
                {activeRole === 'learner' ? t('chatbot.learnerModeBadge') : t('chatbot.patientModeBadge')}
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
              {activeRole === 'learner'
                ? 'Clinical concept tutor • Explanations, board quizzes & histology'
                : 'Patient symptom triage • Non-diagnostic guidance & dental appointment prep'}
            </p>
          </div>
        </div>

        {/* Role Toggle & Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {/* Explanation Mode Selector (Learner & Patient) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--card-bg)', padding: '3px', borderRadius: '10px', border: '1px solid var(--card-border)' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0 6px', color: 'var(--text-muted)' }}>
              Mode:
            </span>
            {['simple', 'detailed', 'stepByStep'].map(mode => (
              <button
                key={mode}
                onClick={() => setExplanationMode(mode)}
                style={{
                  padding: '3px 8px',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  fontWeight: explanationMode === mode ? 700 : 500,
                  background: explanationMode === mode ? 'var(--teal-primary)' : 'transparent',
                  color: explanationMode === mode ? '#ffffff' : 'var(--text-main)',
                  cursor: 'pointer'
                }}
              >
                {mode === 'simple' ? t('chatbot.modeSimple') : mode === 'detailed' ? t('chatbot.modeDetailed') : t('chatbot.modeStepByStep')}
              </button>
            ))}
          </div>

          {/* Quick Role Switcher */}
          <button
            onClick={() => switchRole(activeRole === 'learner' ? 'patient' : 'learner')}
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '0.78rem' }}
          >
            {activeRole === 'learner' ? <HeartPulse size={14} /> : <GraduationCap size={14} />}
            <span>{activeRole === 'learner' ? t('chatbot.switchPatient') : t('chatbot.switchLearner')}</span>
          </button>

          {/* Export & Clear */}
          <button onClick={handleExportChat} className="btn btn-ghost btn-sm" title={t('chatbot.exportTranscript')}>
            <Download size={16} />
          </button>
          <button onClick={handleClearChat} className="btn btn-ghost btn-sm" title={t('chatbot.clearChat')}>
            <Trash2 size={16} color="#94a3b8" />
          </button>
        </div>
      </div>

      {/* Main Chat Stream Container */}
      <div
        className="glass-panel"
        style={{
          borderRadius: '24px',
          display: 'flex',
          flexDirection: 'column',
          height: '60vh',
          minHeight: 460,
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden'
        }}
      >
        {/* Messages Body */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}
        >
          {messages.map(msg => (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                alignItems: 'flex-start',
                gap: '10px'
              }}
            >
              {msg.sender === 'bot' && (
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '12px',
                    background: activeRole === 'learner' ? 'var(--teal-subtle)' : 'var(--purple-subtle)',
                    border: activeRole === 'learner' ? '1px solid var(--teal-primary)' : '1px solid var(--purple-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <ToothMascot mood="happy" size={26} animated={false} />
                </div>
              )}

              <div className={msg.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}>
                <div style={{ fontSize: '0.92rem', lineHeight: 1.6 }}>
                  {renderFormattedMessage(msg.text)}
                </div>

                {/* Sources / Citations if available */}
                {msg.sender === 'bot' && msg.sources && msg.sources.length > 0 && (
                  <div style={{ marginTop: '0.75rem', paddingTop: '0.65rem', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                      Reliable Dental Sources:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {msg.sources.map((s, idx) => (
                        <a
                          key={idx}
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            fontSize: '0.75rem',
                            color: 'var(--teal-dark)',
                            textDecoration: 'underline',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px'
                          }}
                        >
                          <span>{s.name}</span>
                          <ExternalLink size={11} />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Bar for Bot Message: Audio Playback, Copy, Feedback, Action Buttons */}
                {msg.sender === 'bot' && (
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      marginTop: '0.85rem',
                      paddingTop: '0.65rem',
                      borderTop: '1px solid rgba(0,0,0,0.06)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {/* Audio Playback button */}
                      <button
                        onClick={() => handleSpeakResponse(msg.id, msg.text)}
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background: isSpeakingId === msg.id ? 'var(--teal-primary)' : 'rgba(0,0,0,0.05)',
                          color: isSpeakingId === msg.id ? '#ffffff' : 'var(--text-muted)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer'
                        }}
                        title={isSpeakingId === msg.id ? t('chatbot.stopSpeaking') : t('chatbot.speak')}
                      >
                        {isSpeakingId === msg.id ? <VolumeX size={13} /> : <Volume2 size={13} />}
                        <span>{isSpeakingId === msg.id ? t('chatbot.stopSpeaking') : t('chatbot.speak')}</span>
                      </button>

                      {/* Copy Answer button */}
                      <button
                        onClick={() => handleCopyAnswer(msg.id, msg.text)}
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background: copiedId === msg.id ? '#ecfdf5' : 'rgba(0,0,0,0.05)',
                          color: copiedId === msg.id ? '#065f46' : 'var(--text-muted)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer'
                        }}
                      >
                        {copiedId === msg.id ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                        <span>{copiedId === msg.id ? t('chatbot.copied') : t('chatbot.copy')}</span>
                      </button>

                      {/* Helpful / Not Helpful buttons */}
                      <button
                        onClick={() => handleFeedback(msg.id, true)}
                        style={{ padding: '3px 6px', borderRadius: '6px', background: 'rgba(0,0,0,0.04)', color: '#64748b', cursor: 'pointer' }}
                        title={t('chatbot.helpful')}
                      >
                        <ThumbsUp size={13} />
                      </button>
                      <button
                        onClick={() => handleFeedback(msg.id, false)}
                        style={{ padding: '3px 6px', borderRadius: '6px', background: 'rgba(0,0,0,0.04)', color: '#64748b', cursor: 'pointer' }}
                        title={t('chatbot.notHelpful')}
                      >
                        <ThumbsDown size={13} />
                      </button>
                    </div>

                    {/* Specialized Action Buttons (Learner Quiz vs Patient Summary) */}
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {activeRole === 'learner' && (
                        <button
                          onClick={() => { setQuizTopic(msg.topic || 'Oral Health'); setQuizModalOpen(true); }}
                          className="btn btn-primary btn-sm"
                          style={{ fontSize: '0.75rem', padding: '3px 10px', borderRadius: '8px' }}
                        >
                          <HelpCircle size={13} />
                          <span>{t('chatbot.generateQuiz')}</span>
                        </button>
                      )}

                      {activeRole === 'patient' && (
                        <button
                          onClick={() => { setSummaryTopic(msg.topic || 'Symptoms & Oral Discomfort'); setSummaryModalOpen(true); }}
                          className="btn btn-purple btn-sm"
                          style={{ fontSize: '0.75rem', padding: '3px 10px', borderRadius: '8px' }}
                        >
                          <Calendar size={13} />
                          <span>{t('chatbot.prepareSummary')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div
                  style={{
                    fontSize: '0.68rem',
                    color: msg.sender === 'user' ? 'rgba(255,255,255,0.7)' : 'var(--text-light)',
                    marginTop: '4px',
                    textAlign: 'right'
                  }}
                >
                  {msg.time}
                </div>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '12px',
                  background: 'var(--teal-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <ToothMascot mood="thinking" size={24} animated={false} />
              </div>
              <div
                style={{
                  background: 'var(--card-bg)',
                  border: '1px solid var(--card-border)',
                  padding: '12px 18px',
                  borderRadius: '18px 18px 18px 4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 0.6 }} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--teal-primary)' }} />
                <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--turquoise-primary)' }} />
                <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--purple-primary)' }} />
              </div>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>

        {/* Suggested Questions Pills Bar */}
        <div
          style={{
            padding: '8px 1.5rem',
            background: 'var(--off-white)',
            borderTop: '1px solid var(--card-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflowX: 'auto',
            whiteSpace: 'nowrap'
          }}
        >
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            {t('chatbot.suggestedQuestions')}
          </span>
          {currentSuggested.map((q, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isTyping}
              onClick={() => !isTyping && handleSendMessage(q)}
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                color: isTyping ? 'var(--text-muted)' : 'var(--text-main)',
                background: 'var(--card-bg)',
                border: '1px solid var(--card-border)',
                borderRadius: '16px',
                padding: '4px 12px',
                cursor: isTyping ? 'not-allowed' : 'pointer',
                opacity: isTyping ? 0.6 : 1,
                transition: 'all 0.2s',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}
              onMouseEnter={(e) => { if (!isTyping) { e.currentTarget.style.borderColor = 'var(--teal-primary)'; e.currentTarget.style.color = 'var(--teal-primary)'; } }}
              onMouseLeave={(e) => { if (!isTyping) { e.currentTarget.style.borderColor = 'var(--card-border)'; e.currentTarget.style.color = 'var(--text-main)'; } }}
            >
              <span>{q}</span>
            </button>
          ))}
        </div>

        {/* Chat Input Bar */}
        <form
          onSubmit={(e) => { e.preventDefault(); if (!isTyping) handleSendMessage(); }}
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid var(--card-border)',
            background: 'var(--white)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          {/* Voice-to-Text Input Button (Web Speech Recognition) */}
          <button
            type="button"
            disabled={isTyping}
            onClick={handleVoiceInput}
            style={{
              width: 44,
              height: 44,
              borderRadius: '12px',
              border: isListening ? '2px solid #ef4444' : '1px solid var(--card-border)',
              background: isListening ? '#fef2f2' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isListening ? '#ef4444' : '#64748b',
              transition: 'all 0.2s',
              cursor: isTyping ? 'not-allowed' : 'pointer',
              opacity: isTyping ? 0.5 : 1
            }}
            title={isListening ? 'Stop listening' : `Speech-to-Text (${language.toUpperCase()})`}
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>

          {/* Text Input Field */}
          <input
            type="text"
            value={inputValue}
            disabled={isTyping}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (!isTyping && inputValue.trim()) {
                  handleSendMessage();
                }
              }
            }}
            placeholder={
              isTyping
                ? 'DentiBot is preparing response...'
                : isListening
                ? t('chatbot.listening')
                : activeRole === 'learner'
                ? t('chatbot.inputPlaceholderLearner')
                : t('chatbot.inputPlaceholderPatient')
            }
            className="input-field"
            style={{
              flex: 1,
              padding: '0.75rem 1rem',
              borderRadius: '14px',
              opacity: isTyping ? 0.7 : 1,
              backgroundColor: isTyping ? 'rgba(0,0,0,0.02)' : 'transparent'
            }}
          />

          {/* Retry last button if chat exists */}
          {messages.length > 1 && (
            <button
              type="button"
              disabled={isTyping}
              onClick={handleRetryLast}
              className="btn btn-ghost btn-sm"
              title="Regenerate last response"
              style={{ width: 36, height: 36, padding: 0, opacity: isTyping ? 0.5 : 1 }}
            >
              <RotateCcw size={16} />
            </button>
          )}

          {/* Send Button */}
          <button
            type="submit"
            disabled={isTyping || !inputValue.trim()}
            className="btn btn-primary"
            style={{
              width: 44,
              height: 44,
              padding: 0,
              borderRadius: '12px',
              opacity: (isTyping || !inputValue.trim()) ? 0.5 : 1,
              cursor: (isTyping || !inputValue.trim()) ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s'
            }}
            title={isTyping ? 'Waiting for response...' : 'Send message (Enter)'}
          >
            <Send size={18} />
          </button>
        </form>
      </div>

      {/* Clinical Disclaimer Notice */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1rem', padding: '0 8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        <Info size={15} style={{ flexShrink: 0 }} />
        <span>{t('chatbot.disclaimer')}</span>
      </div>

      {/* Interactive Chat Quiz Modal */}
      <ChatQuizModal
        isOpen={quizModalOpen}
        onClose={() => setQuizModalOpen(false)}
        topic={quizTopic}
      />

      {/* Symptom Summary for Dentist Visit Modal */}
      <SymptomSummaryModal
        isOpen={summaryModalOpen}
        onClose={() => setSummaryModalOpen(false)}
        symptomQuery={summaryTopic}
      />
    </div>
  );
};
