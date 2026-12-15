import { Investigation } from '../types';

export const STOPPED_CLOCK_INVESTIGATION: Investigation = {
  id: 'sample-stopped-clock',
  title: 'The Mystery of the Stopped Clock',
  author: 'Sir Arthur Blackwood',
  genre: 'Detective Mystery',
  dateCreated: '2026-12-14',
  isDemo: true,
  chapters: [
    {
      number: 1,
      title: 'Chapter 1: The Study at Twilight',
      wordCount: 44,
      summary: 'Lord Harrington is found dead in his study beneath a stopped grandfather clock, clutching an antique silver key.',
      content: `The grandfather clock in the study ticked rhythmically before grinding to a halt at exactly 3:15. On the Persian rug lay Lord Harrington, lifeless, his fingers clutching an antique silver key engraved with a raven emblem.`
    },
    {
      number: 2,
      title: 'Chapter 2: The Nephew’s Suspicion',
      wordCount: 33,
      summary: 'Narration leaks that Julian is the secret mastermind behind the poisoning and clock sabotage.',
      content: `Julian, the nephew, paced the hallway. In truth, Julian was the secret mastermind who poisoned Harrington's brandy and sabotaged the clockwork mechanism to secure the inheritance early.`
    },
    {
      number: 3,
      title: 'Chapter 3: Lady Margaret’s Tea',
      wordCount: 31,
      summary: 'Lady Margaret prematurely identifies arsenic poisoning before any medical examination.',
      content: `Lady Margaret poured Earl Grey from silver porcelain. "It was clearly arsenic poisoning," she whispered before the coroner had even arrived or examined the body.`
    },
    {
      number: 4,
      title: 'Chapter 4: The Butler’s Muddy Boots',
      wordCount: 31,
      summary: 'Butler Thomas’s muddy boots match terrace footprints, creating an unresolved suspicion.',
      content: `Butler Thomas stood by the terrace with mud-caked boots matching the footprints outside the library window. Yet Thomas spent the entire evening locked in the silver pantry.`
    },
    {
      number: 5,
      title: 'Chapter 5: The Coroner’s Verdict',
      wordCount: 25,
      summary: 'Dr. Finch determines hemlock extract was the true cause of death.',
      content: `Dr. Finch arrived with his ledger. "Death was caused by hemlock extract," he announced, directly contradicting earlier assumptions.`
    },
    {
      number: 6,
      title: 'Chapter 6: The Vault Door',
      wordCount: 28,
      summary: 'Julian uses the raven key and an unexplained knowledge of the vault combination to steal bearer bonds.',
      content: `Julian unlocked the underground vault using the raven key to steal the bearer bonds, demonstrating intimate knowledge of the combination lock.`
    },
    {
      number: 7,
      title: 'Chapter 7: The Final Chime',
      wordCount: 38,
      summary: 'Inspector Vance links the antique silver key to both the stopped clockwork and the vault door.',
      content: `Inspector Vance assembled the household. "The stopped clock at 3:15 was no accident," Vance proclaimed, producing the antique silver key that fit both the clockwork and the vault door.`
    }
  ],
  analysis: {
    summary: 'Demonstration manuscript highlighting both strong Chekhovian multi-payoff design (the raven silver key) and four deliberate craft flaws: a missing vault-combination clue, an unresolved red herring, an early twist leak in Chapter 2, and a character-knowledge contradiction in Chapter 3.',
    detectedGenre: 'Detective Mystery',
    fairnessScore: 74,
    scoreBreakdown: {
      clueEstablishment: 18,
      setupPayoffConsistency: 16,
      redHerringResolution: 9,
      revealFairness: 13,
      logicalConsistency: 9,
      characterKnowledgeConsistency: 9
    },
    deductionReasons: [
      '-7 pts (Clue Establishment): Julian’s knowledge of the Chapter 6 vault combination has no prior setup.',
      '-7 pts (Reveal Fairness): Chapter 2 narration leaks Julian’s guilt five chapters early.',
      '-6 pts (Red Herring): Butler Thomas’s muddy boots in Chapter 4 are never explained.',
      '-1 pt (Character Knowledge): Lady Margaret names a poison before the coroner arrives.'
    ],
    strongestParts: [
      'The antique silver key with a raven emblem pays off across two separate story threads (the vault door and the clockwork).'
    ],
    weakestParts: [
      'Narrator explicitly reveals the murderer in Chapter 2, undermining suspense.',
      'Missing explanation for how Julian learned the secret vault combination.'
    ],
    clues: [
      {
        id: 'sc_c1',
        title: 'Antique Silver Key with Raven Emblem',
        category: 'object',
        plantedChapter: 1,
        payoffChapter: 7,
        status: 'resolved',
        description: 'Clutched by Lord Harrington in Chapter 1; unlocks the vault in Chapter 6 and explains the sabotaged clockwork in Chapter 7.',
        fairnessNote: 'Strong multi-payoff Chekhovian gun planted in the opening scene.',
        confidence: 'High',
        quote: 'clutching an antique silver key engraved with a raven emblem.',
        importance: 'High',
        characters: ['Lord Harrington', 'Julian', 'Inspector Vance'],
        contributesToSolution: true,
        sufficientlyEstablished: true
      },
      {
        id: 'sc_c2',
        title: 'Clock Stopped at 3:15',
        category: 'physical',
        plantedChapter: 1,
        payoffChapter: 7,
        status: 'resolved',
        description: 'Grandfather clock mechanism jammed deliberately to obscure the time of death.',
        fairnessNote: 'Established in Chapter 1 and tied to the raven key in Chapter 7.',
        confidence: 'High',
        quote: 'grinding to a halt at exactly 3:15.',
        importance: 'High',
        characters: ['Inspector Vance', 'Julian'],
        contributesToSolution: true,
        sufficientlyEstablished: true
      },
      {
        id: 'sc_c3',
        title: 'Coroner’s Hemlock Finding',
        category: 'physical',
        plantedChapter: 5,
        payoffChapter: 7,
        status: 'resolved',
        description: 'Dr. Finch establishes hemlock extract as the cause of death, contradicting earlier poison rumors.',
        fairnessNote: 'Clears up Lady Margaret’s premature Chapter 3 assumption.',
        confidence: 'Medium',
        quote: 'Death was caused by hemlock extract',
        importance: 'Medium',
        characters: ['Dr. Finch', 'Lady Margaret'],
        contributesToSolution: false,
        sufficientlyEstablished: true
      }
    ],
    redHerrings: [
      {
        id: 'sc_rh1',
        title: 'Butler Thomas’s Muddy Boots',
        chapter: 4,
        description: 'Muddy boots match terrace footprints outside the library window, though Thomas was locked inside the silver pantry.',
        whySuspicious: 'Matches footprints at the scene of the crime.',
        relatedCharacters: ['Butler Thomas'],
        convincingScore: 82,
        resolved: false,
        resolutionNote: 'Unresolved — the manuscript never explains how his boots became muddy or who wore them.',
        isFair: false
      }
    ],
    setups: [
      {
        id: 'sc_sp1',
        title: 'Antique Silver Raven Key',
        setupType: 'object',
        setupChapter: 1,
        payoffChapters: [6, 7],
        status: 'multiple',
        description: 'Setup with multiple payoffs: opens the underground vault (Ch. 6) and proves clockwork sabotage (Ch. 7).'
      }
    ],
    reveals: [
      {
        id: 'sc_rev1',
        title: 'Clock Sabotage & Raven Key Link',
        chapter: 7,
        type: 'evidence',
        description: 'Vance demonstrates the silver key fits both the clock mechanism and the vault.',
        supportingClueIds: ['sc_c1', 'sc_c2'],
        sufficientPriorClues: true,
        confidence: 'High'
      }
    ],
    warnings: [
      {
        chapter: 6,
        type: 'missing_setup',
        message: 'FAIRNESS WARNING: Julian knows the underground vault combination, but no earlier chapter establishes how he learned it.'
      },
      {
        chapter: 3,
        type: 'continuity',
        message: 'KNOWLEDGE INCONSISTENCY: Lady Margaret names a poison before the coroner examines the body (and names arsenic instead of hemlock).'
      }
    ],
    missingClues: [
      {
        id: 'sc_mc1',
        unsupportedConclusion: 'Julian opens the underground vault combination lock effortlessly.',
        chapter: 6,
        passage: 'Julian unlocked the underground vault using the raven key to steal the bearer bonds, demonstrating intimate knowledge of the combination lock.',
        missingInfo: 'The manuscript never establishes how Julian discovered or memorized the vault combination.',
        suggestedLocation: 'Chapter 3 (have Julian overhear Harrington or spot a note in the study desk).'
      }
    ],
    twistLeaks: [
      {
        id: 'sc_tl1',
        passage: "In truth, Julian was the secret mastermind who poisoned Harrington's brandy and sabotaged the clockwork mechanism to secure the inheritance early.",
        revealChapter: 7,
        leakChapter: 2,
        whyExposes: 'The narration explicitly identifies Julian as the murderer in Chapter 2, five chapters before the intended Chapter 7 reveal.',
        severity: 'High',
        suggestedRewrite: 'Show Julian nervously checking his inheritance papers in Chapter 2 without stating his guilt in the narrator voice.'
      }
    ],
    contradictions: [
      {
        id: 'sc_con1',
        chapters: [3, 5],
        description: 'Lady Margaret claims Lord Harrington died of arsenic in Chapter 3 before any autopsy, while Dr. Finch confirms hemlock extract in Chapter 5.',
        passage: '"It was clearly arsenic poisoning," she whispered before the coroner had even arrived',
        isIntentionalAmbiguity: false,
        severity: 'Medium'
      }
    ],
    characterKnowledge: [
      {
        character: 'Inspector Vance',
        role: 'Investigator',
        milestones: [
          { chapter: 1, fact: 'Finds stopped clock (3:15) and raven key.', usedInChapter: 7 },
          { chapter: 5, fact: 'Learns cause of death was hemlock extract.', usedInChapter: 7 },
          { chapter: 7, fact: 'Matches raven key to clockwork and vault.', usedInChapter: 7 }
        ]
      },
      {
        character: 'Lady Margaret',
        role: 'Witness',
        milestones: [
          { chapter: 5, fact: 'Official poison cause is established by coroner.', usedInChapter: 3, isPremature: true }
        ]
      },
      {
        character: 'Julian (Nephew)',
        role: 'Culprit',
        milestones: [
          { chapter: 2, fact: 'Sabotaged clockwork & poisoned brandy.', usedInChapter: 2 },
          { chapter: 6, fact: 'Knows underground vault combination.', usedInChapter: 6 }
        ]
      },
      {
        character: 'Butler Thomas',
        role: 'Suspect',
        milestones: [
          { chapter: 4, fact: 'Has muddy boots matching terrace footprints while locked in pantry.', usedInChapter: 4 }
        ]
      }
    ],
    suspects: [
      {
        id: 'sc_s1',
        name: 'Julian (Nephew)',
        motive: 'Secure the family inheritance early',
        opportunity: 'Present in the hallway and able to reach the study and vault',
        alibi: 'None verified',
        evidenceAgainst: ['Narrator links him to brandy poison (Ch. 2)', 'Accessed underground vault (Ch. 6)', 'Raven key matches clockwork (Ch. 7)'],
        evidenceSupporting: [],
        contradictions: ['Vault combination knowledge lacks prior explanation'],
        suspicionLevel: 92
      },
      {
        id: 'sc_s2',
        name: 'Lady Margaret',
        motive: 'Possible household tension',
        opportunity: 'Present in drawing room serving tea',
        alibi: 'Remained in the parlor',
        evidenceAgainst: ['Spoke of poison before coroner arrived (Ch. 3)'],
        evidenceSupporting: ['Named wrong poison (arsenic vs hemlock)'],
        contradictions: ['Spoke of poison prior to official examination'],
        suspicionLevel: 50
      },
      {
        id: 'sc_s3',
        name: 'Butler Thomas',
        motive: 'Unknown',
        opportunity: 'Locked in the silver pantry during the evening',
        alibi: 'Locked inside the silver pantry',
        evidenceAgainst: ['Muddy boots match terrace footprints (Ch. 4)'],
        evidenceSupporting: ['Alibi of locked silver pantry'],
        contradictions: ['Unexplained terrace footprints'],
        suspicionLevel: 30
      }
    ],
    timelineConnections: [
      { id: 'sc_tc1', fromId: 'sc_c1', toId: 'sc_c2', type: 'Resolves', note: 'Raven key explains how the clock was stopped at 3:15.' },
      { id: 'sc_tc2', fromId: 'sc_rh1', toId: 'sc_c2', type: 'Misleads', note: 'Terrace footprints distract from the indoor clockwork sabotage.' }
    ],
    chapterInsights: [
      {
        chapterNumber: 1,
        title: 'The Study at Twilight',
        summary: 'Clock stops at 3:15; victim clutches silver raven key.',
        insight: 'Atmospheric opening with an effective dual-purpose Chekhovian gun.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 2,
        title: 'The Nephew’s Suspicion',
        summary: 'Narration spoils Julian’s guilt.',
        insight: 'Twist Leak Warning: Narration prematurely exposes the murderer.',
        sentiment: 'warning'
      },
      {
        chapterNumber: 3,
        title: 'Lady Margaret’s Tea',
        summary: 'Margaret whispers about arsenic poisoning prematurely.',
        insight: 'Knowledge Warning: Lady Margaret discusses poison before any autopsy.',
        sentiment: 'warning'
      },
      {
        chapterNumber: 4,
        title: 'The Butler’s Muddy Boots',
        summary: 'Muddy boots clash with pantry alibi.',
        insight: 'Unresolved Red Herring: Explain how the mud got onto Thomas’s boots.',
        sentiment: 'warning'
      },
      {
        chapterNumber: 5,
        title: 'The Coroner’s Verdict',
        summary: 'Dr. Finch establishes hemlock extract.',
        insight: 'Coroner establishes hemlock, contradicting Margaret’s earlier remark.',
        sentiment: 'neutral'
      },
      {
        chapterNumber: 6,
        title: 'The Vault Door',
        summary: 'Julian uses the raven key and vault combination.',
        insight: 'Missing Clue Warning: Establish how Julian learned the vault combination earlier.',
        sentiment: 'warning'
      },
      {
        chapterNumber: 7,
        title: 'The Final Chime',
        summary: 'Vance links the raven key to both clock and vault.',
        insight: 'Strong climax tying the silver key back to the opening clock.',
        sentiment: 'positive'
      }
    ],
    recommendations: [
      {
        id: 'sc_rec1',
        priority: 'High',
        title: 'Conceal Chapter 2 Spoiler Leak',
        detail: 'Remove the omniscient narrator confirmation of Julian’s guilt in Chapter 2 so the Chapter 7 reveal retains suspense.',
        chapter: 2
      },
      {
        id: 'sc_rec2',
        priority: 'High',
        title: 'Plant Vault Combination Clue',
        detail: 'Show Julian noticing or copying Lord Harrington’s vault combination in Chapter 3 before he uses it in Chapter 6.',
        chapter: 3
      },
      {
        id: 'sc_rec3',
        priority: 'Medium',
        title: 'Resolve Butler Thomas’s Muddy Boots',
        detail: 'Add a brief explanation in Chapter 5 or 7 (e.g., Julian wore the butler’s spare boots, or Thomas gardened earlier).',
        chapter: 4
      }
    ]
  },
  savedReport: true
};
