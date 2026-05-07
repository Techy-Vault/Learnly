import React from 'react';
import { motion } from 'framer-motion';

interface WaveformProps {
  isPlaying: boolean;
  color?: string;
  barCount?: number;
}

const Waveform: React.FC<WaveformProps> = ({ isPlaying, color = '#40916C', barCount = 12 }) => {
  return (
    <div className="flex items-center gap-[3px] h-8">
      {[...Array(barCount)].map((_, i) => (
        <motion.div
          key={i}
          animate={{
            height: isPlaying 
              ? [10, 32, 14, 28, 12, 32][(i % 6)] 
              : 8
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            repeatType: "mirror",
            delay: i * 0.1,
            ease: "easeInOut"
          }}
          className="w-[3px] rounded-full"
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );
};

export default Waveform;
