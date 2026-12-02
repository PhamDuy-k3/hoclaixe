import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ActiveExam, ExamResult, QuestionStats, ThemeMode } from '../types';

interface AppState {
  theme: ThemeMode;
  questionStats: Record<number, QuestionStats>;
  bookmarkedIds: number[];
  examHistory: ExamResult[];
  activeExam: ActiveExam | null;

  setTheme: (theme: ThemeMode) => void;
  recordAnswer: (questionId: number, isCorrect: boolean) => void;
  toggleBookmark: (questionId: number) => void;
  startExam: (exam: ActiveExam) => void;
  updateActiveExam: (patch: Partial<ActiveExam>) => void;
  finishExam: (result: ExamResult) => void;
  clearActiveExam: () => void;
  exportProgress: () => string;
  importProgress: (raw: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      questionStats: {},
      bookmarkedIds: [],
      examHistory: [],
      activeExam: null,

      setTheme: (theme) => set({ theme }),

      recordAnswer: (questionId, isCorrect) =>
        set((state) => {
          const now = Date.now();
          const prev = state.questionStats[questionId] ?? {
            attempts: 0,
            correctCount: 0,
            wrongCount: 0,
            streak: 0,
            lastAttemptAt: 0,
            nextReviewAt: 0,
          };

          const streak = isCorrect ? prev.streak + 1 : 0;
          // Spaced repetition: wrong -> review in 5 mins; correct -> 12h * 2^(streak-1)
          const intervalMs = isCorrect
            ? Math.min(Math.pow(2, streak - 1) * 12 * 3600 * 1000, 30 * 24 * 3600 * 1000)
            : 5 * 60 * 1000;

          return {
            questionStats: {
              ...state.questionStats,
              [questionId]: {
                attempts: prev.attempts + 1,
                correctCount: prev.correctCount + (isCorrect ? 1 : 0),
                wrongCount: prev.wrongCount + (isCorrect ? 0 : 1),
                streak,
                lastAttemptAt: now,
                nextReviewAt: now + intervalMs,
              },
            },
          };
        }),

      toggleBookmark: (questionId) =>
        set((state) => {
          const exists = state.bookmarkedIds.includes(questionId);
          return {
            bookmarkedIds: exists
              ? state.bookmarkedIds.filter((id) => id !== questionId)
              : [...state.bookmarkedIds, questionId],
          };
        }),

      startExam: (exam) => set({ activeExam: exam }),

      updateActiveExam: (patch) =>
        set((state) => ({
          activeExam: state.activeExam ? { ...state.activeExam, ...patch } : null,
        })),

      finishExam: (result) =>
        set((state) => ({
          examHistory: [result, ...state.examHistory].slice(0, 100),
          activeExam: null,
        })),

      clearActiveExam: () => set({ activeExam: null }),

      exportProgress: () => {
        const s = get();
        return JSON.stringify(
          {
            version: 1,
            exportedAt: new Date().toISOString(),
            theme: s.theme,
            questionStats: s.questionStats,
            bookmarkedIds: s.bookmarkedIds,
            examHistory: s.examHistory,
          },
          null,
          2
        );
      },

      importProgress: (raw) => {
        try {
          const parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
            return { ok: false, error: 'Định dạng file sao lưu không hợp lệ.' };
          }
          set({
            theme: parsed.theme || 'system',
            questionStats: parsed.questionStats || {},
            bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
            examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
          });
          return { ok: true };
        } catch {
          return { ok: false, error: 'Không thể đọc file JSON.' };
        }
      },

      resetAllProgress: () =>
        set({
          questionStats: {},
          bookmarkedIds: [],
          examHistory: [],
          activeExam: null,
        }),
    }),
    {
      name: 'gplx-b-storage-v1',
    }
  )
);
