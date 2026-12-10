/**
 * Universal Motion System
 *
 * Centralized Framer Motion variants and transitions (compositor-friendly).
 */

export const transitions = {
  spring: {
    type: 'spring',
    stiffness: 320,
    damping: 28,
    mass: 0.9,
  },
  springGentle: {
    type: 'spring',
    stiffness: 220,
    damping: 26,
  },
  smooth: {
    type: 'tween',
    ease: [0.16, 1, 0.3, 1],
    duration: 0.65,
  },
  snappy: {
    type: 'tween',
    ease: [0.25, 1, 0.5, 1],
    duration: 0.32,
  },
};

export const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitions.smooth,
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: transitions.snappy,
  },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: transitions.smooth,
  },
  exit: {
    opacity: 0,
    transition: transitions.snappy,
  },
};

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.05,
    },
  },
};

export const scaleUp = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: transitions.spring,
  },
  exit: {
    opacity: 0,
    scale: 0.94,
    transition: transitions.snappy,
  },
};

export const curveDraw = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.25 },
      opacity: { duration: 0.4, delay: 0.2 },
    },
  },
};
