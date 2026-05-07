import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Cloud, TreePine, Flower2, Bird, Stars } from 'lucide-react';
import { useProgressStore } from '../../store/progressStore';

export const SproutGarden: React.FC = () => {
  const { totalXP, gardenLevel, streakDays } = useProgressStore();

  // Calculate items based on level
  const treeCount = Math.min(gardenLevel, 5);
  const flowerCount = Math.min(Math.floor(totalXP / 200), 12);
  const birdCount = Math.min(streakDays, 3);

  return (
    <div className="relative h-64 w-full bg-gradient-to-b from-sky-300 to-emerald-200 rounded-3xl overflow-hidden shadow-inner border-b-8 border-emerald-500/20">
      {/* Sky Elements */}
      <motion.div
        animate={{ x: [0, 20, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-8 left-12 text-white/80"
      >
        <Cloud className="w-16 h-16 fill-current" />
      </motion.div>
      
      <motion.div
        animate={{ x: [0, -30, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-12 right-20 text-white/60"
      >
        <Cloud className="w-12 h-12 fill-current" />
      </motion.div>

      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        className="absolute -top-10 -right-10 text-yellow-400"
      >
        <Sun className="w-32 h-32 fill-current opacity-20" />
      </motion.div>

      {/* Ground */}
      <div className="absolute bottom-0 w-full h-24 bg-emerald-500 rounded-t-[100px]" />

      {/* Garden Items */}
      <div className="absolute bottom-4 left-0 w-full flex justify-around items-end px-8">
        {/* Trees */}
        {Array.from({ length: treeCount }).map((_, i) => (
          <motion.div
            key={`tree-${i}`}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: i * 0.2 }}
            className="text-emerald-800"
          >
            <TreePine className="w-20 h-20 fill-current drop-shadow-lg" />
          </motion.div>
        ))}

        {/* Birds */}
        {Array.from({ length: birdCount }).map((_, i) => (
          <motion.div
            key={`bird-${i}`}
            animate={{ 
              y: [0, -10, 0],
              x: [0, 5, 0]
            }}
            transition={{ duration: 3 + i, repeat: Infinity }}
            className="absolute top-10 left-1/3 text-emerald-900/40"
          >
            <Bird className="w-6 h-6" />
          </motion.div>
        ))}
      </div>

      {/* Flowers Layer */}
      <div className="absolute bottom-2 left-0 w-full flex flex-wrap justify-center gap-4 px-4">
        {Array.from({ length: flowerCount }).map((_, i) => (
          <motion.div
            key={`flower-${i}`}
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            whileHover={{ scale: 1.2, rotate: 15 }}
            className={`text-${i % 2 === 0 ? 'rose' : 'amber'}-400`}
          >
            <Flower2 className="w-8 h-8 fill-current drop-shadow-md" />
          </motion.div>
        ))}
      </div>

      {/* Level Badge */}
      <div className="absolute top-4 left-4 flex flex-col gap-1">
        <div className="flex items-center gap-2 bg-white/30 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/50 shadow-sm">
          <Stars className="w-5 h-5 text-amber-500 fill-current" />
          <span className="font-black text-emerald-900 text-lg">LEVEL {gardenLevel}</span>
        </div>
        <div className="w-48 h-3 bg-emerald-900/20 rounded-full overflow-hidden backdrop-blur-sm border border-white/20">
          <motion.div 
            className="h-full bg-gradient-to-r from-yellow-400 to-orange-400"
            initial={{ width: 0 }}
            animate={{ width: `${(totalXP % 1000) / 10}%` }}
          />
        </div>
        <span className="text-emerald-900/60 text-xs font-bold px-1">
          {1000 - (totalXP % 1000)} XP to next level
        </span>
      </div>
    </div>
  );
};
