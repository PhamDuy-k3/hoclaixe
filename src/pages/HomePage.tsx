import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Lightbulb,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { CHAPTERS, type Question } from '../types';
import { loadQuestions, loadTips } from '../utils/dataLoader';

export default function HomePage() {
  const { questionStats, examHistory, activeExam, bookmarkedIds } = useAppStore();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [tipsCount, setTipsCount] = useState(0);

  useEffect(() => {
    Promise.all([loadQuestions(), loadTips()]).then(([qs, tips]) => {
      setQuestions(qs);
      setTipsCount(tips.filter((t) => t.tip.trim()).length);
    });
  }, []);

  const totalQuestions = questions.length || 600;
  const criticalCount = useMemo(() => questions.filter((q) => q.isCritical).length, [questions]);

  const statsValues = Object.values(questionStats);
  const learnedCount = statsValues.filter((s) => s.attempts > 0).length;
  const learnedPct = Math.round((learnedCount / totalQuestions) * 100);
  const totalAttempts = statsValues.reduce((acc, s) => acc + s.attempts, 0);
  const totalCorrect = statsValues.reduce((acc, s) => acc + s.correctCount, 0);
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const wrongCount = statsValues.filter((s) => s.wrongCount > 0 && s.streak === 0).length;
  const passedExams = examHistory.filter((e) => e.passed).length;

  const chapterProgress = useMemo(() => {
    return CHAPTERS.map((ch) => {
      const chQs = questions.filter((q) => q.chapter === ch);
      const done = chQs.filter((q) => (questionStats[q.id]?.attempts || 0) > 0).length;
      return {
        chapter: ch,
        total: chQs.length,
        done,
        pct: chQs.length > 0 ? Math.round((done / chQs.length) * 100) : 0,
      };
    });
  }, [questions, questionStats]);

  return (
    <div className="space-y-6">
      {/* Progress Overview Card */}
      <div className="rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 text-white p-5 sm:p-6 shadow-md space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-blue-50 text-[11px] font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Bộ 600 câu Cục CSGT 2025
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold mt-2 tracking-tight">
              Ôn Thi Sát Hạch Hạng B
            </h1>
            <p className="text-blue-100/90 text-xs sm:text-sm mt-1">
              Lộ trình rõ ràng: Học 60 câu điểm liệt → Ôn 6 chương → Thi thử 30 câu.
            </p>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-blue-100">
            <span>Tiến độ 600 câu</span>
            <span>
              {learnedCount}/{totalQuestions} câu ({learnedPct}%)
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${learnedPct}%` }}
            />
          </div>
        </div>

        {/* 3 Mini Stats */}
        <div className="grid grid-cols-3 gap-2.5 pt-1">
          <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-3">
            <p className="text-[11px] text-blue-100 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> Đã học
            </p>
            <p className="text-lg sm:text-xl font-extrabold mt-0.5">{learnedCount}</p>
          </div>
          <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-3">
            <p className="text-[11px] text-blue-100 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Tỷ lệ đúng
            </p>
            <p className="text-lg sm:text-xl font-extrabold mt-0.5">{accuracy}%</p>
          </div>
          <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-3">
            <p className="text-[11px] text-blue-100 flex items-center gap-1">
              <ClipboardCheck className="w-3.5 h-3.5" /> Đề đã làm
            </p>
            <p className="text-lg sm:text-xl font-extrabold mt-0.5">
              {examHistory.length}
              {examHistory.length > 0 && (
                <span className="text-xs font-medium text-emerald-300 ml-1">({passedExams} đạt)</span>
              )}
            </p>
          </div>
        </div>

        {activeExam && (
          <Link
            to="/thi-thu"
            className="flex items-center justify-between bg-white text-blue-700 font-bold text-sm px-4 py-3 rounded-2xl shadow hover:bg-blue-50 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              Tiếp tục đề thi đang làm ({Object.keys(activeExam.userAnswers).length}/30)
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Primary 2 Cards: Mock Exam & Critical 60 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          to="/thi-thu"
          className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border-2 border-blue-100 dark:border-blue-900/50 hover:border-blue-500 dark:hover:border-blue-500 transition-all shadow-sm flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-slate-900 dark:text-white">Thi thử sát hạch</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                30 câu • 20 phút • Đạt ≥ 27/30
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
        </Link>

        <Link
          to="/on-tap?mode=critical"
          className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border-2 border-orange-100 dark:border-orange-900/50 hover:border-orange-500 dark:hover:border-orange-500 transition-all shadow-sm flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
                {criticalCount} Câu điểm liệt
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Sai 1 câu là trượt • Bắt buộc thuộc
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-orange-500 transition-colors shrink-0" />
        </Link>
      </div>

      {/* Quick Tools */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <Link
          to="/on-tap?mode=wrong"
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-rose-400 transition-colors space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <XCircle className="w-5 h-5 text-rose-500" />
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-300">
              {wrongCount}
            </span>
          </div>
          <p className="font-bold text-sm">Câu hay sai</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Ôn lại câu làm nhầm</p>
        </Link>

        <Link
          to="/hoc-meo"
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 transition-colors space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
              {tipsCount}
            </span>
          </div>
          <p className="font-bold text-sm">Học mẹo</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Flashcard & từ khóa</p>
        </Link>

        <Link
          to="/on-tap?mode=bookmark"
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition-colors space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <Bookmark className="w-5 h-5 text-blue-500" />
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300">
              {bookmarkedIds.length}
            </span>
          </div>
          <p className="font-bold text-sm">Đã đánh dấu</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Câu bạn đã lưu</p>
        </Link>

        <Link
          to="/tim-kiem"
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 transition-colors space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <Search className="w-5 h-5 text-slate-500 dark:text-slate-400" />
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              600
            </span>
          </div>
          <p className="font-bold text-sm">Tìm kiếm</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Tra theo số hoặc chữ</p>
        </Link>
      </div>

      {/* 6 Chapters Progress List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-base sm:text-lg">Ôn tập theo 6 chương</h2>
          <Link to="/on-tap?mode=srs" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
            Lặp lại thông minh →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {chapterProgress.map((item, idx) => (
            <Link
              key={item.chapter}
              to={`/on-tap?mode=${encodeURIComponent(item.chapter)}`}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition-all space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="font-bold text-sm truncate">{item.chapter}</span>
                </div>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                  {item.done}/{item.total}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all"
                  style={{ width: `${item.pct}%` }}
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
