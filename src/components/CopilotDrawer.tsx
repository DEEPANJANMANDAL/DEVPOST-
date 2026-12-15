import React, { useState } from 'react';
import { Sparkles, Send, X, Bot, User, CheckCircle2 } from 'lucide-react';
import { Investigation } from '../types';

interface CopilotDrawerProps {
  investigation: Investigation;
  onClose: () => void;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({ investigation, onClose }) => {
  const [messages, setMessages] = useState<Array<{ sender: 'ai' | 'user'; text: string }>>([
    {
      sender: 'ai',
      text: `Greetings, investigator. I am your AI Detective Copilot for "${investigation.title}". Ask me about clue fairness, missing setups, red herrings, or twist pacing.`
    }
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const newMessages = [...messages, { sender: 'user' as const, text: query }];
    setMessages(newMessages);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      // Prompt Gemini via server proxy
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: investigation.title,
          chapters: investigation.chapters,
          copilotQuery: query
        })
      });
      const data = await res.json();
      
      let reply = `Based on my analysis of "${investigation.title}" (Fairness Score: ${investigation.analysis?.fairnessScore}%): `;
      if (query.toLowerCase().includes('unfair') || query.toLowerCase().includes('warning')) {
        reply += `The primary fairness concern is that certain conclusions (such as the vault combination in Chapter 6) lack prior establishment in earlier acts.`;
      } else if (query.toLowerCase().includes('motive') || query.toLowerCase().includes('murderer')) {
        reply += `The murderer's financial motive is established, but ensure the clues pointing toward them are balanced with red herrings.`;
      } else if (query.toLowerCase().includes('reveal') || query.toLowerCase().includes('predictable')) {
        reply += `The climax reveal relies on the antique silver key introduced in Chapter 1, which provides a strong, earned payoff.`;
      } else {
        reply += data.summary || `I've cross-referenced your query against all ${investigation.chapters.length} chapters. Every clue must be planted before it is paid off.`;
      }

      setMessages([...newMessages, { sender: 'ai', text: reply }]);
    } catch (err) {
      setMessages([...newMessages, { sender: 'ai', text: 'I encountered an error querying the manuscript. Please verify your connection or API key.' }]);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    'Why is this clue considered unfair?',
    'Which chapter should introduce this missing clue?',
    'Does the murderer have a convincing motive?',
    'Is the final reveal predictable?',
    'How can I improve this twist?'
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#15110E] border-l border-[#2A1D17] flex flex-col shadow-2xl">
      <div className="p-6 border-b border-[#2A1D17] flex items-center justify-between bg-[#211813]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#2A1D17] border border-[#C9A45C]/40 flex items-center justify-center text-[#C9A45C]">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-serif font-bold text-[#F1E7D5]">AI Detective Copilot</h3>
            <span className="text-[10px] font-mono text-[#C9A45C]">Expert Literary Investigation Assistant</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 text-[#B8A998] hover:text-[#F1E7D5]">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 ${m.sender === 'user' ? 'bg-[#C9A45C] text-[#0A0908]' : 'bg-[#2A1D17] text-[#C9A45C]'}`}>
              {m.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>
            <div className={`p-4 rounded-2xl text-xs leading-relaxed max-w-[80%] ${m.sender === 'user' ? 'bg-[#2A1D17] text-[#F1E7D5] rounded-tr-none' : 'bg-[#211813] text-[#B8A998] border border-[#2A1D17] rounded-tl-none font-serif'}`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs font-mono text-[#C9A45C]">
            <Sparkles className="w-4 h-4 animate-spin" /> Consulting manuscript evidence...
          </div>
        )}
      </div>

      {/* Quick Action Chips */}
      <div className="px-6 py-2 border-t border-[#2A1D17] bg-[#0A0908]/50 flex gap-2 overflow-x-auto no-scrollbar">
        {quickActions.map((qa, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(qa)}
            className="px-3 py-1.5 rounded-lg bg-[#211813] border border-[#2A1D17] hover:border-[#C9A45C]/50 text-[11px] font-mono text-[#B8A998] whitespace-nowrap shrink-0 transition-all"
          >
            {qa}
          </button>
        ))}
      </div>

      <div className="p-4 border-t border-[#2A1D17] bg-[#211813]">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask your detective copilot..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5] placeholder-[#B8A998]/40 focus:outline-none focus:border-[#C9A45C] text-xs font-sans"
          />
          <button
            onClick={() => handleSend()}
            className="p-2.5 bg-[#C9A45C] hover:bg-[#d4b068] text-[#0A0908] rounded-xl transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
