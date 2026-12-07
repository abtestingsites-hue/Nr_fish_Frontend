import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, X, ShoppingBag, Sparkles, ArrowRight } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { assets } from '../assets/assets';
import { useAppContext } from '../Context/AppContext';

const INITIAL_BOT_MESSAGE = {
  id: 'welcome',
  role: 'bot',
  text: "Vanakkam! I'm your NR Fish Market assistant. What are you planning to cook today — crispy fry, spicy curry, or weekend dinner prep?\n\nAsk me about today's fresh catch, prices, active offers, or your delivery pincode!",
  recommendations: [],
  quickReplies: [
    'Planning a crispy fish fry',
    'What fish is fresh today?',
    'Any offers or coupon codes?',
    'Do you deliver to 641005?'
  ]
};

function renderFormattedText(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-[#0f3d2e]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function ChatWidget() {
  const { axios, addToCart, navigate, currency } = useAppContext();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [hoverInput, setHoverInput] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([INITIAL_BOT_MESSAGE]);
  const [sending, setSending] = useState(false);
  const [activeNotification, setActiveNotification] = useState(null);
  const notifTimerRef = useRef(null);

  useEffect(() => {
    const onNotify = (e) => {
      const detail = e?.detail;
      if (!detail?.text) return;
      setActiveNotification({ text: detail.text, type: detail.type || 'info' });
      if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
      notifTimerRef.current = setTimeout(() => {
        setActiveNotification(null);
      }, 4500);
    };
    window.addEventListener('nr:chatbot-notify', onNotify);
    return () => {
      window.removeEventListener('nr:chatbot-notify', onNotify);
      if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    };
  }, []);

  const messagesEndRef = useRef(null);
  const hoverInputRef = useRef(null);
  const chatInputRef = useRef(null);

  useEffect(() => {
    const updateScroll = () => {
      const heroCutoff = Math.max(380, window.innerHeight * 0.65);
      setPastHero(window.scrollY > heroCutoff);
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, [location.pathname]);

  const isOnHeroTop = location.pathname === '/' && !pastHero;
  const showHoverBar = !isOpen && (isHovered || isFocused || hoverInput.trim().length > 0);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, sending, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => chatInputRef.current?.focus(), 220);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  const sendQuery = async (rawText) => {
    const query = String(rawText || '').trim();
    if (!query || sending) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: query
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsOpen(true);
    setHoverInput('');
    setChatInput('');
    setIsHovered(false);
    setIsFocused(false);
    setSending(true);

    try {
      const { data } = await axios.post('/api/chat/ask', {
        message: query,
        history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text }))
      });

      const botMsg = {
        id: `b-${Date.now()}`,
        role: 'bot',
        text: data?.reply || 'Let me check our live store catalog for you — what dish are you planning to cook today?',
        recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
        quickReplies: Array.isArray(data?.quickReplies) ? data.quickReplies : []
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-err-${Date.now()}`,
          role: 'bot',
          text: 'Sorry, I had trouble reaching the store catalog just now. Please try asking again in a moment!',
          recommendations: [],
          quickReplies: ['What fish is fresh today?']
        }
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleHoverSubmit = (e) => {
    e.preventDefault();
    if (!hoverInput.trim()) {
      setIsOpen(true);
      setIsHovered(false);
      return;
    }
    sendQuery(hoverInput);
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    sendQuery(chatInput);
  };

  if (isOnHeroTop && !isOpen && !activeNotification) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-7 sm:right-7 z-40 font-['Outfit',sans-serif]">
      {/* 1. FLOATING CHATBOT ICON + INITIATION INFO / NOTIFICATION POPUP + HOVER BAR */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="chat-launcher"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.75, y: 12 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="flex flex-row-reverse items-center gap-2.5"
          >
            {/* Floating Client Logo Button (Anchored bottom-right) */}
            <motion.button
              type="button"
              onClick={() => {
                setIsOpen(true);
                setIsHovered(false);
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              aria-label="Open NR Fish Market Assistant"
              className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white p-0.5 shadow-[0_12px_32px_rgba(15,61,46,0.34)] border-2 border-[#42cbf5] flex items-center justify-center cursor-pointer shrink-0 group"
            >
              <img
                src={assets.ChatbotLogo}
                alt="NR Fish Market Assistant"
                className="w-full h-full object-contain rounded-full"
              />
              {/* Subtle Online Pulse Dot */}
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white shadow-sm">
                <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
              </span>
            </motion.button>

            {/* Single Unified Left-Side Animated Pill / Typing Bar */}
            <AnimatePresence mode="wait">
              {showHoverBar ? (
                <motion.form
                  key="hover-typing-bar"
                  onSubmit={handleHoverSubmit}
                  initial={{ opacity: 0, x: 14, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 14, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex items-center gap-1.5 bg-white/98 backdrop-blur-xl border border-[#42cbf5]/65 rounded-full pl-4 pr-1.5 py-1.5 shadow-[0_12px_34px_rgba(15,61,46,0.24)]">
                    <input
                      ref={hoverInputRef}
                      type="text"
                      value={hoverInput}
                      onFocus={() => setIsFocused(true)}
                      onBlur={() => setIsFocused(false)}
                      onChange={(e) => setHoverInput(e.target.value)}
                      placeholder="What are you planning to cook?"
                      className="w-44 sm:w-60 bg-transparent text-xs sm:text-sm font-medium text-gray-800 placeholder-gray-400 outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Ask assistant"
                      className="w-8 h-8 rounded-full bg-[#0f3d2e] hover:bg-[#134e3b] text-[#42cbf5] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </motion.form>
              ) : activeNotification ? (
                <motion.button
                  key={`notif-pill-${activeNotification.text}`}
                  type="button"
                  onClick={() => {
                    setActiveNotification(null);
                    setIsOpen(true);
                  }}
                  initial={{ opacity: 0, x: 14, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 14, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className={`flex items-center gap-2 backdrop-blur-md border rounded-full px-3.5 py-1.5 shadow-lg text-xs font-semibold max-w-[260px] sm:max-w-[340px] cursor-pointer ${
                    activeNotification.type === 'error'
                      ? 'bg-red-50/95 border-red-300 text-red-800'
                      : activeNotification.type === 'success'
                        ? 'bg-emerald-50/95 border-emerald-300 text-[#0f3d2e]'
                        : 'bg-white/95 border-[#42cbf5]/70 text-[#0f3d2e]'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full animate-pulse shrink-0 ${
                      activeNotification.type === 'error'
                        ? 'bg-red-500'
                        : activeNotification.type === 'success'
                          ? 'bg-emerald-500'
                          : 'bg-[#42cbf5]'
                    }`}
                  />
                  <span className="truncate">{activeNotification.text}</span>
                </motion.button>
              ) : (
                <motion.button
                  key="idle-info-pill"
                  type="button"
                  onClick={() => setIsOpen(true)}
                  initial={{ opacity: 0, x: 14, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 14, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="hidden sm:flex items-center gap-2 bg-white/95 backdrop-blur-md border border-[#42cbf5]/60 rounded-full px-3.5 py-1.5 shadow-lg text-xs font-semibold text-[#0f3d2e] whitespace-nowrap cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span>Ask about fresh catch, cuts &amp; offers</span>
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. EXPANDED CONVERSATIONAL CHAT BOX */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chat-panel"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.94 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="w-[calc(100vw-24px)] sm:w-[390px] h-[510px] max-h-[80vh] bg-white rounded-3xl shadow-[0_24px_70px_rgba(7,31,23,0.34)] border border-gray-200/90 flex flex-col overflow-hidden"
          >
            {/* Header with Uncropped Client Logo */}
            <div className="bg-gradient-to-r from-[#071f17] via-[#0f3d2e] to-[#082532] px-4 py-3.5 text-white flex items-center justify-between border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-full bg-white p-0.5 shrink-0 ring-2 ring-[#42cbf5]/70">
                  <img
                    src={assets.ChatbotLogo}
                    alt="NR Fish Market Assistant"
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-bold text-sm sm:text-base text-white truncate">
                      NR Catch Assistant
                    </p>
                    <Sparkles size={13} className="text-[#42cbf5] shrink-0" />
                  </div>
                  <p className="text-[11px] text-[#42cbf5] font-medium flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                    Live Store & Cooking Helper
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X size={17} />
              </button>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-slate-50/70">
              {messages.map((m) => (
                <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line shadow-sm ${
                      m.role === 'user'
                        ? 'bg-[#0f3d2e] text-white rounded-br-sm'
                        : 'bg-white text-gray-700 border border-gray-200/80 rounded-bl-sm'
                    }`}
                  >
                    {m.role === 'user' ? m.text : renderFormattedText(m.text)}
                  </div>

                  {/* Live Database Product Recommendation Cards */}
                  {m.role === 'bot' && Array.isArray(m.recommendations) && m.recommendations.length > 0 && (
                    <div className="mt-2.5 w-full space-y-2">
                      {m.recommendations.map((prod) => {
                        const imgSrc = Array.isArray(prod.image) && prod.image.length
                          ? prod.image[0]
                          : prod.image || 'https://placehold.co/120x120?text=Fish';
                        const price = prod.offer_price || prod.price;
                        return (
                          <div
                            key={prod.id}
                            onClick={() => navigate(`/products/${(prod.category || 'seafood').toLowerCase()}/${prod.id}`)}
                            className="bg-white rounded-2xl p-2.5 border border-gray-200/90 hover:border-[#42cbf5] shadow-sm flex items-center gap-3 cursor-pointer transition-all"
                          >
                            <img
                              src={imgSrc}
                              alt={prod.name}
                              className="w-12 h-12 rounded-xl object-cover shrink-0 bg-gray-100"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-gray-900 truncate">{prod.name}</p>
                              <p className="text-[11px] text-gray-500">
                                {prod.category}{prod.weight ? ` • ${prod.weight}` : ''}
                              </p>
                              <p className="text-xs font-extrabold text-[#0f3d2e] mt-0.5">
                                {currency}{Number(price)}
                                {Number(prod.price) > Number(price) && (
                                  <span className="ml-1.5 text-[10px] font-normal text-gray-400 line-through">
                                    {currency}{Number(prod.price)}
                                  </span>
                                )}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                addToCart(prod.id, e);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-[#42cbf5] hover:bg-[#22b8e8] text-black text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition"
                            >
                              <ShoppingBag size={12} />
                              Add
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Interactive Quick Reply Chips */}
                  {m.role === 'bot' && Array.isArray(m.quickReplies) && m.quickReplies.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 max-w-full">
                      {m.quickReplies.map((qr, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => sendQuery(qr)}
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white border border-[#42cbf5]/60 text-[#0f3d2e] hover:bg-[#42cbf5]/20 cursor-pointer transition"
                        >
                          {qr}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {sending && (
                <div className="flex items-start">
                  <div className="bg-white border border-gray-200/80 rounded-2xl rounded-bl-sm px-3.5 py-2.5 shadow-sm flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#42cbf5] animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0f3d2e] animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#42cbf5] animate-bounce" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Bottom Input Bar */}
            <form
              onSubmit={handleChatSubmit}
              className="p-3 bg-white border-t border-gray-200/80 flex items-center gap-2 shrink-0"
            >
              <input
                ref={chatInputRef}
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask what to cook, prices, offers, or pincode..."
                className="flex-1 bg-slate-50 border border-gray-200 focus:border-[#42cbf5] focus:bg-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-gray-800 outline-none transition"
              />
              <button
                type="submit"
                disabled={sending || !chatInput.trim()}
                aria-label="Send message"
                className="w-10 h-10 rounded-xl bg-[#0f3d2e] hover:bg-[#134e3b] disabled:opacity-50 text-[#42cbf5] flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <Send size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ChatWidget;
