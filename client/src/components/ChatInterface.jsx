import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, User, Bot, Sparkles, RefreshCcw } from 'lucide-react';
import api from '../api';

const ChatInterface = ({ session, initialChatId = null, onChatStarted }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState(initialChatId);
  const [topic, setTopic] = useState('');
  const [provider, setProvider] = useState('gemini'); // Default provider
  const [availableProviders, setAvailableProviders] = useState({});
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (initialChatId) {
      loadChatHistory(initialChatId);
    } else {
        // Fetch available providers and limits
        fetchProviders();
    }
  }, [initialChatId]);

  const fetchProviders = async () => {
    try {
        const res = await api.get('/consent');
        if (res.data.success && res.data.data.terms?.providers) {
            setAvailableProviders(res.data.data.terms.providers);
            // Optional: set default to first one or stick to hardcoded 'gemini'
        }
    } catch (err) {
        console.error("Failed to fetch providers", err);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChatHistory = async (id) => {
    try {
      setLoading(true);
      const res = await api.get(`/chat/${id}/history`, {
        params: { session_id: session.session_id }
      });
      if (res.data.success) {
        setMessages(res.data.data.messages);
        setChatId(id);
        setTopic(res.data.data.topic);
      }
    } catch (err) {
      console.error('Failed to load chat history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    if (!chatId) {
       // Start new chat flow
       await startNewChat(input);
    } else {
       // Continue existing chat
       await sendMessage(input);
    }
  };

  const startNewChat = async (messageContent) => {
    // Optimistic UI update for the user's message
    const userMsg = { role: 'user', content: messageContent, timestamp: new Date().toISOString() };
    setMessages([userMsg]);
    setLoading(true);

    try {
      // First, create the chat with the initial message
      const startRes = await api.post('/chat/start', {
        session_id: session.session_id,
        provider: provider, 
        topic: messageContent.substring(0, 50),
        initial_message: messageContent
      });

      if (startRes.data.success) {
        const newChatId = startRes.data.data.chat_id;
        setChatId(newChatId);
        setTopic(startRes.data.data.topic);
        
        // Add AI response (welcome_message is now the actual response)
        setMessages(prev => [
          ...prev,
          { role: 'assistant', content: startRes.data.data.welcome_message, timestamp: new Date().toISOString() }
        ]);
        
        if (onChatStarted) onChatStarted();
      }
    } catch (err) {
      console.error('Failed to start chat:', err);
      // Remove optimistic message on failure or show error
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (content, currentChatId = chatId) => {
    // Optimistic UI update
    const userMsg = { role: 'user', content, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post(`/chat/${currentChatId}/message`, {
        session_id: session.session_id,
        content
      });

      if (res.data.success) {
        setMessages(prev => [
            ...prev, 
            { role: 'assistant', content: res.data.data.ai_response, timestamp: new Date().toISOString() }
        ]);
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      // TODO: Show error toast
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl md:rounded-3xl border-2 md:border-3 border-gray-900 shadow-comic overflow-hidden">
      {/* Chat Header */}
      <div className="bg-brand-primary/10 p-4 border-b-3 border-gray-900 flex justify-between items-center">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-primary rounded-xl border-2 border-gray-900 flex items-center justify-center text-white">
                <Bot size={24} />
            </div>
            <div>
                <h3 className="font-display font-bold text-gray-800">{topic || 'New Adventure'}</h3>
                {!chatId && (
                   <div className="flex items-center gap-2">
                       <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Model:</span>
                       <select 
                         value={provider} 
                         onChange={(e) => setProvider(e.target.value)}
                         className="text-sm font-bold text-brand-primary bg-transparent border-2 border-brand-primary/20 rounded-lg px-2 py-1 focus:outline-none focus:border-brand-primary cursor-pointer"
                       >
                         {Object.keys(availableProviders).length > 0 ? (
                            Object.entries(availableProviders).map(([key, config]) => (
                                <option key={key} value={key}>
                                    {key === 'gemini' ? 'Gemini (Creative & Fast)' : 'ChatGPT (Smart & Precise)'} - {config.max_messages} msgs
                                </option>
                            ))
                         ) : (
                            <>
                                <option value="gemini">Gemini (Creative & Fast)</option>
                                <option value="chatgpt">ChatGPT (Smart & Precise)</option>
                            </>
                         )}
                       </select>
                   </div>
                )}
                {chatId && <span className="text-xs text-brand-primary font-bold tracking-wider bg-brand-primary/10 px-2 py-1 rounded-md">ONLINE</span>}
            </div>
        </div>
        {chatId && (
            <button onClick={() => loadChatHistory(chatId)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <RefreshCcw size={20} />
            </button>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed">
        {messages.length === 0 && !loading && (
            <div className="text-center mt-20 opacity-50">
                <Sparkles size={60} className="mx-auto mb-4 text-brand-secondary" />
                <p className="font-display text-xl font-bold">Ask me anything!</p>
                <p className="text-sm">"Why is the sky blue?"</p>
            </div>
        )}

        <AnimatePresence>
            {messages.map((msg, idx) => (
            <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
                <div className={`max-w-[80%] p-4 rounded-2xl relative border-2 border-gray-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] ${
                    msg.role === 'user' 
                        ? 'bg-brand-primary text-white rounded-tr-none' 
                        : 'bg-white text-gray-800 rounded-tl-none'
                }`}>
                    <p className="text-lg leading-relaxed whitespace-pre-wrap font-medium">
                        {msg.content}
                    </p>
                    <span className={`text-[10px] absolute -bottom-6 ${msg.role === 'user' ? 'right-0' : 'left-0'} text-gray-400 font-bold`}>
                        {new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
            </motion.div>
            ))}
        </AnimatePresence>
        
        {loading && (
           <motion.div 
             initial={{ opacity: 0 }} 
             animate={{ opacity: 1 }}
             className="flex justify-start"
           >
              <div className="bg-white p-4 rounded-2xl rounded-tl-none border-2 border-gray-900 shadow-sm flex items-center gap-2">
                 <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                 <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                 <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              </div>
           </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-gray-50 border-t-3 border-gray-900">
        <form onSubmit={handleSend} className="flex gap-2 relative">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question here..."
                className="w-full p-4 pr-14 text-lg border-2 border-gray-900 rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-primary/20 transition-all font-medium"
                disabled={loading}
            />
            <button
                type="submit"
                disabled={!input.trim() || loading}
                className="absolute right-2 top-2 bottom-2 bg-brand-secondary text-white p-2.5 rounded-xl border-2 border-gray-900 shadow-sm hover:translate-y-px hover:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <Send size={24} strokeWidth={3} />
            </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
