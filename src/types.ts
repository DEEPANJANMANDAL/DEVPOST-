export interface Chapter {
  number: number;
  title: string;
  wordCount: number;
  content: string;
  summary?: string;
}

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export type ClueCategory =
  | 'physical'
  | 'dialogue'
  | 'behavioural'
  | 'environmental'
  | 'hidden'
  | 'foreshadowing'
  | 'object'
  | 'event';

export interface Clue {
  id: string;
  title: string;
  category?: ClueCategory;
  plantedChapter: number;
  payoffChapter: number | null;
  status: 'resolved' | 'unresolved' | 'red_herring' | 'overridden' | 'set_aside';
  description: string;
  fairnessNote: string;
  confidence: ConfidenceLevel;
  quote?: string;
  importance?: 'High' | 'Medium' | 'Low';
  characters?: string[];
  contributesToSolution?: boolean;
  sufficientlyEstablished?: boolean;
  uncertain?: boolean;
  markedIncorrect?: boolean;
}

export interface RedHerring {
  id: string;
  title: string;
  chapter: number;
  description: string;
  whySuspicious?: string;
  relatedCharacters?: string[];
  convincingScore: number;
  resolved: boolean;
  resolutionNote?: string;
  isFair?: boolean;
  uncertain?: boolean;
  markedIncorrect?: boolean;
}

export interface RevealItem {
  id: string;
  title: string;
  chapter: number;
  type: 'culprit' | 'relationship' | 'motive' | 'identity' | 'evidence' | 'reversal';
  description: string;
  supportingClueIds: string[];
  sufficientPriorClues: boolean;
  issues?: string[];
  confidence: ConfidenceLevel;
}

export interface SetupPayoff {
  id: string;
  title: string;
  setupType: 'object' | 'promise' | 'secret' | 'skill' | 'weakness' | 'statement' | 'detail';
  setupChapter: number;
  payoffChapters: number[];
  status: 'resolved' | 'no_payoff' | 'no_setup' | 'weak' | 'early' | 'multiple';
  description: string;
}

export interface Warning {
  chapter: number;
  type: 'missing_setup' | 'unearned_reveal' | 'logic_gap' | 'unresolved_gun' | 'continuity';
  message: string;
  isIntentionalAmbiguity?: boolean;
}

export interface MissingClue {
  id?: string;
  unsupportedConclusion: string;
  chapter: number;
  passage: string;
  missingInfo: string;
  suggestedLocation: string;
  confidence?: ConfidenceLevel;
}

export interface TwistLeak {
  id?: string;
  passage: string;
  revealChapter: number;
  leakChapter?: number;
  whyExposes: string;
  severity: ConfidenceLevel;
  suggestedRewrite: string;
}

export interface Contradiction {
  id: string;
  chapters: number[];
  description: string;
  passage?: string;
  isIntentionalAmbiguity: boolean;
  severity: ConfidenceLevel;
}

export interface KnowledgeMilestone {
  chapter: number;
  fact: string;
  usedInChapter?: number;
  isPremature?: boolean;
}

export interface CharacterKnowledge {
  character: string;
  role: string;
  milestones: KnowledgeMilestone[];
}

export interface SuspectProfile {
  id: string;
  name: string;
  motive: string;
  opportunity: string;
  alibi: string;
  evidenceAgainst: string[];
  evidenceSupporting: string[];
  contradictions: string[];
  suspicionLevel: number; // computed from manuscript evidence
}

export type ConnectionType =
  | 'Supports'
  | 'Contradicts'
  | 'Leads to'
  | 'Misleads'
  | 'Resolves'
  | 'Depends on';

export interface TimelineConnection {
  id: string;
  fromId: string;
  toId: string;
  type: ConnectionType;
  note?: string;
}

export interface BoardCard {
  id: string;
  refId: string;
  kind: 'clue' | 'character' | 'red_herring' | 'reveal' | 'chapter';
  title: string;
  subtitle: string;
  chapter: number;
  x: number;
  y: number;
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
  summary?: string;
  insight: string;
  sentiment: 'positive' | 'warning' | 'neutral';
}

export interface Recommendation {
  id: string;
  priority: 'High' | 'Medium' | 'Low';
  title: string;
  detail: string;
  chapter?: number;
}

export interface MysteryAnalysis {
  summary: string;
  detectedGenre?: string;
  fairnessScore: number; // out of 100 editorial estimate
  scoreBreakdown: FairnessScoreBreakdown;
  deductionReasons?: string[];
  strongestParts?: string[];
  weakestParts?: string[];
  clues: Clue[];
  redHerrings: RedHerring[];
  setups?: SetupPayoff[];
  reveals?: RevealItem[];
  warnings: Warning[];
  missingClues: MissingClue[];
  twistLeaks: TwistLeak[];
  contradictions?: Contradiction[];
  characterKnowledge?: CharacterKnowledge[];
  suspects?: SuspectProfile[];
  timelineConnections?: TimelineConnection[];
  chapterInsights: ChapterInsight[];
  recommendations?: Recommendation[];
}

export interface AnalysisProgressState {
  status: 'idle' | 'processing' | 'interrupted' | 'completed' | 'error';
  currentStage: string;
  completedChapters: number;
  totalChapters: number;
  errorMessage?: string;
}

export interface Investigation {
  id: string;
  title: string;
  author: string;
  genre: string;
  dateCreated: string;
  lastModified?: string;
  isDemo?: boolean;
  chapters: Chapter[];
  analysis: MysteryAnalysis;
  boardCards?: BoardCard[];
  analysisProgress?: AnalysisProgressState;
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

export type MysteryGenre =
  | 'Detective Mystery'
  | 'Psychological Thriller'
  | 'Crime Fiction'
  | 'Murder Mystery'
  | 'Cozy Mystery'
  | 'Suspense Thriller'
  | 'Gothic Mystery'
  | 'Science Fiction Mystery'
  | 'Fantasy Mystery';
