import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import QuestionCard from '../components/QuestionCard';
import { useAppStore } from '../store/useAppStore';
import { CHAPTERS, type Chapter, type Question, type QuestionTip } from '../types';
import { arraysEqual, loadQuestions, loadTips } from '../utils/dataLoader';

type StudyFilter = 'all' | 'srs' | 'wrong' | 'bookmark' | 'critical' | Chapter;

export default function StudyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = (searchParams.get('mode') as StudyFilter) || 'all';

  const { questionStats, bookmarkedIds, recordAnswer, toggleBookmark } = useAppStore();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [tipsMap, setTipsMap] = useState<Map<number, QuestionTip>>(new Map());
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState<StudyFilter>(initialMode);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMap, setSelectedMap] = useState<Record<number, number[]>>({});
  const [revealedMap, setRevealedMap] = useState<Record<number, boolean>>({});

  useEffect(() => {
    Promise.all([loadQuestions(), loadTips()]).then(([qs, tips]) => {
      setQuestions(qs);
      setTipsMap(new Map(tips.map((t) => [t.id, t])));
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const m = searchParams.get('mode') as StudyFilter | null;
    if (m && m !== filter) {
      setFilter(m);
      setCurrentIndex(0);
    }
  }, [searchParams]);

  const filteredQuestions = useMemo(() => {
    const now = Date.now();
    if (filter === 'all') return questions;
    if (filter === 'critical') return questions.filter((q) => q.isCritical);
    if (filter === 'bookmark') return questions.filter((q) => bookmarkedIds.includes(q.id));
    if (filter === 'wrong') {
      return questions.filter((q) => {
        const st = questionStats[q.id];
        return st && st.wrongCount > 0 && st.streak === 0;
      });
    }
    if (filter === 'srs') {
      // Spaced repetition priority:
      // 1. Due for review (wrong recently or nextReviewAt <= now)
      // 2. Unseen questions
      // 3. Mastered questions sorted by earliest nextReviewAt
      return [...questions].sort((a, b) => {
        const sa = questionStats[a.id];
        const sb = questionStats[b.id];
        const scoreA = !sa ? 1 : sa.streak === 0 ? 0 : sa.nextReviewAt <= now ? 0.5 : 2 + sa.streak;
        const scoreB = !sb ? 1 : sb.streak === 0 ? 0 : sb.nextReviewAt <= now ? 0.5 : 2 + sb.streak;
        if (scoreA !== scoreB) return scoreA - scoreB;
        return (sa?.nextReviewAt ?? 0) - (sb?.nextReviewAt ?? 0);
      });
    }
    return questions.filter((q) => q.chapter === filter);
  }, [questions, filter, bookmarkedIds, questionStats]);

  const curQ = filteredQuestions[currentIndex];

  const handleFilterChange = (next: StudyFilter) => {
    setFilter(next);
    setCurrentIndex(0);
    if (next === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ mode: next });
    }
  };

  const handleSelectOption = (optNum: number) => {
    if (!curQ || revealedMap[curQ.id]) return;
    const nextSelected = [optNum];
    setSelectedMap((prev) => ({ ...prev, [curQ.id]: nextSelected }));
    setRevealedMap((prev) => ({ ...prev, [curQ.id]: true }));
    const isCorrect = arraysEqual(nextSelected, curQ.answer);
    recordAnswer(curQ.id, isCorrect);
  };

  const handleRetryCurrent = () => {
    if (!curQ) return;
    setSelectedMap((prev) => {
      const copy = { ...prev };
      delete copy[curQ.id];
      return copy;
    });
    setRevealedMap((prev) => {
      const copy = { ...prev };
      delete copy[curQ.id];
      return copy;
    });
  };

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Đang tải câu hỏi...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 thin-scrollbar">
        {[
          { key: 'all', label: `Tất cả (${questions.length})` },
          { key: 'srs', label: 'Lặp lại thông minh', icon: Sparkles },
          { key: 'wrong', label: 'Câu hay sai', icon: XCircle },
          { key: 'bookmark', label: `Đánh dấu (${bookmarkedIds.length})`, icon: Bookmark },
          { key: 'critical', label: 'Điểm liệt', icon: AlertTriangle },
          ...CHAPTERS.map((c) => ({ key: c, label: c })),
        ].map((item) => {
          const active = filter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleFilterChange(item.key as StudyFilter)}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                active
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Empty state */}
      {filteredQuestions.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-2">
          <p className="font-bold text-base">Không có câu hỏi nào trong mục này</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {filter === 'wrong' && 'Bạn chưa làm sai câu nào hoặc đã ôn đúng lại tất cả!'}
            {filter === 'bookmark' && 'Chạm biểu tượng đánh dấu ở góc phải câu hỏi để lưu vào đây.'}
            {filter === 'critical' &&
              'File PDF gốc 2025 chưa đánh dấu 60 câu điểm liệt riêng biệt (xem errors.txt).'}
          </p>
        </div>
      ) : (
        <>
          {/* Progress & Jump bar */}
          <div className="flex items-center justify-between gap-3 px-1">
            <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400">
              Câu {currentIndex + 1} / {filteredQuestions.length}
            </span>
            <div className="flex items-center gap-2">
              {revealedMap[curQ.id] && (
                <button
                  type="button"
                  onClick={handleRetryCurrent}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Làm lại câu này
                </button>
              )}
              <select
                value={currentIndex}
                onChange={(e) => setCurrentIndex(Number(e.target.value))}
                className="text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-medium"
                aria-label="Chuyển tới câu"
              >
                {filteredQuestions.map((q, idx) => (
                  <option key={q.id} value={idx}>
                    #{q.id} ({idx + 1}/{filteredQuestions.length})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Question Card */}
          <QuestionCard
            question={curQ}
            selectedAnswers={selectedMap[curQ.id] || []}
            onSelect={handleSelectOption}
            showResult={Boolean(revealedMap[curQ.id])}
            isBookmarked={bookmarkedIds.includes(curQ.id)}
            onToggleBookmark={() => toggleBookmark(curQ.id)}
            tip={tipsMap.get(curQ.id) || null}
            allowTip
          />

          {/* One-handed Prev / Next */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="flex-1 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-semibold text-sm flex items-center justify-center gap-1 disabled:opacity-40 active:scale-[0.99]"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Câu trước</span>
            </button>

            <button
              type="button"
              disabled={currentIndex >= filteredQuestions.length - 1}
              onClick={() => setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1))}
              className="flex-1 h-12 rounded-xl bg-blue-600 text-white font-semibold text-sm flex items-center justify-center gap-1 disabled:opacity-40 active:scale-[0.99]"
            >
              <span>Câu tiếp</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
