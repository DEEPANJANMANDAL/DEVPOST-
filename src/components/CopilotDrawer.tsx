import React, { useState } from 'react';
import { Sparkles, Send, X, Bot, User, AlertTriangle } from 'lucide-react';
import { Investigation } from '../types';

interface CopilotDrawerProps {
  investigation: Investigation;
  onClose: () => void;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({ investigation, onClose }) => {
  const [messages, setMessages] = useState<Array<{ sender: 'ai' | 'user'; text: string }>>([
    {
      sender: 'ai',
      text: `Ready to assist on "${investigation.title}" (${investigation.genre || 'Detective Mystery'}). Ask about any clue, chapter contradiction, red herring, or reveal pacing.`,
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const nextMessages = [...messages, { sender: 'user' as const, text: query }];
    setMessages(nextMessages);
    if (!textToSend) setInput('');
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          title: investigation.title,
          genre: investigation.genre,
          chapters: investigation.chapters,
          analysis: investigation.analysis,
          history: nextMessages,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Copilot could not generate a response.');
      }

      setMessages([...nextMessages, { sender: 'ai', text: data.answer }]);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to reach AI Detective Copilot.');
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    'Explain this warning',
    'Suggest a fix',
    'Find supporting evidence',
    'Compare chapters',
    'Improve this reveal',
    'Does the murderer have a convincing motive?',
  ];

  return (
    <div
      className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#15110E] border-l border-[#2A1D17] flex flex-col shadow-2xl text-[#F1E7D5]"
      role="dialog"
      aria-label="AI Detective Copilot"
    >
      <div className="p-5 border-b border-[#2A1D17] flex items-center justify-between bg-[#211813]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#2A1D17] border border-[#C9A45C]/40 flex items-center justify-center text-[#C9A45C]">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-serif font-bold text-[#F1E7D5]">AI Detective Copilot</h2>
            <span className="text-[11px] font-mono text-[#C9A45C]">Grounded in {investigation.chapters.length} Chapters</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close AI Copilot"
          className="p-1.5 text-[#B8A998] hover:text-[#F1E7D5] rounded-lg"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}>
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 ${
                m.sender === 'user' ? 'bg-[#C9A45C] text-[#0A0908]' : 'bg-[#2A1D17] text-[#C9A45C]'
              }`}
            >
              {m.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>
            <div
              className={`p-3.5 rounded-2xl text-xs leading-relaxed max-w-[82%] whitespace-pre-wrap ${
                m.sender === 'user'
                  ? 'bg-[#2A1D17] text-[#F1E7D5] rounded-tr-none'
                  : 'bg-[#211813] text-[#F1E7D5]/90 border border-[#2A1D17] rounded-tl-none'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs font-mono text-[#C9A45C]">
            <Sparkles className="w-4 h-4 animate-spin" /> Inspecting manuscript chapters...
          </div>
        )}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200 font-mono flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      <div className="px-4 py-2.5 border-t border-[#2A1D17] bg-[#0A0908]/60 flex gap-2 overflow-x-auto">
        {quickActions.map((qa) => (
          <button
            key={qa}
            type="button"
            disabled={loading}
            onClick={() => handleSend(qa)}
            className="px-3 py-1.5 rounded-lg bg-[#211813] border border-[#2A1D17] hover:border-[#C9A45C]/50 text-[11px] font-mono text-[#B8A998] hover:text-[#F1E7D5] whitespace-nowrap shrink-0 transition-colors disabled:opacity-40"
          >
            {qa}
          </button>
        ))}
      </div>

      <div className="p-4 border-t border-[#2A1D17] bg-[#211813]">
        <div className="flex items-center gap-2">
          <input
            type="text"
            aria-label="Ask the AI Detective Copilot"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about clues, contradictions, or reveals..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5] placeholder-[#B8A998]/40 focus:outline-none focus:border-[#C9A45C] text-xs font-sans"
          />
          <button
            type="button"
            disabled={loading || !input.trim()}
            onClick={() => handleSend()}
            aria-label="Send question"
            className="p-2.5 bg-[#C9A45C] hover:bg-[#d4b068] text-[#0A0908] rounded-xl transition-colors disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
