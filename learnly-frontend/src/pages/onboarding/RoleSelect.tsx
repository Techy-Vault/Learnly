import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import type { Role } from '../../types';
import { BookOpen, UserCircle, GraduationCap, Check } from 'lucide-react';
import { Logo } from '../../components/ui/Logo';

const ROLES: { id: Role; label: string; icon: React.ReactNode; desc: string }[] = [
  { id: 'student', label: 'Student', icon: <BookOpen className="w-8 h-8" />, desc: 'I want to learn better' },
  { id: 'teacher', label: 'Teacher', icon: <GraduationCap className="w-8 h-8" />, desc: 'I want to help my class' },
  { id: 'parent', label: 'Parent', icon: <UserCircle className="w-8 h-8" />, desc: 'I want to track progress' }
];

export default function RoleSelect() {
  const { user, updateProfile } = useAuthStore();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Role>(user?.role || 'student');
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    setLoading(true);
    try {
      await updateProfile({ role: selected });
      navigate('/onboarding/setup');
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
      <div className="w-full max-w-md space-y-12">
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-bold text-near-black font-heading">Choose your role</h1>
          <p className="text-muted">We'll customize your experience based on who you are.</p>
        </div>

        <div className="space-y-4">
          {ROLES.map((role) => (
            <button
              key={role.id}
              onClick={() => setSelected(role.id)}
              className={`w-full p-6 rounded-2xl border-2 flex items-center gap-5 transition-all duration-200 ${
                selected === role.id
                  ? 'border-green bg-white shadow-lg -translate-y-1'
                  : 'border-border bg-transparent hover:border-border-mid'
              }`}
            >
              <div className="w-14 h-14 rounded-xl bg-pale flex items-center justify-center text-3xl">
                {role.icon}
              </div>
              <div className="text-left">
                <h3 className="font-bold text-lg text-near-black">{role.label}</h3>
                <p className="text-sm text-muted">{role.desc}</p>
              </div>
              {selected === role.id && (
                <div className="ml-auto w-6 h-6 rounded-full bg-green flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" strokeWidth={3} />
                </div>
              )}
            </button>
          ))}
        </div>

        <button
          onClick={handleContinue}
          disabled={loading}
          className="w-full h-14 bg-green text-white font-bold text-lg rounded-2xl
                     shadow-[0_8px_24px_rgba(45,106,79,0.35)] hover:shadow-[0_12px_32px_rgba(45,106,79,0.4)]
                     hover:-translate-y-1 active:translate-y-0 transition-all duration-200 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Continue'}
        </button>
      </div>
    </div>
  );
}
