// ══════════════════════════════════════
// ACCESSIBILITY STORE  (Sprint 3)
// Persisted to localStorage. Applies CSS classes to <html>.
// WCAG AA compliant design tokens.
// ══════════════════════════════════════

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type FontSize = 'normal' | 'large' | 'xlarge';
export type ContrastMode = 'normal' | 'high';
export type FontFamily = 'default' | 'dyslexia';

interface AccessibilityState {
  fontSize: FontSize;
  contrastMode: ContrastMode;
  reducedMotion: boolean;
  fontFamily: FontFamily;
  screenReaderAnnouncements: boolean;
  wakeWordEnabled: boolean;

  // Actions
  setFontSize: (size: FontSize) => void;
  setContrastMode: (mode: ContrastMode) => void;
  setReducedMotion: (enabled: boolean) => void;
  setFontFamily: (family: FontFamily) => void;
  setScreenReaderAnnouncements: (enabled: boolean) => void;
  setWakeWordEnabled: (enabled: boolean) => void;
  resetAll: () => void;
}

const DEFAULTS = {
  fontSize: 'normal' as FontSize,
  contrastMode: 'normal' as ContrastMode,
  reducedMotion: false,
  fontFamily: 'default' as FontFamily,
  screenReaderAnnouncements: true,
  wakeWordEnabled: false,
};

/**
 * Apply accessibility classes to <html> element.
 * This ensures global CSS variables react instantly.
 */
function applyToDOM(state: Partial<AccessibilityState>): void {
  const root = document.documentElement;

  // Font size
  root.classList.remove('a11y-text-large', 'a11y-text-xlarge');
  if (state.fontSize === 'large') root.classList.add('a11y-text-large');
  if (state.fontSize === 'xlarge') root.classList.add('a11y-text-xlarge');

  // High contrast
  root.classList.toggle('a11y-high-contrast', state.contrastMode === 'high');

  // Reduced motion
  root.classList.toggle('a11y-reduce-motion', !!state.reducedMotion);

  // Dyslexia font
  root.classList.toggle('a11y-dyslexia', state.fontFamily === 'dyslexia');
}

export const useAccessibilityStore = create<AccessibilityState>()(
  persist(
    (set, get) => ({
      ...DEFAULTS,

      setFontSize: (fontSize) => {
        set({ fontSize });
        applyToDOM({ ...get(), fontSize });
      },

      setContrastMode: (contrastMode) => {
        set({ contrastMode });
        applyToDOM({ ...get(), contrastMode });
      },

      setReducedMotion: (reducedMotion) => {
        set({ reducedMotion });
        applyToDOM({ ...get(), reducedMotion });
      },

      setFontFamily: (fontFamily) => {
        set({ fontFamily });
        applyToDOM({ ...get(), fontFamily });
      },

      setScreenReaderAnnouncements: (screenReaderAnnouncements) =>
        set({ screenReaderAnnouncements }),

      setWakeWordEnabled: (wakeWordEnabled) => {
        set({ wakeWordEnabled });
        // Side-effect: start/stop wake word detector
        import('../lib/wakeWordDetector').then(({ WakeWordDetector }) => {
          const detector = WakeWordDetector.getInstance();
          if (wakeWordEnabled) {
            detector.start();
          } else {
            detector.stop();
          }
        });
      },

      resetAll: () => {
        set(DEFAULTS);
        applyToDOM(DEFAULTS);
      },
    }),
    {
      name: 'learnly-a11y',
      onRehydrateStorage: () => (state) => {
        // Re-apply DOM classes after hydration from localStorage
        if (state) applyToDOM(state);
      },
    }
  )
);
