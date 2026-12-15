import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { CrossedPistolsCrest, RevolverIcon } from './DetectiveMotifs';
import { noirAudio } from '../utils/noirAudio';

interface OpeningCurtainProps {
  onComplete: () => void;
}

export const OpeningCurtain: React.FC<OpeningCurtainProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'sealed' | 'parting' | 'done'>('sealed');

  // Auto-part the suspense curtain smoothly after an opening beat
  useEffect(() => {
    const startPartTimer = window.setTimeout(() => {
      setPhase('parting');
    }, 650);
    const finishTimer = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 2100);
    return () => {
      window.clearTimeout(startPartTimer);
      window.clearTimeout(finishTimer);
    };
  }, [onComplete]);

  const handleOpenWithScore = async () => {
    await noirAudio.start();
    setPhase('parting');
    window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 1150);
  };

  const handleSkip = () => {
    setPhase('done');
    onComplete();
  };

  if (phase === 'done') return null;

  return (
    <div
      className={`fixed inset-0 z-[100] overflow-hidden select-none transition-opacity duration-500 ${
        phase === 'parting' ? 'pointer-events-none' : ''
      }`}
      aria-label="Opening Case Curtain"
    >
      {/* Left Velvet Detective Curtain */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 border-r-2 border-[#C9A45C]/50 shadow-[20px_0_60px_rgba(0,0,0,0.95)] transition-transform duration-[1350ms] ease-[cubic-bezier(0.77,0,0.175,1)] ${
          phase === 'parting' ? '-translate-x-full' : 'translate-x-0'
        }`}
        style={{
          background:
            'repeating-linear-gradient(90deg, #160B0B 0px, #251111 28px, #120808 56px, #1D0D0D 84px)',
        }}
      >
        <div className="absolute inset-y-0 right-3 w-[2px] bg-gradient-to-b from-[#C9A45C]/20 via-[#C9A45C]/65 to-[#C9A45C]/20" />
        <div className="hidden md:flex absolute bottom-10 left-10 items-center gap-3 text-[#C9A45C]/40 font-mono text-xs tracking-widest uppercase">
          <RevolverIcon className="w-8 h-5" />
          <span>EXHIBIT #01 · STUDY WALL</span>
        </div>
      </div>

      {/* Right Velvet Detective Curtain */}
      <div
        className={`absolute inset-y-0 right-0 w-1/2 border-l-2 border-[#C9A45C]/50 shadow-[-20px_0_60px_rgba(0,0,0,0.95)] transition-transform duration-[1350ms] ease-[cubic-bezier(0.77,0,0.175,1)] ${
          phase === 'parting' ? 'translate-x-full' : 'translate-x-0'
        }`}
        style={{
          background:
            'repeating-linear-gradient(90deg, #1D0D0D 0px, #120808 28px, #251111 56px, #160B0B 84px)',
        }}
      >
        <div className="absolute inset-y-0 left-3 w-[2px] bg-gradient-to-b from-[#C9A45C]/20 via-[#C9A45C]/65 to-[#C9A45C]/20" />
        <div className="hidden md:flex absolute bottom-10 right-10 items-center gap-3 text-[#C9A45C]/40 font-mono text-xs tracking-widest uppercase">
          <span>CASE FILE · UNSEALING</span>
          <RevolverIcon className="w-8 h-5 scale-x-[-1]" />
        </div>
      </div>

      {/* Center Brass Seal & Controls */}
      <div
        className={`relative z-10 h-full flex flex-col items-center justify-center px-6 text-center transition-all duration-500 ${
          phase === 'parting' ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
        }`}
      >
        <div className="p-7 rounded-2xl bg-[#110D0C]/95 border border-[#C9A45C]/45 shadow-2xl max-w-md w-full space-y-4">
          <div className="flex justify-center text-[#C9A45C]">
            <CrossedPistolsCrest className="w-16 h-16" />
          </div>
          <div className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#C9A45C]">
            Chekhov&apos;s Gunners
          </div>
          <h2 className="text-2xl md:text-3xl font-serif text-[#F6EFE2]">
            Every Clue Leaves a Trail
          </h2>
          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleOpenWithScore}
              className="btn-brass px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider font-bold flex items-center gap-2"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Unseal With Noir Score
            </button>
            <button
              type="button"
              onClick={handleSkip}
              className="btn-steel px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
            >
              <VolumeX className="w-3.5 h-3.5" />
              Enter Silently
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
