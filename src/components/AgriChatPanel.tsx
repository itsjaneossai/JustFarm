import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { Send, Sparkles, MessageSquare, RefreshCw, HelpCircle, ArrowRight } from 'lucide-react';

interface AgriChatPanelProps {
  chatHistory: ChatMessage[];
  onSendMessage: (msg: ChatMessage) => void;
  onClearChat: () => void;
}

const PRESET_TOPICS = [
  "How often should maize be irrigated?",
  "What organic defenses work against tomato blight?",
  "Tell me standard soil NPK ratios for leafy green crops.",
  "What causes yellowing edges on banana leaves?"
];

export default function AgriChatPanel({ chatHistory, onSendMessage, onClearChat }: AgriChatPanelProps) {
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('English');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    // Add user message to state
    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    onSendMessage(userMsg);
    
    setInput('');
    setLoading(true);
    setErrorMsg(null);

    try {
      // Package conversation for continuity
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          language: language,
          history: chatHistory.slice(-8) // keep recent exchanges for context
        })
      });

      if (!response.ok) {
        throw new Error('Our agronomist server is busy. Retrying in general chat context list.');
      }

      const data = await response.json();
      
      const aiResponse: ChatMessage = {
        id: Math.random().toString(),
        sender: 'ai',
        text: data.text || "I was unable to understand. Could you please rephrase your request?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      onSendMessage(aiResponse);
    } catch (e: any) {
      console.error(e);
      setErrorMsg("Main agronomist node is offline. Switching to offline-safe language backup advisory response...");
      
      // Multi-lingual offline adviser fallback phrases
      let fallbackText = '';
      if (language === 'Pidgin English') {
        fallbackText = `Berekete! I be Dr. Flora. Currently our main computer dey offline, but make I give you quick advice:
- **Watering**: De root need water but make you run irrigation only during cold evening time so dat sun no go dry am too quick.
- **Pests**: Spray neem leaf water inside inside de crop heart. If armyworm dey, carry small dry sand put inside de leaves to kill de worm.
- **Soil**: Put correct plant compost or dead leaves (mulch) for ground. e go make de ground wet and fertile.`;
      } else if (language === 'Français') {
        fallbackText = `Bonjour! Ici Dr. Flora. Notre serveur de nuage est hors ligne, mais voici des conseils d'urgence:
- **Irrigation**: Évitez d'arroser sous un soleil de plomb. Privilégiez l'aube ou le crépuscule pour prévenir l'évaporation excessive.
- **Ravageurs**: Vaporisez une solution de neem diluée en cas d'attaque de chenilles légionnaires.
- **Sol**: Ajoutez du paillis organique autour de la base des tubercules (manioc/igname) pour conserver la fraîcheur du sol.`;
      } else if (language === 'Hausa') {
        fallbackText = `Sannu ku da zuwa! Ni ce Dr. Flora. Ga shawarwari na gaggawa don taimaka muku:
- **Ruwa**: Shuka na buƙatar banruwa lokacin sanyin safiya ko yamma don guje wa bushewa.
- **Kwari**: A fesa maganin ganyen 'Neem' idan ana fama da kwari ko tsutsotsi.
- **Ƙasa**: Sanya ciyawa busashshiya a gindin shuka don riƙe danshi.`;
      } else if (language === 'Yoruba') {
        fallbackText = `E nle o! Dr. Flora ni mo n soro. Gba awon imoran pataki yi fun oko re:
- **Ibomirin**: Rin awon koriko ati eso ni owuro kutukutu tabi ni irole ki omi ma baa gbe loju oorun.
- **Kokoro**: Lo omi osan neem lati se idena kokoro ninu oko.
- **Ile oko**: Fi awon ewe gbigbe bo ile lati mu ki ile wa ni tutu ati olora.`;
      } else {
        fallbackText = `Hello! Dr. Flora here. I am operating on reserve backup nodes because our full cloud processor is not defined or configured. 

Here is immediate agricultural advice:
- **Irrigation**: Ensure soil matches clay-loam patterns before deep watering. Only water during twilight to stop evaporation.
- **Pests**: Spray organic neem oil diluted with soap solution at the first onset of aphids or caterpillars.
- **Soil**: Test your pH levels. Soluble calcium and organic mulch balance soil after heavy tropical rains.`;
      }

      setTimeout(() => {
        onSendMessage({
          id: Math.random().toString(),
          sender: 'ai',
          text: fallbackText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        setLoading(false);
      }, 1000);
      return;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-xs flex flex-col h-[520px] overflow-hidden">
      {/* Bot Header */}
      <div className="bg-slate-900 text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold relative shrink-0">
            F
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 border-2 border-slate-900 rounded-full"></span>
          </div>
          <div>
            <h4 className="text-xs font-bold leading-tight flex items-center gap-1.5">
              Dr. Flora AI Advisor
            </h4>
            <span className="text-[10px] text-emerald-400 block mt-0.5">West Africa Extension Specialist</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Dialect / Language Selector */}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="text-[11px] font-bold bg-slate-800 text-slate-100 border border-slate-700 rounded-md px-2 py-1 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden cursor-pointer"
          >
            <option value="English">🇬🇧 English</option>
            <option value="Pidgin English">🇳🇬 Pidgin English</option>
            <option value="Français">🇫🇷 Français</option>
            <option value="Hausa">🇳🇬 Hausa</option>
            <option value="Yoruba">🇳🇬 Yoruba</option>
            <option value="Igbo">🇳🇬 Igbo</option>
            <option value="Twi">🇬🇭 Twi</option>
            <option value="Wolof">🇸🇳 Wolof</option>
          </select>

          <button 
            onClick={onClearChat}
            className="text-[10.5px] font-semibold text-slate-400 hover:text-white border border-slate-700 px-2.5 py-1 rounded-md transition cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Messages layout */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {chatHistory.length === 0 ? (
          <div className="py-6 flex flex-col justify-center items-center text-center space-y-4 h-full">
            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100 mb-1">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-800">Ask Dr. Flora Anything</p>
              <p className="text-[11px] text-gray-400 max-w-[260px] mx-auto mt-1">Get instant guidance on fertilization, planting schedules, fungal diagnostics, and yield improvements.</p>
            </div>

            {/* Quick Presets */}
            <div className="w-full max-w-sm space-y-1.5 pt-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block text-left mb-1 px-1">Common Questions:</span>
              {PRESET_TOPICS.map(topic => (
                <button
                  key={topic}
                  onClick={() => handleSend(topic)}
                  className="w-full text-left bg-white hover:bg-emerald-50 text-[11px] font-medium text-gray-700 p-2.5 rounded-xl border border-gray-150 transition-colors flex items-center justify-between gap-2 shadow-2xs hover:border-emerald-200 cursor-pointer"
                >
                  <span className="truncate">{topic}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          chatHistory.map((msg) => {
            const isAI = msg.sender === 'ai';
            return (
              <div 
                key={msg.id} 
                className={`flex gap-2.5 max-w-[85%] ${isAI ? 'self-start' : 'ml-auto flex-row-reverse'}`}
              >
                {isAI && (
                  <div className="w-7 h-7 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-1">
                    F
                  </div>
                )}
                <div>
                  <div 
                    className={`p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                      isAI 
                        ? 'bg-white border border-gray-200 text-gray-800 rounded-tl-xs shadow-2xs' 
                        : 'bg-emerald-600 text-white rounded-tr-xs shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className={`text-[9px] text-gray-400 mt-1 block px-1 ${isAI ? 'text-left' : 'text-right'}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })
        )}

        {loading && (
          <div className="flex gap-2.5 max-w-[80%] self-start items-center">
            <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 animate-bounce">
              F
            </div>
            <div className="bg-white border border-gray-100 p-3 rounded-2xl rounded-tl-xs flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
              <span className="text-xs text-gray-400">Dr. Flora is evaluating soil moisture models...</span>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 text-[11px] p-2.5 rounded-xl text-center italic">
            {errorMsg}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input layout */}
      <form 
        onSubmit={(e) => { e.preventDefault(); handleSend(input); }} 
        className="p-3 bg-white border-t border-gray-150 flex gap-2 shrink-0"
      >
        <input 
          type="text" 
          placeholder="Type crop question or pest observation..." 
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={loading}
          className="flex-1 text-xs border border-gray-200 rounded-xl p-2.5 px-3.5 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden disabled:bg-gray-50"
        />
        <button 
          type="submit"
          disabled={!input.trim() || loading}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-100 text-white disabled:text-gray-400 p-2.5 rounded-xl transition cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
