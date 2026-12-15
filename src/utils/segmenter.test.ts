import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countWords,
  hasExplicitChapterHeadings,
  validateManuscriptInput,
  segmentManuscriptIntoChapters,
  mergeChapterWithNext,
  splitChapterInHalf,
} from './segmenter';

test('countWords handles whitespace and empty input', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   \n\t '), 0);
  assert.equal(countWords('The clock struck midnight.'), 4);
});

test('validateManuscriptInput rejects empty and oversized manuscripts', () => {
  assert.equal(validateManuscriptInput('').valid, false);
  assert.equal(validateManuscriptInput('   ').valid, false);
  assert.equal(validateManuscriptInput('Chapter 1\nHello world').valid, true);
  assert.equal(validateManuscriptInput('a'.repeat(100), 50).valid, false);
});

test('segmentManuscriptIntoChapters extracts explicit chapters and preserves prologue', () => {
  const text = `A cold wind blew across the manor.

Chapter 1: The Watch
Inspector Vance noticed a watch on the desk.

Chapter 2: The Library
Footprints crossed the frost outside.`;

  assert.equal(hasExplicitChapterHeadings(text), true);
  const chapters = segmentManuscriptIntoChapters(text, 'Test');
  assert.equal(chapters.length, 3);
  assert.equal(chapters[0].title, 'Chapter 1: Prologue');
  assert.match(chapters[1].title, /The Watch/);
  assert.match(chapters[2].title, /The Library/);
});

test('segmentManuscriptIntoChapters handles stories without chapter headings', () => {
  const shortText = 'First paragraph of a very short story.\n\nSecond paragraph with a sudden reveal.';
  assert.equal(hasExplicitChapterHeadings(shortText), false);
  const chapters = segmentManuscriptIntoChapters(shortText, 'Short Tale');
  assert.equal(chapters.length, 1);
  assert.equal(chapters[0].title, 'Chapter 1: Short Tale');

  // Long unheaded story splits automatically into segments without dropping content
  const longParas = Array.from({ length: 14 }, (_, i) => `Paragraph ${i + 1} has important mystery details.`).join('\n\n');
  const segmented = segmentManuscriptIntoChapters(longParas, 'Long Unheaded');
  assert.ok(segmented.length > 1);
  assert.ok(segmented.every((c) => c.content.length > 0));
});

test('mergeChapterWithNext and splitChapterInHalf preserve all text and renumber', () => {
  const chapters = [
    { number: 1, title: 'Chapter 1', wordCount: 2, content: 'Para one.\n\nPara two.' },
    { number: 2, title: 'Chapter 2', wordCount: 2, content: 'Para three.' },
  ];
  const merged = mergeChapterWithNext(chapters, 0);
  assert.equal(merged.length, 1);
  assert.match(merged[0].content, /Para one/);
  assert.match(merged[0].content, /Para three/);

  const split = splitChapterInHalf(merged, 0);
  assert.equal(split.length, 2);
  assert.equal(split[0].number, 1);
  assert.equal(split[1].number, 2);
});
