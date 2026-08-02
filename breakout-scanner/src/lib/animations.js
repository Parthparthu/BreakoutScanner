/**
 * Universal Motion System
 * 
 * Centralized Framer Motion variants and transitions to ensure
 * consistency across the entire application.
 */

// ─── Transitions ───
export const transitions = {
  spring: {
    type: 'spring',
    stiffness: 300,
    damping: 30,
    mass: 1,
  },
  smooth: {
    type: 'tween',
    ease: [0.16, 1, 0.3, 1], // Custom Apple-like ease
    duration: 0.8,
  },
  snappy: {
    type: 'tween',
    ease: [0.25, 1, 0.5, 1],
    duration: 0.4,
  }
};

// ─── Variants ───

// Fade up with slight vertical movement (for text, cards, rows)
export const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: transitions.smooth
  },
  exit: { 
    opacity: 0, 
    y: -20,
    transition: transitions.snappy
  }
};

// Fade in without movement (for backgrounds, overlays)
export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: transitions.smooth
  },
  exit: { 
    opacity: 0,
    transition: transitions.snappy
  }
};

// Stagger children container (wrap around a list of fadeUp elements)
export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    }
  }
};

// Scale up (for modals, badges, important icons)
export const scaleUp = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: transitions.spring
  },
  exit: { 
    opacity: 0, 
    scale: 0.95,
    transition: transitions.snappy
  }
};

// ─── Helper HOCs or Functions ───
export const getStaggerDelay = (index, baseDelay = 0.05) => ({
  transition: {
    delay: index * baseDelay,
    ...transitions.smooth
  }
});
