import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import mammoth from 'mammoth';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function safeParseJson(rawText: string): any {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function generateJsonWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  systemInstruction: string,
  retries = 1,
  timeoutMs = 55000
): Promise<any> {
  let lastError: any;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      const apiPromise = ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: attempt === 0 ? prompt : `${prompt}\n\nIMPORTANT: Your previous response was not valid JSON. Return ONLY raw valid JSON matching the schema.`,
        config: {
          responseMimeType: 'application/json',
          systemInstruction,
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        controller.signal.addEventListener('abort', () => {
          reject(new Error('AI analysis request timed out. You can resume from the last completed chapter.'));
        });
      });

      const response = await Promise.race([apiPromise, timeoutPromise]);
      clearTimeout(timer);

      const text = response.text || '';
      if (!text.trim()) {
        throw new Error('Model returned an empty response.');
      }
      return safeParseJson(text);
    } catch (err: any) {
      lastError = err;
      if (err?.status === 400 || err?.status === 403 || err?.status === 429) {
        throw err;
      }
    }
  }
  throw lastError || new Error('Failed to parse structured JSON from AI response.');
}

async function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  try {
    const pdfjsLib: any = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const uint8 = new Uint8Array(buffer);
    const loadingTask = pdfjsLib.getDocument({ data: uint8, useSystemFonts: true });
    const pdf = await loadingTask.promise;
    const pages: string[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const strings = (content.items || []).map((item: any) => item.str || '');
      pages.push(strings.join(' ').replace(/\s+/g, ' ').trim());
    }

    return pages.filter(Boolean).join('\n\n');
  } catch (err: any) {
    throw new Error(`Corrupted or unreadable PDF file: ${err?.message || 'Unknown PDF error'}`);
  }
}

async function extractTextFromDocxBuffer(buffer: Buffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return (result.value || '').trim();
  } catch (err: any) {
    throw new Error(`Invalid or corrupted DOCX file: ${err?.message || 'Unknown DOCX error'}`);
  }
}

