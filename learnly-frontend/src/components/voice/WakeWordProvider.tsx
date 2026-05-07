import React, { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVoiceStore } from '../../store/voiceStore';
import { useAccessibilityStore } from '../../store/accessibilityStore';
import { useAuthStore } from '../../store/authStore';
import { WakeWordDetector } from '../../lib/wakeWordDetector';

/**
 * WakeWordProvider — mounted once inside AppLayout.
 * Handles:
 *   • Starting/stopping WakeWordDetector based on store setting
 *   • Navigating to /lumi on trigger
 *   • Announcing trigger via screen reader live region
 *   • Conflict prevention: pauses while STT is active
 */
export function WakeWordProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();

  const { wakeWordEnabled }         = useAccessibilityStore();
  const { isListening, setWakeWordTriggered, setWakeWordActive } = useVoiceStore();
  const { user }                    = useAuthStore();

  const handleWake = useCallback(() => {
    setWakeWordTriggered(true);

    // Announce to screen reader
    const liveRegion = document.getElementById('a11y-live-region');
    if (liveRegion) {
      liveRegion.textContent = 'Hey Lumi detected! Opening Lumi Chat.';
      setTimeout(() => { liveRegion.textContent = ''; }, 3000);
    }

    // Navigate to Lumi
    navigate('/lumi');

    // Reset trigger flag after brief delay
    setTimeout(() => setWakeWordTriggered(false), 2000);
  }, [navigate, setWakeWordTriggered]);

  // Manage detector lifecycle
  useEffect(() => {
    if (!wakeWordEnabled || !user) return;

    const detector = WakeWordDetector.getInstance();
    detector.onWakeWord(handleWake);
    detector.onStatus((active) => setWakeWordActive(active));
    detector.start();

    return () => {
      detector.stop();
    };
  }, [wakeWordEnabled, user, handleWake, setWakeWordActive]);

  // Pause/resume detector when user is actively using STT
  useEffect(() => {
    if (!wakeWordEnabled) return;
    const detector = WakeWordDetector.getInstance();
    detector.setExternalListening(isListening);
  }, [isListening, wakeWordEnabled]);

  return <>{children}</>;
}
