import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { ShieldCheck, Globe, Users } from 'lucide-react';
import { Logo } from '../../components/ui/Logo';

// ─────────────────────────────────────
// TESTIMONIAL DATA
// ─────────────────────────────────────
const TESTIMONIALS = [
  {
    quote: 'Learnly ne meri padhai badal di — ab main roz 30 min audiobook sunta hoon.',
    name: 'Rahul M.',
    tier: 'Scholar',
    subject: 'Class 10, Maths',
  },
  {
    quote: 'My students love the AI quizzes. Saves me 3 hours every week.',
    name: 'Priya S.',
    tier: 'Teacher',
    subject: 'Government School, Bangalore',
  },
  {
    quote: 'I can now track exactly what my daughter studies each day.',
    name: 'Anita K.',
    tier: 'Parent',
    subject: 'Mother of a Class 7 student',
  },
];

// ─────────────────────────────────────
// LOGIN PAGE
// ─────────────────────────────────────
export default function Login() {
  const { signIn, isAuthenticated, isLoading: storeLoading, user } = useAuthStore();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  // Rotate testimonials
  useEffect(() => {
    const t = setInterval(() => {
      setTestimonialIndex((i) => (i + 1) % TESTIMONIALS.length);
    }, 4500);
    return () => clearInterval(t);
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (!storeLoading && isAuthenticated && user) {
      const redirect = params.get('redirect') || '/dashboard';
      navigate(redirect, { replace: true });
    }
  }, [isAuthenticated, storeLoading, user, navigate, params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signIn({ email: email.trim(), password });
      const redirect = params.get('redirect') || '/dashboard';
      navigate(redirect, { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed. Please try again.';
      setError(msg.includes('Invalid') ? 'Incorrect email or password.' : msg);
    } finally {
      setLoading(false);
    }
  };

  const testimonial = TESTIMONIALS[testimonialIndex];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-cream font-body">
      {/* ── LEFT: BRAND PANEL ── */}
      <div className="hidden lg:flex flex-col justify-between bg-green text-white p-14 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <svg viewBox="0 0 400 600" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            <circle cx="300" cy="100" r="200" fill="white" />
            <circle cx="50" cy="400" r="150" fill="white" />
            <circle cx="350" cy="550" r="100" fill="white" />
          </svg>
        </div>

        {/* Logo */}
        <div className="relative">
          <Logo textColor="text-white" />
        </div>

        {/* Hero text */}
        <div className="relative space-y-6">
          <motion.h2
            key={testimonialIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="text-4xl font-bold font-heading leading-tight text-white"
          >
            "{testimonial.quote}"
          </motion.h2>

          <motion.div
            key={`meta-${testimonialIndex}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-1"
          >
            <p className="font-semibold text-lg">{testimonial.name}</p>
            <p className="text-white/70 text-sm">{testimonial.subject}</p>
          </motion.div>

          {/* Dots */}
          <div className="flex gap-2">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setTestimonialIndex(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === testimonialIndex ? 'w-8 bg-white' : 'w-1.5 bg-white/40'
                }`}
                aria-label={`Testimonial ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="relative grid grid-cols-3 gap-4 pt-8 border-t border-white/20">
          {[
            { label: 'Students', value: '2L+' },
            { label: 'Languages', value: '11' },
            { label: 'Chapters', value: '50K+' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl font-bold font-heading">{stat.value}</p>
              <p className="text-white/60 text-sm mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT: FORM PANEL ── */}
      <div className="flex flex-col justify-center items-center px-6 py-12 sm:px-12 lg:px-16">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8">
          <Logo />
        </div>

        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-near-black font-heading">Welcome back</h1>
            <p className="text-muted mt-2">Sign in to continue your learning journey.</p>
          </div>

          {/* Error banner */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium"
              role="alert"
            >
              {error}
            </motion.div>
          )}

          {/* Form */}
          <form id="login-form" onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-sm font-semibold text-near-black">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-12 px-4 rounded-btn border border-border bg-cream text-near-black placeholder:text-muted transition-all duration-150"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-sm font-semibold text-near-black">
                  Password
                </label>
                <a href="/forgot-password" className="text-sm text-green hover:underline font-medium">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-12 px-4 pr-12 rounded-btn border border-border bg-cream text-near-black placeholder:text-muted transition-all duration-150"
                />
                <button
                  type="button"
                  id="toggle-password-visibility"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-near-black transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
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
            </div>

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              disabled={loading || !email || !password}
              className="w-full h-12 bg-green text-white font-semibold text-base rounded-xl
                         shadow-[0_4px_16px_rgba(45,106,79,0.35)] hover:shadow-[0_8px_24px_rgba(45,106,79,0.45)]
                         hover:bg-green-dark disabled:opacity-60 disabled:cursor-not-allowed
                         transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0
                         flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in…
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-7">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-cream px-3 text-xs text-muted uppercase tracking-wider font-medium">
                or
              </span>
            </div>
          </div>

          {/* Sign up CTA */}
          <p className="text-center text-body text-sm">
            Don't have an account?{' '}
            <Link to="/signup" className="text-green font-semibold hover:underline">
              Create one free →
            </Link>
          </p>

          {/* Quick Demo Access (Bypass) */}
          <div className="mt-8 p-4 bg-pale rounded-2xl border border-green/20">
            <h3 className="text-xs font-bold text-green uppercase tracking-wider mb-3 text-center">
              Quick Demo Access (Bypass)
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                { role: 'builder', email: 'builder@learnly.dev', pass: 'learnly123' },
                { role: 'student', email: 'student@learnly.dev', pass: 'learnly123' },
                { role: 'teacher', email: 'teacher@learnly.dev', pass: 'learnly123' },
                { role: 'parent', email: 'parent@learnly.dev', pass: 'learnly123' },
              ].map((demo) => (
                <button
                  key={demo.role}
                  onClick={async () => {
                    setEmail(demo.email);
                    setPassword(demo.pass);
                    // Short delay to show the interaction
                    setTimeout(() => {
                      document.getElementById('login-submit')?.click();
                    }, 500);
                  }}
                  className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-white border border-border hover:border-green transition-all group"
                >
                  <div className="w-8 h-8 rounded-lg bg-green/10 flex items-center justify-center group-hover:bg-green/20 transition-colors">
                    <span className="text-xs">
                      {demo.role === 'builder' ? '🚀' : demo.role === 'student' ? '🎓' : demo.role === 'teacher' ? '📚' : '👨‍👩‍👧'}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-near-black capitalize">{demo.role}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Trust badges */}
          <div className="mt-8 flex items-center justify-center gap-5">
            {[
              { icon: ShieldCheck, label: 'Secure Login' },
              { icon: Globe, label: 'Made for India' },
              { icon: Users, label: '11 Languages' },
            ].map((badge) => (
              <div key={badge.label} className="flex flex-col items-center gap-1 text-muted text-xs">
                <badge.icon className="w-5 h-5 text-green/60" />
                <span>{badge.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
