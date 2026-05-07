import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Type,
  Sun,
  ZapOff,
  BookOpen,
  Mic,
  RefreshCcw,
  Check,
} from 'lucide-react';
import { useAccessibilityStore } from '../../store/accessibilityStore';
import type { FontSize, ContrastMode, FontFamily } from '../../store/accessibilityStore';
import { cn } from '../../utils/helpers';

interface AccessibilityPanelProps {
  open: boolean;
  onClose: () => void;
}

// ── Reusable option chip ────────────────────────────────────────
const OptionChip: React.FC<{
  label: string;
  active: boolean;
  onClick: () => void;
  className?: string;
}> = ({ label, active, onClick, className }) => (
  <button
    type="button"
    role="option"
    aria-selected={active}
    onClick={onClick}
    className={cn(
      'flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-all',
      'focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-1',
      active
        ? 'bg-green text-white shadow-md shadow-green/25'
        : 'bg-white/60 text-charcoal hover:bg-green/10',
      className
    )}
  >
    <span>{label}</span>
    {active && <Check size={14} aria-hidden="true" />}
  </button>
);

// ── Toggle switch ───────────────────────────────────────────────
const Toggle: React.FC<{
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  description?: string;
}> = ({ label, checked, onChange, description }) => (
  <div className="flex items-start justify-between gap-3">
    <div>
      <p className="text-sm font-semibold text-charcoal">{label}</p>
      {description && (
        <p className="text-xs text-charcoal/60 mt-0.5">{description}</p>
      )}
    </div>
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative shrink-0 w-11 h-6 rounded-full transition-colors duration-200',
        'focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2',
        checked ? 'bg-green' : 'bg-gray-300'
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200',
          checked ? 'translate-x-5' : 'translate-x-0'
        )}
      />
    </button>
  </div>
);

// ── Section header ──────────────────────────────────────────────
const Section: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({
  icon,
  title,
  children,
}) => (
  <div>
    <div className="flex items-center gap-2 mb-3">
      <span className="text-green">{icon}</span>
      <h3 className="text-xs font-bold uppercase tracking-widest text-charcoal/60">{title}</h3>
    </div>
    {children}
  </div>
);

// ── Main Panel ──────────────────────────────────────────────────
export const AccessibilityPanel: React.FC<AccessibilityPanelProps> = ({ open, onClose }) => {
  const {
    fontSize,
    setFontSize,
    contrastMode,
    setContrastMode,
    reducedMotion,
    setReducedMotion,
    fontFamily,
    setFontFamily,
    wakeWordEnabled,
    setWakeWordEnabled,
    resetAll,
  } = useAccessibilityStore();

  const fontSizes: { label: string; value: FontSize }[] = [
    { label: 'Normal', value: 'normal' },
    { label: 'Large', value: 'large' },
    { label: 'Extra Large', value: 'xlarge' },
  ];

  const contrastModes: { label: string; value: ContrastMode }[] = [
    { label: 'Standard', value: 'normal' },
    { label: 'High Contrast', value: 'high' },
  ];

  const fontFamilies: { label: string; value: FontFamily }[] = [
    { label: 'Default', value: 'default' },
    { label: 'Dyslexia-Friendly', value: 'dyslexia' },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Panel */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Accessibility Settings"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm bg-pale overflow-y-auto flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200/60 bg-white/80 backdrop-blur sticky top-0 z-10">
              <div>
                <h2 className="text-lg font-bold text-charcoal">Accessibility</h2>
                <p className="text-xs text-charcoal/50">WCAG AA settings</p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close accessibility panel"
                className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors focus-visible:ring-2 focus-visible:ring-green"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 px-6 py-5 space-y-7">

              {/* ── Font Size ── */}
              <Section icon={<Type size={16} />} title="Text Size">
                <div className="flex gap-2 flex-wrap">
                  {fontSizes.map(({ label, value }) => (
                    <OptionChip
                      key={value}
                      label={label}
                      active={fontSize === value}
                      onClick={() => setFontSize(value)}
                    />
                  ))}
                </div>
              </Section>

              {/* ── Contrast ── */}
              <Section icon={<Sun size={16} />} title="Colour Contrast">
                <div className="flex gap-2 flex-wrap">
                  {contrastModes.map(({ label, value }) => (
                    <OptionChip
                      key={value}
                      label={label}
                      active={contrastMode === value}
                      onClick={() => setContrastMode(value)}
                    />
                  ))}
                </div>
              </Section>

              {/* ── Font Family ── */}
              <Section icon={<BookOpen size={16} />} title="Font Family">
                <div className="flex gap-2 flex-wrap">
                  {fontFamilies.map(({ label, value }) => (
                    <OptionChip
                      key={value}
                      label={label}
                      active={fontFamily === value}
                      onClick={() => setFontFamily(value)}
                    />
                  ))}
                </div>
                {fontFamily === 'dyslexia' && (
                  <p className="text-xs text-charcoal/50 mt-2">
                    OpenDyslexic font is applied for improved readability.
                  </p>
                )}
              </Section>

              {/* ── Motion ── */}
              <Section icon={<ZapOff size={16} />} title="Motion & Animation">
                <Toggle
                  label="Reduce Motion"
                  checked={reducedMotion}
                  onChange={setReducedMotion}
                  description="Disables animations and transitions throughout the app."
                />
              </Section>

              {/* ── Wake Word ── */}
              <Section icon={<Mic size={16} />} title="Voice &amp; Wake Word">
                <Toggle
                  label='"Hey Lumi" Wake Word'
                  checked={wakeWordEnabled}
                  onChange={setWakeWordEnabled}
                  description='Say "Hey Lumi" to instantly open the chat. Local-only, no audio is sent to any server.'
                />
              </Section>

              {/* ── Preview ── */}
              <div
                className={cn(
                  'rounded-2xl p-4 bg-white border border-gray-200',
                  fontFamily === 'dyslexia' && 'font-dyslexia',
                  fontSize === 'large' && 'text-lg',
                  fontSize === 'xlarge' && 'text-xl',
                )}
              >
                <p className="font-bold mb-1 text-charcoal">Preview</p>
                <p className="text-charcoal/70">
                  The quick brown fox jumps over the lazy dog. Learning is fun with Lumi!
                </p>
              </div>

            </div>

            {/* Footer */}
            <div className="px-6 py-5 border-t border-gray-200/60 bg-white/80 backdrop-blur sticky bottom-0">
              <button
                onClick={resetAll}
                className="flex items-center gap-2 text-sm text-charcoal/60 hover:text-red-500 transition-colors focus-visible:ring-2 focus-visible:ring-green rounded-lg px-2 py-1"
                aria-label="Reset all accessibility settings to defaults"
              >
                <RefreshCcw size={14} aria-hidden="true" />
                Reset all settings
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
