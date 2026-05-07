import React, { useEffect } from 'react';
import { Mic, MicOff, Loader2, AlertCircle } from 'lucide-react';
import { useVoiceStore } from '../../store/voiceStore';
import { useAuthStore } from '../../store/authStore';
import { cn } from '../../utils/helpers';
import { SARVAM_LANGUAGES } from '../../lib/sttManager';

interface VoiceMicButtonProps {
  onTranscript?: (text: string) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  /** Enable Sarvam enhanced accuracy (requires online + API key) */
  enhancedMode?: boolean;
}

/**
 * Mic button for voice input anywhere in the app.
 * - Live interim transcript tooltip
 * - Error state with accessible tooltip
 * - Resolves language from user's profile
 * - Supports Sarvam enhanced mode for better Indian language accuracy
 */
export const VoiceMicButton: React.FC<VoiceMicButtonProps> = ({
  onTranscript,
  className,
  size = 'md',
  label = 'Voice input',
  enhancedMode = false,
}) => {
  const { user }  = useAuthStore();
  const {
    isListening,
    sttStatus,
    sttError,
    finalTranscript,
    interimTranscript,
    toggleListening,
    clearTranscript,
  } = useVoiceStore();

  // Resolve BCP-47 from user profile language
  const userLang = user?.language ?? 'en';
  const bcp47    = SARVAM_LANGUAGES[userLang] ?? 'en-IN';

  // Fire callback when a final transcript arrives
  useEffect(() => {
    if (finalTranscript && onTranscript) {
      onTranscript(finalTranscript);
      clearTranscript();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalTranscript]);

  const sizeClasses = { sm: 'w-8 h-8',   md: 'w-10 h-10',  lg: 'w-12 h-12' };
  const iconSizes   = { sm: 14,           md: 18,            lg: 22 };

  const isProcessing = sttStatus === 'processing';
  const hasError     = sttStatus === 'error';
  const isUnsupported = sttStatus === 'unsupported';

  return (
    <div className="relative flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={() => toggleListening(bcp47)}
        aria-label={isListening ? 'Stop voice input' : label}
        aria-pressed={isListening}
        aria-describedby={hasError ? 'mic-error-msg' : undefined}
        title={
          isUnsupported ? 'Voice not supported in this browser'
          : sttError ?? (isListening ? 'Tap to stop' : 'Tap to speak')
        }
        disabled={isUnsupported || isProcessing}
        className={cn(
          'relative rounded-full flex items-center justify-center transition-all duration-200',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2',
          sizeClasses[size],
          isListening
            ? 'bg-red-500 text-white shadow-lg shadow-red-500/30 scale-110'
            : hasError || isUnsupported
              ? 'bg-red-50 text-red-500 border border-red-200'
              : 'bg-pale text-green hover:bg-green hover:text-white',
          className,
        )}
      >
        {isProcessing ? (
          <Loader2 size={iconSizes[size]} className="animate-spin" aria-hidden="true" />
        ) : hasError || isUnsupported ? (
          <AlertCircle size={iconSizes[size]} aria-hidden="true" />
        ) : isListening ? (
          <>
            {/* Pulse ring while listening */}
            <span
              className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-40 pointer-events-none"
              aria-hidden="true"
            />
            <MicOff size={iconSizes[size]} aria-hidden="true" />
          </>
        ) : (
          <Mic size={iconSizes[size]} aria-hidden="true" />
        )}
      </button>

      {/* Live interim transcript chip */}
      {isListening && interimTranscript && (
        <div
          role="status"
          aria-live="polite"
          aria-label={`Hearing: ${interimTranscript}`}
          className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap
                     bg-near-black text-white text-[10px] font-medium px-2 py-1 rounded-lg
                     max-w-[200px] truncate pointer-events-none shadow-lg"
        >
          {interimTranscript}
        </div>
      )}

      {/* Error tooltip */}
      {(hasError || isUnsupported) && sttError && (
        <p
          id="mic-error-msg"
          role="alert"
          className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap
                     text-[10px] text-red-500 font-medium text-center max-w-[200px]"
        >
          {sttError}
        </p>
      )}

      {/* Enhanced mode indicator */}
      {enhancedMode && isListening && (
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-sage border-2 border-white"
              title="Sarvam enhanced accuracy active"
              aria-label="Enhanced accuracy mode"
        />
      )}
    </div>
  );
};
