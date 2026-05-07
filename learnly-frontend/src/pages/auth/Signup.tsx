import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import type { Role } from '../../types';
import { INDIAN_LANGUAGES } from '../../utils/helpers';
import { 
  GraduationCap, 
  BookOpen, 
  Users, 
  Headphones, 
  Sparkles, 
  BarChart3, 
  Flame,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { Logo } from '../../components/ui/Logo';

// ─────────────────────────────────────
// ROLE OPTION CONFIG
// ─────────────────────────────────────
const ROLES: { value: Role; label: string; icon: any; description: string }[] = [
  {
    value: 'student',
    label: 'Student',
    icon: GraduationCap,
    description: 'Learn with audiobooks, quizzes, and Lumi AI',
  },
  {
    value: 'teacher',
    label: 'Teacher',
    icon: BookOpen,
    description: 'Create quizzes and monitor student progress',
  },
  {
    value: 'parent',
    label: 'Parent',
    icon: Users,
    description: "Track your child's streaks and learning goals",
  },
];

// ─────────────────────────────────────
// STEP CONFIG
// ─────────────────────────────────────
const STEPS = ['Create Account', 'Choose Role', 'Your Language'];

// ─────────────────────────────────────
// SIGNUP PAGE
// ─────────────────────────────────────
export default function Signup() {
  const { signUp, isAuthenticated, isLoading: storeLoading } = useAuthStore();
  const navigate = useNavigate();

  // Form state
  const [step, setStep] = useState(1); // 1: Account, 2: Role, 3: Language+Submit
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<Role>('student');
  const [language, setLanguage] = useState('hi');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Redirect if already logged in
  useEffect(() => {
    if (!storeLoading && isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, storeLoading, navigate]);

  // ── STEP VALIDATION ──
  const step1Valid = name.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && password.length >= 8 && password === confirmPassword;

  // ── NEXT STEP ──
  const handleNextStep = () => {
    if (step === 1 && !step1Valid) {
      if (password !== confirmPassword) setError('Passwords do not match.');
      else if (password.length < 8) setError('Password must be at least 8 characters.');
      return;
    }
    setError(null);
    setStep((s) => Math.min(s + 1, 3));
  };

  // ── SUBMIT ──
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signUp({ email: email.trim(), password, name: name.trim(), role });
      navigate('/onboarding/setup', { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign up failed. Please try again.';
      if (msg.toLowerCase().includes('already')) {
        setError('An account with this email already exists.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-cream font-body">
      {/* ── LEFT: BRAND PANEL ── */}
      <div className="hidden lg:flex flex-col justify-between bg-green text-white p-14 relative overflow-hidden">
        {/* Decorative background */}
        <div className="absolute inset-0 opacity-5">
          <svg viewBox="0 0 400 600" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            <circle cx="200" cy="200" r="250" fill="#2D6A4F" />
            <circle cx="50" cy="500" r="180" fill="#52B788" />
          </svg>
        </div>

        {/* Logo */}
        <div className="relative">
          <Logo textColor="text-white" />
        </div>

        {/* Feature list */}
        <div className="relative space-y-8">
          <h2 className="text-4xl font-bold font-heading leading-tight text-white">
            Your personal AI learning companion for India.
          </h2>

          <ul className="space-y-5">
            {[
              {
                icon: Headphones,
                title: 'Instant Audiobooks',
                desc: 'Upload any chapter photo — get a studio-quality audiobook in minutes.',
              },
              {
                icon: Sparkles,
                title: 'Lumi AI Tutor',
                desc: 'Ask anything. Available offline. Speaks English and 11 Indian languages.',
              },
              {
                icon: BarChart3,
                title: 'Adaptive Quizzes',
                desc: 'AI-generated quizzes that adapt to your tier and weak areas.',
              },
              {
                icon: Flame,
                title: 'Daily Streaks',
                desc: 'Build learning habits with XP, streaks, and tier progression.',
              },
            ].map((f) => (
              <li key={f.title} className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
                  <f.icon className="w-5 h-5 text-green" />
                </div>
                <div>
                  <p className="font-semibold text-base text-white">{f.title}</p>
                  <p className="text-white/80 text-sm mt-0.5">{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom tagline */}
        <p className="relative text-white/40 text-sm">
          Trusted by 2L+ students across India.
        </p>
      </div>

      {/* ── RIGHT: FORM PANEL ── */}
      <div className="flex flex-col justify-center items-center px-6 py-12 sm:px-12 lg:px-16">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8">
          <Logo />
        </div>

        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-near-black font-heading">Create your account</h1>
            <p className="text-muted mt-2">Free forever. No credit card required.</p>
          </div>

          {/* Step Progress */}
          <div className="flex items-center gap-2 mb-8">
            {STEPS.map((label, i) => {
              const s = i + 1;
              const isDone = step > s;
              const isActive = step === s;
              return (
                <div key={label} className="flex items-center gap-2 flex-1">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                      isDone
                        ? 'bg-green text-white'
                        : isActive
                        ? 'bg-green text-white ring-4 ring-green/20'
                        : 'bg-pale text-muted'
                    }`}
                  >
                    {isDone ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      s
                    )}
                  </div>
                  <span className={`text-xs font-medium hidden sm:block ${isActive ? 'text-near-black' : 'text-muted'}`}>
                    {label}
                  </span>
                  {i < STEPS.length - 1 && (
                    <div className={`h-px flex-1 transition-all duration-500 ${isDone ? 'bg-green' : 'bg-border'}`} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Error banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-5 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium"
                role="alert"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Demo Mode Bypass (Recording Only) */}
          <div className="mb-6 p-4 bg-green/5 rounded-2xl border border-green/20 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-green">Demo Mode Enabled</p>
              <p className="text-[10px] text-muted">Accounts created here are pre-confirmed.</p>
            </div>
            <button 
              type="button"
              onClick={() => {
                const rand = Math.floor(Math.random()*1000);
                setName('Demo Student');
                setEmail(`demo_${rand}@learnly.dev`);
                setPassword('learnly123');
                setConfirmPassword('learnly123');
              }}
              className="px-3 py-1 bg-green text-white text-[10px] font-bold rounded-full hover:bg-green-dark transition-colors"
            >
              Fill Demo User
            </button>
          </div>

          {/* ── STEP 1: ACCOUNT DETAILS ── */}
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                {/* Name */}
                <div className="space-y-1.5">
                  <label htmlFor="signup-name" className="block text-sm font-semibold text-near-black">
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="w-full h-12 px-4 rounded-xl border border-border bg-white text-near-black placeholder:text-muted
                               focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-all duration-150"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label htmlFor="signup-email" className="block text-sm font-semibold text-near-black">
                    Email address
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-12 px-4 rounded-xl border border-border bg-white text-near-black placeholder:text-muted
                               focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-all duration-150"
                  />
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label htmlFor="signup-password" className="block text-sm font-semibold text-near-black">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full h-12 px-4 pr-12 rounded-xl border border-border bg-white text-near-black placeholder:text-muted
                                 focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-all duration-150"
                    />
                    <button
                      type="button"
                      id="signup-toggle-password"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-near-black transition-colors"
                    >
                      {showPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {/* Password strength */}
                  {password.length > 0 && (
                    <div className="flex gap-1 mt-2">
                      {[...Array(4)].map((_, i) => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                            i < (password.length < 6 ? 1 : password.length < 8 ? 2 : password.length < 12 ? 3 : 4)
                              ? password.length < 6
                                ? 'bg-red-400'
                                : password.length < 8
                                ? 'bg-amber'
                                : 'bg-green'
                              : 'bg-border'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label htmlFor="signup-confirm-password" className="block text-sm font-semibold text-near-black">
                    Confirm password
                  </label>
                  <input
                    id="signup-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full h-12 px-4 rounded-xl border bg-white text-near-black placeholder:text-muted
                               focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-all duration-150 ${
                                 confirmPassword && confirmPassword !== password ? 'border-red-400' : 'border-border'
                               }`}
                  />
                  {confirmPassword && confirmPassword !== password && (
                    <p className="text-red-500 text-xs mt-1">Passwords do not match</p>
                  )}
                </div>

                <button
                  id="signup-next-step-1"
                  type="button"
                  onClick={handleNextStep}
                  disabled={!step1Valid}
                  className="w-full h-12 bg-green text-white font-semibold text-base rounded-xl
                             shadow-[0_4px_16px_rgba(45,106,79,0.35)] hover:shadow-[0_8px_24px_rgba(45,106,79,0.45)]
                             hover:bg-green-dark disabled:opacity-60 disabled:cursor-not-allowed
                             transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  Continue →
                </button>
              </motion.div>
            )}

            {/* ── STEP 2: ROLE SELECTION ── */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <p className="text-sm text-muted">Who are you learning as?</p>

                {ROLES.map((r) => (
                  <button
                    key={r.value}
                    id={`role-${r.value}`}
                    type="button"
                    onClick={() => setRole(r.value)}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-150 flex items-center gap-4 ${
                      role === r.value
                        ? 'border-green bg-pale shadow-[0_0_0_4px_rgba(45,106,79,0.12)]'
                        : 'border-border bg-white hover:border-border-mid'
                    }`}
                  >
                  <div className="w-12 h-12 rounded-xl bg-pale flex items-center justify-center flex-shrink-0">
                    <r.icon className={`w-6 h-6 ${role === r.value ? 'text-green' : 'text-muted'}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-near-black">{r.label}</p>
                    <p className="text-sm text-muted mt-0.5">{r.description}</p>
                  </div>
                  {role === r.value && (
                    <CheckCircle2 className="ml-auto text-green w-6 h-6 flex-shrink-0" />
                  )}
                  </button>
                ))}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { setError(null); setStep(1); }}
                    className="flex-1 h-12 border-2 border-border text-near-black font-semibold rounded-xl hover:border-border-mid transition-all duration-150"
                  >
                    ← Back
                  </button>
                  <button
                    id="signup-next-step-2"
                    type="button"
                    onClick={handleNextStep}
                    className="flex-1 h-12 bg-green text-white font-semibold rounded-xl hover:bg-green-dark transition-all duration-150 shadow-[0_4px_16px_rgba(45,106,79,0.3)]"
                  >
                    Continue →
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── STEP 3: LANGUAGE + SUBMIT ── */}
            {step === 3 && (
              <motion.form
                key="step3"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                <div className="space-y-1.5">
                  <label htmlFor="signup-language" className="block text-sm font-semibold text-near-black">
                    Preferred language
                  </label>
                  <select
                    id="signup-language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full h-12 px-4 rounded-xl border border-border bg-white text-near-black
                               focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-all duration-150 appearance-none cursor-pointer"
                  >
                    {INDIAN_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.nativeName} — {lang.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Account summary */}
                <div className="bg-pale rounded-xl p-4 space-y-2">
                  <p className="text-xs font-bold text-muted uppercase tracking-wider">Account Summary</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                    <span className="text-muted">Name</span>
                    <span className="text-near-black font-medium truncate">{name}</span>
                    <span className="text-muted">Email</span>
                    <span className="text-near-black font-medium truncate">{email}</span>
                    <span className="text-muted">Role</span>
                    <span className="text-near-black font-medium capitalize">{role}</span>
                  </div>
                </div>

                {/* Terms */}
                <p className="text-xs text-muted leading-relaxed">
                  By creating an account, you agree to Learnly's{' '}
                  <a href="/terms" className="text-green hover:underline">Terms of Service</a>{' '}
                  and{' '}
                  <a href="/privacy" className="text-green hover:underline">Privacy Policy</a>.
                </p>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => { setError(null); setStep(2); }}
                    className="flex-1 h-12 border-2 border-border text-near-black font-semibold rounded-xl hover:border-border-mid transition-all duration-150"
                  >
                    ← Back
                  </button>
                  <button
                    id="signup-submit"
                    type="submit"
                    disabled={loading}
                    className="flex-1 h-12 bg-green text-white font-semibold rounded-xl
                               shadow-[0_4px_16px_rgba(45,106,79,0.35)] hover:shadow-[0_8px_24px_rgba(45,106,79,0.45)]
                               hover:bg-green-dark disabled:opacity-60 disabled:cursor-not-allowed
                               transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <svg className="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Creating…
                      </>
                    ) : (
                      <>
                        Create Account
                        <ChevronRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Sign in CTA */}
          <p className="text-center text-body text-sm mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-green font-semibold hover:underline">
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
