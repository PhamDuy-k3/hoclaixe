import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle,
  ClipboardCheck,
  Flame,
  Lightbulb,
  Search,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { loadQuestions } from '../utils/dataLoader';

export default function HomePage() {
  const { questionStats, examHistory, activeExam, bookmarkedIds } = useAppStore();
  const [totalQuestions, setTotalQuestions] = useState(600);
  const [criticalCount, setCriticalCount] = useState(0);

  useEffect(() => {
    loadQuestions().then((qs) => {
      setTotalQuestions(qs.length);
      setCriticalCount(qs.filter((q) => q.isCritical).length);
    });
  }, []);

  const statsValues = Object.values(questionStats);
  const learnedCount = statsValues.filter((s) => s.attempts > 0).length;
  const totalAttempts = statsValues.reduce((acc, s) => acc + s.attempts, 0);
  const totalCorrect = statsValues.reduce((acc, s) => acc + s.correctCount, 0);
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const wrongCount = statsValues.filter((s) => s.wrongCount > 0 && s.streak === 0).length;
  const passedExams = examHistory.filter((e) => e.passed).length;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-5 sm:p-6 shadow-md">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-blue-100 text-xs sm:text-sm font-medium">Bộ 600 câu hỏi Cục CSGT 2025</p>
            <h1 className="text-xl sm:text-2xl font-extrabold mt-1">Ôn Thi Giấy Phép Lái Xe Hạng B</h1>
            <p className="text-blue-100/90 text-sm mt-1.5">
              Học nhanh, thi thử chuẩn 30 câu / 20 phút, hoạt động mượt cả khi offline.
            </p>
          </div>
          <Award className="w-10 h-10 text-yellow-300 shrink-0 hidden sm:block" />
        </div>

        {activeExam && (
          <Link
            to="/thi-thu"
            className="mt-4 inline-flex items-center gap-2 bg-white text-blue-700 font-bold text-sm px-4 py-2.5 rounded-xl shadow hover:bg-blue-50 transition-colors"
          >
            <Flame className="w-4 h-4 text-orange-500" />
            <span>Tiếp tục bài thi đang làm ({Object.keys(activeExam.userAnswers).length}/30)</span>
          </Link>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <BookOpen className="w-4 h-4 text-blue-500" />
            <span>Đã học</span>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold mt-1">
            {learnedCount}
            <span className="text-xs font-normal text-slate-400">/{totalQuestions}</span>
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <span>Tỷ lệ đúng</span>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold mt-1">{accuracy}%</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <ClipboardCheck className="w-4 h-4 text-indigo-500" />
            <span>Số đề đã làm</span>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold mt-1">
            {examHistory.length}
            {examHistory.length > 0 && (
              <span className="text-xs font-normal text-emerald-600 dark:text-emerald-400 ml-1">
                ({passedExams} đạt)
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Entry Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          to="/thi-thu"
          className="flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-all shadow-sm active:scale-[0.99]"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-base">Thi thử sát hạch</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              30 câu / 20 phút • Đạt từ 27/30 • Có đề cố định & ngẫu nhiên
            </p>
          </div>
        </Link>

        <Link
          to="/on-tap"
          className="flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 transition-all shadow-sm active:scale-[0.99]"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-base">Học theo chương</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              6 chương chuẩn • Lặp lại ngắt quãng • Đánh dấu ({bookmarkedIds.length})
            </p>
          </div>
        </Link>

        <Link
          to="/on-tap?mode=wrong"
          className="flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-400 dark:hover:border-red-600 transition-all shadow-sm active:scale-[0.99]"
        >
          <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
            <XCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-base">Câu hay sai ({wrongCount})</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tự động lưu câu trả lời sai để ôn tập lại ưu tiên
            </p>
          </div>
        </Link>

        <Link
          to="/on-tap?mode=critical"
          className="flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-400 dark:hover:border-orange-600 transition-all shadow-sm active:scale-[0.99]"
        >
          <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-base">
              Câu điểm liệt {criticalCount > 0 ? `(${criticalCount})` : ''}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {criticalCount > 0
                ? 'Nhóm câu mất an toàn nghiêm trọng — sai là trượt'
                : 'Chưa đánh dấu trong PDF 2025 (xem errors.txt)'}
            </p>
          </div>
        </Link>

        <Link
          to="/hoc-meo"
          className="flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-600 transition-all shadow-sm active:scale-[0.99]"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Lightbulb className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-base">Học mẹo ghi nhớ</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Flashcard, từ khóa, quy luật & kiểm tra mẹo theo chương
            </p>
          </div>
        </Link>

        <Link
          to="/tim-kiem"
          className="flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition-all shadow-sm active:scale-[0.99]"
        >
          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-base">Tìm kiếm câu hỏi</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tra cứu nhanh theo số câu (1–600) hoặc từ khóa
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
