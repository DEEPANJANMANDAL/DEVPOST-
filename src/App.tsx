import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Award } from 'lucide-react';
import { Investigation, Achievement } from './types';
import { SAMPLE_INVESTIGATION, INITIAL_ACHIEVEMENTS } from './data/sampleMystery';
import { STOPPED_CLOCK_INVESTIGATION } from './data/stoppedClockMystery';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { Workspace, WorkspaceTab } from './components/Workspace';
import { ProgrammeModal } from './components/ProgrammeModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { AboutModal } from './components/AboutModal';
import { OpeningCurtain } from './components/OpeningCurtain';
import { evaluateAchievements, UserActionStats } from './utils/fairnessEngine';
import { noirAudio } from './utils/noirAudio';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      return JSON.parse(saved) as T;
    }
  } catch {
    // Ignore malformed local storage
  }
  return fallback;
}

export default function App() {
  const isAutostart = (() => {
    try {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    } catch {
      return false;
    }
  })();

  const [currentView, setCurrentView] = useState<'landing' | 'dashboard' | 'workspace'>(() =>
    isAutostart ? 'workspace' : 'landing'
  );

  const [showCurtain, setShowCurtain] = useState<boolean>(() => !isAutostart);
  const [curtainKey, setCurtainKey] = useState<number>(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(() => noirAudio.isPlaying());

  const [investigations, setInvestigations] = useState<Investigation[]>(() =>
    loadFromStorage<Investigation[]>('chekhov_investigations', [
      STOPPED_CLOCK_INVESTIGATION,
      SAMPLE_INVESTIGATION,
    ])
  );

  const [activeInvestigationId, setActiveInvestigationId] = useState<string>(() => {
    const savedId = localStorage.getItem('chekhov_active_investigation_id');
    if (savedId) return savedId;
    return STOPPED_CLOCK_INVESTIGATION.id;
  });

  const [achievements, setAchievements] = useState<Achievement[]>(() =>
    loadFromStorage<Achievement[]>('chekhov_achievements', INITIAL_ACHIEVEMENTS)
  );

  const [userActions, setUserActions] = useState<UserActionStats>(() =>
    loadFromStorage<UserActionStats>('chekhov_action_stats', {
      overrides: 0,
      exports: 0,
      whatIfRuns: 0,
      timelineEdits: 0,
    })
  );

  const [isLightReading, setIsLightReading] = useState<boolean>(() => {
    return localStorage.getItem('chekhov_theme_light') === 'true';
  });

  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('manuscript');
  const [workspaceModule, setWorkspaceModule] = useState<string | null>(null);
  const [demoWalkthroughActive, setDemoWalkthroughActive] = useState<boolean>(false);
  const [openNewModalOnDashboard, setOpenNewModalOnDashboard] = useState<boolean>(false);

  const [showProgrammeModal, setShowProgrammeModal] = useState<boolean>(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState<boolean>(false);
  const [showAboutModal, setShowAboutModal] = useState<boolean>(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [achievementToast, setAchievementToast] = useState<Achievement | null>(null);
  const hasEvaluatedInitialAchievementsRef = useRef<boolean>(false);

  // Subscribe to noir suspense audio engine
  useEffect(() => {
    return noirAudio.subscribe(setIsAudioPlaying);
  }, []);

  const handleToggleAudio = useCallback(() => {
    void noirAudio.toggle();
  }, []);

  const handleReplayCurtain = useCallback(() => {
    setCurtainKey((k) => k + 1);
    setShowCurtain(true);
  }, []);

  // Sync theme class on document root so CSS variables apply globally
  useEffect(() => {
    const root = document.documentElement;
    if (isLightReading) {
      root.classList.add('light-reading');
    } else {
      root.classList.remove('light-reading');
    }
    try {
      localStorage.setItem('chekhov_theme_light', String(isLightReading));
    } catch {
      // Ignore storage error
    }
  }, [isLightReading]);

  // Persist investigations
  useEffect(() => {
    try {
      localStorage.setItem('chekhov_investigations', JSON.stringify(investigations));
      setStorageWarning(null);
    } catch {
      setStorageWarning('Browser storage is full. Export your manuscript report to avoid losing recent changes.');
    }
  }, [investigations]);

  // Persist active investigation ID
  useEffect(() => {
    try {
      localStorage.setItem('chekhov_active_investigation_id', activeInvestigationId);
    } catch {
      // Ignore
    }
  }, [activeInvestigationId]);

  // Persist action stats
  useEffect(() => {
    try {
      localStorage.setItem('chekhov_action_stats', JSON.stringify(userActions));
    } catch {
      // Ignore
    }
  }, [userActions]);

  // Evaluate achievements whenever investigations or user actions change
  useEffect(() => {
    setAchievements((prev) => {
      const { updated, newlyUnlocked } = evaluateAchievements(prev, investigations, userActions);
      try {
        localStorage.setItem('chekhov_achievements', JSON.stringify(updated));
      } catch {
        // Ignore
      }
      if (hasEvaluatedInitialAchievementsRef.current && newlyUnlocked.length > 0) {
        setAchievementToast(newlyUnlocked[0]);
      }
      hasEvaluatedInitialAchievementsRef.current = true;
      const changed =
        updated.length !== prev.length ||
        updated.some(
          (u, idx) =>
            u.unlocked !== prev[idx]?.unlocked || u.progress !== prev[idx]?.progress
        );
      return changed ? updated : prev;
    });
  }, [investigations, userActions]);

  // Auto-dismiss achievement toast
  useEffect(() => {
    if (!achievementToast) return;
    const timer = setTimeout(() => setAchievementToast(null), 4500);
    return () => clearTimeout(timer);
  }, [achievementToast]);

  // Global Esc handler for top-level modals
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showProgrammeModal) setShowProgrammeModal(false);
        if (showShortcutsModal) setShowShortcutsModal(false);
        if (showAboutModal) setShowAboutModal(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showProgrammeModal, showShortcutsModal, showAboutModal]);

  const activeInvestigation =
    investigations.find((i) => i.id === activeInvestigationId) ||
    investigations[0] ||
    STOPPED_CLOCK_INVESTIGATION;

  const handleSaveInvestigation = useCallback((inv: Investigation) => {
    setInvestigations((prev) => {
      const exists = prev.some((item) => item.id === inv.id);
      return exists ? prev.map((item) => (item.id === inv.id ? inv : item)) : [inv, ...prev];
    });
    setActiveInvestigationId(inv.id);
    setWorkspaceTab('manuscript');
    setWorkspaceModule(null);
    setDemoWalkthroughActive(false);
    setCurrentView('workspace');
  }, []);

  const handleDeleteInvestigation = useCallback(
    (id: string) => {
      setInvestigations((prev) => {
        const next = prev.filter((i) => i.id !== id);
        if (next.length === 0) {
          setActiveInvestigationId(STOPPED_CLOCK_INVESTIGATION.id);
          return [STOPPED_CLOCK_INVESTIGATION];
        }
        if (activeInvestigationId === id) {
          setActiveInvestigationId(next[0].id);
        }
        return next;
      });
    },
    [activeInvestigationId]
  );

  const handleUpdateActiveInvestigation = useCallback(
    (updated: Investigation, actionType?: 'override' | 'export' | 'whatif' | 'timeline') => {
      setInvestigations((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      if (actionType) {
        setUserActions((prev) => ({
          overrides: prev.overrides + (actionType === 'override' ? 1 : 0),
          exports: prev.exports + (actionType === 'export' ? 1 : 0),
          whatIfRuns: prev.whatIfRuns + (actionType === 'whatif' ? 1 : 0),
          timelineEdits: prev.timelineEdits + (actionType === 'timeline' ? 1 : 0),
        }));
      }
    },
    []
  );

  const handleLaunchStoppedClockDemo = useCallback(() => {
    setInvestigations((prev) => {
      const exists = prev.some((i) => i.id === STOPPED_CLOCK_INVESTIGATION.id);
      return exists ? prev : [STOPPED_CLOCK_INVESTIGATION, ...prev];
    });
    setActiveInvestigationId(STOPPED_CLOCK_INVESTIGATION.id);
    setWorkspaceTab('manuscript');
    setWorkspaceModule(null);
    setDemoWalkthroughActive(true);
    setCurrentView('workspace');
  }, []);

  const handleLoadBlackwoodSample = useCallback(() => {
    setInvestigations((prev) => {
      const exists = prev.some((i) => i.id === SAMPLE_INVESTIGATION.id);
      return exists ? prev : [SAMPLE_INVESTIGATION, ...prev];
    });
    setActiveInvestigationId(SAMPLE_INVESTIGATION.id);
    setWorkspaceTab('manuscript');
    setWorkspaceModule(null);
    setDemoWalkthroughActive(false);
    setCurrentView('workspace');
  }, []);

  const handleOpenFeatureModule = useCallback(
    (moduleKey: string) => {
      const tabMap: Record<string, WorkspaceTab> = {
        clues: 'clues',
        warnings: 'warnings',
        reports: 'reports',
        fairness: 'reports',
        timeline: 'timeline',
        herrings: 'herrings',
      };

      const drawerMap: Record<string, string> = {
        genre: 'genre',
        copilot: 'copilot',
        characters: 'characters',
        whatif: 'whatif',
        board: 'board',
        suspects: 'suspects',
      };

      if (!investigations.some((i) => i.id === activeInvestigation.id)) {
        setInvestigations((prev) => [STOPPED_CLOCK_INVESTIGATION, ...prev]);
        setActiveInvestigationId(STOPPED_CLOCK_INVESTIGATION.id);
      }

      setDemoWalkthroughActive(false);
      setWorkspaceTab(tabMap[moduleKey] || 'manuscript');
      setWorkspaceModule(drawerMap[moduleKey] || null);
      setCurrentView('workspace');
    },
    [activeInvestigation.id, investigations]
  );

  return (
    <div
      className="min-h-screen detective-bg font-sans transition-colors"
      style={{ color: 'var(--text-primary)' }}
    >
      {showCurtain && (
        <OpeningCurtain
          key={curtainKey}
          onComplete={() => setShowCurtain(false)}
        />
      )}

      {storageWarning && (
        <div
          role="alert"
          className="fixed bottom-4 left-4 z-50 max-w-md px-4 py-3 rounded-xl bg-amber-950/95 border border-amber-500/40 text-xs text-amber-200 shadow-2xl"
        >
          {storageWarning}
        </div>
      )}

      {achievementToast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 max-w-sm px-4 py-3 rounded-xl detective-box border border-[#C9A45C]/60 shadow-2xl flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-[#14100D] border border-[#C9A45C]/40 flex items-center justify-center text-[#C9A45C] shrink-0">
            <Award className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#C9A45C]">
              Ticket Unlocked
            </div>
            <div className="text-sm font-serif text-[#F1E7D5] truncate">
              {achievementToast.icon} {achievementToast.title}
            </div>
          </div>
        </div>
      )}

      {currentView === 'landing' && (
        <LandingPage
          onEnterWorkspace={() => setCurrentView('dashboard')}
          onStartAnalyze={() => {
            setOpenNewModalOnDashboard(true);
            setCurrentView('dashboard');
          }}
          onLaunchStoppedClockDemo={handleLaunchStoppedClockDemo}
          onOpenProgramme={() => setShowProgrammeModal(true)}
          onOpenAbout={() => setShowAboutModal(true)}
          onOpenFeatureModule={handleOpenFeatureModule}
          isAudioPlaying={isAudioPlaying}
          onToggleAudio={handleToggleAudio}
          onReplayCurtain={handleReplayCurtain}
        />
      )}

      {currentView === 'dashboard' && (
        <Dashboard
          investigations={investigations}
          activeInvestigation={activeInvestigation}
          isLightReading={isLightReading}
          onToggleTheme={() => setIsLightReading((v) => !v)}
          isAudioPlaying={isAudioPlaying}
          onToggleAudio={handleToggleAudio}
          onSelectInvestigation={(inv, initialTab) => {
            setActiveInvestigationId(inv.id);
            setWorkspaceTab((initialTab as WorkspaceTab) || 'manuscript');
            setWorkspaceModule(null);
            setDemoWalkthroughActive(false);
            setCurrentView('workspace');
          }}
          onSaveInvestigation={handleSaveInvestigation}
          onLoadStoppedClockDemo={handleLaunchStoppedClockDemo}
          onLoadBlackwoodSample={handleLoadBlackwoodSample}
          onOpenProgramme={() => setShowProgrammeModal(true)}
          onOpenLanding={() => setCurrentView('landing')}
          onDeleteInvestigation={handleDeleteInvestigation}
          initialShowNewModal={openNewModalOnDashboard}
          onClearInitialShowNewModal={() => setOpenNewModalOnDashboard(false)}
        />
      )}

      {currentView === 'workspace' && (
        <Workspace
          key={activeInvestigation.id}
          investigation={activeInvestigation}
          initialTab={workspaceTab}
          initialModule={workspaceModule}
          demoWalkthroughActive={demoWalkthroughActive}
          isLightReading={isLightReading}
          onToggleTheme={() => setIsLightReading((v) => !v)}
          isAudioPlaying={isAudioPlaying}
          onToggleAudio={handleToggleAudio}
          onDismissDemoWalkthrough={() => setDemoWalkthroughActive(false)}
          onBackToDashboard={() => setCurrentView('dashboard')}
          onOpenProgramme={() => setShowProgrammeModal(true)}
          onOpenShortcuts={() => setShowShortcutsModal(true)}
          onUpdateInvestigation={handleUpdateActiveInvestigation}
        />
      )}

      {showProgrammeModal && (
        <ProgrammeModal
          achievements={achievements}
          onClose={() => setShowProgrammeModal(false)}
        />
      )}

      {showShortcutsModal && (
        <ShortcutsModal
          onClose={() => setShowShortcutsModal(false)}
        />
      )}

      {showAboutModal && (
        <AboutModal
          onClose={() => setShowAboutModal(false)}
        />
      )}
    </div>
  );
}
