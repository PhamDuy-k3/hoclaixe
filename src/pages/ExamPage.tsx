import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Grid,
  Play,
  RotateCcw,
  Shuffle,
  Trophy,
  XCircle,
} from 'lucide-react';
import QuestionCard from '../components/QuestionCard';
import { useAppStore } from '../store/useAppStore';
import type { ExamResult, Question, QuestionTip } from '../types';
import { arraysEqual, loadQuestions, loadTips } from '../utils/dataLoader';
import {
  EXAM_DURATION_SECONDS,
  EXAM_PASS_SCORE,
  FIXED_EXAM_COUNT,
  generateExamQuestionIds,
} from '../utils/examGenerator';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function ExamPage() {
  const {
    activeExam,
    examHistory,
    bookmarkedIds,
    startExam,
    updateActiveExam,
    finishExam,
    clearActiveExam,
    recordAnswer,
    toggleBookmark,
  } = useAppStore();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [tipsMap, setTipsMap] = useState<Map<number, QuestionTip>>(new Map());
  const [loading, setLoading] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [reviewResult, setReviewResult] = useState<ExamResult | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct'>('all');

  useEffect(() => {
    Promise.all([loadQuestions(), loadTips()]).then(([qs, tips]) => {
      setQuestions(qs);
      setTipsMap(new Map(tips.map((t) => [t.id, t])));
      setLoading(false);
    });
  }, []);

  const questionById = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);

  const handleBeginExam = (mode: 'fixed' | 'random', examIndex?: number) => {
    if (questions.length === 0) return;
    const ids = generateExamQuestionIds(questions, mode, examIndex);
    setReviewResult(null);
    startExam({
      mode,
      examIndex,
      questionIds: ids,
      userAnswers: {},
      flaggedIds: [],
      currentIndex: 0,
      startedAt: Date.now(),
      remainingSeconds: EXAM_DURATION_SECONDS,
    });
  };

  const handleSubmitExam = useCallback(() => {
    if (!activeExam || questions.length === 0) return;
    let score = 0;
    let failedCritical = false;

    for (const qId of activeExam.questionIds) {
      const q = questionById.get(qId);
      if (!q) continue;
      const chosen = activeExam.userAnswers[qId] || [];
      const isCorrect = arraysEqual(chosen, q.answer);
      if (isCorrect) {
        score++;
      } else if (q.isCritical) {
        failedCritical = true;
      }
      recordAnswer(qId, isCorrect);
    }

    const passed = score >= EXAM_PASS_SCORE && !failedCritical;
    const result: ExamResult = {
      id: `exam-${Date.now()}`,
      mode: activeExam.mode,
      examIndex: activeExam.examIndex,
      date: Date.now(),
      questionIds: activeExam.questionIds,
      userAnswers: activeExam.userAnswers,
      score,
      total: activeExam.questionIds.length,
      passed,
      failedCritical,
      durationSeconds: EXAM_DURATION_SECONDS - activeExam.remainingSeconds,
    };

    finishExam(result);
    setConfirmSubmit(false);
    setShowGrid(false);
    setReviewFilter('all');
    setReviewResult(result);
  }, [activeExam, finishExam, questionById, questions.length, recordAnswer]);

  useEffect(() => {
    if (!activeExam) return;
    const timer = window.setInterval(() => {
      const next = activeExam.remainingSeconds - 1;
      if (next <= 0) {
        window.clearInterval(timer);
        handleSubmitExam();
      } else {
        updateActiveExam({ remainingSeconds: next });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeExam?.startedAt, activeExam?.remainingSeconds, handleSubmitExam, updateActiveExam]);

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Đang tải bộ đề...</div>;
  }

  // 1. REVIEW MODE AFTER SUBMITTING
  if (reviewResult) {
    const reviewQuestions = reviewResult.questionIds
      .map((id, idx) => ({ q: questionById.get(id), idx: idx + 1 }))
      .filter((item): item is { q: Question; idx: number } => Boolean(item.q));

    const filtered = reviewQuestions.filter(({ q }) => {
      const isCorrect = arraysEqual(reviewResult.userAnswers[q.id] || [], q.answer);
      if (reviewFilter === 'wrong') return !isCorrect;
      if (reviewFilter === 'correct') return isCorrect;
      return true;
    });

    return (
      <div className="space-y-4">
        <div
          className={`rounded-3xl p-5 sm:p-6 border-2 ${
            reviewResult.passed
              ? 'bg-emerald-50 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700'
              : 'bg-rose-50 border-rose-300 dark:bg-rose-950/40 dark:border-rose-700'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {reviewResult.passed ? (
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Trophy className="w-7 h-7" />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                  <XCircle className="w-7 h-7" />
                </div>
              )}
              <div>
                <h1 className="text-xl font-extrabold">
                  {reviewResult.passed ? 'CHÚC MỪNG! BẠN ĐÃ ĐẠT' : 'CHƯA ĐẠT'}
                </h1>
                <p className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                  Điểm: <strong>{reviewResult.score}/{reviewResult.total}</strong> (cần ≥ {EXAM_PASS_SCORE}/30)
                  {reviewResult.failedCritical && (
                    <span className="ml-1.5 font-bold text-rose-600 dark:text-rose-400">
                      • Sai câu điểm liệt!
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Thời gian làm bài: {formatTime(reviewResult.durationSeconds)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReviewResult(null)}
              className="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold shadow-xs hover:bg-slate-50 dark:hover:bg-slate-700 self-start sm:self-auto"
            >
              Về danh sách đề
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          {[
            { key: 'all', label: `Tất cả (${reviewQuestions.length})` },
            { key: 'wrong', label: `Câu sai (${reviewQuestions.length - reviewResult.score})` },
            { key: 'correct', label: `Câu đúng (${reviewResult.score})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setReviewFilter(tab.key as 'all' | 'wrong' | 'correct')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                reviewFilter === tab.key
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filtered.map(({ q, idx }) => (
            <QuestionCard
              key={q.id}
              question={q}
              displayIndex={idx}
              selectedAnswers={reviewResult.userAnswers[q.id] || []}
              onSelect={() => {}}
              showResult
              isBookmarked={bookmarkedIds.includes(q.id)}
              onToggleBookmark={() => toggleBookmark(q.id)}
              tip={tipsMap.get(q.id) || null}
              allowTip
            />
          ))}
        </div>
      </div>
    );
  }

  // 2. ACTIVE EXAM MODE
  if (activeExam) {
    const curId = activeExam.questionIds[activeExam.currentIndex];
    const curQ = questionById.get(curId);
    const answeredCount = Object.keys(activeExam.userAnswers).length;
    const isLowTime = activeExam.remainingSeconds <= 120;
    const pct = Math.round((answeredCount / activeExam.questionIds.length) * 100);

    const selectOption = (optNum: number) => {
      if (!curQ) return;
      const nextAns =
        curQ.answer.length > 1
          ? (activeExam.userAnswers[curQ.id] || []).includes(optNum)
            ? (activeExam.userAnswers[curQ.id] || []).filter((x) => x !== optNum)
            : [...(activeExam.userAnswers[curQ.id] || []), optNum]
          : [optNum];

      const updated = { ...activeExam.userAnswers };
      if (nextAns.length === 0) {
        delete updated[curQ.id];
      } else {
        updated[curQ.id] = nextAns;
      }
      updateActiveExam({ userAnswers: updated });
    };

    const toggleFlag = () => {
      if (!curQ) return;
      const exists = activeExam.flaggedIds.includes(curQ.id);
      updateActiveExam({
        flaggedIds: exists
          ? activeExam.flaggedIds.filter((x) => x !== curQ.id)
          : [...activeExam.flaggedIds, curQ.id],
      });
    };

    return (
      <div className="space-y-4">
        {/* Exam Top Bar */}
        <div className="sticky top-14 sm:top-16 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-slate-800 p-3 shadow-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-extrabold ${
                  isLowTime
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 animate-pulse'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                <Clock className="w-4 h-4" />
                {formatTime(activeExam.remainingSeconds)}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
                {answeredCount}/30 câu
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowGrid((v) => !v)}
                className={`h-9 px-3 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors ${
                  showGrid
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                <Grid className="w-4 h-4" />
                <span>Bảng câu</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmSubmit(true)}
                className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-xs"
              >
                Nộp bài
              </button>
            </div>
          </div>

          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Question Grid Drawer */}
        {showGrid && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Chọn nhanh câu hỏi</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Đã làm
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Xem lại
                </span>
              </div>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
              {activeExam.questionIds.map((qId, idx) => {
                const isCurrent = idx === activeExam.currentIndex;
                const isAnswered = (activeExam.userAnswers[qId] || []).length > 0;
                const isFlagged = activeExam.flaggedIds.includes(qId);

                let cls =
                  'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent';
                if (isFlagged) {
                  cls = 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-400';
                } else if (isAnswered) {
                  cls = 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-400';
                }
                if (isCurrent) {
                  cls += ' ring-2 ring-blue-600';
                }

                return (
                  <button
                    key={qId}
                    type="button"
                    onClick={() => {
                      updateActiveExam({ currentIndex: idx });
                      setShowGrid(false);
                    }}
                    className={`h-10 rounded-xl border text-sm font-bold transition-all ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {curQ && (
          <QuestionCard
            question={curQ}
            displayIndex={activeExam.currentIndex + 1}
            selectedAnswers={activeExam.userAnswers[curQ.id] || []}
            onSelect={selectOption}
            isFlagged={activeExam.flaggedIds.includes(curQ.id)}
            onToggleFlag={toggleFlag}
            allowTip={false}
          />
        )}

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={activeExam.currentIndex === 0}
            onClick={() => updateActiveExam({ currentIndex: activeExam.currentIndex - 1 })}
            className="flex-1 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold text-sm flex items-center justify-center gap-1 disabled:opacity-40 active:scale-[0.99]"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Câu trước</span>
          </button>

          <button
            type="button"
            disabled={activeExam.currentIndex === activeExam.questionIds.length - 1}
            onClick={() => updateActiveExam({ currentIndex: activeExam.currentIndex + 1 })}
            className="flex-1 h-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-1 disabled:opacity-40 active:scale-[0.99] shadow-sm"
          >
            <span>Câu tiếp theo</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {confirmSubmit && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-6 h-6 text-blue-600 shrink-0" />
                <h3 className="font-extrabold text-lg">Xác nhận nộp bài?</h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Bạn đã trả lời <strong>{answeredCount}/30</strong> câu.
                {answeredCount < 30 && ' Vẫn còn câu chưa trả lời, bạn có chắc chắn muốn nộp bài không?'}
              </p>
              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-sm"
                >
                  Làm tiếp
                </button>
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm"
                >
                  Nộp bài ngay
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 3. EXAM LOBBY
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Thi thử sát hạch Hạng B</h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Cấu trúc chuẩn: 30 câu • 20 phút • Đạt khi đúng ≥ 27/30 và không sai câu điểm liệt
        </p>
      </div>

      <button
        type="button"
        onClick={() => handleBeginExam('random')}
        className="w-full p-5 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between shadow-md hover:opacity-95 active:scale-[0.99] transition-all"
      >
        <div className="flex items-center gap-4 text-left">
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
            <Shuffle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-extrabold text-base sm:text-lg">Thi đề ngẫu nhiên</h2>
            <p className="text-xs sm:text-sm text-blue-100 mt-0.5">
              Bốc ngẫu nhiên 30 câu chuẩn 6 chương + ít nhất 1 câu điểm liệt
            </p>
          </div>
        </div>
        <Play className="w-6 h-6 shrink-0" />
      </button>

      <div className="space-y-3">
        <h2 className="font-extrabold text-base">Bộ {FIXED_EXAM_COUNT} đề cố định</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {Array.from({ length: FIXED_EXAM_COUNT }, (_, i) => i + 1).map((num) => {
            const lastAttempt = examHistory.find((e) => e.mode === 'fixed' && e.examIndex === num);
            return (
              <button
                key={num}
                type="button"
                onClick={() => handleBeginExam('fixed', num)}
                className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-left transition-all active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">Đề số {num}</span>
                  {lastAttempt && (
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        lastAttempt.passed
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {lastAttempt.score}/30
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {lastAttempt ? (lastAttempt.passed ? 'Đã đạt' : 'Chưa đạt') : 'Chưa làm'}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {examHistory.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-base">Lịch sử làm bài gần đây</h2>
            {activeExam && (
              <button
                type="button"
                onClick={clearActiveExam}
                className="text-xs font-semibold text-rose-500 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Hủy bài dở
              </button>
            )}
          </div>
          <div className="space-y-2">
            {examHistory.slice(0, 10).map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  setReviewFilter('all');
                  setReviewResult(item);
                }}
                className="cursor-pointer p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  {item.passed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                  )}
                  <div>
                    <p className="font-bold text-sm">
                      {item.mode === 'fixed' ? `Đề cố định số ${item.examIndex}` : 'Đề ngẫu nhiên'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(item.date).toLocaleString('vi-VN')} • {formatTime(item.durationSeconds)}
                    </p>
                  </div>
                </div>
                <span className="font-extrabold text-sm">
                  {item.score}/{item.total}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
