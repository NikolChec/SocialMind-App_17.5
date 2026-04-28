import { Navigate, Route, Routes } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthProvider, useAuth } from './lib/auth';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { RecapPage } from './pages/RecapPage';
import { MissionsPage } from './pages/MissionsPage';
import { HelperPage } from './pages/HelperPage';

function Protected({ children }: { children: JSX.Element }) {
  const { child, loading } = useAuth();
  const { t } = useTranslation();
  if (loading) return <div className="min-h-full grid place-items-center text-slate-500">{t('common.loading')}</div>;
  if (!child) return <Navigate to="/login" replace />;
  return children;
}

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<Protected><Layout /></Protected>}>
          <Route path="/" element={<RecapPage />} />
          <Route path="/missions" element={<MissionsPage />} />
          <Route path="/helper" element={<HelperPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
