import React, { useState } from 'react';
import { Sparkles, Shield, Compass, BookOpen, Award, ArrowRight, CheckCircle2, AlertTriangle, Terminal, Compass as DetectiveIcon, Eye, Zap, Flame } from 'lucide-react';

interface LandingPageProps {
  onEnterWorkspace: () => void;
  onLoadSample: () => void;
  onOpenProgramme: () => void;
  onOpenAbout: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterWorkspace,
  onLoadSample,
  onOpenProgramme,
  onOpenAbout,
}) => {
  // Interactive Demo state
  const [demoStep, setDemoStep] = useState<number>(1);
  const [showMissingClueDemo, setShowMissingClueDemo] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-[#0A0908] text-[#F1E7D5] font-sans selection:bg-[#C9A45C]/30 selection:text-[#F1E7D5] relative overflow-hidden">
      {/* Background atmospheric lighting & floating dust simulation */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[#C9A45C] blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-1/3 right-1/4 w-[500px] h-[500px] rounded-full bg-[#211813] blur-[150px]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(#C9A45C_1px,transparent_1px)] [background-size:48px_48px] opacity-5"></div>
      </div>

      {/* Header / Top Navigation */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-[#2A1D17] bg-[#0A0908]/90 backdrop-blur-md">
        <div className="flex items-center gap-3 cursor-pointer" onClick={onEnterWorkspace}>
          <div className="w-10 h-10 rounded-lg bg-[#2A1D17] border border-[#C9A45C]/40 flex items-center justify-center text-[#C9A45C] shadow-lg shadow-[#C9A45C]/10">
            <Sparkles className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <span className="text-xl font-serif tracking-wide font-bold text-[#F1E7D5]">Chekhov's Gunners</span>
            <span className="block text-[10px] font-mono tracking-widest text-[#C9A45C]/80 uppercase">Manuscript Detective</span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#B8A998]">
          <button onClick={onEnterWorkspace} className="hover:text-[#F1E7D5] transition-colors whitespace-nowrap">Home</button>
          <button onClick={onEnterWorkspace} className="hover:text-[#F1E7D5] transition-colors whitespace-nowrap">Workspace</button>
          <a href="#demo" className="hover:text-[#F1E7D5] transition-colors whitespace-nowrap">Demo</a>
          <a href="#features" className="hover:text-[#F1E7D5] transition-colors whitespace-nowrap">Features</a>
          <button onClick={onOpenProgramme} className="hover:text-[#F1E7D5] transition-colors whitespace-nowrap flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#C9A45C]" /> Programme
          </button>
          <button onClick={onOpenAbout} className="hover:text-[#F1E7D5] transition-colors whitespace-nowrap">About</button>
        </nav>

        <div className="flex items-center gap-4">
          <button
            onClick={onLoadSample}
            className="hidden sm:inline-flex px-4 py-2 text-xs font-mono uppercase tracking-wider text-[#B8A998] hover:text-[#F1E7D5] border border-[#2A1D17] hover:border-[#C9A45C]/50 rounded-lg transition-all"
          >
            Load Sample Mystery
          </button>
          <button
            onClick={onEnterWorkspace}
            className="px-5 py-2.5 text-xs font-mono uppercase tracking-widest text-[#0A0908] bg-[#C9A45C] hover:bg-[#d4b068] rounded-lg font-bold shadow-lg shadow-[#C9A45C]/20 transition-all transform hover:-translate-y-0.5"
          >
            Start Investigation
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#2A1D17] border border-[#C9A45C]/30 text-xs font-mono text-[#C9A45C] mb-8 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#C9A45C] animate-pulse"></span>
          <span>Every clue has a purpose. Every mystery has an answer.</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-serif tracking-tight text-[#F1E7D5] max-w-4xl mx-auto leading-tight mb-8">
          Every mystery leaves a <span className="italic text-[#C9A45C]">trail.</span>
        </h1>

        <p className="text-lg md:text-xl text-[#B8A998] max-w-2xl mx-auto font-sans leading-relaxed mb-12">
          An intelligent manuscript detective that finds every planted clue, follows every red herring, and checks whether your final reveal truly earns its moment.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
          <button
            onClick={onEnterWorkspace}
            className="w-full sm:w-auto px-8 py-4 text-sm font-mono uppercase tracking-widest text-[#0A0908] bg-[#C9A45C] hover:bg-[#d4b068] rounded-xl font-bold shadow-xl shadow-[#C9A45C]/20 transition-all flex items-center justify-center gap-3 transform hover:-translate-y-0.5"
          >
            Analyse My Story <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="#demo"
            className="w-full sm:w-auto px-8 py-4 text-sm font-mono uppercase tracking-widest text-[#F1E7D5] bg-[#211813] hover:bg-[#2A1D17] border border-[#2A1D17] hover:border-[#C9A45C]/40 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
          >
            Explore Interactive Demo
          </a>
        </div>

        {/* Tagline Footer */}
        <div className="text-xs font-mono tracking-widest text-[#C9A45C]/70 uppercase">
          Plant it. Track it. Pay it off.
        </div>
      </section>

      {/* Interactive Hero Demonstration Section */}
      <section id="demo" className="relative z-10 max-w-5xl mx-auto px-6 py-20 border-t border-[#2A1D17]">
        <div className="text-center mb-12">
          <span className="text-xs font-mono uppercase tracking-widest text-[#C9A45C] block mb-2">Interactive Laboratory</span>
          <h2 className="text-3xl md:text-4xl font-serif text-[#F1E7D5]">Watch the Investigation in Action</h2>
          <p className="text-sm text-[#B8A998] mt-2 max-w-xl mx-auto">
            Test how Chekhov's Gunners traces a planted clue through your narrative chapters to ensure a fair, earned payoff.
          </p>
        </div>

        <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 font-mono text-8xl text-[#C9A45C] pointer-events-none">
            §7
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-[#2A1D17]">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded bg-[#2A1D17] font-mono text-xs text-[#C9A45C] border border-[#C9A45C]/20">
                Mystery Demo: Murder at Blackwood Manor
              </span>
              <span className="text-xs font-mono text-[#B8A998]">Fairness Score: <strong className="text-[#C9A45C]">94%</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowMissingClueDemo(false)}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-all ${!showMissingClueDemo ? 'bg-[#C9A45C] text-[#0A0908] font-bold' : 'bg-[#2A1D17] text-[#B8A998]'}`}
              >
                Successful Payoff (Watch)
              </button>
              <button
                onClick={() => setShowMissingClueDemo(true)}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-all ${showMissingClueDemo ? 'bg-amber-700/80 text-white font-bold' : 'bg-[#2A1D17] text-[#B8A998]'}`}
              >
                Missing Clue Warning
              </button>
            </div>
          </div>

          {!showMissingClueDemo ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Chapter 1 */}
                <div
                  onClick={() => setDemoStep(1)}
                  className={`p-5 rounded-xl border transition-all cursor-pointer ${demoStep === 1 ? 'bg-[#2A1D17] border-[#C9A45C] shadow-lg shadow-[#C9A45C]/10' : 'bg-[#0A0908]/60 border-[#2A1D17] hover:border-[#C9A45C]/40'}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono text-[#C9A45C]">Chapter 1</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#C9A45C]/10 text-[#C9A45C]">Clue Planted</span>
                  </div>
                  <h4 className="text-sm font-semibold text-[#F1E7D5] mb-2">The Cracked Pocket Watch</h4>
                  <p className="text-xs text-[#B8A998] leading-relaxed">
                    Inspector Vance notices a stopped pocket watch at 11:42 on the mahogany study desk.
                  </p>
                </div>

                {/* Chapter 3 */}
                <div
                  onClick={() => setDemoStep(3)}
                  className={`p-5 rounded-xl border transition-all cursor-pointer ${demoStep === 3 ? 'bg-[#2A1D17] border-[#C9A45C] shadow-lg shadow-[#C9A45C]/10' : 'bg-[#0A0908]/60 border-[#2A1D17] hover:border-[#C9A45C]/40'}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono text-[#C9A45C]">Chapter 3</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-300">Clue Tracked</span>
                  </div>
                  <h4 className="text-sm font-semibold text-[#F1E7D5] mb-2">Cellar Key & Escapement</h4>
                  <p className="text-xs text-[#B8A998] leading-relaxed">
                    The watch is re-examined. The inspector wonders why the hands were manually forced backward.
                  </p>
                </div>

                {/* Chapter 7 */}
                <div
                  onClick={() => setDemoStep(7)}
                  className={`p-5 rounded-xl border transition-all cursor-pointer ${demoStep === 7 ? 'bg-[#2A1D17] border-[#C9A45C] shadow-lg shadow-[#C9A45C]/10' : 'bg-[#0A0908]/60 border-[#2A1D17] hover:border-[#C9A45C]/40'}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono text-[#C9A45C]">Chapter 7</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300">Payoff Discovered</span>
                  </div>
                  <h4 className="text-sm font-semibold text-[#F1E7D5] mb-2">The Killer's Habit</h4>
                  <p className="text-xs text-[#B8A998] leading-relaxed">
                    Dr. Sterling’s counter-clockwise winding habit exposes the fake alibi and locks the case.
                  </p>
                </div>
              </div>

              {/* Connecting golden indicator banner */}
              <div className="p-4 rounded-xl bg-[#0A0908] border border-[#C9A45C]/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#C9A45C]/20 flex items-center justify-center text-[#C9A45C]">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-mono text-[#C9A45C]">Chain of Evidence Verified</div>
                    <div className="text-sm text-[#F1E7D5] font-serif">Clue planted → Clue tracked → Payoff discovered</div>
                  </div>
                </div>
                <button
                  onClick={onEnterWorkspace}
                  className="px-4 py-2 text-xs font-mono uppercase tracking-wider text-[#0A0908] bg-[#C9A45C] rounded-lg font-bold hover:bg-[#d4b068] transition-all"
                >
                  Open in Workspace
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-6 rounded-xl bg-amber-950/30 border border-amber-600/40 text-left">
                <div className="flex items-center gap-3 mb-3">
                  <AlertTriangle className="w-6 h-6 text-amber-500" />
                  <div>
                    <h4 className="text-base font-serif text-amber-200">Potential Fairness Issue Detected</h4>
                    <span className="text-xs font-mono text-amber-400">Chapter 5 · Missing Setup</span>
                  </div>
                </div>
                <p className="text-sm text-[#B8A998] leading-relaxed mb-4">
                  "The murderer knows the safe combination, but the manuscript never establishes how Dr. Sterling obtained the numbers before Chapter 5."
                </p>
                <div className="flex items-center gap-4 text-xs font-mono text-[#C9A45C]">
                  <span>Recommendation: Plant a clue about the safe combination in Chapter 2 or 3.</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0A0908] border border-[#2A1D17] flex items-center justify-between">
                <span className="text-xs text-[#B8A998]">Switch back to review the successful pocket watch investigation.</span>
                <button
                  onClick={() => setShowMissingClueDemo(false)}
                  className="px-4 py-2 text-xs font-mono uppercase tracking-wider text-[#C9A45C] bg-[#211813] border border-[#C9A45C]/30 rounded-lg hover:bg-[#2A1D17] transition-all"
                >
                  View Successful Payoff
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="relative z-10 max-w-6xl mx-auto px-6 py-24 border-t border-[#2A1D17]">
        <div className="text-center mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-[#C9A45C] block mb-2">Master Investigator Suite</span>
          <h2 className="text-3xl md:text-5xl font-serif text-[#F1E7D5]">Engineered for Mystery & Thriller Writers</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-[#211813] border border-[#2A1D17] hover:border-[#C9A45C]/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-[#2A1D17] border border-[#C9A45C]/30 flex items-center justify-center text-[#C9A45C] mb-6">
              <DetectiveIcon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif text-[#F1E7D5] mb-3">Chekhov’s Gun Tracker</h3>
            <p className="text-sm text-[#B8A998] leading-relaxed">
              Ensure every prop, weapon, and recurring motif introduced in early chapters returns with decisive narrative impact in your climax.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-[#211813] border border-[#2A1D17] hover:border-[#C9A45C]/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-[#2A1D17] border border-[#C9A45C]/30 flex items-center justify-center text-[#C9A45C] mb-6">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif text-[#F1E7D5] mb-3">Fairness & Logic Audit</h3>
            <p className="text-sm text-[#B8A998] leading-relaxed">
              Detect unearned reveals, Deus ex machina deductions, and logical inconsistencies before your readers or editors do.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-[#211813] border border-[#2A1D17] hover:border-[#C9A45C]/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-[#2A1D17] border border-[#C9A45C]/30 flex items-center justify-center text-[#C9A45C] mb-6">
              <Flame className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif text-[#F1E7D5] mb-3">Red Herring Calibrator</h3>
            <p className="text-sm text-[#B8A998] leading-relaxed">
              Measure how convincingly your false leads mislead suspects without frustrating your most dedicated sleuths.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#2A1D17] bg-[#0A0908] py-12 px-6 text-center text-xs text-[#B8A998]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-serif text-sm font-bold text-[#F1E7D5]">Chekhov's Gunners</span>
            <span>·</span>
            <span>Every clue has a purpose. Every mystery has an answer.</span>
          </div>
          <div className="flex items-center gap-6 font-mono">
            <button onClick={onOpenProgramme} className="hover:text-[#C9A45C] transition-colors">Programme & Achievements</button>
            <button onClick={onOpenAbout} className="hover:text-[#C9A45C] transition-colors">About</button>
            <button onClick={onEnterWorkspace} className="text-[#C9A45C] hover:underline">Launch Workspace</button>
          </div>
        </div>
      </footer>
    </div>
  );
};
