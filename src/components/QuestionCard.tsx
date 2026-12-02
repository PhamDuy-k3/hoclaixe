import { useState } from 'react';
import { AlertTriangle, Bookmark, CheckCircle2, Flag, Lightbulb, Maximize2, X, XCircle } from 'lucide-react';
import type { Question, QuestionTip } from '../types';
import { arraysEqual, getImageUrl } from '../utils/dataLoader';

interface QuestionCardProps {
  question: Question;
  selectedAnswers: number[];
  onSelect: (optionNum: number) => void;
  showResult?: boolean;
  isFlagged?: boolean;
  onToggleFlag?: () => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  tip?: QuestionTip | null;
  explanation?: string | null;
  allowTip?: boolean;
  displayIndex?: number;
}

export default function QuestionCard({
  question,
  selectedAnswers,
  onSelect,
  showResult = false,
  isFlagged = false,
  onToggleFlag,
  isBookmarked = false,
  onToggleBookmark,
  tip,
  explanation,
  allowTip = true,
  displayIndex,
}: QuestionCardProps) {
  const [showTip, setShowTip] = useState(false);
  const [zoomImg, setZoomImg] = useState(false);
  const imgUrl = getImageUrl(question.image);
  const isWrongSelection = showResult && selectedAnswers.length > 0 && !arraysEqual(selectedAnswers, question.answer);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-4 sm:p-6 space-y-4">
      {/* Header badges */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="inline-flex items-center px-2.5 py-1 rounded-xl text-xs font-extrabold bg-blue-600 text-white shadow-xs">
            {displayIndex !== undefined ? `Câu ${displayIndex}` : `Câu ${question.id}`}
          </span>
          {displayIndex !== undefined && (
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
              (#{question.id})
            </span>
          )}
          <span className="inline-flex items-center px-2.5 py-1 rounded-xl text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {question.chapter}
          </span>
          {question.isCritical && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60">
              <AlertTriangle className="w-3.5 h-3.5" />
              Điểm liệt
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onToggleFlag && (
            <button
              type="button"
              onClick={onToggleFlag}
              className={`h-9 px-2.5 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-1 ${
                isFlagged
                  ? 'bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              title="Đánh dấu xem lại"
            >
              <Flag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isFlagged ? 'Đã đánh dấu' : 'Xem lại'}</span>
            </button>
          )}
          {onToggleBookmark && (
            <button
              type="button"
              onClick={onToggleBookmark}
              className={`h-9 w-9 rounded-xl border flex items-center justify-center transition-colors ${
                isBookmarked
                  ? 'bg-blue-50 border-blue-300 text-blue-600 dark:bg-blue-950 dark:border-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              title={isBookmarked ? 'Bỏ lưu câu hỏi' : 'Lưu câu hỏi'}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Question text */}
      <h2 className="text-base sm:text-[17px] font-bold leading-relaxed text-slate-900 dark:text-slate-50">
        {question.question}
      </h2>

      {/* Image if available */}
      {imgUrl && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setZoomImg(true)}
            className="group relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white p-2 max-w-full hover:border-blue-400 transition-colors shadow-xs"
            title="Chạm để phóng to ảnh"
          >
            <img
              src={imgUrl}
              alt={`Hình minh họa câu ${question.id}`}
              loading="lazy"
              className="max-h-64 w-auto object-contain mx-auto rounded-lg"
            />
            <span className="absolute bottom-2 right-2 bg-slate-900/70 text-white text-[11px] font-medium px-2 py-1 rounded-lg flex items-center gap-1 opacity-85 group-hover:opacity-100">
              <Maximize2 className="w-3 h-3" /> Phóng to
            </span>
          </button>
        </div>
      )}

      {/* Zoom modal */}
      {zoomImg && imgUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setZoomImg(false)}
        >
          <button
            type="button"
            onClick={() => setZoomImg(false)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25"
            aria-label="Đóng ảnh"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={imgUrl}
            alt={`Phóng to hình câu ${question.id}`}
            className="max-w-full max-h-[88vh] object-contain rounded-2xl bg-white p-2 shadow-2xl"
          />
        </div>
      )}

      {/* Options */}
      <div className="space-y-2.5 pt-1">
        {question.options.map((optText, idx) => {
          const optNum = idx + 1;
          const cleanText = optText.replace(/^\d+\.\s*/, '');
          const isSelected = selectedAnswers.includes(optNum);
          const isCorrectOpt = question.answer.includes(optNum);

          let cardClass =
            'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 hover:border-blue-300 dark:hover:border-slate-600 text-slate-800 dark:text-slate-200';
          let badgeClass =
            'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700';

          if (showResult) {
            if (isCorrectOpt) {
              cardClass =
                'border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-medium';
              badgeClass = 'bg-emerald-600 text-white border-emerald-600';
            } else if (isSelected && !isCorrectOpt) {
              cardClass =
                'border-rose-500 bg-rose-50/90 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
              badgeClass = 'bg-rose-600 text-white border-rose-600';
            } else {
              cardClass =
                'border-slate-200/70 dark:border-slate-800/70 bg-white dark:bg-slate-900/30 text-slate-400 dark:text-slate-500';
              badgeClass =
                'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700';
            }
          } else if (isSelected) {
            cardClass =
              'border-blue-600 bg-blue-50/90 dark:bg-blue-950/50 text-blue-950 dark:text-blue-50 shadow-xs';
            badgeClass = 'bg-blue-600 text-white border-blue-600';
          }

          return (
            <button
              key={optNum}
              type="button"
              disabled={showResult}
              onClick={() => onSelect(optNum)}
              className={`w-full text-left min-h-[54px] px-3.5 py-3 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 active:scale-[0.995] ${cardClass}`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 transition-colors ${badgeClass}`}
                >
                  {optNum}
                </span>
                <span className="text-sm sm:text-[15px] leading-relaxed">{cleanText}</span>
              </div>
              {showResult && isCorrectOpt && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              {showResult && isSelected && !isCorrectOpt && (
                <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Answer Explanation */}
      {showResult && explanation && (
        <div
          className={`p-4 rounded-2xl border space-y-1.5 ${
            isWrongSelection
              ? 'bg-rose-50/90 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800/70 text-rose-950 dark:text-rose-100'
              : 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70 text-emerald-950 dark:text-emerald-100'
          }`}
        >
          <p
            className={`text-xs font-extrabold uppercase tracking-wide flex items-center gap-1.5 ${
              isWrongSelection ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'
            }`}
          >
            <span
              className={`w-1 h-3.5 rounded-full inline-block ${
                isWrongSelection ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
            />
            {isWrongSelection ? 'Giải thích vì sao sai & đáp án đúng' : 'Giải thích đáp án'}
          </p>
          <p className="text-xs sm:text-sm leading-relaxed font-medium">{explanation}</p>
        </div>
      )}

      {/* Tip toggle */}
      {allowTip && tip && tip.tip && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowTip((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-950 transition-colors"
          >
            <Lightbulb className="w-4 h-4" />
            <span>{showTip ? 'Ẩn mẹo ghi nhớ' : 'Xem mẹo ghi nhớ'}</span>
          </button>

          {showTip && (
            <div className="mt-2.5 p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-sm text-amber-950 dark:text-amber-100 space-y-1.5">
              <p className="font-semibold leading-relaxed">{tip.tip}</p>
              <p className="text-[11px] text-amber-700/85 dark:text-amber-400/80">
                Mẹo chỉ hỗ trợ ghi nhớ, không đảm bảo đúng 100%, hãy hiểu luật khi tham gia giao thông.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
