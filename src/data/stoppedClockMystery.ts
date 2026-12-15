import { Investigation } from '../types';

export const STOPPED_CLOCK_INVESTIGATION: Investigation = {
  id: 'sample-stopped-clock',
  title: 'The Mystery of the Stopped Clock',
  author: 'Sir Arthur Blackwood',
  dateCreated: '2026-12-14',
  chapters: [
    {
      number: 1,
      title: 'Chapter 1: The Study at Twilight',
      wordCount: 2200,
      content: `The grandfather clock in the study ticked rhythmically before grinding to a halt at exactly 3:15. On the Persian rug lay Lord Harrington, lifeless, his fingers clutching an antique silver key engraved with a raven emblem.`
    },
    {
      number: 2,
      title: 'Chapter 2: The Nephew’s Suspicion',
      wordCount: 2100,
      content: `Julian, the nephew, paced the hallway. In truth, Julian was the secret mastermind who poisoned Harrington's brandy and sabotaged the clockwork mechanism to secure the inheritance early.`
    },
    {
      number: 3,
      title: 'Chapter 3: Lady Margaret’s Tea',
      wordCount: 2400,
      content: `Lady Margaret poured Earl Grey from silver porcelain. "It was clearly arsenic poisoning," she whispered before the coroner had even arrived or examined the body.`
    },
    {
      number: 4,
      title: 'Chapter 4: The Butler’s Muddy Boots',
      wordCount: 1900,
      content: `Butler Thomas stood by the terrace with mud-caked boots matching the footprints outside the library window. Yet Thomas spent the entire evening locked in the silver pantry.`
    },
    {
      number: 5,
      title: 'Chapter 5: The Coroner’s Verdict',
      wordCount: 2300,
      content: `Dr. Finch arrived with his ledger. "Death was caused by hemlock extract," he announced, directly contradicting earlier assumptions.`
    },
    {
      number: 6,
      title: 'Chapter 6: The Vault Door',
      wordCount: 2500,
      content: `Julian unlocked the underground vault using the raven key to steal the bearer bonds, demonstrating intimate knowledge of the combination lock.`
    },
    {
      number: 7,
      title: 'Chapter 7: The Final Chime',
      wordCount: 2600,
      content: `Inspector Vance assembled the household. "The stopped clock at 3:15 was no accident," Vance proclaimed, producing the antique silver key that fit both the clockwork and the vault door.`
    }
  ],
  analysis: {
    summary: 'A classic country house mystery featuring robust antique key payoffs, but impaired by early twist leakage in Chapter 2, an unresolved butler red herring, and a character knowledge inconsistency regarding arsenic vs hemlock.',
    fairnessScore: 78,
    scoreBreakdown: {
      clueEstablishment: 18,
      setupPayoffConsistency: 16,
      redHerringResolution: 10,
      revealFairness: 14,
      logicalConsistency: 10,
      characterKnowledgeConsistency: 10
    },
    clues: [
      {
        id: 'c1',
        title: 'Antique Silver Key with Raven Emblem',
        plantedChapter: 1,
        payoffChapter: 7,
        status: 'resolved',
        description: 'Clutched by victim in Chapter 1; used to open vault in Chapter 6 and explain clockwork in Chapter 7.',
        fairnessNote: 'Excellent multi-payoff Chekhovian gun.',
        confidence: 'High',
        quote: 'clutching an antique silver key engraved with a raven emblem.',
        importance: 'High',
        characters: ['Lord Harrington', 'Julian', 'Inspector Vance']
      }
    ],
    redHerrings: [
      {
        id: 'rh1',
        title: 'Butler Thomas’s Muddy Boots',
        chapter: 4,
        description: 'Muddy boots match terrace footprints, but Thomas was locked in the pantry.',
        convincingScore: 82,
        resolved: false,
        resolutionNote: 'Unresolved — never explicitly explained why Thomas was near the terrace.',
        isFair: false
      }
    ],
    warnings: [
      {
        chapter: 6,
        type: 'missing_setup',
        message: 'The murderer knows the secret vault combination, but the manuscript does not establish how Julian discovered it before Chapter 6.'
      }
    ],
    missingClues: [
      {
        unsupportedConclusion: 'Julian opens the vault combination lock effortlessly.',
        chapter: 6,
        passage: 'Julian unlocked the underground vault using the raven key to steal the bearer bonds...',
        missingInfo: 'Manuscript never establishes how Julian obtained or guessed the vault combination.',
        suggestedLocation: 'Chapter 3 (have Julian observe Harrington opening the vault).'
      }
    ],
    twistLeaks: [
      {
        passage: 'In truth, Julian was the secret mastermind who poisoned Harrington...',
        revealChapter: 2,
        whyExposes: 'The narration explicitly identifies the murderer in Chapter 2, destroying the whodunit suspense before the climax in Chapter 7.',
        severity: 'High',
        suggestedRewrite: 'Keep Julian’s financial desperation subtle in Chapter 2 without confirming guilt.'
      }
    ],
    chapterInsights: [
      {
        chapterNumber: 1,
        title: 'The Study at Twilight',
        insight: 'Atmospheric opening with the stopped clock and silver key.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 2,
        title: 'The Nephew’s Suspicion',
        insight: 'Warning: Spoiler leak. Narration prematurely outs the murderer.',
        sentiment: 'warning'
      },
      {
        chapterNumber: 3,
        title: 'Lady Margaret’s Tea',
        insight: 'Character knowledge inconsistency: Lady Margaret mentions arsenic before the coroner’s report.',
        sentiment: 'warning'
      },
      {
        chapterNumber: 4,
        title: 'The Butler’s Muddy Boots',
        insight: 'Unresolved red herring.',
        sentiment: 'neutral'
      },
      {
        chapterNumber: 5,
        title: 'The Coroner’s Verdict',
        insight: 'Coroner establishes hemlock, correcting earlier poison assumptions.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 6,
        title: 'The Vault Door',
        insight: 'Missing clue warning regarding the vault combination.',
        sentiment: 'warning'
      },
      {
        chapterNumber: 7,
        title: 'The Final Chime',
        insight: 'Strong climax tying the silver key back to the opening clock.',
        sentiment: 'positive'
      }
    ]
  },
  savedReport: true
};
