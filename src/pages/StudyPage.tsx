import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Grid,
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
  const [showGrid, setShowGrid] = useState(false);

  useEffect(() => {
    Promise.all([loadQuestions(), loadTips()]).then(([qs, tips]) => {
      setQuestions(qs);
      setTipsMap(new Map(tips.map((t) => [t.id, t])));
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const m = (searchParams.get('mode') as StudyFilter | null) || 'all';
    if (m !== filter) {
      setFilter(m);
      setCurrentIndex(0);
      setShowGrid(false);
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
    setShowGrid(false);
    if (next === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ mode: next });
    }
  };

  const handleSelectOption = (optNum: number) => {
    if (!curQ || revealedMap[curQ.id]) return;
    if (optNum > curQ.options.length) return;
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

  // Keyboard shortcuts for desktop (1-4 to pick option, Left/Right to navigate)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      } else if (e.key === 'ArrowRight' && currentIndex < filteredQuestions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        handleSelectOption(Number(e.key));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Đang tải câu hỏi...</div>;
  }

  const pct =
    filteredQuestions.length > 0 ? Math.round(((currentIndex + 1) / filteredQuestions.length) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 thin-scrollbar">
        {[
          { key: 'all', label: `Tất cả (${questions.length})` },
          { key: 'critical', label: '60 Câu liệt', icon: AlertTriangle },
          { key: 'srs', label: 'Lặp lại thông minh', icon: Sparkles },
          { key: 'wrong', label: 'Câu hay sai', icon: XCircle },
          { key: 'bookmark', label: `Đánh dấu (${bookmarkedIds.length})`, icon: Bookmark },
          ...CHAPTERS.map((c) => ({ key: c, label: c })),
        ].map((item) => {
          const active = filter === item.key;
          const isCrit = item.key === 'critical';
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleFilterChange(item.key as StudyFilter)}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
                active
                  ? isCrit
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'bg-blue-600 text-white shadow-sm'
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
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-2">
          <p className="font-bold text-base">Không có câu hỏi nào trong mục này</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {filter === 'wrong' && 'Bạn chưa làm sai câu nào hoặc đã ôn đúng lại tất cả!'}
            {filter === 'bookmark' && 'Chạm biểu tượng đánh dấu ở góc phải câu hỏi để lưu vào đây.'}
          </p>
        </div>
      ) : (
        <>
          {/* Progress Header */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  Câu {currentIndex + 1} / {filteredQuestions.length}
                </span>
                <span className="text-[11px] text-slate-400 hidden sm:inline">
                  (Phím tắt: 1–4 chọn đáp án, ← → chuyển câu)
                </span>
              </div>

              <div className="flex items-center gap-2">
                {revealedMap[curQ.id] && (
                  <button
                    type="button"
                    onClick={handleRetryCurrent}
                    className="h-8 px-2.5 rounded-xl text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Làm lại
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowGrid((v) => !v)}
                  className={`h-8 px-3 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-colors ${
                    showGrid
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>Chọn câu</span>
                </button>
              </div>
            </div>

            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Quick Jump Grid */}
          {showGrid && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 max-h-72 overflow-y-auto thin-scrollbar">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Chọn nhanh câu hỏi</span>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Đúng
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Sai
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
                {filteredQuestions.map((q, idx) => {
                  const st = questionStats[q.id];
                  const isCurrent = idx === currentIndex;
                  let cls = 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
                  if (st && st.attempts > 0) {
                    cls =
                      st.streak > 0
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                        : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300';
                  }
                  if (isCurrent) cls += ' ring-2 ring-blue-600';
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setCurrentIndex(idx);
                        setShowGrid(false);
                      }}
                      className={`h-9 rounded-xl text-xs font-bold transition-all ${cls}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Question Card */}
          <QuestionCard
            question={curQ}
            displayIndex={currentIndex + 1}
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
              className="flex-1 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold text-sm flex items-center justify-center gap-1 disabled:opacity-40 active:scale-[0.99]"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Câu trước</span>
            </button>

            <button
              type="button"
              disabled={currentIndex >= filteredQuestions.length - 1}
              onClick={() => setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1))}
              className="flex-1 h-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-1 disabled:opacity-40 active:scale-[0.99] shadow-sm"
            >
              <span>Câu tiếp theo</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
