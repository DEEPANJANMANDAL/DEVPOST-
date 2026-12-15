import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // API endpoint for manuscript analysis
  app.post('/api/analyze', async (req, res) => {
    try {
      const { manuscriptText, title, chapters } = req.body;
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in Settings > Secrets.' });
      }

      const prompt = `You are Chekhov's Gunners, an elite AI mystery detective and manuscript editor.
Perform a rigorous, multi-stage analysis on the following manuscript chapters for:
1. CLUES: Physical, dialogue, behavioral, and environmental evidence with exact planted & payoff chapters, quotes, and importance.
2. RED HERRINGS: Misleading subplots, resolution status, convincing score, and fairness assessment.
3. REVEALS & TWISTS: Check whether sufficient clues existed before reveals and whether any info was unestablished.
4. MISSING CLUES: Detect unsupported conclusions where the reader/murderer knows a fact not established early enough.
5. TWIST LEAKAGE: Detect premature spoiler passages where narration accidentally exposes the twist too early.
6. FAIRNESS SCORE BREAKDOWN: Transparent scoring out of 100 across 6 categories:
   - clueEstablishment (max 25)
   - setupPayoffConsistency (max 20)
   - redHerringResolution (max 15)
   - revealFairness (max 20)
   - logicalConsistency (max 10)
   - characterKnowledgeConsistency (max 10)

Manuscript Title: "${title || 'Untitled Mystery'}"
Content:
${chapters ? JSON.stringify(chapters) : manuscriptText}

Return a strict JSON object with the following structure:
{
  "summary": "Overall expert detective summary string",
  "fairnessScore": number (0-100),
  "scoreBreakdown": {
    "clueEstablishment": number,
    "setupPayoffConsistency": number,
    "redHerringResolution": number,
    "revealFairness": number,
    "logicalConsistency": number,
    "characterKnowledgeConsistency": number
  },
  "clues": [
    {
      "id": "c1",
      "title": "Clue title",
      "plantedChapter": 1,
      "payoffChapter": 7,
      "status": "resolved" | "unresolved" | "red_herring" | "overridden",
      "description": "Details...",
      "fairnessNote": "Assessment...",
      "confidence": "High" | "Medium" | "Low",
      "quote": "supporting text quote",
      "importance": "High" | "Medium" | "Low",
      "characters": ["Char 1", "Char 2"]
    }
  ],
  "redHerrings": [
    {
      "id": "rh1",
      "title": "Red herring title",
      "chapter": 3,
      "description": "Details...",
      "convincingScore": 85,
      "resolved": true,
      "resolutionNote": "How resolved",
      "isFair": true
    }
  ],
  "warnings": [
    {
      "chapter": 4,
      "type": "missing_setup" | "unearned_reveal" | "logic_gap" | "unresolved_gun",
      "message": "Warning description..."
    }
  ],
  "missingClues": [
    {
      "unsupportedConclusion": "Conclusion statement",
      "chapter": 5,
      "passage": "Supporting excerpt",
      "missingInfo": "What was never established",
      "suggestedLocation": "Suggested chapter to plant clue"
    }
  ],
  "twistLeaks": [
    {
      "passage": "Revealing excerpt",
      "revealChapter": 3,
      "whyExposes": "Why it leaks the twist",
      "severity": "High" | "Medium" | "Low",
      "suggestedRewrite": "How to fix"
    }
  ],
  "chapterInsights": [
    {
      "chapterNumber": 1,
      "title": "Chapter title",
      "insight": "Detective analysis...",
      "sentiment": "positive" | "warning" | "neutral"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          systemInstruction: 'You are an elite detective novelist and forensic manuscript editor. Always return valid JSON matching the requested structure.',
        },
      });

      const text = response.text || '{}';
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (e) {
        parsed = { rawText: text, error: 'Failed to parse JSON' };
      }

      res.json(parsed);
    } catch (err: any) {
      console.error('Gemini analysis error:', err);
      res.status(500).json({ error: err.message || 'Failed to analyze manuscript' });
    }
  });

  // Vite middleware for development
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
