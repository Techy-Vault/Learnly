import React from 'react';
import { motion } from 'framer-motion';
import {
  Accessibility, Type, Eye, Zap, BookOpen, Mic, Volume2,
  RotateCcw, Check, ChevronRight,
} from 'lucide-react';
import { useAccessibilityStore } from '../../store/accessibilityStore';
import type { FontSize, ContrastMode, FontFamily } from '../../store/accessibilityStore';
import { useVoiceStore } from '../../store/voiceStore';
import { cn } from '../../utils/helpers';

// ── Section card ─────────────────────────────────────────
function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="rounded-2xl border p-5 md:p-6 space-y-4"
      style={{ borderColor: 'var(--border)', background: 'var(--white)' }}
      aria-label={title}
    >
      <header className="flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'var(--pale)' }}
        >
          <Icon size={20} style={{ color: 'var(--green)' }} aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base font-bold" style={{ color: 'var(--near-black)' }}>{title}</h2>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>{description}</p>
        </div>
      </header>
      <div>{children}</div>
    </motion.section>
  );
}

// ── Toggle row ────────────────────────────────────────────
function ToggleRow({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b last:border-b-0"
         style={{ borderColor: 'var(--border)' }}>
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm font-semibold cursor-pointer block"
               style={{ color: 'var(--near-black)' }}>
          {label}
        </label>
        {description && (
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{description}</p>
        )}
      </div>
      {/* Custom toggle */}
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0 focus-visible:ring-2 focus-visible:ring-offset-2',
          checked
            ? 'focus-visible:ring-green'
            : 'focus-visible:ring-gray-400',
        )}
        style={{
          background: checked ? 'var(--green)' : 'var(--border-mid)',
        }}
      >
        <span
          className={cn(
            'absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200',
            checked ? 'translate-x-5' : 'translate-x-0.5',
          )}
          aria-hidden="true"
        />
        <span className="sr-only">{checked ? 'On' : 'Off'}</span>
      </button>
    </div>
  );
}

