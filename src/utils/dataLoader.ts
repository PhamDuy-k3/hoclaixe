import type { Question, QuestionExplanation, QuestionTip } from '../types';

let questionsCache: Question[] | null = null;
let tipsCache: QuestionTip[] | null = null;
let explanationsCache: QuestionExplanation[] | null = null;

export async function loadQuestions(): Promise<Question[]> {
  if (questionsCache) return questionsCache;
  const mod = await import('../data/questions.json');
  questionsCache = mod.default as Question[];
  return questionsCache;
}

export async function loadTips(): Promise<QuestionTip[]> {
  if (tipsCache) return tipsCache;
  const mod = await import('../data/tips.json');
  tipsCache = mod.default as QuestionTip[];
  return tipsCache;
}

export async function loadExplanations(): Promise<QuestionExplanation[]> {
  if (explanationsCache) return explanationsCache;
  const mod = await import('../data/explanations.json');
  explanationsCache = mod.default as QuestionExplanation[];
  return explanationsCache;
}

export function getImageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;
  const base = import.meta.env.BASE_URL || './';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
  return `${cleanBase}${cleanPath}`;
}

export function arraysEqual(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  return sa.every((v, i) => v === sb[i]);
}
