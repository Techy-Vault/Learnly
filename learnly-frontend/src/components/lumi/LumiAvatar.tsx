import React from 'react';
import { motion } from 'framer-motion';

interface LumiAvatarProps {
  size?: number;
  showRing?: boolean;
  className?: string;
}

/**
 * LumiAvatar — Forest Green circle with white spark SVG inside.
 * When showRing=true, shows two pulsing concentric rings.
 */
export const LumiAvatar: React.FC<LumiAvatarProps> = ({ 
  size = 40, 
  showRing = false,
  className = '' 
}) => {
  const sparkSize = size * 0.5;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Pulsing rings */}
      {showRing && (
        <>
          <motion.div
            className="absolute rounded-full border-2 border-green/30"
            style={{ width: size * 1.8, height: size * 1.8 }}
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.6, 0, 0.6],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
          <motion.div
            className="absolute rounded-full border-2 border-green/20"
            style={{ width: size * 2.4, height: size * 2.4 }}
            animate={{
              scale: [1, 1.4, 1],
              opacity: [0.4, 0, 0.4],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: 'easeOut',
              delay: 0.4,
            }}
          />
        </>
      )}

      {/* Main avatar circle */}
      <div
        className="relative rounded-full bg-green flex items-center justify-center shadow-lg"
        style={{ width: size, height: size }}
      >
        {/* Spark SVG */}
        <svg
          width={sparkSize}
          height={sparkSize}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
            fill="white"
          />
        </svg>
      </div>
    </div>
  );
};

export default LumiAvatar;
