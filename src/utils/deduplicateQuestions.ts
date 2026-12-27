import { DeduplicationReport, StudyQuestion } from '../types/study';

/**
 * Normalizes Turkish text for exact-duplicate detection.
 * Strips leading question numbering (e.g. "1.", "S12.", "14)", "Soru 5:"),
 * unifies quotation marks, dashes, punctuation spacing, and whitespace,
 * and lowercases using Turkish locale rules.
 */
export function normalizeQuestionText(raw: string): string {
  return raw
    .replace(/^\s*(?:soru\s*\d+\s*[:.)\-]?|s\s*\d+\s*[:.)\-]?|\d+\s*[.):\-])\s*/i, '')
    .replace(/`/g, '')
    .replace(/[“”„«»"]/g, '"')
    .replace(/[‘’´']/g, "'")
    .replace(/[–—−]/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s*([.,;:?!()[\]{}])\s*/g, '$1')
    .replace(/[.:;]+$/g, '')
    .trim()
    .toLocaleLowerCase('tr');
}

function normalizeOptionText(raw: string): string {
  return raw
    .replace(/^\s*[a-eA-E]\s*[).:\-]\s*/, '')
    .replace(/`/g, '')
    .replace(/[“”„«»"]/g, '"')
    .replace(/[‘’´']/g, "'")
    .replace(/[–—−]/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s*([.,;:?!()[\]{}])\s*/g, '$1')
    .replace(/[.:;]+$/g, '')
    .trim()
    .toLocaleLowerCase('tr');
}

function normalizeCodeSnippet(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('tr');
}

/**
 * Produces an exact-match fingerprint from stem, optional code snippet, and options.
 * Only questions with identical normalized stem, code, and option set collide;
 * near-similar questions with different wording or options are preserved.
 */
export function buildExactQuestionFingerprint(
  question: Pick<StudyQuestion, 'text' | 'codeSnippet' | 'options'>
): string {
  const stem = normalizeQuestionText(question.text);
  const code = normalizeCodeSnippet(question.codeSnippet);
  const normalizedOptions = (question.options ?? [])
    .map((opt) => normalizeOptionText(opt.text))
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'tr'));

  return `${stem}||${code}||${normalizedOptions.join('|')}`;
}

export interface DeduplicationOptions {
  existingFingerprints?: Set<string>;
  renumber?: boolean;
}

export interface DeduplicationResult {
  questions: StudyQuestion[];
  fingerprints: Set<string>;
  report: DeduplicationReport;
}

/**
 * Removes ONLY exact duplicate questions (first occurrence wins).
 * Similar/rephrased questions are intentionally kept untouched.
 */
export function deduplicateExactQuestions(
  incoming: StudyQuestion[],
  options: DeduplicationOptions = {}
): DeduplicationResult {
  const seen = new Set<string>(options.existingFingerprints ?? []);
  const kept: StudyQuestion[] = [];
  const removedExamples: string[] = [];

  for (const question of incoming) {
    const fingerprint = buildExactQuestionFingerprint(question);
    if (seen.has(fingerprint)) {
      if (removedExamples.length < 10) {
        const preview = question.text.trim().slice(0, 96);
        removedExamples.push(preview.length === 96 ? `${preview}…` : preview);
      }
      continue;
    }
    seen.add(fingerprint);
    kept.push(question);
  }

  const finalQuestions =
    options.renumber === false
      ? kept
      : kept.map((q, index) => ({
          ...q,
          number: index + 1,
        }));

  return {
    questions: finalQuestions,
    fingerprints: seen,
    report: {
      submittedCount: incoming.length,
      removedExactDuplicates: incoming.length - finalQuestions.length,
      keptCount: finalQuestions.length,
      removedExamples: removedExamples.length > 0 ? removedExamples : undefined,
    },
  };
}
