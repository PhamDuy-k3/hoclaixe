import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import QuestionCard from '../components/QuestionCard';
import { useAppStore } from '../store/useAppStore';
import { CHAPTERS, type Chapter, type Question, type QuestionTip } from '../types';
import { arraysEqual, loadExplanations, loadQuestions, loadTips } from '../utils/dataLoader';

type StudyFilter = 'all' | 'srs' | 'wrong' | 'bookmark' | 'critical' | Chapter;

const POS_STORAGE_KEY = 'gplx-study-pos-v1';

function loadSavedPositions(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(POS_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

export default function StudyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = (searchParams.get('mode') as StudyFilter) || 'all';

  const { questionStats, bookmarkedIds, recordAnswer, toggleBookmark } = useAppStore();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [tipsMap, setTipsMap] = useState<Map<number, QuestionTip>>(new Map());
  const [explanationsMap, setExplanationsMap] = useState<Map<number, string>>(new Map());
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState<StudyFilter>(initialMode);
  const [currentIndex, setCurrentIndex] = useState(() => loadSavedPositions()[initialMode] || 0);
  const [selectedMap, setSelectedMap] = useState<Record<number, number[]>>({});
  const [revealedMap, setRevealedMap] = useState<Record<number, boolean>>({});
  const [alwaysShowAnswer, setAlwaysShowAnswer] = useState(false);
  const [jumpInput, setJumpInput] = useState('');
  const activeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    Promise.all([loadQuestions(), loadTips(), loadExplanations()]).then(([qs, tips, exps]) => {
      setQuestions(qs);
      setTipsMap(new Map(tips.map((t) => [t.id, t])));
      setExplanationsMap(new Map(exps.map((e) => [e.id, e.explanation])));
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const m = (searchParams.get('mode') as StudyFilter | null) || 'all';
    if (m !== filter) {
      setFilter(m);
      const saved = loadSavedPositions()[m] || 0;
      setCurrentIndex(saved);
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

  // Clamp currentIndex if list shrinks
  useEffect(() => {
    if (filteredQuestions.length > 0 && currentIndex >= filteredQuestions.length) {
      setCurrentIndex(0);
    }
  }, [filteredQuestions.length, currentIndex]);

  // Save current position per filter
  useEffect(() => {
    if (filteredQuestions.length === 0) return;
    const saved = loadSavedPositions();
    saved[filter] = currentIndex;
    localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(saved));
  }, [filter, currentIndex, filteredQuestions.length]);

  // Auto-scroll active question button into view in right panel
  useEffect(() => {
    activeBtnRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [currentIndex, filter]);

  const curQ = filteredQuestions[currentIndex];

  const handleFilterChange = (next: StudyFilter) => {
    setFilter(next);
    const saved = loadSavedPositions()[next] || 0;
    setCurrentIndex(saved);
    if (next === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ mode: next });
    }
  };

  const handleSelectOption = (optNum: number) => {
    if (!curQ || revealedMap[curQ.id] || alwaysShowAnswer) return;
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

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpInput.trim(), 10);
    if (isNaN(num)) return;
    // Match either 1-based position in current list OR question.id
    const byId = filteredQuestions.findIndex((q) => q.id === num);
    if (byId !== -1) {
      setCurrentIndex(byId);
      setJumpInput('');
      return;
    }
    if (num >= 1 && num <= filteredQuestions.length) {
      setCurrentIndex(num - 1);
      setJumpInput('');
    }
  };

  const jumpNextUnanswered = () => {
    const nextIdx = filteredQuestions.findIndex(
      (q, idx) => idx > currentIndex && !(questionStats[q.id]?.attempts > 0)
    );
    if (nextIdx !== -1) {
      setCurrentIndex(nextIdx);
    } else {
      const firstIdx = filteredQuestions.findIndex((q) => !(questionStats[q.id]?.attempts > 0));
      if (firstIdx !== -1) setCurrentIndex(firstIdx);
    }
  };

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

  const chapterCounts = CHAPTERS.map((c) => ({
    name: c,
    count: questions.filter((q) => q.chapter === c).length,
  }));

  return (
    <div className="space-y-4">
      {/* Clean Wrapped Filter Area (No hidden horizontal scroll!) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-3 space-y-2.5 shadow-xs">
        {/* Row 1: Modes */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: 'all', label: `Tất cả (${questions.length})` },
            { key: 'critical', label: '60 Câu liệt', icon: AlertTriangle },
            { key: 'srs', label: 'Lặp lại thông minh', icon: Sparkles },
            { key: 'wrong', label: 'Câu hay sai', icon: XCircle },
            { key: 'bookmark', label: `Đánh dấu (${bookmarkedIds.length})`, icon: Bookmark },
          ].map((item) => {
            const active = filter === item.key;
            const isCrit = item.key === 'critical';
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleFilterChange(item.key as StudyFilter)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  active
                    ? isCrit
                      ? 'bg-orange-500 text-white shadow-xs'
                      : 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Row 2: 6 Chapters */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          {chapterCounts.map(({ name, count }) => {
            const active = filter === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => handleFilterChange(name)}
                className={`px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-all ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                }`}
              >
                {name} <span className="opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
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
        <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] lg:grid-cols-[1fr_320px] gap-4 items-start">
          {/* Left Column: Question & Navigation */}
          <div className="space-y-3.5 min-w-0">
            {/* Progress & Quick Mode Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    Câu {currentIndex + 1} / {filteredQuestions.length}
                  </span>
                  <span className="text-[11px] text-slate-400 hidden lg:inline">
                    (Phím 1–4 chọn, ← → chuyển câu)
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {revealedMap[curQ.id] && !alwaysShowAnswer && (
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
                    onClick={() => setAlwaysShowAnswer((v) => !v)}
                    className={`h-8 px-2.5 rounded-xl text-xs font-bold border flex items-center gap-1 transition-colors ${
                      alwaysShowAnswer
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950 dark:border-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                    title="Bật để xem sẵn đáp án đúng khi lướt câu hỏi"
                  >
                    {alwaysShowAnswer ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{alwaysShowAnswer ? 'Đang hiện đáp án' : 'Hiện đáp án'}</span>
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

            {/* Question Card */}
            <QuestionCard
              question={curQ}
              displayIndex={currentIndex + 1}
              selectedAnswers={selectedMap[curQ.id] || []}
              onSelect={handleSelectOption}
              showResult={alwaysShowAnswer || Boolean(revealedMap[curQ.id])}
              isBookmarked={bookmarkedIds.includes(curQ.id)}
              onToggleBookmark={() => toggleBookmark(curQ.id)}
              tip={tipsMap.get(curQ.id) || null}
              explanation={explanationsMap.get(curQ.id) || null}
              allowTip
            />

            {/* Prev / Next */}
            <div className="flex items-center justify-between gap-3 pt-0.5">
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
          </div>

          {/* Right Column: Always-visible Question Grid + Quick Jump */}
          <aside className="md:sticky md:top-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                Bảng câu hỏi ({filteredQuestions.length})
              </h2>
              <div className="flex items-center gap-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Đúng
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> Sai
                </span>
              </div>
            </div>

            {/* Quick Jump & Next Unanswered */}
            <div className="flex gap-1.5">
              <form onSubmit={handleJump} className="flex-1 flex gap-1">
                <input
                  type="number"
                  min={1}
                  max={600}
                  value={jumpInput}
                  onChange={(e) => setJumpInput(e.target.value)}
                  placeholder="Số câu..."
                  className="w-full h-8 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="h-8 px-2.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-bold shrink-0 hover:bg-slate-300 dark:hover:bg-slate-600"
                >
                  Đi
                </button>
              </form>
              <button
                type="button"
                onClick={jumpNextUnanswered}
                className="h-8 px-2.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300 text-[11px] font-bold shrink-0 hover:bg-blue-100"
                title="Nhảy tới câu chưa làm tiếp theo"
              >
                Chưa làm →
              </button>
            </div>

            <div className="grid grid-cols-6 md:grid-cols-5 gap-1.5 p-1 -m-1 max-h-64 md:max-h-[calc(100vh-16rem)] overflow-y-auto thin-scrollbar">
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
                    ref={isCurrent ? activeBtnRef : null}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-xl text-xs font-bold transition-all ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
