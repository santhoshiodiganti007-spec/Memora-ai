import React, { useState, useRef, useEffect } from 'react';
import { chatAPI } from '../../services/api';
import ExplainabilityPanel from './ExplainabilityPanel';
import { Send, Bot, User, Sparkles, Volume2, HelpCircle, Loader2 } from 'lucide-react';

const ChatInterface = () => {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! I am Memora AI, your personal memory assistant. Ask me anything about your saved notes, uploaded PDFs, OCR images, or voice clips!',
      explainability: null,
      audioBase64: null,
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeExplainability, setActiveExplainability] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputQuery.trim() || loading) return;

    const userText = inputQuery;
    setInputQuery('');
    setMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setLoading(true);

    try {
      const res = await chatAPI.sendMessage(userText, 4);
      const { answer, explainability, audio_base64 } = res.data;

      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: answer,
          explainability: explainability,
          audioBase64: audio_base64,
        },
      ]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'Sorry, I encountered an issue querying your memory database. Please check if your backend service is online.',
          explainability: null,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const playAudio = (base64Data) => {
    if (!base64Data) return;
    const audio = new Audio(base64Data);
    audio.play();
  };

  const openExplainability = (exp) => {
    setActiveExplainability(exp);
    setPanelOpen(true);
  };

  return (
    <div className="flex-1 flex flex-col h-full relative overflow-hidden">
      {/* Chat Messages Feed */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex items-start space-x-3 max-w-3xl ${
              msg.sender === 'user' ? 'ml-auto flex-row-reverse space-x-reverse' : ''
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                msg.sender === 'user'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-md shadow-indigo-500/20'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>

            {/* Bubble */}
            <div className="space-y-2">
              <div
                className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none shadow-lg shadow-indigo-600/20'
                    : 'glass-panel text-gray-200 border border-white/10 rounded-tl-none'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>

                {/* AI Response Tools: Audio & Explainability */}
                {msg.sender === 'ai' && msg.explainability && (
                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center space-x-3">
                    <button
                      onClick={() => openExplainability(msg.explainability)}
                      className="flex items-center space-x-1.5 text-xs font-medium text-indigo-300 hover:text-indigo-200 bg-indigo-500/10 hover:bg-indigo-500/20 px-2.5 py-1 rounded-lg border border-indigo-500/30 transition-all cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Why this answer? ({msg.explainability.confidence_score}%)</span>
                    </button>

                    {msg.audioBase64 && (
                      <button
                        onClick={() => playAudio(msg.audioBase64)}
                        className="flex items-center space-x-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200 bg-cyan-500/10 hover:bg-cyan-500/20 px-2.5 py-1 rounded-lg border border-cyan-500/30 transition-all cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Listen Audio</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center space-x-3 text-indigo-400 text-sm font-mono animate-pulse">
            <Bot className="w-5 h-5" />
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Retrieving memory vectors & calculating explainability...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="p-4 glass-panel border-t border-white/10">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto flex items-center space-x-3">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask a question about your personal memories..."
            className="flex-1 bg-slate-900/90 border border-white/10 rounded-xl py-3 px-4 text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/50 transition-all"
          />
          <button
            type="submit"
            disabled={loading || !inputQuery.trim()}
            className="p-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* Slide-out Explainability Drawer */}
      <ExplainabilityPanel
        explainability={activeExplainability}
        isOpen={panelOpen}
        onClose={() => setPanelOpen(false)}
      />
    </div>
  );
};

export default ChatInterface;
