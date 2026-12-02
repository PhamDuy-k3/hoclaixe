import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AlertTriangle, BookOpen, ClipboardCheck, Home, Lightbulb, Moon, Search, Settings, Sun } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export default function Layout() {
  const { theme, setTheme } = useAppStore();
  const location = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    const apply = (isDark: boolean) => {
      root.classList.toggle('dark', isDark);
    };

    if (theme === 'dark') {
      apply(true);
    } else if (theme === 'light') {
      apply(false);
    } else {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      apply(mq.matches);
      const handler = (e: MediaQueryListEvent) => apply(e.matches);
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [theme]);

  const cycleTheme = () => {
    const next = theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system';
    setTheme(next);
  };

  const navItems = [
    { to: '/', label: 'Trang chủ', icon: Home },
    { to: '/thi-thu', label: 'Thi thử', icon: ClipboardCheck },
    { to: '/on-tap', label: 'Ôn tập', icon: BookOpen },
    { to: '/on-tap?mode=critical', label: 'Câu liệt', icon: AlertTriangle },
    { to: '/hoc-meo', label: 'Học mẹo', icon: Lightbulb },
    { to: '/tim-kiem', label: 'Tìm kiếm', icon: Search },
  ];

  const isCriticalActive =
    location.pathname === '/on-tap' && new URLSearchParams(location.search).get('mode') === 'critical';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2 font-bold text-base sm:text-lg text-blue-600 dark:text-blue-400">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white text-sm font-extrabold">
              B
            </span>
            <span>Ôn Thi GPLX Hạng B</span>
          </NavLink>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={cycleTheme}
              title={`Giao diện: ${theme === 'system' ? 'Theo hệ thống' : theme === 'dark' ? 'Tối' : 'Sáng'}`}
              className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 text-xs font-medium"
            >
              {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span className="hidden sm:inline">
                {theme === 'system' ? 'Hệ thống' : theme === 'dark' ? 'Tối' : 'Sáng'}
              </span>
            </button>
            <NavLink
              to="/cai-dat"
              title="Cài đặt & Sao lưu"
              className={({ isActive }) =>
                `p-2.5 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              <Settings className="w-4 h-4" />
            </NavLink>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-4 pt-4 pb-24">
        <Outlet />
      </main>

      {/* Bottom Mobile-First Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 pb-safe">
        <div className="max-w-4xl mx-auto grid grid-cols-6 h-16">
          {navItems.map(({ to, label, icon: Icon }) => {
            const isActive =
              to === '/on-tap?mode=critical'
                ? isCriticalActive
                : to === '/on-tap'
                  ? location.pathname === '/on-tap' && !isCriticalActive
                  : to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(to);

            return (
              <NavLink
                key={to}
                to={to}
                className={`flex flex-col items-center justify-center gap-1 text-[10px] sm:text-[11px] font-medium transition-colors ${
                  isActive
                    ? to === '/on-tap?mode=critical'
                      ? 'text-orange-600 dark:text-orange-400'
                      : 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
