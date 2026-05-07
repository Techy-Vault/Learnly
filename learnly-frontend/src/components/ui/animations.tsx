import { motion, useInView, useSpring, useTransform, useMotionValue, animate } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/helpers';

// ── BLUR FADE ──
export function BlurFade({ children, delay = 0, duration = 0.5, className = "", inView = true }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, filter: 'blur(10px)', y: 20 }}
      animate={isInView ? { opacity: 1, filter: 'blur(0px)', y: 0 } : {}}
      transition={{ delay, duration, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ── WORD PULL UP ──
export function WordPullUp({ text, className = "", stagger = 0.08, delay = 0 }) {
  const words = text.split(' ');
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      className={cn("flex flex-wrap gap-x-[0.3em]", className)}
      initial="hidden"
      animate={isInView ? "show" : "hidden"}
      variants={{
        show: { transition: { staggerChildren: stagger, delayChildren: delay } }
      }}
    >
      {words.map((word, i) => (
        <motion.span
          key={i}
          variants={{
            hidden: { y: 20, opacity: 0 },
            show: { y: 0, opacity: 1 }
          }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="inline-block"
        >
          {word === "" ? "\u00A0" : word}
        </motion.span>
      ))}
    </motion.div>
  );
}

// ── NUMBER TICKER ──
export function NumberTicker({ value, className = "", delay = 0 }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      const controls = animate(0, value, {
        duration: 2,
        delay: delay,
        ease: "easeOut",
        onUpdate: (latest) => setDisplayValue(Math.floor(latest))
      });
      return () => controls.stop();
    }
  }, [value, isInView, delay]);

  return (
    <span ref={ref} className={className}>
      {displayValue.toLocaleString()}
    </span>
  );
}

// ── GRADUAL SPACING ──
export function GradualSpacing({ text, className = "", delay = 0 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  
  return (
    <div ref={ref} className={cn("flex justify-center", className)}>
      {text.split('').map((char, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, x: -10 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ delay: delay + i * 0.03, duration: 0.4 }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </div>
  );
}

// ── MARQUEE ──
export function Marquee({ children, className = "", reverse = false, pauseOnHover = false, speed = 30 }) {
  return (
    <div className={cn("flex overflow-hidden group", className)}>
      <motion.div
        className="flex shrink-0 gap-4 py-4"
        animate={{ x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{
          duration: speed,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{
          width: "max-content",
          animationPlayState: pauseOnHover ? "paused" : "running",
        }}
      >
        {children}
        {children}
      </motion.div>
    </div>
  );
}

// ── BORDER BEAM ──
export function BorderBeam({ className = "", size = 200, duration = 3, colorFrom = "#52B788", colorTo = "#2D6A4F" }) {
  return (
    <div className={cn("absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit] border border-transparent", className)}>
      <motion.div
        className="absolute h-full aspect-square"
        style={{
          background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, ${colorFrom} 60deg, ${colorTo} 120deg, transparent 180deg)`,
          width: size,
          left: "-50%",
          top: "-50%",
        }}
        animate={{
          rotate: [0, 360],
          x: ["0%", "200%", "200%", "0%", "0%"],
          y: ["0%", "0%", "200%", "200%", "0%"],
        }}
        transition={{
          duration,
          repeat: Infinity,
          ease: "linear",
        }}
      />
    </div>
  );
}
