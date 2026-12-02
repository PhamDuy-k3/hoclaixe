import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import QuestionCard from '../components/QuestionCard';
import { useAppStore } from '../store/useAppStore';
import type { Question, QuestionTip } from '../types';
import { loadExplanations, loadQuestions, loadTips } from '../utils/dataLoader';

function normalizeVi(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const SUGGESTIONS = ['nồng độ cồn', 'tốc độ tối đa', 'vòng xuyến', 'khoảng cách', 'đèn chiếu gần', 'hạng B'];

export default function SearchPage() {
  const { bookmarkedIds, toggleBookmark } = useAppStore();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [tipsMap, setTipsMap] = useState<Map<number, QuestionTip>>(new Map());
  const [explanationsMap, setExplanationsMap] = useState<Map<number, string>>(new Map());
  const [query, setQuery] = useState('');
  const [showAnswers, setShowAnswers] = useState(true);

  useEffect(() => {
    Promise.all([loadQuestions(), loadTips(), loadExplanations()]).then(([qs, tips, exps]) => {
      setQuestions(qs);
      setTipsMap(new Map(tips.map((t) => [t.id, t])));
      setExplanationsMap(new Map(exps.map((e) => [e.id, e.explanation])));
    });
  }, []);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    const numMatch = q.match(/^(?:câu\s*)?(\d+)$/i);
    if (numMatch) {
      const id = parseInt(numMatch[1], 10);
      return questions.filter((item) => item.id === id || String(item.id).includes(numMatch[1])).slice(0, 30);
    }
    const normQ = normalizeVi(q);
    return questions
      .filter(
        (item) =>
          normalizeVi(item.question).includes(normQ) ||
          item.options.some((o) => normalizeVi(o).includes(normQ))
      )
      .slice(0, 30);
  }, [query, questions]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Tìm kiếm câu hỏi</h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Nhập số câu (vd: 36, 486) hoặc từ khóa bất kỳ
        </p>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm câu hỏi hoặc số câu..."
            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowAnswers((v) => !v)}
          className={`px-3.5 rounded-2xl border text-xs sm:text-sm font-bold shrink-0 transition-colors ${
            showAnswers
              ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950 dark:border-emerald-700 dark:text-emerald-300'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          {showAnswers ? 'Hiện đáp án' : 'Ẩn đáp án'}
        </button>
      </div>

      {!query.trim() && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Gợi ý tìm nhanh:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQuery(s)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-blue-400"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {query.trim() && (
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Tìm thấy {results.length} kết quả {results.length === 30 ? '(hiển thị tối đa 30)' : ''}
        </p>
      )}

      <div className="space-y-4">
        {results.map((q) => (
          <QuestionCard
            key={q.id}
            question={q}
            selectedAnswers={[]}
            onSelect={() => {}}
            showResult={showAnswers}
            isBookmarked={bookmarkedIds.includes(q.id)}
            onToggleBookmark={() => toggleBookmark(q.id)}
            tip={tipsMap.get(q.id) || null}
            explanation={explanationsMap.get(q.id) || null}
            allowTip
          />
        ))}
      </div>
    </div>
  );
}
