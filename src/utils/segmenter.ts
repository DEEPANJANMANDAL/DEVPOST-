import { Chapter } from '../types';

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

const CHAPTER_HEADING_REGEX = /(?:^|\n)\s*(?:chapter|ch\.?|part|act)\s+(\d+|[ivxlcdm]+)\b(?:[:.\-\s]+([^\n]*))?/gi;

export function hasExplicitChapterHeadings(rawText: string): boolean {
  if (!rawText || !rawText.trim()) return false;
  const matches = [...rawText.matchAll(CHAPTER_HEADING_REGEX)];
  return matches.length > 0;
}

export function validateManuscriptInput(rawText: string, maxChars = 2_000_000): { valid: boolean; error?: string } {
  if (!rawText || !rawText.trim()) {
    return { valid: false, error: 'Manuscript text is empty. Please paste a story or upload a valid file.' };
  }
  if (rawText.length > maxChars) {
    return { valid: false, error: `Manuscript exceeds the maximum supported length of ${(maxChars / 1000).toLocaleString()}k characters.` };
  }
  return { valid: true };
}

export function segmentManuscriptIntoChapters(rawText: string, defaultTitle = 'Opening'): Chapter[] {
  if (!rawText || !rawText.trim()) {
    return [
      {
        number: 1,
        title: `Chapter 1: ${defaultTitle}`,
        wordCount: 0,
        content: '',
      },
    ];
  }

  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  const matches = [...normalized.matchAll(CHAPTER_HEADING_REGEX)];

  if (matches.length === 0) {
    const paragraphs = normalized.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
    // If very short story (<= 6 paragraphs and < 1200 words), keep as 1 chapter
    if (paragraphs.length <= 6 && countWords(normalized) < 1200) {
      return [
        {
          number: 1,
          title: `Chapter 1: ${defaultTitle}`,
          wordCount: countWords(normalized),
          content: normalized,
        },
      ];
    }

    // Group longer unheaded manuscripts into balanced segments (~5 paragraphs or ~800 words each)
    const chapters: Chapter[] = [];
    let buffer: string[] = [];
    let bufferWords = 0;
    let chNum = 1;

    for (let i = 0; i < paragraphs.length; i++) {
      const p = paragraphs[i];
      buffer.push(p);
      bufferWords += countWords(p);

      const isLast = i === paragraphs.length - 1;
      if (isLast || buffer.length >= 6 || bufferWords >= 900) {
        const content = buffer.join('\n\n');
        chapters.push({
          number: chNum,
          title: `Chapter ${chNum}: Segment ${chNum}`,
          wordCount: countWords(content),
          content,
        });
        chNum++;
        buffer = [];
        bufferWords = 0;
      }
    }

    return chapters;
  }

  const chapters: Chapter[] = [];

  // Preserve any prologue/preamble before the first chapter heading so content is never silently discarded
  const firstIndex = matches[0].index ?? 0;
  if (firstIndex > 0) {
    const prologueText = normalized.slice(0, firstIndex).trim();
    if (prologueText.length > 0) {
      chapters.push({
        number: 1,
        title: 'Chapter 1: Prologue',
        wordCount: countWords(prologueText),
        content: prologueText,
      });
    }
  }

  for (let i = 0; i < matches.length; i++) {
    const currentMatch = matches[i];
    const startIndex = currentMatch.index ?? 0;
    const endIndex = i < matches.length - 1 ? (matches[i + 1].index ?? normalized.length) : normalized.length;

    const fullSlice = normalized.slice(startIndex, endIndex).trim();
    const firstNewline = fullSlice.indexOf('\n');
    const body = firstNewline !== -1 ? fullSlice.slice(firstNewline + 1).trim() : fullSlice;
    const rawSub = currentMatch[2]?.trim();
    const num = chapters.length + 1;
    const title = rawSub ? `Chapter ${num}: ${rawSub}` : `Chapter ${num}`;

    chapters.push({
      number: num,
      title,
      wordCount: countWords(body || fullSlice),
      content: body || fullSlice,
    });
  }

  return chapters;
}

export function renumberChapters(chapters: Chapter[]): Chapter[] {
  return chapters.map((ch, idx) => ({
    ...ch,
    number: idx + 1,
    wordCount: countWords(ch.content),
  }));
}

export function mergeChapterWithNext(chapters: Chapter[], index: number): Chapter[] {
  if (index < 0 || index >= chapters.length - 1) return chapters;
  const current = chapters[index];
  const next = chapters[index + 1];
  const mergedContent = [current.content, next.content].filter(Boolean).join('\n\n');
  const merged: Chapter = {
    number: current.number,
    title: current.title,
    wordCount: countWords(mergedContent),
    content: mergedContent,
  };
  const updated = [...chapters.slice(0, index), merged, ...chapters.slice(index + 2)];
  return renumberChapters(updated);
}

export function splitChapterInHalf(chapters: Chapter[], index: number): Chapter[] {
  if (index < 0 || index >= chapters.length) return chapters;
  const target = chapters[index];
  const paragraphs = target.content.split(/\n{2,}/).filter(Boolean);
  if (paragraphs.length < 2) return chapters;

  const mid = Math.ceil(paragraphs.length / 2);
  const firstHalf = paragraphs.slice(0, mid).join('\n\n');
  const secondHalf = paragraphs.slice(mid).join('\n\n');

  const chA: Chapter = {
    number: target.number,
    title: target.title,
    wordCount: countWords(firstHalf),
    content: firstHalf,
  };
  const chB: Chapter = {
    number: target.number + 1,
    title: `${target.title} (Part 2)`,
    wordCount: countWords(secondHalf),
    content: secondHalf,
  };

  const updated = [...chapters.slice(0, index), chA, chB, ...chapters.slice(index + 1)];
  return renumberChapters(updated);
}
