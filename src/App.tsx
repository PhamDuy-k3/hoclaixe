import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';

const HomePage = lazy(() => import('./pages/HomePage'));
const ExamPage = lazy(() => import('./pages/ExamPage'));
const StudyPage = lazy(() => import('./pages/StudyPage'));
const TipsPage = lazy(() => import('./pages/TipsPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

function PageLoader() {
  return (
    <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
      Đang tải...
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/thi-thu" element={<ExamPage />} />
            <Route path="/on-tap" element={<StudyPage />} />
            <Route path="/hoc-meo" element={<TipsPage />} />
            <Route path="/tim-kiem" element={<SearchPage />} />
            <Route path="/cai-dat" element={<SettingsPage />} />
          </Route>
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
