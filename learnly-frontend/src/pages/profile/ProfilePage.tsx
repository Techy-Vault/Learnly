import React from 'react';
import { motion } from 'framer-motion';
import { 
  User, Mail, Calendar, Globe, Shield, 
  Settings, Bell, CreditCard, ChevronRight,
  UserCircle, Edit3, Target
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { cn } from '../../utils/helpers';

// ── Shared Components ──

function ProfileSection({
  icon: Icon,
  title,
  children,
  className
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("rounded-3xl border p-6 bg-white shadow-sm space-y-4", className)}
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'var(--pale)' }}>
          <Icon size={20} style={{ color: 'var(--green)' }} />
        </div>
        <h2 className="text-lg font-bold" style={{ color: 'var(--green)' }}>{title}</h2>
      </div>
      <div className="pt-2">{children}</div>
    </motion.section>
  );
}

function InfoRow({ label, value, icon: Icon }: { label: string; value: string; icon?: React.ElementType }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border/50 last:border-b-0">
      <div className="flex items-center gap-3">
        {Icon && <Icon size={16} className="text-muted" />}
        <span className="text-sm font-medium text-muted">{label}</span>
      </div>
      <span className="text-sm font-semibold text-near-black">{value}</span>
    </div>
  );
}

export default function ProfilePage() {
  const { user, student } = useAuthStore();

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8 px-4 py-6" id="main-content">
      {/* ── Header ── */}
      <header className="flex flex-col md:flex-row items-center gap-6 pb-2">
        <div className="relative">
          <div className="w-32 h-32 rounded-[2.5rem] bg-gradient-to-br from-sage to-green flex items-center justify-center text-white shadow-xl overflow-hidden border-4 border-white">
            <UserCircle size={64} strokeWidth={1.5} />
          </div>
          <button 
            className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl bg-white shadow-lg border border-border flex items-center justify-center text-green hover:scale-110 transition-transform"
            aria-label="Change profile picture"
          >
            <Edit3 size={18} />
          </button>
        </div>

        <div className="text-center md:text-left space-y-1">
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--near-black)', fontFamily: 'var(--font-heading)' }}>
            {user.name || 'Student Explorer'}
          </h1>
          <div className="flex flex-wrap justify-center md:justify-start gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-pale text-green">
              {student?.tier || 'Scholar'} Tier
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-cream text-muted border border-border">
              {user.role}
            </span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ── Personal Info ── */}
        <ProfileSection icon={User} title="Account Details">
          <div className="space-y-1">
            <InfoRow label="Email Address" value={user.email || ''} icon={Mail} />
            <InfoRow label="Member Since" value={new Date(user.created_at).toLocaleDateString()} icon={Calendar} />
            <InfoRow label="Location" value="India (IN)" icon={Globe} />
          </div>
        </ProfileSection>

        {/* ── Learning Profile ── */}
        <ProfileSection icon={Target} title="Learning Profile">
          <div className="space-y-1">
            <InfoRow label="Target Tier" value={student?.tier ? student.tier.charAt(0).toUpperCase() + student.tier.slice(1) : 'Scholar'} />
            <InfoRow label="Preferred Language" value={user.language || 'English (IN)'} />
            <InfoRow label="Learning Goal" value="Daily Concept Mastery" />
          </div>
        </ProfileSection>

        {/* ── Preferences ── */}
        <ProfileSection icon={Settings} title="Preferences" className="md:col-span-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button className="flex items-center justify-between p-4 rounded-2xl border border-border hover:bg-surface transition-all group">
              <div className="flex items-center gap-3">
                <Bell size={18} className="text-muted group-hover:text-green" />
                <span className="text-sm font-semibold">Notifications</span>
              </div>
              <ChevronRight size={16} className="text-muted" />
            </button>
            <button className="flex items-center justify-between p-4 rounded-2xl border border-border hover:bg-surface transition-all group">
              <div className="flex items-center gap-3">
                <Shield size={18} className="text-muted group-hover:text-green" />
                <span className="text-sm font-semibold">Privacy & Security</span>
              </div>
              <ChevronRight size={16} className="text-muted" />
            </button>
            <button className="flex items-center justify-between p-4 rounded-2xl border border-border hover:bg-surface transition-all group">
              <div className="flex items-center gap-3">
                <CreditCard size={18} className="text-muted group-hover:text-green" />
                <span className="text-sm font-semibold">Subscription</span>
              </div>
              <ChevronRight size={16} className="text-muted" />
            </button>
            <button className="flex items-center justify-between p-4 rounded-2xl border border-border hover:bg-surface transition-all group">
              <div className="flex items-center gap-3">
                <Settings size={18} className="text-muted group-hover:text-green" />
                <span className="text-sm font-semibold">System Settings</span>
              </div>
              <ChevronRight size={16} className="text-muted" />
            </button>
          </div>
        </ProfileSection>
      </div>

      <footer className="pt-8 text-center">
        <p className="text-xs text-muted">
          Learnly AI v1.0.0 • Verified Student Account
        </p>
      </footer>
    </div>
  );
}
