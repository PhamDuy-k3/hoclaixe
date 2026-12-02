import { useState } from 'react';
import { Bookmark, CheckCircle2, Flag, Lightbulb, XCircle } from 'lucide-react';
import type { Question, QuestionTip } from '../types';
import { getImageUrl } from '../utils/dataLoader';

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
  allowTip = true,
  displayIndex,
}: QuestionCardProps) {
  const [showTip, setShowTip] = useState(false);
  const [zoomImg, setZoomImg] = useState(false);
  const imgUrl = getImageUrl(question.image);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5 space-y-4">
      {/* Header badges */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            {displayIndex !== undefined ? `Câu ${displayIndex} (#${question.id})` : `Câu ${question.id}`}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {question.chapter}
          </span>
          {question.isCritical && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
              Điểm liệt
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onToggleFlag && (
            <button
              type="button"
              onClick={onToggleFlag}
              className={`p-2 rounded-xl border text-xs font-medium transition-colors flex items-center gap-1 ${
                isFlagged
                  ? 'bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              title="Đánh dấu xem lại"
            >
              <Flag className="w-4 h-4" />
            </button>
          )}
          {onToggleBookmark && (
            <button
              type="button"
              onClick={onToggleBookmark}
              className={`p-2 rounded-xl border text-xs font-medium transition-colors ${
                isBookmarked
                  ? 'bg-blue-50 border-blue-300 text-blue-600 dark:bg-blue-950 dark:border-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              title="Lưu câu hỏi"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Question text */}
      <h2 className="text-base sm:text-lg font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
        {question.question}
      </h2>

      {/* Image if available */}
      {imgUrl && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setZoomImg(true)}
            className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white p-1 max-w-full hover:opacity-95 transition-opacity"
            title="Chạm để phóng to ảnh"
          >
            <img
              src={imgUrl}
              alt={`Hình minh họa câu ${question.id}`}
              loading="lazy"
              className="max-h-64 w-auto object-contain mx-auto"
            />
          </button>
        </div>
      )}

      {/* Zoom modal */}
      {zoomImg && imgUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setZoomImg(false)}
        >
          <img
            src={imgUrl}
            alt={`Phóng to hình câu ${question.id}`}
            className="max-w-full max-h-[90vh] object-contain rounded-xl bg-white p-2"
          />
        </div>
      )}

      {/* Options */}
      <div className="space-y-2.5">
        {question.options.map((optText, idx) => {
          const optNum = idx + 1;
          const isSelected = selectedAnswers.includes(optNum);
          const isCorrectOpt = question.answer.includes(optNum);

          let styleClass =
            'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200';

          if (showResult) {
            if (isCorrectOpt) {
              styleClass =
                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-medium';
            } else if (isSelected && !isCorrectOpt) {
              styleClass =
                'border-red-500 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-200';
            } else {
              styleClass =
                'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 opacity-75';
            }
          } else if (isSelected) {
            styleClass =
              'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-100 ring-1 ring-blue-600';
          }

          return (
            <button
              key={optNum}
              type="button"
              disabled={showResult}
              onClick={() => onSelect(optNum)}
              className={`w-full text-left min-h-[52px] px-4 py-3 rounded-xl border-2 transition-all flex items-center justify-between gap-3 active:scale-[0.99] ${styleClass}`}
            >
              <span className="text-sm sm:text-base leading-snug">{optText}</span>
              {showResult && isCorrectOpt && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              {showResult && isSelected && !isCorrectOpt && (
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tip toggle */}
      {allowTip && tip && tip.tip && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowTip((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-600 dark:text-amber-400 hover:underline py-1"
          >
            <Lightbulb className="w-4 h-4" />
            <span>{showTip ? 'Ẩn mẹo ghi nhớ' : 'Xem mẹo ghi nhớ'}</span>
          </button>

          {showTip && (
            <div className="mt-2 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-sm text-amber-950 dark:text-amber-200 space-y-1">
              <p className="font-medium">{tip.tip}</p>
              <p className="text-[11px] text-amber-700/80 dark:text-amber-400/80">
                Mẹo chỉ hỗ trợ ghi nhớ, không đảm bảo đúng 100%, hãy hiểu luật khi tham gia giao thông.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
