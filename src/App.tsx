import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { HelperPage } from './pages/HelperPage';
import { OnboardingQuestionnairePage } from './pages/OnboardingQuestionnairePage';
import { StudentProfileSummaryPage } from './pages/StudentProfileSummaryPage';
import { AppGuidePage } from './pages/AppGuidePage';
import { HomePage } from './pages/HomePage';
import { PracticePage } from './pages/PracticePage';
import { PracticeFeedbackPage } from './pages/PracticeFeedbackPage';
import { ProgressPage } from './pages/ProgressPage';

function Gate({ children, requireOnboarded }: { children: JSX.Element; requireOnboarded?: boolean }) {
  const { student, loading } = useAuth();
  if (loading) return <div className="min-h-full grid place-items-center text-slate-500">Loading…</div>;
  if (!student) return <Navigate to="/login" replace />;
  if (requireOnboarded) {
    if (!student.questionnaireCompleted) return <Navigate to="/onboarding" replace />;
    if (!student.guideSeen) return <Navigate to="/guide" replace />;
  }
  return children;
}

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* Onboarding flow — full-screen, no bottom nav. */}
        <Route path="/onboarding" element={<Gate><OnboardingQuestionnairePage /></Gate>} />
        <Route path="/profile-summary" element={<Gate><StudentProfileSummaryPage /></Gate>} />
        <Route path="/guide" element={<Gate><AppGuidePage /></Gate>} />

        {/* Practice feedback — full-screen (no bottom nav) so the celebration moment isn't crowded. */}
        <Route path="/practice/feedback" element={<Gate requireOnboarded><PracticeFeedbackPage /></Gate>} />

        {/* Main app — bottom nav. */}
        <Route element={<Gate requireOnboarded><Layout /></Gate>}>
          <Route path="/" element={<HomePage />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/helper" element={<HelperPage />} />
          <Route path="/progress" element={<ProgressPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
