import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  ClipboardCheck,
  Home,
  Lightbulb,
  Monitor,
  Moon,
  Search,
  Settings,
  Sun,
} from 'lucide-react';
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

  const checkActive = (to: string) => {
    if (to === '/on-tap?mode=critical') return isCriticalActive;
    if (to === '/on-tap') return location.pathname === '/on-tap' && !isCriticalActive;
    if (to === '/') return location.pathname === '/';
    return location.pathname.startsWith(to);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-3">
          <NavLink to="/" className="flex items-center gap-2.5 font-extrabold text-base sm:text-lg tracking-tight">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-sm font-black shadow-sm">
              B
            </span>
            <div className="leading-tight">
              <span className="text-slate-900 dark:text-white">GPLX Hạng B</span>
              <span className="hidden sm:block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                600 câu hỏi chuẩn 2025
              </span>
            </div>
          </NavLink>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 dark:bg-slate-800/70 p-1 rounded-2xl">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = checkActive(to);
              const isCrit = to === '/on-tap?mode=critical';
              return (
                <NavLink
                  key={to}
                  to={to}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    active
                      ? isCrit
                        ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={cycleTheme}
              title={`Giao diện: ${theme === 'system' ? 'Hệ thống' : theme === 'dark' ? 'Tối' : 'Sáng'}`}
              className="h-9 px-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 text-xs font-semibold"
            >
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-blue-400" />
              ) : theme === 'light' ? (
                <Sun className="w-4 h-4 text-amber-500" />
              ) : (
                <Monitor className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {theme === 'system' ? 'Hệ thống' : theme === 'dark' ? 'Tối' : 'Sáng'}
              </span>
            </button>
            <NavLink
              to="/cai-dat"
              title="Cài đặt & Sao lưu"
              className={({ isActive }) =>
                `h-9 w-9 rounded-xl flex items-center justify-center transition-colors ${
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
      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-5 pt-4 sm:pt-6 pb-24 md:pb-10">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 pb-safe">
        <div className="grid grid-cols-6 h-16 px-1">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = checkActive(to);
            const isCrit = to === '/on-tap?mode=critical';
            return (
              <NavLink
                key={to}
                to={to}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl mx-0.5 my-1 text-[10px] font-semibold transition-all ${
                  active
                    ? isCrit
                      ? 'text-orange-600 dark:text-orange-400 bg-orange-50/80 dark:bg-orange-950/40'
                      : 'text-blue-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/40'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="truncate max-w-full px-0.5">{label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
