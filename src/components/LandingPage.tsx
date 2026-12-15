import React, { useEffect, useRef, useState } from 'react';
import {
  Shield,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Compass,
  Flame,
  Sliders,
  Bot,
  FileText,
  Users,
  Cpu,
  GitBranch,
  Volume2,
  VolumeX,
  RotateCcw,
} from 'lucide-react';
import {
  CrossedPistolsCrest,
  DynamicMovingArrow,
  FingerprintMotif,
  MagnifyingLensSeal,
  RevolverCylinderBadge,
  RevolverIcon,
} from './DetectiveMotifs';
import {
  ChapterClueBarChart,
  DynamicArrowFlowGraph,
  EvidencePieChart,
} from './DetectiveCharts';
import { STOPPED_CLOCK_INVESTIGATION } from '../data/stoppedClockMystery';
import deskBackdropImg from '../assets/images/detective_desk_backdrop_1797332633214.jpg';
import evidenceSceneImg from '../assets/images/detective_evidence_scene_1797332632081.jpg';
import corkDossierImg from '../assets/images/detective_cork_dossier_1797332632951.jpg';
import revolverWatchImg from '../assets/images/revolver_pocketwatch_still_1797332634366.jpg';

interface LandingPageProps {
  onEnterWorkspace: () => void;
  onStartAnalyze: () => void;
  onLaunchStoppedClockDemo: () => void;
  onOpenProgramme: () => void;
  onOpenAbout: () => void;
  onOpenFeatureModule: (moduleKey: string) => void;
  isAudioPlaying?: boolean;
  onToggleAudio?: () => void;
  onReplayCurtain?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterWorkspace,
  onStartAnalyze,
  onLaunchStoppedClockDemo,
  onOpenProgramme,
  onOpenAbout,
  onOpenFeatureModule,
  isAudioPlaying = false,
  onToggleAudio,
  onReplayCurtain,
}) => {
  const [demoStep, setDemoStep] = useState<1 | 3 | 7>(1);
  const [showMissingClueDemo, setShowMissingClueDemo] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [visibleSections, setVisibleSections] = useState<Record<string, boolean>>({
    demo: false,
    analytics: false,
    features: false,
  });

  const demoSectionRef = useRef<HTMLElement | null>(null);
  const analyticsSectionRef = useRef<HTMLElement | null>(null);
  const featuresSectionRef = useRef<HTMLElement | null>(null);

  // Dynamic scroll progress indicator
  useEffect(() => {
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / docHeight)));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll-triggered reveal choreography for sections below the fold
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setVisibleSections({ demo: true, analytics: true, features: true });
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const key = entry.target.getAttribute('data-reveal');
            if (key) {
              setVisibleSections((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
            }
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    if (demoSectionRef.current) observer.observe(demoSectionRef.current);
    if (analyticsSectionRef.current) observer.observe(analyticsSectionRef.current);
    if (featuresSectionRef.current) observer.observe(featuresSectionRef.current);
    return () => observer.disconnect();
  }, []);

  const featureCards = [
    {
      key: 'clues',
      code: 'EXHIBIT 01',
      icon: RevolverIcon,
      title: 'How Could This Fire?',
      desc: 'Trace every planted weapon, object, and promise from introduction to final payoff across chapters.',
    },
    {
      key: 'warnings',
      code: 'EXHIBIT 02',
      icon: AlertTriangle,
      title: 'Cheap-Twist Detector',
      desc: 'Catch unearned reveals and narrative leaks before your climax spoils the mystery.',
    },
    {
      key: 'genre',
      code: 'EXHIBIT 03',
      icon: Sliders,
      title: 'Genre Lens with Adaptation',
      desc: 'Tune fairness criteria for Detective Mystery, Psychological Thriller, Cozy, Gothic, or Sci-Fi.',
    },
    {
      key: 'copilot',
      code: 'EXHIBIT 04',
      icon: Bot,
      title: 'Prompt Tuning & Copilot',
      desc: 'Consult the AI Detective Copilot about motives, pacing, and missing setups with chapter citations.',
    },
    {
      key: 'reports',
      code: 'EXHIBIT 05',
      icon: FileText,
      title: 'Ship and Pitch',
      desc: 'Generate exportable editorial fairness reports in JSON and print-ready PDF formats.',
    },
    {
      key: 'fairness',
      code: 'EXHIBIT 06',
      icon: Shield,
      title: 'Mystery Fairness Engine',
      desc: 'Transparent 100-point editorial scorecard auditing clues, logic, red herrings, and reveals.',
    },
    {
      key: 'timeline',
      code: 'EXHIBIT 07',
      icon: GitBranch,
      title: 'Evidence Timeline',
      desc: 'Chronological chapter-by-chapter map linking setups to payoffs with editable connections.',
    },
    {
      key: 'herrings',
      code: 'EXHIBIT 08',
      icon: Flame,
      title: 'Red Herring Tracker',
      desc: 'Evaluate false leads for plausibility and flag unresolved distractions left dangling.',
    },
    {
      key: 'characters',
      code: 'EXHIBIT 09',
      icon: Users,
      title: 'Character Knowledge Map',
      desc: 'Track who learns what and when, catching characters acting on facts before discovering them.',
    },
    {
      key: 'whatif',
      code: 'EXHIBIT 10',
      icon: Cpu,
      title: 'What-if Simulator',
      desc: 'Test changing the culprit, removing a clue, or shifting a reveal on a safe sandbox copy.',
    },
  ];

  return (
    <div className="min-h-screen detective-bg text-[#F5ECE0] font-sans selection:bg-[#C9A45C]/30 selection:text-[#F5ECE0] relative overflow-x-clip">
      {/* Scroll Progress Golden Thread */}
      <div
        className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-[#1B1410] pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-[#8E6E3B] via-[#E2BD6B] to-[#FFF0C2] origin-left transition-transform duration-150"
          style={{ transform: `scaleX(${Math.max(0.03, scrollProgress)})` }}
        />
      </div>

      {/* Atmospheric Detective Investigation Room Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Ambient textured detective desk photo behind top hero with dark scrim */}
        <div className="absolute top-0 inset-x-0 h-[760px] bg-[#140F0C]">
          <img
            src={deskBackdropImg}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-30 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#130F0C]/65 via-[#130F0C]/75 to-[#130F0C]" />
        </div>

        {/* Left dossier card + Revolver silhouette */}
        <div className="hidden lg:block absolute top-28 left-8 w-48 h-60 border border-[#C9A45C]/25 bg-[#18120F]/82 rounded-sm animate-slow-drift p-4 shadow-xl">
          <div className="flex items-center justify-between mb-3 text-[#C9A45C]/45">
            <span className="font-mono text-[10px] tracking-widest">CASE #1889</span>
            <RevolverIcon className="w-7 h-4" />
          </div>
          <div className="space-y-2">
            <div className="h-1 w-full bg-[#C9A45C]/15" />
            <div className="h-1 w-5/6 bg-[#C9A45C]/15" />
            <div className="h-1 w-4/5 bg-[#C9A45C]/10" />
          </div>
          <div className="mt-6 flex items-center gap-2 text-[#C9A45C]/30">
            <FingerprintMotif className="w-7 h-7" />
            <span className="font-mono text-[9px] uppercase">Ballistics Verified</span>
          </div>
          <span className="absolute bottom-3 right-3 font-mono text-[10px] text-[#C9A45C]/35">CH. I</span>
        </div>

        {/* Right dossier card + Magnifying Lens */}
        <div
          className="hidden lg:block absolute top-56 right-10 w-52 h-64 border border-[#C9A45C]/25 bg-[#18120F]/82 rounded-sm animate-slow-drift p-4 shadow-xl"
          style={{ animationDelay: '2.5s' }}
        >
          <div className="flex items-center justify-between mb-3 text-[#C9A45C]/45">
            <span className="font-mono text-[10px] tracking-widest">EXHIBIT VII</span>
            <MagnifyingLensSeal className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <div className="h-1 w-full bg-[#C9A45C]/15" />
            <div className="h-1 w-3/4 bg-[#C9A45C]/15" />
            <div className="h-1 w-5/6 bg-[#C9A45C]/10" />
          </div>
          <div className="mt-6 flex items-center gap-2 text-[#C9A45C]/30">
            <RevolverCylinderBadge className="w-7 h-7" />
            <span className="font-mono text-[9px] uppercase">6 Chambers Checked</span>
          </div>
          <span className="absolute bottom-3 right-3 font-mono text-[10px] text-[#C9A45C]/35">CH. VII</span>
        </div>

        {/* Evidence Board Red/Gold Connecting Threads */}
        <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
          <line x1="12%" y1="20%" x2="88%" y2="34%" stroke="#C9A45C" strokeWidth="0.9" strokeDasharray="5 7" />
          <line x1="16%" y1="58%" x2="84%" y2="24%" stroke="#B55054" strokeWidth="0.8" strokeDasharray="4 8" />
          <circle cx="16%" cy="58%" r="3" fill="#C9A45C" />
          <circle cx="88%" cy="34%" r="3" fill="#B55054" />
        </svg>

        {/* Dust motes */}
        <span className="absolute top-[18%] left-[24%] w-1.5 h-1.5 rounded-full bg-[#C9A45C]/45 animate-dust" />
        <span className="absolute top-[36%] left-[72%] w-1.5 h-1.5 rounded-full bg-[#C9A45C]/35 animate-dust" style={{ animationDelay: '1.8s' }} />
        <span className="absolute top-[52%] left-[38%] w-1 h-1 rounded-full bg-[#F5ECE0]/30 animate-dust" style={{ animationDelay: '3.2s' }} />
      </div>

      {/* Top Navigation — Strict 3-Zone Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-5 md:px-10 py-4 border-b border-[#C9A45C]/25 bg-[#120E0C]/95 backdrop-blur-md shadow-lg">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 text-lg font-serif font-bold tracking-wide text-[#F5ECE0] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C9A45C]"
        >
          <CrossedPistolsCrest className="w-7 h-7 text-[#C9A45C]" />
          <span>Chekhov&apos;s Gunners</span>
        </a>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#C2B3A0]" aria-label="Primary Navigation">
          <a href="#top" className="hover:text-[#F5ECE0] hover:underline underline-offset-8 decoration-[#C9A45C]/70 transition-colors whitespace-nowrap shrink-0">
            Home
          </a>
          <button
            type="button"
            onClick={onEnterWorkspace}
            className="hover:text-[#F5ECE0] hover:underline underline-offset-8 decoration-[#C9A45C]/70 transition-colors whitespace-nowrap shrink-0"
          >
            Workspace
          </button>
          <a href="#demo" className="hover:text-[#F5ECE0] hover:underline underline-offset-8 decoration-[#C9A45C]/70 transition-colors whitespace-nowrap shrink-0">
            Demo
          </a>
          <a href="#features" className="hover:text-[#F5ECE0] hover:underline underline-offset-8 decoration-[#C9A45C]/70 transition-colors whitespace-nowrap shrink-0">
            Features
          </a>
          <button
            type="button"
            onClick={onOpenProgramme}
            className="hover:text-[#F5ECE0] hover:underline underline-offset-8 decoration-[#C9A45C]/70 transition-colors whitespace-nowrap shrink-0"
          >
            Programme
          </button>
          <button
            type="button"
            onClick={onOpenAbout}
            className="hover:text-[#F5ECE0] hover:underline underline-offset-8 decoration-[#C9A45C]/70 transition-colors whitespace-nowrap shrink-0"
          >
            About
          </button>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {onToggleAudio && (
            <button
              type="button"
              onClick={onToggleAudio}
              className={`px-3 py-2 text-xs font-mono uppercase tracking-wider rounded-lg flex items-center gap-1.5 whitespace-nowrap ${
                isAudioPlaying ? 'btn-brass font-bold' : 'btn-steel'
              }`}
              aria-label={isAudioPlaying ? 'Mute noir suspense score' : 'Play noir suspense score'}
              title="Toggle Suspense Music"
            >
              {isAudioPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isAudioPlaying ? 'Score On' : 'Noir Score'}</span>
            </button>
          )}
          {onReplayCurtain && (
            <button
              type="button"
              onClick={onReplayCurtain}
              className="hidden sm:flex p-2 rounded-lg btn-steel"
              aria-label="Replay opening curtain"
              title="Replay Opening Curtain"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onEnterWorkspace}
            className="btn-brass px-3 sm:px-4 py-2 text-[11px] sm:text-xs font-mono uppercase tracking-wider sm:tracking-widest rounded-lg font-bold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A45C]"
          >
            <span className="sm:hidden">Start Case</span>
            <span className="hidden sm:inline">Start Investigation</span>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="relative z-10 max-w-5xl mx-auto px-6 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-lg note-box mb-7">
          <RevolverIcon className="w-6 h-4 text-[#C9A45C]" />
          <p className="text-xs font-mono tracking-widest text-[#E2BD6B] uppercase">
            Every clue has a purpose · Every mystery has an answer
          </p>
        </div>

        <div className="heading-plaque rounded-2xl px-6 py-8 md:px-10 md:py-10 mb-7 shadow-2xl">
          <h1
            className="text-5xl md:text-7xl font-serif tracking-tight text-[#F7EFE2] max-w-4xl mx-auto leading-[1.06]"
            style={{ textWrap: 'balance' }}
          >
            Every mystery leaves a <span className="italic text-[#E2BD6B] underline decoration-[#C9A45C]/45 underline-offset-8">trail.</span>
          </h1>
        </div>

        <div className="note-box max-w-2xl mx-auto rounded-xl px-6 py-4 mb-9 text-left md:text-center">
          <p className="text-sm md:text-base text-[#D8CBB8] font-sans leading-relaxed">
            An intelligent manuscript detective that finds every planted clue, follows every red herring, and checks whether your final reveal truly earns its moment.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
          <button
            type="button"
            onClick={onStartAnalyze}
            className="btn-brass w-full sm:w-auto px-7 py-3.5 text-xs font-mono uppercase tracking-widest rounded-xl font-bold flex items-center justify-center gap-2.5 whitespace-nowrap"
          >
            Analyse My Story <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onLaunchStoppedClockDemo}
            className="btn-steel w-full sm:w-auto px-7 py-3.5 text-xs font-mono uppercase tracking-widest rounded-xl font-semibold flex items-center justify-center gap-2.5 whitespace-nowrap"
          >
            <MagnifyingLensSeal className="w-4 h-4 text-[#8CD3DF]" />
            Explore Interactive Demo
          </button>
        </div>

        <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-md bg-[#181310] border border-[#C9A45C]/30 text-xs font-mono tracking-widest text-[#C9A45C] uppercase">
          <span>Plant it. Track it. Pay it off.</span>
          <DynamicMovingArrow />
        </div>
      </section>

      {/* Interactive Hero Demonstration Section with Scroll Reveal & Moving Arrows */}
      <section
        id="demo"
        ref={demoSectionRef}
        data-reveal="demo"
        className={`relative z-10 max-w-5xl mx-auto px-6 py-16 border-t border-[#C9A45C]/25 scroll-reveal-card ${
          visibleSections.demo ? 'scroll-reveal-visible' : 'scroll-reveal-pending'
        }`}
      >
        <div className="max-w-3xl mx-auto text-center mb-10 space-y-4">
          <div className="heading-plaque rounded-xl px-6 py-5 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E2BD6B]">
              <RevolverCylinderBadge className="w-4 h-4" />
              <span>Interactive Evidence Trace</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-serif text-[#F7EFE2]">
              Watch How a Clue Earns Its Payoff
            </h2>
          </div>
          <div className="note-box rounded-xl px-5 py-3 max-w-xl mx-auto">
            <p className="text-sm text-[#D1C3B0]">
              Click through the chapters below or inspect how the Missing Clue Detector flags an unsupported reveal.
            </p>
          </div>
        </div>

        <div className="detective-box rounded-2xl p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-5 border-b border-[#C9A45C]/25">
            <div className="note-box px-3.5 py-2 rounded-lg flex items-center gap-3 text-xs font-mono text-[#D1C3B0]">
              <RevolverIcon className="w-5 h-3.5 text-[#C9A45C]" />
              <span className="text-[#F5ECE0] font-semibold">Case Preview: The Broken Pocket Watch</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#C9A45C]">Interactive Trace</span>
            </div>
            <div className="flex items-center gap-2 p-1 bg-[#110D0B] rounded-lg border border-[#C9A45C]/25">
              <button
                type="button"
                onClick={() => setShowMissingClueDemo(false)}
                className={`px-3.5 py-1.5 text-xs font-mono rounded-md transition-colors whitespace-nowrap ${
                  !showMissingClueDemo ? 'btn-brass font-bold' : 'text-[#C2B3A0] hover:text-[#F5ECE0]'
                }`}
              >
                Earned Payoff
              </button>
              <button
                type="button"
                onClick={() => setShowMissingClueDemo(true)}
                className={`px-3.5 py-1.5 text-xs font-mono rounded-md transition-colors whitespace-nowrap ${
                  showMissingClueDemo ? 'btn-oxblood font-bold' : 'text-[#C2B3A0] hover:text-[#F5ECE0]'
                }`}
              >
                Missing Clue Example
              </button>
            </div>
          </div>

          {!showMissingClueDemo ? (
            <div className="space-y-6">
              {/* Dynamic Moving Arrow Flow Chain */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                {/* Chapter 1 Node */}
                <button
                  type="button"
                  onClick={() => setDemoStep(1)}
                  className={`flex-1 text-left rounded-xl border transition-all overflow-hidden ${
                    demoStep === 1
                      ? 'bg-[#2B211A] border-[#E2BD6B] shadow-lg shadow-[#C9A45C]/15'
                      : 'bg-[#17120F] border-[#C9A45C]/25 hover:border-[#C9A45C]/60'
                  }`}
                >
                  <div className="heading-plaque px-4 py-3 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#E2BD6B] block">Chapter 1 · Clue Planted</span>
                      <h3 className="text-base font-serif font-bold text-[#F7EFE2]">Broken Pocket Watch</h3>
                    </div>
                    <RevolverIcon className="w-6 h-4 text-[#C9A45C]" />
                  </div>
                  <div className="p-4">
                    <div className="note-box rounded-lg p-3">
                      <p className="text-xs text-[#D1C3B0] leading-relaxed">
                        A detective notices a broken pocket watch stopped at 11:42 on the study desk.
                      </p>
                    </div>
                  </div>
                </button>

                <div className="hidden md:flex items-center justify-center shrink-0">
                  <DynamicMovingArrow direction="right" />
                </div>
                <div className="flex md:hidden items-center justify-center">
                  <DynamicMovingArrow direction="down" />
                </div>

                {/* Chapter 3 Node */}
                <button
                  type="button"
                  onClick={() => setDemoStep(3)}
                  className={`flex-1 text-left rounded-xl border transition-all overflow-hidden ${
                    demoStep === 3
                      ? 'bg-[#2B211A] border-[#E2BD6B] shadow-lg shadow-[#C9A45C]/15'
                      : 'bg-[#17120F] border-[#C9A45C]/25 hover:border-[#C9A45C]/60'
                  }`}
                >
                  <div className="heading-plaque px-4 py-3 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#E2BD6B] block">Chapter 3 · Clue Tracked</span>
                      <h3 className="text-base font-serif font-bold text-[#F7EFE2]">The Watch Re-Examined</h3>
                    </div>
                    <MagnifyingLensSeal className="w-5 h-5 text-[#C9A45C]" />
                  </div>
                  <div className="p-4">
                    <div className="note-box rounded-lg p-3">
                      <p className="text-xs text-[#D1C3B0] leading-relaxed">
                        The watch is mentioned again as the detective inspects the scratched internal gears.
                      </p>
                    </div>
                  </div>
                </button>

                <div className="hidden md:flex items-center justify-center shrink-0">
                  <DynamicMovingArrow direction="right" />
                </div>
                <div className="flex md:hidden items-center justify-center">
                  <DynamicMovingArrow direction="down" />
                </div>

                {/* Chapter 7 Node */}
                <button
                  type="button"
                  onClick={() => setDemoStep(7)}
                  className={`flex-1 text-left rounded-xl border transition-all overflow-hidden flex flex-col ${
                    demoStep === 7
                      ? 'bg-[#2B211A] border-[#E2BD6B] shadow-lg shadow-[#C9A45C]/15'
                      : 'bg-[#17120F] border-[#C9A45C]/25 hover:border-[#C9A45C]/60'
                  }`}
                >
                  <div className="heading-plaque px-4 py-3 flex items-center justify-between gap-2 w-full">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-emerald-400 block whitespace-nowrap">Chapter 7 · Payoff</span>
                      <h3 className="text-base font-serif font-bold text-[#F7EFE2]">Murderer Identified</h3>
                    </div>
                    <RevolverCylinderBadge className="w-5 h-5 text-emerald-400 shrink-0" />
                  </div>
                  <div className="p-4 flex-1">
                    <div className="note-box rounded-lg p-3 h-full">
                      <p className="text-xs text-[#D1C3B0] leading-relaxed">
                        The watch becomes the key evidence that exposes the murderer’s falsified alibi.
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="note-box p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#E2BD6B] shrink-0" />
                  <div>
                    <div className="text-xs font-mono text-[#E2BD6B] uppercase tracking-wider">Chain Verified</div>
                    <div className="text-sm text-[#F5ECE0] font-serif">Clue planted → Clue tracked → Payoff discovered</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onLaunchStoppedClockDemo}
                  className="btn-brass px-4 py-2.5 text-xs font-mono uppercase tracking-wider rounded-lg font-bold whitespace-nowrap"
                >
                  Launch 7-Chapter Guided Demo
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#271313] border border-[#B55054]/55 overflow-hidden">
                <div className="px-6 py-4 bg-[#341618] border-b border-[#B55054]/45 flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
                  <div>
                    <h3 className="text-lg font-serif font-bold text-amber-100">Potential fairness issue detected</h3>
                    <span className="text-xs font-mono text-amber-300">Chapter 6 · Missing Prior Setup</span>
                  </div>
                </div>
                <div className="p-6 space-y-3">
                  <div className="note-box rounded-lg p-3.5">
                    <p className="text-sm text-[#F5ECE0] leading-relaxed">
                      “The murderer knows the safe combination, but the manuscript never establishes how.”
                    </p>
                  </div>
                  <div className="note-box rounded-lg p-3.5">
                    <p className="text-xs font-mono text-[#E2BD6B]">
                      Editorial Recommendation: Plant an observable scene in Chapter 2 or Chapter 3 showing how the culprit acquired the digits.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onLaunchStoppedClockDemo}
                  className="btn-brass px-5 py-2.5 text-xs font-mono uppercase tracking-wider rounded-lg font-bold"
                >
                  Inspect Full Demo Manuscript
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Detective Evidence Gallery + Live Arrow Graphs & Pie Charts */}
      <section
        id="case-analytics"
        ref={analyticsSectionRef}
        data-reveal="analytics"
        className={`relative z-10 max-w-6xl mx-auto px-6 py-16 border-t border-[#C9A45C]/25 scroll-reveal-card ${
          visibleSections.analytics ? 'scroll-reveal-visible' : 'scroll-reveal-pending'
        }`}
      >
        <div className="max-w-3xl mx-auto text-center mb-12 space-y-4">
          <div className="heading-plaque rounded-xl px-6 py-5 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E2BD6B]">
              <MagnifyingLensSeal className="w-4 h-4" />
              <span>Evidence Room Visuals &amp; Telemetry</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-serif text-[#F7EFE2]">
              Detective Dossiers, Arrow Graphs &amp; Clue Charts
            </h2>
          </div>
          <div className="note-box rounded-xl px-5 py-3 max-w-2xl mx-auto">
            <p className="text-sm text-[#D1C3B0]">
              Explore live moving-arrow clue graphs, pie compositions, and chapter breakdowns drawn directly from our 7-chapter demonstration mystery.
            </p>
          </div>
        </div>

        {/* Curated Detective Scene Photographs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {[
            {
              img: evidenceSceneImg,
              code: 'PLATE I · EVIDENCE TABLE',
              title: 'Plant Every Physical Prop',
              caption: 'Track firearms, stopped clocks, and wax-sealed dossiers before their final reveal.',
              module: 'clues',
            },
            {
              img: corkDossierImg,
              code: 'PLATE II · PINBOARD MAP',
              title: 'Connect Suspects & Alibis',
              caption: 'String relationships, contradictions, and false leads across every chapter.',
              module: 'board',
            },
            {
              img: revolverWatchImg,
              code: 'PLATE III · BALLISTICS & TIME',
              title: 'Verify Timeline Logic',
              caption: 'Catch time contradictions and unsupported deductions before publication.',
              module: 'timeline',
            },
          ].map((plate) => (
            <button
              key={plate.code}
              type="button"
              onClick={() => onOpenFeatureModule(plate.module)}
              className="detective-box text-left rounded-2xl overflow-hidden group hover:border-[#E2BD6B]/75 transition-all focus-visible:outline-2 focus-visible:outline-[#C9A45C]"
            >
              <div className="relative aspect-[16/10] w-full bg-[#140F0C] overflow-hidden">
                <img
                  src={plate.img}
                  alt={plate.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0B0A]/90 via-[#0D0B0A]/30 to-transparent" />
                <span className="absolute bottom-3 left-4 text-[10px] font-mono uppercase tracking-widest text-[#E2BD6B] bg-[#120D0A]/85 border border-[#C9A45C]/40 px-2.5 py-1 rounded">
                  {plate.code}
                </span>
              </div>
              <div className="p-4 space-y-2.5">
                <div className="heading-plaque rounded-lg px-3.5 py-2 flex items-center justify-between gap-2">
                  <h3 className="text-base font-serif font-bold text-[#F7EFE2]">{plate.title}</h3>
                  <ArrowRight className="w-4 h-4 text-[#E2BD6B] shrink-0 group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="note-box rounded-lg p-3">
                  <p className="text-xs text-[#D1C3B0] leading-relaxed">{plate.caption}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Live Dynamic Moving Arrow Graph + Pie & Bar Charts */}
        <div className="space-y-6">
          <DynamicArrowFlowGraph
            investigation={STOPPED_CLOCK_INVESTIGATION}
            onSelectChapter={() => onLaunchStoppedClockDemo()}
            title="Live Clue-Flow Arrow Graph — The Mystery of the Stopped Clock"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <EvidencePieChart
              investigation={STOPPED_CLOCK_INVESTIGATION}
              title="Evidence &amp; Alert Composition"
              subtitle="Click or hover slices to inspect resolved payoffs, herrings, and missing setups."
            />
            <ChapterClueBarChart
              investigation={STOPPED_CLOCK_INVESTIGATION}
              onSelectChapter={() => onLaunchStoppedClockDemo()}
            />
          </div>
        </div>
      </section>

      {/* Feature Cards Grid — All 10 Functional Modules */}
      <section
        id="features"
        ref={featuresSectionRef}
        data-reveal="features"
        className={`relative z-10 max-w-6xl mx-auto px-6 py-20 border-t border-[#C9A45C]/25 scroll-reveal-card ${
          visibleSections.features ? 'scroll-reveal-visible' : 'scroll-reveal-pending'
        }`}
      >
        <div className="max-w-3xl mx-auto text-center mb-14 space-y-4">
          <div className="heading-plaque rounded-xl px-6 py-5 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E2BD6B]">
              <CrossedPistolsCrest className="w-5 h-5" />
              <span>Investigation Laboratory</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-serif text-[#F7EFE2]">Built for Fair-Play Fiction</h2>
          </div>
          <div className="note-box rounded-xl px-5 py-3 max-w-xl mx-auto">
            <p className="text-sm text-[#D1C3B0]">
              Every diagnostic card opens its live tool inside the investigation workspace.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featureCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => onOpenFeatureModule(card.key)}
                style={{ transitionDelay: `${Math.min(idx * 40, 280)}ms` }}
                className="detective-box text-left rounded-2xl overflow-hidden hover:border-[#E2BD6B]/75 hover:-translate-y-1 transition-all group focus-visible:outline-2 focus-visible:outline-[#C9A45C]"
              >
                {/* Distinct Heading Plaque */}
                <div className="heading-plaque px-5 py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#14100D] border border-[#C9A45C]/45 flex items-center justify-center text-[#E2BD6B] shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#C9A45C] block">
                        {card.code}
                      </span>
                      <h3 className="text-lg font-serif font-bold text-[#F7EFE2] truncate">{card.title}</h3>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#C9A45C] group-hover:translate-x-1 transition-transform shrink-0" />
                </div>

                {/* Small Writing Enclosed in Dossier Note Box */}
                <div className="p-4">
                  <div className="note-box rounded-lg p-3.5">
                    <p className="text-xs text-[#D1C3B0] leading-relaxed">{card.desc}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#C9A45C]/25 bg-[#120E0C] py-10 px-6 text-xs text-[#C2B3A0]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="note-box px-4 py-2 rounded-lg flex items-center gap-2.5">
            <Compass className="w-4 h-4 text-[#C9A45C]" />
            <span className="font-serif text-sm font-bold text-[#F5ECE0]">Chekhov&apos;s Gunners</span>
            <span aria-hidden="true">·</span>
            <span>It suggests; the writer decides.</span>
          </div>
          <div className="flex items-center gap-3 font-mono">
            <button type="button" onClick={onOpenProgramme} className="btn-steel px-3 py-1.5 rounded-lg text-xs">
              Programme (19 Tickets)
            </button>
            <button type="button" onClick={onOpenAbout} className="btn-steel px-3 py-1.5 rounded-lg text-xs">
              About
            </button>
            <button type="button" onClick={onEnterWorkspace} className="btn-brass px-3.5 py-1.5 rounded-lg text-xs font-bold">
              Open Workspace
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
