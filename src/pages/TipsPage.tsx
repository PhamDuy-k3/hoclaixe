import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Lightbulb,
  List,
  RotateCw,
  Search,
  Sparkles,
} from 'lucide-react';
import QuestionCard from '../components/QuestionCard';
import { useAppStore } from '../store/useAppStore';
import { CHAPTERS, type Chapter, type Question, type QuestionTip } from '../types';
import { arraysEqual, getImageUrl, loadQuestions, loadTips } from '../utils/dataLoader';

type ViewMode = 'list' | 'flashcard' | 'quiz';

function normalizeVi(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const TIP_TYPE_LABEL: Record<string, string> = {
  keyword: 'Từ khóa',
  pattern: 'Quy luật',
  'memory-rhyme': 'Vần / Ghi nhớ nhanh',
};

export default function TipsPage() {
  const { recordAnswer, bookmarkedIds, toggleBookmark } = useAppStore();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [tipsMap, setTipsMap] = useState<Map<number, QuestionTip>>(new Map());
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [chapter, setChapter] = useState<'all' | Chapter>('all');
  const [query, setQuery] = useState('');

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number[]>([]);
  const [quizRevealed, setQuizRevealed] = useState(false);

  useEffect(() => {
    Promise.all([loadQuestions(), loadTips()]).then(([qs, tips]) => {
      setQuestions(qs);
      setTipsMap(new Map(tips.map((t) => [t.id, t])));
      setLoading(false);
    });
  }, []);

  const tipItems = useMemo(() => {
    const nq = normalizeVi(query.trim());
    return questions
      .map((q) => ({ q, tip: tipsMap.get(q.id) }))
      .filter((item): item is { q: Question; tip: QuestionTip } => Boolean(item.tip && item.tip.tip.trim()))
      .filter(({ q }) => (chapter === 'all' ? true : q.chapter === chapter))
      .filter(({ q, tip }) => {
        if (!nq) return true;
        return (
          String(q.id) === query.trim() ||
          normalizeVi(q.question).includes(nq) ||
          normalizeVi(tip.tip).includes(nq)
        );
      });
  }, [questions, tipsMap, chapter, query]);

  useEffect(() => {
    setCardIdx(0);
    setFlipped(false);
    setQuizIdx(0);
    setQuizSelected([]);
    setQuizRevealed(false);
  }, [chapter, query, viewMode]);

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Đang tải dữ liệu mẹo...</div>;
  }

  const curCard = tipItems[cardIdx];
  const curQuiz = tipItems[quizIdx];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          <span>Học mẹo ghi nhớ</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Tổng hợp {tipItems.length} câu có mẹo/quy luật rõ ràng
        </p>
      </div>

      {/* Fixed Disclaimer Banner */}
      <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 flex items-start gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="font-medium">
          Mẹo chỉ hỗ trợ ghi nhớ, không đảm bảo đúng 100%, hãy hiểu luật khi tham gia giao thông.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { key: 'list', label: 'Danh sách', icon: List },
          { key: 'flashcard', label: 'Flashcard', icon: Layers },
          { key: 'quiz', label: 'Kiểm tra mẹo', icon: Sparkles },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setViewMode(key as ViewMode)}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 border transition-colors ${
              viewMode === key
                ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Search & Chapter Filter */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm mẹo theo từ khóa hoặc số câu..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 thin-scrollbar">
          {['all', ...CHAPTERS].map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setChapter(ch as 'all' | Chapter)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                chapter === ch
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {ch === 'all' ? 'Tất cả chương' : ch}
            </button>
          ))}
        </div>
      </div>

      {tipItems.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
          Không tìm thấy mẹo phù hợp.
        </div>
      ) : viewMode === 'list' ? (
        <div className="space-y-3">
          {tipItems.slice(0, 80).map(({ q, tip }) => (
            <div
              key={q.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    Câu {q.id}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{q.chapter}</span>
                </div>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  {TIP_TYPE_LABEL[tip.tipType] || tip.tipType}
                </span>
              </div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{q.question}</p>
              {q.image && (
                <img
                  src={getImageUrl(q.image) || ''}
                  alt={`Hình minh họa câu ${q.id}`}
                  loading="lazy"
                  className="max-h-44 w-auto object-contain rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-1"
                />
              )}
              <div className="space-y-1.5">
                {q.options.map((opt, idx) => {
                  const isCorrect = q.answer.includes(idx + 1);
                  return (
                    <div
                      key={idx}
                      className={`px-3 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-2 border ${
                        isCorrect
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 font-semibold'
                          : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <span>{opt}</span>
                      {isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 text-sm text-amber-950 dark:text-amber-200 font-semibold">
                Mẹo: {tip.tip}
              </div>
            </div>
          ))}
          {tipItems.length > 80 && (
            <p className="text-center text-xs text-slate-500">
              Đang hiển thị 80/{tipItems.length} câu. Hãy lọc theo chương hoặc tìm kiếm để xem thêm.
            </p>
          )}
        </div>
      ) : viewMode === 'flashcard' && curCard ? (
        <div className="space-y-4">
          <div className="text-center text-xs font-semibold text-slate-500">
            Thẻ {cardIdx + 1} / {tipItems.length} • Chạm vào thẻ để lật
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[280px] text-left bg-white dark:bg-slate-900 rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4 active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                Câu {curCard.q.id} • {curCard.q.chapter}
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5" /> {flipped ? 'Mặt sau' : 'Mặt trước'}
              </span>
            </div>

            {!flipped ? (
              <div className="space-y-3 my-auto">
                <p className="text-base sm:text-lg font-bold leading-relaxed">{curCard.q.question}</p>
                {curCard.q.image && (
                  <img
                    src={getImageUrl(curCard.q.image) || ''}
                    alt={`Hình câu ${curCard.q.id}`}
                    loading="lazy"
                    className="max-h-44 mx-auto rounded-lg bg-white p-1"
                  />
                )}
              </div>
            ) : (
              <div className="space-y-3 my-auto">
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200">
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-600 dark:text-amber-400 mb-1">
                    Mẹo ghi nhớ
                  </p>
                  <p className="text-base font-bold">{curCard.tip.tip}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">
                  <p className="text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400 mb-1">
                    Đáp án đúng
                  </p>
                  <p className="text-sm font-semibold">
                    {curCard.q.answer.map((a) => curCard.q.options[a - 1]).join(' | ')}
                  </p>
                </div>
              </div>
            )}

            <p className="text-center text-xs text-slate-400">
              {flipped ? 'Chạm để quay lại câu hỏi' : 'Chạm để xem đáp án & mẹo'}
            </p>
          </button>

          <div className="flex gap-3">
            <button
              type="button"
              disabled={cardIdx === 0}
              onClick={() => {
                setCardIdx((i) => i - 1);
                setFlipped(false);
              }}
              className="flex-1 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-semibold text-sm flex items-center justify-center gap-1 disabled:opacity-40"
            >
              <ChevronLeft className="w-5 h-5" /> Thẻ trước
            </button>
            <button
              type="button"
              disabled={cardIdx >= tipItems.length - 1}
              onClick={() => {
                setCardIdx((i) => i + 1);
                setFlipped(false);
              }}
              className="flex-1 h-12 rounded-xl bg-blue-600 text-white font-semibold text-sm flex items-center justify-center gap-1 disabled:opacity-40"
            >
              Thẻ tiếp <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      ) : viewMode === 'quiz' && curQuiz ? (
        <div className="space-y-4">
          <div className="text-xs font-semibold text-slate-500 px-1">
            Câu kiểm tra {quizIdx + 1} / {tipItems.length}
          </div>

          <QuestionCard
            question={curQuiz.q}
            selectedAnswers={quizSelected}
            onSelect={(optNum) => {
              if (quizRevealed) return;
              setQuizSelected([optNum]);
              setQuizRevealed(true);
              recordAnswer(curQuiz.q.id, arraysEqual([optNum], curQuiz.q.answer));
            }}
            showResult={quizRevealed}
            isBookmarked={bookmarkedIds.includes(curQuiz.q.id)}
            onToggleBookmark={() => toggleBookmark(curQuiz.q.id)}
            tip={curQuiz.tip}
            allowTip
          />

          <div className="flex gap-3">
            <button
              type="button"
              disabled={quizIdx === 0}
              onClick={() => {
                setQuizIdx((i) => i - 1);
                setQuizSelected([]);
                setQuizRevealed(false);
              }}
              className="flex-1 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-semibold text-sm flex items-center justify-center gap-1 disabled:opacity-40"
            >
              <ChevronLeft className="w-5 h-5" /> Câu trước
            </button>
            <button
              type="button"
              disabled={quizIdx >= tipItems.length - 1}
              onClick={() => {
                setQuizIdx((i) => i + 1);
                setQuizSelected([]);
                setQuizRevealed(false);
              }}
              className="flex-1 h-12 rounded-xl bg-blue-600 text-white font-semibold text-sm flex items-center justify-center gap-1 disabled:opacity-40"
            >
              Câu tiếp <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
