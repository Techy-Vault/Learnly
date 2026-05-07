import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { Cake, Leaf, GraduationCap, Trophy, Zap, ChevronRight } from 'lucide-react';
import { INDIAN_LANGUAGES, getTierFromAge, getTierLabel } from '../../utils/helpers';
import type { Tier } from '../../types';
import { Logo } from '../../components/ui/Logo';

// ─────────────────────────────────────
// SCROLL WHEEL COMPONENT
// ─────────────────────────────────────
function AgeScrollWheel({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const ages = Array.from({ length: 98 }, (_, i) => i + 3); // 3 to 100
  const containerRef = useRef<HTMLDivElement>(null);
  
  const handleScroll = () => {
    if (!containerRef.current) return;
    const scrollY = containerRef.current.scrollTop;
    const itemHeight = 64; // h-16
    const index = Math.round(scrollY / itemHeight);
    if (ages[index] !== undefined && ages[index] !== value) {
      onChange(ages[index]);
    }
  };

  useEffect(() => {
    if (containerRef.current) {
      const index = ages.indexOf(value);
      containerRef.current.scrollTop = index * 64;
    }
  }, []);

  return (
    <div className="relative h-48 w-32 mx-auto overflow-hidden">
      {/* Selection overlays */}
      <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-cream to-transparent z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-cream to-transparent z-10 pointer-events-none" />
      <div className="absolute top-1/2 left-0 right-0 h-16 -translate-y-1/2 border-y-2 border-green/20 pointer-events-none" />
      
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full overflow-y-scroll snap-y snap-mandatory scrollbar-none py-16"
        style={{ msOverflowStyle: 'none', scrollbarWidth: 'none' }}
      >
        {ages.map((age) => (
          <div
            key={age}
            className="h-16 flex items-center justify-center snap-center text-4xl font-bold transition-all duration-200"
            style={{ 
              color: value === age ? 'var(--green)' : 'var(--muted)',
              opacity: value === age ? 1 : 0.3,
              scale: value === age ? 1.2 : 0.8
            }}
          >
            {age}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────
// TIER BADGE COMPONENT
// ─────────────────────────────────────
function TierBadge({ age }: { age: number }) {
  const tier = getTierFromAge(age);
  
  const config: Record<Tier, { icon: any, color: string, bg: string, border: string }> = {
    sprout: { icon: Leaf, color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
    scholar: { icon: GraduationCap, color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
    achiever: { icon: Trophy, color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200' },
    builder: { icon: Zap, color: 'text-green', bg: 'bg-pale', border: 'border-green/20' },
  };

  const { icon: Icon, color, bg, border } = config[tier];

  return (
    <motion.div
      key={tier}
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className={`flex items-center gap-2 px-4 py-2 rounded-full border ${bg} ${border} ${color} shadow-sm`}
    >
      <Icon className="w-4 h-4" />
      <span className="text-sm font-bold uppercase tracking-wider">{getTierLabel(tier)}</span>
    </motion.div>
  );
}

// ─────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────
export default function AgeLanguage() {
  const { user, updateProfile, updateStudent } = useAuthStore();
  const navigate = useNavigate();
  
  const [age, setAge] = useState(12);
  const [language, setLanguage] = useState(user?.language || 'hi');
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    setLoading(true);
    try {
      // 1. Update language in profile
      await updateProfile({ language });
      
      // 2. Update age in student
      await updateStudent({ age });
      
      navigate('/onboarding/meet-lumi');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-6 py-12">
      <div className="fixed top-8 left-8">
        <Logo className="h-8 w-auto" />
      </div>
      <div className="w-full max-w-md space-y-10">
        <div className="text-center space-y-3">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6"
          >
            <Cake className="w-8 h-8 text-green" />
          </motion.div>
          <h1 className="text-3xl font-bold text-near-black font-heading">How old are you?</h1>
          <p className="text-muted">This helps Lumi personalize your learning journey.</p>
        </div>

        {/* Age Picker & Tier Badge */}
        <div className="flex flex-col items-center gap-6">
          <AgeScrollWheel value={age} onChange={setAge} />
          <TierBadge age={age} />
        </div>

        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-lg font-semibold text-near-black">Your Language</h2>
            <p className="text-sm text-muted">Lumi speaks English and 11 Indian languages.</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {INDIAN_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`p-3 rounded-xl border-2 text-center transition-all duration-200 flex flex-col items-center justify-center relative overflow-hidden ${
                  language === lang.code
                    ? 'border-green bg-white shadow-sm ring-4 ring-green/5'
                    : 'border-border bg-transparent hover:border-border-mid'
                }`}
              >
                {language === lang.code && (
                  <motion.div 
                    layoutId="lang-active"
                    className="absolute inset-0 bg-green/5 pointer-events-none" 
                  />
                )}
                <p className={`font-bold relative z-10 ${language === lang.code ? 'text-green' : 'text-near-black'}`}>
                  {lang.nativeName}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-muted mt-1 relative z-10">{lang.name}</p>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleContinue}
          disabled={loading}
          className="w-full h-14 bg-green text-white font-bold text-lg rounded-2xl
                     shadow-[0_8px_24px_rgba(45,106,79,0.3)] hover:shadow-[0_12px_32px_rgba(45,106,79,0.4)]
                     hover:-translate-y-1 active:translate-y-0 transition-all duration-200 disabled:opacity-50
                     flex items-center justify-center gap-2"
        >
          {loading ? 'Saving...' : (
            <>
              Continue
              <ChevronRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
