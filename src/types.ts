export interface Chapter {
  number: number;
  title: string;
  wordCount: number;
  content: string;
}

export interface Clue {
  id: string;
  title: string;
  plantedChapter: number;
  payoffChapter: number | null;
  status: 'resolved' | 'unresolved' | 'red_herring' | 'overridden';
  description: string;
  fairnessNote: string;
  confidence: 'High' | 'Medium' | 'Low';
  quote?: string;
  importance?: string;
  characters?: string[];
}

export interface RedHerring {
  id: string;
  title: string;
  chapter: number;
  description: string;
  convincingScore: number;
  resolved: boolean;
  resolutionNote?: string;
  isFair?: boolean;
}

export interface Warning {
  chapter: number;
  type: 'missing_setup' | 'unearned_reveal' | 'logic_gap' | 'unresolved_gun';
  message: string;
}

export interface MissingClue {
  unsupportedConclusion: string;
  chapter: number;
  passage: string;
  missingInfo: string;
  suggestedLocation: string;
}

export interface TwistLeak {
  passage: string;
  revealChapter: number;
  whyExposes: string;
  severity: 'High' | 'Medium' | 'Low';
  suggestedRewrite: string;
}

export interface FairnessScoreBreakdown {
  clueEstablishment: number; // out of 25
  setupPayoffConsistency: number; // out of 20
  redHerringResolution: number; // out of 15
  revealFairness: number; // out of 20
  logicalConsistency: number; // out of 10
  characterKnowledgeConsistency: number; // out of 10
}

export interface ChapterInsight {
  chapterNumber: number;
  title: string;
  insight: string;
  sentiment: 'positive' | 'warning' | 'neutral';
}

export interface MysteryAnalysis {
  summary: string;
  fairnessScore: number; // out of 100
  scoreBreakdown?: FairnessScoreBreakdown;
  clues: Clue[];
  redHerrings: RedHerring[];
  warnings: Warning[];
  missingClues?: MissingClue[];
  twistLeaks?: TwistLeak[];
  chapterInsights: ChapterInsight[];
}

export interface Investigation {
  id: string;
  title: string;
  author: string;
  dateCreated: string;
  chapters: Chapter[];
  analysis: MysteryAnalysis;
  savedReport?: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: string;
}
