import { Investigation, Achievement } from '../types';

export const SAMPLE_INVESTIGATION: Investigation = {
  id: 'sample-blackwood',
  title: 'Murder at Blackwood Manor',
  author: 'Arthur Pendelton',
  dateCreated: '2026-12-14',
  chapters: [
    {
      number: 1,
      title: 'Chapter 1: The Midnight Chime',
      wordCount: 2450,
      content: `The grandfather clock in the study chimed twelve heavy strokes as Inspector Vance adjusted his spectacles. On the mahogany desk sat Lord Blackwood’s cold tea and a cracked silver pocket watch, stopped permanently at 11:42. 
      
"He never went anywhere without that watch," muttered Lady Eleanor, wringing her silk handkerchief. "And yet, the safe is wide open, untouched by forced entry."

Vance examined the latch. No scratches. Whoever opened it knew the exact combination. He pocketed a stray copper button found near the hearth rug.`
    },
    {
      number: 2,
      title: 'Chapter 2: Footprints in the Library',
      wordCount: 2180,
      content: `Morning light revealed frost on the library windows. Footprints led from the French doors toward the conservatory, but stopped abruptly at the stone paving. 
      
Dr. Sterling sipped his coffee, observing Vance from the wingback chair. "A phantom in the frost, Inspector? Or perhaps someone with keys to the terrace."
      
Vance noticed the muddy hem of Dr. Sterling’s trousers, though the doctor claimed he had not stepped outside since dusk.`
    },
    {
      number: 3,
      title: 'Chapter 3: The Broken Seal',
      wordCount: 2600,
      content: `In the cellar, amongst dusty crates of vintage port, Vance discovered a discarded brass key bearing the crest of the Blackwood estate. Next to it lay the twin to the copper button found in the study. 
      
Mrs. Higgins, the housekeeper, claimed the cellar had been locked since Tuesday, yet the key turned effortlessly in the iron padlock.`
    },
    {
      number: 4,
      title: 'Chapter 4: Whispers in the Gallery',
      wordCount: 1950,
      content: `The family portrait gallery echoed with accusations. Lord Blackwood’s estranged nephew, Julian, arrived breathless from town, claiming he had spent the night at the Black Boar Inn. 
      
Yet the innkeeper’s ledger showed no record of Julian’s arrival until 3:00 AM. Vance weighed the broken pocket watch in his palm, wondering why the hands had been manually forced backward.`
    },
    {
      number: 5,
      title: 'Chapter 5: The Alchemist’s Formula',
      wordCount: 2310,
      content: `Hidden behind a sliding bookcase in the study, Vance uncovered Lord Blackwood’s private journal. The pages detailed a secret partnership with Dr. Sterling involving forged land deeds. 
      
However, an entry dated three days prior noted that Blackwood had changed the safe combination to his late mother's birthday—a date known only to Sterling and Eleanor.`
    },
    {
      number: 6,
      title: 'Chapter 6: The Confession in the Conservatory',
      wordCount: 2890,
      content: `As tension reached its boiling point, Lady Eleanor confessed to entering the study at midnight to confront her husband about the debts, but claimed he was already slumped over the desk, lifeless. 
      
"I took my jewelry from the desk drawer," she wept, "and dropped my copper-buttoned jacket in the panic."`
    },
    {
      number: 7,
      title: 'Chapter 7: The Final Verdict',
      wordCount: 3100,
      content: `Inspector Vance gathered the suspects around the mahogany desk. He pointed at the cracked silver pocket watch. 
      
"The watch was not stopped by the fall," Vance declared. "Lord Blackwood was murdered at 11:15, before the chimes. The killer wound the watch backward to 11:42 to fake an alibi, forgetting that the watch's internal escapement wheel leaves a unique scratch only when wound counter-clockwise—a habit unique to Dr. Sterling, who repaired watches as a hobby."
      
Dr. Sterling’s hand trembled toward his lapel, where the matching brass key glinted in the candlelight.`
    }
  ],
  analysis: {
    summary: 'A tightly wound classic detective puzzle with exemplary clue planting and payoff execution. The cracked pocket watch serves as the master Chekhovian gun, introduced early and resolved brilliantly in Chapter 7.',
    fairnessScore: 94,
    clues: [
      {
        id: 'c1',
        title: 'Cracked Silver Pocket Watch',
        plantedChapter: 1,
        payoffChapter: 7,
        status: 'resolved',
        description: 'Stopped at 11:42 with a counter-clockwise scratch indicative of watch repair habits.',
        fairnessNote: 'Flawlessly planted in Chapter 1 and paid off with absolute logical necessity in Chapter 7.',
        confidence: 'High',
        quote: 'a cracked silver pocket watch, stopped permanently at 11:42.'
      },
      {
        id: 'c2',
        title: 'Copper Button by the Hearth',
        plantedChapter: 1,
        payoffChapter: 6,
        status: 'resolved',
        description: 'Found near the hearth rug; later linked to Lady Eleanor’s panic.',
        fairnessNote: 'Fairly integrated; gives a strong alternative trail without breaking logic.',
        confidence: 'High',
        quote: 'A stray copper button found near the hearth rug.'
      },
      {
        id: 'c3',
        title: 'Dr. Sterling’s Muddy Hem',
        plantedChapter: 2,
        payoffChapter: 7,
        status: 'resolved',
        description: 'Contradicts Sterling’s alibi of staying indoors.',
        fairnessNote: 'Subtle atmospheric clue that rewards attentive readers.',
        confidence: 'High',
        quote: 'the muddy hem of Dr. Sterling’s trousers'
      },
      {
        id: 'c4',
        title: 'Safe Combination Knowledge',
        plantedChapter: 5,
        payoffChapter: 7,
        status: 'resolved',
        description: 'Safe combination known only to Sterling and Eleanor.',
        fairnessNote: 'Established prior to the reveal in Chapter 7.',
        confidence: 'High',
        quote: 'a date known only to Sterling and Eleanor.'
      }
    ],
    redHerrings: [
      {
        id: 'rh1',
        title: 'Julian’s Missing Inn Ledger Alibi',
        chapter: 4,
        description: 'Nephew Julian claims to have stayed at the Black Boar Inn, but ledger has no record until 3:00 AM.',
        convincingScore: 85,
        resolved: true
      },
      {
        id: 'rh2',
        title: 'Mrs. Higgins’ Unlocked Cellar Key',
        chapter: 3,
        description: 'Cellar padlock turned effortlessly despite claims it was locked.',
        convincingScore: 78,
        resolved: true
      }
    ],
    warnings: [
      {
        chapter: 5,
        type: 'logic_gap',
        message: 'Ensure the reader understands how Sterling acquired the journal key before Chapter 5.'
      }
    ],
    chapterInsights: [
      {
        chapterNumber: 1,
        title: 'The Midnight Chime',
        insight: 'Excellent atmospheric opening. The pocket watch plant is textbook Chekhovian craftsmanship.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 2,
        title: 'Footprints in the Library',
        insight: 'Dr. Sterling’s introduction creates strong immediate suspicion without feeling forced.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 3,
        title: 'The Broken Seal',
        insight: 'Cellar discovery adds wonderful tactile texture to the investigation.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 4,
        title: 'Whispers in the Gallery',
        insight: 'Julian acts as a convincing red herring. Watch out for pacing dip.',
        sentiment: 'neutral'
      },
      {
        chapterNumber: 5,
        title: 'The Alchemist’s Formula',
        insight: 'Journal revelation connects financial motives clearly.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 6,
        title: 'The Confession',
        insight: 'Eleanor’s confession raises emotional stakes before the ultimate deduction.',
        sentiment: 'positive'
      },
      {
        chapterNumber: 7,
        title: 'The Final Verdict',
        insight: 'Masterclass payoff. The counter-clockwise escapement explanation satisfies all logical constraints.',
        sentiment: 'positive'
      }
    ]
  },
  savedReport: true
};

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'ach-1', title: 'Novice Sleuth', description: 'Complete your first manuscript investigation.', icon: '🔍', unlocked: true },
  { id: 'ach-2', title: 'Master Marksman', description: 'Successfully pay off 10 Chekhovian guns.', icon: '🎯', unlocked: true, progress: '10/10' },
  { id: 'ach-3', title: 'Red Herring Tamer', description: 'Identify and resolve 5 misleading subplots.', icon: '🐟', unlocked: false, progress: '3/5' },
  { id: 'ach-4', title: 'Logic Guardian', description: 'Achieve a fairness score above 90% on a full mystery.', icon: '⚖️', unlocked: true },
  { id: 'ach-5', title: 'Clockwork Deduction', description: 'Trace a clue across 5 or more chapters.', icon: '⏱️', unlocked: true },
  { id: 'ach-6', title: 'The Architect', description: 'Analyze 5 distinct manuscripts in your workspace.', icon: '📚', unlocked: false, progress: '2/5' },
  { id: 'ach-7', title: 'Unforgiving Eye', description: 'Catch an unearned reveal before publication.', icon: '👁️', unlocked: true },
  { id: 'ach-8', title: 'Writer’s Prerogative', description: 'Override 3 AI detective suggestions with authorial intent.', icon: '✍️', unlocked: false, progress: '1/3' },
  { id: 'ach-9', title: 'Midnight Oil', description: 'Conduct an investigation past midnight.', icon: '🌙', unlocked: true },
  { id: 'ach-10', title: 'Golden Bullet', description: 'Uncover a flawless 100% fairness manuscript.', icon: '✨', unlocked: false },
  { id: 'ach-11', title: 'Sherlock’s Apprentice', description: 'Inspect every chapter insight in a single session.', icon: '🔎', unlocked: true },
  { id: 'ach-12', title: 'Cipher Breaker', description: 'Decode 3 secret journals or hidden documents.', icon: '📜', unlocked: false, progress: '2/3' },
  { id: 'ach-13', title: 'Alibi Inspector', description: 'Cross-reference 10 witness statements.', icon: '🗣️', unlocked: true, progress: '10/10' },
  { id: 'ach-14', title: 'The Final Curtain', description: 'Reach the climax of 3 mystery novels.', icon: '🎭', unlocked: true, progress: '3/3' },
  { id: 'ach-15', title: 'Inquest Maestro', description: 'Export 5 professional detective reports.', icon: '📋', unlocked: false, progress: '1/5' },
  { id: 'ach-16', title: 'Bulletproof Plot', description: 'Resolve all warnings in a manuscript.', icon: '🛡️', unlocked: true },
  { id: 'ach-17', title: 'Shadow Tracker', description: 'Uncover 5 hidden clues in dark settings.', icon: '🕯️', unlocked: true, progress: '5/5' },
  { id: 'ach-18', title: 'Grand Detective', description: 'Unlock all 19 detective badges and tickets.', icon: '👑', unlocked: false, progress: '12/19' },
  { id: 'ach-19', title: 'Chekhov’s Heir', description: 'Honor the iron law: every gun fired must have been planted.', icon: '🎖️', unlocked: true }
];
