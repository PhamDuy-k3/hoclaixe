import { useRef, useState } from 'react';
import { Download, Monitor, Moon, Sun, Trash2, Upload } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import type { ThemeMode } from '../types';

export default function SettingsPage() {
  const { theme, setTheme, exportProgress, importProgress, resetAllProgress } = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExport = () => {
    const data = exportProgress();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gplx-b-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ type: 'ok', text: 'Đã xuất file tiến độ học thành công.' });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importProgress(String(reader.result || ''));
      if (res.ok) {
        setMessage({ type: 'ok', text: 'Đã khôi phục tiến độ học thành công!' });
      } else {
        setMessage({ type: 'err', text: res.error || 'Lỗi nhập file.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    resetAllProgress();
    setConfirmReset(false);
    setMessage({ type: 'ok', text: 'Đã xóa toàn bộ tiến độ học tập.' });
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold">Cài đặt & Sao lưu</h1>

      {message && (
        <div
          className={`p-3.5 rounded-xl text-sm font-medium border ${
            message.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-700 dark:text-emerald-200'
              : 'bg-red-50 border-red-300 text-red-800 dark:bg-red-950/50 dark:border-red-700 dark:text-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Theme */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <h2 className="font-bold text-base">Giao diện</h2>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'system', label: 'Hệ thống', icon: Monitor },
              { key: 'light', label: 'Sáng', icon: Sun },
              { key: 'dark', label: 'Tối', icon: Moon },
            ] as { key: ThemeMode; label: string; icon: typeof Sun }[]
          ).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTheme(key)}
              className={`py-3 px-3 rounded-xl border-2 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                theme === key
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Backup / Restore */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <h2 className="font-bold text-base">Chuyển thiết bị (Xuất / Nhập tiến độ)</h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Dữ liệu được lưu trên trình duyệt. Xuất ra file JSON để chuyển sang điện thoại hoặc máy tính khác.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Xuất tiến độ (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-12 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            <Upload className="w-4 h-4" />
            <span>Nhập tiến độ (.json)</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-red-200 dark:border-red-900/60 p-4 space-y-3">
        <h2 className="font-bold text-base text-red-600 dark:text-red-400">Xóa dữ liệu</h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Xóa toàn bộ lịch sử thi thử, câu hay sai, đánh dấu và thống kê học tập.
        </p>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="h-11 px-4 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/60 dark:hover:bg-red-950 text-red-600 dark:text-red-400 font-semibold text-sm inline-flex items-center gap-2 border border-red-200 dark:border-red-800"
        >
          <Trash2 className="w-4 h-4" />
          <span>Xóa toàn bộ tiến độ</span>
        </button>
      </div>

      {confirmReset && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
            <h3 className="font-bold text-lg text-red-600 dark:text-red-400">Xác nhận xóa toàn bộ tiến độ?</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Hành động này không thể hoàn tác. Bạn nên xuất file sao lưu trước khi xóa nếu cần.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-sm"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-bold text-sm"
              >
                Xóa ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