function getGenreGuidance(genre: string): string {
  const g = (genre || 'Detective Mystery').toLowerCase();
  if (g.includes('psychological')) {
    return 'Focus on unreliable narration, perspective shifts, psychological manipulation, and subtle behavioral clues.';
  }
  if (g.includes('cozy')) {
    return 'Focus on fair-play puzzle clues, tight small-town suspect circles, gossip dialogue clues, and clean red herring resolution.';
  }
  if (g.includes('gothic')) {
    return 'Focus on architectural/environmental clues, family secrets, hidden passages, and atmospheric foreshadowing.';
  }
  if (g.includes('science fiction') || g.includes('fantasy')) {
    return 'Ensure speculative world rules, technology, or magic systems used in the solution are strictly established before the reveal.';
  }
  if (g.includes('suspense') || g.includes('thriller')) {
    return 'Focus on ticking-clock causality, information leakage/spoilers, escalating stakes, and logical alibis.';
  }
  return 'Focus on strict fair-play clue establishment, Chekhovian setups and payoffs, convincing red herrings, and airtight alibi logic.';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // File parsing endpoint for TXT, MD, PDF, DOCX
  app.post('/api/parse-file', async (req, res) => {
    try {
      const { filename, dataBase64 } = req.body || {};
      if (!filename || !dataBase64) {
        return res.status(400).json({ error: 'Missing file name or file payload.' });
      }

      const ext = path.extname(String(filename)).toLowerCase();
      const buffer = Buffer.from(dataBase64, 'base64');

      if (buffer.length === 0) {
        return res.status(400).json({ error: 'Uploaded file is empty.' });
      }
      if (buffer.length > 15 * 1024 * 1024) {
        return res.status(400).json({ error: 'File exceeds maximum allowed size of 15 MB.' });
      }

      let extractedText = '';
      if (ext === '.txt' || ext === '.md' || ext === '.text') {
        extractedText = buffer.toString('utf8').trim();
      } else if (ext === '.pdf') {
        extractedText = await extractTextFromPdfBuffer(buffer);
      } else if (ext === '.docx') {
        extractedText = await extractTextFromDocxBuffer(buffer);
      } else {
        return res.status(400).json({ error: `Unsupported file format "${ext}". Please upload TXT, MD, PDF, or DOCX.` });
      }

      if (!extractedText) {
        return res.status(400).json({ error: 'No readable text could be extracted from the uploaded file.' });
      }

      const wordCount = extractedText.split(/\s+/).filter(Boolean).length;
      res.json({ text: extractedText, wordCount, fileType: ext.replace('.', '').toUpperCase() });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Failed to parse uploaded file.' });
    }
  });

  // Chapter-level progressive analysis endpoint (for multi-stage & large manuscripts)
  app.post('/api/analyze-chapter', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in Settings > Secrets.' });
      }

      const { title, genre, chapter, sharedEvidenceIndex } = req.body || {};
      if (!chapter || typeof chapter.content !== 'string' || !chapter.content.trim()) {
        return res.status(400).json({ error: 'Chapter content cannot be empty.' });
      }

      const prompt = `You are Chekhov's Gunners, an elite forensic mystery editor.
Genre Lens: ${genre || 'Detective Mystery'} — ${getGenreGuidance(genre)}
Manuscript: "${title || 'Untitled Mystery'}"

Existing Cross-Chapter Evidence Index from earlier chapters:
${JSON.stringify(sharedEvidenceIndex || { clues: [], characters: [], setups: [] })}

Analyze ONLY Chapter ${chapter.number} ("${chapter.title}") below.
Never invent quotes or chapter numbers. Use exact short quotes from the text. If unsure whether an item is a clue or red herring, mark uncertain: true.

Chapter ${chapter.number} Text:
${chapter.content}

Return ONLY valid JSON:
{
  "chapterSummary": "Concise 1-2 sentence summary of events",
  "insight": "Editorial detective note for this chapter",
  "sentiment": "positive" | "warning" | "neutral",
  "newClues": [
    {
      "id": "ch${chapter.number}_c1",
      "title": "Short clue name",
      "category": "physical" | "dialogue" | "behavioural" | "environmental" | "hidden" | "foreshadowing" | "object" | "event",
      "plantedChapter": ${chapter.number},
      "payoffChapter": null,
      "status": "unresolved",
      "description": "What was introduced",
      "fairnessNote": "Why this matters",
      "confidence": "High" | "Medium" | "Low",
      "quote": "Exact short supporting quote from this chapter",
      "importance": "High" | "Medium" | "Low",
      "characters": ["Character names"],
      "uncertain": false
    }
  ],
  "paidOffClueIds": ["IDs from Existing Cross-Chapter Evidence Index that are paid off or referenced here"],
  "redHerrings": [
    {
      "id": "ch${chapter.number}_rh1",
      "title": "Suspicious detail",
      "chapter": ${chapter.number},
      "description": "Details",
      "whySuspicious": "Why readers suspect this",
      "relatedCharacters": ["Name"],
      "convincingScore": 75,
      "resolved": false,
      "uncertain": true
    }
  ],
  "characterKnowledge": [
    {
      "character": "Name",
      "role": "Investigator" | "Suspect" | "Witness",
      "fact": "Fact learned or used in this chapter",
      "isPremature": false
    }
  ],
  "warnings": [
    {
      "chapter": ${chapter.number},
      "type": "missing_setup" | "unearned_reveal" | "logic_gap" | "continuity",
      "message": "Specific warning backed by text"
    }
  ]
}`;

      const parsed = await generateJsonWithRetry(
        ai,
        prompt,
        'You are a meticulous mystery manuscript analyst. Return strictly valid JSON with verified quotes only.'
      );
      res.json(parsed);
    } catch (err: any) {
      console.error('Chapter analysis error:', err);
      res.status(err?.status || 500).json({ error: err?.message || 'Failed to analyze chapter.' });
    }
  });

  // Full / cross-chapter synthesis manuscript analysis
  app.post('/api/analyze', async (req, res) => {
    try {
      const { manuscriptText, title, chapters, genre, accumulatedFindings } = req.body || {};
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in Settings > Secrets.' });
      }

      const hasChapters = Array.isArray(chapters) && chapters.length > 0;
      if (!hasChapters && (!manuscriptText || !String(manuscriptText).trim())) {
        return res.status(400).json({ error: 'Manuscript text is empty.' });
      }

      const chapterPayload = hasChapters
        ? chapters.map((c: any) => ({
            number: c.number,
            title: c.title,
            wordCount: c.wordCount,
            content: String(c.content || '').slice(0, 12000),
          }))
        : [{ number: 1, title: 'Chapter 1', content: String(manuscriptText).slice(0, 30000) }];

      const prompt = `You are Chekhov's Gunners, an elite AI mystery detective and forensic literary editor.
Genre Lens: ${genre || 'Detective Mystery'} — ${getGenreGuidance(genre)}
Manuscript Title: "${title || 'Untitled Mystery'}"

${accumulatedFindings ? `Preliminary chapter-by-chapter findings:\n${JSON.stringify(accumulatedFindings)}\n` : ''}

Perform a full cross-chapter mystery fairness audit on these chapters:
${JSON.stringify(chapterPayload)}

CRITICAL RULES:
- Never invent chapter numbers, quotes, or facts not present in the manuscript.
- If the manuscript is not a mystery or contains few clues, report that honestly rather than fabricating clues.
- Distinguish intentional ambiguity from true logic contradictions.
- Preserve authorial prerogative: frame findings as editorial assessments.
- Provide a transparent editorial estimate out of 100 summed across 6 categories:
  clueEstablishment (0-25), setupPayoffConsistency (0-20), redHerringResolution (0-15), revealFairness (0-20), logicalConsistency (0-10), characterKnowledgeConsistency (0-10).

Return ONLY valid JSON matching this schema:
{
  "summary": "Overall detective assessment",
  "detectedGenre": "Detected mystery sub-genre",
  "fairnessScore": 85,
  "scoreBreakdown": {
    "clueEstablishment": 21,
    "setupPayoffConsistency": 17,
    "redHerringResolution": 12,
    "revealFairness": 17,
    "logicalConsistency": 9,
    "characterKnowledgeConsistency": 9
  },
  "deductionReasons": ["Specific point deductions"],
  "strongestParts": ["Strongest mystery craft elements"],
  "weakestParts": ["Weakest mystery craft elements"],
  "clues": [
    {
      "id": "c1",
      "title": "Short title",
      "category": "physical" | "dialogue" | "behavioural" | "environmental" | "hidden" | "foreshadowing" | "object" | "event",
      "plantedChapter": 1,
      "payoffChapter": 7,
      "status": "resolved" | "unresolved" | "red_herring",
      "description": "Details",
      "fairnessNote": "Fairness evaluation",
      "confidence": "High" | "Medium" | "Low",
      "quote": "Exact quote from manuscript",
      "importance": "High" | "Medium" | "Low",
      "characters": ["Character names"],
      "contributesToSolution": true,
      "sufficientlyEstablished": true
    }
  ],
  "redHerrings": [
    {
      "id": "rh1",
      "title": "Short title",
      "chapter": 3,
      "description": "Details",
      "whySuspicious": "Why it misleads",
      "relatedCharacters": ["Name"],
      "convincingScore": 80,
      "resolved": true,
      "resolutionNote": "How resolved or why unresolved",
      "isFair": true,
      "uncertain": false
    }
  ],
  "setups": [
    {
      "id": "sp1",
      "title": "Setup item",
      "setupType": "object" | "promise" | "secret" | "skill" | "weakness" | "statement" | "detail",
      "setupChapter": 1,
      "payoffChapters": [7],
      "status": "resolved" | "no_payoff" | "no_setup" | "weak" | "early" | "multiple",
      "description": "Details"
    }
  ],
  "reveals": [
    {
      "id": "rev1",
      "title": "Major reveal",
      "chapter": 7,
      "type": "culprit" | "relationship" | "motive" | "identity" | "evidence" | "reversal",
      "description": "Details",
      "supportingClueIds": ["c1"],
      "sufficientPriorClues": true,
      "confidence": "High" | "Medium" | "Low"
    }
  ],
  "warnings": [
    {
      "chapter": 4,
      "type": "missing_setup" | "unearned_reveal" | "logic_gap" | "unresolved_gun" | "continuity",
      "message": "Specific warning"
    }
  ],
  "missingClues": [
    {
      "id": "mc1",
      "unsupportedConclusion": "What the reveal/character knows without setup",
      "chapter": 6,
      "passage": "Relevant passage",
      "missingInfo": "What is missing",
      "suggestedLocation": "Suggested chapter to plant clue",
      "confidence": "High" | "Medium" | "Low"
    }
  ],
  "twistLeaks": [
    {
      "id": "tl1",
      "passage": "Spoiler passage",
      "revealChapter": 7,
      "leakChapter": 2,
      "whyExposes": "Why it gives away the twist",
      "severity": "High" | "Medium" | "Low",
      "suggestedRewrite": "How to conceal spoiler"
    }
  ],
  "contradictions": [
    {
      "id": "con1",
      "chapters": [2, 5],
      "description": "Contradiction description",
      "passage": "Quote",
      "isIntentionalAmbiguity": false,
      "severity": "Medium"
    }
  ],
  "characterKnowledge": [
    {
      "character": "Name",
      "role": "Role",
      "milestones": [
        { "chapter": 1, "fact": "Fact learned", "usedInChapter": 4, "isPremature": false }
      ]
    }
  ],
  "suspects": [
    {
      "id": "sus1",
      "name": "Suspect Name",
      "motive": "Motive from text",
      "opportunity": "Opportunity from text",
      "alibi": "Stated alibi",
      "evidenceAgainst": ["Evidence items"],
      "evidenceSupporting": ["Exonerating items"],
      "contradictions": ["Contradictions"]
    }
  ],
  "timelineConnections": [
    {
      "id": "tc1",
      "fromId": "c1",
      "toId": "rh1",
      "type": "Supports" | "Contradicts" | "Leads to" | "Misleads" | "Resolves" | "Depends on",
      "note": "Why connected"
    }
  ],
  "chapterInsights": [
    {
      "chapterNumber": 1,
      "title": "Chapter title",
      "summary": "1-sentence summary",
      "insight": "Detective insight",
      "sentiment": "positive" | "warning" | "neutral"
    }
  ],
  "recommendations": [
    {
      "id": "rec1",
      "priority": "High" | "Medium" | "Low",
      "title": "Actionable title",
      "detail": "Specific advice",
      "chapter": 2
    }
  ]
}`;

      const parsed = await generateJsonWithRetry(
        ai,
        prompt,
        'You are an elite detective novelist and forensic manuscript editor. Return strictly valid JSON matching the requested schema.'
      );
      res.json(parsed);
    } catch (err: any) {
      console.error('Gemini analysis error:', err);
      res.status(err?.status || 500).json({ error: err?.message || 'Failed to analyze manuscript' });
    }
  });

  // Conversational AI Detective Copilot
  app.post('/api/copilot', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in Settings > Secrets.' });
      }
      const { query, title, genre, chapters, analysis, history } = req.body || {};
      if (!query || !String(query).trim()) {
        return res.status(400).json({ error: 'Please enter a question for the Detective Copilot.' });
      }

      const compactChapters = (chapters || []).map((c: any) => ({
        number: c.number,
        title: c.title,
        excerpt: String(c.content || '').slice(0, 3500),
      }));

      const prompt = `You are the AI Detective Copilot inside Chekhov's Gunners.
Manuscript: "${title || 'Untitled'}" (Genre Lens: ${genre || 'Detective Mystery'})
Chapters: ${JSON.stringify(compactChapters)}
Current Analysis State: ${JSON.stringify({
        fairnessScore: analysis?.fairnessScore,
        clues: analysis?.clues,
        redHerrings: analysis?.redHerrings,
        missingClues: analysis?.missingClues,
        twistLeaks: analysis?.twistLeaks,
        warnings: analysis?.warnings,
        suspects: analysis?.suspects,
      })}
Recent Conversation: ${JSON.stringify((history || []).slice(-6))}

Writer's Question: "${query}"

Answer concisely and specifically using ONLY evidence from the manuscript chapters and analysis above. Cite exact chapter numbers and short quotes where relevant. Never automatically overwrite the manuscript; phrase changes as editorial suggestions the writer decides on.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'You are an insightful, fair-play mystery editor. Always ground answers in the provided manuscript text and chapter numbers.',
        },
      });

      const answer = response.text?.trim();
      if (!answer) {
        return res.status(502).json({ error: 'Copilot returned an empty response.' });
      }
      res.json({ answer });
    } catch (err: any) {
      console.error('Copilot error:', err);
      res.status(err?.status || 500).json({ error: err?.message || 'Copilot failed to respond.' });
    }
  });

  // What-If Mystery Simulator endpoint
  app.post('/api/what-if', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in Settings > Secrets.' });
      }
      const { scenario, title, chapters, analysis } = req.body || {};
      if (!scenario) {
        return res.status(400).json({ error: 'Please provide a hypothetical scenario.' });
      }

      const prompt = `You are the What-If Mystery Simulator for "${title}".
