import React, { useState } from 'react';
import { Sparkles, RefreshCw, X, AlertTriangle, Cpu } from 'lucide-react';
import { Investigation } from '../types';

interface WhatIfSimulatorProps {
  investigation: Investigation;
  onSimulateRun: () => void;
  onClose: () => void;
}

interface SimulationResult {
  projectedFairnessScore: number;
  fairnessDelta: number;
  impactSummary: string;
  affectedClues: string[];
  affectedConnections: string[];
  revealImpact: string;
  characterKnowledgeImpact: string;
  recommendedAdjustments: string[];
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({
  investigation,
  onSimulateRun,
  onClose,
}) => {
  const firstClueTitle = investigation.analysis?.clues?.[0]?.title || 'primary clue';
  const presetScenarios = [
    `What if the "${firstClueTitle}" clue is removed completely?`,
    'What if the murderer is changed to another suspect?',
    'What if the final reveal happens two chapters earlier?',
    'What if the main red herring becomes the actual culprit?',
  ];

  const [scenario, setScenario] = useState<string>(presetScenarios[0]);
  const [customScenario, setCustomScenario] = useState<string>('');
  const [simulating, setSimulating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const handleRunSimulation = async () => {
    const activeScenario = customScenario.trim() || scenario;
    if (!activeScenario || simulating) return;

    setSimulating(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/what-if', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario: activeScenario,
          title: investigation.title,
          chapters: investigation.chapters,
          analysis: investigation.analysis,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Simulation failed.');
      }
      setResult(data);
      onSimulateRun();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to run What-If simulation.');
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-label="What-if Mystery Simulator"
    >
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden text-[#F1E7D5]">
        <div className="p-6 border-b border-[#2A1D17] flex items-center justify-between shrink-0 bg-[#15110E]">
          <div className="flex items-center gap-3">
            <Cpu className="w-5 h-5 text-[#C9A45C]" />
            <div>
              <h2 className="text-xl font-serif text-[#F1E7D5]">What-if Mystery Simulator</h2>
              <span className="text-xs font-mono text-[#C9A45C]">
                Sandbox copy — never modifies your stored manuscript
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close What-if Simulator"
            className="p-1.5 text-[#B8A998] hover:text-[#F1E7D5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div>
            <label htmlFor="preset-scenario" className="block text-xs font-mono uppercase tracking-wider text-[#B8A998] mb-2">
              Preset Scenario
            </label>
            <select
              id="preset-scenario"
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-sm text-[#F1E7D5] font-serif"
            >
              {presetScenarios.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="custom-scenario" className="block text-xs font-mono uppercase tracking-wider text-[#B8A998] mb-2">
              Or Write a Custom Hypothetical Change
            </label>
            <input
              id="custom-scenario"
              type="text"
              value={customScenario}
              onChange={(e) => setCustomScenario(e.target.value)}
              placeholder="e.g. What if Dr. Sterling was abroad during Chapter 1?"
              className="w-full px-4 py-2.5 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-sm text-[#F1E7D5] placeholder-[#B8A998]/40 focus:outline-none focus:border-[#C9A45C]"
            />
          </div>

          <button
            type="button"
            onClick={handleRunSimulation}
            disabled={simulating}
            className="w-full py-3 text-xs font-mono uppercase tracking-wider text-[#0A0908] bg-[#C9A45C] hover:bg-[#d4b068] rounded-xl font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {simulating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Simulating Sandbox Impact...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Run Sandbox Simulation
              </>
            )}
          </button>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200 font-mono flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {result && (
            <div className="p-5 rounded-xl bg-[#0A0908] border border-[#C9A45C]/40 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#2A1D17]">
                <span className="text-xs font-mono text-[#C9A45C]">Projected Editorial Fairness</span>
                <span className="text-xl font-serif font-bold tabular-nums text-[#F1E7D5]">
                  {result.projectedFairnessScore}%{' '}
                  <span className={result.fairnessDelta >= 0 ? 'text-emerald-400 text-xs font-mono' : 'text-rose-400 text-xs font-mono'}>
                    ({result.fairnessDelta >= 0 ? `+${result.fairnessDelta}` : result.fairnessDelta})
                  </span>
                </span>
              </div>

              <p className="text-sm text-[#F1E7D5]/90 leading-relaxed">{result.impactSummary}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#211813] border border-[#2A1D17] space-y-1">
                  <span className="font-mono text-[#C9A45C] block">Reveal Logic Impact</span>
                  <p className="text-[#B8A998]">{result.revealImpact}</p>
                </div>
                <div className="p-3 rounded-lg bg-[#211813] border border-[#2A1D17] space-y-1">
                  <span className="font-mono text-[#C9A45C] block">Character Knowledge Impact</span>
                  <p className="text-[#B8A998]">{result.characterKnowledgeImpact}</p>
                </div>
              </div>

              {result.affectedClues?.length > 0 && (
                <div className="text-xs space-y-1">
                  <span className="font-mono text-[#C9A45C] block">Affected Clues</span>
                  <ul className="list-disc list-inside text-[#B8A998] space-y-1">
                    {result.affectedClues.map((c, idx) => <li key={idx}>{c}</li>)}
                  </ul>
                </div>
              )}

              {result.recommendedAdjustments?.length > 0 && (
                <div className="text-xs space-y-1">
                  <span className="font-mono text-amber-400 block">Required Rewrites If Adopted</span>
                  <ul className="list-disc list-inside text-[#B8A998] space-y-1">
                    {result.recommendedAdjustments.map((r, idx) => <li key={idx}>{r}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