// ── Option chips ──────────────────────────────────────────
function OptionChips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string; description?: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <fieldset>
      <legend className="sr-only">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(opt => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={value === opt.value}
            className={cn(
              'px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-150',
              'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-green',
              value === opt.value
                ? 'border-transparent text-white shadow-sm'
                : 'text-body hover:border-green/50',
            )}
            style={{
              background:   value === opt.value ? 'var(--green)' : 'var(--surface)',
              borderColor:  value === opt.value ? 'transparent'  : 'var(--border)',
            }}
          >
            {opt.label}
            {value === opt.value && <Check size={12} className="inline ml-1.5" aria-hidden="true" />}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

// ═══════════════════════════════════════════════════════════
// ACCESSIBILITY SETTINGS PAGE
// ═══════════════════════════════════════════════════════════
export default function AccessibilityPage() {
  const {
    fontSize, contrastMode, reducedMotion, fontFamily,
    screenReaderAnnouncements, wakeWordEnabled,
    setFontSize, setContrastMode, setReducedMotion, setFontFamily,
    setScreenReaderAnnouncements, setWakeWordEnabled,
    resetAll,
  } = useAccessibilityStore();

  const { wakeWordActive } = useVoiceStore();

  return (
    <div className="max-w-2xl mx-auto space-y-5" id="main-content">
      {/* ── Page header ── */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
               style={{ background: 'var(--pale)' }}>
            <Accessibility size={22} style={{ color: 'var(--green)' }} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold" style={{ color: 'var(--near-black)' }}>
              Accessibility
            </h1>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              WCAG AA compliant · Saved automatically
            </p>
          </div>
        </div>

        <button
          onClick={resetAll}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium
                     hover:bg-surface transition-colors focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2"
          style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
          aria-label="Reset all accessibility settings to default"
        >
          <RotateCcw size={14} aria-hidden="true" />
          Reset
        </button>
      </header>

      {/* ── Typography ── */}
      <Section icon={Type} title="Text Size" description="Scales all text across the app">
        <OptionChips
          label="Text size"
          value={fontSize}
          onChange={(v) => setFontSize(v as FontSize)}
          options={[
            { value: 'normal', label: 'Default' },
            { value: 'large',  label: 'Large (112%)' },
            { value: 'xlarge', label: 'X-Large (125%)' },
          ]}
        />
      </Section>

      {/* ── Font Family ── */}
      <Section icon={BookOpen} title="Font Style" description="Choose a font that's easiest to read">
        <OptionChips
          label="Font family"
          value={fontFamily}
          onChange={(v) => setFontFamily(v as FontFamily)}
          options={[
            { value: 'default',  label: 'DM Sans (Default)' },
            { value: 'dyslexia', label: 'OpenDyslexic' },
          ]}
        />
        {fontFamily === 'dyslexia' && (
          <p className="mt-3 text-xs px-3 py-2 rounded-lg" style={{ background: 'var(--pale)', color: 'var(--green)' }}>
            ✓ OpenDyslexic font active — wider letter spacing and weighted bottoms help with reading flow.
          </p>
        )}
      </Section>

      {/* ── Colour & Contrast ── */}
      <Section icon={Eye} title="Colour & Contrast" description="Adjust visual contrast for readability (WCAG AA)">
        <OptionChips
          label="Contrast mode"
          value={contrastMode}
          onChange={(v) => setContrastMode(v as ContrastMode)}
          options={[
            { value: 'normal', label: 'Default' },
            { value: 'high',   label: 'High Contrast' },
          ]}
        />
        {contrastMode === 'high' && (
          <p className="mt-3 text-xs px-3 py-2 rounded-lg" style={{ background: 'var(--pale)', color: 'var(--green)' }}>
            ✓ High contrast mode: black text on white, stronger borders, enhanced link visibility.
          </p>
        )}
      </Section>

      {/* ── Motion & Animation ── */}
      <Section icon={Zap} title="Motion & Animation" description="Control animations for vestibular or sensory sensitivity">
        <ToggleRow
          id="a11y-reduced-motion"
          label="Reduce Motion"
          description="Disables all animations, transitions, and parallax effects"
          checked={reducedMotion}
          onChange={setReducedMotion}
        />
      </Section>

      {/* ── Screen Reader ── */}
      <Section icon={Volume2} title="Screen Reader Support" description="ARIA live regions and announcements">
        <ToggleRow
          id="a11y-screen-reader"
          label="Enable Announcements"
          description="Screen readers will narrate important app events and status changes"
          checked={screenReaderAnnouncements}
          onChange={setScreenReaderAnnouncements}
        />
      </Section>

      {/* ── Voice ── */}
      <Section icon={Mic} title="Voice & Wake Word" description="Hands-free interaction with Lumi">
        <ToggleRow
          id="a11y-wake-word"
          label={`"Hey Lumi" Wake Word${wakeWordActive ? ' (Active)' : ''}`}
          description={
            wakeWordActive
              ? '🟢 Passive listening is active. Say "Hey Lumi" to open Lumi Chat.'
              : 'Enable hands-free activation by saying "Hey Lumi" from anywhere in the app.'
          }
          checked={wakeWordEnabled}
          onChange={setWakeWordEnabled}
        />
        {wakeWordEnabled && (
          <div className="mt-3 rounded-xl p-3 flex items-start gap-3"
               style={{ background: 'var(--pale)' }}>
            <span className="wake-dot mt-1" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--green)' }}>
                Privacy note
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--body)' }}>
                All wake word detection is 100% local — your voice never leaves your device.
                Audio is only sent to the server when you explicitly tap the mic button.
              </p>
            </div>
          </div>
        )}
      </Section>

      {/* ── WCAG Info ── */}
      <div className="rounded-2xl p-4 flex items-start gap-3 border"
           style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
           role="note">
        <ChevronRight size={16} style={{ color: 'var(--muted)' }} className="mt-0.5 shrink-0" aria-hidden="true" />
        <div className="text-xs space-y-1" style={{ color: 'var(--muted)' }}>
          <p className="font-semibold" style={{ color: 'var(--body)' }}>WCAG 2.1 AA Compliance</p>
          <p>All interactive elements have focus indicators · Colour contrast ≥ 4.5:1 ·
             Screen reader announcements via ARIA live regions · Keyboard navigation complete.</p>
        </div>
      </div>
    </div>
  );
}
