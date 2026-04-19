import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  User, 
  Bot, 
  Sparkles, 
  Globe, 
  Trash2, 
  Languages,
  Menu,
  X
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { GoogleGenAI } from "@google/genai";

// Initialization
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Message {
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      content: 'ሰላም! እኔ ኤትዮ አይ (Ethio AI) ነኝ። በምን ልርዳዎት? (Hello! I am Ethio AI. How can I help you today?)',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            role: "user",
            parts: [{ text: `Respond in Amharic. If the user greets or asks who you are, introduce yourself as "Ethio AI", a friendly and intelligent Ethiopian AI assistant. Answer the following prompt accurately and naturally in Amharic: ${input}` }]
          }
        ],
        config: {
          systemInstruction: "You are Ethio AI, a professional and helpful artificial intelligence specifically designed for the Ethiopian context. You specialize in Amharic language and Ethiopian culture. Always be polite and respectful (using 'እባክዎ' and formal endings like -ዎት when appropriate). Your tone is warm, intelligent, and culturally aware."
        }
      });

      const aiMessage: Message = {
        role: 'ai',
        content: response.text || "ይቅርታ፣ ምላሽ መስጠት አልቻልኩም። እባክዎ እንደገና ይሞክሩ። (Sorry, I couldn't respond. Please try again.)",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, {
        role: 'ai',
        content: "ስህተት ተከስቷል። እባክዎ ኢንተርኔትዎን ያረጋግጡ። (An error occurred. Please check your connection.)",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'ai',
      content: 'ሁሉም መልእክቶች ተሰርዘዋል። በምን ልርዳዎት? (All messages cleared. How can I help you today?)',
      timestamp: new Date()
    }]);
  };

  return (
    <div className="flex flex-col h-screen bg-stone-50 text-stone-900 ethio-pattern">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md border-b border-stone-200 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ethiopia-green via-ethiopia-yellow to-ethiopia-red flex items-center justify-center text-white shadow-lg">
            <Sparkles size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-stone-800">Ethio AI</h1>
            <p className="text-[10px] uppercase tracking-widest text-ethiopia-green font-semibold">Ethiopia's Digital Intelligence</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={clearChat}
            className="p-2 hover:bg-stone-100 rounded-full transition-colors text-stone-500 hover:text-ethiopia-red"
            title="Clear Chat"
          >
            <Trash2 size={20} />
          </button>
          <div className="flex items-center gap-1 bg-stone-100 px-3 py-1 rounded-full text-xs font-medium text-stone-600">
            <Languages size={14} className="text-ethiopia-yellow" />
            <span>አማርኛ / Amharic</span>
          </div>
        </div>
      </header>

      {/* Hero / Welcome section if no conversation */}
      {messages.length <= 1 && !isLoading && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-2xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="w-24 h-24 rounded-3xl bg-white shadow-2xl flex items-center justify-center mx-auto mb-6 border border-stone-100 relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-tr from-ethiopia-green/10 to-transparent"></div>
               <Sparkles size={48} className="text-ethiopia-green z-10" />
            </div>
            <h2 className="text-3xl font-bold mb-4">እንኳን ደህና መጡ!</h2>
            <p className="text-stone-600 leading-relaxed">
              ኤትዮ አይ በእውቀት ላይ የተመሰረተ፣ የኢትዮጵያን ባህል እና ቋንቋ የሚያከብር ረዳትዎ ነው። 
              በማንኛውም መስክ ጥያቄ ይጠይቁት።
            </p>
            <p className="text-sm text-stone-400 mt-2 italic">
              (Welcome! Ethio AI is your knowledge-based assistant that respects Ethiopian culture and language. Ask anything in any field.)
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            {[
              { q: "የኢትዮጵያ ታሪክን ንገረኝ", l: "Tell me about Ethiopian history" },
              { q: "ጤናማ ምግብ እንዴት መስራት ይቻላል?", l: "How to cook healthy food?" },
              { q: "በአማርኛ ግጥም ጻፍልኝ", l: "Write a poem in Amharic" },
              { q: "የአለም አቀፍ ትኩስ ዜናዎች ምንድን ናቸው?", l: "What are the latest global news?" }
            ].map((item, i) => (
              <button
                key={i}
                onClick={() => setInput(item.q)}
                className="p-4 bg-white border border-stone-200 rounded-2xl text-left hover:border-ethiopia-green hover:shadow-md transition-all group"
              >
                <p className="font-medium text-stone-800 group-hover:text-ethiopia-green transition-colors">{item.q}</p>
                <p className="text-xs text-stone-400 mt-1">{item.l}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat Area */}
      {(messages.length > 1 || isLoading) && (
        <main 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-6 max-w-4xl mx-auto w-full scroll-smooth"
        >
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm ${
                  msg.role === 'user' ? 'bg-ethiopia-green text-white' : 'bg-white border border-stone-200 text-ethiopia-red'
                }`}>
                  {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                </div>
                <div className={`max-w-[85%] ${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}>
                  <div className="prose prose-sm prose-stone">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                  <div className={`text-[10px] mt-2 opacity-50 ${msg.role === 'user' ? 'text-right' : ''}`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-white border border-stone-200 text-ethiopia-red flex items-center justify-center shrink-0">
                <Bot size={18} />
              </div>
              <div className="chat-bubble-ai flex items-center gap-1.5 py-3">
                <span className="w-1.5 h-1.5 bg-stone-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1.5 h-1.5 bg-stone-300 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></span>
                <span className="w-1.5 h-1.5 bg-stone-300 rounded-full animate-bounce" style={{ animationDelay: '400ms' }}></span>
              </div>
            </motion.div>
          )}
        </main>
      )}

      {/* Input Area */}
      <footer className="p-4 bg-white/80 backdrop-blur-md border-t border-stone-200">
        <div className="max-w-4xl mx-auto flex gap-3">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="ጥያቄዎን በአማርኛ እዚህ ይጻፉ... (Type your question here...)"
              className="w-full bg-stone-100 rounded-2xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-ethiopia-green/20 focus:bg-white transition-all resize-none min-h-[52px] max-h-32"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="absolute right-2 top-1.5 p-2 bg-ethiopia-green text-white rounded-xl hover:bg-stone-800 disabled:opacity-50 disabled:bg-stone-300 transition-all shadow-md active:scale-95"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
        <p className="text-[10px] text-center text-stone-400 mt-2">
           Ethio AI uses Gemini Pro. It can make mistakes. Consider checking important information.
        </p>
      </footer>
    </div>
  );
}
