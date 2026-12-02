import type { Chapter, Question } from '../types';

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const CHAPTER_QUOTA: Record<Chapter, number> = {
  'Khái niệm và quy tắc': 9,
  'Văn hóa & đạo đức': 2,
  'Kỹ thuật lái xe': 3,
  'Cấu tạo & sửa chữa': 2,
  'Biển báo': 8,
  'Sa hình': 6,
};

export function generateExamQuestionIds(
  allQuestions: Question[],
  mode: 'fixed' | 'random',
  examIndex = 1
): number[] {
  const seed = mode === 'fixed' ? examIndex * 20250601 + 1337 : Date.now() ^ Math.floor(Math.random() * 1e9);
  const rng = mulberry32(seed);

  const selected = new Set<number>();

  // 1. Ensure at least 1 critical question if available
  const criticalPool = shuffleWithRng(
    allQuestions.filter((q) => q.isCritical),
    rng
  );
  if (criticalPool.length > 0) {
    selected.add(criticalPool[0].id);
  }

  // 2. Pick proportionally from each chapter
  for (const [chapter, quota] of Object.entries(CHAPTER_QUOTA) as [Chapter, number][]) {
    const pool = shuffleWithRng(
      allQuestions.filter((q) => q.chapter === chapter && !selected.has(q.id)),
      rng
    );
    const alreadyInChapter = allQuestions.filter(
      (q) => q.chapter === chapter && selected.has(q.id)
    ).length;
    const need = Math.max(0, quota - alreadyInChapter);
    for (let i = 0; i < Math.min(need, pool.length); i++) {
      selected.add(pool[i].id);
    }
  }

  // 3. Fill up to 30 if needed
  if (selected.size < 30) {
    const remaining = shuffleWithRng(
      allQuestions.filter((q) => !selected.has(q.id)),
      rng
    );
    for (const q of remaining) {
      if (selected.size >= 30) break;
      selected.add(q.id);
    }
  }

  // Return in original question ID order or shuffled? Standard VN exam shuffles or keeps chapter order.
  // Keeping shuffled order feels like a real exam, or sorting by ID keeps chapters grouped.
  // Let's keep chapter-grouped order (by ID) so learners see Theory -> Signs -> Sa hình like the real exam!
  return Array.from(selected).sort((a, b) => a - b);
}

export const FIXED_EXAM_COUNT = 20;
export const EXAM_DURATION_SECONDS = 20 * 60; // 20 minutes
export const EXAM_PASS_SCORE = 27;
