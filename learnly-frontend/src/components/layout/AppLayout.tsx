import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { AudioPlayer } from '../ui/AudioPlayer';
import { NarrationBar } from '../voice/NarrationBar';
import { WakeWordProvider } from '../voice/WakeWordProvider';

/**
 * AppLayout — wraps all authenticated routes.
 *
 * Sprint 3 additions:
 *   • Skip-to-main link (keyboard / screen reader — WCAG 2.4.1)
 *   • ARIA live region for screen reader announcements
 *   • NarrationBar (global TTS controls)
 *   • WakeWordProvider (Hey Lumi detection)
 */
export function AppLayout() {
  return (
    <WakeWordProvider>
      {/* ── Skip link (WCAG 2.4.1) ─────────────────────────── */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* ── ARIA live region (WCAG 4.1.3) ──────────────────── */}
      <div
        id="a11y-live-region"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      />

      {/* ── App shell ────────────────────────────────────────── */}
      <div className="flex min-h-screen bg-cream selection:bg-green/20 selection:text-near-black">
        <Sidebar />

        <main
          id="main-content"
          className="flex-1 md:ml-64 pb-20 md:pb-0 min-h-screen"
          tabIndex={-1}
          aria-label="Main content"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 h-full">
            <Outlet />
          </div>
        </main>
      </div>

      {/* ── Global floating UI ──────────────────────────────── */}
      <AudioPlayer />
      <NarrationBar />
    </WakeWordProvider>
  );
}
