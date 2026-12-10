import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { fadeUp, transitions } from '../../lib/animations';

export function Card({ children, className, animated = false, delay = 0, hover = false }) {
  const baseClasses =
    "glass-card rounded-[28px] p-6 relative overflow-hidden";
  const hoverClasses = hover
    ? "transition-[border-color,box-shadow] duration-300 hover:border-white/20 hover:shadow-[0_18px_45px_-10px_rgba(16,185,129,0.18)]"
    : "";

  if (!animated && !hover) {
    return (
      <div className={cn(baseClasses, className)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      variants={animated ? fadeUp : undefined}
      initial={animated ? "hidden" : undefined}
      whileInView={animated ? "visible" : undefined}
      viewport={animated ? { once: true, margin: "-40px" } : undefined}
      whileHover={hover ? { y: -4, transition: transitions.spring } : undefined}
      transition={{ delay }}
      className={cn(baseClasses, hoverClasses, className)}
    >
      {children}
    </motion.div>
  );
}
