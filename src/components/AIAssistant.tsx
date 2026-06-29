import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Mic, MicOff, Send, HelpCircle, RefreshCw, Languages, 
  Sprout, Landmark, Heart, Briefcase, Bot, User as UserIcon
} from 'lucide-react';
import { User } from '../types';

interface AIAssistantProps {
  currentUser: User;
}

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export default function AIAssistant({ currentUser }: AIAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'ai',
      text: `Namaste ${currentUser.name}! I am Jeevika, your livelihood and micro-financial advisor. How can I assist you with finding jobs, starting small businesses, calculating loans, or checking agricultural prices today?`,
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  // Quick actions
  const SUGGESTED_PROMPTS = [
    { label: '🌾 Crop Prices', text: 'What is the current Mandi price of Basmati Rice and Wheat?' },
    { label: '💼 Find Jobs', text: 'Suggest nearby plumbing, delivery, or electrical jobs for me.' },
    { label: '💰 Lakhpati Didi', text: 'How do I claim interest-free capital under Lakhpati Didi?' },
    { label: '📜 Pension Schemes', text: 'Which pension schemes are suitable for informal workers?' }
  ];

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isSending) return;

    const userMsg: ChatMessage = {
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsSending(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend })
      });

      if (!res.ok) throw new Error('Failed to fetch reply');
      const data = await res.json();

      const aiMsg: ChatMessage = {
        sender: 'ai',
        text: data.reply || 'I am processing your query. Please ask me again.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, aiMsg]);

    } catch (err) {
      console.error(err);
      const errMsg: ChatMessage = {
        sender: 'ai',
        text: 'Apologies, I encountered a connection issue. I can still guide you on local APMC prices, PM SVANidhi loans, or trade certificates offline. What should we calculate?',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsSending(false);
    }
  };

  // Simulated Voice Input
  const triggerVoiceInput = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    
    setIsListening(true);
    
    // Simulate speech-to-text typing after 2.5 seconds
    setTimeout(() => {
      const randomSpeeches = [
        'Mujhe Lakhpati Didi scheme ke baare mein jaana hai.',
        'What is the price of cotton in Anand mandi?',
        'Show me nearby construction site mason vacancies.'
      ];
      const speechText = randomSpeeches[Math.floor(Math.random() * randomSpeeches.length)];
      setInputText(speechText);
      setIsListening(false);
    }, 2500);
  };

  return (
    <div id="ai-assistant-root" className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Left Column: Quick prompt triggers & multi-language advisory */}
      <div className="lg:col-span-1 space-y-6 text-left">
        <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-950 text-white rounded-3xl p-6 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center gap-1.5">
            <Bot className="h-5 w-5 text-blue-400" />
            <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">Jeevika Voice</span>
          </div>
          <h3 className="text-base font-bold text-slate-100 leading-tight">Supportive Livelihood Assistant</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Speak directly or select quick options. Jeevika translates technical rules, banking fees, and crop calendars into simple daily vocabulary.
          </p>

          <div className="pt-3 border-t border-slate-800 space-y-2 text-xs text-slate-400 font-medium">
            <p className="flex items-center gap-2"><Languages className="h-4 w-4 text-blue-400" /> English, हिन्दी, తెలుగు, বাংলা</p>
            <p className="flex items-center gap-2"><Mic className="h-4 w-4 text-emerald-400" /> Voice dictation enabled</p>
          </div>
        </div>

        {/* Suggested prompts list */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-3">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Quick Actions Suggestion</p>
          <div className="space-y-2">
            {SUGGESTED_PROMPTS.map((prompt, idx) => (
              <button 
                key={idx}
                onClick={() => handleSendMessage(prompt.text)}
                className="w-full p-3 rounded-2xl bg-slate-50 border border-slate-100 hover:border-blue-500 hover:bg-blue-50/20 text-xs text-left text-slate-700 font-semibold transition-all duration-200 flex items-center justify-between"
              >
                <span>{prompt.label}</span>
                <span className="text-[9px] text-slate-400">Ask assistant</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Chat Box container */}
      <div className="lg:col-span-3 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col h-[550px] justify-between">
        {/* Messages Feed area */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 scrollbar-thin">
          <AnimatePresence mode="popLayout">
            {messages.map((msg, i) => {
              const isAi = msg.sender === 'ai';
              return (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`flex gap-3 max-w-[85%] ${isAi ? 'self-start text-left' : 'ml-auto text-right flex-row-reverse'}`}
                >
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                    isAi ? 'bg-blue-50 text-blue-600' : 'bg-slate-900 text-white'
                  }`}>
                    {isAi ? <Bot className="h-4 w-4" /> : <UserIcon className="h-4 w-4" />}
                  </div>

                  <div className={`p-4 rounded-3xl text-xs leading-relaxed space-y-1 ${
                    isAi 
                      ? 'bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-none' 
                      : 'bg-slate-900 text-white rounded-tr-none'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    <span className="block text-[9px] text-slate-400 font-mono text-right">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </motion.div>
              );
            })}

            {isSending && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-3 items-center max-w-[85%] text-left"
              >
                <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center animate-pulse">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="p-4 rounded-3xl bg-slate-50 border border-slate-100 text-xs text-slate-500 rounded-tl-none flex items-center gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-blue-500" />
                  <span>Jeevika is planning your roadmap...</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input Controls Bar */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          {isListening && (
            <motion.div 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-2 bg-rose-50 border border-rose-200 text-[10px] text-rose-700 font-bold rounded-xl text-center flex items-center justify-center gap-1.5"
            >
              <span className="h-2 w-2 rounded-full bg-rose-600 animate-ping"></span>
              <span>LISTENING VOICES... Simulated Speech-to-Text Typing Triggered</span>
            </motion.div>
          )}

          <form 
            onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputText); }}
            className="flex gap-3 items-center"
          >
            <button 
              type="button" 
              onClick={triggerVoiceInput}
              className={`p-3 rounded-full transition-all shrink-0 border ${
                isListening 
                  ? 'bg-rose-500 border-rose-600 text-white animate-pulse' 
                  : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
              }`}
              title="Speak voice input (for low literacy)"
            >
              {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>

            <input 
              type="text" 
              placeholder="Ask Jeevika: 'How to register for e-shram?' or 'Anand mandi crop rates'..." 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isSending}
              className="flex-1 text-xs p-3 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all"
            />

            <button 
              type="submit" 
              disabled={!inputText.trim() || isSending}
              className="p-3 bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 rounded-full transition-all shrink-0 active:scale-95 shadow-md"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
