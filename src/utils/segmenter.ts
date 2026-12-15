import { Chapter } from '../types';

export function segmentManuscriptIntoChapters(rawText: string, defaultTitle: string = 'Manuscript'): Chapter[] {
  if (!rawText || !rawText.trim()) {
    return [
      {
        number: 1,
        title: 'Chapter 1: The Opening Inquest',
        wordCount: 0,
        content: ''
      }
    ];
  }

  // Regex to match chapter headings like "Chapter 1", "CHAPTER I", "Ch. 1", etc.
  const chapterRegex = /\n\s*(?:chapter|ch\.?)\s+(\d+|[ivxlcdm]+)[:\s-]*(.*)/gi;
  let matches = [...rawText.matchAll(chapterRegex)];

  if (matches.length === 0) {
    // Try splitting by double newlines or large blocks if no explicit chapter header is found
    const paragraphs = rawText.split(/\n{2,}/);
    if (paragraphs.length > 5) {
      // Group paragraphs into chapters of ~5 paragraphs each
      const chapters: Chapter[] = [];
      let currentChParas: string[] = [];
      let chNum = 1;

      paragraphs.forEach((p, idx) => {
        currentChParas.push(p);
        if (currentChParas.length >= 6 || idx === paragraphs.length - 1) {
          const content = currentChParas.join('\n\n');
          chapters.push({
            number: chNum,
            title: `Chapter ${chNum}: Segment ${chNum}`,
            wordCount: content.split(/\s+/).length,
            content
          });
          chNum++;
          currentChParas = [];
        }
      });
      return chapters;
    }

    // Fallback: single chapter
    return [
      {
        number: 1,
        title: `Chapter 1: ${defaultTitle}`,
        wordCount: rawText.split(/\s+/).length,
        content: rawText
      }
    ];
  }

  // Segment by detected chapter headers
  const chapters: Chapter[] = [];
  for (let i = 0; i < matches.length; i++) {
    const currentMatch = matches[i];
    const startIndex = currentMatch.index!;
    const endIndex = i < matches.length - 1 ? matches[i + 1].index! : rawText.length;
    
    const headerText = currentMatch[0].trim();
    const subTitle = currentMatch[2]?.trim() || `Chapter ${i + 1}`;
    const content = rawText.slice(startIndex, endIndex).trim();

    chapters.push({
      number: i + 1,
      title: `Chapter ${i + 1}: ${subTitle}`,
      wordCount: content.split(/\s+/).length,
      content
    });
  }

  return chapters;
}
