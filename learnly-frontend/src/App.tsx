import { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { PublicLayout } from './components/layout/PublicLayout';
import { AppLayout } from './components/layout/AppLayout';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ToastContainer } from './components/ui/ToastContainer';
import { InstallPrompt } from './components/ui/InstallPrompt';
import { SEO } from './components/layout/SEO';
import { useOfflineStore } from './store/offlineStore';
import { Logo } from './components/ui/Logo';
import { DevToolbar } from './components/DevToolbar';

// ── LAZY LOADED PAGES ──
const Login = lazy(() => import('./pages/auth/Login'));
const Signup = lazy(() => import('./pages/auth/Signup'));
const DashboardRouter = lazy(() => import('./pages/dashboard/DashboardRouter').then(m => ({ default: m.DashboardRouter })));
const ChapterList = lazy(() => import('./pages/chapters/ChapterList').then(m => ({ default: m.ChapterList })));
const ChapterDetail = lazy(() => import('./pages/chapters/ChapterDetail').then(m => ({ default: m.ChapterDetail })));
const ChapterUpload = lazy(() => import('./pages/chapters/ChapterUpload').then(m => ({ default: m.ChapterUpload })));
const ChapterProcessing = lazy(() => import('./pages/chapters/ChapterProcessing').then(m => ({ default: m.ChapterProcessing })));
const RoleSelect = lazy(() => import('./pages/onboarding/RoleSelect'));
const AgeLanguage = lazy(() => import('./pages/onboarding/AgeLanguage'));
const LumiIntro = lazy(() => import('./pages/onboarding/LumiIntro'));
const LumiChat = lazy(() => import('./pages/lumi/LumiChat'));
const QuizLibrary = lazy(() => import('./pages/quizzes/QuizLibrary'));
const QuizCreate = lazy(() => import('./pages/quizzes/QuizCreate'));
const QuizTake = lazy(() => import('./pages/quizzes/QuizTake'));
const QuizResults = lazy(() => import('./pages/quizzes/QuizResults'));
const SproutDashboard = lazy(() => import('./pages/sprout/SproutDashboard'));
const AccessibilityPage = lazy(() => import('./pages/accessibility/AccessibilityPage'));
const ProfilePage = lazy(() => import('./pages/profile/ProfilePage'));
const MockInterview = lazy(() => import('./pages/builder/MockInterview').then(m => ({ default: m.MockInterview })));
const InterviewResults = lazy(() => import('./pages/builder/InterviewResults').then(m => ({ default: m.InterviewResults })));
const DsaSprint = lazy(() => import('./pages/builder/DsaSprint').then(m => ({ default: m.DsaSprint })));
const AudiobookGeneration = lazy(() => import('./pages/builder/AudiobookGeneration').then(m => ({ default: m.AudiobookGeneration })));

// ─────────────────────────────────────
// PLACEHOLDER PAGE
// ─────────────────────────────────────
function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8">
      <div className="w-16 h-16 rounded-2xl bg-pale flex items-center justify-center mb-5">
        <span style={{ color: 'var(--green)', fontSize: '1.5rem' }}>✦</span>
      </div>
      <h1 className="text-2xl font-bold" style={{ color: 'var(--near-black)', fontFamily: 'var(--font-heading)' }}>
        {title}
      </h1>
      <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>Coming soon in the next sprint.</p>
    </div>
  );
}

// ─────────────────────────────────────
// LOADING SCREEN
// ─────────────────────────────────────
function LoadingScreen() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-cream z-50">
      <div className="flex flex-col items-center gap-5">
        <Logo className="h-12 w-auto" />
        <div className="flex gap-1.5">
          {[0, 150, 300].map(delay => (
            <span key={delay} className="w-2 h-2 rounded-full animate-bounce bg-green" style={{ animationDelay: `${delay}ms` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────
// PROTECTED ROUTE
// ─────────────────────────────────────
interface ProtectedRouteProps {
  children: React.ReactNode;
  teacherOnly?: boolean;
  tierRequired?: string;
}

function ProtectedRoute({ children, teacherOnly = false, tierRequired }: ProtectedRouteProps) {
  // Bypass authentication for demo purposes
  return <>{children}</>;
}

const LandingPage = lazy(() => import('./pages/landing/LandingPage'));

function AppInitializer({ children }: { children: React.ReactNode }) {
  const initialize = useAuthStore((s) => s.initialize);
  const loadOfflineChapters = useOfflineStore((s) => s.loadOfflineChapters);
  
  useEffect(() => {
    initialize();
    loadOfflineChapters();
  }, [initialize, loadOfflineChapters]);
  return <>{children}</>;
}

function App() {
  return (
    <ErrorBoundary>
      <SEO />
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppInitializer>
          <Suspense fallback={<LoadingScreen />}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              <Route path="/onboarding/role" element={<ProtectedRoute><RoleSelect /></ProtectedRoute>} />
              <Route path="/onboarding/setup" element={<ProtectedRoute><AgeLanguage /></ProtectedRoute>} />
              <Route path="/onboarding/meet-lumi" element={<ProtectedRoute><LumiIntro /></ProtectedRoute>} />

              <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                <Route path="/dashboard" element={<DashboardRouter />} />
                <Route path="/lumi" element={<LumiChat />} />
                <Route path="/accessibility" element={<AccessibilityPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/chapters" element={<ChapterList />} />
                <Route path="/chapters/upload" element={<ChapterUpload />} />
                <Route path="/chapters/processing/:id" element={<ChapterProcessing />} />
                <Route path="/chapters/:id" element={<ChapterDetail />} />
                <Route path="/quizzes" element={<QuizLibrary />} />
                <Route path="/quizzes/create" element={<ProtectedRoute teacherOnly><QuizCreate /></ProtectedRoute>} />
                <Route path="/quizzes/:id" element={<QuizTake />} />
                <Route path="/quizzes/:id/results" element={<QuizResults />} />

                <Route path="/sprout" element={<ProtectedRoute tierRequired="sprout"><SproutDashboard /></ProtectedRoute>} />
                <Route path="/builder/dsa" element={<ProtectedRoute tierRequired="builder"><DsaSprint /></ProtectedRoute>} />
                <Route path="/builder/interview" element={<ProtectedRoute tierRequired="builder"><MockInterview /></ProtectedRoute>} />
                <Route path="/builder/interview/results/:id" element={<ProtectedRoute tierRequired="builder"><InterviewResults /></ProtectedRoute>} />
                <Route path="/builder/audiobook" element={<ProtectedRoute tierRequired="builder"><AudiobookGeneration /></ProtectedRoute>} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          <ToastContainer />
          <InstallPrompt />
          <DevToolbar />
        </AppInitializer>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
