import { Investigation, Achievement } from '../types';

export const SAMPLE_INVESTIGATION: Investigation = {
  id: 'sample-blackwood',
  title: 'Murder at Blackwood Manor',
  author: 'Arthur Pendelton',
  genre: 'Detective Mystery',
  dateCreated: '2026-12-14',
  chapters: [
    {
      number: 1,
      title: 'Chapter 1: The Midnight Chime',
      wordCount: 89,
      summary: 'Lord Blackwood is found dead at midnight alongside a cracked silver pocket watch stopped at 11:42 and an unlocked safe.',
      content: `The grandfather clock in the study chimed twelve heavy strokes as Inspector Vance adjusted his spectacles. On the mahogany desk sat Lord Blackwood’s cold tea and a cracked silver pocket watch, stopped permanently at 11:42.

"He never went anywhere without that watch," muttered Lady Eleanor, wringing her silk handkerchief. "And yet, the safe is wide open, untouched by forced entry."

Vance examined the latch. No scratches. Whoever opened it knew the exact combination. He pocketed a stray copper button found near the hearth rug.`
    },
    {
      number: 2,
      title: 'Chapter 2: Footprints in the Library',
      wordCount: 78,
      summary: 'Frosty terrace footprints stop at the paving; Dr. Sterling has mud on his trouser hem despite claiming to have stayed indoors.',
      content: `Morning light revealed frost on the library windows. Footprints led from the French doors toward the conservatory, but stopped abruptly at the stone paving.

Dr. Sterling sipped his coffee, observing Vance from the wingback chair. "A phantom in the frost, Inspector? Or perhaps someone with keys to the terrace."

Vance noticed the muddy hem of Dr. Sterling’s trousers, though the doctor claimed he had not stepped outside since dusk.`
    },
    {
      number: 3,
      title: 'Chapter 3: The Broken Seal',
      wordCount: 55,
      summary: 'A brass estate key and matching copper button turn up in the cellar, contradicting Mrs. Higgins’ claim that it was locked.',
      content: `In the cellar, amongst dusty crates of vintage port, Vance discovered a discarded brass key bearing the crest of the Blackwood estate. Next to it lay the twin to the copper button found in the study.

Mrs. Higgins, the housekeeper, claimed the cellar had been locked since Tuesday, yet the key turned effortlessly in the iron padlock.`
    },
    {
      number: 4,
      title: 'Chapter 4: Whispers in the Gallery',
      wordCount: 63,
      summary: 'Estranged nephew Julian arrives with an inn alibi contradicted by the ledger; Vance sees the watch hands were forced backward.',
      content: `The family portrait gallery echoed with accusations. Lord Blackwood’s estranged nephew, Julian, arrived breathless from town, claiming he had spent the night at the Black Boar Inn.

Yet the innkeeper’s ledger showed no record of Julian’s arrival until 3:00 AM. Vance weighed the broken pocket watch in his palm, wondering why the hands had been manually forced backward.`
    },
    {
      number: 5,
      title: 'Chapter 5: The Alchemist’s Formula',
      wordCount: 64,
      summary: 'Blackwood’s hidden journal reveals forged land deeds with Sterling and notes that the safe combination was changed to his late mother’s birthday.',
      content: `Hidden behind a sliding bookcase in the study, Vance uncovered Lord Blackwood’s private journal. The pages detailed a secret partnership with Dr. Sterling involving forged land deeds.

However, an entry dated three days prior noted that Blackwood had changed the safe combination to his late mother's birthday—a date known only to Sterling and Eleanor.`
    },
    {
      number: 6,
      title: 'Chapter 6: The Confession in the Conservatory',
      wordCount: 52,
      summary: 'Lady Eleanor confesses she entered at midnight, took her jewelry, and dropped her copper-buttoned jacket in panic.',
      content: `As tension reached its boiling point, Lady Eleanor confessed to entering the study at midnight to confront her husband about the debts, but claimed he was already slumped over the desk, lifeless.

"I took my jewelry from the desk drawer," she wept, "and dropped my copper-buttoned jacket in the panic."`
    },
    {
      number: 7,
      title: 'Chapter 7: The Final Verdict',
      wordCount: 95,
      summary: 'Vance exposes Dr. Sterling via the counter-clockwise scratch inside the watch’s escapement wheel.',
      content: `Inspector Vance gathered the suspects around the mahogany desk. He pointed at the cracked silver pocket watch.

"The watch was not stopped by the fall," Vance declared. "Lord Blackwood was murdered at 11:15, before the chimes. The killer wound the watch backward to 11:42 to fake an alibi, forgetting that the watch's internal escapement wheel leaves a unique scratch only when wound counter-clockwise—a habit unique to Dr. Sterling, who repaired watches as a hobby."

Dr. Sterling’s hand trembled toward his lapel, where the matching brass key glinted in the candlelight.`
    }
  ],
  analysis: {
    summary: 'A tightly wound classic detective puzzle with exemplary clue planting and payoff execution. The cracked pocket watch serves as the master Chekhovian gun, introduced early and resolved cleanly in Chapter 7.',
    detectedGenre: 'Detective Mystery',
    fairnessScore: 94,
    scoreBreakdown: {
      clueEstablishment: 24,
      setupPayoffConsistency: 19,
      redHerringResolution: 14,
      revealFairness: 19,
      logicalConsistency: 9,
      characterKnowledgeConsistency: 9
    },
    deductionReasons: [
      '-1 pt (Setup/Payoff): Dr. Sterling’s hobby of watch repair could be hinted earlier before Chapter 7.',
      '-2 pts (Logic/Knowledge): Clarify how Sterling obtained the cellar brass key prior to Chapter 3.'
    ],
    strongestParts: [
      'The cracked silver pocket watch is planted in Chapter 1, tracked in Chapter 4, and resolved decisively in Chapter 7.',
      'Lady Eleanor’s copper button cleanly resolves an intriguing secondary suspect trail.'
    ],
    weakestParts: [
      'Dr. Sterling’s watch-repair hobby appears for the first time during the Chapter 7 denouement.'
    ],
    clues: [
      {
        id: 'c1',
        title: 'Cracked Silver Pocket Watch',
        category: 'object',
        plantedChapter: 1,
        payoffChapter: 7,
        status: 'resolved',
        description: 'Stopped at 11:42 with a counter-clockwise scratch indicative of watch repair habits.',
        fairnessNote: 'Planted in Chapter 1, tracked in Chapter 4, and paid off in Chapter 7.',
        confidence: 'High',
        quote: 'a cracked silver pocket watch, stopped permanently at 11:42.',
        importance: 'High',
        characters: ['Inspector Vance', 'Dr. Sterling'],
        contributesToSolution: true,
        sufficientlyEstablished: true
      },
      {
        id: 'c2',
        title: 'Copper Button by the Hearth',
        category: 'physical',
        plantedChapter: 1,
        payoffChapter: 6,
        status: 'resolved',
        description: 'Found near the hearth rug; later linked to Lady Eleanor’s jacket.',
        fairnessNote: 'Fairly integrated; resolves Eleanor’s presence without cheating.',
        confidence: 'High',
        quote: 'He pocketed a stray copper button found near the hearth rug.',
        importance: 'Medium',
        characters: ['Inspector Vance', 'Lady Eleanor'],
        contributesToSolution: true,
        sufficientlyEstablished: true
      },
      {
        id: 'c3',
        title: 'Dr. Sterling’s Muddy Hem',
        category: 'behavioural',
        plantedChapter: 2,
        payoffChapter: 7,
        status: 'resolved',
        description: 'Contradicts Sterling’s alibi of staying indoors since dusk.',
        fairnessNote: 'Subtle observational clue that rewards attentive readers.',
        confidence: 'High',
        quote: 'Vance noticed the muddy hem of Dr. Sterling’s trousers',
        importance: 'High',
        characters: ['Inspector Vance', 'Dr. Sterling'],
        contributesToSolution: true,
        sufficientlyEstablished: true
      },
      {
        id: 'c4',
        title: 'Safe Combination Knowledge',
        category: 'hidden',
        plantedChapter: 5,
        payoffChapter: 7,
        status: 'resolved',
        description: 'Safe combination known only to Sterling and Eleanor.',
        fairnessNote: 'Established prior to the final accusation.',
        confidence: 'High',
        quote: 'a date known only to Sterling and Eleanor.',
        importance: 'High',
        characters: ['Dr. Sterling', 'Lady Eleanor'],
        contributesToSolution: true,
        sufficientlyEstablished: true
      }
    ],
    redHerrings: [
      {
        id: 'rh1',
        title: 'Julian’s Missing Inn Ledger Alibi',
        chapter: 4,
        description: 'Nephew Julian claims to have stayed at the Black Boar Inn, but ledger shows arrival at 3:00 AM.',
        whySuspicious: 'Late arrival suggests he was near Blackwood Manor at midnight.',
        relatedCharacters: ['Julian'],
        convincingScore: 85,
        resolved: true,
        resolutionNote: 'Explained as Julian avoiding debt collectors in town rather than committing murder.',
        isFair: true
      },
      {
        id: 'rh2',
        title: 'Mrs. Higgins’ Unlocked Cellar Padlock',
        chapter: 3,
        description: 'Cellar padlock turned effortlessly despite claims it was locked since Tuesday.',
        whySuspicious: 'Suggests insider tampering in the servant quarters.',
        relatedCharacters: ['Mrs. Higgins'],
        convincingScore: 78,
        resolved: true,
        resolutionNote: 'Brass key belonged to Dr. Sterling’s covert escape route.',
        isFair: true
      }
    ],
    setups: [
      {
        id: 'sp1',
        title: 'Stopped Pocket Watch',
        setupType: 'object',
        setupChapter: 1,
        payoffChapters: [4, 7],
        status: 'multiple',
        description: 'Planted in Ch. 1, inspected for tampering in Ch. 4, solves the alibi trick in Ch. 7.'
      }
    ],
    reveals: [
      {
        id: 'rev1',
        title: 'Dr. Sterling Identified via Watch Escapement',
        chapter: 7,
        type: 'culprit',
        description: 'Vance proves the watch was wound backward to fake an 11:42 time of death.',
        supportingClueIds: ['c1', 'c3', 'c4'],
        sufficientPriorClues: true,
        confidence: 'High'
      }
    ],
    warnings: [
      {
        chapter: 7,
        type: 'missing_setup',
        message: 'Dr. Sterling’s hobby of repairing watches is mentioned for the first time in Chapter 7. Consider mentioning it casually in Chapter 2.'
      }
    ],
    missingClues: [
      {
        id: 'mc1',
        unsupportedConclusion: 'Dr. Sterling’s counter-clockwise watch-winding habit.',
        chapter: 7,
        passage: 'a habit unique to Dr. Sterling, who repaired watches as a hobby.',
        missingInfo: 'Earlier chapters never establish that Dr. Sterling repairs watches.',
        suggestedLocation: 'Chapter 2 (when Sterling examines the library clock or talks with Vance).'
      }
    ],
    twistLeaks: [],
    contradictions: [],
    characterKnowledge: [
      {
        character: 'Inspector Vance',
        role: 'Lead Detective',
        milestones: [
          { chapter: 1, fact: 'Finds stopped watch (11:42) and copper button.', usedInChapter: 4 },
          { chapter: 2, fact: 'Spots mud on Dr. Sterling’s trousers.', usedInChapter: 7 },
          { chapter: 5, fact: 'Reads journal linking Sterling to forged deeds and safe date.', usedInChapter: 7 },
          { chapter: 7, fact: 'Deduces backward winding and identifies Dr. Sterling.', usedInChapter: 7 }
        ]
      },
      {
        character: 'Lady Eleanor',
        role: 'Witness / Suspect',
        milestones: [
          { chapter: 1, fact: 'Knows Lord Blackwood never went anywhere without his watch.', usedInChapter: 1 },
          { chapter: 6, fact: 'Admits retrieving jewelry and dropping copper-buttoned jacket.', usedInChapter: 6 }
        ]
      },
      {
        character: 'Dr. Sterling',
        role: 'Culprit',
        milestones: [
          { chapter: 5, fact: 'Knows late mother’s birthday safe combination.', usedInChapter: 7 }
        ]
      }
    ],
    suspects: [
      {
        id: 'sus1',
        name: 'Dr. Sterling',
        motive: 'Hide forged land deeds partnership recorded in Blackwood’s journal',
        opportunity: 'Present in the manor; muddy trouser hem proves outdoor access',
        alibi: 'Claimed not to have stepped outside since dusk',
        evidenceAgainst: ['Muddy trouser hem (Ch. 2)', 'Forged deeds motive (Ch. 5)', 'Safe date knowledge (Ch. 5)', 'Watch escapement scratch (Ch. 7)'],
        evidenceSupporting: [],
        contradictions: ['Muddy hem contradicts claim of staying indoors'],
        suspicionLevel: 92
      },
      {
        id: 'sus2',
        name: 'Lady Eleanor',
        motive: 'Marital confrontation over household debts',
        opportunity: 'Entered the study around midnight',
        alibi: 'Confessed to taking only her jewelry after discovering him dead',
        evidenceAgainst: ['Copper button by hearth (Ch. 1)', 'Knew safe combination (Ch. 5)'],
        evidenceSupporting: ['Voluntarily explained jacket & jewelry (Ch. 6)'],
        contradictions: [],
        suspicionLevel: 42
      },
      {
        id: 'sus3',
        name: 'Julian (Nephew)',
        motive: 'Estranged heir seeking inheritance',
        opportunity: 'Unclear whereabouts until 3:00 AM',
        alibi: 'Claimed Black Boar Inn stay',
        evidenceAgainst: ['Missing from inn ledger until 3:00 AM (Ch. 4)'],
        evidenceSupporting: ['No physical evidence linking him to study'],
        contradictions: ['Innkeeper ledger contradicts arrival time'],
        suspicionLevel: 47
      }
    ],
    timelineConnections: [
      { id: 'tc1', fromId: 'c1', toId: 'c3', type: 'Supports', note: 'Time tampering matches outdoor escape route.' },
      { id: 'tc2', fromId: 'c2', toId: 'rh1', type: 'Misleads', note: 'Early suspicion diverted toward Eleanor & Julian.' },
      { id: 'tc3', fromId: 'c4', toId: 'c1', type: 'Resolves', note: 'Access to safe and watch tampering converge on Sterling.' }
    ],
    chapterInsights: [
      {
        chapterNumber: 1,
        title: 'The Midnight Chime',
        summary: 'Discovery of body, stopped watch, open safe, and copper button.',
        insight: 'Strong atmospheric opening. The pocket watch plant is textbook Chekhovian craftsmanship.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 2,
        title: 'Footprints in the Library',
        summary: 'Terrace footprints and Dr. Sterling’s muddy trouser hem.',
        insight: 'Dr. Sterling’s introduction creates immediate tension. Great place to hint at his watch-repair hobby.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 3,
        title: 'The Broken Seal',
        summary: 'Cellar brass key and twin copper button discovered.',
        insight: 'Cellar discovery adds strong tactile texture to the investigation.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 4,
        title: 'Whispers in the Gallery',
        summary: 'Julian’s flawed inn alibi and forced watch hands.',
        insight: 'Julian acts as a convincing red herring while the watch progresses from passive prop to active clue.',
        sentiment: 'neutral'
      },
      {
        chapterNumber: 5,
        title: 'The Alchemist’s Formula',
        summary: 'Journal reveals forged deeds and safe combination circle.',
        insight: 'Journal revelation narrows the suspect pool fairly to Sterling and Eleanor.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 6,
        title: 'The Confession in the Conservatory',
        summary: 'Lady Eleanor explains her presence and the copper button.',
        insight: 'Eleanor’s confession clears the secondary trail cleanly before the climax.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 7,
        title: 'The Final Verdict',
        summary: 'Vance exposes Dr. Sterling via the counter-clockwise scratch.',
        insight: 'Satisfying denouement; plant Sterling’s watch hobby earlier for 100% fair play.',
        sentiment: 'positive'
      }
    ],
    recommendations: [
      {
        id: 'rec1',
        priority: 'Medium',
        title: 'Foreshadow Dr. Sterling’s Watchmaking Hobby',
        detail: 'Mention Sterling adjusting a timepiece or remarking on pocket watch escapements in Chapter 2 so the Chapter 7 deduction is 100% fair-play.',
        chapter: 2
      }
    ]
  },
  savedReport: true
};

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'ach-1', title: 'Novice Sleuth', description: 'Complete your first manuscript investigation.', icon: '🔍', unlocked: true },
  { id: 'ach-2', title: 'Master Marksman', description: 'Successfully pay off 4 or more Chekhovian guns.', icon: '🎯', unlocked: false, progress: '0/4' },
  { id: 'ach-3', title: 'Red Herring Tamer', description: 'Identify and resolve 3 misleading subplots.', icon: '🐟', unlocked: false, progress: '0/3' },
  { id: 'ach-4', title: 'Logic Guardian', description: 'Achieve a fairness score of 90 or above on a mystery.', icon: '⚖️', unlocked: false },
  { id: 'ach-5', title: 'Clockwork Deduction', description: 'Trace a clue across 5 or more chapters.', icon: '⏱️', unlocked: false },
  { id: 'ach-6', title: 'The Architect', description: 'Hold 3 or more investigations in your workspace.', icon: '📚', unlocked: false, progress: '0/3' },
  { id: 'ach-7', title: 'Unforgiving Eye', description: 'Catch a missing clue or unearned reveal before publication.', icon: '👁️', unlocked: false },
  { id: 'ach-8', title: 'Writer’s Prerogative', description: 'Override an AI detective suggestion with authorial intent.', icon: '✍️', unlocked: false, progress: '0/3' },
  { id: 'ach-9', title: 'First Original Case', description: 'Analyse your own uploaded or pasted manuscript.', icon: '🌙', unlocked: false },
  { id: 'ach-10', title: 'Golden Bullet', description: 'Uncover a flawless 100% fairness manuscript.', icon: '✨', unlocked: false },
  { id: 'ach-11', title: 'Sherlock’s Apprentice', description: 'Inspect a manuscript with at least 7 chapters.', icon: '🔎', unlocked: false },
  { id: 'ach-12', title: 'Ten Chapters Analysed', description: 'Accumulate 10 or more analysed chapters across manuscripts.', icon: '📜', unlocked: false, progress: '0/10' },
  { id: 'ach-13', title: 'Timeline Cartographer', description: 'Add or edit a connection on the Clue Timeline or Evidence Board.', icon: '🗺️', unlocked: false },
  { id: 'ach-14', title: 'Every Setup Resolved', description: 'Resolve or set aside every clue in an investigation.', icon: '🎭', unlocked: false },
  { id: 'ach-15', title: 'Inquest Maestro', description: 'Export a professional detective report.', icon: '📋', unlocked: false, progress: '0/5' },
  { id: 'ach-16', title: 'What-If Tactician', description: 'Test a hypothetical change in the What-If Mystery Simulator.', icon: '🛡️', unlocked: false },
  { id: 'ach-17', title: 'Evidence Collector', description: 'Discover 5 or more clues across your manuscripts.', icon: '🕯️', unlocked: false, progress: '0/5' },
  { id: 'ach-18', title: 'Grand Detective', description: 'Unlock all 18 other detective tickets.', icon: '👑', unlocked: false, progress: '0/18' },
  { id: 'ach-19', title: 'Chekhov’s Heir', description: 'Honor the iron law: verify at least one planted clue payoff.', icon: '🎖️', unlocked: false }
];
