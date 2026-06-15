import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { HelperPage } from './pages/HelperPage';
import { OnboardingQuestionnairePage } from './pages/OnboardingQuestionnairePage';
import { StudentProfileSummaryPage } from './pages/StudentProfileSummaryPage';
import { AppGuidePage } from './pages/AppGuidePage';
import { PracticePage } from './pages/PracticePage';
import { PracticeFeedbackPage } from './pages/PracticeFeedbackPage';
import { ProgressPage } from './pages/ProgressPage';
import { HomePage } from './pages/HomePage';
import { TestingMvpHome } from './pages/TestingMvpHome';
import { TestingMvpLangProvider } from './lib/testingMvpLang';
import { TestingMvpIntro } from './pages/TestingMvpIntro';
import { TestingMvpOnboarding } from './pages/TestingMvpOnboarding';
import { TestingMvpScenario } from './pages/TestingMvpScenario';
import { TestingMvpFeedback } from './pages/TestingMvpFeedback';
import { TestingMvpSummary } from './pages/TestingMvpSummary';
import { TestingMvpThanks } from './pages/TestingMvpThanks';

function Gate({ children, requireOnboarded }: { children: JSX.Element; requireOnboarded?: boolean }) {
  const { student, loading } = useAuth();
  if (loading) return <div className="min-h-full grid place-items-center text-slate-500">Loading…</div>;
  if (!student) return <Navigate to="/login" replace />;
  if (requireOnboarded) {
    if (!student.questionnaireCompleted) return <Navigate to="/testing-mvp/intro" replace />;
    if (!student.guideSeen) return <Navigate to="/guide" replace />;
  }
  return children;
}

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* Legacy onboarding flow — kept in code but not part of the Testing MVP path. */}
        <Route path="/onboarding" element={<Gate><OnboardingQuestionnairePage /></Gate>} />
        <Route path="/profile-summary" element={<Gate><StudentProfileSummaryPage /></Gate>} />
        <Route path="/guide" element={<Gate><AppGuidePage /></Gate>} />

        {/* Practice feedback — full-screen, no bottom nav. */}
        <Route path="/practice/feedback" element={<Gate requireOnboarded><PracticeFeedbackPage /></Gate>} />

        {/* Testing MVP flow — full-screen, no bottom nav, shared lang provider. */}
        <Route element={<Gate><TestingMvpLangProvider><Outlet /></TestingMvpLangProvider></Gate>}>
          <Route path="/testing-mvp/intro" element={<TestingMvpIntro />} />
          <Route path="/testing-mvp/onboarding" element={<TestingMvpOnboarding />} />
          <Route path="/testing-mvp/scenario" element={<TestingMvpScenario />} />
          <Route path="/testing-mvp/feedback" element={<TestingMvpFeedback />} />
          <Route path="/testing-mvp/summary" element={<TestingMvpSummary />} />
          <Route path="/testing-mvp/thanks" element={<TestingMvpThanks />} />
          <Route path="/testing-mvp/done" element={<TestingMvpHome />} />
        </Route>

        {/* Main app with bottom nav. */}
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
