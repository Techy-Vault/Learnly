import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { LumiAvatar } from '../../components/lumi/LumiAvatar';
import { Logo } from '../../components/ui/Logo';

const INTRO_STEPS = [
  {
    title: "Hi! I'm Lumi.",
    desc: "Your personal AI tutor. I'm here to help you turn boring textbooks into fun audiobooks.",
  },
  {
    title: "Learn on the go.",
    desc: "Just snap a photo of any chapter. I'll read it to you like a podcast and explain the hard parts.",
  },
  {
    title: "Ready to start?",
    desc: "I've personalized your dashboard. Let's start your first learning streak today!",
  }
];

export default function LumiIntro() {
  const [step, setStep] = useState(0);
  const { updateProfile } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const isLastStep = step === INTRO_STEPS.length - 1;

  const handleNext = async () => {
    if (isLastStep) {
      setLoading(true);
      try {
        await updateProfile({ onboarding_complete: true });
        navigate('/dashboard');
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    } else {
      setStep(s => s + 1);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-6 overflow-hidden">
      <div className="fixed top-8 left-8">
        <Logo className="h-8 w-auto" />
      </div>
      <div className="w-full max-w-sm flex flex-col items-center text-center">
        
        {/* Progress dots */}
        <div className="flex gap-2 mb-12">
          {INTRO_STEPS.map((_, i) => (
            <div 
              key={i} 
              className={`h-1.5 rounded-full transition-all duration-300 ${
                step === i ? 'w-8 bg-green' : 'w-2 bg-border'
              }`} 
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.1, y: -20 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center"
          >
            <div className="mb-10">
              <LumiAvatar size={128} showRing={step === 0} />
            </div>

            <h1 className="text-4xl font-bold text-near-black font-heading mb-4 tracking-tight">
              {INTRO_STEPS[step].title}
            </h1>
            
            <p className="text-body text-lg leading-relaxed mb-12 px-4">
              {INTRO_STEPS[step].desc}
            </p>
          </motion.div>
        </AnimatePresence>

        <button
          onClick={handleNext}
          disabled={loading}
          className="w-full h-[54px] bg-green text-white font-bold text-lg rounded-btn
                     shadow-[0_4px_16px_rgba(45,106,79,0.2)] hover:bg-green-dark hover:-translate-y-0.5 active:translate-y-0 
                     transition-all duration-200 flex items-center justify-center gap-3"
        >
          {loading ? (
            'Preparing your dashboard...'
          ) : (
            <>
              {isLastStep ? "Let's Go!" : "Next"}
              {!isLastStep && <span className="text-white/40">→</span>}
            </>
          )}
        </button>

        {step === 0 && (
          <button 
            onClick={() => setStep(INTRO_STEPS.length - 1)}
            className="mt-6 text-muted font-medium hover:text-near-black transition-colors"
          >
            Skip intro
          </button>
        )}
      </div>

      {/* Decorative blobs */}
      <div className="fixed -bottom-20 -left-20 w-64 h-64 bg-green/5 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed -top-20 -right-20 w-64 h-64 bg-green/5 rounded-full blur-3xl pointer-events-none" />
    </div>
  );
}
