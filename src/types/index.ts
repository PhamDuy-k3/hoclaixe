export type Chapter =
  | 'Khái niệm và quy tắc'
  | 'Văn hóa & đạo đức'
  | 'Kỹ thuật lái xe'
  | 'Cấu tạo & sửa chữa'
  | 'Biển báo'
  | 'Sa hình';

export const CHAPTERS: Chapter[] = [
  'Khái niệm và quy tắc',
  'Văn hóa & đạo đức',
  'Kỹ thuật lái xe',
  'Cấu tạo & sửa chữa',
  'Biển báo',
  'Sa hình',
];

export interface Question {
  id: number;
  question: string;
  options: string[];
  answer: number[]; // 1-based option indices
  image: string | null;
  chapter: Chapter;
  isCritical: boolean;
}

export type TipType = 'keyword' | 'pattern' | 'memory-rhyme';

export interface QuestionTip {
  id: number;
  tip: string;
  tipType: TipType;
}

export interface QuestionExplanation {
  id: number;
  explanation: string;
}

export interface QuestionStats {
  attempts: number;
  correctCount: number;
  wrongCount: number;
  streak: number;
  lastAttemptAt: number;
  nextReviewAt: number;
}

export interface ExamResult {
  id: string;
  mode: 'fixed' | 'random';
  examIndex?: number;
  date: number;
  questionIds: number[];
  userAnswers: Record<number, number[]>;
  score: number;
  total: number;
  passed: boolean;
  failedCritical: boolean;
  durationSeconds: number;
}

export interface ActiveExam {
  mode: 'fixed' | 'random';
  examIndex?: number;
  questionIds: number[];
  userAnswers: Record<number, number[]>;
  flaggedIds: number[];
  currentIndex: number;
  startedAt: number;
  remainingSeconds: number;
}

export type ThemeMode = 'system' | 'light' | 'dark';
