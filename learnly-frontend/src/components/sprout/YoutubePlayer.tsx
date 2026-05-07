import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipForward, Award, Volume2 } from 'lucide-react';
import { useProgressStore } from '../../store/progressStore';

interface YoutubePlayerProps {
  videoId: string;
  title: string;
}

export const YoutubePlayer: React.FC<YoutubePlayerProps> = ({ videoId, title }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showXPPopup, setShowXPPopup] = useState(false);
  const addXP = useProgressStore((state) => state.addXP);

  useEffect(() => {
    let interval: number;
    if (isPlaying) {
      interval = window.setInterval(() => {
        setProgress((prev) => {
          const next = prev + 1;
          // Award XP every 30 seconds of watching
          if (next % 30 === 0) {
            triggerXP();
          }
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const triggerXP = () => {
    addXP(10);
    setShowXPPopup(true);
    setTimeout(() => setShowXPPopup(false), 3000);
  };

  return (
    <div className="relative group rounded-3xl overflow-hidden bg-emerald-900 aspect-video shadow-2xl border-4 border-emerald-400/20">
      {/* YouTube Iframe (Mocked for Demo, using actual iframe logic) */}
      <div className="absolute inset-0">
        <iframe
          width="100%"
          height="100%"
          src={`https://www.youtube.com/embed/${videoId}?autoplay=${isPlaying ? 1 : 0}&controls=0`}
          title={title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>

      {/* Custom Overlay Controls */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold text-xl drop-shadow-lg">{title}</h3>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
            <Volume2 className="w-4 h-4 text-emerald-400" />
            <div className="w-20 h-1.5 bg-white/20 rounded-full overflow-hidden">
              <div className="w-3/4 h-full bg-emerald-400" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-14 h-14 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 shadow-lg shadow-emerald-500/40"
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
          </button>

          <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden backdrop-blur-md">
            <motion.div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400"
              initial={{ width: 0 }}
              animate={{ width: `${(progress / 300) * 100}%` }} // Mocking 5 min duration
            />
          </div>

          <button className="p-3 text-white/70 hover:text-white transition-colors">
            <SkipForward className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* XP Notification Popup */}
      <AnimatePresence>
        {showXPPopup && (
          <motion.div
            initial={{ y: 50, opacity: 0, scale: 0.5 }}
            animate={{ y: -20, opacity: 1, scale: 1 }}
            exit={{ y: -100, opacity: 0, scale: 0.8 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
          >
            <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-6 rounded-full shadow-2xl flex flex-col items-center border-4 border-white/50">
              <Award className="w-12 h-12 text-white animate-bounce" />
              <span className="text-white font-black text-2xl mt-1">+10 XP</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
