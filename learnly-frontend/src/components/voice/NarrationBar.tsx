import React from 'react';
import { Play, Pause, Square, BookOpen, ChevronUp, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVoiceStore } from '../../store/voiceStore';
import { cn } from '../../utils/helpers';

const RATE_OPTIONS = [0.75, 1.0, 1.25, 1.5, 2.0];

/**
 * Floating narration bar — renders when TTS is speaking/paused/loading.
 * Provides accessible playback controls (WCAG AA).
 * Position: bottom-centre, above mobile nav.
 */
export const NarrationBar: React.FC = () => {
  const {
    narrationStatus,
    narrationTitle,
    narrationProgress,
    playbackRate,
    pauseNarration,
    resumeNarration,
    stopNarration,
    setPlaybackRate,
  } = useVoiceStore();

  const isVisible =
    narrationStatus === 'speaking' ||
    narrationStatus === 'paused'   ||
    narrationStatus === 'loading';

  // Cycle through speed options
  const cycleRate = () => {
    const idx  = RATE_OPTIONS.indexOf(playbackRate);
    const next = RATE_OPTIONS[(idx + 1) % RATE_OPTIONS.length];
    setPlaybackRate(next);
  };

  const progressPct =
    narrationProgress.total > 0
      ? Math.round((narrationProgress.current / narrationProgress.total) * 100)
      : 0;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          role="region"
          aria-label="Narration controls"
          aria-live="polite"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0,   opacity: 1 }}
          exit={{ y: 100,    opacity: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          className={cn(
            'fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50',
            'flex flex-col gap-1 px-4 pt-3 pb-2',
            'min-w-[300px] max-w-[92vw] md:max-w-[460px]',
            'rounded-2xl shadow-2xl border border-white/10',
          )}
          style={{ background: 'var(--near-black)' }}
        >
          {/* ── Main row ── */}
          <div className="flex items-center gap-3">
            {/* Icon */}
            <div className="w-8 h-8 rounded-xl bg-green/20 flex items-center justify-center shrink-0">
              {narrationStatus === 'loading' ? (
                <span className="w-3 h-3 border-2 border-sage/40 border-t-sage rounded-full animate-spin" />
              ) : (
                <BookOpen size={15} className="text-sage" aria-hidden="true" />
              )}
            </div>

            {/* Title / status */}
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                {narrationStatus === 'loading' ? 'Loading…' :
                 narrationStatus === 'paused'  ? 'Paused'   : 'Lumi is reading'}
              </p>
              {narrationTitle && (
                <p className="text-sm font-semibold text-white truncate">{narrationTitle}</p>
              )}
            </div>

            {/* Speed button */}
            <button
              onClick={cycleRate}
              aria-label={`Playback speed: ${playbackRate}x. Click to change.`}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20
                         text-[11px] font-bold text-white/70 hover:text-white
                         transition-colors focus-visible:ring-2 focus-visible:ring-white shrink-0"
            >
              {playbackRate}×
            </button>

            {/* Play / Pause */}
            {narrationStatus === 'speaking' ? (
              <button
                onClick={pauseNarration}
                aria-label="Pause narration"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center
                           justify-center transition-colors focus-visible:ring-2 focus-visible:ring-white shrink-0"
              >
                <Pause size={15} fill="currentColor" aria-hidden="true" />
              </button>
            ) : narrationStatus === 'paused' ? (
              <button
                onClick={resumeNarration}
                aria-label="Resume narration"
                className="w-9 h-9 rounded-full bg-sage/30 hover:bg-sage/50 flex items-center
                           justify-center transition-colors focus-visible:ring-2 focus-visible:ring-white shrink-0"
              >
                <Play size={15} className="ml-0.5" fill="currentColor" aria-hidden="true" />
              </button>
            ) : (
              <div className="w-9 h-9 flex items-center justify-center">
                <span className="w-4 h-4 border-2 border-sage/40 border-t-sage rounded-full animate-spin" />
              </div>
            )}

            {/* Stop */}
            <button
              onClick={stopNarration}
              aria-label="Stop narration"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-red-500/30 flex items-center
                         justify-center transition-colors focus-visible:ring-2 focus-visible:ring-white shrink-0"
            >
              <Square size={13} fill="currentColor" aria-hidden="true" />
            </button>
          </div>

          {/* ── Progress bar ── */}
          {narrationProgress.total > 0 && (
            <div className="w-full mt-1" aria-hidden="true">
              <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: 'var(--sage)' }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ ease: 'linear', duration: 0.3 }}
                />
              </div>
              <p className="text-[9px] text-white/30 text-right mt-0.5 font-mono">
                {narrationProgress.current} / {narrationProgress.total}
              </p>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
