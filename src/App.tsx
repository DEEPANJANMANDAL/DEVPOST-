import React, { useState, useEffect } from 'react';
import { Investigation, Achievement, Chapter } from './types';
import { SAMPLE_INVESTIGATION, INITIAL_ACHIEVEMENTS } from './data/sampleMystery';
import { STOPPED_CLOCK_INVESTIGATION } from './data/stoppedClockMystery';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { Workspace } from './components/Workspace';
import { ProgrammeModal } from './components/ProgrammeModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { AboutModal } from './components/AboutModal';

export default function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard' | 'workspace'>('landing');
  
  const [investigations, setInvestigations] = useState<Investigation[]>(() => {
    const saved = localStorage.getItem('chekhov_investigations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [SAMPLE_INVESTIGATION, STOPPED_CLOCK_INVESTIGATION];
  });

  const [activeInvestigationId, setActiveInvestigationId] = useState<string>(() => {
    return investigations[0]?.id || SAMPLE_INVESTIGATION.id;
  });

  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem('chekhov_achievements');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_ACHIEVEMENTS;
  });

  const [showProgrammeModal, setShowProgrammeModal] = useState<boolean>(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState<boolean>(false);
  const [showAboutModal, setShowAboutModal] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('chekhov_investigations', JSON.stringify(investigations));
  }, [investigations]);

  useEffect(() => {
    localStorage.setItem('chekhov_achievements', JSON.stringify(achievements));
  }, [achievements]);

  const activeInvestigation = investigations.find(i => i.id === activeInvestigationId) || investigations[0] || SAMPLE_INVESTIGATION;

  const handleNewInvestigation = (title: string, author: string, chapters: Chapter[], analysis: any) => {
    const newInv: Investigation = {
      id: `inv-${Date.now()}`,
      title,
      author,
      dateCreated: new Date().toISOString().split('T')[0],
      chapters,
      analysis: analysis || {
        summary: 'Analysis generated successfully.',
        fairnessScore: 90,
        clues: [],
        redHerrings: [],
        warnings: [],
        chapterInsights: []
      }
    };

    setInvestigations(prev => [newInv, ...prev]);
    setActiveInvestigationId(newInv.id);
    setCurrentView('workspace');
  };

  const handleDeleteInvestigation = (id: string) => {
    setInvestigations(prev => {
      const next = prev.filter(i => i.id !== id);
      if (next.length === 0) {
        return [SAMPLE_INVESTIGATION];
      }
      return next;
    });
  };

  const handleUpdateActiveInvestigation = (updated: Investigation) => {
    setInvestigations(prev => prev.map(i => i.id === updated.id ? updated : i));
  };

  const handleLoadSample = () => {
    if (!investigations.some(i => i.id === STOPPED_CLOCK_INVESTIGATION.id)) {
      setInvestigations(prev => [STOPPED_CLOCK_INVESTIGATION, ...prev]);
    }
    setActiveInvestigationId(STOPPED_CLOCK_INVESTIGATION.id);
    setCurrentView('workspace');
  };

  return (
    <div className="bg-[#0A0908] min-h-screen text-[#F1E7D5] font-sans">
      {currentView === 'landing' && (
        <LandingPage
          onEnterWorkspace={() => setCurrentView('dashboard')}
          onLoadSample={handleLoadSample}
          onOpenProgramme={() => setShowProgrammeModal(true)}
          onOpenAbout={() => setShowAboutModal(true)}
        />
      )}

      {currentView === 'dashboard' && (
        <Dashboard
          investigations={investigations}
          activeInvestigation={activeInvestigation}
          onSelectInvestigation={(inv) => {
            setActiveInvestigationId(inv.id);
            setCurrentView('workspace');
          }}
          onNewInvestigation={handleNewInvestigation}
          onLoadSample={handleLoadSample}
          onOpenProgramme={() => setShowProgrammeModal(true)}
          onOpenLanding={() => setCurrentView('landing')}
          onDeleteInvestigation={handleDeleteInvestigation}
        />
      )}

      {currentView === 'workspace' && (
        <Workspace
          investigation={activeInvestigation}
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
