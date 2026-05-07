import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../api/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Terminal, 
  User, 
  Shield, 
  Zap, 
  Settings, 
  X,
  ChevronRight,
  Database,
  RefreshCw
} from 'lucide-react';

const TIERS = ['sprout', 'scholar', 'achiever', 'builder'];
const ROLES = ['student', 'teacher', 'parent'];

export function DevToolbar() {
  const { user, student, teacher, parent, fetchProfile } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Keyboard shortcut to toggle (Ctrl + Shift + D)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        setIsOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!user) return null;

  const handleUpdateTier = async (tier: string) => {
    if (!student || isUpdating) return;
    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('students')
        .update({ tier })
        .eq('id', user.id);
      
      if (error) throw error;
      await fetchProfile(user.id);
    } catch (err) {
      console.error('Dev mode update error:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdateRole = async (role: string) => {
    if (isUpdating) return;
    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role })
        .eq('id', user.id);
      
      if (error) throw error;
      
      // Also ensure role table entry exists
      if (role === 'student') await supabase.table('students').upsert({ id: user.id });
      if (role === 'teacher') await supabase.table('teachers').upsert({ id: user.id });
      if (role === 'parent') await supabase.table('parents').upsert({ id: user.id });

      await fetchProfile(user.id);
      window.location.reload(); // Refresh to update routing
    } catch (err) {
      console.error('Dev mode update error:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleConfirmEmail = async () => {
    if (isUpdating) return;
    setIsUpdating(true);
    try {
      // Use the backend bypass to confirm if needed, 
      // but usually we can just update the auth metadata if we have permissions or use the admin route.
      // Since this is for the user's local recording, we'll suggest they use a confirmed email or we can use a "Demo" login.
      console.log('Confirm email action triggered');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 w-12 h-12 bg-near-black text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform z-[9999]"
        title="Developer Tools (Ctrl+Shift+D)"
      >
        <Terminal className="w-6 h-6" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="fixed top-0 right-0 h-full w-80 bg-white border-l border-border shadow-2xl z-[10000] p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2 text-near-black font-bold text-lg">
                <Settings className="w-5 h-5 text-green" />
                Dev Console
              </div>
              <button onClick={() => setIsOpen(false)} className="text-muted hover:text-near-black">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-8">
              {/* User Info */}
              <div className="p-4 bg-pale rounded-xl border border-green/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-green/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-green" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-near-black truncate">{user.name}</p>
                    <p className="text-xs text-muted truncate">{user.email}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="px-2 py-0.5 bg-green text-white text-[10px] font-bold rounded uppercase tracking-wider">
                    {user.role}
                  </span>
                  {user.role === 'student' && (
                    <span className="px-2 py-0.5 bg-amber text-white text-[10px] font-bold rounded uppercase tracking-wider">
                      {student?.tier || 'No Tier'}
                    </span>
                  )}
                </div>
              </div>

              {/* Role Switcher */}
              <section>
                <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Shield className="w-3 h-3" />
                  Switch Role
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {ROLES.map(r => (
                    <button
                      key={r}
                      disabled={isUpdating}
                      onClick={() => handleUpdateRole(r)}
                      className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                        user.role === r 
                          ? 'border-green bg-green/5 text-green' 
                          : 'border-border bg-white text-near-black hover:border-green/30'
                      }`}
                    >
                      <span className="capitalize">{r}</span>
                      {user.role === r && <ChevronRight className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </section>

              {/* Tier Switcher (Students only) */}
              {user.role === 'student' && (
                <section>
                  <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Zap className="w-3 h-3 text-amber" />
                    Set Student Tier
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {TIERS.map(t => (
                      <button
                        key={t}
                        disabled={isUpdating}
                        onClick={() => handleUpdateTier(t)}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
                          student?.tier === t 
                            ? 'border-amber bg-amber/5 text-amber-dark' 
                            : 'border-border bg-white text-near-black hover:border-amber/30'
                        }`}
                      >
                        <span className="capitalize">{t}</span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Quick Actions */}
              <section>
                <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Database className="w-3 h-3" />
                  Quick Actions
                </h3>
                <div className="space-y-2">
                  <button
                    disabled={isUpdating}
                    onClick={async () => {
                      setIsUpdating(true);
                      try {
                        await supabase.from('profiles').update({ onboarding_complete: true }).eq('id', user.id);
                        if (user.role === 'student') {
                          await supabase.from('students').update({ 
                            total_xp: 4250, 
                            level: 5, 
                            streak_days: 12,
                            tier: 'builder'
                          }).eq('id', user.id);
                        }
                        await fetchProfile(user.id);
                      } finally {
                        setIsUpdating(false);
                      }
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border border-green/30 bg-green/5 text-sm text-green font-bold hover:bg-green/10 transition-all"
                  >
                    <Trophy className="w-4 h-4" />
                    Trigger "Wow" Stats
                  </button>

                  <button
                    disabled={isUpdating}
                    onClick={async () => {
                      setIsUpdating(true);
                      try {
                        // Add a mock chapter
                        await supabase.from('chapters').insert({
                          user_id: user.id,
                          title: 'Advanced AI Architectures',
                          subject: 'Computer Science',
                          content: 'Mock content for demo...',
                          status: 'completed',
                          summary: 'Comprehensive guide to modern AI systems.'
                        });
                        await fetchProfile(user.id);
                        window.location.reload();
                      } finally {
                        setIsUpdating(false);
                      }
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border border-border bg-white text-sm text-near-black hover:bg-pale transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    Add Demo Content
                  </button>

                  <button
                    onClick={() => window.location.reload()}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border border-border bg-white text-sm text-near-black hover:bg-pale transition-all"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Hard Refresh
                  </button>
                </div>
              </section>

              <div className="pt-6 border-t border-border mt-auto">
                <p className="text-[10px] text-muted text-center italic">
                  Changes sync instantly to Supabase.
                  <br />
                  Use this for recording purposes only.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