Hypothetical Change to Simulate (on a temporary sandbox copy): "${scenario}"

Current Clues: ${JSON.stringify(analysis?.clues || [])}
Current Red Herrings: ${JSON.stringify(analysis?.redHerrings || [])}
Current Fairness Score: ${analysis?.fairnessScore ?? 80}
Chapter Summaries: ${JSON.stringify((chapters || []).map((c: any) => ({ number: c.number, title: c.title, summary: c.summary || c.content.slice(0, 400) })))}

Evaluate how this hypothetical change impacts existing clues, evidence connections, red herrings, reveal logic, character knowledge, and the projected fairness score.

Return ONLY valid JSON:
{
  "projectedFairnessScore": number (0-100),
  "fairnessDelta": number,
  "impactSummary": "Clear explanation of how the mystery structure changes",
  "affectedClues": ["Clue impact items"],
  "affectedConnections": ["Evidence connection impact items"],
  "revealImpact": "Impact on the final reveal logic",
  "characterKnowledgeImpact": "Impact on what characters know",
  "recommendedAdjustments": ["What the writer would need to rewrite if adopting this change"]
}`;

      const parsed = await generateJsonWithRetry(
        ai,
        prompt,
        'You are a forensic story-structure simulator. Return strictly valid JSON.'
      );
      res.json(parsed);
    } catch (err: any) {
      console.error('What-if error:', err);
      res.status(err?.status || 500).json({ error: err?.message || 'Failed to run simulation.' });
    }
  });

  // AI Mystery Editor before-and-after suggestion endpoint
  app.post('/api/editor-suggest', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in Settings > Secrets.' });
      }
      const { chapter, issueDescription, genre, focusArea } = req.body || {};
      if (!chapter || !chapter.content) {
        return res.status(400).json({ error: 'Chapter content is required for editing suggestions.' });
      }

      const prompt = `You are the AI Mystery Editor for Chekhov's Gunners (${genre || 'Detective Mystery'}).
Target Chapter ${chapter.number}: "${chapter.title}"
Focus Area: ${focusArea || 'Strengthen clue setup / conceal spoiler'}
Issue to Address: ${issueDescription || 'Improve foreshadowing and fair-play clue planting'}

Original Chapter Text:
${chapter.content}

Suggest a targeted before-and-after revision of the relevant paragraph(s) without altering the author's voice or rewriting unrelated scenes. The writer must approve before applying.

Return ONLY valid JSON:
{
  "title": "Short editorial fix title",
  "rationale": "Why this change improves mystery fairness or pacing",
  "beforeExcerpt": "Exact verbatim excerpt from the original chapter text to replace",
  "afterExcerpt": "Proposed revised excerpt with the improvement woven in naturally"
}`;

      const parsed = await generateJsonWithRetry(
        ai,
        prompt,
        'You are a master fiction editor. Return strictly valid JSON with exact verbatim beforeExcerpt from the provided text.'
      );
      res.json(parsed);
    } catch (err: any) {
      console.error('Editor suggestion error:', err);
      res.status(err?.status || 500).json({ error: err?.message || 'Failed to generate editorial suggestion.' });
    }
  });

  // Vite middleware for development or static serving in production
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
