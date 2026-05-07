import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, X, Volume2, Maximize2, Minimize2, Loader2 } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { useAudioStore } from '../../store/audioStore';
import Waveform from './Waveform';

export function AudioPlayer() {
  const { currentChapter, isPlaying, audioUrl, pause, resume, stop, isLoading } = useAudioStore();
  const [progress, setProgress] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [playbackRate, setPlaybackRate] = useState(1);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(console.error);
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, audioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = x / rect.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
    }
  };

  if (!currentChapter || !audioUrl) return null;

  return (
    <div 
      className={cn(
        "fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-[420px] bg-near-black text-white rounded-2xl shadow-2xl transition-all duration-500 z-50 border border-white/10 overflow-hidden",
        isExpanded ? "md:w-[500px]" : ""
      )}
      role="region"
      aria-label={`Now playing: ${currentChapter.title}`}
    >
      <audio 
        ref={audioRef} 
        src={audioUrl} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={stop}
        onPause={pause}
        onPlay={resume}
      />

      {/* Progress Bar Top */}
      <div 
        className="absolute top-0 left-0 w-full h-1 bg-white/10 cursor-pointer group"
        onClick={handleSeek}
      >
        <div 
          className="h-full bg-green transition-all" 
          style={{ width: `${progress}%` }} 
        />
        <div className="absolute top-0 left-0 w-full h-full opacity-0 group-hover:opacity-100 bg-white/20 transition-opacity" />
      </div>

      <div className="p-4 flex items-center gap-4">
        {/* Waveform Visualization */}
        <div className="w-14 h-12 bg-white/5 rounded-lg flex items-center justify-center shrink-0 border border-white/5">
          {isLoading ? (
            <Loader2 size={20} className="animate-spin text-green" />
          ) : (
            <Waveform isPlaying={isPlaying} color="#40916C" barCount={6} />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-sm truncate leading-none mb-1">{currentChapter.title}</h4>
          <p className="text-[10px] text-white/50 uppercase tracking-widest font-black">{currentChapter.subject}</p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => audioRef.current && (audioRef.current.currentTime -= 10)}
            aria-label="Rewind 10 seconds"
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/70 hover:text-white focus-visible:ring-2 focus-visible:ring-white"
          >
            <SkipBack size={18} fill="currentColor" aria-hidden="true" />
          </button>
          <button 
            onClick={() => isPlaying ? pause() : resume()}
            aria-label={isPlaying ? 'Pause audiobook' : 'Play audiobook'}
            className="w-10 h-10 bg-white text-near-black rounded-full flex items-center justify-center hover:scale-105 transition-transform focus-visible:ring-2 focus-visible:ring-white"
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} className="ml-1" fill="currentColor" />}
          </button>
          <button 
            onClick={() => audioRef.current && (audioRef.current.currentTime += 10)}
            aria-label="Skip forward 10 seconds"
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/70 hover:text-white focus-visible:ring-2 focus-visible:ring-white"
          >
            <SkipForward size={18} fill="currentColor" aria-hidden="true" />
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center border-l border-white/10 ml-2 pl-2 gap-1">
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/50 hover:text-white hidden md:block"
          >
            {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button 
            onClick={stop}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/50 hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Expanded Controls (Speed, Volume, etc) */}
      {isExpanded && (
        <div className="px-4 pb-4 pt-2 border-t border-white/10 animate-fade-in flex items-center justify-between">
          <div className="flex gap-2">
            {[1, 1.25, 1.5, 2].map(rate => (
              <button 
                key={rate}
                onClick={() => setPlaybackRate(rate)}
                className={cn(
                  "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded transition-colors",
                  playbackRate === rate ? "bg-green text-white" : "bg-white/5 text-white/50 hover:text-white"
                )}
              >
                {rate}x
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 flex-1 max-w-[120px] ml-8">
            <Volume2 size={14} className="text-white/50" />
            <input 
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setVolume(v);
                if (audioRef.current) audioRef.current.volume = v;
              }}
              className="h-1 flex-1 bg-white/10 rounded-full appearance-none accent-green cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
}
